import { computeNatalChart, computeSynastry } from '@dodicisegni/core';
import { biRuotaSinastria } from '@dodicisegni/ruota';
import { error } from '@sveltejs/kit';
import { readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readPartner, readSynastryOrbs } from '#lib/server/partner.js';
import { isHttpError } from '#lib/server/place.js';
import { readWheelOptions } from '#lib/server/wheel.js';
import { disegnoResponse } from '#lib/server/wheel-response.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/synastry/wheel?date=1968-03-12&time=14:30&locationId=3172394&partnerDate=1975-07-20&partnerTime=06:15&partnerLocationId=3169070`
 *
 * La **bi-ruota della sinastria**: un tema al centro con le sue case, l'altro
 * nell'anello esterno coi suoi corpi, il suo Ascendente e il suo Medio Cielo,
 * e al centro le linee degli aspetti di Davison fra i due, con le sue orbite.
 * I corpi di fuori cadono nelle case di dentro: è la sua lettura dei pianeti
 * nelle case dell'altro. **Il disegno è nostro**: Davison, *Synastry* (1983),
 * consiglia l'anello esterno coi pianeti dell'altro (p. 159) ma disegna i due temi in due ruote separate (pp. 252-253) e i contatti in
 * tabelle. I luminari di Tolomeo non ci sono: sono un'altra scuola, e stanno
 * nei dati.
 *
 * Gli stessi parametri di `/api/synastry`, orbite comprese, e quelli del
 * disegno di `/api/chart/wheel` (`format`, `theme`, `width`, `background`).
 * `inner` sceglie chi sta al centro: `primo` (default) o `secondo`; Davison
 * legge le case nei due versi. Senza l'ora di chi sta dentro la ruota non ha
 * case. Un disegno non porta le avvertenze: chi lo mostra chieda anche i dati.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const { birth } = readBirth(parameters);
    const options = readChartOptions(parameters);
    const primo = computeNatalChart(birth, options);
    const { chart: secondo } = readPartner(parameters, options);
    const synastry = computeSynastry(primo, secondo, {
      orbs: readSynastryOrbs(parameters),
      minorAspects: options.minorAspects ?? false,
    });

    const dentro = parameters.get('inner') ?? 'primo';
    if (dentro !== 'primo' && dentro !== 'secondo') {
      throw error(400, `Valore di "inner" non valido: atteso "primo" oppure "secondo".`, { code: 'CENTRO_NON_VALIDO' });
    }
    const disegno = readWheelOptions(parameters);
    const bi = biRuotaSinastria(primo, secondo, synastry, dentro);

    setHeaders({ 'cache-control': 'private, max-age=86400' });
    return disegnoResponse(bi.chart, disegno, {
      anello: bi.anello,
      aspettiMinori: options.minorAspects ?? false,
      label: bi.label,
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
