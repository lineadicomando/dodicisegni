import { ZODIAC_SIGNS } from './constants.js';
import { lillyTerms } from './dignita-lilly.js';
import { normalize360, signedDifference } from './math.js';
import type { BodyId, DirectionPromittor } from './types.js';

/**
 * I promittori dello speculum di Lilly (*Christian Astrology*, 1647, pp.
 * 509-511), comuni alle direzioni primarie e alle profezioni dirette.
 *
 * - I sette, coi loro aspetti tolemaici: i sinistri si aggiungono, i destri si
 *   tolgono (p. 511, l'esempio di Saturno); l'opposizione è una. Nodi e Parte
 *   di Fortuna non gettano raggi (p. 511), e non ci sono.
 * - Antiscia e contrantiscia dei sette (p. 515, «Contrantiscion of ♂»).
 * - L'inizio dei termini della tavola di p. 104. Lilly lo conta al grado
 *   ordinale («the Termes of ♀ begin in the seventh degree of ♈», p. 510) e
 *   lo scrive, e lo calcola, al grado che segue la fine del termine prima:
 *   Venere nello Scorpione a 15°0' (p. 515, ascensione retta 222°31'),
 *   Mercurio a 22°0' (229°35'), Marte nel Capricorno a 20°0' (p. 709,
 *   ascensione obliqua 324°5'). Il primo termine di un segno comincia a 0°0'
 *   («begin with no minutes of ♈», p. 510). Non è la regola delle dignità,
 *   dove il grado appartiene al termine fino alla sua fine.
 * - Le cuspidi, se ci sono.
 *
 * I promittori sono zodiacali, senza latitudine, come nello speculum.
 * Gli aspetti di Keplero, che Lilly nomina a p. 511 senza metterli nello
 * speculum, non ci sono.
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
  'latitudine. Né Nodi né Parte di Fortuna, che non gettano raggi (p. 511), né gli aspetti di Keplero';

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
