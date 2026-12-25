import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { ChartError } from '../src/errors.js';
import { degreeInSign, signOf } from '../src/math.js';
import { computeSynastry } from '../src/sinastria.js';
import type { BodyId, NatalChart } from '../src/types.js';

const base = computeNatalChart({ date: '1950-01-01', time: '12:00', latitude: 45, longitude: 9, timezone: 'UTC' });

function tema(posizioni: Partial<Record<BodyId, number>>, conOra = true): NatalChart {
  const t: NatalChart = {
    ...base,
    bodies: base.bodies.flatMap((b) => {
      const longitude = posizioni[b.id];
      return longitude === undefined ? [] : [{ ...b, longitude, sign: signOf(longitude), signDegree: degreeInSign(longitude) }];
    }),
  };
  if (!conOra) return { ...t, angles: undefined, houses: [], time: { ...t.time, timeKnown: false } } as NatalChart;
  return t;
}

describe('la sinastria di Tolomeo (IV.5)', () => {
  // Primo: ☉ 10° ♈, ☽ 5° ♌. Secondo: ☉ 28° ♐ (trigono di segno al ☉ ♈), ☽ 2° ♎ (opposizione al ☉ ♈, sestile alla ☽ ♌).
  const s = computeSynastry(tema({ sole: 10, luna: 125 }), tema({ sole: 268, luna: 182 }));
  const coppia = (f: string, t: string) => s.ptolemy.luminaries.find((p) => `${p.from.side}-${p.from.id}` === f && `${p.to.side}-${p.to.id}` === t)!;

  it('confronta le quattro coppie di luminari per segno, e segna lo scambio', () => {
    expect(s.ptolemy.luminaries).toHaveLength(4);
    expect(coppia('primo-sole', 'secondo-sole')).toMatchObject({ signs: 4, relation: 'trigono', quality: 'armonico', exchange: false });
    expect(coppia('primo-luna', 'secondo-luna')).toMatchObject({ relation: 'sestile', quality: 'armonico' });
    expect(coppia('primo-sole', 'secondo-luna')).toMatchObject({ relation: 'opposizione', quality: 'disarmonico', exchange: true });
    // ☽ 5° ♌ e ☉ 28° ♐: segni a quattro, trigono anche se a 143° in longitudine: conta il segno.
    expect(coppia('primo-luna', 'secondo-sole')).toMatchObject({ relation: 'trigono', exchange: true });
    expect(s.ptolemy.source).toContain('IV.5');
  });

  it('dice disgiunti i segni contigui e quelli a cinque', () => {
    const d = computeSynastry(tema({ sole: 10, luna: 40 }), tema({ sole: 35, luna: 190 }));
    const p = d.ptolemy.luminaries;
    expect(p.find((x) => x.from.id === 'sole' && x.to.id === 'sole')).toMatchObject({ relation: 'disgiunti', quality: 'disgiunto' });
    expect(p.find((x) => x.from.id === 'luna' && x.to.id === 'luna')).toMatchObject({ signs: 5, relation: 'disgiunti' });
  });

  it('dà i pianeti che guardano i luminari per segno, dei due temi', () => {
    const t = computeSynastry(tema({ sole: 10, luna: 125, giove: 130 }), tema({ sole: 268, luna: 182, saturno: 190 }));
    expect(t.ptolemy.testimonies).toContainEqual({
      luminary: { side: 'primo', id: 'sole' },
      planet: { side: 'secondo', id: 'saturno' },
      relation: 'opposizione',
    });
    expect(t.ptolemy.testimonies).toContainEqual({
      luminary: { side: 'primo', id: 'luna' },
      planet: { side: 'primo', id: 'giove' },
      relation: 'stesso segno',
    });
  });
});

