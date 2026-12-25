import { computeNatalChart, computeProfections, formatProfectionsCompact } from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { resolveProfectionMoment } from '#lib/server/moment.js';
import { isHttpError } from '#lib/server/place.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/profections?date=1968-03-12&time=14:30&locationId=3172394&profectionDate=2026-12-06`
 *
 * Le profezioni a un istante, in due scuole accanto e mai fuse:
 *
 * - **Lilly** (*Christian Astrology*, capp. CLXVI-CLXVII): ogni luogo tiene
 *   grado e minuto del radix e avanza di un segno per anno compiuto; l'anno
 *   comincia al ritorno del Sole (p. 716); il mese è un tredicesimo dell'anno
 *   solare; il signore dell'anno è quello del segno dell'Ascendente profetto,
 *   e da 15° del segno anche quello del seguente (p. 720); accanto, in
 *   `lordOfYear.division`, l'anno diviso fra i due signori per i gradi che
 *   mancano alla fine del segno (p. 727), coi periodi. Le cuspidi sono
 *   quelle del sistema di case chiesto (`houseSystem`; Lilly usa
 *   `regiomontano`).
 * - **Valente** (*Anthologiae* IV.11): per segni interi dai pianeti, dai
 *   quattro angoli (p. 175) e dai lotti della Fortuna e del Demone, con le
 *   sue formule, e a chi passa l'anno; Eros e Ananke no (Pingree li espunge:
 *   la risposta lo dice). Con l'ora di nascita, in `valens.subdivisions` e
 *   in `monthSign`, `daySign`, `hourSign` di ogni punto, il mese, il giorno
 *   e l'ora di IV.28-29 (ed. Pingree, pp. 194-195): il mese dal luminare di
 *   transito a quello natale, alla lettera; il giorno dai giorni passati
 *   dalla nascita; le ore a due a due dall'ora natale. In
 *   `transiting`, i pianeti che transitano nel segno d'arrivo se è vuoto (IV.11
 *   § 31). In `valens.ownTimes` le regole di Valente stesso (V.4, pp. 203-205):
 *   i passaggi del Sole nell'anno coi luoghi che toccano, i transiti, e con
 *   l'ora di nascita il giorno dall'Ascendente e il mese e il giorno del «re».
 *
 * I parametri della nascita sono quelli di `/api/chart`; `zodiac=siderale` è
 * un `ZODIACO_NON_TROPICALE`. L'istante: `profectionDate`, `profectionTime`,
 * `profectionTimezone` (default il fuso di nascita); senza `profectionDate`,
 * adesso. Senza l'ora di nascita restano i corpi: niente Ascendente, Medio
 * Cielo, cuspidi, Parte di Fortuna né signore dell'anno.
 *
 * Con `directions=true` si aggiungono le profezioni dirette di Lilly (pp.
 * 718-725): i cinque luoghi ilegiaci diretti ai promittori che incontrano
 * nell'anno (i sette coi loro aspetti destri e sinistri, antiscia,
 * contrantiscia, l'inizio dei termini, le cuspidi), coi giorni dal ritorno del
 * Sole e la data. Le stelle fisse no: la risposta lo dice.
 *
 * Risponde col tema **e** le profezioni; `format=compact` dà la tabella di
 * testo del server MCP.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { birth, place } = readBirth(parameters);
    const chart = computeNatalChart(birth, readChartOptions(parameters));
    const { moment, explicit } = resolveProfectionMoment(parameters, birth.timezone);
    const directions = parameters.get('directions');
    if (directions !== null && directions !== 'true' && directions !== 'false') {
      throw error(400, '"directions" vuole true oppure false.', { code: 'PARAMETRO_NON_VALIDO' });
    }
    const profections = computeProfections(chart, moment, { directions: directions === 'true' });

    setHeaders({ 'cache-control': explicit ? 'private, max-age=86400' : 'no-store' });
    if (formato === 'compact') {
      return testo(formatProfectionsCompact(chart, profections), place.label && `Luogo di nascita: ${place.label}`);
    }
    return Response.json({ chart, profections, place: placeLabel(place) });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
