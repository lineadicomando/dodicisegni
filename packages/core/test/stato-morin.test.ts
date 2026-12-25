import { describe, expect, it } from 'vitest';
import {
  computeNatalChart,
  computeReturn,
  formatReturnCompact,
  MORIN_ORBS_OF_VIRTUE,
  morinCelestialStates,
  morinCombustionLimit,
  morinSolarState,
} from '../src/index.js';

const corpo = (id: 'sole' | 'luna' | 'venere' | 'saturno', longitude: number, latitude = 0, speed = 1) => ({
  id,
  longitude,
  latitude,
  speed,
});

describe('la combustione di Morin (Astrologia Gallica XVI, pp. 366-367 e 379)', () => {
  it('ha un termine per pianeta: gli abbassamenti del Sole di p. 366', () => {
    expect(morinCombustionLimit('marte')).toBe(11.5);
    expect(morinCombustionLimit('saturno')).toBe(11);
    expect(morinCombustionLimit('giove')).toBe(10);
    expect(morinCombustionLimit('mercurio')).toBe(10);
    expect(morinCombustionLimit('venere')).toBe(5);
    // La Luna: a 6 gradi dal Sole, orbe di 12 (p. 367).
    expect(morinCombustionLimit('luna')).toBe(6);
  });

  it('a 5 gradi Venere non è più combusta (p. 367), e fino a 18 è sotto i raggi', () => {
    expect(morinSolarState(16 / 60, 5)).toBe('cazimi');
    expect(morinSolarState(0.27, 5)).toBe('combusto');
    expect(morinSolarState(4.99, 5)).toBe('combusto');
    expect(morinSolarState(5, 5)).toBe('sotto-i-raggi');
    expect(morinSolarState(17.99, 5)).toBe('sotto-i-raggi');
    expect(morinSolarState(18, 5)).toBe('libero');
  });

  it('si misura sul circolo massimo: con la latitudine Venere esce prima dalla combustione', () => {
    const [, venere] = morinCelestialStates([corpo('sole', 359), corpo('venere', 2, 4.5)]);
    expect(venere!.sun!.arc).toBeCloseTo(3, 9);
    expect(venere!.sun!.distance).toBeCloseTo(5.406, 2);
    expect(venere!.sun!.state).toBe('sotto-i-raggi');
  });

  it("orientale è chi precede il Sole entro sei segni, attraverso l'Ariete; della Luna non lo dice (p. 425)", () => {
    const stati = morinCelestialStates([
      corpo('sole', 10),
      corpo('venere', 350),
      corpo('saturno', 100),
      corpo('luna', 350),
    ]);
    expect(stati.map((s) => s.sun?.phase)).toEqual([undefined, 'orientale', 'occidentale', undefined]);
    expect(stati[3]!.sun!.arc).toBeCloseTo(-20, 9);
    expect(stati[0]!.sun).toBeUndefined();
    const [, opposto] = morinCelestialStates([corpo('sole', 10), corpo('saturno', 190)]);
    expect(opposto!.sun!.phase).toBeUndefined();
  });
});

describe('lo stato celeste nelle due figure di una rivoluzione di Morin (legge 17, p. 668)', () => {
  const natal = computeNatalChart({
    date: '1994-03-12',
    time: '14:30',
    latitude: 40.8518,
    longitude: 14.2681,
    timezone: 'Europe/Rome',
  });
  const ritorno = computeReturn(natal, { kind: 'solare', year: 2027, school: 'morin' });
  const { celestialStates } = ritorno.morin!;

  it('porta il moto di ciascuna figura, senza dire chi è veloce', () => {
    for (const [stati, tema] of [
      [celestialStates.revolution, ritorno.chart],
      [celestialStates.radix, natal],
    ] as const) {
      expect(stati.map((s) => s.id).sort()).toEqual(Object.keys(MORIN_ORBS_OF_VIRTUE).sort());
      for (const stato of stati) {
        const body = tema.bodies.find((b) => b.id === stato.id)!;
        expect(stato.speed).toBe(body.speed);
        expect(stato).not.toHaveProperty('pace');
        // Il circolo massimo non è mai più corto della sola differenza di latitudine.
        if (stato.sun) expect(stato.sun.distance).toBeGreaterThanOrEqual(Math.abs(body.latitude) - 1e-3);
      }
    }
  });

  it('il testo lo dice per tutte e due le figure', () => {
    const testo = formatReturnCompact(natal, ritorno);
    const sezione = testo.slice(testo.indexOf('IL MOTO E IL SOLE'));
    expect(sezione).toContain('Nella rivoluzione:\nSole');
    expect(sezione).toContain('Nel radix:\nSole');
    expect(sezione).toMatch(/Venere +moto -?\d+°\d+'\d+" al giorno \| .*il termine è 5°00'/);
  });
});
