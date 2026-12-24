import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { computeComposite, geocentricLatitude } from '../src/composito.js';
import { degreeInSign, signedDifference, signOf } from '../src/math.js';
import type { BodyId, NatalChart } from '../src/types.js';

const gm = (gradi: number, primi: number): number => gradi + primi / 60;
const base = computeNatalChart({ date: '1950-01-01', time: '12:00', latitude: 42, longitude: -71, timezone: 'UTC' });

/** Un tema con le posizioni di Hand, in gradi da 0° Ariete (pp. 14-15). */
function tema(posizioni: Partial<Record<BodyId, number>>, mc: number, asc: number): NatalChart {
  return {
    ...base,
    bodies: base.bodies.flatMap((b) => {
      const longitude = posizioni[b.id];
      return longitude === undefined ? [] : [{ ...b, longitude, sign: signOf(longitude), signDegree: degreeInSign(longitude) }];
    }),
    angles: { ...base.angles!, midheaven: mc, ascendant: asc },
  };
}

const persona1 = tema(
  {
    sole: gm(253, 13), luna: gm(223, 58), mercurio: gm(255, 56), venere: gm(257, 58), marte: gm(233, 14),
    giove: gm(114, 21), saturno: gm(68, 41), urano: gm(62, 8), nettuno: gm(181, 50), plutone: gm(127, 3),
    'nodo-nord': gm(148, 20),
  },
  gm(351, 33),
  gm(102, 15),
);
const persona2 = tema(
  {
    sole: gm(172, 14), luna: gm(147, 11), mercurio: gm(158, 37), venere: gm(193, 57), marte: gm(191, 10),
    giove: gm(160, 56), saturno: gm(99, 28), urano: gm(73, 9), nettuno: gm(183, 32), plutone: gm(129, 34),
    'nodo-nord': gm(116, 5),
  },
  gm(3, 6),
  gm(112, 7),
);

const vicino = (a: number, b: number, tolleranza = 1 / 60) => expect(Math.abs(signedDifference(a, b))).toBeLessThanOrEqual(tolleranza);

