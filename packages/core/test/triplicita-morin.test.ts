import { describe, expect, it } from 'vitest';
import {
  computeNatalChart,
  computeReturn,
  DOMICILES,
  exaltationOf,
  isMorinPeregrine,
  morinPlaceAspects,
  morinTriplicityLords,
  SIGN_ELEMENT,
  SIGN_MODALITY,
  ZODIAC_SIGNS,
} from '../src/index.js';
import type { BodyId } from '../src/index.js';

const SETTE: BodyId[] = ['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno'];

describe('le triplicità di Morin (Astrologia Gallica XV.7, pp. 342-343)', () => {
  it('sono quelle della tavola di p. 343', () => {
    expect(morinTriplicityLords('ariete')).toEqual({ diurno: 'sole', notturno: 'marte', partecipe: 'giove' });
    expect(morinTriplicityLords('cancro')).toEqual({ diurno: 'giove', notturno: 'luna', partecipe: 'marte' });
    expect(morinTriplicityLords('bilancia')).toEqual({ diurno: 'saturno', notturno: 'venere', partecipe: 'mercurio' });
    expect(morinTriplicityLords('capricorno')).toEqual({ diurno: 'mercurio', notturno: 'saturno', partecipe: 'venere' });
  });

  it('vengono dalla sua regola: domicilio ed esaltazione di giorno, il cardinale di notte, il terzo sempre', () => {
    for (const sign of ZODIAC_SIGNS) {
      const trigono = ZODIAC_SIGNS.filter((altro) => SIGN_ELEMENT[altro] === SIGN_ELEMENT[sign]);
      const signori = trigono.map((altro) => DOMICILES.tradizionale[altro]);
      const { diurno, notturno, partecipe } = morinTriplicityLords(sign);
      expect(new Set([diurno, notturno, partecipe])).toEqual(new Set(signori));
      expect(trigono).toContain(exaltationOf(diurno));
      expect(DOMICILES.tradizionale[trigono.find((altro) => SIGN_MODALITY[altro] === 'cardinale')!]).toBe(notturno);
    }
  });

  it('i signori di giorno, di notte e i partecipi hanno i domicili opposti a due a due (p. 343)', () => {
    const opposti = (a: BodyId, b: BodyId): boolean =>
      ZODIAC_SIGNS.some((s, i) => DOMICILES.tradizionale[s] === a && DOMICILES.tradizionale[ZODIAC_SIGNS[(i + 6) % 12]!] === b);
    const di = (ruolo: 'diurno' | 'notturno' | 'partecipe') =>
      (['ariete', 'bilancia', 'cancro', 'capricorno'] as const).map((s) => morinTriplicityLords(s)[ruolo]);
    for (const ruolo of ['diurno', 'notturno', 'partecipe'] as const) {
      const [fuoco, aria, acqua, terra] = di(ruolo) as [BodyId, BodyId, BodyId, BodyId];
      expect(opposti(fuoco, aria)).toBe(true);
      expect(opposti(acqua, terra)).toBe(true);
    }
  });

  it('peregrino è chi non ha domicilio nel trigono, salvo che sia esaltato nel segno', () => {
    // L'esempio di Morin: Marte esaltato in Capricorno, che nella terra non governa.
    expect(isMorinPeregrine('marte', 'capricorno')).toBe(false);
    expect(isMorinPeregrine('marte', 'toro')).toBe(true);
    // In esilio nella Bilancia, dove pure non è nel suo trigono.
    expect(isMorinPeregrine('marte', 'bilancia')).toBe(true);
    // Caduto nel Cancro, ma il trigono dell'acqua è suo per lo Scorpione.
    expect(isMorinPeregrine('marte', 'cancro')).toBe(false);
    // Saturno nel fuoco, che gli Arabi gli davano: «in illo exulat & deprimatur».
    expect(isMorinPeregrine('saturno', 'sagittario')).toBe(true);
  });
});

