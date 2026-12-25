import { computeDavison, computeNatalChart, formatDavisonCompact } from '@dodicisegni/core';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { readPartner } from '#lib/server/partner.js';
import { isHttpError } from '#lib/server/place.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/davison?date=1968-03-12&time=14:30&locationId=3172394&partnerDate=1975-07-20&partnerTime=06:15&partnerLocationId=3169070`
 *
 * Il tema di relazione di Ronald C. Davison, *Synastry* (Aurora Press, 1983),
 * cap. 9, pp. 244-248: la figura di un istante e di un luogo, non di punti
 * medi come il composito di Hand (`/api/composite`).
 *
 * - **l'istante medio** fra le due nascite (p. 246), in tempo medio locale
 *   del luogo medio, come lo dà Davison;
 * - **il luogo medio**: la media aritmetica delle due latitudini e delle due
 *   longitudini, col segno (p. 247), che può cadere in mare;
 * - **l'ora corretta**: spostata perché il Medio Cielo cada sul punto medio
 *   dei due Medi Cieli natali, quello dei due opposti più vicino al Medio
 *   Cielo dell'istante medio (p. 247). La risposta dà i componenti
 *   (`meanMoment`, `place`, `midheavenCorrection` coi minuti) accanto alla
 *   figura (`chart`), che è un tema come quello di `/api/chart`.
 *
 * Con un'ora di nascita ignota non c'è correzione e la figura non ha case.
 *
 * - la prima nascita: i parametri di `/api/chart`, con le sue opzioni della
 *   figura (`houseSystem`, `minorAspects`, `orbConvention`…);
 * - la seconda: i parametri `partner…` (vedi `/api/composite`);
 * - `houseSystem`: default `placidus`, il sistema di Davison (pp. 160, 261);
 * - lo zodiaco è il tropicale: `zodiac=siderale` si rifiuta.
 *
 * Le due date di nascita viaggiano nell'indirizzo: la risposta si conserva
 * solo nella cache privata. `format=compact` dà la tabella di testo del
 * server MCP.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { birth, place } = readBirth(parameters);
    const options = readChartOptions(parameters);
    const primo = computeNatalChart(birth, options);
    const { chart: secondo, label } = readPartner(parameters, options);
    const davison = computeDavison(primo, secondo, options);

    setHeaders({ 'cache-control': 'private, max-age=86400' });
    if (formato === 'compact') {
      return testo(
        formatDavisonCompact(primo, secondo, davison),
        place.label && `Primo luogo: ${place.label}`,
        label && `Secondo luogo: ${label}`,
      );
    }
    return Response.json({
      charts: [primo, secondo],
      davison,
      places: [placeLabel(place), placeLabel(label ? { label } : null)],
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
