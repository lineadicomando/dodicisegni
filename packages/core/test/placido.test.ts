import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { initEphemeris } from '../src/ephemeris.js';
import { ChartError } from '../src/errors.js';
import { normalize360, signedDifference } from '../src/math.js';
import { computePlacidusProgression, computePlacidusSecondary, placidusYears } from '../src/placido.js';
import type { BirthData } from '../src/types.js';

const at = (sign: number, degrees: number, minutes: number): number => sign * 30 + degrees + minutes / 60;

/**
 * Filippo III di Spagna, l'esempio III di Placido (*Tabulae primi mobilis*,
 * pp. 66-67): 14 aprile 1578 giuliano, giorno 14, 14h 47m P.M. contate dal
 * mezzogiorno («D. H. M.» sulla figura), cioè le 2h 47m del 15, il 25 gregoriano; Madrid.
 */
const FILIPPO: BirthData = {
  date: '1578-04-25',
  time: '02:47',
  clock: 'tempo-vero-locale',
  latitude: 40.4167,
  longitude: -3.7,
  timezone: 'Europe/Madrid',
};
const natal = computeNatalChart(FILIPPO, { houseSystem: 'regiomontano' });

const ra = (lon: number): number => {
  const eps = (23.5 * Math.PI) / 180;
  const l = (lon * Math.PI) / 180;
  return normalize360((Math.atan2(Math.sin(l) * Math.cos(eps), Math.cos(l)) * 180) / Math.PI);
};

describe('la misura del tempo di Placido', () => {
  it('dà all\'arco di 42°14\' i 43 giorni del Sole, cioè 43 anni (p. 66)', () => {
    // «Hunc Arcum … iungo cum Ascensione recta Solis … ad quam Sol à die natalis peruenit diebus 43.»
    const anni = placidusYears(natal, 42 + 14 / 60, initEphemeris());
    expect(anni).toBeGreaterThan(42.5);
    expect(anni).toBeLessThan(43.2);
  });
});

describe('le direzioni secondarie di Placido', () => {
  // 42 anni, 11 mesi e 7 giorni: «addo dies 42. pro tot Annis horas 22. pro mensib. 11. & minuta 28. pro 7. diebus».
  const sec = computePlacidusSecondary(natal, { date: '1621-04-01', time: '02:47', timezone: 'Europe/Madrid' });

  it('erigono la figura un giorno dopo la nascita per anno, vicino all\'istante di Placido', () => {
    // «fiunt Directiones secundariæ die 27. Maij 1578. cum hor. 13. m. 15. P.M.»: il 28 maggio alle 1h 15m
    // giuliano, il 7 giugno gregoriano. Il tempo di Placido è vero, non medio, e l'anno tropico non fa mesi di trenta giorni.
    const placido = Date.UTC(1578, 5, 7, 1, 15) + 3.7 * 4 * 60_000;
    expect(Math.abs(Date.parse(sec.chart.time.utc) - placido)).toBeLessThan(60 * 60_000);
    expect(sec.chart.time.julianDayUT - natal.time.julianDayUT).toBeCloseTo(sec.age, 9);
    // Il Sole del giorno: 15°40' ♊ nella tavola di p. 66.
    expect(Math.abs(signedDifference(sec.chart.bodies.find((b) => b.id === 'sole')!.longitude, at(2, 15, 40)))).toBeLessThan(0.1);
  });

  it('hanno i cardini del cielo di quell\'istante (p. 67)', () => {
    // «ponitur in Horoscopo gr. 5. m. 45. ♈. & in Culmine gr. 3. ♑.»; alla nascita l'AR del Medio Cielo è 253°9'.
    expect(Math.abs(signedDifference(sec.chart.angles!.midheaven, at(9, 3, 0)))).toBeLessThan(1);
    expect(Math.abs(signedDifference(sec.chart.angles!.ascendant, at(0, 5, 45)))).toBeLessThan(1);
    expect(Math.abs(signedDifference(ra(natal.angles!.midheaven), 253 + 9 / 60))).toBeLessThan(1);
    expect(sec.chart.houses).toHaveLength(12);
  });

  it('danno le familiarità dei luminari e dei cardini senza soglia, con l\'istante', () => {
    const significatori = new Set(sec.familiarities.map((f) => f.significator));
    expect(significatori).toEqual(new Set(['sole', 'luna', 'ascendente', 'medio-cielo']));
    for (const f of sec.familiarities) {
      if (f.aspect !== 'parallelo') expect(Math.abs(f.arc)).toBeLessThanOrEqual(30);
      if (f.yearsToExact !== undefined) expect(f.date).toBeDefined();
    }
    // Un cardine fa un giro in un anno di vita: una familiarità coi cardini si compie entro l'anno.
    const coiCardini = sec.familiarities.filter((f) => f.significator === 'medio-cielo' && f.aspect !== 'parallelo');
    for (const f of coiCardini) expect(Math.abs(f.yearsToExact!)).toBeLessThan(0.2);
    expect(sec.source).toContain('XXXIX');
  });
});

