import {
  assertReadable,
  BODIES,
  formatSkyEventsCompact,
  formatSkyPassagesCompact,
  type BodyId,
  type SkyEventOptions,
  type SkyPassageOptions,
} from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { readZodiacOptions } from '#lib/server/birth.js';
import { readList } from '#lib/server/elenco.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo, VIA_DEL_JSON } from '#lib/server/formato.js';
import { isHttpError } from '#lib/server/place.js';
import { nelPool } from '#lib/server/pool.js';
import { resolvePassageRange } from '#lib/server/range.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/sky/calendar?from=2026-01-01&to=2026-12-31&timezone=Europe/Rome`
 *
 * Che cosa succede in cielo in un arco di tempo: gli incontri fra due corpi,
 * gli ingressi nei segni, le stazioni. Nessuna nascita e **nessun luogo**: a
 * differenza del cielo di un istante, qui non c'è niente che dipenda da dove
 * si guarda, nemmeno le case.
 *
 * Senza `from` si parte da oggi, senza `to` si arriva a un anno dopo. L'arco
 * ha un tetto di tre anni. Con `bodies` si sceglie chi seguire: senza, tutti
 * tranne la Luna.
 *
 * `zodiac=siderale` sposta i soli **ingressi**, che sono attraversamenti di un
 * confine. Gli incontri fra due corpi restano dove sono: sono differenze fra
 * longitudini dello stesso istante, e l'ayanamsa le sposta entrambe.
 *
 * Le finestre degli incontri si misurano con le orbite dei transiti di
 * Robert Hand, 1°, dichiarate in `orbConvention`.
 *
 * Con `format=compact` la risposta è la tabella di testo che il server MCP dà
 * ai suoi agenti, `text/plain`, invece del JSON: gli incontri, poi gli ingressi e le stazioni. Un altro valore è
 * `FORMATO_NON_VALIDO`. Il testo ha un tetto di mille righe, oltre il quale la
 * risposta è `RISPOSTA_TROPPO_LUNGA` e dice come restringere; il JSON non ce l'ha.
 */
export const GET: RequestHandler = async ({ url, setHeaders, request }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const timezone = parameters.get('timezone') || 'UTC';
    const { range, explicit } = resolvePassageRange(parameters, timezone, new Date(), 'DATA_NON_VALIDA');

    const minorAspects = parameters.get('minorAspects') === 'true';
    const passageOptions: SkyPassageOptions = { minorAspects };
    // Solo gli eventi prendono lo zodiaco: un incontro fra due corpi è una
    // differenza fra longitudini dello stesso istante, e l'ayanamsa le sposta
    // entrambe. Un ingresso invece è un confine, e i confini si spostano.
    const eventOptions: SkyEventOptions = { ...readZodiacOptions(parameters) };

    // Senza `bodies` la Luna resta fuori, perché in un anno riempirebbe
    // l'elenco da sola. Ma è anche l'unico modo di avere le lunazioni, e
    // negarlo qui renderebbe l'endpoint più povero della riga di comando.
    const bodies = readBodies(parameters);
    if (bodies) {
      passageOptions.bodies = bodies;
      eventOptions.bodies = bodies;
    }

    // Le tre ricerche vanno insieme in un altro thread: chiederle una per
    // volta sarebbe tre viaggi per un risultato solo, e qui sul filo
    // principale sarebbero circa mezzo secondo di server fermo.
    const { incontri, ingressi, stazioni } = await nelPool(
      request.signal,
      'calendario',
      range,
      passageOptions,
      eventOptions,
    );

    // Le tre ricerche attraversano gli stessi corpi: le avvertenze si
    // ripeterebbero identiche, e ripeterle non aggiunge niente.
    const warnings = [
      ...new Set([...incontri.warnings, ...ingressi.warnings, ...stazioni.warnings]),
    ];

    if (formato === 'compact') {
      assertReadable(
        incontri.passages.length + ingressi.ingresses.length + stazioni.stations.length,
        range,
        VIA_DEL_JSON,
      );
    }

    // Come per il cielo di un istante la cache è condivisibile: un calendario
    // del 2026 è lo stesso per tutti. Se l'arco parte da oggi invece scade.
    setHeaders({ 'cache-control': explicit ? 'public, max-age=86400' : 'no-store' });

    if (formato === 'compact') {
      // Due tabelle, come nel tool `find_sky_events`: le avvertenze stanno
      // sotto la prima e non si ripetono sotto la seconda.
      return testo(
        [
          formatSkyPassagesCompact(incontri.passages, range, incontri.orbConvention, warnings),
          formatSkyEventsCompact(ingressi.ingresses, stazioni.stations, range, [], eventOptions),
        ].join('\n\n'),
      );
    }

    return Response.json({
      range,
      orbConvention: incontri.orbConvention,
      passages: incontri.passages,
      ingresses: ingressi.ingresses,
      stations: stazioni.stations,
      warnings,
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};

/**
 * I corpi da seguire, separati da virgola.
 *
 * Un identificatore sconosciuto lo rifiuta il motore, con il suo codice: qui
 * si controlla che la lista non sia vuota, perché una lista vuota
 * scivolerebbe nei predefiniti invece di dire che non si è capito, e che non
 * sia più lunga dei corpi che esistono.
 */
function readBodies(parameters: URLSearchParams): BodyId[] | null {
  const raw = parameters.get('bodies');
  if (raw === null || raw === '') return null;

  const bodies = readList(raw, 'bodies', BODIES.length, 'CORPO_SCONOSCIUTO');

  if (bodies.length === 0) {
    throw error(
      400,
      'Valore di "bodies" vuoto: elenca i corpi separati da virgola, es. "sole,luna".',
      { code: 'CORPO_SCONOSCIUTO' },
    );
  }

  return bodies as BodyId[];
}