describe('la sinastria di Davison (cap. 7, p. 97)', () => {
  it('usa 3° ai maggiori, 5° coi luminari e 1°30\' ai minori, e lo dichiara', () => {
    const s = computeSynastry(
      tema({ sole: 10, marte: 100, venere: 200, saturno: 300 }),
      tema({ luna: 134.9, marte: 202.9, giove: 345.5, mercurio: 200 + 3.1 }),
      { minorAspects: true },
    );
    const di = (a: string, b: string) => s.davison.aspects.find((x) => x.from.id === a && x.to.id === b);
    // ☉ 10° e ☽ 134°54': trigono a 4°54', dentro i 5° coi luminari.
    expect(di('sole', 'luna')).toMatchObject({ aspect: 'trigono', allowed: 5 });
    // ♂ 100° e ♂ 202°54': quadrato a 12°54'? no: a 102°54', fuori; ♀ 200° e ♂ 202°54': congiunzione a 2°54', dentro i 3°.
    expect(di('venere', 'marte')).toMatchObject({ aspect: 'congiunzione', allowed: 3 });
    // ♀ 200° e ☿ 203°06': 3°06', fuori dai 3°.
    expect(di('venere', 'mercurio')).toBeUndefined();
    // ♄ 300° e ♃ 345°30': semiquadrato a 0°30', dentro il grado e mezzo.
    expect(di('saturno', 'giove')).toMatchObject({ aspect: 'semiquadrato', allowed: 1.5 });
    expect(s.davison.orbs).toMatchObject({ major: 3, luminaryBonus: 2, minor: 1.5, withinDavison: true });
  });

  it('senza i minori non li calcola, e non ha i quintili di altre scuole', () => {
    const s = computeSynastry(tema({ saturno: 300 }), tema({ giove: 345.5, venere: 300 + 72 }), { minorAspects: true });
    expect(s.davison.aspects.map((x) => x.aspect)).not.toContain('quintile');
    const senza = computeSynastry(tema({ saturno: 300 }), tema({ giove: 345.5 }));
    expect(senza.davison.aspects.filter((x) => x.from.id === 'saturno' && x.to.id === 'giove')).toHaveLength(0);
  });

  it('accetta le orbite di chi consulta, e dice quando escono da Davison', () => {
    const dentro = computeSynastry(tema({ sole: 10 }), tema({ luna: 10 }), { orbs: { major: 2, luminaryBonus: 1 } });
    expect(dentro.davison.orbs.withinDavison).toBe(true);
    const fuori = computeSynastry(tema({ sole: 10 }), tema({ luna: 10 }), { orbs: { major: 6 } });
    expect(fuori.davison.orbs).toMatchObject({ major: 6, withinDavison: false });
    expect(fuori.warnings.join(' ')).toMatch(/non di Davison/);
    expect(() => computeSynastry(tema({ sole: 10 }), tema({ luna: 10 }), { orbs: { minor: -1 } })).toThrow(ChartError);
  });

  it('mette i corpi di ciascuno nelle case dell\'altro, e senza ora dice che mancano', () => {
    const s = computeSynastry(tema({ sole: 10, luna: 125 }), tema({ sole: 268, luna: 182 }, false));
    expect(s.davison.overlays.every((o) => o.side === 'secondo')).toBe(true);
    expect(s.davison.overlays.length).toBeGreaterThan(0);
    expect(s.warnings.join(' ')).toMatch(/senza ora non ha case/);
    expect(s.warnings.join(' ')).toMatch(/Luna può cambiare segno/);
  });
});

describe('le orbite larghe della sinastria', () => {
  it("prendono l'aspetto più stretto, non il primo che ci sta", () => {
    // Con 15° più 15° ai luminari gli intervalli si sovrappongono: a 80° ci sono il sestile e il quadrato.
    for (let distanza = 0; distanza <= 180; distanza += 1) {
      const a = { ...base, angles: undefined, houses: [], bodies: [{ ...base.bodies[0]!, longitude: 0 }] } as NatalChart;
      const b = { ...a, bodies: [{ ...base.bodies[0]!, longitude: distanza }] } as NatalChart;
      const [x] = computeSynastry(a, b, { orbs: { major: 15, luminaryBonus: 15 } }).davison.aspects;
      const minimo = Math.min(...[0, 60, 90, 120, 180].map((angolo) => Math.abs(distanza - angolo)));
      expect(x!.orb, String(distanza)).toBeCloseTo(minimo, 9);
    }
  });
});