describe('le familiarità di Placido', () => {
  const sec = computePlacidusSecondary(natal, { date: '1621-04-01', time: '02:47', timezone: 'Europe/Madrid' });
  const pro = computePlacidusProgression(natal, { date: '1621-04-01', time: '02:47', timezone: 'Europe/Madrid' });

  it('contano il parallelo da parti opposte: «Sol in Parallelo Declinationis ♄» (p. 66)', () => {
    // Il Sole a 15°40' ♊ è a nord, Saturno a 22°50' ♑ a sud.
    const f = sec.familiarities.find(
      (x) => x.significator === 'sole' && x.promittor.body === 'saturno' && x.promittor.of === 'mobile' && x.aspect === 'parallelo',
    )!;
    expect(f.regions).toBe('opposte');
    expect(Math.abs(f.arc)).toBeLessThan(1.5);
  });

  it('dicono la parte solo del parallelo', () => {
    for (const f of [...sec.familiarities, ...pro.familiarities]) {
      expect(f.regions !== undefined).toBe(f.aspect === 'parallelo');
    }
  });

  it('confrontano ciascun luminare col proprio luogo natale, e mai con sé stesso (pp. 53, 83, 99, 101)', () => {
    for (const { familiarities } of [sec, pro]) {
      for (const id of ['sole', 'luna'] as const) {
        const proprie = familiarities.filter((f) => f.significator === id && f.promittor.body === id);
        expect(proprie.map((f) => f.promittor.of)).toEqual(['natale', 'natale']);
      }
    }
  });
});

describe('le progressioni di Placido', () => {
  it('mettono l\'anno 43 alla lunazione del 5 ottobre 1581, con la Luna a 21° ♑ (p. 67)', () => {
    // «Progressiones pro Annis 43. expletis contingunt die 5. Octob. 1581. dum ☽ haberet p. 21. ♑»: il 15 gregoriano.
    const p = computePlacidusProgression(natal, { date: '1621-05-01', timezone: 'Europe/Madrid' });
    expect(p.lunation.index).toBe(43);
    expect(Math.abs(Date.parse(p.lunation.utc) - Date.UTC(1581, 9, 15))).toBeLessThan(1.5 * 86_400_000);
    const luna = p.bodies.find((b) => b.id === 'luna')!;
    expect(Math.abs(signedDifference(luna.longitude - p.moonAdvance, at(9, 21, 0)))).toBeLessThan(2);
  });

  it('avanzano la Luna di 32°30\' per mese: a 42 anni e 11 mesi è dove Placido la mette (p. 67)', () => {
    // «oportet autem detrahere gr. 24. itaut ☽ ponatur in gr. 27. ♐»
    const p = computePlacidusProgression(natal, { date: '1621-04-01', time: '02:47', timezone: 'Europe/Madrid' });
    expect(p.lunation.index).toBe(42);
    expect(p.moonAdvance).toBeCloseTo(390 * (p.age - 42), 6);
    const luna = p.bodies.find((b) => b.id === 'luna')!;
    expect(Math.abs(signedDifference(luna.longitude, at(8, 27, 0)))).toBeLessThan(2);
  });

  it('sono il cielo dell\'istante in cui la Luna arriva al suo luogo, tutti i pianeti compresi (pp. 67, 62, 101)', () => {
    // Filippo III, p. 67: ☉ 20°0' ♎ (alla lunazione era a 22°), ♄ 22°19' ♒, ♂ 28°15' ♎.
    const p = computePlacidusProgression(natal, { date: '1621-04-01', time: '02:47', timezone: 'Europe/Madrid' });
    const lon = (id: string): number => p.bodies.find((b) => b.id === id)!.longitude;
    expect(Math.abs(signedDifference(lon('sole'), at(6, 20, 0)))).toBeLessThan(0.5);
    expect(Math.abs(signedDifference(lon('saturno'), at(10, 22, 19)))).toBeLessThan(0.5);
    expect(Math.abs(signedDifference(lon('marte'), at(6, 28, 15)))).toBeLessThan(0.5);
    // La figura è un cielo vero: gli stessi luoghi all'istante che dichiara.
    const cielo = computeNatalChart({
      date: p.figure.utc.slice(0, 10),
      time: p.figure.utc.slice(11, 16),
      latitude: 0,
      longitude: 0,
      timezone: 'UTC',
    });
    for (const b of p.bodies) {
      const suo = cielo.bodies.find((x) => x.id === b.id)!.longitude;
      expect(Math.abs(signedDifference(b.longitude, suo)), b.id).toBeLessThan(0.02);
    }
  });

  it('danno le familiarità dei soli luminari', () => {
    const p = computePlacidusProgression(natal, { date: '1621-04-01', timezone: 'Europe/Madrid' });
    expect(new Set(p.familiarities.map((f) => f.significator))).toEqual(new Set(['sole', 'luna']));
  });
});

