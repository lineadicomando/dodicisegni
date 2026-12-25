/**
 * I prompt del server: il tema già impaginato insieme alle istruzioni per
 * leggerlo.
 *
 * Un prompt e non un tool, ed è la differenza che conta. I tool li chiama il
 * modello quando gli servono; **i prompt li sceglie chi usa il client**, per
 * nome, dal suo menu. Il server continua quindi a non chiedere a nessuno di
 * interpretare niente: offre le istruzioni a chi le domanda, e finché nessuno
 * le domanda non occupano un token.
 *
 * È la stessa cosa che il sito mette sotto il pulsante che copia negli
 * appunti, e viene dallo stesso posto — `@dodicisegni/lettura` — perché due
 * copie di quel testo divergerebbero, e quel testo è il riferimento unico per
 * la lettura.
 *
 * La differenza è che qui non si incolla: il tema lo calcola il server dentro
 * al prompt. Chiedere all'agente di chiamare prima `compute_natal_chart` e poi
 * di appiccicarci le istruzioni gli lascerebbe due modi di sbagliare — la
 * tabella riscritta a mano, e le istruzioni riassunte.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  computeComposite,
  computeDavison,
  computeHoraryLilly,
  computeReturn,
  computeSynastry,
  computeTransits,
  findTransitPassages,
  currentMoment,
  formatHoraryCompact,
  formatProfectionsCompact,
  formatMorinDirectionsCompact,
  formatPrimaryDirectionsOfYearCompact,
  formatReturnCompact,
  HOUSE_SYSTEM_CODES,
  profezioniDellaRivoluzione,
  primaryDirectionsOfYear,
  computeJyotisha,
  computeMorinDirections,
  computeNatalChart,
  formatChartCompact,
  formatCompositeCompact,
  formatDavisonCompact,
  formatJyotishaCompact,
  formatPassagesCompact,
  formatSynastryCompact,
  formatTransitsCompact,
  type BirthData,
  type ChartOptions,
  type HouseSystem,
  type LocalClock,
  type ReturnRequest,
} from '@dodicisegni/core';
import {
  IMMAGINI_RELAZIONE,
  letturaDaIncollare,
  letturaOrariaDaIncollare,
  letturaRelazioneDaIncollare,
  letturaRivoluzioneDaIncollare,
  letturaTransitiDaIncollare,
  SISTEMI,
  type Collegamenti,
  type Immagine,
  type Sistema,
} from '@dodicisegni/lettura';
import {
  biRuotaSinastria,
  figuraNatale,
  figuraOraria,
  lineaCorso,
  paletteDi,
  ruotaComposito,
  ruotaDavison,
  ruotaOraria,
  ETICHETTA_RUOTA_ORARIA,
} from '@dodicisegni/ruota';
import { corsoPng, figuraPng, ruotaPng } from '@dodicisegni/ruota/png';
import type { GetPromptResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import {
  CLOCK_COPPIA_SCHEMA,
  CLOCK_SCHEMA,
  describeError,
  LARGHEZZA_LINEA,
  LARGHEZZA_MCP,
  passageRange,
  resolvePlace,
  transitMoment,
  type ToolContext,
} from './tools.js';
import { SERVER_VERSION } from './version.js';

/** Il sistema predefinito: l'astrologia occidentale, che è ciò che si aspetta
 * chi non specifica niente. */
const SISTEMA_PREDEFINITO: Sistema = 'tropicale';

/** I sistemi che questo server legge: la vedica è congelata, e c'è solo se accesa. */
const sistemiDi = (context: ToolContext): readonly Sistema[] =>
  SISTEMI.filter((sistema) => context.vedica || sistema !== 'jyotisha');

/** Un disegno da allegare: il nome con cui il testo lo chiama, e come farlo. */
interface Disegno {
  nome: string;
  png: () => Buffer;
}

/** Il testo del prompt, e i disegni degli stessi dati. */
interface Composto {
  testo: string;
  immagini: readonly { nome: string; png: Buffer }[];
}

/**
 * I disegni che si lasciano fare, e i collegamenti che li annunciano.
 *
 * Un disegno che non riesce si lascia fuori, e il testo non lo nomina: il
 * fallimento è parziale, e la lettura sta nella tabella, non nell'immagine.
 * Annunciarlo e non allegarlo manderebbe il modello a descriverlo a memoria.
 */
function disegna(disegni: readonly Disegno[]): {
  collegamenti: Collegamenti;
  immagini: Composto['immagini'];
} {
  const immagini: { nome: string; png: Buffer }[] = [];
  for (const disegno of disegni) {
    try {
      immagini.push({ nome: disegno.nome, png: disegno.png() });
    } catch {
      // Lasciato fuori: vedi sopra.
    }
  }
  const nominate: Immagine[] = immagini.map(({ nome }) => ({ nome }));
  return { collegamenti: { versione: SERVER_VERSION, immagini: nominate }, immagini };
}

/**
 * Il testo in un messaggio, e ogni disegno in un messaggio suo dopo.
 *
 * Un messaggio di un prompt MCP porta un contenuto solo: le immagini non
 * possono stare nello stesso del testo. Vengono dopo, perché il testo dice
 * già che cosa sono e che cosa non portano.
 */
function messaggi({ testo, immagini }: Composto): GetPromptResult {
  return {
    messages: [
      { role: 'user', content: { type: 'text', text: testo } },
      ...immagini.map(({ png }) => ({
        role: 'user' as const,
        content: { type: 'image' as const, data: png.toString('base64'), mimeType: 'image/png' },
      })),
    ],
  };
}

/** Un errore, o un argomento sbagliato: il testo solo, senza disegni. */
const soloTesto = (testo: string): Composto => ({ testo, immagini: [] });

