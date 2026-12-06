import { computeNatalChart, computePrimaryDirections, formatPrimaryDirectionsCompact } from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { isHttpError } from '#lib/server/place.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/directions?date=1968-03-12&time=14:30&locationId=3172394&maxArc=60`
 *
 * Le direzioni primarie di Lilly (*Christian Astrology*, 1647): l'Ascendente
 * per ascensioni oblique sotto la latitudine di nascita, il Medio Cielo per
 * ascensioni rette (p. 709, da Tolomeo), ai promittori dello speculum (pp.
 * 509-515: i sette con gli aspetti tolemaici destri e sinistri, antiscia e
 * contrantiscia, l'inizio dei termini, le cuspidi; senza latitudine). Ogni
 * direzione porta l'arco e gli anni nelle tre misure che Lilly riferisce:
 * Tolomeo, Naibod e Magini (pp. 709-714). Sole e Luna non si dirigono: Lilly
 * non ne insegna il metodo (pp. 651-652).
 *
 * I parametri della nascita sono quelli di `/api/chart`; l'ora è obbligatoria
 * (`ORA_NON_VALIDA` senza), lo zodiaco tropicale. `maxArc`: fin dove
 * dirigere, in gradi, da 1 a 180; default 90. Le cuspidi sono quelle di
 * `houseSystem` (Lilly usa `regiomontano`).
 *
 * Risponde col tema **e** le direzioni; `format=compact` dà la tabella di
 * testo del server MCP. La risposta è una funzione dei parametri, e si
 * conserva.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { birth, place } = readBirth(parameters);
    const chart = computeNatalChart(birth, readChartOptions(parameters));

    const grezzo = parameters.get('maxArc');
    const maxArc = grezzo === null || grezzo === '' ? undefined : Number(grezzo);
    if (maxArc !== undefined && (!Number.isFinite(maxArc) || maxArc < 1 || maxArc > 180)) {
      throw error(400, '"maxArc" vuole un numero di gradi fra 1 e 180.', { code: 'PARAMETRO_NON_VALIDO' });
    }
    const directions = computePrimaryDirections(chart, maxArc === undefined ? {} : { maxArc });

    setHeaders({ 'cache-control': 'private, max-age=86400' });
    if (formato === 'compact') {
      return testo(formatPrimaryDirectionsCompact(chart, directions), place.label && `Luogo di nascita: ${place.label}`);
    }
    return Response.json({ chart, directions, place: placeLabel(place) });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
