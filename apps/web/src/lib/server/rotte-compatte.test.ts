import {
  computeNatalChart,
  computeReturn,
  computeProfections,
  computePrimaryDirections,
  computePlacidusSecondary,
  computeComposite,
  computeDavison,
  computeSynastry,
  computePlacidusProgression,
  computeSky,
  computeTransits,
  findActiveTransits,
  findElectionHours,
  findElectionMoments,
  findSignIngresses,
  findSkyPassages,
  findStations,
  findTransitPassages,
  formatActiveTransitsCompact,
  formatElectionCompact,
  formatElectionMomentsCompact,
  formatPassagesCompact,
  formatReturnCompact,
  formatProfectionsCompact,
  formatPrimaryDirectionsCompact,
  formatPlacidusSecondaryCompact,
  formatCompositeCompact,
  formatDavisonCompact,
  formatSynastryCompact,
  formatPlacidusProgressionCompact,
  formatSkyCompact,
  formatSkyEventsCompact,
  formatSkyPassagesCompact,
  formatTransitsCompact,
} from '@dodicisegni/core';
import type { RequestEvent } from '@sveltejs/kit';
import { afterAll, describe, expect, it } from 'vitest';
import { GET as chart } from '../../routes/api/chart/+server';
import { GET as election } from '../../routes/api/election/+server';
import { GET as moments } from '../../routes/api/election/moments/+server';
import { GET as horary } from '../../routes/api/horary/+server';
import { GET as jyotish } from '../../routes/api/jyotish/+server';
import { GET as returns } from '../../routes/api/returns/+server';
import { GET as profections } from '../../routes/api/profections/+server';
import { GET as directions } from '../../routes/api/directions/+server';
import { GET as placidus } from '../../routes/api/placidus/+server';
import { GET as composite } from '../../routes/api/composite/+server';
import { GET as davison } from '../../routes/api/davison/+server';
import { GET as synastry } from '../../routes/api/synastry/+server';
import { GET as sky } from '../../routes/api/sky/+server';
import { GET as calendar } from '../../routes/api/sky/calendar/+server';
import { GET as course } from '../../routes/api/sky/course/+server';
import { GET as transits } from '../../routes/api/transits/+server';
import { GET as active } from '../../routes/api/transits/active/+server';
import { GET as passages } from '../../routes/api/transits/passages/+server';
import { chiudiPool } from './pool';

afterAll(() => chiudiPool());

type Rotta = (event: never) => Response | Promise<Response>;

/** Chiama una rotta come farebbe SvelteKit, con il poco dell'evento che le rotte leggono. */
async function chiama(rotta: Rotta, query: string): Promise<Response> {
  const event = {
    url: new URL(`http://localhost/api?${query}`),
    request: new Request('http://localhost/api'),
    setHeaders: () => {},
  } as unknown as RequestEvent;
  return rotta(event as never);
}

/** Coordinate e fuso, senza `locationId`: nessun nome di luogo, quindi nessuna riga in testa. */
const NASCITA = { date: '1985-09-20', time: '08:40', timezone: 'Europe/Rome', latitude: 45.0703, longitude: 7.6869 };
const NATO = 'date=1985-09-20&time=08:40&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';
const ARCO = { from: '2026-07-01', to: '2026-08-01', timezone: 'Europe/Rome' };
const QUANDO = 'from=2026-07-01&to=2026-08-01';
const LUOGO = { latitude: 45.0703, longitude: 7.6869 };
const MOMENTI =
  'date=1968-03-12&time=14:30&latitude=40.8518&longitude=14.2681&timezone=Europe/Rome' +
  '&electionLatitude=45.0703&electionLongitude=7.6869&electionTimezone=Europe/Rome' +
  '&matter=studio&from=2027-01-05&to=2027-01-05&fromTime=08:00&toTime=12:00';

/**
 * Il testo di ogni rotta è quello che il motore rende per gli stessi input,
 * con le stesse funzioni che usa il server MCP: la rotta non impagina niente
 * di suo.
 */
