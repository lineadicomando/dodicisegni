import { describe, expect, it } from 'vitest';
import {
  bonattiDignitiesOf,
  bonattiReceptionBy,
  BONATTI_PLANETS,
  ChartError,
  computeAspects,
  computeHoraryLilly,
  computeLillyConditions,
  computeNatalChart,
  computeSky,
  findTransitPassages,
  houseOf,
  natalOrbConvention,
  partileAspect,
  transitOrbConvention,
  type AspectId,
  type BirthData,
  type CelestialBody,
  type House,
} from '../src/index.js';

/**
 * Ciò che nessuna prova vedeva, trovato guastando il codice a caso e guardando
 * quali guasti sopravvivevano (voce 49, riga 8).
 */

const NAPOLI: BirthData = { date: '1968-03-12', time: '14:30', latitude: 40.8518, longitude: 14.2681, timezone: 'Europe/Rome' };

describe('le tavole delle orbite, valore per valore', () => {
  // Ricopiate dalle fonti citate in `orbite.ts`, non dal codice.
  const GREENE: Record<AspectId, number> = {
    congiunzione: 10, opposizione: 10, trigono: 10, quadrato: 10, sestile: 6, semisestile: 3,
    quinconce: 3, semiquadrato: 3, sesquiquadrato: 3, quintile: 2, biquintile: 2,
  };
  const LEO: Partial<Record<AspectId, number>> = {
    congiunzione: 8, opposizione: 8, trigono: 8, quadrato: 8, sestile: 7, semisestile: 2,
    quinconce: 2, semiquadrato: 4, sesquiquadrato: 4,
  };
  const tutti = Object.keys(GREENE) as AspectId[];

  it('Greene, e la metà coi punti senza orbita', () => {
    const { orbOf, aspects } = natalOrbConvention('greene');
    expect([...aspects].sort()).toEqual([...tutti].sort());
    for (const aspect of tutti) {
      expect(orbOf(aspect, 'marte', 'giove'), aspect).toBe(GREENE[aspect]);
      expect(orbOf(aspect, 'sole', 'chirone'), aspect).toBe(GREENE[aspect]);
      expect(orbOf(aspect, 'marte', 'nodo-nord'), aspect).toBe(GREENE[aspect] / 2);
      expect(orbOf(aspect, 'nodo-nord', 'lilith'), aspect).toBe(0);
    }
  });

  it('Leo, coi luminari solo a congiunzione e opposizione', () => {
    const { orbOf, aspects } = natalOrbConvention('leo');
    expect([...aspects].sort()).toEqual(Object.keys(LEO).sort());
    for (const [aspect, orbita] of Object.entries(LEO) as [AspectId, number][]) {
      const piena = aspect === 'congiunzione' || aspect === 'opposizione';
      expect(orbOf(aspect, 'marte', 'giove'), aspect).toBe(orbita);
      expect(orbOf(aspect, 'luna', 'giove'), aspect).toBe(piena ? 10 : orbita);
      expect(orbOf(aspect, 'giove', 'sole'), aspect).toBe(piena ? 10 : orbita);
      expect(orbOf(aspect, 'sole', 'luna'), aspect).toBe(piena ? 12 : orbita);
    }
  });

  it('Lilly, le metà della prima colonna di p. 107', () => {
    const { orbOf } = natalOrbConvention('lilly');
    const ORBE = { saturno: 10, giove: 12, marte: 7.5, sole: 17, venere: 8, mercurio: 7, luna: 12.5 };
    for (const [a, orbeA] of Object.entries(ORBE)) {
      for (const [b, orbeB] of Object.entries(ORBE)) expect(orbOf('trigono', a, b)).toBe((orbeA + orbeB) / 2);
      expect(orbOf('trigono', a, 'urano')).toBe(0);
    }
  });

  it('Hand, un grado per tutto', () => {
    const { orbOf } = transitOrbConvention('hand');
    for (const aspect of tutti) expect(orbOf(aspect, 'luna', 'sole'), aspect).toBe(1);
  });
});

describe('gli aspetti', () => {
  it("i due Nodi non fanno aspetto in nessun ordine", () => {
    const { bodies } = computeNatalChart(NAPOLI);
    const nodi = bodies.filter((b) => b.id.startsWith('nodo'));
    expect(nodi).toHaveLength(2);
    // Con Leo, che ai punti dà un'orbita: con Greene basterebbe la sua, che è zero.
    const leo = { minorAspects: true, convention: natalOrbConvention('leo') };
    expect(computeAspects(nodi, leo)).toEqual([]);
    expect(computeAspects([...nodi].reverse(), leo)).toEqual([]);
    expect(computeAspects([nodi[0]!, { ...nodi[1]!, id: 'marte' }], leo)).toHaveLength(1);
  });
});

describe('le case', () => {
  const uguali: House[] = Array.from({ length: 12 }, (_, i) => ({
    number: i + 1, longitude: (10 + i * 30) % 360, sign: 'ariete', signDegree: 0,
  }));

  it('un corpo sulla cuspide sta nella casa che comincia lì', () => {
    uguali.forEach((casa) => expect(houseOf(casa.longitude, uguali)).toBe(casa.number));
    expect(houseOf(39.999999, uguali)).toBe(1);
    expect(houseOf(9.999999, uguali)).toBe(12);
  });

  it('senza dodici cuspidi non ci sono case', () => {
    expect(houseOf(10, uguali.slice(0, 11))).toBeUndefined();
    expect(houseOf(10, [])).toBeUndefined();
  });
});