describe('i luoghi principali di una rivoluzione di Morin (XXIII.17, p. 664)', () => {
  const natal = computeNatalChart({
    date: '1994-03-12',
    time: '14:30',
    latitude: 40.8518,
    longitude: 14.2681,
    timezone: 'Europe/Rome',
  });
  const { chart, morin } = computeReturn(natal, { kind: 'solare', year: 2027, school: 'morin' });
  const luoghi = morin!.principalPlaces!;

  it('sono cinque, nella rivoluzione e nel radix, coi tre signori e senza un vincitore', () => {
    for (const figura of [luoghi.revolution, luoghi.radix]) {
      expect(figura.places.map((p) => p.id)).toEqual(['sole', 'luna', 'ascendente', 'medio-cielo', 'fortuna']);
      for (const p of figura.places) {
        expect(p.domicile).toBe(DOMICILES.tradizionale[p.sign]);
        expect(p.exaltation).toBe(SETTE.find((id) => exaltationOf(id) === p.sign));
        expect(p.triplicity.map((s) => s.role)).toEqual(['diurno', 'notturno', 'partecipe']);
      }
    }
    expect(luoghi.revolution.sect).toBe(chart.sect);
    expect(luoghi.radix.sect).toBe(natal.sect);
    expect(luoghi.revolution.places[4]!.longitude).toBe(morin!.partOfFortune.longitude);
  });

  it('di ogni signore dicono il trigono, la casa e se è sopra la Terra', () => {
    for (const [figura, tema] of [
      [luoghi.revolution, chart],
      [luoghi.radix, natal],
    ] as const) {
      for (const p of figura.places) {
        for (const s of p.triplicity) {
          const corpo = tema.bodies.find((b) => b.id === s.body)!;
          expect(s.inTrigon).toBe(SIGN_ELEMENT[corpo.sign] === SIGN_ELEMENT[p.sign]);
          expect(s.house).toBe(corpo.house);
          expect(s.aboveEarth).toBe(s.house >= 7);
        }
      }
      expect(figura.peregrine).toEqual(
        SETTE.filter((id) => isMorinPeregrine(id, tema.bodies.find((b) => b.id === id)!.sign)),
      );
    }
  });

  it('di ogni luogo danno tutti gli aspetti dei sette negli orbi di Morin, e solo quelli (XVI, p. 367)', () => {
    const orbi = { sole: 18, luna: 12, mercurio: 8, venere: 13, marte: 6.5, giove: 8, saturno: 7 } as Record<string, number>;
    const distanza = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);
    let agliAngoli = 0;
    for (const [figura, tema] of [
      [luoghi.revolution, chart],
      [luoghi.radix, natal],
    ] as const) {
      for (const p of figura.places) {
        const attesi = SETTE.filter((id) => id !== p.id).flatMap((id) => {
          const lon = tema.bodies.find((b) => b.id === id)!.longitude;
          return [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
            .filter((a) => distanza(p.longitude, lon + a) <= (a % 180 === 30 || a % 180 === 150 ? 2 : Math.min(orbi[p.id] ?? 360, orbi[id]!)))
            .map((a) => `${id} ${Math.min(a, 360 - a)}`);
        });
        const gradi = { congiunzione: 0, semisestile: 30, sestile: 60, quadrato: 90, trigono: 120, quinconce: 150, opposizione: 180 };
        expect(p.aspects.map((a) => `${a.body} ${gradi[a.aspect]}`).sort()).toEqual(attesi.sort());
        const archi = p.aspects.map(({ arc }) => Math.abs(arc));
        expect(archi).toEqual([...archi].sort((a, b) => a - b));
        if (!(p.id in orbi)) agliAngoli += p.aspects.length;
      }
    }
    expect(agliAngoli).toBeGreaterThan(0);
  });

  it("l'arco dice chi precede e chi segue, come nell'esempio di p. 365", () => {
    // Ascendente a 3° dell'Ariete, il quadrato di Saturno a 2°, il trigono di Giove a 4°.
    const aspetti = morinPlaceAspects(3, [
      { id: 'saturno', longitude: 272 },
      { id: 'giove', longitude: 124 },
    ]);
    expect(aspetti).toContainEqual({ body: 'saturno', aspect: 'quadrato', arc: 1 });
    expect(aspetti).toContainEqual({ body: 'giove', aspect: 'trigono', arc: -1 });
    expect(aspetti).toHaveLength(2);
  });

  it("fra due pianeti vuole l'orbe di tutti e due, a un angolo il solo orbe di chi guarda", () => {
    // Giove e Venere a 12°: per Morin la congiunzione è incompleta (p. 367).
    const venere = [{ id: 'venere' as const, longitude: 112 }];
    expect(morinPlaceAspects(100, venere, 'giove')).toEqual([]);
    expect(morinPlaceAspects(100, venere)).toEqual([{ body: 'venere', aspect: 'congiunzione', arc: -12 }]);
  });
});
