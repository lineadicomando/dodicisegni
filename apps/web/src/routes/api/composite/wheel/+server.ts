import { computeComposite, computeNatalChart } from '@dodicisegni/core';
import { ruotaComposito } from '@dodicisegni/ruota';
import { readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readPartner, readResidence } from '#lib/server/partner.js';
import { isHttpError } from '#lib/server/place.js';
import { readWheelOptions } from '#lib/server/wheel.js';
import { disegnoResponse } from '#lib/server/wheel-response.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/composite/wheel?date=1968-03-12&time=14:30&locationId=3172394&partnerDate=1975-07-20&partnerTime=06:15&partnerLocationId=3169070&residenceLocationId=3169070`
 *
 * La ruota del composito come la disegna Hand, *Planets in Composite* (1975):
 * una ruota sola con le cuspidi dal Medio Cielo più vicino (Figure 4, p. 18),
 * **orientata sulla cuspide della prima**, che non è l'Ascendente: le sigle
 * sono solo MC e IC. L'Ascendente composito è un punto, AC, accanto alle
 * cuspidi; oltre i 150° i punti medi sono due, segnati N (il più vicino) e F
 * (il più lontano) come Hand segna gli Ascendenti a p. 54, e qui per ogni
 * corpo. Niente retrogradi: un punto medio non ha moto. Le linee sono gli
 * aspetti fra i punti medi più vicini.
 *
 * Gli stessi parametri di `/api/composite` (residenza compresa: senza, la ruota
 * non ha case e il Medio Cielo è un punto; il siderale è rifiutato) e quelli del disegno di
 * `/api/chart/wheel` (`format`, `theme`, `width`, `background`). Le cuspidi dal
 * Medio Cielo lontano e le avvertenze stanno nei dati.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const { birth } = readBirth(parameters);
    const options = readChartOptions(parameters);
    const primo = computeNatalChart(birth, options);
    const { chart: secondo } = readPartner(parameters, options);
    const residenza = readResidence(parameters);
    const composite = computeComposite(primo, secondo, {
      ...(residenza ? { residence: { latitude: residenza.latitude } } : {}),
      houseSystem: parameters.get('houseSystem') ? options.houseSystem! : 'koch',
      ...(options.orbConvention ? { orbConvention: options.orbConvention } : {}),
      minorAspects: options.minorAspects ?? false,
    });
    const figura = ruotaComposito(composite);
    const disegno = readWheelOptions(parameters);

    setHeaders({ 'cache-control': 'private, max-age=86400' });
    return disegnoResponse(figura.chart, disegno, {
      punti: figura.punti,
      orientamento: 'cuspide',
      aspettiMinori: options.minorAspects ?? false,
      label: figura.label,
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
