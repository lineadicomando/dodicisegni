import { computeNatalChart, computeSynastry, computeTransits, type BirthData } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { biRuotaSinastria } from '../src/sinastria.js';
import { ruotaSvg } from '../src/svg.js';
import { anelloDeiTransiti, type WheelChart } from '../src/wheel.js';

const gm = (gradi: number, primi: number) => gradi + primi / 60;

// I Windsor come li dà Davison (pp. 252-253): li usa anche la prova del suo
// tema di relazione in `core`.
const DUCA: BirthData = {
  date: '1894-06-23', time: '22:12', timezone: 'UTC', latitude: gm(51, 32), longitude: -gm(0, 5),
};
const DUCHESSA: BirthData = {
  date: '1896-06-19', time: '05:15', timezone: 'UTC', clock: 'tempo-medio-locale',
  latitude: gm(39, 18), longitude: -gm(76, 38),
};

const primo = computeNatalChart(DUCA);
const secondo = computeNatalChart(DUCHESSA);
const sinastria = computeSynastry(primo, secondo);

/** La casa di `chart` in cui cade una longitudine, dalle sue cuspidi. */
function casaDi(chart: WheelChart, longitude: number): number {
  const cuspidi = chart.houses;
  for (const casa of cuspidi) {
    const prossima = cuspidi[casa.number % 12]!;
    const ampiezza = (prossima.longitude - casa.longitude + 360) % 360;
    if ((longitude - casa.longitude + 360) % 360 < ampiezza) return casa.number;
  }
  throw new Error('nessuna casa');
}

function conta(svg: string, tag: string): number {
  return svg.split(`<${tag} `).length - 1;
}

describe('la bi-ruota della sinastria', () => {
  it('mette dentro il tema scelto, e fuori i corpi e gli angoli dell\'altro', () => {
    for (const [dentro, interno, esterno] of [
      ['primo', primo, secondo],
      ['secondo', secondo, primo],
    ] as const) {
      const bi = biRuotaSinastria(primo, secondo, sinastria, dentro);
      expect(bi.chart).toBe(interno);
      expect(bi.anello.punti.map((p) => p.longitude)).toEqual([
        ...esterno.bodies.map((b) => b.longitude),
        esterno.angles!.ascendant,
        esterno.angles!.midheaven,
      ]);
    }
  });

  it('disegna i corpi di fuori nelle case che Davison assegna loro', () => {
    // È la sua lettura dei pianeti nelle case dell'altro (cap. 8): il disegno
    // e la tabella devono dire la stessa casa.
    for (const dentro of ['primo', 'secondo'] as const) {
      const bi = biRuotaSinastria(primo, secondo, sinastria, dentro);
      const fuori = dentro === 'primo' ? 'secondo' : 'primo';
      const overlays = sinastria.davison.overlays.filter((o) => o.side === fuori);
      expect(overlays.length).toBeGreaterThan(0);
      for (const o of overlays) {
        const punto = bi.anello.punti.find((p) => p.id === o.id)!;
        expect(casaDi(bi.chart, punto.longitude), `${dentro}: ${o.id}`).toBe(o.houseOfOther);
        expect(punto.label).toContain(`nella casa ${o.houseOfOther} del ${dentro} tema`);
      }
    }
  });

  it('tira una linea per ogni aspetto di Davison, nei due versi', () => {
    const aspetti = sinastria.davison.aspects;
    expect(aspetti.length).toBeGreaterThan(0);
    for (const dentro of ['primo', 'secondo'] as const) {
      const bi = biRuotaSinastria(primo, secondo, sinastria, dentro);
      expect(bi.anello.aspetti).toHaveLength(aspetti.length);
      const senza = ruotaSvg(bi.chart, { anello: { ...bi.anello, aspetti: [] } });
      const con = ruotaSvg(bi.chart, { anello: bi.anello });
      const linee = (svg: string) => conta(svg, 'line') + conta(svg, 'path');
      expect(linee(con) - linee(senza)).toBe(aspetti.length);
    }
    const bi = biRuotaSinastria(primo, secondo, sinastria, 'secondo');
    expect(bi.anello.aspetti[0]).toMatchObject({ esterno: aspetti[0]!.from.id, interno: aspetti[0]!.to.id });
  });

  it('non tira le linee interne del tema di dentro', () => {
    const bi = biRuotaSinastria(primo, secondo, sinastria);
    const senzaAspetti = ruotaSvg(bi.chart, { anello: { ...bi.anello, aspetti: [] } });
    const soloIlTema = ruotaSvg(primo, { anello: { punti: bi.anello.punti, aspetti: [] } });
    expect(senzaAspetti).toBe(soloIlTema);
  });

  it('si dice nel titolo', () => {
    const bi = biRuotaSinastria(primo, secondo, sinastria, 'secondo');
    const svg = ruotaSvg(bi.chart, { anello: bi.anello, label: bi.label });
    expect(svg).toContain('<title>Bi-ruota della sinastria: il secondo tema al centro');
    expect(svg).toContain('>AC<title>Ascendente del primo tema');
  });
});

describe("l'anello dei transiti", () => {
  it('disegna come prima', () => {
    const transiti = computeTransits(primo, { date: '1936-12-11', time: '12:00', timezone: 'UTC' });
    expect(ruotaSvg(primo, { anello: anelloDeiTransiti(transiti) })).toBe(ruotaSvg(primo, { transits: transiti }));
  });
});

describe('la ruota di Davison', () => {
  it('disegna la figura dei Windsor con gli assi di p. 264', async () => {
    const { computeDavison } = await import('@dodicisegni/core');
    const { ruotaDavison } = await import('../src/davison.js');
    const { polar, radiiFor } = await import('../src/wheel.js');
    const d = computeDavison(primo, secondo);
    const { chart, label } = ruotaDavison(d);
    const svg = ruotaSvg(chart, { label });
    expect(svg).toContain('<title>Ruota del tema di relazione di Davison');
    // L'Ascendente a sinistra e il Medio Cielo dove lo mette la ruota: 19°49' Toro e
    // 26°27' Capricorno (p. 264), entro i minuti che la prova del motore ammette.
    expect(chart.angles!.ascendant).toBeCloseTo(30 + 19 + 49 / 60, 0);
    expect(chart.angles!.midheaven).toBeCloseTo(270 + 26 + 27 / 60, 0);
    const R = radiiFor(false);
    const mc = polar(chart.angles!.midheaven, R.zodiacOuter + 14, chart.angles!.ascendant);
    expect(svg).toContain(`x="${Math.round(mc.x * 100) / 100}" y="${Math.round(mc.y * 100) / 100}"`);
  });
});
