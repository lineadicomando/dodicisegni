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

  it('senza l\'ora del tema al centro non nomina le case', () => {
    const { time: _ora, ...senzaOra } = DUCA;
    const p = computeNatalChart(senzaOra);
    const s = computeSynastry(p, secondo);
    expect(biRuotaSinastria(p, secondo, s, 'primo').label).not.toContain('case');
    expect(biRuotaSinastria(p, secondo, s, 'secondo').label).toContain('al centro con le sue case');
    expect(ruotaSvg(p)).toContain('<title>Ruota del tema natale con posizioni planetarie e aspetti</title>');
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

describe('la ruota del composito di Hand', async () => {
  const { computeComposite, computeNatalChart: tema } = await import('@dodicisegni/core');
  const { ruotaComposito } = await import('../src/composito.js');
  const { polar, radiiFor } = await import('../src/wheel.js');

  // I Windsor come li dà Hand (p. 54), con una residenza qualsiasi: le case di
  // p. 54 non dicono da quale latitudine vengono.
  const duca = tema({ date: '1894-06-23', time: '22:00', timezone: 'UTC', latitude: gm(51, 26), longitude: -gm(0, 16) });
  const duchessa = tema({ date: '1896-06-19', time: '05:30', timezone: 'Etc/GMT+5', latitude: gm(39, 15), longitude: -gm(76, 41) });
  const composito = computeComposite(duca, duchessa, { residence: { latitude: 48.85 } });
  const { chart, punti, label } = ruotaComposito(composito);
  const svg = ruotaSvg(chart, { punti, orientamento: 'cuspide', label });

  it('mette a sinistra la cuspide della prima, e non scrive ASC né DSC', () => {
    expect(svg).toContain('<title>Ruota del composito di Hand');
    expect(svg).not.toContain('>ASC<');
    expect(svg).not.toContain('>DSC<');
    const R = radiiFor(false);
    const mc = polar(composito.houses[9]!.longitude, R.zodiacOuter + 14, composito.houses[0]!.longitude);
    expect(svg).toContain(`x="${Math.round(mc.x * 100) / 100}" y="${Math.round(mc.y * 100) / 100}"`);
    expect(svg).toContain('>MC<');
    // Il Medio Cielo di p. 54: 25°54' Capricorno.
    expect(composito.houses[9]!.longitude).toBeCloseTo(270 + 25 + 54 / 60, 1);
  });

  it('disegna i due Ascendenti compositi, N e F, oltre i 150° (p. 54)', () => {
    const ac = punti.filter((p) => p.glyph === 'AC');
    expect(ac.map((p) => p.apice)).toEqual(['N', 'F']);
    // «comp asc. 21°♈00'N» e «comp. asc. 21°♎00'F».
    expect(ac[0]!.longitude).toBeCloseTo(21, 0);
    expect(ac[1]!.longitude).toBeCloseTo(201, 0);
    expect(svg).toContain('>AC<tspan dy="-7"');
    expect(svg).toContain('>F</tspan><title>Ascendente composito, punto medio più lontano');
  });

  it('disegna il punto lontano anche dei corpi, e il Medio Cielo lontano come punto', () => {
    const lontani = computeComposite(
      tema({ date: '1950-01-01', time: '12:00', timezone: 'UTC', latitude: 45, longitude: 9 }),
      tema({ date: '1950-07-05', time: '00:00', timezone: 'UTC', latitude: 45, longitude: 9 }),
      { residence: { latitude: 45 } },
    );
    const conLontano = lontani.bodies.filter((p) => p.farther);
    expect(conLontano.length).toBeGreaterThan(0);
    const r = ruotaComposito(lontani);
    for (const p of conLontano) {
      expect(r.punti.find((q) => q.id === p.id)?.apice).toBe('N');
      expect(r.punti.find((q) => q.id === `${p.id}-lontano`)?.longitude).toBe(p.farther!.longitude);
    }
    expect(r.punti.some((q) => q.id === 'medio-cielo')).toBe(false);
    expect(r.punti.some((q) => q.id === 'medio-cielo-lontano')).toBe(lontani.midheaven!.farther !== undefined);
  });

  it('non segna retrogradi, e tira le linee degli aspetti fra i punti medi', () => {
    expect(svg).not.toContain('℞');
    const senza = ruotaSvg({ ...chart, aspects: [] }, { punti, orientamento: 'cuspide' });
    const linee = (s: string) => s.split('stroke-opacity').length;
    expect(linee(svg) - linee(senza)).toBe(composito.aspects.length);
  });

  it('senza residenza non ha case, e il Medio Cielo diventa un punto', () => {
    const senzaCase = computeComposite(duca, duchessa);
    const r = ruotaComposito(senzaCase);
    const s = ruotaSvg(r.chart, { punti: r.punti, orientamento: 'cuspide' });
    expect(s).not.toContain('>MC<tspan');
    expect(r.punti.find((p) => p.id === 'medio-cielo')?.glyph).toBe('MC');
    expect(s).not.toContain('>IC<');
    // La descrizione non nomina le case che non ci sono.
    expect(r.label).not.toContain('case');
    expect(label).toContain('le case dalla residenza');
  });

  it('stacca la sigla del Medio Cielo lontano dalla cuspide su cui cade sempre', () => {
    const c = computeComposite(
      tema({ date: '1944-06-19', time: '12:00', timezone: 'UTC', latitude: 45, longitude: 9 }),
      tema({ date: '1919-08-14', time: '21:00', timezone: 'UTC', latitude: 45, longitude: 9 }),
      { residence: { latitude: 45 } },
    );
    const r = ruotaComposito(c);
    expect(r.punti.find((p) => p.id === 'medio-cielo-lontano')?.longitude).toBeCloseTo(c.houses[3]!.longitude, 6);
    const disegno = ruotaSvg(r.chart, { punti: r.punti, orientamento: 'cuspide' });
    expect(disegno).toMatch(/<text [^>]*paint-order="stroke"[^>]*>MC<tspan/);
    // I glifi dei pianeti restano senza contorno.
    expect(disegno).not.toMatch(/<text [^>]*paint-order="stroke"[^>]*>[☉☽]/u);
  });
});
