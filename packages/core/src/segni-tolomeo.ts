import { ZODIAC_SIGNS } from './constants.js';
import type { BodyId, PtolemaicLuminaryPair, ZodiacSign } from './types.js';

/**
 * Le relazioni di segno di Tolomeo, comuni ai suoi due confronti fra temi: il
 * matrimonio (`sinastria.ts`, IV.5) e l'amicizia (`amicizia.ts`, IV.7).
 */

/** La relazione di segno secondo quanti segni separano due luoghi, 0-6. */
export const RELAZIONI: PtolemaicLuminaryPair['relation'][] = [
  'stesso segno',
  'disgiunti',
  'sestile',
  'quadrato',
  'trigono',
  'disgiunti',
  'opposizione',
];

/** I pianeti che possono guardare un luogo. */
export const PIANETI_DI_TOLOMEO: BodyId[] = ['saturno', 'giove', 'marte', 'venere', 'mercurio'];

/** Quanti segni separano due segni, contando il più corto: 0-6. */
export function segniFra(a: ZodiacSign, b: ZodiacSign): number {
  const d = Math.abs(ZODIAC_SIGNS.indexOf(a) - ZODIAC_SIGNS.indexOf(b));
  return Math.min(d, 12 - d);
}
