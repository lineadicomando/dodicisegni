import { angularSeparation, signedDifference } from './math.js';
import type { BodyId, MorinCelestialState, MorinSolarState } from './types.js';

/**
 * Lo stato celeste dei sette secondo Morin, *Astrologia Gallica* (1661), per
 * quello che le dignità non dicono: la distanza dal Sole, l'orientalità e il moto.
 * Lo chiede la legge 17 del libro XXIII (p. 668), nelle due figure.
 *
 * Il termine della combustione non è uno solo: è ciò che manca all'orbe di virtù
 * del pianeta per fare i 18° di quello del Sole (XVI, sez. I, cap. XIII, p. 367;
 * sez. III, cap. I, p. 379), cioè la distanza a cui il pianeta comincia a vedersi.
 * Si misura «orbiculariter», sul circolo massimo e non in longitudine.
 *
 * Il moto è il numero e basta: Morin distingue veloci, lenti e medi (XVIII.9, pp.
 * 425-426) senza dire rispetto a che cosa, e qui nessuno è detto veloce.
 */

/** I semidiametri degli orbi di virtù, in gradi (XVI, sez. I, cap. XIII, pp. 366-367). */
export const MORIN_ORBS_OF_VIRTUE = {
  sole: 18,
  luna: 12,
  mercurio: 8,
  venere: 13,
  marte: 6.5,
  giove: 8,
  saturno: 7,
} as const satisfies Partial<Record<BodyId, number>>;

/** «Non distant inter se ultra 16 minuta» (p. 379): il semidiametro del Sole. */
const CAZIMI = 16 / 60;

export const MORIN_CELESTIAL_STATE_SOURCE =
  "Morin, Astrologia Gallica (1661): cazimi entro 16', combusto entro 18° meno l'orbe di virtù del pianeta, sotto i raggi entro " +
  '18°, sul circolo massimo (XVI, sez. III, cap. I, p. 379; gli orbi sez. I, cap. XIII, pp. 366-367); orientale chi precede il Sole ' +
  'entro sei segni, occidentale chi lo segue (XVIII.8, p. 425)';

export const MORIN_CELESTIAL_STATE_NOTE =
  'Morin distingue veloci, lenti e medi (XVIII.9, pp. 425-426) senza dare una misura: qui c\'è il moto, in gradi al giorno, e nessun ' +
  'giudizio. Della Luna dice il contrario che degli altri (p. 425), e non è chiaro se del nome o della forza: qui c\'è solo se precede o segue il Sole.';

type Punto = { longitude: number; latitude: number };

/** La distanza di due punti sul circolo massimo, in gradi. */
function distanza(a: Punto, b: Punto): number {
  const rad = Math.PI / 180;
  const sen = (x: number): number => Math.sin((x * rad) / 2) ** 2;
  const h =
    sen(a.latitude - b.latitude) +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * sen(angularSeparation(a.longitude, b.longitude));
  return (2 * Math.asin(Math.min(1, Math.sqrt(h)))) / rad;
}

/** Il termine della combustione di un pianeta: Venere, l'esempio di p. 367, ha 5°. */
export function morinCombustionLimit(body: Exclude<keyof typeof MORIN_ORBS_OF_VIRTUE, 'sole'>): number {
  return MORIN_ORBS_OF_VIRTUE.sole - MORIN_ORBS_OF_VIRTUE[body];
}

/** Lo stato rispetto al Sole. Alla distanza del termine il pianeta «non ampliùs combusta dicetur» (p. 367). */
export function morinSolarState(distance: number, limit: number): MorinSolarState {
  if (distance <= CAZIMI) return 'cazimi';
  if (distance < limit) return 'combusto';
  if (distance < MORIN_ORBS_OF_VIRTUE.sole) return 'sotto-i-raggi';
  return 'libero';
}

/** Lo stato dei sette in una figura. `bodies` sono i sette, col Sole. */
export function morinCelestialStates(
  bodies: ReadonlyArray<Punto & { id: BodyId; speed: number }>,
): MorinCelestialState[] {
  const sole = bodies.find((body) => body.id === 'sole');
  return bodies.map((body) => {
    const { id, speed } = body;
    if (!sole || id === 'sole' || !(id in MORIN_ORBS_OF_VIRTUE)) return { id, speed };
    const limit = morinCombustionLimit(id as Parameters<typeof morinCombustionLimit>[0]);
    const distance = distanza(body, sole);
    const arc = signedDifference(body.longitude, sole.longitude);
    const phase = id === 'luna' || arc === 0 || Math.abs(arc) === 180 ? undefined : arc < 0 ? 'orientale' : 'occidentale';
    return {
      id,
      speed,
      sun: { distance, limit, state: morinSolarState(distance, limit), arc, ...(phase ? { phase } : {}) },
    };
  });
}
