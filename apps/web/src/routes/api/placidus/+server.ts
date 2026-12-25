import {
  computeNatalChart,
  computePlacidusProgression,
  computePlacidusSecondary,
  formatPlacidusProgressionCompact,
  formatPlacidusSecondaryCompact,
} from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { resolveLifeMoment } from '#lib/server/moment.js';
import { isHttpError } from '#lib/server/place.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/placidus?date=1968-03-12&time=14:30&locationId=3172394&kind=secondary&atDate=2026-12-06`
 *
 * Placido de Titi, *Tabulae primi mobilis* (Padova 1657), a un giorno della
 * vita (`atDate`, `atTime`, `atTimezone`; default il fuso di nascita; senza
 * `atDate`, adesso):
 *
 * - `kind=secondary`: la direzione secondaria (canone XXXIX), la figura di un
 *   giorno dopo la nascita per anno di vita, coi cardini del cielo di
 *   quell'istante nel luogo di nascita (pp. 66-67). Senza l'ora di nascita,
 *   senza cardini.
 * - `kind=progression`: le progressioni (canone XL): dalla lunazione degli
 *   anni compiuti la Luna avanza di 32°30' per mese, e la figura (`figure`,
 *   `bodies`) è il cielo dell'istante in cui vi arriva (p. 62).
 *
 * Tutte e due portano le familiarità (aspetti tolemaici e paralleli di
 * declinazione) dei luminari, e nelle secondarie dei cardini, coi sette del
 * natale (un luminare anche col proprio luogo natale) e della figura mobile;
 * `regions` dice se il parallelo è dalla stessa parte dell'equatore o da parti
 * opposte. C'è l'arco dall'esatto e il giorno della vita in
 * cui si compie, senza soglia, perché Placido non dà orbite. I parametri della
 * nascita sono quelli di `/api/chart`; lo zodiaco è tropicale.
 * `format=compact` dà la tabella di testo del server MCP.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const kind = parameters.get('kind');
    if (kind !== 'secondary' && kind !== 'progression') {
      throw error(400, 'Parametro "kind" mancante o non valido: attesi "secondary" oppure "progression".', {
        code: 'PARAMETRO_NON_VALIDO',
      });
    }
    const { birth, place } = readBirth(parameters);
    const options = readChartOptions(parameters);
    const chart = computeNatalChart(birth, options);
    const { moment, explicit } = resolveLifeMoment(parameters, birth.timezone);
    // Dopo il calcolo, nei due rami: un errore non si conserva.
    const conserva = (): void =>
      setHeaders({ 'cache-control': explicit ? 'private, max-age=86400' : 'no-store' });
    const intestazione = place.label && `Luogo di nascita: ${place.label}`;

    if (kind === 'secondary') {
      const secondary = computePlacidusSecondary(chart, moment, options);
      conserva();
      if (formato === 'compact') return testo(formatPlacidusSecondaryCompact(chart, secondary), intestazione);
      return Response.json({ chart, secondary, place: placeLabel(place) });
    }
    const progression = computePlacidusProgression(chart, moment);
    conserva();
    if (formato === 'compact') return testo(formatPlacidusProgressionCompact(chart, progression), intestazione);
    return Response.json({ chart, progression, place: placeLabel(place) });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
