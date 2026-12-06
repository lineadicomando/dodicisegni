import { computeNatalChart, computeSynastry, formatSynastryCompact } from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { readPartner } from '#lib/server/partner.js';
import { isHttpError } from '#lib/server/place.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/synastry?date=1968-03-12&time=14:30&locationId=3172394&partnerDate=1975-07-20&partnerTime=06:15&partnerLocationId=3169070`
 *
 * Due temi a confronto, in due scuole accanto e mai fuse:
 *
 * - **Tolomeo**, *Tetrabiblos* IV.5: le quattro coppie di luminari (Sole con
 *   Sole, Luna con Luna, e in scambio), per segno: armoniche (trigono,
 *   sestile), disarmoniche (quadrato, opposizione) o disgiunte; e i pianeti
 *   che guardano i luminari, per segno. Il marito e la moglie di Tolomeo li
 *   assegna chi legge: qui ci sono il primo e il secondo tema.
 * - **Davison**, *Synastry* (1977), cap. 6: gli aspetti fra i punti dei due
 *   temi (corpi, Ascendente, Medio Cielo) e i corpi di ciascuno nelle case
 *   dell'altro. Orbite predefinite 3° ai maggiori, +2° coi luminari, 1°30' ai
 *   minori (semisestile, semiquadrato, sesquiquadrato, quinconce, con
 *   `minorAspects=true`); si cambiano con `orbMajor`, `orbLuminaryBonus`,
 *   `orbMinor`, e la risposta dice se i valori stanno dentro Davison.
 *
 * La prima nascita ha i parametri di `/api/chart`, la seconda quelli
 * `partner…` (vedi `/api/composite`). `format=compact` dà la tabella di testo
 * del server MCP.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { birth, place } = readBirth(parameters);
    const options = readChartOptions(parameters);
    const primo = computeNatalChart(birth, options);
    const { chart: secondo, label } = readPartner(parameters, options);

    const orbs: Record<string, number> = {};
    for (const [chiave, nome] of [
      ['major', 'orbMajor'],
      ['luminaryBonus', 'orbLuminaryBonus'],
      ['minor', 'orbMinor'],
    ] as const) {
      const grezzo = parameters.get(nome);
      if (grezzo === null || grezzo === '') continue;
      const numero = Number(grezzo);
      if (!Number.isFinite(numero)) {
        throw error(400, `Valore di "${nome}" non valido: atteso un numero di gradi.`, { code: 'ORBITE_NON_VALIDE' });
      }
      orbs[chiave] = numero;
    }
    const synastry = computeSynastry(primo, secondo, { orbs, minorAspects: options.minorAspects ?? false });

    setHeaders({ 'cache-control': 'private, max-age=86400' });
    if (formato === 'compact') {
      return testo(
        formatSynastryCompact(primo, secondo, synastry),
        place.label && `Primo luogo: ${place.label}`,
        label && `Secondo luogo: ${label}`,
      );
    }
    return Response.json({
      charts: [primo, secondo],
      synastry,
      places: [placeLabel(place), placeLabel(label ? { label } : null)],
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