describe('il composito di Hand', () => {
  const composito = computeComposite(persona1, persona2, { residence: { latitude: gm(41, 47) } });
  const di = (id: string) => composito.bodies.find((p) => p.id === id)!.longitude;

  it('rifà i punti medi dell\'esempio di pp. 14-15', () => {
    const attesi: Array<[string, number]> = [
      ['sole', gm(212, 44)], ['luna', gm(185, 35)], ['mercurio', gm(207, 17)], ['venere', gm(225, 58)],
      ['marte', gm(212, 12)], ['giove', gm(137, 39)], ['saturno', gm(84, 5)], ['urano', gm(67, 39)],
      ['nettuno', gm(182, 41)], ['plutone', gm(128, 19)], ['nodo-nord', gm(132, 13)],
    ];
    // Hand arrotonda il mezzo primo: un primo di tolleranza.
    for (const [id, attesa] of attesi) vicino(di(id), attesa);
    // Il Medio Cielo: la somma diviso due dà il punto più lontano, e Hand ne prende l'opposto: 27°20' ♓.
    vicino(composito.midheaven!.longitude, gm(357, 20));
    vicino(composito.ascendant!.longitude, gm(107, 11));
  });

  it('erige le case dal Medio Cielo composito alla latitudine geocentrica della residenza (pp. 15-17)', () => {
    // «geographic latitude 41°N47' geocentric latitude 41°N36'»
    expect(Math.abs(geocentricLatitude(gm(41, 47)) - gm(41, 36))).toBeLessThan(1 / 60);
    expect(composito.houseSystem).toBe('koch');
    // «The final answer, 17° ♋ 27'», e a p. 18 la seconda 11°00', la terza 4°03'.
    vicino(composito.houses[0]!.longitude, gm(107, 27));
    vicino(composito.houses[1]!.longitude, gm(131, 0));
    vicino(composito.houses[2]!.longitude, gm(154, 3), 2 / 60);
    vicino(composito.houses[9]!.longitude, gm(357, 20));
    // L'Ascendente composito (17°11') non è la cuspide della prima (17°27').
    expect(composito.ascendant!.longitude).not.toBeCloseTo(composito.houses[0]!.longitude, 2);
  });

  it('dà il punto più lontano oltre i 150°, e per Mercurio e Venere quando i Soli sono quasi opposti (p. 12)', () => {
    expect(composito.bodies.every((p) => p.farther === undefined || p.separation > 150)).toBe(true);
    const opposti = computeComposite(
      tema({ sole: 10, mercurio: 20, venere: 30, luna: 100 }, 0, 90),
      tema({ sole: 175, mercurio: 160, venere: 150, luna: 110 }, 10, 100),
    );
    const p = (id: string) => opposti.bodies.find((x) => x.id === id)!;
    expect(p('sole').farther).toBeDefined();
    // Mercurio e Venere distano 140° e 120°: il punto più lontano viene dalla preferenza di Hand.
    expect(p('mercurio').separation).toBeLessThan(150);
    expect(p('mercurio').farther).toBeDefined();
    expect(p('venere').farther).toBeDefined();
    expect(p('luna').farther).toBeUndefined();
    expect(opposti.warnings.join(' ')).toMatch(/più di 150°/);
    // Senza residenza, niente case.
    expect(opposti.houses).toHaveLength(0);
    expect(opposti.warnings.join(' ')).toMatch(/residenza/);
  });

  it('dà gli aspetti fra i punti medi senza verso', () => {
    expect(composito.aspects.length).toBeGreaterThan(0);
    for (const a of composito.aspects) expect(a).not.toHaveProperty('applying');
    expect(composito.source).toContain('p. 12');
  });

  it('senza l\'ora di uno dei due non ha angoli né case', () => {
    const senza = { ...persona2, angles: undefined, houses: [] } as NatalChart;
    const c = computeComposite(persona1, senza, { residence: { latitude: 45 } });
    expect(c.midheaven).toBeUndefined();
    expect(c.houses).toHaveLength(0);
    expect(c.warnings.join(' ')).toMatch(/senza ora/);
  });
});

describe('il composito ai bordi', () => {
  it('rifiuta lo zodiaco siderale, con o senza residenza', () => {
    const nascita = { date: '1950-01-01', time: '12:00', latitude: 42, longitude: -71, timezone: 'UTC' };
    const siderale = computeNatalChart(nascita, { zodiac: 'siderale' });
    for (const options of [{}, { residence: { latitude: 45 } }]) {
      expect(() => computeComposite(siderale, siderale, options)).toThrow(
        expect.objectContaining({ code: 'ZODIACO_NON_TROPICALE' }) as Error,
      );
    }
  });

  it('oltre il circolo polare dice che le case sono di Porfirio', () => {
    const ripieghi = (latitude: number, houseSystem?: 'placidus' | 'equale') =>
      computeComposite(persona1, persona2, { residence: { latitude }, ...(houseSystem ? { houseSystem } : {}) })
        .warnings.filter((w) => w.includes('Porfirio')).length;
    for (const latitudine of [69.65, -75, 90]) {
      expect(ripieghi(latitudine)).toBe(1);
      expect(ripieghi(latitudine, 'placidus')).toBe(1);
    }
    expect(ripieghi(45)).toBe(0);
    expect(ripieghi(69.65, 'equale')).toBe(0);
  });

  it('dice quando la decima di Regiomontano è opposta al Medio Cielo composito', () => {
    let rovesciate = 0;
    for (let mc = 0; mc < 360; mc += 15) {
      const c = computeComposite(tema({ sole: 10 }, mc, 90), tema({ sole: 20 }, mc, 90), {
        residence: { latitude: 75 },
        houseSystem: 'regiomontano',
      });
      const opposta = Math.abs(signedDifference(c.houses[9]!.longitude, mc)) > 90;
      if (opposta) rovesciate += 1;
      expect(c.warnings.some((w) => w.includes('opposta al Medio Cielo'))).toBe(opposta);
    }
    expect(rovesciate).toBeGreaterThan(0);
  });
});