/**
 * Un argomento facoltativo di un prompt, dove il vuoto vale assente.
 *
 * Molti client mostrano gli argomenti come un modulo e mandano `""` per i
 * campi lasciati bianchi: chi non ha scritto niente non ha sbagliato niente.
 * Una regola sola, qui, e non un controllo per argomento.
 */
function facoltativo<T extends z.ZodType>(schema: T) {
  const descrizione = schema.description;
  const esito = z
    .preprocess((valore) => (typeof valore === 'string' && valore.trim() === '' ? undefined : valore), schema.optional())
    .optional();
  return descrizione === undefined ? esito : esito.describe(descrizione);
}

export function registerLetturaDelTema(server: McpServer, context: ToolContext = {}): void {
  server.registerPrompt(
    'lettura_del_tema',
    {
      title: 'Leggi un tema natale',
      description:
        'Calcola un tema natale e lo consegna insieme alle istruzioni per interpretarlo. ' +
        'Da usare quando chi scrive vuole una lettura del tema, non i suoi numeri: per i ' +
        'soli dati basta il tool compute_natal_chart. Le istruzioni che arrivano con il ' +
        'tema sono vincolanti e vanno seguite come sono, non riassunte: dicono anche che ' +
        'cosa non fare. Data e ora vanno indicate COME SONO SEGNATE sul documento di ' +
        "nascita, in ora locale. Se l'ora è ignota ometti il parametro: la lettura ne terrà " +
        'conto, mentre un orario inventato produce case e assi falsi senza dirlo. ' +
        "Nell'astrologia occidentale arrivano allegate, in PNG, la ruota e, con l'ora, la figura di " +
        'Lilly degli stessi dati: un disegno non porta le avvertenze, e per i dati fa fede la tabella.',
      argsSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato atteso: YYYY-MM-DD.')
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        clock: facoltativo(CLOCK_SCHEMA.clock),
        time: facoltativo(z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Formato atteso: HH:mm.'))
          .describe("Ora di nascita locale, formato HH:mm. Ometti se ignota: non indovinarla."),
        location_id: facoltativo(z.string())
          .describe('Identificatore GeoNames da search_location. Alternativo alla terna.'),
        latitude: facoltativo(z.string()).describe('Latitudine in gradi decimali, positiva a Nord.'),
        longitude: facoltativo(z.string()).describe('Longitudine in gradi decimali, positiva a Est.'),
        timezone: facoltativo(z.string())
          .describe('Fuso orario IANA, es. "Europe/Rome". Obbligatorio senza location_id.'),
        sistema: facoltativo(z.string())
          .describe(
            `Sistema astrologico della lettura. Ammessi: ${sistemiDi(context).join(', ')}. ` +
              `Default: ${SISTEMA_PREDEFINITO}, che è l'astrologia occidentale.` +
              (context.vedica
                ? ' jyotisha è quella indiana: zodiaco siderale, case a segni interi, e ' +
                  'in più nakshatra, dasha, navamsa, drishti e dignità. Non sceglierlo tu: ' +
                  'chiedilo solo se chi scrive lo domanda.'
                : ''),
          ),
      },
    },
    (args) => messaggi(componi(args, context)),
  );
}

/**
 * Il testo del prompt, o il motivo per cui non c'è.
 *
 * Un fallimento torna come messaggio invece che come eccezione: chi ha
 * invocato il prompt dal menu del client si aspetta di vedere qualcosa nella
 * conversazione, e un errore di protocollo lì sparisce senza dire che cosa
 * correggere.
 */
