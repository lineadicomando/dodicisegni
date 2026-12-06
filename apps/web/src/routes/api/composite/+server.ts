import {
  computeComposite,
  computeNatalChart,
  formatCompositeCompact,
  type BirthData,
  type LocalClock,
} from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { isHttpError, LUOGO_PARTNER, LUOGO_RESIDENZA, resolveOptionalPlace } from '#lib/server/place.js';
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
 * Il tema di Davison non c'è ancora. Le due date di nascita viaggiano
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

    const partnerDate = parameters.get('partnerDate');
    if (!partnerDate) {
      throw error(400, 'Parametro "partnerDate" mancante: il composito vuole due nascite.', { code: 'DATA_MANCANTE' });
    }
    const luogoPartner = resolveOptionalPlace(parameters, LUOGO_PARTNER);
    if (!luogoPartner) {
      throw error(400, 'Il luogo della seconda nascita manca: "partnerLocationId" oppure le sue coordinate.', {
        code: 'LUOGO_MANCANTE',
      });
    }
    const fuso = luogoPartner.timezone ?? parameters.get('partnerTimezone');
    if (!fuso) {
      throw error(400, 'Il luogo della seconda nascita vuole il suo fuso: "partnerTimezone" accanto alle coordinate.', {
        code: 'LUOGO_INCOMPLETO',
      });
    }
    const partner: BirthData = { date: partnerDate, latitude: luogoPartner.latitude, longitude: luogoPartner.longitude, timezone: fuso };
    const partnerTime = parameters.get('partnerTime');
    if (partnerTime) partner.time = partnerTime;
    const partnerClock = parameters.get('partnerClock');
    if (partnerClock) partner.clock = partnerClock as LocalClock;
    const secondo = computeNatalChart(partner, options);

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
        luogoPartner.label && `Secondo luogo: ${luogoPartner.label}`,
        residenza?.label && `Residenza: ${residenza.label}`,
      );
    }
    return Response.json({
      charts: [primo, secondo],
      composite,
      places: [placeLabel(place), placeLabel(luogoPartner)],
      residence: placeLabel(residenza),
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