describe('il luogo', () => {
  const in_ = (latitude: number, longitude: number) => () => computeSky(
    // Senza ora: ai poli le case non ci sono, ma il luogo sì.
    { date: '2026-01-01', timezone: 'UTC' },
    { place: { latitude, longitude } },
  );

  it('gli estremi sono luoghi, un decimo oltre no', () => {
    for (const [lat, lon] of [[0, 180], [0, -180], [90, 0], [-90, 0]] as const) expect(in_(lat, lon)).not.toThrow();
    for (const [lat, lon] of [[90.1, 0], [-90.1, 0], [0, 180.1], [0, -180.1], [Number.NaN, 0], [0, Number.NaN]] as const) {
      expect(in_(lat, lon), `${lat} ${lon}`).toThrow(ChartError);
    }
  });
});

describe('le avvertenze', () => {
  it('senza un luminare la Parte di Fortuna manca, e lo dice', () => {
    const tema = computeNatalChart(NAPOLI, { bodies: ['sole', 'marte'] });
    expect(tema.partOfFortune).toBeUndefined();
    expect(tema.warnings.join(' ')).toContain('Parte di Fortuna non calcolabile');
  });

  it('il cielo a una latitudine polare dice che Placido non si applica, come il tema', () => {
    const istante = { date: '2026-01-01', time: '12:00', timezone: 'UTC' };
    const polo = { latitude: 80, longitude: 20 };
    const cielo = computeSky(istante, { place: polo }).warnings.filter((w) => /case|domific|Porfirio/i.test(w));
    expect(cielo).not.toEqual([]);
    expect(computeNatalChart({ ...istante, ...polo }).warnings).toEqual(expect.arrayContaining(cielo));
  });
});

describe('la finestra di un passaggio', () => {
  it('non c’è quando non si chiude entro tre anni', () => {
    const tema = computeNatalChart(NAPOLI);
    const passaggi = (orbs: Partial<Record<AspectId, number>>) =>
      findTransitPassages(tema, { from: '2020-01-01', to: '2022-12-31', timezone: 'UTC' }, { bodies: ['plutone'], orbs }).passages;
    const stretti = passaggi({});
    expect(stretti.length).toBeGreaterThan(0);
    expect(stretti.every((p) => p.window !== undefined)).toBe(true);
    const larghe = Object.fromEntries(
      (['congiunzione', 'opposizione', 'trigono', 'quadrato', 'sestile'] as const).map((aspect) => [aspect, 12]),
    );
    const larghi = passaggi(larghe);
    expect(larghi.map((p) => p.exact)).toEqual(stretti.map((p) => p.exact));
    expect(larghi.every((p) => p.window === undefined)).toBe(true);
  });
});

describe('Lilly', () => {
  it('il partile è lo stesso grado intero, in tutti e cinque gli aspetti', () => {
    const attesi: Record<number, AspectId> = {
      0: 'congiunzione', 60: 'sestile', 90: 'quadrato', 120: 'trigono', 180: 'opposizione', 240: 'trigono', 270: 'quadrato', 300: 'sestile',
    };
    for (let arco = 0; arco < 360; arco += 30) {
      expect(partileAspect(10.9, (10.1 + arco) % 360), `${arco}`).toBe(attesi[arco]);
      expect(partileAspect(10.9, (11.1 + arco) % 360), `${arco}`).toBeUndefined();
    }
  });

  it('un Nodo solo basta per i due contatti', () => {
    const corpo = (id: CelestialBody['id'], longitude: number): CelestialBody =>
      ({ id, name: id, longitude, latitude: 0, distance: 1, speed: 1, retrograde: false, sign: 'ariete', signDegree: longitude % 30 });
    const righe = (nodo: CelestialBody) =>
      computeLillyConditions({
        bodies: [corpo('marte', 190.5), corpo('giove', 10.5), nodo],
        houses: [],
        sect: undefined,
        stars: { missing: 'prova' },
      } as never).bodies.map((b) =>
        [...b.score.fortitudes, ...b.score.debilities]
          .filter((r) => r.item === 'partile' && r.with?.startsWith('nodo'))
          .map((r) => [b.id, r.with, r.points]),
      );
    const daNord = righe(corpo('nodo-nord', 10.2));
    expect(daNord.flat()).toEqual([['marte', 'nodo-sud', 4], ['giove', 'nodo-nord', 4]]);
    expect(righe(corpo('nodo-sud', 190.2))).toEqual(daNord);
  });

  it('la casa del quesito va da 1 a 12 compresi', () => {
    const oraria = (house: number) =>
      computeHoraryLilly({ date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' }, NAPOLI, { question: { house } });
    expect(oraria(12).question.effectiveHouse).toBe(12);
    expect(oraria(1).question.effectiveHouse).toBe(1);
    for (const house of [0, 13, 1.5, Number.NaN]) expect(() => oraria(house), `${house}`).toThrow(ChartError);
  });
});

describe('Bonatti', () => {
  it("non riceve mai per esilio o caduta, nemmeno dove ha due dignità minori", () => {
    let insieme = 0;
    for (const receiver of BONATTI_PLANETS) {
      for (let grado = 0; grado < 360; grado += 1) {
        const tutte = bonattiDignitiesOf(receiver, grado + 0.5);
        const per = bonattiReceptionBy(receiver, grado + 0.5);
        expect(per).not.toContain('esilio');
        expect(per).not.toContain('caduta');
        if (per.length > 0 && (tutte.includes('esilio') || tutte.includes('caduta'))) insieme += 1;
      }
    }
    // Il caso c'è davvero: senza, la prova non direbbe niente.
    expect(insieme).toBeGreaterThan(0);
  });
});
