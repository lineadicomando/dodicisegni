/**
 * Quale voce di un disegno si è voluta toccare.
 *
 * Nella figura di Lilly le voci di una casa stanno in elenco, e su un telefono
 * sono alte una decina di punti: bersagli larghi quanto un dito si
 * coprirebbero a vicenda. Si prende la più vicina entro una tolleranza.
 */

export interface Riquadro {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Quanto si può mancare una voce, in punti dello schermo. */
export const TOLLERANZA = { puntatore: 4, dito: 22 } as const;

/** L'indice del riquadro più vicino, o `null` se nessuno è entro la tolleranza. */
export function piuVicino(
  x: number,
  y: number,
  riquadri: readonly Riquadro[],
  tolleranza: number,
): number | null {
  let scelto: number | null = null;
  let minima = Infinity;
  for (const [i, { left, top, right, bottom }] of riquadri.entries()) {
    const distanza = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
    if (distanza <= tolleranza && distanza < minima) {
      scelto = i;
      minima = distanza;
    }
  }
  return scelto;
}
