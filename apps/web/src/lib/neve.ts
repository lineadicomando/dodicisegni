/**
 * I fiocchi che cadono dietro la pagina nei giorni di `lib/stagione.ts`.
 *
 * Come in `lib/cielo.ts`, qui sta la parte pura, che si può provare; il
 * `<canvas>`, il tempo e la scheda in secondo piano stanno in `Neve.svelte`.
 */
export interface Fiocco {
  /** Frazioni della finestra: un ridimensionamento non ne lascia fuori nessuno. */
  x: number;
  y: number;
  /** Raggio in pixel a densità 1. */
  raggio: number;
  /** Pixel al secondo. Un fiocco più grande è più vicino, e cade più in fretta. */
  velocita: number;
  /** Di quanti pixel ondeggia intorno alla sua linea, e a che punto dell'onda è. */
  onda: number;
  fase: number;
  /** Da 0 a 1, in frazione dell'opacità di `--neve`, che è il tetto. */
  luce: number;
}

/** Quanti pixel quadri di finestra per ogni fiocco. */
export const AREA = 9000;

export function quantiFiocchi(larghezza: number, altezza: number): number {
  return Math.round((larghezza * altezza) / AREA);
}

export function nuovoFiocco(caso: () => number): Fiocco {
  const vicino = caso();
  return {
    x: caso(),
    y: caso(),
    raggio: 1 + vicino * 1.8,
    velocita: 18 + vicino * 34,
    onda: 4 + caso() * 12,
    fase: caso() * Math.PI * 2,
    luce: 0.5 + caso() * 0.5,
  };
}

/** Fa cadere un fiocco per `secondi`; uscito dal fondo, rientra da sopra altrove. */
export function cadi(fiocco: Fiocco, secondi: number, altezza: number, caso: () => number): void {
  fiocco.fase += secondi * 0.8;
  fiocco.y += (fiocco.velocita * secondi) / altezza;
  if (fiocco.y * altezza > altezza + fiocco.raggio) {
    fiocco.y = -fiocco.raggio / altezza;
    fiocco.x = caso();
  }
}
