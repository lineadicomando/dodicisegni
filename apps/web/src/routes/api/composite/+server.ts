import { computeComposite, computeNatalChart, formatCompositeCompact } from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { isHttpError, LUOGO_RESIDENZA, resolveOptionalPlace } from '#lib/server/place.js';
import { readPartner } from '#lib/server/partner.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/composite?date=1968-03-12&time=14:30&locationId=3172394&partnerDate=1975-07-20&partnerTime=06:15&partnerLocationId=3169070&residenceLocationId=3169070`
 *
 * Il composito dei punti medi di Robert Hand, *Planets in Composite* (1975):
 * il punto medio più vicino di ogni coppia, e il più lontano accanto quando i
 * due distano più di 150° (p. 12) o, per Mercurio e Venere, quando i due Soli
 * lo fanno (la preferenza di Hand); il Medio Cielo composito come cuspide
 * della decima e le case alla latitudine geocentrica della residenza della
 * coppia (p. 15); l'Ascendente medio come punto a sé. Gli aspetti fra i punti
 * medi, senza verso, con la convenzione delle orbite chiesta (Hand non ne dà).
 *
 * - la prima nascita: i parametri di `/api/chart`;
 * - la seconda: `partnerDate`, `partnerTime` (facoltativa), `partnerClock`, e
 *   `partnerLocationId` oppure `partnerLatitude`, `partnerLongitude` e
 *   `partnerTimezone`;
 * - la residenza della coppia, che dà le case: `residenceLocationId` oppure
 *   `residenceLatitude`. Senza, il composito non ha case.
 * - `houseSystem`: default `koch`, il sistema degli esempi di Hand.
 *
 * Il tema di Davison è su `/api/davison`. Le due date di nascita viaggiano
 * nell'indirizzo: la risposta si conserva solo nella cache privata.
 * `format=compact` dà la tabella di testo del server MCP.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { birth, place } = readBirth(parameters);
    const options = readChartOptions(parameters);
    const primo = computeNatalChart(birth, options);

    const { chart: secondo, label: etichettaPartner } = readPartner(parameters, options);

    // Hand vuole la sola latitudine: una località la dà col nome, altrimenti basta `residenceLatitude`.
    let residenza: { latitude: number; label?: string } | null = null;
    if (parameters.get(LUOGO_RESIDENZA.locationId)) {
      residenza = resolveOptionalPlace(parameters, LUOGO_RESIDENZA);
    } else {
      const grezza = parameters.get('residenceLatitude');
      if (grezza !== null && grezza.trim() !== '') {
        const latitude = Number(grezza);
        if (!Number.isFinite(latitude) || Math.abs(latitude) > 90) {
          throw error(400, 'Valore di "residenceLatitude" non valido: atteso un numero fra -90 e 90.', {
            code: 'COORDINATE_NON_VALIDE',
          });
        }
        residenza = { latitude };
      }
    }
    const composite = computeComposite(primo, secondo, {
      ...(residenza ? { residence: { latitude: residenza.latitude } } : {}),
      houseSystem: parameters.get('houseSystem') ? options.houseSystem! : 'koch',
      ...(options.orbConvention ? { orbConvention: options.orbConvention } : {}),
      minorAspects: options.minorAspects ?? false,
    });

    setHeaders({ 'cache-control': 'private, max-age=86400' });
    if (formato === 'compact') {
      return testo(
        formatCompositeCompact(primo, secondo, composite),
        place.label && `Primo luogo: ${place.label}`,
        etichettaPartner && `Secondo luogo: ${etichettaPartner}`,
        residenza?.label && `Residenza: ${residenza.label}`,
      );
    }
    return Response.json({
      charts: [primo, secondo],
      composite,
      places: [placeLabel(place), placeLabel(etichettaPartner ? { label: etichettaPartner } : null)],
      residence: placeLabel(residenza),
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
