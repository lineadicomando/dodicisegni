import {
  formatElectionMomentsCompact,
  MAX_ELECTION_MOMENTS_DAYS,
  type BodyId,
  type ElectionMatterId,
  type ElectionMomentsOptions,
} from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { isHttpError, LUOGO_ELEZIONE, resolveOptionalPlace } from '#lib/server/place.js';
import { nelPool } from '#lib/server/pool.js';
import { resolvePassageRange } from '#lib/server/range.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/election/moments?date=1968-03-12&time=14:30&locationId=3172394&electionLocationId=3169070&matter=studio&from=2027-01-05&to=2027-01-20`
 *
 * Le elezioni di **Ramesey**, *Astrologie Restored* (1653), libro III: per una
 * faccenda e una nascita, quali delle sue regole ogni momento dell'arco non
 * osserva, ciascuna con la pagina. I momenti sono in ordine di tempo: niente
 * voti, niente classifica, e quale scegliere lo dice chi legge.
 *
 * - la nascita ha i parametri di `/api/chart`, e **vuole l'ora** (`ORA_NON_VALIDA`
 *   senza): Ramesey non elegge per chi non la conosce, p. 122;
 * - il luogo dove si comincia è obbligatorio e non si ricava da quello di
 *   nascita: `electionLocationId`, oppure `electionLatitude`,
 *   `electionLongitude` e `electionTimezone`;
 * - `matter`: trasloco-casa-propria, trasloco-in-affitto, viaggio-breve,
 *   viaggio-lungo, riconciliazione, comprare-casa, prendere-in-affitto,
 *   comprare, vendere, accordo, matrimonio, studio, mestiere, favore,
 *   progetto, richiesta, lettera (`FACCENDA_NON_VALIDA`);
 * - `from` e `to`: senza, oggi; al massimo 92 giorni, estremi compresi;
 * - `fromTime` e `toTime` (`HH:mm`): le ore del giorno da guardare;
 *   `minMinutes`: lascia fuori i tratti più corti;
 * - `house` solo con `riconciliazione` (la casa dell'altra persona, 2-12);
 *   `planet` solo con `mestiere` (il pianeta che lo significa).
 *
 * Con `format=compact` la tabella di testo del server MCP.
 */
export const GET: RequestHandler = async ({ url, setHeaders, request }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { birth, place } = readBirth(parameters);

    const luogo = resolveOptionalPlace(parameters, LUOGO_ELEZIONE);
    const fuso = luogo?.timezone ?? parameters.get('electionTimezone');
    if (!luogo || !fuso) {
      throw error(
        400,
        'Il luogo dove si comincia manca: "electionLocationId" oppure "electionLatitude", "electionLongitude" ed "electionTimezone".',
        { code: 'LUOGO_MANCANTE' },
      );
    }

    const { range } = resolvePassageRange(parameters, fuso, new Date(), 'DATA_ELEZIONE_NON_VALIDA', 'giorno');
    const giorni = (Date.parse(`${range.to}T00:00:00Z`) - Date.parse(`${range.from}T00:00:00Z`)) / 86_400_000 + 1;
    if (giorni > MAX_ELECTION_MOMENTS_DAYS) {
      throw error(400, `Intervallo di ${Math.round(giorni)} giorni: qui il massimo è ${MAX_ELECTION_MOMENTS_DAYS}.`, {
        code: 'INTERVALLO_TROPPO_LUNGO',
      });
    }

    const matter = parameters.get('matter');
    if (!matter) throw error(400, 'Parametro "matter" mancante: la faccenda.', { code: 'FACCENDA_NON_VALIDA' });
    const options: ElectionMomentsOptions = { matter: matter as ElectionMatterId };
    const planet = parameters.get('planet');
    if (planet) options.planet = planet as BodyId;
    const fromTime = parameters.get('fromTime');
    if (fromTime) options.fromTime = fromTime;
    const toTime = parameters.get('toTime');
    if (toTime) options.toTime = toTime;
    // I valori fuori posto li rifiuta il motore, `NaN` compreso.
    const house = parameters.get('house');
    if (house) options.house = Number(house);
    const minMinutes = parameters.get('minMinutes');
    if (minMinutes) options.minMinutes = Number(minMinutes);

    const election = await nelPool(
      request.signal,
      'momenti',
      birth,
      range,
      { latitude: luogo.latitude, longitude: luogo.longitude },
      options,
    );

    // Dentro c'è una nascita, e senza `from` il giorno è quello di oggi.
    setHeaders({ 'cache-control': parameters.get('from') ? 'private, max-age=86400' : 'no-store' });

    if (formato === 'compact') {
      return testo(
        formatElectionMomentsCompact(election),
        place.label && `Luogo di nascita: ${place.label}`,
        luogo.label && `Luogo dove si comincia: ${luogo.label}`,
      );
    }
    return Response.json({ election, places: [placeLabel(place), placeLabel(luogo.label ? { label: luogo.label } : null)] });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