describe("l'amicizia e l'inimicizia di Tolomeo (IV.7)", () => {
  // Ascendente, Sole e Luna di ognuno: la Fortuna viene da sé, Asc + ☽ − ☉ (III.10, p. 275).
  const conAsc = (sole: number, luna: number, ascendant: number, altri: Partial<Record<BodyId, number>> = {}): NatalChart => {
    const t = tema({ sole, luna, ...altri });
    return { ...t, angles: { ...t.angles!, ascendant } };
  };
  const di = (a: NatalChart, b: NatalChart) => computeSynastry(a, b).friendship;

  it('conta la Fortuna dal Sole alla Luna di giorno e di notte, senza guardare quella del tema', () => {
    const f = di(conAsc(100, 40, 200), conAsc(10, 50, 200));
    // 200 + 40 − 100 = 140; 200 + 50 − 10 = 240.
    expect(f.places.find((p) => p.id === 'fortuna')!.longitudes).toEqual({ primo: 140, secondo: 240 });
    const notturno = computeNatalChart({ date: '1950-01-01', time: '23:00', latitude: 45, longitude: 9, timezone: 'UTC' });
    const suo = di(notturno, notturno).places.find((p) => p.id === 'fortuna')!.longitudes.primo;
    const diurna = computeNatalChart(
      { date: '1950-01-01', time: '23:00', latitude: 45, longitude: 9, timezone: 'UTC' },
      { partOfFortuneFormula: 'diurna' },
    );
    expect(notturno.sect).toBe('notturna');
    expect(suo).toBeCloseTo(diurna.partOfFortune!.longitude, 9);
    expect(suo).not.toBeCloseTo(notturno.partOfFortune!.longitude, 3);
  });

  it('negli stessi segni, con gli Ascendenti entro 17°, li dice tutti', () => {
    const f = di(conAsc(10, 50, 200), conAsc(12, 51, 205));
    expect(f.sameOrExchanged).toEqual({ places: ['sole', 'luna', 'ascendente', 'fortuna'], allOrMost: true });
    expect(f.disjunctOrOpposite).toEqual({ places: [], allOrMost: false });
    expect(f.ascendants).toEqual({ distance: 5, within17: true });
    expect(f.exchanges).toEqual([]);
    expect(f.places.map((p) => p.kind)).toEqual(['scelta', 'scelta', 'piacere o dolore', 'bisogno']);
  });

  it('trova lo scambio solo se vale nei due versi', () => {
    // ☉ I ♈, ☽ I ♌; ☉ II ♌, ☽ II ♈.
    expect(di(conAsc(10, 130, 200), conAsc(125, 15, 20)).exchanges).toEqual([['sole', 'luna']]);
    expect(di(conAsc(10, 130, 200), conAsc(125, 45, 20)).exchanges).toEqual([]);
  });

  it('distingue le quattro parti di p. 415, e il limite dei 17° cade su 17°', () => {
    // ☉ ♈-♉ disgiunti, ☽ ♈-♋ quadrato, Asc ♈-♌ trigono.
    const f = di(conAsc(10, 10, 10), conAsc(40, 100, 130));
    const parte = (id: string) => f.places.find((p) => p.id === id)!.tendency;
    expect([parte('sole'), parte('luna'), parte('ascendente')]).toEqual(['inimicizia', 'antipatia minore', 'simpatia minore']);
    expect(di(conAsc(0, 0, 100), conAsc(0, 0, 117)).ascendants!.within17).toBe(true);
    expect(di(conAsc(0, 0, 100), conAsc(0, 0, 117.1)).ascendants!.within17).toBe(false);
  });

  it('tre luoghi disgiunti od opposti sono «i più», due no', () => {
    // ☉ opposti, ☽ disgiunte, Asc opposti; Fortuna 10+10−10=10 ♈ e 190+40−190=40 ♉: disgiunte.
    expect(di(conAsc(10, 10, 10), conAsc(190, 40, 190)).disjunctOrOpposite).toMatchObject({ allOrMost: true });
    const due = di(conAsc(10, 10, 10), conAsc(190, 190, 10));
    expect(due.disjunctOrOpposite).toEqual({ places: ['sole', 'luna'], allOrMost: false });
    expect(due.sameOrExchanged).toEqual({ places: ['ascendente', 'fortuna'], allOrMost: false });
  });

  it("dà i pianeti che guardano Ascendente e Fortuna, dai due temi, e non i disgiunti", () => {
    const f = di(conAsc(10, 10, 10, { giove: 130, marte: 40 }), conAsc(10, 10, 10, { saturno: 100 }));
    const righe = f.testimonies.filter((t) => t.place.side === 'primo' && t.place.id === 'ascendente');
    expect(righe).toEqual([
      { place: { side: 'primo', id: 'ascendente' }, planet: { side: 'primo', id: 'giove' }, relation: 'trigono' },
      { place: { side: 'primo', id: 'ascendente' }, planet: { side: 'secondo', id: 'saturno' }, relation: 'quadrato' },
    ]);
  });

  it("senza un'ora restano i luminari, e l'avvertenza lo dice", () => {
    const s = computeSynastry(conAsc(10, 50, 200), tema({ sole: 10, luna: 50 }, false));
    expect(s.friendship.places.map((p) => p.id)).toEqual(['sole', 'luna']);
    expect(s.friendship.sameOrExchanged.allOrMost).toBe(false);
    expect(s.friendship.ascendants).toBeUndefined();
    expect(s.warnings.join(' ')).toMatch(/due luoghi su quattro/);
  });
});
