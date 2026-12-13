import { computeDavison, computeNatalChart } from '@dodicisegni/core';
import { ruotaDavison } from '@dodicisegni/ruota';
import { readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readPartner } from '#lib/server/partner.js';
import { isHttpError } from '#lib/server/place.js';
import { readWheelOptions } from '#lib/server/wheel.js';
import { disegnoResponse } from '#lib/server/wheel-response.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/davison/wheel?date=1968-03-12&time=14:30&locationId=3172394&partnerDate=1975-07-20&partnerTime=06:15&partnerLocationId=3169070`
 *
 * La ruota del tema di relazione di Davison, *Synastry* (1983), cap. 9: una
 * figura vera, che Davison disegna come una natale (pp. 264 e 290), e che qui
 * si disegna con la ruota del tema: segni, case, corpi, linee degli aspetti.
 *
 * Gli stessi parametri di `/api/davison` (case di Placido se non se ne chiede
 * un altro, zodiaco tropicale) e quelli del disegno di `/api/chart/wheel`
 * (`format`, `theme`, `width`, `background`). Senza un'ora di nascita la figura
 * è dell'istante medio, senza correzione e senza case. Il disegno non porta né
 * le avvertenze né i passi del metodo (luogo medio, istante medio, minuti di
 * correzione): stanno in `/api/davison`.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const { birth } = readBirth(parameters);
    const options = readChartOptions(parameters);
    const primo = computeNatalChart(birth, options);
    const { chart: secondo } = readPartner(parameters, options);
    const figura = ruotaDavison(computeDavison(primo, secondo, options));
    const disegno = readWheelOptions(parameters);

    setHeaders({ 'cache-control': 'private, max-age=86400' });
    return disegnoResponse(figura.chart, disegno, {
      aspettiMinori: options.minorAspects ?? false,
      label: figura.label,
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