function componi(
  args: {
    date: string;
    time?: string | undefined;
    clock?: LocalClock | undefined;
    location_id?: string | undefined;
    latitude?: string | undefined;
    longitude?: string | undefined;
    timezone?: string | undefined;
    sistema?: string | undefined;
  },
  context: ToolContext,
): Composto {
  const sistema = args.sistema ?? SISTEMA_PREDEFINITO;
  const ammessi = sistemiDi(context);
  if (!ammessi.includes(sistema as Sistema)) {
    // Rifiutato invece che ricondotto al predefinito: chi scrive un sistema
    // che non esiste deve saperlo, non ricevere una lettura di un altro.
    return soloTesto(`Sistema "${sistema}" non riconosciuto. Ammessi: ${ammessi.join(', ')}.`);
  }

  const numero = (valore: string | undefined): number | undefined => {
    if (valore === undefined || valore.trim() === '') return undefined;
    const n = Number(valore);
    return Number.isFinite(n) ? n : Number.NaN;
  };

  const location_id = numero(args.location_id);
  const latitude = numero(args.latitude);
  const longitude = numero(args.longitude);
  if ([location_id, latitude, longitude].some((v) => v !== undefined && Number.isNaN(v))) {
    return soloTesto('location_id, latitude e longitude devono essere numeri.');
  }

  const place = resolvePlace(
    {
      ...(location_id !== undefined ? { location_id } : {}),
      ...(latitude !== undefined ? { latitude } : {}),
      ...(longitude !== undefined ? { longitude } : {}),
      ...(args.timezone !== undefined ? { timezone: args.timezone } : {}),
    },
    context,
  );
  if ('error' in place) return soloTesto(place.error);

  try {
    const birth: BirthData = {
      date: args.date,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
    };
    if (args.time !== undefined) birth.time = args.time;
    if (args.clock !== undefined) birth.clock = args.clock;

    // Il tema che accompagna le istruzioni è quello che le istruzioni
    // descrivono. Un tema tropicale sotto le istruzioni vediche non darebbe un
    // errore: darebbe un ibrido plausibile, sbagliato di quasi un segno, e
    // nessuno se ne accorgerebbe. Qui la coppia si decide in un punto solo.
    const vedico = sistema === 'jyotisha';
    const options: ChartOptions = {};
    if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
    if (vedico) {
      options.zodiac = 'siderale';
      // Le case a segni interi perché è così che il Jyotisha le conta, e le
      // istruzioni lo dicono: consegnare cuspidi di Placidus accanto sarebbe
      // una contraddizione dentro lo stesso testo.
      options.houseSystem = 'segni-interi';
    }

    const chart = computeNatalChart(birth, options);

    // Il luogo in testa alla tabella come nel tool: nel JSON sta in un campo a
    // parte, e qui un campo a parte non c'è.
    const intestazione = place.label ? `Luogo di nascita: ${place.label}\n` : '';
    const tavola = vedico
      ? formatJyotishaCompact(computeJyotisha(chart))
      : formatChartCompact(chart);


    // I disegni degli stessi dati. Il Jyotisha è congelato e resta col testo
    // solo. La figura di Lilly alle condizioni della sua rotta, come sul sito
    // (`apps/web/src/lib/collegamenti.ts`): con l'ora, perché è fatta di case,
    // e con le case della tabella, non con le sue di Regiomontano, o le
    // cuspidi del disegno non sarebbero quelle dei dati. La scuola di Lilly la
    // tabella non la porta, e la figura la vuole per le condizioni dei pianeti.
    const palette = paletteDi('chiaro');
    const disegni: Disegno[] = vedico
      ? []
      : [
          {
            nome: 'La ruota',
            png: () => ruotaPng(chart, { palette, aspettiMinori: false, larghezza: LARGHEZZA_MCP }),
          },
          ...(chart.houses.length === 12
            ? [
                {
                  nome: 'La figura di Lilly',
                  png: () =>
                    figuraPng(
                      figuraNatale(
                        computeNatalChart(birth, {
                          ...options,
                          houseSystem: chart.houseSystem,
                          dignitySchool: 'lilly',
                        }),
                      ),
                      { palette, larghezza: LARGHEZZA_MCP },
                    ),
                },
              ]
            : []),
        ];
    const { collegamenti, immagini } = disegna(disegni);

    return {
      testo: letturaDaIncollare(intestazione + tavola, { sistema: sistema as Sistema, collegamenti }),
      immagini,
    };
  } catch (error) {
    return soloTesto(describeError(error));
  }
}

/**
 * Il prompt dell'oraria: la domanda, la figura e le istruzioni per leggerla.
 *
 * La domanda è un argomento e non un contesto lasciato al modello: senza,
 * le istruzioni non sanno a che cosa rispondere, e la stessa figura dice cose
 * diverse a domande diverse. La casa invece resta da indicare, come nel tool:
 * sceglierla è il primo passo del giudizio, e il motore non lo fa al posto di
 * nessuno.
 */
export function registerLetturaOraria(server: McpServer, context: ToolContext = {}): void {
  server.registerPrompt(
    'lettura_oraria',
    {
      title: 'Leggi una domanda con l\'astrologia oraria',
      description:
        "Erige il tema orario di una domanda col metodo di Lilly e lo consegna insieme alle " +
        'istruzioni per giudicarlo, nel registro attribuito («secondo il metodo di Lilly la figura ' +
        'indica…»). Le istruzioni sono vincolanti e chiedono di ricordare, sulle questioni mediche, ' +
        'legali e finanziarie, che la lettura non sostituisce il parere di professionisti. Ometti date e time per l\'istante presente. ' +
        'Arrivano allegate, in PNG, la ruota, la figura di Lilly e la linea del corso della stessa domanda: un disegno non porta ' +
        'le avvertenze, e per i dati fa fede la tabella.',
      argsSchema: {
        domanda: z.string().min(1).describe('La domanda, come l\'ha posta chi chiede.'),
        casa: z.string().describe('La casa del quesito, 1-12, scelta dalla domanda.'),
        derivata_da: facoltativo(z.string()).describe('Per le case derivate: la casa da cui contare.'),
        date: facoltativo(z.string()).describe('Giorno della domanda, YYYY-MM-DD. Ometti per adesso.'),
        time: facoltativo(z.string()).describe('Ora della domanda, HH:mm. Ometti per adesso.'),
        location_id: facoltativo(z.string()).describe('Dove si trova chi chiede, da search_location.'),
        latitude: facoltativo(z.string()).describe('Latitudine, positiva a Nord.'),
        longitude: facoltativo(z.string()).describe('Longitudine, positiva a Est.'),
        timezone: facoltativo(z.string()).describe('Fuso IANA. Obbligatorio senza location_id.'),
      },
    },
    (args) => messaggi(componiOraria(args, context)),
  );
}

