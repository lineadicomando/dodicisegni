import { figuraOraria } from '@dodicisegni/ruota';
import { toHttpError } from '#lib/server/errors.js';
import { computeHoraryFrom } from '#lib/server/horary.js';
import { isHttpError } from '#lib/server/place.js';
import { figuraResponse } from '#lib/server/wheel-response.js';
import { readWheelOptions } from '#lib/server/wheel.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/horary/figura?house=10&locationId=3169070`
 *
 * La figura quadrata di un tema orario, come la stampa Lilly (Christian
 * Astrology, 1647, pp. 33 e 35): il segno e il grado sulle linee delle
 * cuspidi, i sette pianeti coi Nodi e la Parte di Fortuna, e nel quadrato
 * interno giorno, ora, signori del giorno e dell'ora e corso della Luna.
 * Evidenziare i significatori e la casa del quesito è nostro, non di Lilly.
 *
 * Il cartiglio scrive la separazione della Luna e fino a due applicazioni in
 * orbita (p. 107), anche oltre il segno; «vac.» quando non ce n'è. La
 * regola Lilly non la dice: vedi `cartiglioLuna` in `@dodicisegni/ruota`.
 *
 * Gli stessi parametri di `/api/horary`, più quelli del disegno: `format`
 * (`svg`, default, o `png`), `theme`, `width` e `background`, come sulla
 * ruota (`/api/chart/wheel`). Un disegno non porta le
 * avvertenze del calcolo né le considerazioni prima del giudizio: chi lo
 * mostra dovrebbe aver chiesto anche `/api/horary`.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const disegno = readWheelOptions(url.searchParams);
    const { horary, explicit } = computeHoraryFrom(url.searchParams);

    setHeaders({ 'cache-control': explicit ? 'private, max-age=86400' : 'no-store' });

    return figuraResponse(figuraOraria(horary), disegno);
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
