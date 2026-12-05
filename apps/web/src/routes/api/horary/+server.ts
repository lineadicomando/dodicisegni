import { formatHoraryCompact } from '@dodicisegni/core';
import { placeLabel } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { computeHoraryFrom } from '#lib/server/horary.js';
import { isHttpError } from '#lib/server/place.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/horary?house=10&locationId=3169070`
 *
 * Il tema orario di una domanda secondo Lilly (Christian Astrology, 1647):
 * la figura dell'istante col Regiomontano e il suo pacchetto, i
 * significatori, i modi della perfezione e degli impedimenti con la pagina
 * del libro, gli aspetti fra significatori che applicano in orbita e si compiono
 * oltre il segno (`beyondSign`, pp. 250, 401, 471), i raggi dei sette alle cuspidi e alla Parte di Fortuna entro la
 * metà dell'orbita (`rays`, p. 208), gli aspetti nei segni di ascensione lunga
 * o breve (`ascensions`, e `ascension` nei raggi e nella perfezione, p. 92, a sud
 * rovesciata col criterio di p. 754; assenti all'equatore e oltre i 78°30'
 * circa), le considerazioni prima del giudizio, il corso dei significatori fino
 * al cambio di segno. Non dice se la cosa avverrà.
 *
 * - `house` (obbligatorio): la casa del quesito, 1-12. La sceglie chi chiede,
 *   dalla domanda: il motore non la indovina. Un valore fuori da 1-12 è
 *   `CASA_NON_VALIDA`.
 * - `derivedFrom`: per le case derivate, la casa da cui contare. Il partner
 *   del fratello è `house=7&derivedFrom=3`.
 * - il luogo, obbligatorio: `locationId`, oppure `latitude`, `longitude` e
 *   `timezone`. Senza, non ci sono case (`LUOGO_MANCANTE`).
 * - `date` e `time`: l'istante della domanda. Senza `date` vale adesso; con
 *   `date` serve anche `time`, o la figura non ha case (`ORA_NON_VALIDA`).
 * - `format=compact`: la tabella di testo che il server MCP dà agli agenti.
 *
 * Il calcolo costa due decimi di secondo per un istante di oggi, e non passa
 * dal pool dei worker.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { horary, place, explicit } = computeHoraryFrom(parameters);

    // Privata come un tema: l'indirizzo dice dove e quando qualcuno ha posto
    // una domanda. «Adesso» invece invecchia mentre lo si legge.
    setHeaders({ 'cache-control': explicit ? 'private, max-age=86400' : 'no-store' });
    if (formato === 'compact') {
      return testo(formatHoraryCompact(horary), place.label && `Luogo: ${place.label}`);
    }
    return Response.json({ horary, place: placeLabel(place) });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
