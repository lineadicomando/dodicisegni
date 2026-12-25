import { describe, expect, it } from 'vitest';
import {
  computeNatalChart,
  computeReturn,
  DOMICILES,
  exaltationOf,
  isMorinPeregrine,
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
});
