import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { ChartError } from '../src/errors.js';
import { ZODIAC_SIGNS } from '../src/constants.js';
import { degreeInSign, normalize360, signOf } from '../src/math.js';
import { computeProfections, profezioniDellaRivoluzione, valensLots, valensProfection } from '../src/profezioni.js';
import { computeReturn } from '../src/rivoluzioni.js';
import type { BirthData, BodyId, NatalChart, ProfectionPointId } from '../src/types.js';

/** Gradi e primi in un segno (0 = Ariete), in longitudine. */
const at = (sign: number, degrees: number, minutes: number): number => sign * 30 + degrees + minutes / 60;

const MERCANTE: BirthData = {
  date: '1616-09-29',
  time: '14:24:30',
  clock: 'tempo-vero-locale',
  latitude: 53,
  longitude: -0.1,
  timezone: 'Europe/London',
};

/**
 * Il radix del Mercante coi valori che Lilly stampa a p. 717: Asc 6°37' ♑,
 * MC 14°39' ♏, ☉ 6°37' ♎, ♀ 6°54' ♎, ☿ 3°34' ♎, ☽ 1°44' ♊, ♄ 9°2' ♉, ♃
 * 21°55' ♐, ♂ 0°54' ♌. Il calcolo moderno li sposta di qualche primo, e la
 * tavola si prova coi suoi.
 */
function mercanteDiLilly(): NatalChart {
  const moderno = computeNatalChart(MERCANTE, { houseSystem: 'regiomontano' });
  const stampati: Partial<Record<BodyId, number>> = {
    sole: at(6, 6, 37),
    venere: at(6, 6, 54),
    mercurio: at(6, 3, 34),
    luna: at(2, 1, 44),
    saturno: at(1, 9, 2),
    giove: at(8, 21, 55),
    marte: at(4, 0, 54),
  };
  const ascendente = at(9, 6, 37);
  const medioCielo = at(7, 14, 39);
  return {
    ...moderno,
    bodies: moderno.bodies.map((body) => {
      const longitude = stampati[body.id];
      return longitude === undefined ? body : { ...body, longitude, sign: signOf(longitude), signDegree: degreeInSign(longitude) };
    }),
    angles: { ...moderno.angles!, ascendant: ascendente, midheaven: medioCielo },
  };
}

function segni(punti: ReadonlyArray<{ id: ProfectionPointId; sign: string }>): Record<string, string> {
  return Object.fromEntries(punti.map((p) => [p.id, p.sign]));
}

