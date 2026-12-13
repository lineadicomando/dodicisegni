/**
 * La ruota del tema di relazione di Davison.
 *
 * È una figura vera, il cielo di un istante e di un luogo, e Davison la
 * disegna come una natale (*Synastry*, 1983, pp. 264 e 290): la ruota del tema
 * la disegna così com'è. Sta qui per dire quale parte del risultato si
 * disegna, e con quale descrizione.
 *
 * Del motore non si importa niente: vedi `types.ts`.
 */

import type { WheelChart } from './wheel.js';

/** Quel che del tema di Davison serve al disegno. `DavisonChart` di `core` lo soddisfa. */
export interface DavisonRuota {
  chart: WheelChart;
}

export const ETICHETTA_RUOTA_DAVISON =
  'Ruota del tema di relazione di Davison: il cielo del punto medio nel tempo e nel luogo delle due nascite';

/** La figura da disegnare, e la descrizione per chi non vede. */
export function ruotaDavison(davison: DavisonRuota): { chart: WheelChart; label: string } {
  return { chart: davison.chart, label: ETICHETTA_RUOTA_DAVISON };
}
