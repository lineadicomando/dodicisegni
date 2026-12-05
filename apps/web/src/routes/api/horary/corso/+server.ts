import { lineaCorso } from '@dodicisegni/ruota';
import { toHttpError } from '#lib/server/errors.js';
import { computeHoraryFrom } from '#lib/server/horary.js';
import { isHttpError } from '#lib/server/place.js';
import { corsoResponse } from '#lib/server/wheel-response.js';
import { readWheelOptions } from '#lib/server/wheel.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/horary/corso?house=10&locationId=3169070`
 *
 * La linea del corso di una domanda: separazioni, applicazioni, stazioni e
 * cambi di segno dei significatori e della Luna, in un ordine solo, col tempo
 * che scende e i modi della perfezione e dell'impedimento nominati accanto ai
 * loro eventi. **È un disegno nostro, non di Lilly**, e non giudica.
 *
 * Le righe sono in ordine ma la loro distanza non è una durata. Per corpo le
 * ultime tre separazioni, i primi otto eventi futuri e il cambio di segno; gli
 * eventi dei modi ci sono sempre, e il disegno scrive quanti ne restano fuori.
 * Tutto il corso è in `/api/horary`.
 *
 * Gli stessi parametri di `/api/horary`, più `format` (`svg`, default, o
 * `png`), `theme`, `width` e `background`, come sulla ruota
 * (`/api/chart/wheel`); l'altezza segue il numero di righe. Il disegno non
 * porta le avvertenze del calcolo né le considerazioni prima del giudizio.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const disegno = readWheelOptions(url.searchParams);
    const { horary, explicit } = computeHoraryFrom(url.searchParams);

    setHeaders({ 'cache-control': explicit ? 'private, max-age=86400' : 'no-store' });

    return corsoResponse(lineaCorso(horary), disegno);
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