describe('format=compact sulle rotte di calcolo', () => {
  const tema = computeNatalChart(NASCITA, {});

  const attese: [nome: string, rotta: Rotta, query: string, atteso: () => string][] = [
    [
      '/api/transits',
      transits,
      `${NATO}&transitDate=2026-07-15&transitTime=12:00`,
      () =>
        formatTransitsCompact(
          tema,
          computeTransits(tema, { date: '2026-07-15', time: '12:00', timezone: 'Europe/Rome' }, { minorAspects: false }),
        ),
    ],
    [
      '/api/transits/active',
      active,
      `${NATO}&${QUANDO}`,
      () => {
        const { transits: attivi, warnings, orbConvention } = findActiveTransits(tema, ARCO, { minorAspects: false });
        return formatActiveTransitsCompact(tema, attivi, ARCO, orbConvention, warnings);
      },
    ],
    [
      '/api/transits/passages',
      passages,
      `${NATO}&${QUANDO}`,
      () => {
        const { passages: trovati, warnings, orbConvention } = findTransitPassages(tema, ARCO, { minorAspects: false });
        return formatPassagesCompact(tema, trovati, ARCO, orbConvention, warnings);
      },
    ],
    [
      '/api/returns',
      returns,
      `${NATO}&kind=solare&year=2026&houseSystem=placidus`,
      () => formatReturnCompact(tema, computeReturn(tema, { kind: 'solare', year: 2026 }, { minorAspects: false })),
    ],
    [
      '/api/returns, lunare',
      returns,
      `${NATO}&kind=lunare&from=2026-07-01&houseSystem=placidus`,
      () => formatReturnCompact(tema, computeReturn(tema, { kind: 'lunare', from: '2026-07-01' }, { minorAspects: false })),
    ],
    [
      '/api/profections',
      profections,
      `${NATO}&profectionDate=2026-07-15&profectionTime=12:00`,
      () =>
        formatProfectionsCompact(
          tema,
          computeProfections(tema, { date: '2026-07-15', time: '12:00', timezone: 'Europe/Rome' }),
        ),
    ],
    [
      '/api/directions',
      directions,
      `${NATO}&maxArc=40`,
      () => formatPrimaryDirectionsCompact(tema, computePrimaryDirections(tema, { maxArc: 40 })),
    ],
    [
      '/api/placidus, secondarie',
      placidus,
      `${NATO}&kind=secondary&atDate=2026-07-15&atTime=12:00`,
      () =>
        formatPlacidusSecondaryCompact(
          tema,
          computePlacidusSecondary(tema, { date: '2026-07-15', time: '12:00', timezone: 'Europe/Rome' }, { minorAspects: false }),
        ),
    ],
    [
      '/api/placidus, progressioni',
      placidus,
      `${NATO}&kind=progression&atDate=2026-07-15&atTime=12:00`,
      () =>
        formatPlacidusProgressionCompact(
          tema,
          computePlacidusProgression(tema, { date: '2026-07-15', time: '12:00', timezone: 'Europe/Rome' }),
        ),
    ],
    [
      '/api/synastry',
      synastry,
      `${NATO}&partnerDate=1987-02-11&partnerTime=21:05&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome`,
      () => {
        const secondo = computeNatalChart({ date: '1987-02-11', time: '21:05', latitude: 41.9, longitude: 12.5, timezone: 'Europe/Rome' }, {});
        return formatSynastryCompact(tema, secondo, computeSynastry(tema, secondo, { orbs: {}, minorAspects: false }));
      },
    ],
    [
      '/api/composite',
      composite,
      `${NATO}&partnerDate=1987-02-11&partnerTime=21:05&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome&residenceLatitude=44`,
      () => {
        const secondo = computeNatalChart({ date: '1987-02-11', time: '21:05', latitude: 41.9, longitude: 12.5, timezone: 'Europe/Rome' }, {});
        return formatCompositeCompact(tema, secondo, computeComposite(tema, secondo, { residence: { latitude: 44 }, houseSystem: 'koch', minorAspects: false }));
      },
    ],
    [
      '/api/davison',
      davison,
      `${NATO}&partnerDate=1987-02-11&partnerTime=21:05&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome`,
      () => {
        const secondo = computeNatalChart({ date: '1987-02-11', time: '21:05', latitude: 41.9, longitude: 12.5, timezone: 'Europe/Rome' }, {});
        return formatDavisonCompact(tema, secondo, computeDavison(tema, secondo, {}));
      },
    ],
    [
      '/api/sky',
      sky,
      'date=2026-07-15&time=12:00&timezone=Europe/Rome',
      () => formatSkyCompact(computeSky({ date: '2026-07-15', time: '12:00', timezone: 'Europe/Rome' }, { minorAspects: false })),
    ],
    [
      '/api/sky/calendar',
      calendar,
      `${QUANDO}&timezone=Europe/Rome`,
      () => {
        const incontri = findSkyPassages(ARCO, { minorAspects: false });
        return [
          formatSkyPassagesCompact(incontri.passages, ARCO, incontri.orbConvention, incontri.warnings),
          formatSkyEventsCompact(findSignIngresses(ARCO, {}).ingresses, findStations(ARCO, {}).stations, ARCO, []),
        ].join('\n\n');
      },
    ],
    [
      '/api/sky/calendar, siderale',
      calendar,
      `${QUANDO}&timezone=Europe/Rome&zodiac=siderale`,
      () => {
        const incontri = findSkyPassages(ARCO, { minorAspects: false });
        const zodiaco = { zodiac: 'siderale' as const };
        return [
          formatSkyPassagesCompact(incontri.passages, ARCO, incontri.orbConvention, incontri.warnings),
          formatSkyEventsCompact(findSignIngresses(ARCO, zodiaco).ingresses, findStations(ARCO, zodiaco).stations, ARCO, [], zodiaco),
        ].join('\n\n');
      },
    ],
    [
      '/api/election',
      election,
      'from=2029-08-24&to=2029-08-25&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869',
      () => formatElectionCompact(findElectionHours({ from: '2029-08-24', to: '2029-08-25', timezone: 'Europe/Rome' }, LUOGO, {})),
    ],
    [
      '/api/election/moments',
      moments,
      MOMENTI,
      () =>
        formatElectionMomentsCompact(
          findElectionMoments(
            { date: '1968-03-12', time: '14:30', latitude: 40.8518, longitude: 14.2681, timezone: 'Europe/Rome' },
            { from: '2027-01-05', to: '2027-01-05', timezone: 'Europe/Rome' },
            LUOGO,
            { matter: 'studio', fromTime: '08:00', toTime: '12:00' },
          ),
        ),
    ],
  ];

  it.each(attese)('%s rende il testo del motore, in text/plain', async (_nome, rotta, query, atteso) => {
    const risposta = await chiama(rotta, `${query}&format=compact`);

    expect(risposta.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    const testo = await risposta.text();
    expect(testo).toBe(atteso());
    expect(testo.length).toBeGreaterThan(100);
  });

  it.each(attese)('%s senza format resta JSON', async (_nome, rotta, query) => {
    const risposta = await chiama(rotta, query);

    expect(risposta.headers.get('content-type')).toContain('application/json');
  });
});

describe('un formato sconosciuto', () => {
  const tutte: [string, Rotta, string][] = [
    ['/api/chart', chart, NATO],
    ['/api/jyotish', jyotish, NATO],
    ['/api/horary', horary, 'house=10&date=2026-07-15&time=12:00&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869'],
    ['/api/sky/course', course, 'date=2026-07-15&time=12:00'],
    ['/api/transits', transits, NATO],
    ['/api/returns', returns, `${NATO}&kind=solare`],
    ['/api/profections', profections, NATO],
    ['/api/directions', directions, NATO],
    ['/api/placidus', placidus, `${NATO}&kind=secondary`],
    ['/api/synastry', synastry, `${NATO}&partnerDate=1987-02-11&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome`],
    ['/api/composite', composite, `${NATO}&partnerDate=1987-02-11&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome`],
    ['/api/davison', davison, `${NATO}&partnerDate=1987-02-11&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome`],
    ['/api/transits/active', active, `${NATO}&${QUANDO}`],
    ['/api/transits/passages', passages, `${NATO}&${QUANDO}`],
    ['/api/sky', sky, 'date=2026-07-15&time=12:00'],
    ['/api/sky/calendar', calendar, QUANDO],
    ['/api/election/moments', moments, MOMENTI],
    ['/api/election', election, 'from=2029-08-24&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869'],
  ];

  it.each(tutte)('%s lo rifiuta con FORMATO_NON_VALIDO', async (_nome, rotta, query) => {
    // Le rotte sincrone sollevano, quelle del pool rifiutano la promessa.
    const esito = await Promise.resolve()
      .then(() => chiama(rotta, `${query}&format=xml`))
      .catch((sollevato: unknown) => sollevato);

    expect(esito).toMatchObject({ status: 400, body: { code: 'FORMATO_NON_VALIDO' } });
  });
});

describe("l'arco dell'elezione", () => {
  const LUOGO_Q = 'timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';

  it('si conta a estremi compresi, come nel motore', async () => {
    // Dal 10 gennaio al 10 febbraio sono trentadue giorni: prima passava il
    // controllo della rotta e lo fermava il motore, con un altro codice.
    const troppi = await Promise.resolve()
      .then(() => chiama(election, `${LUOGO_Q}&from=2026-01-10&to=2026-02-10`))
      .catch((sollevato: unknown) => sollevato);
    expect(troppi).toMatchObject({ status: 400, body: { code: 'INTERVALLO_TROPPO_LUNGO' } });

    const giusti = await chiama(election, `${LUOGO_Q}&from=2026-01-10&to=2026-02-09&rulers=giove`);
    expect(giusti.status).toBe(200);
  });
});

describe('i momenti di Ramesey', () => {
  const rifiuto = (query: string) =>
    Promise.resolve()
      .then(() => chiama(moments, query))
      .catch((sollevato: unknown) => sollevato);

  it('vogliono il luogo, la faccenda e l’ora di nascita, e dicono quale manca', async () => {
    expect(await rifiuto(MOMENTI.replace(/&election\w+=[^&]+/g, ''))).toMatchObject({ status: 400, body: { code: 'LUOGO_MANCANTE' } });
    expect(await rifiuto(MOMENTI.replace('&matter=studio', ''))).toMatchObject({ status: 400, body: { code: 'FACCENDA_NON_VALIDA' } });
    expect(await rifiuto(MOMENTI.replace('studio', 'gioco'))).toMatchObject({ status: 400, body: { code: 'FACCENDA_NON_VALIDA' } });
    expect(await rifiuto(MOMENTI.replace('&time=14:30', ''))).toMatchObject({ status: 400, body: { code: 'ORA_NON_VALIDA' } });
    expect(await rifiuto(MOMENTI.replace('to=2027-01-05', 'to=2027-05-05'))).toMatchObject({ body: { code: 'INTERVALLO_TROPPO_LUNGO' } });
    expect(await rifiuto(`${MOMENTI}&minMinutes=dieci`)).toMatchObject({ status: 400, body: { code: 'INTERVALLO_NON_VALIDO' } });
  });

  it('danno il risultato del motore', async () => {
    const risposta = await chiama(moments, MOMENTI);
    const { election: esito } = (await risposta.json()) as { election: { matter: { id: string }; moments: unknown[] } };
    expect(esito.matter.id).toBe('studio');
    expect(esito.moments.length).toBeGreaterThan(0);
  });
});

describe('il tetto alle righe del testo compatto', () => {
  // Un anno di Luna, coi corpi predefiniti, sono circa duemila passaggi.
  const LUNA = `${NATO}&from=2026-01-01&to=2026-12-31&moon=true`;
  const TUTTI = 'from=2026-01-01&to=2026-12-31&bodies=sole,luna,mercurio,venere,marte,giove,saturno,urano,nettuno,plutone';

  const lunghe: [string, Rotta, string][] = [
    ['/api/transits/passages', passages, LUNA],
    ['/api/transits/active', active, LUNA],
    ['/api/sky/calendar', calendar, TUTTI],
  ];

  it.each(lunghe)('%s rifiuta il testo e serve il JSON', async (_nome, rotta, query) => {
    const testo = await Promise.resolve()
      .then(() => chiama(rotta, `${query}&format=compact`))
      .catch((sollevato: unknown) => sollevato);
    expect(testo).toMatchObject({ status: 400, body: { code: 'RISPOSTA_TROPPO_LUNGA' } });
    expect((testo as { body: { message: string } }).body.message).toContain('il JSON non ha tetto');

    // Il JSON lo legge un programma: per lui un megabyte è solo un megabyte.
    const json = await chiama(rotta, query);
    expect(json.status).toBe(200);
  });
});

