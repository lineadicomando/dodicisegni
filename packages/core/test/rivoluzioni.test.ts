import { afterEach, describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { lillyHouse } from '../src/condizioni-lilly.js';
import { domicileLord } from '../src/dignita.js';
import { ChartError } from '../src/errors.js';
import { resetEphemerisCache } from '../src/ephemeris.js';
import { signedDifference } from '../src/math.js';
import { computeReturn, lillyReturnFortune } from '../src/rivoluzioni.js';
import type { BirthData, NatalChart } from '../src/types.js';

const NO_EPHE_DIR = '/tmp/dodicisegni-cartella-inesistente';

afterEach(resetEphemerisCache);

/**
 * Il Mercante di Lilly (*Christian Astrology*, p. 500): nato il 19 settembre
 * 1616 giuliano, cioè il 29 gregoriano, alle 2h 24m 30s dopo mezzogiorno, a
 * 53° di latitudine; il meridiano è quello di Londra («here with us», p. 735).
 */
const MERCANTE: BirthData = {
  date: '1616-09-29',
  time: '14:24:30',
  clock: 'tempo-vero-locale',
  latitude: 53,
  longitude: -0.1,
  timezone: 'Europe/London',
};

const NAPOLI: BirthData = {
  date: '1968-03-12',
  time: '14:30',
  latitude: 40.8518,
  longitude: 14.2681,
  timezone: 'Europe/Rome',
};

const MILANO = { latitude: 45.4642, longitude: 9.19, timezone: 'Europe/Rome' };

function longitudeOf(chart: NatalChart, id: string): number {
  const body = chart.bodies.find((b) => b.id === id);
  if (!body) throw new Error(`${id} assente`);
  return body.longitude;
}

function houseOf(chart: NatalChart, id: string): number | undefined {
  return chart.bodies.find((b) => b.id === id)?.house;
}

function aspectOf(chart: NatalChart, a: string, b: string) {
  const aspect = chart.aspects.find((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a));
  if (!aspect) throw new Error(`${a}-${b} assente`);
  return aspect;
}

/** Gradi e primi di un segno, in longitudine. */
function at(sign: number, degrees: number, minutes: number): number {
  return sign * 30 + degrees + minutes / 60;
}

describe('la rivoluzione solare', () => {
  const natal = computeNatalChart(NAPOLI);

  it('erige la figura nell\'istante in cui il Sole torna alla longitudine radicale', () => {
    const solare = computeReturn(natal, { kind: 'solare', year: 2026 });

    expect(solare.kind).toBe('solare');
    expect(solare.source).toContain('CLXXII');
    expect(solare.request).toEqual({ year: 2026 });
    // Al centesimo di secondo d'arco: la ricerca si ferma al millisecondo.
    expect(Math.abs(signedDifference(longitudeOf(solare.chart, 'sole'), longitudeOf(natal, 'sole')))).toBeLessThan(
      0.01 / 3600,
    );
    expect(solare.natalLongitude).toBe(longitudeOf(natal, 'sole'));
    expect(solare.chart.input.date).toMatch(/^2026-03-1[123]$/);
    expect(solare.chart.input.time).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(solare.chart.houses).toHaveLength(12);
  });

  it('trova lo stesso istante con un\'effemeride indipendente, al secondo', () => {
    // I file di Swiss Ephemeris vengono dalle effemeridi del JPL; Moshier è
    // una teoria analitica a sé. Lo stesso radix dà due ritorni che devono
    // coincidere entro la precisione di Moshier, un secondo d'arco o poco più
    // sul Sole: meno di un minuto di tempo.
    const files = computeReturn(natal, { kind: 'solare', year: 2026 });
    const moshier = computeReturn(natal, { kind: 'solare', year: 2026 }, { ephemerisPath: NO_EPHE_DIR });

    expect(moshier.chart.ephemerisMode).toBe('moshier');
    const seconds = Math.abs(files.chart.time.julianDayUT - moshier.chart.time.julianDayUT) * 86_400;
    expect(seconds).toBeLessThan(60);
  });

  it('nei due luoghi dà lo stesso istante e case diverse', () => {
    const nascita = computeReturn(natal, { kind: 'solare', year: 2026 });
    const presenza = computeReturn(natal, { kind: 'solare', year: 2026, place: MILANO });

    expect(nascita.place.convention).toBe('nascita');
    expect(nascita.place.source).toContain('XXIII.4');
    expect(presenza.place.convention).toBe('presenza');
    expect(presenza.place.source).toContain('reperitur');
    expect(presenza.chart.time.julianDayUT).toBe(nascita.chart.time.julianDayUT);
    expect(presenza.chart.angles!.ascendant).not.toBeCloseTo(nascita.chart.angles!.ascendant, 1);
    expect(presenza.chart.input.latitude).toBe(MILANO.latitude);
  });

  it('accosta la Parte di Fortuna di Lilly a quella dei corpi della rivoluzione', () => {
    const solare = computeReturn(natal, { kind: 'solare', year: 2026 });
    const fortuna = solare.lillyPartOfFortune!;

    expect(fortuna.longitude).toBeCloseTo(
      lillyReturnFortune(solare.chart.angles!.ascendant, longitudeOf(natal, 'luna'), longitudeOf(natal, 'sole')),
      9,
    );
    expect(fortuna.source).toContain('p. 736');
    expect(fortuna.house).toBeGreaterThanOrEqual(1);
    expect(solare.chart.partOfFortune).toBeDefined();
    // La Luna della rivoluzione non è quella del radix: le due Parti differiscono.
    expect(fortuna.longitude).not.toBeCloseTo(solare.chart.partOfFortune!.longitude, 1);
  });

  it('trova Saturno, signore dell\'Ascendente del Mercante, nella sesta del 1644 (p. 783)', () => {
    // «The position of ♄ Lord of the ascendant in the radix, now in the sixt»:
    // il ♄ natale, a 9° ♉, cadrebbe nella settima.
    const mercante = computeNatalChart(MERCANTE, { houseSystem: 'regiomontano' });
    const ritorno = computeReturn(mercante, { kind: 'solare', year: 1644 });

    expect(ritorno.houseOverlay!.radixLords[0]).toEqual({ house: 1, sign: 'capricorno', lord: 'saturno', returnHouse: 6 });
    expect(lillyHouse(longitudeOf(mercante, 'saturno'), ritorno.chart.houses)).toBe(7);
  });

  it('mette i signori del radix nelle case della rivoluzione e i sette sui luoghi dei sette', () => {
    const solare = computeReturn(natal, { kind: 'solare', year: 2026 });
    const overlay = solare.houseOverlay!;
    const returns = solare.planetReturns!;

    expect(overlay.source).toContain('p. 737');
    expect(overlay.radixLords.map((l) => l.house)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const { house, sign, lord, returnHouse } of overlay.radixLords) {
      expect(sign).toBe(natal.houses[house - 1]!.sign);
      expect(lord).toBe(domicileLord(sign, 'tradizionale'));
      expect(returnHouse).toBe(lillyHouse(longitudeOf(solare.chart, lord), solare.chart.houses));
    }
    expect(overlay.jupiterHouse).toBe(lillyHouse(longitudeOf(solare.chart, 'giove'), solare.chart.houses));
    expect(overlay.fortuneHouse).toBe(solare.lillyPartOfFortune!.house);
    expect(overlay.ascendantInRadix).toBeGreaterThanOrEqual(1);
    expect(returns.source).toContain('CLXXIII');
    expect(returns.planets.map((p) => p.body)).toEqual([
      'sole',
      'luna',
      'mercurio',
      'venere',
      'marte',
      'giove',
      'saturno',
    ]);
    const sole = returns.planets.find((p) => p.body === 'sole')!;
    expect(Math.abs(sole.ownArc)).toBeLessThan(1e-6);
    for (const planet of returns.planets) {
      expect(Math.abs(planet.nearest.arc)).toBeLessThanOrEqual(Math.abs(planet.ownArc));
    }
  });

  it('cade intorno al compleanno anche dove il calendario e l\'anno tropico si scostano', () => {
    const capodanno = computeNatalChart({ ...NAPOLI, date: '1960-01-01', time: '00:30' });
    for (const year of [2000, 2001, 2050, 2099]) {
      const solare = computeReturn(capodanno, { kind: 'solare', year });
      const giorni = solare.chart.time.julianDayUT - capodanno.time.julianDayUT - (year - 1960) * 365.2422;
      expect(Math.abs(giorni)).toBeLessThan(1);
    }
  });

  it('rifiuta un anno che non viene dopo la nascita', () => {
    for (const year of [1968, 1900, 2026.5, Number.NaN]) {
      expect(() => computeReturn(natal, { kind: 'solare', year })).toThrow(ChartError);
    }
    expect(() => computeReturn(natal, { kind: 'solare' })).toThrow(/anno/);
  });
});

describe('il Mercante di Lilly', () => {
  const natal = computeNatalChart(MERCANTE, { houseSystem: 'regiomontano' });

  it('dà la rivoluzione del trentunesimo anno la sera del 29 settembre 1646 gregoriano', () => {
    // Lilly la trova alle 9h 1m P.M. in tempo medio (p. 735), con l'effemeride
    // di Origano: il suo Sole radicale è 6°37' ♎, quello moderno 6°43', e il
    // ritorno moderno cade una ventina di minuti prima del suo.
    const solare = computeReturn(natal, { kind: 'solare', year: 1646 });
    const lilly = Date.UTC(1646, 8, 29, 21, 1);
    const minuti = (Date.parse(solare.chart.time.utc) - lilly) / 60_000;

    expect(solare.chart.input.date).toBe('1646-09-29');
    expect(Math.abs(minuti)).toBeLessThan(30);
    expect(solare.chart.houseSystem).toBe('regiomontano');
  });

  it('con l\'istante di Lilly ha il suo Ascendente e il suo Medio Cielo, a meno di due gradi', () => {
    // Il radix spostato dove il Sole è all'istante di Lilly, 21h 1m di tempo
    // medio a Londra: la figura che ne viene è la sua (Asc 0°32' ♋, MC 23° ♒,
    // p. 735). Non al grado: Lilly entra nella tavola delle case a 21h 41m di
    // tempo siderale, il calcolo moderno dà 21h 35m 40s, e sei minuti di
    // tempo sono un grado e mezzo di Medio Cielo (misurato: Asc 29°12' ♊, MC
    // 21°32' ♒).
    const lilly = computeNatalChart({ ...MERCANTE, date: '1646-09-29', time: '21:01', clock: 'tempo-medio-locale' });
    const spostato: NatalChart = {
      ...natal,
      bodies: natal.bodies.map((b) => (b.id === 'sole' ? { ...b, longitude: longitudeOf(lilly, 'sole') } : b)),
    };
    const solare = computeReturn(spostato, { kind: 'solare', year: 1646 });

    expect(Math.abs(signedDifference(solare.chart.angles!.ascendant, at(3, 0, 32)))).toBeLessThan(2);
    expect(Math.abs(signedDifference(solare.chart.angles!.midheaven, at(10, 23, 0)))).toBeLessThan(2);
  });

  it('ha la Parte di Fortuna di Lilly coi valori che stampa', () => {
    // p. 736: Asc 0°32' ♋ + ☽ 1°44' ♊ − ☉ 6°37' ♎ = 25°39' ♒.
    const fortuna = lillyReturnFortune(at(3, 0, 32), at(2, 1, 44), at(6, 6, 37));
    expect(fortuna).toBeCloseTo(at(10, 25, 39), 6);
  });
});

describe('la solare in corso sotto la lunare di Morin (voce 87, XXIII.9)', () => {
  const natal = () => computeNatalChart(NAPOLI, { ephemerisPath: NO_EPHE_DIR });
  const lunare = (from: string, altro = {}) =>
    computeReturn(natal(), { kind: 'lunare', from, school: 'morin', ...altro }, { ephemerisPath: NO_EPHE_DIR });
  const solarPlace = { latitude: 41.9, longitude: 12.5, timezone: 'Europe/Rome' };

  it('è quella che precede la lunare, prima e dopo il compleanno', () => {
    expect(lunare('2026-10-20').solarInForce).toMatchObject({ year: 2026 });
    expect(lunare('2026-01-10').solarInForce).toMatchObject({ year: 2025 });
    for (const from of ['2026-02-10', '2026-02-24', '2026-03-05', '2026-03-13']) {
      const ret = lunare(from);
      const inizio = Date.parse(ret.solarInForce!.date);
      const luna = Date.parse(ret.chart.time.utc);
      expect(inizio, from).toBeLessThanOrEqual(luna);
      expect(luna - inizio, from).toBeLessThan(367 * 86_400_000);
    }
  });

  it('senza il luogo dice la data e che manca, e non ne suppone uno', () => {
    const ret = lunare('2026-10-20');
    expect(ret.solarInForce?.return).toBeUndefined();
    expect(ret.warnings.join(' ')).toContain('non è detto dove il nativo si trovasse allora');
  });

  it('col luogo dà la stessa solare che si chiede da sola', () => {
    const ret = lunare('2026-10-20', { solarPlace });
    const sola = computeReturn(natal(), { kind: 'solare', year: 2026, place: solarPlace, school: 'morin' }, { ephemerisPath: NO_EPHE_DIR });
    expect(ret.solarInForce?.return).toEqual(sola);
    expect(ret.warnings.join(' ')).not.toContain('non è detto');
  });

  it('non c\'è prima del primo ritorno del Sole, né con Lilly, né con la solare', () => {
    expect(lunare('1968-06-01').solarInForce).toBeUndefined();
    expect(() => lunare('2026-10-20', { school: 'lilly', solarPlace })).toThrow(ChartError);
    expect(() => computeReturn(natal(), { kind: 'solare', year: 2026, school: 'morin', solarPlace })).toThrow(ChartError);
  });
});

describe('la rivoluzione lunare di Morin', () => {
  const natal = computeNatalChart(NAPOLI);

  it('trova il primo ritorno della Luna dalla mezzanotte del giorno chiesto', () => {
    const lunare = computeReturn(natal, { kind: 'lunare', from: '2026-12-06' });

    expect(lunare.kind).toBe('lunare');
    expect(lunare.body).toBe('luna');
    expect(lunare.source).toContain('XXIII');
    expect(lunare.request).toEqual({ from: '2026-12-06' });
    expect(Math.abs(signedDifference(longitudeOf(lunare.chart, 'luna'), longitudeOf(natal, 'luna')))).toBeLessThan(
      0.01 / 3600,
    );
    const mezzanotte = Date.parse('2026-12-05T23:00:00Z');
    const giorni = (Date.parse(lunare.chart.time.utc) - mezzanotte) / 86_400_000;
    expect(giorni).toBeGreaterThanOrEqual(0);
    expect(giorni).toBeLessThan(27.6);
    // Le aggiunte di Lilly restano alla solare: la lunare è di un'altra scuola.
    expect(lunare.lillyPartOfFortune).toBeUndefined();
    expect(lunare.houseOverlay).toBeUndefined();
    expect(lunare.planetReturns).toBeUndefined();
  });

  it('dal giorno dopo un ritorno passa al seguente', () => {
    const primo = computeReturn(natal, { kind: 'lunare', from: '2026-12-06' });
    const dopo = primo.chart.input.date.replace(/\d{2}$/, (d) => String(Number(d) + 1).padStart(2, '0'));
    const secondo = computeReturn(natal, { kind: 'lunare', from: dopo });
    const giorni = secondo.chart.time.julianDayUT - primo.chart.time.julianDayUT;

    expect(giorni).toBeGreaterThan(27);
    expect(giorni).toBeLessThan(27.7);
  });

  it('rifiuta un giorno prima della nascita', () => {
    expect(() => computeReturn(natal, { kind: 'lunare', from: '1960-01-01' })).toThrow(/prima della nascita/);
    expect(() => computeReturn(natal, { kind: 'lunare' })).toThrow(ChartError);
  });
});

describe('una nascita senza ora', () => {
  const natal = computeNatalChart({ ...NAPOLI, time: undefined });

  it('dà l\'istante e i corpi, e dice che cosa manca', () => {
    const solare = computeReturn(natal, { kind: 'solare', year: 2026 });

    expect(solare.chart.houses).toHaveLength(0);
    expect(solare.chart.angles).toBeUndefined();
    expect(solare.chart.time.timeKnown).toBe(false);
    expect(solare.chart.input.time).toBeUndefined();
    expect(solare.warnings.join(' ')).toMatch(/dodici ore/);
    expect(solare.chart.warnings.join(' ')).toMatch(/Figura senza case/);
    expect(solare.chart.warnings.join(' ')).not.toMatch(/mezzogiorno locale/);
    expect(solare.lillyPartOfFortune).toBeUndefined();
    expect(solare.houseOverlay).toBeUndefined();
    expect(solare.planetReturns).toBeDefined();
  });
});

/**
 * Freud secondo Bradley (*Solar and Lunar Returns*, 1948, pp. 20-26): nato a
 * Freiberg alle 9:23 del 6 maggio 1856, tempo medio locale, a 49°38' nord e
 * 1h12m32s a est di Greenwich. I ritorni sono eretti a Londra.
 */
const FREUD: BirthData = {
  date: '1856-05-06',
  time: '09:23',
  clock: 'tempo-medio-locale',
  latitude: 49 + 38 / 60,
  longitude: (1 + 12 / 60 + 32 / 3600) * 15,
  timezone: 'Europe/Vienna',
};
const LONDRA = { latitude: 51.5085, longitude: -0.1257, timezone: 'Europe/London' };
const FAGAN_BRADLEY = { zodiac: 'siderale', ayanamsa: 'fagan-bradley', houseSystem: 'campano' } as const;

describe('la rivoluzione siderale di Bradley', () => {
  const natal = computeNatalChart(FREUD, FAGAN_BRADLEY);

  it('trova la solare di Freud del 1939 entro i minuti della precisione di Bradley', () => {
    // «2h44m38s past Greenwich Noon on May 8th, 1939» (p. 24). Il punto vernale
    // del 1948 è 6' indietro a quello di Swiss Ephemeris, ma nel ritorno conta
    // solo la precessione fra le due date: 1°09'42" in Bradley, 1°09'50" qui,
    // e il Sole radicale 2" più avanti. Lo scarto è di quattro minuti.
    const solare = computeReturn(natal, { kind: 'solare', year: 1939, place: LONDRA });

    expect(solare.source).toContain('Bradley');
    expect(solare.chart.zodiac).toBe('siderale');
    expect(solare.chart.ayanamsa?.id).toBe('fagan-bradley');
    expect(solare.chart.houseSystem).toBe('campano');
    expect(solare.place.source).toMatch(/Freud/);
    const bradley = Date.UTC(1939, 4, 8, 14, 44, 38);
    const minutes = (Date.parse(solare.chart.time.utc) - bradley) / 60_000;
    expect(Math.abs(minutes)).toBeLessThan(5);
    // Il Sole radicale siderale di Bradley è 23°06'33" dell'Ariete (p. 21).
    expect(Math.abs(signedDifference(solare.natalLongitude, at(0, 23, 6 + 33 / 60)))).toBeLessThan(10 / 60);
    // La figura di p. 25: MC 3° dei Gemelli; «The Sun and Uranus are conjunct
    // in the 8th house, applying by 0°40', while the planets Mars and Saturn
    // are within 0°14' partile square […] Also in the foreground is the Moon
    // in the 4th house».
    expect(solare.chart.angles?.midheaven).toBeGreaterThan(at(2, 3, 0));
    expect(solare.chart.angles?.midheaven).toBeLessThan(at(2, 4, 0));
    expect(houseOf(solare.chart, 'sole')).toBe(8);
    expect(houseOf(solare.chart, 'urano')).toBe(8);
    expect(houseOf(solare.chart, 'luna')).toBe(4);
    const soleUrano = aspectOf(solare.chart, 'sole', 'urano');
    expect(soleUrano.aspect).toBe('congiunzione');
    expect(Math.round(soleUrano.orb * 60)).toBe(40);
    expect(soleUrano.applying).toBe(true);
    const marteSaturno = aspectOf(solare.chart, 'marte', 'saturno');
    expect(marteSaturno.aspect).toBe('quadrato');
    expect(Math.abs(marteSaturno.orb * 60 - 14)).toBeLessThan(2);
    // Le aggiunte di Lilly e di Morin sono tropicali.
    expect(solare.lillyPartOfFortune).toBeUndefined();
    expect(solare.houseOverlay).toBeUndefined();
    expect(solare.planetReturns).toBeUndefined();
    expect(solare.morin).toBeUndefined();
  });

  it('trova la lunare di Freud del settembre 1939 al minuto di Bradley', () => {
    // «3:01 P. M., G. M. T., September 6th, 1939» (p. 26).
    const lunare = computeReturn(natal, { kind: 'lunare', from: '1939-09-01', place: LONDRA });
    const minutes = (Date.parse(lunare.chart.time.utc) - Date.UTC(1939, 8, 6, 15, 1)) / 60_000;
    expect(Math.abs(minutes)).toBeLessThan(2);
    // La figura di p. 25 e il commento di p. 26: MC 8° della Bilancia,
    // Ascendente 3° del Sagittario, «the Sun resides in the 8th house, while
    // the Moon in the 6th […] Saturn conjunct the Nadir, Mars rising, and
    // Pluto in the 7th».
    expect(Math.floor((lunare.chart.angles?.midheaven ?? 0) - 180)).toBe(8);
    expect(Math.floor((lunare.chart.angles?.ascendant ?? 0) - 240)).toBe(3);
    expect(houseOf(lunare.chart, 'sole')).toBe(8);
    expect(houseOf(lunare.chart, 'luna')).toBe(6);
    expect(houseOf(lunare.chart, 'marte')).toBe(1);
    expect(houseOf(lunare.chart, 'plutone')).toBe(7);
    expect(Math.abs(signedDifference(longitudeOf(lunare.chart, 'saturno'), lunare.chart.angles?.imumCoeli ?? 0))).toBeLessThan(2);
    expect(Math.abs(signedDifference(longitudeOf(lunare.chart, 'luna'), longitudeOf(natal, 'luna')))).toBeLessThan(
      0.01 / 3600,
    );
  });

  it('è un altro istante della tropicale: la precessione dell\'età', () => {
    const tropicale = computeReturn(computeNatalChart(FREUD, { houseSystem: 'campano' }), {
      kind: 'solare',
      year: 1939,
      place: LONDRA,
    });
    const siderale = computeReturn(natal, { kind: 'solare', year: 1939, place: LONDRA });
    // 1°09' di precessione in 83 anni, a un grado al giorno: più di un giorno dopo.
    const days = siderale.chart.time.julianDayUT - tropicale.chart.time.julianDayUT;
    expect(days).toBeGreaterThan(1.1);
    expect(days).toBeLessThan(1.3);
  });

  it('dice che Bradley non dà una regola per il luogo di nascita', () => {
    const solare = computeReturn(natal, { kind: 'solare', year: 1939 });
    expect(solare.place.convention).toBe('nascita');
    expect(solare.place.source).toMatch(/Bradley non dà una regola/);
  });

  it('rifiuta un altro ayanamsa e le scuole tropicali', () => {
    const lahiri = computeNatalChart(FREUD, { zodiac: 'siderale' });
    expect(() => computeReturn(lahiri, { kind: 'solare', year: 1939 })).toThrow(/fagan-bradley/);
    expect(() => computeReturn(natal, { kind: 'solare', year: 1939 }, { ayanamsa: 'lahiri' })).toThrow(
      /fagan-bradley/,
    );
    expect(() => computeReturn(natal, { kind: 'solare', year: 1939, school: 'morin' })).toThrow(/Bradley/);
    expect(() => computeReturn(natal, { kind: 'lunare', from: '1939-09-01', school: 'lilly' })).toThrow(/Bradley/);
  });
});

describe('i limiti', () => {
  it('vuole il tema e la rivoluzione nello stesso zodiaco', () => {
    const tropicale = computeNatalChart(NAPOLI);
    expect(() => computeReturn(tropicale, { kind: 'solare', year: 2026 }, { zodiac: 'siderale' })).toThrow(
      ChartError,
    );
    const siderale = computeNatalChart(NAPOLI, FAGAN_BRADLEY);
    expect(() => computeReturn(siderale, { kind: 'solare', year: 2026 }, { zodiac: 'tropicale' })).toThrow(
      /stesso zodiaco/,
    );
  });

  it('rifiuta un luogo o un fuso sbagliati', () => {
    const natal = computeNatalChart(NAPOLI);
    expect(() =>
      computeReturn(natal, { kind: 'solare', year: 2026, place: { ...MILANO, timezone: 'Europe/Milano' } }),
    ).toThrow(/Fuso/);
    expect(() => computeReturn(natal, { kind: 'solare', year: 2026, place: { ...MILANO, latitude: 95 } })).toThrow(
      ChartError,
    );
  });

  it('vuole il corpo che torna fra quelli del tema', () => {
    const senzaLuna = computeNatalChart(NAPOLI, { bodies: ['sole', 'marte'] });
    expect(() => computeReturn(senzaLuna, { kind: 'lunare', from: '2026-12-06' })).toThrow(/Luna/);
  });
});

describe('il confronto di Morin (libro XXIII, voce 84)', () => {
  const natal = computeNatalChart(NAPOLI);
  const solare = computeReturn(natal, { kind: 'solare', year: 2027, school: 'morin' });
  const morin = solare.morin!;
  const chart = solare.chart;

  it('si chiede per nome, e allora toglie le aggiunte di Lilly', () => {
    expect(computeReturn(natal, { kind: 'solare', year: 2027 }).morin).toBeUndefined();
    expect(morin).toBeDefined();
    expect(solare.lillyPartOfFortune).toBeUndefined();
    expect(solare.houseOverlay).toBeUndefined();
    expect(solare.planetReturns).toBeUndefined();
  });

  it('trova la Fortuna con Ascendente, Luna e Sole della rivoluzione, anche di notte (pp. 558-559, 607)', () => {
    // La figura del 12 marzo 2027 alle 21:42 è notturna: la formula di settore
    // invertirebbe, quella di Morin no.
    expect(chart.sect).toBe('notturna');
    const attesa = (chart.angles!.ascendant + longitudeOf(chart, 'luna') - longitudeOf(chart, 'sole') + 720) % 360;
    expect(morin.partOfFortune.longitude).toBeCloseTo(attesa, 9);
    expect(morin.partOfFortune.source).toContain('pp. 558-559');
  });

  it('mette ogni pianeta della rivoluzione nelle case del radix e nelle sue (legge 10)', () => {
    expect(morin.planets.map((p) => p.id)).toEqual(['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno']);
    for (const p of morin.planets) {
      const lon = longitudeOf(chart, p.id);
      const radixCuspide = (n: number) => natal.houses[n - 1]!.longitude;
      // Il luogo sta fra la cuspide della sua casa del radix e la seguente.
      const dentro = (lon - radixCuspide(p.radixHouse) + 360) % 360;
      const ampiezza = (radixCuspide((p.radixHouse % 12) + 1) - radixCuspide(p.radixHouse) + 360) % 360;
      expect(dentro).toBeLessThan(ampiezza);
      expect(p.house).toBe(chart.bodies.find((b) => b.id === p.id)!.house);
      expect(p.natalHouse).toBe(natal.bodies.find((b) => b.id === p.id)!.house);
    }
    // Il Sole della solare torna al suo luogo.
    expect(Math.abs(morin.planets[0]!.ownArc)).toBeLessThan(1 / 3600);
  });

  it('trova il luogo o aspetto radicale più vicino fra i cinque e i sette', () => {
    const radix = morin.planets.map((p) => ({ id: p.id, lon: longitudeOf(natal, p.id) }));
    for (const p of morin.planets) {
      const lon = longitudeOf(chart, p.id);
      let minimo = Infinity;
      for (const r of radix) {
        for (const a of [0, 60, 90, 120, 180, 240, 270, 300]) minimo = Math.min(minimo, Math.abs(signedDifference(lon, r.lon + a)));
      }
      expect(Math.abs(p.nearest.arc)).toBeCloseTo(minimo, 9);
    }
  });

  it('elenca tutti i contatti completi, non solo il più vicino (XVI, p. 367)', () => {
    const orbi = { sole: 18, luna: 12, mercurio: 8, venere: 13, marte: 6.5, giove: 8, saturno: 7 } as Record<string, number>;
    const attesi = (lon: number, proprio: number) =>
      morin.planets
        .flatMap(({ id }) =>
          [0, 60, 90, 120, 180, 240, 270, 300].map((a) => ({ id, a, arc: Math.abs(signedDifference(lon, longitudeOf(natal, id) + a)) })),
        )
        .filter(({ id, arc }) => arc <= Math.min(proprio, orbi[id]!));
    for (const p of morin.planets) {
      expect(p.contacts).toHaveLength(attesi(longitudeOf(chart, p.id), orbi[p.id]!).length);
      // Dal più stretto, e se il più vicino è completo è il primo.
      const archi = p.contacts.map(({ arc }) => Math.abs(arc));
      expect(archi).toEqual([...archi].sort((a, b) => a - b));
      if (p.contacts.length > 0) expect(Math.abs(p.contacts[0]!.arc)).toBeGreaterThanOrEqual(Math.abs(p.nearest.arc));
    }
    for (const angolo of [morin.ascendant, morin.midheaven]) {
      expect(angolo.contacts).toHaveLength(attesi(angolo.longitude, Infinity).length);
    }
    for (const c of morin.revolutionCusps) {
      const lon = chart.houses[c.house - 1]!.longitude;
      expect(c.contacts).toHaveLength(attesi(lon, Infinity).filter(({ a }) => a === 0).length);
    }
  });

  it('non tace la congiunzione che sta dietro un aspetto più stretto', () => {
    // La lettura di prova della 0.86.0: il sestile di Venere a 0°26' nascondeva Marte a 0°38'.
    const tema = computeNatalChart(
      { date: '1977-03-12', time: '14:20', timezone: 'Europe/Rome', latitude: 40.85, longitude: 14.27 },
      { houseSystem: 'regiomontano' },
    );
    const mercurio = computeReturn(tema, { kind: 'solare', year: 2027, school: 'morin' }).morin!.planets[2]!;
    expect(mercurio.nearest).toMatchObject({ body: 'venere', aspect: 'sestile' });
    const marte = mercurio.contacts.find(({ body, aspect }) => body === 'marte' && aspect === 'congiunzione');
    expect(marte!.arc * 60).toBeCloseTo(38, -0.5);
  });

  it('elenca a parte tutti i minori radicali entro 2°, e solo quelli (XVI, pp. 352-353 e 367-368)', () => {
    let trovati = 0;
    for (let year = 2000; year < 2010; year += 1) {
      const ritorno = computeReturn(natal, { kind: 'solare', year, school: 'morin' });
      const m = ritorno.morin!;
      const punti = [
        ...m.planets.map((p) => ({ lon: longitudeOf(ritorno.chart, p.id), minors: p.minors })),
        { lon: m.ascendant.longitude, minors: m.ascendant.minors },
        { lon: m.midheaven.longitude, minors: m.midheaven.minors },
      ];
      for (const { lon, minors } of punti) {
        const attesi = m.planets
          .flatMap(({ id }) =>
            [30, 150, 210, 330].map((a) => ({
              body: id,
              aspect: a === 30 || a === 330 ? 'semisestile' : 'quinconce',
              arc: Math.abs(signedDifference(lon, longitudeOf(natal, id) + a)),
            })),
          )
          .filter(({ arc }) => arc <= 2)
          .sort((a, b) => a.arc - b.arc);
        expect(minors.map(({ body, aspect }) => `${body} ${aspect}`)).toEqual(attesi.map(({ body, aspect }) => `${body} ${aspect}`));
        minors.forEach(({ arc }, i) => expect(Math.abs(arc)).toBeCloseTo(attesi[i]!.arc, 9));
        trovati += minors.length;
      }
    }
    expect(trovati).toBeGreaterThan(0);
    expect(morin.minorsSource).toContain('p. 353');
  });

  it('dà i dispositori per domicilio, e la relazione per segno degli angoli', () => {
    // Marte in Leone nella rivoluzione: il dispositore è il Sole.
    const marte = morin.planets.find((p) => p.id === 'marte')!;
    expect(marte.sign).toBe('leone');
    expect(marte.dispositor).toBe('sole');
    // Ascendente Scorpione nella rivoluzione, Leone nel radix: quadrato per segno.
    expect(Math.floor(chart.angles!.ascendant / 30)).toBe(7);
    expect(Math.floor(natal.angles!.ascendant / 30)).toBe(4);
    expect(morin.ascendant.relation).toBe('quadrato');
  });

  it('non dà una relazione agli angoli in sestile, che le leggi 5-6 non nominano (p. 666)', () => {
    const nominate = new Map([[0, 'stesso segno'], [3, 'quadrato'], [4, 'trigono'], [6, 'opposizione'], [8, 'trigono'], [9, 'quadrato']]);
    const distanze = new Set<number>();
    for (let year = 1990; year < 2010; year += 1) {
      const m = computeReturn(natal, { kind: 'solare', year, school: 'morin' }).morin!;
      for (const angolo of [m.ascendant, m.midheaven]) {
        const distanza = (Math.floor(angolo.longitude / 30) - Math.floor(angolo.radixLongitude / 30) + 12) % 12;
        distanze.add(distanza);
        expect(angolo.relation).toBe(nominate.get(distanza));
      }
    }
    expect(distanze.has(2) || distanze.has(10)).toBe(true);
  });

  it('porta le cuspidi di ciascuna figura nelle case dell\'altra', () => {
    expect(morin.radixCusps).toHaveLength(12);
    expect(morin.revolutionCusps).toHaveLength(12);
    expect(morin.revolutionCusps[0]!.radixHouse).toBe(morin.ascendant.radixHouse);
    expect(morin.radixPlaces.map((r) => r.id)).toEqual(morin.planets.map((p) => p.id));
  });

  it('vale anche per la lunare, che Morin giudica con le stesse leggi', () => {
    const lunare = computeReturn(natal, { kind: 'lunare', from: '2026-12-11', school: 'morin' });
    expect(lunare.morin).toBeDefined();
    expect(Math.abs(lunare.morin!.planets[1]!.ownArc)).toBeLessThan(1 / 3600);
    expect(computeReturn(natal, { kind: 'lunare', from: '2026-12-11' }).morin).toBeUndefined();
  });

  it('senza ora di nascita non c\'è, perché vuole le case', () => {
    const senzaOra = computeNatalChart({ ...NAPOLI, time: undefined });
    expect(computeReturn(senzaOra, { kind: 'solare', year: 2027, school: 'morin' }).morin).toBeUndefined();
  });

  it('rifiuta una scuola che non conosce', () => {
    expect(() => computeReturn(natal, { kind: 'solare', year: 2027, school: 'bonatti' as never })).toThrow(ChartError);
  });
});

describe('la fine delle effemeridi', () => {
  const natal = computeNatalChart({
    date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome',
  });

  it('il 3003 ha ancora la solare di marzo, e gli anni dopo sono una data non valida', () => {
    expect(computeReturn(natal, { kind: 'solare', year: 3003 }).chart.bodies.length).toBeGreaterThan(6);
    for (const year of [3004, 5000, 9999]) {
      expect(() => computeReturn(natal, { kind: 'solare', year })).toThrow(/al più 3003/);
    }
    for (const from of ['3003-06-01', '9999-12-31']) {
      expect(() => computeReturn(natal, { kind: 'lunare', from })).toThrow(
        expect.objectContaining({ code: 'DATA_NON_VALIDA' }) as Error,
      );
    }
  });
});