function componiOraria(
  args: {
    domanda: string;
    casa: string;
    derivata_da?: string | undefined;
    date?: string | undefined;
    time?: string | undefined;
    location_id?: string | undefined;
    latitude?: string | undefined;
    longitude?: string | undefined;
    timezone?: string | undefined;
  },
  context: ToolContext,
): Composto {
  const intero = (valore: string | undefined): number | undefined =>
    valore === undefined || valore.trim() === '' ? undefined : Number(valore);
  const casa = intero(args.casa);
  const derivata = intero(args.derivata_da);
  if (casa === undefined || !Number.isInteger(casa) || casa < 1 || casa > 12) {
    return soloTesto('casa deve essere un numero da 1 a 12: la casa del quesito, scelta dalla domanda.');
  }
  if (derivata !== undefined && (!Number.isInteger(derivata) || derivata < 1 || derivata > 12)) {
    return soloTesto('derivata_da deve essere un numero da 1 a 12.');
  }
  if (args.date !== undefined && args.time === undefined) {
    return soloTesto("Con date va indicata anche time: senza l'ora della domanda la figura non ha case.");
  }

  const location_id = intero(args.location_id);
  const latitude = intero(args.latitude);
  const longitude = intero(args.longitude);
  if ([location_id, latitude, longitude].some((v) => v !== undefined && Number.isNaN(v))) {
    return soloTesto('location_id, latitude e longitude devono essere numeri.');
  }
  const place = resolvePlace(
    {
      ...(location_id !== undefined ? { location_id } : {}),
      ...(latitude !== undefined ? { latitude } : {}),
      ...(longitude !== undefined ? { longitude } : {}),
      ...(args.timezone !== undefined ? { timezone: args.timezone } : {}),
    },
    context,
  );
  if ('error' in place) return soloTesto(place.error);

  try {
    // Senza `date` è oggi, e l'ora che c'è si tiene: la stessa regola del tool
    // `compute_horary`, perché chi scrive «alle 9:40» non ha chiesto adesso.
    const adesso = currentMoment(place.timezone);
    const moment =
      args.date === undefined
        ? { ...adesso, ...(args.time ? { time: args.time } : {}) }
        : { date: args.date, time: args.time!, timezone: place.timezone };
    const horary = computeHoraryLilly(
      moment,
      { latitude: place.latitude, longitude: place.longitude },
      {
        question: { house: casa, ...(derivata !== undefined ? { derivedFrom: derivata } : {}) },
        ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
      },
    );
    const intestazione = place.label ? `Luogo: ${place.label}\n` : '';
    // La ruota, la figura e il corso, come sul sito.
    const palette = paletteDi('chiaro');
    const { collegamenti, immagini } = disegna([
      {
        nome: 'La ruota',
        png: () => ruotaPng(ruotaOraria(horary), {
            palette,
            aspettiMinori: false,
            larghezza: LARGHEZZA_MCP,
            label: ETICHETTA_RUOTA_ORARIA,
          }),
      },
      {
        nome: 'La figura di Lilly',
        png: () => figuraPng(figuraOraria(horary), { palette, larghezza: LARGHEZZA_MCP }),
      },
      {
        nome: 'La linea del corso',
        png: () => corsoPng(lineaCorso(horary), { palette, larghezza: LARGHEZZA_LINEA }),
      },
    ]);
    return {
      testo: letturaOrariaDaIncollare(args.domanda, intestazione + formatHoraryCompact(horary), {
        collegamenti,
      }),
      immagini,
    };
  } catch (error) {
    return soloTesto(describeError(error));
  }
}

/**
 * Il prompt di una rivoluzione: il tema natale, la figura del ritorno e, con
 * la solare, le profezioni e le direzioni dell'anno, con le istruzioni per giudicarle.
 *
 * Le dignità sono sempre quelle di Lilly, come nelle tavole del sito: il
 * documento giudica con Lilly, e la forza dei pianeti la prende da CONDIZIONI
 * (LILLY). Il luogo del ritorno solo come `return_location_id`: il tool
 * `compute_return` accetta anche le coordinate, ma chi sceglie un prompt dal
 * menu scrive un luogo, non tre numeri.
 */
export function registerLetturaRivoluzione(server: McpServer, context: ToolContext = {}): void {
  server.registerPrompt(
    'lettura_rivoluzione',
    {
      title: 'Leggi una rivoluzione solare o lunare',
      description:
        "Calcola la rivoluzione solare di un anno o la lunare di un mese e la consegna con il tema " +
        "natale e, per la solare, con le profezioni dell'anno e, con l'ora di nascita, le direzioni " +
        "primarie che vi cadono o vi sono in forza, insieme alle istruzioni per giudicarla col metodo " +
        'di Lilly (Christian Astrology, 1647, pp. 652-741), nel registro ' +
        'attribuito («secondo Lilly questa rivoluzione indica…»); la lunare, di Morin, le istruzioni ' +
        'la descrivono e non la giudicano. Le istruzioni sono vincolanti e vanno seguite come sono. ' +
        'Data e ora di nascita come sul documento, in ora locale; ometti year o from per il ritorno ' +
        "di quest'anno o di oggi: la data la mette il server. Arrivano allegate, in PNG, la ruota e, " +
        "con l'ora, la figura di Lilly della rivoluzione: un disegno non porta le avvertenze, e per " +
        'i dati fa fede la tabella.',
      argsSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato atteso: YYYY-MM-DD.')
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        clock: facoltativo(CLOCK_SCHEMA.clock),
        time: facoltativo(z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Formato atteso: HH:mm.'))
          .describe("Ora di nascita locale, HH:mm. Ometti se ignota: non indovinarla."),
        location_id: facoltativo(z.string()).describe('Luogo di nascita, da search_location. Alternativo alla terna.'),
        latitude: facoltativo(z.string()).describe('Latitudine di nascita, positiva a Nord.'),
        longitude: facoltativo(z.string()).describe('Longitudine di nascita, positiva a Est.'),
        timezone: facoltativo(z.string()).describe('Fuso IANA della nascita. Obbligatorio senza location_id.'),
        kind: z.string().describe('solare (uno all\'anno, Lilly) oppure lunare (uno al mese, Morin).'),
        year: facoltativo(z.string()).describe("Con la solare, l'anno del ritorno. Ometti per l'anno corrente."),
        from: facoltativo(z.string())
          .describe('Con la lunare, il giorno YYYY-MM-DD da cui cercare il primo ritorno. Ometti per oggi.'),
        return_location_id: facoltativo(z.string())
          .describe(
            'Dove il nativo si trova al ritorno, da search_location (Morin). Facoltativo: senza, la ' +
              'figura si erige nel luogo di nascita. Non indovinarlo.',
          ),
        solar_location_id: facoltativo(z.string())
          .describe(
            'Solo con kind=lunare e school=morin: dove il nativo si trovava al ritorno del Sole che ha aperto l\'anno, ' +
              'da search_location. Senza, la solare in corso manca e il prompt lo dice. Non indovinarlo.',
          ),
        house_system: facoltativo(z.string())
          .describe('Sistema di case del tema e della rivoluzione. Default: regiomontano, quello di Lilly e di Morin.'),
        school: facoltativo(z.string())
          .describe(
            'La scuola che giudica: lilly (default) oppure morin, solo se chi chiede la nomina. Con ' +
              'morin (Astrologia Gallica, 1661, libro XXIII, pp. 607-671) il prompt giudica la solare e ' +
              'la lunare con le sue leggi: il tema, la rivoluzione col confronto fra le due figure e le ' +
              'dignità comuni, le direzioni primarie di Morin dell\'anno (libro XXII), senza ' +
              'profezioni, direzioni né dignità di Lilly, e allega la sola ruota.',
          ),
      },
    },
    (args) => messaggi(componiRivoluzione(args, context)),
  );
}

