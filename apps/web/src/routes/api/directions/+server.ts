import {
  computeMorinDirections,
  computeNatalChart,
  computePrimaryDirections,
  currentMoment,
  formatMorinDirectionsCompact,
  formatPrimaryDirectionsCompact,
  formatPrimaryDirectionsOfYearCompact,
  primaryDirectionsOfYear,
} from '@dodicisegni/core';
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
 * contrantiscia, l'inizio dei termini, le cuspidi, i corpi dei Nodi, la Parte di Fortuna; senza latitudine). Ogni
 * direzione porta l'arco e gli anni nelle tre misure che Lilly riferisce:
 * Tolomeo, Naibod e Magini (pp. 709-714). Sole e Luna non si dirigono: Lilly
 * non ne insegna il metodo (pp. 651-652).
 *
 * I parametri della nascita sono quelli di `/api/chart`; l'ora è obbligatoria
 * (`ORA_NON_VALIDA` senza), lo zodiaco tropicale. `maxArc`: fin dove
 * dirigere, in gradi, da 1 a 180; default 90. Le cuspidi sono quelle di
 * `houseSystem` (Lilly usa `regiomontano`).
 *
 * `year`: le direzioni dell'anno che la rivoluzione solare di quell'anno
 * apre, dal ritorno del Sole al seguente: quelle il cui tempo vi cade in
 * almeno una misura e, per significatore e misura, l'ultima di prima, ancora
 * in forza (p. 720). Ogni direzione dice in quali misure (`inYear`,
 * `inForce`); la risposta porta `directionsOfYear` invece di `directions`, e
 * `maxArc` non si accompagna.
 *
 * `school=morin`: al posto di Lilly, le direzioni di Morin (*Astrologia
 * Gallica*, 1661, libro XXII) che si compiono nell'anno aperto dalla
 * rivoluzione solare di `year` (omesso, l'anno corrente): venti significatori
 * (le cuspidi di Regiomontano, i sette, la Fortuna), dirette e converse, con
 * latitudine e senza, con la misura di Naibod. La risposta porta
 * `morinDirections`; `maxArc` non si accompagna.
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

    const anno = parameters.get('year');
    const school = parameters.get('school');
    if (school !== null && school !== 'lilly' && school !== 'morin') {
      throw error(400, `Scuola "${school}" non valida: attese "lilly" oppure "morin".`, { code: 'PARAMETRO_NON_VALIDO' });
    }
    if (school === 'morin' || anno !== null) {
      if (parameters.get('maxArc') !== null) {
        throw error(400, '"maxArc" non vale con "year": l\'anno decide da sé fin dove dirigere.', {
          code: 'PARAMETRO_NON_VALIDO',
        });
      }
      if (anno !== null && !/^\d{1,4}$/.test(anno)) {
        throw error(400, `Anno "${anno}" non valido: atteso un numero, es. 2027.`, { code: 'DATA_NON_VALIDA' });
      }
      if (school === 'morin') {
        const year = Number(anno ?? currentMoment(birth.timezone).date.slice(0, 4));
        const morinDirections = computeMorinDirections(chart, year);
        setHeaders({ 'cache-control': anno === null ? 'no-store' : 'private, max-age=86400' });
        if (formato === 'compact') {
          return testo(
            formatMorinDirectionsCompact(chart, morinDirections),
            place.label && `Luogo di nascita: ${place.label}`,
          );
        }
        return Response.json({ chart, morinDirections, place: placeLabel(place) });
      }
      const directionsOfYear = primaryDirectionsOfYear(chart, Number(anno));
      setHeaders({ 'cache-control': 'private, max-age=86400' });
      if (formato === 'compact') {
        return testo(
          formatPrimaryDirectionsOfYearCompact(chart, directionsOfYear),
          place.label && `Luogo di nascita: ${place.label}`,
        );
      }
      return Response.json({ chart, directionsOfYear, place: placeLabel(place) });
    }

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
