import { ZODIAC_SIGNS } from './constants.js';
import { lillyTerms } from './dignita-lilly.js';
import { normalize360, signedDifference } from './math.js';
import type { BodyId, DirectionPromittor } from './types.js';

/**
 * I promittori dello speculum di Lilly (*Christian Astrology*, 1647, pp.
 * 509-511), comuni alle direzioni primarie e alle profezioni dirette.
 *
 * - I sette, coi loro aspetti tolemaici: i sinistri si aggiungono, i destri si
 *   tolgono (p. 511, l'esempio di Saturno); l'opposizione è una.
 * - Antiscia e contrantiscia dei sette (p. 515, «Contrantiscion of ♂»).
 * - L'inizio dei termini della tavola di p. 104. Lilly lo conta al grado
 *   ordinale («the Termes of ♀ begin in the seventh degree of ♈», p. 510) e
 *   lo scrive, e lo calcola, al grado che segue la fine del termine prima:
 *   Venere nello Scorpione a 15°0' (p. 515, ascensione retta 222°31'),
 *   Mercurio a 22°0' (229°35'), Marte nel Capricorno a 20°0' (p. 709,
 *   ascensione obliqua 324°5'). Il primo termine di un segno comincia a 0°0'
 *   («begin with no minutes of ♈», p. 510). Non è la regola delle dignità,
 *   dove il grado appartiene al termine fino alla sua fine. Nelle tavole del
 *   Mercante Lilly la segue per l'Ascendente (pp. 517, 765-768), e per gli
 *   altri luoghi scrive spesso il grado prima (pp. 769-780): vale la regola.
 * - Le cuspidi, se ci sono.
 *
 * I promittori sono zodiacali, senza latitudine, come nello speculum.
 * Nelle direzioni primarie ci sono anche i corpi dei Nodi, che stanno nello
 * speculum (p. 509) e a cui Lilly dirige (pp. 766 e 777): il corpo solo, perché
 * non gettano raggi (p. 511). Nelle profezioni dirette no: nelle tavole di pp.
 * 723-725 nessun luogo può arrivarci, e non dicono se Lilly li conti. Lo stesso
 * vale per la Parte di Fortuna, nello speculum a 1°44' ♍ (p. 509): il corpo
 * solo, con gli effetti per l'Ascendente (p. 665), e solo nelle primarie.
 *
 * Non ci sono altri promittori che Lilly ha: gli aspetti di Keplero, fuori
 * dallo speculum ma di uso frequente nelle direzioni (pp. 511-514); i
 * promittori con la latitudine e le stelle fisse, che con quelli di Keplero
 * stanno nelle tavole di pp. 765-780.
 */
export interface Promittor {
  promittor: DirectionPromittor;
  longitude: number;
}

const ASPETTI = [
  ['sestile', 60],
  ['quadrato', 90],
  ['trigono', 120],
] as const;

export const LILLY_PROMITTORS_RULE =
  'i promittori dello speculum (pp. 509-511): i sette con gli aspetti tolemaici, i sinistri aggiunti e i ' +
  'destri tolti, l\'opposizione, antiscia e contrantiscia; l\'inizio dei termini di p. 104 al grado che segue ' +
  'la fine del termine prima, come Lilly li scrive e li calcola (pp. 510, 515, 709); le cuspidi; tutti senza ' +
  'latitudine. Non ci sono gli aspetti di Keplero, i promittori con latitudine e le stelle fisse, che Lilly usa ' +
  'nelle tavole delle direzioni (pp. 765-780)';

/** I Nodi, promittori delle sole direzioni primarie (pp. 509, 766, 777). */
export const LILLY_NODES = ['nodo-nord', 'nodo-sud'] as const satisfies readonly BodyId[];

/** La Parte di Fortuna di Lilly: Ascendente più Luna meno Sole, di giorno e di notte (p. 144). */
export function lillyFortune(ascendant: number, moon: number, sun: number): number {
  return normalize360(ascendant + moon - sun);
}

/**
 * Se una cuspide è l'angolo stesso che si dirige: allora non si incontra.
 * Decide la longitudine e non il numero della casa, perché con le case uguali
 * la decima cuspide non è il Medio Cielo, e a segni interi neanche la prima è
 * l'Ascendente: quelle sono promittori come le altre.
 */
export function cuspideDellAngolo(significator: string, angolo: number, cuspide: number): boolean {
  return (
    (significator === 'ascendente' || significator === 'medio-cielo') &&
    Math.abs(signedDifference(angolo, cuspide)) < 1e-6
  );
}

export function lillyPromittors(
  planets: ReadonlyArray<{ id: BodyId; name: string; longitude: number }>,
  cusps: ReadonlyArray<{ house: number; longitude: number }>,
  nodes: ReadonlyArray<{ id: BodyId; name: string; longitude: number }> = [],
  fortune?: number,
): Promittor[] {
  const nome = (id: BodyId): string => planets.find((p) => p.id === id)?.name ?? id;
  const promittors: Promittor[] = [];

  for (const { id: body, longitude: lon } of planets) {
    promittors.push({ promittor: { kind: 'corpo', body, label: nome(body) }, longitude: lon });
    for (const [aspect, angle] of ASPETTI) {
      promittors.push({
        promittor: { kind: 'aspetto', body, aspect, side: 'sinistro', label: `${aspect} sinistro di ${nome(body)}` },
        longitude: normalize360(lon + angle),
      });
      promittors.push({
        promittor: { kind: 'aspetto', body, aspect, side: 'destro', label: `${aspect} destro di ${nome(body)}` },
        longitude: normalize360(lon - angle),
      });
    }
    promittors.push({
      promittor: { kind: 'aspetto', body, aspect: 'opposizione', label: `opposizione di ${nome(body)}` },
      longitude: normalize360(lon + 180),
    });
    const antiscion = normalize360(180 - lon);
    promittors.push({ promittor: { kind: 'antiscion', body, label: `antiscion di ${nome(body)}` }, longitude: antiscion });
    promittors.push({
      promittor: { kind: 'contrantiscion', body, label: `contrantiscion di ${nome(body)}` },
      longitude: normalize360(antiscion + 180),
    });
  }

  // I Nodi col corpo solo: non gettano raggi (p. 511).
  for (const { id: body, name, longitude } of nodes) {
    promittors.push({ promittor: { kind: 'corpo', body, label: name }, longitude });
  }

  // La Parte di Fortuna, anche lei col corpo solo (p. 509).
  if (fortune !== undefined) {
    promittors.push({ promittor: { kind: 'fortuna', label: 'Parte di Fortuna' }, longitude: fortune });
  }

  for (const [indice, sign] of ZODIAC_SIGNS.entries()) {
    let inizio = 0;
    for (const [ruler, fine] of lillyTerms(sign)) {
      promittors.push({
        promittor: { kind: 'termine', body: ruler, label: `termine di ${nome(ruler)} in ${sign}` },
        longitude: indice * 30 + inizio,
      });
      inizio = fine + 1;
    }
  }

  for (const cusp of cusps) {
    promittors.push({
      promittor: { kind: 'cuspide', house: cusp.house, label: `cuspide della casa ${cusp.house}` },
      longitude: cusp.longitude,
    });
  }
  return promittors;
}