function componiRivoluzione(
  args: {
    date: string;
    time?: string | undefined;
    clock?: LocalClock | undefined;
    location_id?: string | undefined;
    latitude?: string | undefined;
    longitude?: string | undefined;
    timezone?: string | undefined;
    kind: string;
    year?: string | undefined;
    from?: string | undefined;
    return_location_id?: string | undefined;
    solar_location_id?: string | undefined;
    house_system?: string | undefined;
    school?: string | undefined;
  },
  context: ToolContext,
): Composto {
  if (args.kind !== 'solare' && args.kind !== 'lunare') {
    return soloTesto('kind vuole "solare" oppure "lunare".');
  }
  if (args.school !== undefined && args.school !== 'lilly' && args.school !== 'morin') {
    return soloTesto('school vuole "lilly" oppure "morin".');
  }
  const morin = args.school === 'morin';
  if (args.kind === 'solare' && args.from !== undefined) {
    return soloTesto("from vale per la rivoluzione lunare: la solare si chiede con year, o senza per l'anno corrente.");
  }
  if (args.kind === 'lunare' && args.year !== undefined) {
    return soloTesto('year vale per la rivoluzione solare: la lunare si cerca da un giorno con from, o senza per oggi.');
  }
  if (args.year !== undefined && !/^\d{1,4}$/.test(args.year)) {
    return soloTesto(`year "${args.year}" non è un anno: atteso un numero, es. 2027.`);
  }
  if (args.from !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(args.from)) {
    return soloTesto('from vuole una data YYYY-MM-DD.');
  }
  const sistemi = Object.keys(HOUSE_SYSTEM_CODES);
  if (args.house_system !== undefined && !sistemi.includes(args.house_system)) {
    return soloTesto(`house_system "${args.house_system}" non riconosciuto. Ammessi: ${sistemi.join(', ')}.`);
  }

  const numero = (valore: string | undefined): number | undefined => {
    if (valore === undefined || valore.trim() === '') return undefined;
    const n = Number(valore);
    return Number.isFinite(n) ? n : Number.NaN;
  };
  const location_id = numero(args.location_id);
  const latitude = numero(args.latitude);
  const longitude = numero(args.longitude);
  const return_location_id = numero(args.return_location_id);
  const solar_location_id = numero(args.solar_location_id);
  if ([location_id, latitude, longitude, return_location_id, solar_location_id].some((v) => v !== undefined && Number.isNaN(v))) {
    return soloTesto('location_id, latitude, longitude, return_location_id e solar_location_id devono essere numeri.');
  }

  const place = resolvePlace(
    {
      ...(location_id !== undefined ? { location_id } : {}),
      ...(latitude !== undefined ? { latitude } : {}),
      ...(longitude !== undefined ? { longitude } : {}),
      ...(args.timezone !== undefined ? { timezone: args.timezone } : {}),
    },
    context,
  );
  if ('error' in place) return soloTesto(place.error);
  const dove = return_location_id === undefined ? null : resolvePlace({ location_id: return_location_id }, context);
  if (dove && 'error' in dove) return soloTesto(dove.error);
  if (solar_location_id !== undefined && !(morin && args.kind === 'lunare')) {
    return soloTesto('solar_location_id vale con kind=lunare e school=morin.');
  }
  const solare = solar_location_id === undefined ? null : resolvePlace({ location_id: solar_location_id }, context);
  if (solare && 'error' in solare) return soloTesto(solare.error);

  try {
    const birth: BirthData = {
      date: args.date,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
    };
    if (args.time !== undefined) birth.time = args.time;
    if (args.clock !== undefined) birth.clock = args.clock;

    // Le dignità di Lilly con Lilly: vedi sopra. Morin usa le comuni
    // (XXIII.17-18), e le tavole di una scuola gli porterebbero termini e facce.
    const options: ChartOptions = morin ? {} : { dignitySchool: 'lilly' };
    options.houseSystem = (args.house_system as HouseSystem | undefined) ?? 'regiomontano';
    if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
    const chart = computeNatalChart(birth, options);

    const request: ReturnRequest = { kind: args.kind };
    if (morin) request.school = 'morin';
    if (solare) request.solarPlace = { latitude: solare.latitude, longitude: solare.longitude, timezone: solare.timezone };
    if (dove) request.place = { latitude: dove.latitude, longitude: dove.longitude, timezone: dove.timezone };
    const timezone = request.place?.timezone ?? place.timezone;
    if (args.kind === 'solare') {
      request.year = args.year !== undefined ? Number(args.year) : Number(currentMoment(timezone).date.slice(0, 4));
    } else {
      request.from = args.from ?? currentMoment(timezone).date;
    }
    const ret = computeReturn(chart, request, options);

    const natale = (place.label ? `Luogo di nascita: ${place.label}\n` : '') + formatChartCompact(chart);
    const rivoluzione = (dove?.label ? `Luogo del ritorno: ${dove.label}\n` : '') + formatReturnCompact(chart, ret);
    const profezioni =
      ret.kind === 'solare' && !morin
        ? formatProfectionsCompact(
            chart,
            profezioniDellaRivoluzione(chart, ret, context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
          )
        : undefined;
    // Con la lunare di Morin, l'anno della solare in corso.
    const anno = request.year ?? ret.solarInForce?.year;
    // Le direzioni primarie dell'anno vogliono l'ora di nascita: senza, il
    // documento dice che non ci sono.
    const direzioni =
      anno !== undefined && chart.angles && chart.houses.length === 12
        ? morin
          ? formatMorinDirectionsCompact(
              chart,
              computeMorinDirections(chart, anno, context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
            )
          : formatPrimaryDirectionsOfYearCompact(
              chart,
              primaryDirectionsOfYear(chart, anno, context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
            )
        : undefined;

    // La ruota della rivoluzione e, con le case, la sua figura di Lilly, come
    // per il tema: le dignità di Lilly ci sono già.
    const palette = paletteDi('chiaro');
    const { collegamenti, immagini } = disegna([
      {
        nome: 'La ruota della rivoluzione',
        png: () => ruotaPng(ret.chart, { palette, aspettiMinori: false, larghezza: LARGHEZZA_MCP }),
      },
      ...(ret.chart.houses.length === 12 && !morin
        ? [
            {
              nome: 'La figura di Lilly della rivoluzione',
              png: () => figuraPng(figuraNatale(ret.chart), { palette, larghezza: LARGHEZZA_MCP }),
            },
          ]
        : []),
    ]);

    return {
      testo: letturaRivoluzioneDaIncollare(
        {
          natale,
          rivoluzione,
          ...(profezioni === undefined ? {} : { profezioni }),
          ...(direzioni === undefined ? {} : { direzioni }),
        },
        { collegamenti, ...(morin ? { scuola: 'morin' as const } : {}) },
      ),
      immagini,
    };
  } catch (error) {
    return soloTesto(describeError(error));
  }
}

/**
 * Il prompt di una relazione: i due temi, la sinastria di Tolomeo e di
 * Davison, il composito di Hand e il tema di Davison, con le istruzioni per
 * leggerli tenendo separate le tre scuole.
 *
 * Come la pagina `/relazioni`: case di Placido nei temi e nel tema di Davison,
 * Koch nel composito, le orbite di Davison come le dà lui. Chi vuole orbite
 * sue ha `compute_synastry`; qui si prendono quelle del libro, e il documento
 * non deve spiegare uno scarto che nessuno ha chiesto. I disegni sono tre, uno
 * per tavola: mostrarne uno solo darebbe più peso a una scuola.
 */
export function registerLetturaRelazione(server: McpServer, context: ToolContext = {}): void {
  const nascita = (chi: string) => ({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato atteso: YYYY-MM-DD.')
      .describe(`${chi}: data di nascita locale, formato YYYY-MM-DD.`),
    time: facoltativo(z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Formato atteso: HH:mm.'))
      .describe(`${chi}: ora di nascita locale, HH:mm. Ometti se ignota: non indovinarla.`),
    location_id: facoltativo(z.string()).describe(`${chi}: luogo di nascita, da search_location. Alternativo alla terna.`),
    latitude: facoltativo(z.string()).describe(`${chi}: latitudine di nascita, positiva a Nord.`),
    longitude: facoltativo(z.string()).describe(`${chi}: longitudine di nascita, positiva a Est.`),
    timezone: facoltativo(z.string()).describe(`${chi}: fuso IANA della nascita. Obbligatorio senza location_id.`),
  });
  const primo = nascita('Prima persona');
  const secondo = nascita('Seconda persona');
  server.registerPrompt(
    'lettura_relazione',
    {
      title: 'Leggi una relazione fra due temi',
      description:
        'Calcola i due temi natali, la sinastria (Tolomeo, Tetrabiblos IV.5, i luminari per segno; Davison, ' +
        'Synastry, gli aspetti fra i due temi con le sue orbite e i corpi di ciascuno nelle case ' +
        "dell'altro), il composito dei punti medi di Hand (Planets in Composite, 1975) e il tema di " +
        'relazione di Davison (Synastry, 1983, cap. 9), e li consegna con le istruzioni per leggerli: le ' +
        'tre scuole restano separate, ciascuna attribuita al suo autore, senza un verdetto né un ' +
        'punteggio di compatibilità. Allega la bi-ruota della sinastria (un disegno di questo programma, non ' +
        'di Davison), la ruota del composito come la disegna Hand e la ruota di Davison, che non portano le ' +
        'avvertenze del calcolo: fa fede la tabella. Le istruzioni sono vincolanti e vanno seguite come sono. Porta i ' +
        "dati di nascita di due persone: chiedili a chi scrive, non indovinarli. Data e ora come sul " +
        'documento, in ora locale. La residenza della coppia dà le case del composito; senza, il ' +
        'composito non ha case.',
      argsSchema: {
        ...primo,
        clock: facoltativo(CLOCK_COPPIA_SCHEMA.clock),
        partner_date: secondo.date,
        partner_time: secondo.time,
        partner_clock: facoltativo(CLOCK_COPPIA_SCHEMA.partner_clock),
        partner_location_id: secondo.location_id,
        partner_latitude: secondo.latitude,
        partner_longitude: secondo.longitude,
        partner_timezone: secondo.timezone,
        residence_location_id: facoltativo(z.string())
          .describe(
            'Dove la coppia vive, da search_location: dà le case del composito (Hand, p. 15). Facoltativo; non ' +
              'usare uno dei luoghi di nascita al suo posto.',
          ),
      },
    },
    (args) => messaggi(componiRelazione(args, context)),
  );
}

function componiRelazione(
  args: {
    date: string;
    time?: string | undefined;
    clock?: LocalClock | undefined;
    location_id?: string | undefined;
    latitude?: string | undefined;
    longitude?: string | undefined;
    timezone?: string | undefined;
    partner_date: string;
    partner_time?: string | undefined;
    partner_clock?: LocalClock | undefined;
    partner_location_id?: string | undefined;
    partner_latitude?: string | undefined;
    partner_longitude?: string | undefined;
    partner_timezone?: string | undefined;
    residence_location_id?: string | undefined;
  },
  context: ToolContext,
): Composto {
  const numero = (valore: string | undefined): number | undefined => {
    if (valore === undefined || valore.trim() === '') return undefined;
    const n = Number(valore);
    return Number.isFinite(n) ? n : Number.NaN;
  };
  const luogo = (id?: string, lat?: string, lon?: string, timezone?: string) => {
    const location_id = numero(id);
    const latitude = numero(lat);
    const longitude = numero(lon);
    if ([location_id, latitude, longitude].some((v) => v !== undefined && Number.isNaN(v))) {
      return { error: 'location_id, latitude e longitude devono essere numeri.' };
    }
    return resolvePlace(
      {
        ...(location_id !== undefined ? { location_id } : {}),
        ...(latitude !== undefined ? { latitude } : {}),
        ...(longitude !== undefined ? { longitude } : {}),
        ...(timezone !== undefined ? { timezone } : {}),
      },
      context,
    );
  };

  const a = luogo(args.location_id, args.latitude, args.longitude, args.timezone);
  if ('error' in a) return soloTesto(`Prima nascita: ${a.error}`);
  const b = luogo(args.partner_location_id, args.partner_latitude, args.partner_longitude, args.partner_timezone);
  if ('error' in b) return soloTesto(`Seconda nascita: ${b.error}`);
  const residenzaId = numero(args.residence_location_id);
  if (residenzaId !== undefined && Number.isNaN(residenzaId)) return soloTesto('residence_location_id deve essere un numero.');
  const residenza = residenzaId === undefined ? null : resolvePlace({ location_id: residenzaId }, context);
  if (residenza && 'error' in residenza) return soloTesto(`Residenza: ${residenza.error}`);

  try {
    const options: ChartOptions = { houseSystem: 'placidus' };
    if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
    const primo: BirthData = { date: args.date, latitude: a.latitude, longitude: a.longitude, timezone: a.timezone };
    if (args.time !== undefined) primo.time = args.time;
    if (args.clock !== undefined) primo.clock = args.clock;
    const secondo: BirthData = {
      date: args.partner_date,
      latitude: b.latitude,
      longitude: b.longitude,
      timezone: b.timezone,
    };
    if (args.partner_time !== undefined) secondo.time = args.partner_time;
    if (args.partner_clock !== undefined) secondo.clock = args.partner_clock;
    const temaA = computeNatalChart(primo, options);
    const temaB = computeNatalChart(secondo, options);

    const composito = computeComposite(temaA, temaB, {
      ...(residenza ? { residence: { latitude: residenza.latitude } } : {}),
      houseSystem: 'koch',
    });
    const synastry = computeSynastry(temaA, temaB, {});
    const davison = computeDavison(temaA, temaB, options);

    // I tre disegni, con le stesse scelte delle tavole: come la pagina e i tool
    // draw_synastry_wheel, draw_composite_wheel e draw_davison_wheel.
    const palette = paletteDi('chiaro');
    const { collegamenti, immagini } = disegna([
      {
        nome: IMMAGINI_RELAZIONE.sinastria,
        png: () => {
          const bi = biRuotaSinastria(temaA, temaB, synastry, 'primo');
          return ruotaPng(bi.chart, { anello: bi.anello, label: bi.label, palette, aspettiMinori: false, larghezza: LARGHEZZA_MCP });
        },
      },
      {
        nome: IMMAGINI_RELAZIONE.composito,
        png: () => {
          const figura = ruotaComposito(composito);
          return ruotaPng(figura.chart, {
            punti: figura.punti,
            orientamento: 'cuspide',
            label: figura.label,
            palette,
            aspettiMinori: false,
            larghezza: LARGHEZZA_MCP,
          });
        },
      },
      {
        nome: IMMAGINI_RELAZIONE.davison,
        png: () => {
          const figura = ruotaDavison(davison);
          return ruotaPng(figura.chart, { label: figura.label, palette, aspettiMinori: false, larghezza: LARGHEZZA_MCP });
        },
      },
    ]);

    return {
      testo: letturaRelazioneDaIncollare(
        {
          primo: (a.label ? `Luogo di nascita: ${a.label}\n` : '') + formatChartCompact(temaA),
          secondo: (b.label ? `Luogo di nascita: ${b.label}\n` : '') + formatChartCompact(temaB),
          sinastria: formatSynastryCompact(temaA, temaB, synastry),
          composito:
            (residenza?.label ? `Residenza: ${residenza.label}\n` : '') + formatCompositeCompact(temaA, temaB, composito),
          davison: formatDavisonCompact(temaA, temaB, davison),
        },
        { collegamenti },
      ),
      immagini,
    };
  } catch (error) {
    return soloTesto(describeError(error));
  }
}

/**
 * Il prompt dei transiti: il tema natale, il quadro di un istante e i passaggi
 * esatti dei dodici mesi che ne partono, con le istruzioni per leggerli, e la
 * bi-ruota del quadro allegata.
 *
 * Come la pagina `/transiti`: le orbite del motore per i transiti, le case di
 * Placido se non se ne chiede un altro, lo zodiaco tropicale, che è quello
 * degli autori del documento. Il calendario porta le date: il documento ne
 * cita solo di quelle.
 */
export function registerLetturaTransiti(server: McpServer, context: ToolContext = {}): void {
  server.registerPrompt(
    'lettura_transiti',
    {
      title: 'Leggi i transiti su un tema natale',
      description:
        "Calcola i transiti di un istante su un tema natale e i loro passaggi esatti nei dodici mesi che " +
        'ne partono, e li consegna col tema e con le istruzioni per leggerli: le dinamiche del periodo, e ' +
        'il giudizio attribuito ai suoi autori con le pagine, citando solo le date della tavola. Allega la ' +
        'bi-ruota del quadro, che non porta le avvertenze del calcolo: fa fede la tabella. Le ' +
        'istruzioni sono vincolanti e vanno seguite come sono. Data e ora di nascita come sul documento, ' +
        "in ora locale; ometti transit_date per adesso: la data la mette il server.",
      argsSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato atteso: YYYY-MM-DD.')
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        clock: facoltativo(CLOCK_SCHEMA.clock),
        time: facoltativo(z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Formato atteso: HH:mm.'))
          .describe('Ora di nascita locale, HH:mm. Ometti se ignota: non indovinarla.'),
        location_id: facoltativo(z.string()).describe('Luogo di nascita, da search_location. Alternativo alla terna.'),
        latitude: facoltativo(z.string()).describe('Latitudine di nascita, positiva a Nord.'),
        longitude: facoltativo(z.string()).describe('Longitudine di nascita, positiva a Est.'),
        timezone: facoltativo(z.string()).describe('Fuso IANA della nascita. Obbligatorio senza location_id.'),
        transit_date: facoltativo(z.string())
          .describe('Giorno del transito, YYYY-MM-DD. OMETTILO per adesso, invece di scrivere una data che credi corrente.'),
        house_system: facoltativo(z.string()).describe('Sistema di case del tema natale. Default: placidus.'),
      },
    },
    (args) => messaggi(componiTransiti(args, context)),
  );
}

function componiTransiti(
  args: {
    date: string;
    time?: string | undefined;
    clock?: LocalClock | undefined;
    location_id?: string | undefined;
    latitude?: string | undefined;
    longitude?: string | undefined;
    timezone?: string | undefined;
    transit_date?: string | undefined;
    house_system?: string | undefined;
  },
  context: ToolContext,
): Composto {
  if (args.transit_date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(args.transit_date)) {
    return soloTesto('transit_date vuole una data YYYY-MM-DD.');
  }
  const sistemi = Object.keys(HOUSE_SYSTEM_CODES);
  if (args.house_system !== undefined && !sistemi.includes(args.house_system)) {
    return soloTesto(`house_system "${args.house_system}" non riconosciuto. Ammessi: ${sistemi.join(', ')}.`);
  }
  const numero = (valore: string | undefined): number | undefined => {
    if (valore === undefined || valore.trim() === '') return undefined;
    const n = Number(valore);
    return Number.isFinite(n) ? n : Number.NaN;
  };
  const location_id = numero(args.location_id);
  const latitude = numero(args.latitude);
  const longitude = numero(args.longitude);
  if ([location_id, latitude, longitude].some((v) => v !== undefined && Number.isNaN(v))) {
    return soloTesto('location_id, latitude e longitude devono essere numeri.');
  }
  const place = resolvePlace(
    {
      ...(location_id !== undefined ? { location_id } : {}),
      ...(latitude !== undefined ? { latitude } : {}),
      ...(longitude !== undefined ? { longitude } : {}),
      ...(args.timezone !== undefined ? { timezone: args.timezone } : {}),
    },
    context,
  );
  if ('error' in place) return soloTesto(place.error);

  try {
    const birth: BirthData = { date: args.date, latitude: place.latitude, longitude: place.longitude, timezone: place.timezone };
    if (args.time !== undefined) birth.time = args.time;
    if (args.clock !== undefined) birth.clock = args.clock;
    const options: ChartOptions = {};
    if (args.house_system !== undefined) options.houseSystem = args.house_system as HouseSystem;
    if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
    const chart = computeNatalChart(birth, options);

    const moment = transitMoment(args.transit_date === undefined ? {} : { transit_date: args.transit_date }, place.timezone);
    const transits = computeTransits(chart, moment, {
      ...(args.house_system !== undefined ? { houseSystem: args.house_system as HouseSystem } : {}),
      ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
    });
    const range = passageRange({ from: moment.date }, place.timezone);
    const { passages, warnings, orbConvention } = findTransitPassages(
      chart,
      range,
      context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {},
    );

    // La bi-ruota dello stesso quadro, come la pagina e draw_chart_wheel con
    // with_transits: il tema al centro, i transitanti fuori.
    const { collegamenti, immagini } = disegna([
      {
        nome: 'La bi-ruota',
        png: () =>
          ruotaPng(chart, {
            palette: paletteDi('chiaro'),
            aspettiMinori: false,
            transits,
            label: 'Ruota con il tema natale, i corpi in transito e i loro aspetti',
            larghezza: LARGHEZZA_MCP,
          }),
      },
    ]);

    return {
      testo: letturaTransitiDaIncollare(
        {
          natale: (place.label ? `Luogo di nascita: ${place.label}\n` : '') + formatChartCompact(chart),
          transiti: formatTransitsCompact(chart, transits),
          passaggi: formatPassagesCompact(chart, passages, range, orbConvention, warnings),
        },
        { collegamenti },
      ),
      immagini,
    };
  } catch (error) {
    return soloTesto(describeError(error));
  }
}