describe('i limiti', () => {
  it('rifiutano un istante prima della nascita e lo zodiaco siderale', () => {
    expect(() => computePlacidusSecondary(natal, { date: '1570-01-01', timezone: 'Europe/Madrid' })).toThrow(ChartError);
    const siderale = computeNatalChart(FILIPPO, { zodiac: 'siderale' });
    expect(() => computePlacidusProgression(siderale, { date: '1600-01-01', timezone: 'Europe/Madrid' })).toThrow(/tropicali/);
  });

  it('senza ora la secondaria non ha cardini', () => {
    const senza = computeNatalChart({ ...FILIPPO, time: undefined, clock: undefined });
    const sec = computePlacidusSecondary(senza, { date: '1600-01-01', timezone: 'Europe/Madrid' });
    expect(sec.chart.angles).toBeUndefined();
    expect(new Set(sec.familiarities.map((f) => f.significator))).toEqual(new Set(['sole', 'luna']));
    expect(sec.warnings.join(' ')).toMatch(/cardini/);
  });
});

describe('le secondarie oltre il circolo polare', () => {
  it('hanno le familiarità dei cardini della figura, anche quando Swiss Ephemeris li rovescia', () => {
    const ANGOLI: Record<string, number> = { congiunzione: 0, sestile: 60, quadrato: 90, trigono: 120, opposizione: 180 };
    for (const latitude of [69.65, -69.65]) {
      for (const houseSystem of ['placidus', 'regiomontano'] as const) {
        for (let ora = 0; ora < 24; ora += 1) {
          const nato = computeNatalChart(
            { date: '1970-06-10', time: `${String(ora).padStart(2, '0')}:00`, latitude, longitude: 18.95, timezone: 'Europe/Oslo' },
            { houseSystem },
          );
          const { chart, familiarities } = computePlacidusSecondary(nato, { date: '2010-01-01', timezone: 'Europe/Oslo' });
          const cardini = { ascendente: chart.angles!.ascendant, 'medio-cielo': chart.angles!.midheaven };
          for (const f of familiarities) {
            if (f.aspect === 'parallelo' || !(f.significator in cardini)) continue;
            const figura = f.promittor.of === 'natale' ? nato : chart;
            const corpo = figura.bodies.find((b) => b.id === f.promittor.body)!.longitude;
            const sep = Math.abs(signedDifference(cardini[f.significator as keyof typeof cardini], corpo));
            const dove = `${latitude} ${houseSystem} ${ora}h ${f.significator} ${f.aspect} ${f.promittor.body} ${f.promittor.of}`;
            expect(Math.abs(sep - ANGOLI[f.aspect]! - f.arc), dove).toBeLessThan(0.1);
          }
        }
      }
    }
  });
});
