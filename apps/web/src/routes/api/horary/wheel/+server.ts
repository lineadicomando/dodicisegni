import { ETICHETTA_RUOTA_ORARIA, ruotaOraria } from '@dodicisegni/ruota';
import { toHttpError } from '#lib/server/errors.js';
import { computeHoraryFrom } from '#lib/server/horary.js';
import { isHttpError } from '#lib/server/place.js';
import { readAntiscia, readWheelOptions } from '#lib/server/wheel.js';
import { disegnoResponse } from '#lib/server/wheel-response.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/horary/wheel?house=10&locationId=3169070`
 *
 * La ruota di un tema orario, la stessa della pagina: segni, case di
 * Regiomontano, i corpi e le linee degli aspetti, e la Parte di Fortuna di
 * Lilly (p. 145), che nella risposta sta fra le condizioni e non nella carta
 * (`ruotaOraria`). Il modo di Lilly di disegnarla è la figura quadrata
 * (`/api/horary/figura`): la ruota è nostra.
 *
 * Gli stessi parametri di `/api/horary`, più quelli del disegno: `format`
 * (`svg`, default, o `png`), `theme`, `width` e `background`, come sulla ruota
 * del tema (`/api/chart/wheel`), e `antiscia=true`, che segna sul bordo gli
 * antiscia e i contrantiscia dei sette (Lilly, pp. 90-92). Senza `date` è la
 * figura di adesso. Il disegno non porta le avvertenze del calcolo né le
 * considerazioni prima del giudizio: chi lo mostra dovrebbe aver chiesto anche
 * `/api/horary`.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const disegno = readWheelOptions(url.searchParams);
    const antiscia = readAntiscia(url.searchParams);
    const { horary, explicit } = computeHoraryFrom(url.searchParams);

    // Come la figura: adesso non si memorizza, perché fra un minuto è un'altra.
    setHeaders({ 'cache-control': explicit ? 'private, max-age=86400' : 'no-store' });

    return disegnoResponse(ruotaOraria(horary), disegno, {
      aspettiMinori: false,
      antiscia,
      label: ETICHETTA_RUOTA_ORARIA,
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
