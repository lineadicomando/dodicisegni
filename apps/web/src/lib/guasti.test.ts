import type { Location } from '@dodicisegni/geo';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchChart, fetchChartCompact, fetchLocation, horaryParameters, RequestError } from './api';
import { birthFromParameters, emptyBirthInput, isComplete, missingBirthFields, refinedCoordinates } from './birth';
import { formatCoordinateDMS, parseCoordinate } from './coordinates';
import { collapseNodalAxis, byOrb } from './nodal-axis';
import { toHttpError } from './server/errors';
import { resolvePlace } from './server/place';
import { PoolError } from './server/pool';
import { resolvePassageRange } from './server/range';
import { ayanamsaOrDefault, zodiacOrDefault } from './zodiacs';

/**
 * Ciò che nessuna prova del sito vedeva, trovato guastando il codice a caso
 * (voce 49, riga 8). Il gemello in `core` è `test/guasti.test.ts`.
 */

const NAPOLI: Location = {
  id: 3172394, name: 'Napoli', countryCode: 'IT', country: 'Italia', region: 'Campania',
  latitude: 40.8518, longitude: 14.2681, timezone: 'Europe/Rome', population: 966144,
};

afterEach(() => vi.unstubAllGlobals());

/** Il server risponde così a qualunque richiesta. */
function risponde(risposta: () => Response): void {
  vi.stubGlobal('fetch', () => Promise.resolve().then(risposta));
}

const messaggio = (promessa: Promise<unknown>): Promise<string> =>
  promessa.then(
    () => 'nessun errore',
    (cause: unknown) => (cause instanceof RequestError ? cause.message : `altro: ${String(cause)}`),
  );

describe("gli errori dell'API arrivano a chi guarda", () => {
  const P = new URLSearchParams({ date: '1968-03-12' });

  it.each([
    ['il messaggio di dominio', () => Response.json({ message: 'Data non valida.', code: 'X' }, { status: 400 }), 'Data non valida.'],
    ['un errore senza messaggio', () => Response.json({ message: '' }, { status: 500 }), '(errore 500)'],
    ['un messaggio che non è testo', () => Response.json({ message: 3 }, { status: 500 }), '(errore 500)'],
    ["l'HTML di un proxy", () => new Response('<html>', { status: 502 }), '(errore 502)'],
    ['la rete che manca', () => { throw new TypeError('rete'); }, 'server non raggiungibile'],
  ])('%s', async (_nome, risposta, atteso) => {
    risponde(risposta);
    expect(await messaggio(fetchChart(P))).toContain(atteso);
    expect(await messaggio(fetchChartCompact(P))).toContain(atteso);
  });

  it('una risposta buona passa, e una illeggibile si dice illeggibile', async () => {
    risponde(() => Response.json({ chart: { vero: true } }));
    expect(await fetchChart(P)).toEqual({ chart: { vero: true } });
    risponde(() => new Response('TEMA NATALE'));
    expect(await fetchChartCompact(P)).toBe('TEMA NATALE');
    risponde(() => new Response('non è JSON'));
    expect(await messaggio(fetchChart(P))).toContain('risposta non leggibile');
  });

  it('una località che non si trova non ferma la pagina', async () => {
    risponde(() => Response.json({ results: [NAPOLI] }));
    expect(await fetchLocation(1)).toEqual(NAPOLI);
    risponde(() => Response.json({ results: [] }));
    expect(await fetchLocation(1)).toBeNull();
    risponde(() => Response.json({ message: 'no' }, { status: 404 }));
    expect(await fetchLocation(1)).toBeNull();
  });
});