describe('le profezioni di Lilly', () => {
  const radix = mercanteDiLilly();

  it('danno al 25° anno, 24 compiuti, l\'Ascendente in Capricorno (p. 718)', () => {
    // «our Native's entrance into his five and twentieth yeer of age was the
    // ninteenth of September, 1640»: il 29 gregoriano. Un giorno di primavera dopo.
    const p = computeProfections(radix, { date: '1641-04-01', timezone: 'Europe/London' });
    expect(p.yearsCompleted).toBe(24);
    expect(segni(p.lilly.points)['ascendente']).toBe('capricorno');
    expect(p.lilly.lordOfYear?.lords).toEqual(['saturno']);
  });

  it('danno al 26° anno la figura che Lilly descrive (p. 718)', () => {
    const p = computeProfections(radix, { date: '1642-04-01', timezone: 'Europe/London' });
    const punti = Object.fromEntries(p.lilly.points.map((punto) => [punto.id, punto]));

    expect(p.yearsCompleted).toBe(25);
    // «6. degr. 37. min. ♒ for the cusp of the ascendant, and 14.39. of ♐ for the cusp of the mid-heaven»
    expect(punti['ascendente']!.longitude).toBeCloseTo(at(10, 6, 37), 9);
    expect(punti['medio-cielo']!.longitude).toBeCloseTo(at(8, 14, 39), 9);
    // «☉ ♀ and ☿ divolved to the Signe ♏, the ☽ to ♋, ⊗ to ♎, ♄ to ♊, ♃ to ♑, and ♂ to ♍»
    expect(segni(p.lilly.points)).toMatchObject({
      sole: 'scorpione',
      venere: 'scorpione',
      mercurio: 'scorpione',
      luna: 'cancro',
      fortuna: 'bilancia',
      saturno: 'gemelli',
      giove: 'capricorno',
      marte: 'vergine',
    });
    // La Parte di Fortuna radicale di p. 717, 1°44' ♍.
    expect(punti['fortuna']!.radix).toBeCloseTo(at(5, 1, 44), 9);
  });

  it('tornano uguali ogni dodici anni, e la riga 0 è il radix (p. 717)', () => {
    const zero = computeProfections(radix, { date: '1617-01-01', timezone: 'Europe/London' });
    const dodici = computeProfections(radix, { date: '1629-01-01', timezone: 'Europe/London' });
    expect(zero.yearsCompleted).toBe(0);
    expect(dodici.yearsCompleted).toBe(12);
    // Riga 0: ♑ ♏ ♎ ♊ ♍ ♉ ♐ ♌.
    expect(segni(zero.lilly.points)).toMatchObject({
      ascendente: 'capricorno',
      'medio-cielo': 'scorpione',
      sole: 'bilancia',
      luna: 'gemelli',
      fortuna: 'vergine',
      saturno: 'toro',
      giove: 'sagittario',
      marte: 'leone',
    });
    expect(segni(dodici.lilly.points)).toEqual(segni(zero.lilly.points));
  });

  it('cominciano l\'anno al ritorno del Sole, non al compleanno civile', () => {
    const natal = computeNatalChart({ date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' });
    const ritorno = computeReturn(natal, { kind: 'solare', year: 2027 }).chart.time;
    // Il ritorno del 2027 cade la sera del 12 marzo: a mezzogiorno gli anni sono ancora 58.
    expect(ritorno.local.slice(0, 10)).toBe('2027-03-12');
    const prima = computeProfections(natal, { date: '2027-03-12', time: '12:00', timezone: 'Europe/Rome' });
    const dopo = computeProfections(natal, { date: '2027-03-12', time: '23:30', timezone: 'Europe/Rome' });
    expect(prima.yearsCompleted).toBe(58);
    expect(dopo.yearsCompleted).toBe(59);
    expect(Date.parse(dopo.year.start)).toBe(Math.round(Date.parse(ritorno.utc) / 60_000) * 60_000);
  });

  it('dividono l\'anno solare in tredici mesi, un segno per mese dal segno dell\'anno', () => {
    const natal = computeNatalChart({ date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' });
    const p = computeProfections(natal, { date: '2026-12-06', timezone: 'Europe/Rome' });
    const giorni = (Date.parse(p.lilly.month.end) - Date.parse(p.lilly.month.start)) / 86_400_000;
    const anno = (Date.parse(p.year.end) - Date.parse(p.year.start)) / 86_400_000;

    expect(giorni).toBeCloseTo(anno / 13, 2);
    const k = p.lilly.month.index;
    expect(k).toBeGreaterThanOrEqual(1);
    expect(k).toBeLessThanOrEqual(13);
    for (const punto of p.lilly.points) {
      expect(signOf(punto.longitude + 30 * (k - 1))).toBe(punto.monthSign);
    }
    // Il primo mese ha il segno dell'anno: l'anno è cominciato il 12 marzo 2026.
    const primo = computeProfections(natal, { date: '2026-03-20', timezone: 'Europe/Rome' });
    expect(primo.lilly.month.index).toBe(1);
    for (const punto of primo.lilly.points) expect(punto.monthSign).toBe(punto.sign);
    // Il tredicesimo ha di nuovo il segno dell'anno; il primo dell'anno dopo uno avanti.
    const tredicesimo = computeProfections(natal, { date: '2027-03-05', timezone: 'Europe/Rome' });
    expect(tredicesimo.lilly.month.index).toBe(13);
    for (const punto of tredicesimo.lilly.points) expect(punto.monthSign).toBe(punto.sign);
  });

  it('danno due signori quando sorge la metà del segno (p. 720)', () => {
    const p = computeProfections(
      { ...radix, angles: { ...radix.angles!, ascendant: at(9, 20, 0) } },
      { date: '1641-04-01', timezone: 'Europe/London' },
    );
    // 20° del Capricorno, 24 anni compiuti: Capricorno, e poi Acquario.
    expect(p.lilly.lordOfYear?.lords).toEqual(['saturno']);
    const leone = computeProfections(
      { ...radix, angles: { ...radix.angles!, ascendant: at(4, 20, 0) } },
      { date: '1641-04-01', timezone: 'Europe/London' },
    );
    // 20° del Leone avanzato di 24 anni: Leone, poi Vergine: il Sole e Mercurio.
    expect(leone.lilly.lordOfYear?.lords).toEqual(['sole', 'mercurio']);
    expect(leone.lilly.lordOfYear?.rule).toContain('p. 720');
    // A 15° esatti la metà del segno sorge già: due signori (scelta del proprietario).
    const meta = computeProfections(
      { ...radix, angles: { ...radix.angles!, ascendant: at(4, 15, 0) } },
      { date: '1641-04-01', timezone: 'Europe/London' },
    );
    expect(meta.lilly.lordOfYear?.lords).toEqual(['sole', 'mercurio']);
    const prima = computeProfections(
      { ...radix, angles: { ...radix.angles!, ascendant: at(4, 14, 59) } },
      { date: '1641-04-01', timezone: 'Europe/London' },
    );
    expect(prima.lilly.lordOfYear?.lords).toEqual(['sole']);
  });

  it("dividono l'anno fra due signori coi gradi che mancano alla fine del segno (p. 727)", () => {
    // «where ♓ 6. degr. and 37. Ascend.»: il 27° anno del Mercante, 26 compiuti.
    const p = computeProfections(radix, { date: '1643-04-01', timezone: 'Europe/London' });
    expect(p.yearsCompleted).toBe(26);
    const divisione = p.lilly.lordOfYear!.division;
    expect(divisione.rule).toContain('p. 727');
    const [giove, marte] = divisione.periods;
    expect(divisione.periods).toHaveLength(2);
    expect(giove).toMatchObject({ lord: 'giove', sign: 'pesci', fromDay: 0 });
    expect(marte).toMatchObject({ lord: 'marte', sign: 'ariete' });
    // 30° − 6°37' = 23°23': «280 00 27 … 004 16 1 … 284 16 28».
    expect(giove!.toDay).toBeCloseTo(284 + 16 / 24 + 28 / 1440, 2);
    expect(marte!.fromDay).toBe(giove!.toDay);
    expect(marte!.end).toBe(p.year.end);
    // «♃ ruleth that yeer untill the 29. of June»: il 284° giorno della tavola di p. 722, che
    // conta il compleanno come primo giorno, cioè il 9 luglio gregoriano. Qui si contano i giorni
    // trascorsi dall'istante del ritorno del Sole, la sera del 29 settembre 1642: 284 g 16 h dopo
    // è l'11 luglio, a metà giornata.
    expect(Date.parse(p.year.start.slice(0, 10))).toBe(Date.parse('1642-09-29'));
    expect(giove!.end.slice(0, 10)).toBe('1643-07-11');
    // La regola di p. 720 resta accanto: a 6°37' un signore solo.
    expect(p.lilly.lordOfYear!.lords).toEqual(['giove']);
  });

  it("danno un periodo solo quando l'Ascendente profetto copre l'anno, e due periodi dello stesso signore se i segni ne hanno uno", () => {
    const zero = computeProfections(
      { ...radix, angles: { ...radix.angles!, ascendant: at(9, 0, 0) } },
      { date: '1641-04-01', timezone: 'Europe/London' },
    );
    const periodi = zero.lilly.lordOfYear!.division.periods;
    // 30° fanno 365 g 5 h 49 m, appena più dell'anno fra due ritorni.
    expect(periodi.length).toBeLessThanOrEqual(2);
    expect(periodi[0]!.lord).toBe('saturno');
    expect(periodi.at(-1)!.end).toBe(zero.year.end);
    // 24 anni compiuti dal Capricorno: Capricorno e Acquario, Saturno due volte.
    const capricorno = computeProfections(radix, { date: '1641-04-01', timezone: 'Europe/London' });
    expect(capricorno.lilly.lordOfYear!.division.periods.map((x) => [x.lord, x.sign])).toEqual([
      ['saturno', 'capricorno'],
      ['saturno', 'acquario'],
    ]);
  });

  it('mettono le cuspidi radicali col segno avanzato', () => {
    const p = computeProfections(radix, { date: '1642-04-01', timezone: 'Europe/London' });
    expect(p.lilly.cusps).toHaveLength(12);
    expect(p.lilly.houseSystem).toBe('regiomontano');
    for (const cuspide of p.lilly.cusps) {
      const radicale = radix.houses[cuspide.house - 1]!;
      expect(cuspide.signDegree).toBeCloseTo(radicale.signDegree, 9);
      expect(signOf(cuspide.longitude)).toBe(signOf(radicale.longitude + 25 * 30));
    }
  });
});

describe('le profezioni dirette di Lilly', () => {
  const radix = mercanteDiLilly();
  const dirette = computeProfections(radix, { date: '1641-04-01', timezone: 'Europe/London' }, { directions: true })
    .lilly.directions!;
  const giorni = (significatore: ProfectionPointId, etichetta: string): number => {
    const trovata = dirette.list.find((d) => d.significator === significatore && d.promittor.label === etichetta);
    if (!trovata) throw new Error(`${significatore}: ${etichetta} assente`);
    return trovata.days;
  };

  it('rifanno la tavola dell\'Ascendente del 25° anno (p. 723)', () => {
    // Lilly arrotonda al giorno: «I take for them one day … eighteen».
    const tavola: Array<[string, number]> = [
      ['antiscion di Giove', 18],
      ['trigono destro di Saturno', 29],
      ['contrantiscion di Luna', 264],
      ['termine di Saturno in acquario', 284],
      ['opposizione di Marte', 295],
      ['trigono destro di Luna', 306],
      ['trigono sinistro di Mercurio', 328],
    ];
    for (const [etichetta, attesi] of tavola) {
      expect(Math.abs(giorni('ascendente', etichetta) - attesi), etichetta).toBeLessThan(1);
    }
    // I termini al grado che Lilly stampa, 13°, 20° e 26° del Capricorno (la regola di pp. 510 e
    // 515): i suoi giorni, 80, 151 e 224, non tornano con quei gradi. Per Giove sottrae 37'
    // invece di 23' (p. 724); per Marte e Saturno conta da 19° e 25°.
    const anno = 365.24236 / 30;
    expect(giorni('ascendente', 'termine di Giove in capricorno')).toBeCloseTo((6 + 23 / 60) * anno, 1);
    expect(giorni('ascendente', 'termine di Marte in capricorno')).toBeCloseTo((13 + 23 / 60) * anno, 1);
    expect(giorni('ascendente', 'termine di Saturno in capricorno')).toBeCloseTo((19 + 23 / 60) * anno, 1);
  });

  it('rifanno le tavole del Sole, della Luna e del Medio Cielo (p. 725)', () => {
    const tavola: Array<[ProfectionPointId, string, number]> = [
      ['sole', 'Venere', 3],
      ['luna', 'trigono destro di Mercurio', 22],
      ['luna', 'trigono destro di Sole', 59],
      ['luna', 'trigono destro di Venere', 63],
      ['luna', 'opposizione di Giove', 246],
      ['medio-cielo', 'trigono sinistro di Marte', 198],
      ['medio-cielo', 'opposizione di Luna', 208],
      ['medio-cielo', 'sestile sinistro di Mercurio', 230],
      ['medio-cielo', 'sestile sinistro di Sole', 267],
      ['medio-cielo', 'sestile sinistro di Venere', 271],
    ];
    for (const [significatore, etichetta, attesi] of tavola) {
      expect(Math.abs(giorni(significatore, etichetta) - attesi), `${significatore} ${etichetta}`).toBeLessThan(1);
    }
    // Due righe che non tornano col conto di Lilly stesso: ☉ □ ♂ 292 e ☉ ✶ ♃ 182.
    expect(giorni('sole', 'quadrato sinistro di Marte')).toBeCloseTo(295.6, 0);
    expect(giorni('sole', 'sestile destro di Giove')).toBeCloseTo(186.3, 0);
  });

  it('non vanno oltre un segno, e contano dal ritorno del Sole', () => {
    const p = computeProfections(radix, { date: '1641-04-01', timezone: 'Europe/London' }, { directions: true });
    for (const d of p.lilly.directions!.list) {
      expect(d.arc).toBeGreaterThanOrEqual(0);
      expect(d.arc).toBeLessThan(30);
      expect(Date.parse(d.date)).toBeGreaterThanOrEqual(Date.parse(p.year.start));
    }
    expect(p.lilly.directions!.note).toContain('stelle');
    // Senza la richiesta non ci sono.
    expect(computeProfections(radix, { date: '1641-04-01', timezone: 'Europe/London' }).lilly.directions).toBeUndefined();
  });
});

describe('le profezioni di Valente', () => {
  it('rifanno l\'esempio di IV.11 (p. 174): il 35° anno', () => {
    // ☉ ☿ ♒, ☽ ♏, ♄ ♋, ♃ ♎, ♀ ♑, ♂ e l'oroscopo ♍.
    const base = computeNatalChart({ date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' });
    const segno: Partial<Record<BodyId, number>> = { sole: 10, mercurio: 10, luna: 7, saturno: 3, giove: 6, venere: 9, marte: 5 };
    const natal: NatalChart = {
      ...base,
      bodies: base.bodies.map((body) => {
        const s = segno[body.id];
        if (s === undefined) return body;
        const longitude = s * 30 + 15;
        return { ...body, longitude, sign: signOf(longitude), signDegree: 15 };
      }),
      angles: { ...base.angles!, ascendant: 5 * 30 + 10 },
    };

    const v = valensProfection(natal, 34);
    const da = Object.fromEntries(v.points.map((p) => [p.id, p]));

    expect(v.currentYear).toBe(35);
    // «ἀπὸ τοῦ ὡροσκόπου καὶ Ἄρεος ἐπὶ Κρόνον ἐν Καρκίνῳ»
    expect(da['ascendente']).toMatchObject({ sign: 'cancro', receivers: ['saturno'], empty: false });
    expect(da['marte']).toMatchObject({ sign: 'cancro', receivers: ['saturno'] });
    // «ἀπὸ Σελήνης ἐπὶ Ἄρεα … καὶ ἀπὸ Ἀφροδίτης ἐπὶ Σελήνην»
    expect(da['luna']).toMatchObject({ sign: 'vergine', receivers: ['marte'] });
    expect(da['venere']).toMatchObject({ sign: 'scorpione', receivers: ['luna'] });
    // Un segno d'arrivo vuoto passa al suo signore: il Sole dall'Acquario va nel Sagittario.
    expect(da['sole']).toMatchObject({ sign: 'sagittario', receivers: ['giove'], empty: true });
    // «τὰ δ' κέντρα … ἀπολύειν ἀπ' αὐτῶν τοὺς ἐνιαυτούς» (p. 175): il Discendente nei Pesci va
    // nel Capricorno, da Venere; il Fondo Cielo, opposto al Medio Cielo, avanza come lui.
    expect(da['discendente']).toMatchObject({ radixSign: 'pesci', sign: 'capricorno', receivers: ['venere'] });
    const mc = da['medio-cielo']!;
    const ic = da['fondo-cielo']!;
    expect(ZODIAC_SIGNS.indexOf(ic.radixSign)).toBe((ZODIAC_SIGNS.indexOf(mc.radixSign) + 6) % 12);
    expect(ZODIAC_SIGNS.indexOf(ic.sign)).toBe((ZODIAC_SIGNS.indexOf(mc.sign) + 6) % 12);
    expect(v.points.map((p) => p.id).slice(0, 4)).toEqual(['ascendente', 'medio-cielo', 'discendente', 'fondo-cielo']);
    expect(v.source).toContain('IV.11');
    expect(v.source).toContain('quattro angoli');
    expect(v.note).toContain('Ananke');
  });
});

describe('il mese, il giorno e l\'ora di Valente (IV.28-29, Pingree pp. 194-195)', () => {
  const NAPOLI: BirthData = { date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' };
  const natal = computeNatalChart(NAPOLI);
  const sposta = (sign: string, by: number) => ZODIAC_SIGNS[(ZODIAC_SIGNS.indexOf(sign as never) + by) % 12];

  it('rifanno a mano il conto del giorno: anni compiuti per 5, più i giorni e gli intercalari', () => {
    const p = computeProfections(natal, { date: '2026-12-13', time: '10:00', timezone: 'Europe/Rome' });
    const sub = p.valens.subdivisions!;
    // 58 anni compiuti × 5 = 290; dal 12 marzo 2026, 14:30, al 13 dicembre, 10:00, 275 giorni
    // interi; gli intercalari dal 1972 al 2024 sono 14: 579, tolte 48 dozzine resta 3.
    expect(p.yearsCompleted).toBe(58);
    expect(sub.day.elapsedDays % 12).toBe((58 * 5 + 275 + 14) % 12);
    expect(sub.day.offset).toBe(3);
    expect(sub.day.start).toBe('2026-12-12T14:30+01:00');
    // Dalle 14:30 alle 10:00 passano 19 ore e mezza: nove coppie intere.
    expect(sub.hour.offset).toBe(9);
    expect(sub.hour.start).toBe('2026-12-13T08:30+01:00');
    expect(sub.source).toContain('Ermeia');
  });

  it('contano i giorni come l\'esempio di Valente in V.4, §§ 18-21 (Pingree p. 205)', () => {
    // Dal 13 Mechir di Adriano 4 (8 febbraio 120) al 10 Phaophi di Antonino 20 (7 ottobre 156), giuliani:
    // 13391 giorni passati. Valente: 36 × 5¼ + 243 = 432, tolti 360 resta 72, e dalla Vergine finisce nel Leone.
    const giorno = (y: number, m: number, d: number) => {
      const [anno, mese] = m < 3 ? [y - 1, m + 12] : [y, m];
      return Math.floor(365.25 * (anno + 4716)) + Math.floor(30.6001 * (mese + 1)) + d;
    };
    const passati = giorno(156, 10, 7) - giorno(120, 2, 8);
    expect(passati).toBe(13391);
    const data = new Date(Date.UTC(1968, 2, 12 + passati)).toISOString().slice(0, 10);
    const { day } = computeProfections(natal, { date: data, time: '15:00', timezone: 'Europe/Rome' }).valens.subdivisions!;
    expect(day.elapsedDays).toBe(passati);
    // Il conto di Valente comprende il segno di partenza: il settantaduesimo è undici segni più avanti.
    expect(day.offset).toBe((36 * 5.25 + 243 - 1) % 12);
    expect(sposta('vergine', day.offset)).toBe('leone');
    // In V.4 il conto parte dall'Ascendente: con la Vergine che sorge il giorno è del Leone, signore il Sole.
    const vergine = { ...natal, angles: { ...natal.angles!, ascendant: 160, descendant: 340 } };
    const own = computeProfections(vergine, { date: data, time: '15:00', timezone: 'Europe/Rome' }).valens.ownTimes!;
    expect(own.day).toMatchObject({ sign: 'leone', lord: 'sole', offset: 11 });
  });

  describe('i tempi di Valente stesso (V.4, pp. 203-205)', () => {
    const p = computeProfections(natal, { date: '2026-12-13', time: '10:00', timezone: 'Europe/Rome' });
    const own = p.valens.ownTimes!;

    it("dividono l'anno nei passaggi del Sole, senza vuoti, e segnano quello in corso", () => {
      expect(own.months).toHaveLength(13);
      expect(own.months[0]).toMatchObject({ sign: 'pesci', start: p.year.start });
      expect(own.months[12]).toMatchObject({ sign: 'pesci', end: p.year.end });
      for (let k = 1; k < 13; k += 1) expect(own.months[k]!.start).toBe(own.months[k - 1]!.end);
      // L'equinozio del 2026: 20 marzo, 14:46 UT.
      expect(own.months[1]).toMatchObject({ sign: 'ariete' });
      expect(own.months[1]!.start).toMatch(/^2026-03-20T15:4[567]/);
      expect(own.months.filter((m) => m.current).map((m) => m.sign)).toEqual(['sagittario']);
    });

    it("contano i luoghi degli anni nel segno, nei quadrati e all'opposto, e nessun altro", () => {
      const relazioni = new Map([[0, 'stesso segno'], [3, 'quadrato'], [6, 'opposizione'], [9, 'quadrato']]);
      for (const passaggio of [...own.months, ...own.transits]) {
        const attesi = p.valens.points.flatMap((punto) => {
          const d = (ZODIAC_SIGNS.indexOf(punto.sign) - ZODIAC_SIGNS.indexOf(passaggio.sign) + 12) % 12;
          const relation = relazioni.get(d);
          return relation ? [{ id: punto.id, relation }] : [];
        });
        expect(passaggio.places).toEqual(attesi);
      }
      expect(own.transits.map((t) => t.body).sort()).toEqual(['luna', 'marte', 'mercurio', 'venere']);
    });

    it("danno il mese e il giorno del «re» dall'Ascendente (§§ 1-3)", () => {
      const asc = signOf(natal.angles!.ascendant);
      const segno = (id: BodyId) => natal.bodies.find((b) => b.id === id)!.sign;
      const { month, day } = own.king!;
      expect(month).toMatchObject({ transitSign: 'sagittario', natalSign: segno('luna') });
      expect(day).toMatchObject({ transitSign: own.transits.find((t) => t.body === 'luna')!.sign, natalSign: segno('sole') });
      for (const conto of [month, day]) {
        expect(sposta(conto.transitSign, conto.offset)).toBe(conto.natalSign);
        expect(conto.sign).toBe(sposta(asc, conto.offset));
      }
    });

    it('nei segni vuoti dicono chi vi transita, accanto al signore (IV.11, § 31)', () => {
      for (const punto of p.valens.points) {
        if (!punto.empty) expect(punto.transiting).toBeUndefined();
        else {
          for (const t of own.transits) expect(punto.transiting!.includes(t.body)).toBe(t.sign === punto.sign);
          expect(punto.receivers).toHaveLength(1);
        }
      }
      // Col Sole nel segno d'arrivo di un segno vuoto, è lui che vi transita.
      const vuoto = p.valens.points.find((x) => x.empty)!;
      const mese = own.months.slice(1, 12).find((m) => m.sign === vuoto.sign)!;
      const data = new Date(Date.parse(mese.start) + 10 * 864e5).toISOString().slice(0, 10);
      const poi = computeProfections(natal, { date: data, timezone: 'Europe/Rome' });
      expect(poi.valens.points.find((x) => x.id === vuoto.id)!.transiting).toContain('sole');
    });

    it("senza ora di nascita restano i mesi, e non i conti dall'Ascendente", () => {
      const senza = computeNatalChart({ ...NAPOLI, time: undefined });
      const suoi = computeProfections(senza, { date: '2026-12-13', timezone: 'Europe/Rome' }).valens.ownTimes!;
      expect(suoi.months).toHaveLength(13);
      expect(suoi.day).toBeUndefined();
      expect(suoi.king).toBeUndefined();
    });
  });

  it('di giorno contano dal Sole di transito al Sole natale, e avanzano dal segno dell\'anno', () => {
    expect(natal.sect).toBe('diurna');
    const p = computeProfections(natal, { date: '2026-12-13', time: '10:00', timezone: 'Europe/Rome' });
    const sub = p.valens.subdivisions!;
    // Il Sole di transito nel Sagittario, il natale nei Pesci: tre segni avanti.
    expect(sub.month).toMatchObject({ luminary: 'sole', transitSign: 'sagittario', natalSign: 'pesci', offset: 3 });
    for (const punto of p.valens.points) {
      expect(punto.monthSign).toBe(sposta(punto.sign, 3));
      expect(punto.daySign).toBe(sposta(punto.monthSign!, 3));
      expect(punto.hourSign).toBe(sposta(punto.daySign!, 9));
    }
    // Alla lettera il mese arretra: un mese dopo il Sole è nel Capricorno, due segni ai Pesci.
    const dopo = computeProfections(natal, { date: '2027-01-13', time: '10:00', timezone: 'Europe/Rome' });
    expect(dopo.valens.subdivisions!.month.offset).toBe(2);
  });

  it('di notte contano dalla Luna', () => {
    const notte = computeNatalChart({ ...NAPOLI, time: '23:30' });
    expect(notte.sect).toBe('notturna');
    const p = computeProfections(notte, { date: '2026-12-13', time: '10:00', timezone: 'Europe/Rome' });
    const sub = p.valens.subdivisions!;
    const luna = notte.bodies.find((b) => b.id === 'luna')!;
    expect(sub.month.luminary).toBe('luna');
    expect(sub.month.natalSign).toBe(luna.sign);
    expect(sub.month.offset).toBe((ZODIAC_SIGNS.indexOf(luna.sign) - ZODIAC_SIGNS.indexOf(sub.month.transitSign) + 12) % 12);
  });

  it('senza ora di nascita non ci sono', () => {
    const senza = computeNatalChart({ ...NAPOLI, time: undefined });
    const p = computeProfections(senza, { date: '2026-12-13', timezone: 'Europe/Rome' });
    expect(p.valens.subdivisions).toBeUndefined();
    expect(p.valens.points[0]!.monthSign).toBeUndefined();
  });
});

describe('i lotti di Valente', () => {
  const base = computeNatalChart({ date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' });
  const con = (sect: 'diurna' | 'notturna', moon: number): NatalChart => ({
    ...base,
    sect,
    angles: { ...base.angles!, ascendant: 0, descendant: 180 },
    bodies: base.bodies.map((b) =>
      b.id === 'sole' ? { ...b, longitude: 100, sign: signOf(100) } : b.id === 'luna' ? { ...b, longitude: moon, sign: signOf(moon) } : b,
    ),
  });

  it('di giorno: la Fortuna dal Sole alla Luna, il Demone dalla Luna al Sole (III.14, II.22)', () => {
    expect(valensLots(con('diurna', 130))).toEqual({ fortuna: 30, demone: 330 });
  });

  it('di notte la Fortuna va dalla Luna al Sole finché la Luna è sopra la terra, poi torna dal Sole alla Luna', () => {
    // Sopra la terra: dal Discendente (180°) all'Ascendente (0°).
    expect(valensLots(con('notturna', 200))).toEqual({ fortuna: normalize360(100 - 200), demone: 100 });
    expect(valensLots(con('notturna', 130))).toEqual({ fortuna: 30, demone: 30 });
  });

  it('sono profetti con gli altri punti, ed Eros e Ananke no', () => {
    const v = valensProfection(con('diurna', 130), 1);
    const fortuna = v.points.find((p) => p.id === 'fortuna')!;
    const demone = v.points.find((p) => p.id === 'demone')!;
    expect(fortuna).toMatchObject({ radixSign: 'toro', sign: 'gemelli' });
    expect(demone).toMatchObject({ name: 'Demone', radixSign: 'pesci', sign: 'ariete' });
    expect(v.note).toMatch(/Eros.*espunge/);
  });
});

describe('i limiti', () => {
  const natal = computeNatalChart({ date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' });

  it('senza ora di nascita profettano i corpi e dicono che cosa manca', () => {
    const senza = computeNatalChart({ date: '1968-03-12', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' });
    const p = computeProfections(senza, { date: '2026-12-06', timezone: 'Europe/Rome' });
    expect(p.lilly.points.map((x) => x.id)).not.toContain('ascendente');
    expect(p.lilly.points.map((x) => x.id)).not.toContain('fortuna');
    expect(p.lilly.points.map((x) => x.id)).toContain('sole');
    expect(p.lilly.cusps).toHaveLength(0);
    expect(p.lilly.lordOfYear).toBeUndefined();
    expect(p.valens.points.map((x) => x.id)).not.toContain('ascendente');
    expect(p.valens.points.map((x) => x.id)).not.toContain('fondo-cielo');
    expect(p.warnings.join(' ')).toMatch(/signore dell'anno/);
  });

  it('rifiutano un istante prima della nascita e lo zodiaco siderale', () => {
    expect(() => computeProfections(natal, { date: '1960-01-01', timezone: 'Europe/Rome' })).toThrow(ChartError);
    const siderale = computeNatalChart({ date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' }, { zodiac: 'siderale' });
    expect(() => computeProfections(siderale, { date: '2026-12-06', timezone: 'Europe/Rome' })).toThrow(/tropicale/);
  });

  it('nell\'anno della nascita contano zero anni', () => {
    const p = computeProfections(natal, { date: '1968-06-01', timezone: 'Europe/Rome' });
    expect(p.yearsCompleted).toBe(0);
    expect(p.valens.currentYear).toBe(1);
    for (const punto of p.lilly.points) expect(punto.longitude).toBeCloseTo(punto.radix, 9);
  });
});

describe('profezioniDellaRivoluzione', () => {
  const NAPOLI: BirthData = { date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' };

  it("sono quelle del giorno dopo il ritorno, con le dirette, nell'anno che la rivoluzione apre", () => {
    const natal = computeNatalChart(NAPOLI);
    const ret = computeReturn(natal, { kind: 'solare', year: 2026 });
    const profezioni = profezioniDellaRivoluzione(natal, ret);
    const attese = computeProfections(natal, { date: '2026-03-13', timezone: 'Europe/Rome' }, { directions: true });
    expect(profezioni).toEqual(attese);
    expect(profezioni.lilly.directions).toBeDefined();
    expect(profezioni.yearsCompleted).toBe(58);
  });

  it('passano il cambio di mese e di anno', () => {
    const natal = computeNatalChart({ ...NAPOLI, date: '1968-12-31' });
    const ret = computeReturn(natal, { kind: 'solare', year: 2026 });
    expect(ret.chart.input.date).toBe('2026-12-31');
    const profezioni = profezioniDellaRivoluzione(natal, ret);
    expect(profezioni.yearsCompleted).toBe(58);
  });

  it('sono quelle dell\'anno aperto anche se il ritorno è eretto molto più a ovest', () => {
    // La data della figura, a Los Angeles, è ancora quella del giorno prima di Auckland.
    const natal = computeNatalChart({
      date: '1980-05-10', time: '08:00', latitude: -36.85, longitude: 174.76, timezone: 'Pacific/Auckland',
    });
    const place = { latitude: 34.05, longitude: -118.24, timezone: 'America/Los_Angeles' };
    for (let year = 1990; year < 2030; year += 1) {
      const ret = computeReturn(natal, { kind: 'solare', year, place });
      expect(profezioniDellaRivoluzione(natal, ret).yearsCompleted, String(year)).toBe(year - 1980);
    }
  });

  it('oltre la fine delle effemeridi sono una data non valida, non un guasto', () => {
    const natal = computeNatalChart(NAPOLI);
    expect(() => computeProfections(natal, { date: '9999-12-31', timezone: 'Europe/Rome' })).toThrow(
      expect.objectContaining({ code: 'DATA_NON_VALIDA' }) as Error,
    );
  });

  it('con la lunare non ci sono', () => {
    const natal = computeNatalChart(NAPOLI);
    const ret = computeReturn(natal, { kind: 'lunare', from: '2026-12-01' });
    expect(() => profezioniDellaRivoluzione(natal, ret)).toThrow(ChartError);
  });
});
