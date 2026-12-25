import { confrontaScarti, normalize360, signedDifference } from './math.js';
import { MORIN_ORBS_OF_VIRTUE } from './stato-morin.js';
import type { BodyId, MorinAspect, MorinMinorAspect, MorinPlaceAspect } from './types.js';

/**
 * Gli aspetti come li misura Morin, *Astrologia Gallica* (1661), libro XVI:
 * i cinque di Tolomeo negli orbi di virtù (cap. XIV, p. 367) e i due minori
 * solo entro 2° (pp. 367-368).
 */

/** Gli aspetti che il libro XXIII nomina: le leggi quattro, il sestile a p. 645 e negli esempi. */
export const MORIN_ASPECTS: ReadonlyArray<readonly [MorinAspect, number]> = [
  ['congiunzione', 0],
  ['sestile', 60],
  ['quadrato', 90],
  ['trigono', 120],
  ['opposizione', 180],
];

/** Gli aspetti che Morin aggiunge a quelli di Tolomeo (XVI, cap. IV, p. 352). */
export const MORIN_MINOR_ASPECTS: ReadonlyArray<readonly [MorinMinorAspect, number]> = [
  ['semisestile', 30],
  ['quinconce', 150],
];

/** «Non esse efficaces sed tantùm partiles, saltem ad 2 graduum distantiam» (XVI, cap. XIV, pp. 367-368). */
export const MORIN_MINOR_ORB = 2;

export const MORIN_PLACE_ASPECTS_SOURCE =
  'Morin, Astrologia Gallica (1661): gli aspetti dei sette della stessa figura, che XXIII.17, p. 664 chiede; al Sole e alla Luna ' +
  "quelli completi, con l'arco negli orbi di virtù di tutti e due i pianeti, all'Ascendente e al Medio Cielo quelli nell'orbe del pianeta " +
  '(XVI, sez. I, cap. XIV, p. 367); semisestile e quinconce entro 2° (p. 368). Per la Fortuna Morin non dice un orbe: qui vale quello del ' +
  'pianeta, come agli angoli. Archi in longitudine, del luogo meno il punto dove cade l\'aspetto; Morin misura sul circolo massimo';

export type LuogoDiPianeta = { id: BodyId; longitude: number };

/** L'orbe di virtù di uno dei sette (XVI, cap. XIII, pp. 366-367). */
export const morinOrb = (id: BodyId): number => (MORIN_ORBS_OF_VIRTUE as Partial<Record<BodyId, number>>)[id] ?? 0;

/** Gli archi di `longitude` da ogni luogo e aspetto dei pianeti dati, dal più stretto. */
export function morinArcs<A extends string>(
  longitude: number,
  bodies: readonly LuogoDiPianeta[],
  aspects: ReadonlyArray<readonly [A, number]>,
): Array<{ body: BodyId; aspect: A; arc: number }> {
  return bodies
    .flatMap((body) =>
      aspects.flatMap(([aspect, angle]) =>
        (angle === 0 || angle === 180 ? [angle] : [angle, -angle]).map((side) => ({
          body: body.id,
          aspect,
          arc: signedDifference(longitude, normalize360(body.longitude + side)),
        })),
      ),
    )
    .sort((a, b) => confrontaScarti(Math.abs(a.arc), Math.abs(b.arc)));
}

/**
 * Gli aspetti dei pianeti di una figura a un suo luogo, dal più stretto. Se il
 * luogo è un pianeta, `own` è il suo id: non guarda se stesso, e l'aspetto
 * dev'essere completo, cioè nell'orbe di tutti e due. Un punto un orbe non ce l'ha.
 */
export function morinPlaceAspects(
  longitude: number,
  bodies: readonly LuogoDiPianeta[],
  own?: BodyId,
): MorinPlaceAspect[] {
  const altri = bodies.filter(({ id }) => id !== own);
  const orbe = own === undefined ? Infinity : morinOrb(own);
  return [
    ...morinArcs(longitude, altri, MORIN_ASPECTS).filter(({ body, arc }) => Math.abs(arc) <= Math.min(orbe, morinOrb(body))),
    ...morinArcs(longitude, altri, MORIN_MINOR_ASPECTS).filter(({ arc }) => Math.abs(arc) <= MORIN_MINOR_ORB),
  ].sort((a, b) => confrontaScarti(Math.abs(a.arc), Math.abs(b.arc)));
}