describe('gli indirizzi', () => {
  it("l'oraria scrive la casa derivata solo se c'è", () => {
    const istante = { date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' };
    expect(horaryParameters(istante, NAPOLI, 7, 3).get('derivedFrom')).toBe('3');
    expect(horaryParameters(istante, NAPOLI, 7, null).has('derivedFrom')).toBe(false);
  });

  it('un collegamento con le coordinate corrette le rimette nel modulo, e sono quelle che contano', () => {
    const input = birthFromParameters(
      new URLSearchParams({ date: '1968-03-12', time: '14:30', latitude: '40.9', longitude: '14.3' }),
      NAPOLI,
    );
    expect(input.refineCoordinates).toBe(true);
    expect(refinedCoordinates(input)).toEqual({ latitude: 40.9, longitude: 14.3 });
  });

  it('senza, o con una sola, valgono quelle della località', () => {
    for (const extra of [{}, { latitude: '40.9' }, { longitude: '14.3' }] as Record<string, string>[]) {
      const input = birthFromParameters(new URLSearchParams({ date: '1968-03-12', ...extra }), NAPOLI);
      expect(input.refineCoordinates).toBe(false);
      expect([input.latitude, input.longitude]).toEqual(['40.8518', '14.2681']);
    }
  });

  it('zodiaco e ayanamsa si leggono, e un refuso ripiega', () => {
    expect([zodiacOrDefault('siderale'), zodiacOrDefault('tropicale'), zodiacOrDefault('boh'), zodiacOrDefault(null)]).toEqual([
      'siderale', 'tropicale', 'tropicale', 'tropicale',
    ]);
    expect([ayanamsaOrDefault('raman'), ayanamsaOrDefault('boh'), ayanamsaOrDefault(null)]).toEqual(['raman', 'lahiri', 'lahiri']);
  });
});

describe('il modulo della nascita', () => {
  it("chiede l'ora, o che si dica ignota", () => {
    const input = { ...emptyBirthInput(), date: '1968-03-12', location: NAPOLI };
    expect(missingBirthFields(input)).toEqual(["l'ora di nascita"]);
    expect(isComplete({ ...input, timeUnknown: true })).toBe(true);
    expect(isComplete({ ...input, time: '14:30' })).toBe(true);
  });
});

describe('le coordinate', () => {
  it('gradi, primi e secondi, e niente di più', () => {
    expect(parseCoordinate('38 08 12', 'latitudine')).toBeCloseTo(38.13667, 4);
    expect(parseCoordinate('38 08 12 5', 'latitudine')).toBeNull();
  });

  it('il riporto dei secondi arriva ai gradi', () => {
    expect(formatCoordinateDMS(38.999999, 'latitudine')).toBe('39°00\'00"N');
    expect(formatCoordinateDMS(-13.249999, 'longitudine')).toBe('13°15\'00"O');
  });
});

describe("l'asse dei Nodi", () => {
  it('accorpa solo i Nodi: due punti con la stessa orbita restano due righe', () => {
    const riga = (natal: 'sole' | 'luna' | 'nodo-nord' | 'nodo-sud', aspect: 'quadrato' | 'trigono' | 'sestile') =>
      ({ transiting: 'saturno' as const, natal, aspect, orb: 0.5 });
    const altri = [riga('sole', 'quadrato'), riga('luna', 'quadrato'), riga('nodo-sud', 'quadrato')];
    expect(collapseNodalAxis(altri, byOrb)).toEqual(altri);
    expect(collapseNodalAxis([riga('sole', 'trigono'), riga('nodo-nord', 'trigono'), riga('nodo-sud', 'sestile')], byOrb)).toEqual([
      riga('sole', 'trigono'), riga('nodo-nord', 'trigono'),
    ]);
  });
});

/** L'errore HTTP che una funzione del server solleva. */
function sollevato(azione: () => unknown): { status?: number; body?: { code?: string } } {
  try {
    azione();
  } catch (cause) {
    return cause as { status: number; body: { code: string } };
  }
  return {};
}

describe('il server', () => {
  it('coda piena e richiesta annullata hanno il loro stato', () => {
    const stato = (codice: 'SERVER_OCCUPATO' | 'RICHIESTA_ANNULLATA') =>
      sollevato(() => toHttpError(new PoolError(codice, 'x')));
    expect(stato('SERVER_OCCUPATO')).toMatchObject({ status: 503, body: { code: 'SERVER_OCCUPATO' } });
    expect(stato('RICHIESTA_ANNULLATA')).toMatchObject({ status: 499, body: { code: 'RICHIESTA_ANNULLATA' } });
  });

  it.each(['0', '-1', '1.5', 'boh'])('un locationId %s è malformato, non assente', (locationId) => {
    expect(sollevato(() => resolvePlace(new URLSearchParams({ locationId })))).toMatchObject({
      status: 400, body: { code: 'LOCALITA_NON_VALIDA' },
    });
  });

  it('un giorno solo è un arco per l’elezione e non per i calendari', () => {
    const arco = (from: string, to: string, span: 'anno' | 'giorno') =>
      sollevato(() => resolvePassageRange(new URLSearchParams({ from, to }), 'UTC', new Date(), 'X', span)).body?.code;
    expect(arco('2026-01-01', '2026-01-01', 'giorno')).toBeUndefined();
    expect(arco('2026-01-02', '2026-01-01', 'giorno')).toBe('INTERVALLO_NON_VALIDO');
    expect(arco('2026-01-01', '2026-01-01', 'anno')).toBe('INTERVALLO_NON_VALIDO');
    expect(arco('2026-01-01', '2026-01-02', 'anno')).toBeUndefined();
  });

  it('il tetto è di tre anni, al giorno', () => {
    const arco = (to: string) =>
      sollevato(() => resolvePassageRange(new URLSearchParams({ from: '2026-01-01', to }), 'UTC')).body?.code;
    expect(arco('2028-12-31')).toBeUndefined();
    expect(arco('2029-12-31')).toBe('INTERVALLO_TROPPO_LUNGO');
  });
});
