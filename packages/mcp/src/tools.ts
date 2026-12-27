import {
  AYANAMSAS as AYANAMSA_DEFINITIONS,
  ChartError,
  DIGNITY_SCHOOL_NAMES,
  HOUSE_SYSTEM_CODES,
  NATAL_ORB_CONVENTIONS,
  TRANSIT_ORB_CONVENTIONS,
  DEFAULT_NATAL_ORB_CONVENTION,
  DEFAULT_TRANSIT_ORB_CONVENTION,
  assertReadable,
  ELECTION_MATTERS,
  LILLY_PLANETS,
  MAX_ELECTION_DAYS,
  MAX_ELECTION_MOMENTS_DAYS,
  MAX_RANGE_DAYS,
  MAX_READABLE_ROWS,
  VARGAS,
  HORA_CONVENTIONS,
  computeMorinDirections,
  computeNatalChart,
  computeHoraryLilly,
  computeReturn,
  computeProfections,
  computePrimaryDirections,
  computePlacidusProgression,
  computePlacidusSecondary,
  computeComposite,
  computeDavison,
  computeSynastry,
  computeSky,
  computeTransits,
  currentMoment,
  findElectionHours,
  findElectionMoments,
  findSignCourse,
  findSignIngresses,
  findSkyPassages,
  findStations,
  findTransitPassages,
  findActiveTransits,
  formatChartCompact,
  formatElectionCompact,
  formatElectionMomentsCompact,
  formatPassagesCompact,
  formatReturnCompact,
  formatProfectionsCompact,
  formatMorinDirectionsCompact,
  formatPrimaryDirectionsCompact,
  formatPlacidusProgressionCompact,
  formatPlacidusSecondaryCompact,
  formatCompositeCompact,
  formatDavisonCompact,
  formatSynastryCompact,
  formatActiveTransitsCompact,
  formatHoraryCompact,
  formatSkyCompact,
  formatSignCourseCompact,
  resolveTime,
  formatSkyEventsCompact,
  formatSkyPassagesCompact,
  formatTransitsCompact,
  LOCAL_CLOCKS,
  type BirthData,
  type ElectionMomentsOptions,
  computeJyotisha,
  computeVarga,
  formatJyotishaCompact,
  type AyanamsaId,
  type ChartOptions,
  type DignitySchool,
  type NatalOrbConvention,
  type JyotishaOptions,
  type VargaId,
  type HoraConvention,
  type VimshottariOptions,
  type ZodiacOptions,
  type ElectionOptions,
  type HouseSystem,
  type PassageOptions,
  type ReturnRequest,
  type PassageRange,
  type Place,
  type SkyEventOptions,
  type HoraryLilly,
  type HoraryQuestion,
  type NatalChart,
  type SkyMoment,
  type SkyOptions,
  type SkyPassageOptions,
  type TransitMoment,
  type TransitOptions,
  type LocalClock,
} from '@dodicisegni/core';

/**
 * Le due orbite della congiunzione fra due pianeti, dei transiti e del tema,
 * nelle convenzioni predefinite: il confronto che la descrizione di
 * `compute_transits` fa a parole. Si legge dal motore, come la risorsa
 * `aspetti`, perché una cifra scritta a mano qui era già rimasta indietro.
 */
const orbitaPredefinita = (
  convenzioni: readonly { id: string; orbOf: (aspect: 'congiunzione', a: 'marte', b: 'giove') => number }[],
  predefinita: string,
): number => convenzioni.find((c) => c.id === predefinita)!.orbOf('congiunzione', 'marte', 'giove');
export const ORBITE_A_CONFRONTO =
  `${orbitaPredefinita(TRANSIT_ORB_CONVENTIONS, DEFAULT_TRANSIT_ORB_CONVENTION)}° contro ` +
  `${orbitaPredefinita(NATAL_ORB_CONVENTIONS, DEFAULT_NATAL_ORB_CONVENTION)}° sulla congiunzione`;
import { GeoError, getLocation, searchLocations, type Location } from '@dodicisegni/geo';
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
  type OpzioniDisegno,
} from '@dodicisegni/ruota';
import { corsoPng, figuraPng, quadroPng, ruotaPng } from '@dodicisegni/ruota/png';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

function ok(text: string): CallToolResult {
  return { content: [{ type: 'text', text }] };
}

/**
 * Il disegno come immagine, accompagnato da una riga di testo.
 *
 * PNG e non SVG: un modello non *vede* un SVG, lo legge come testo, e una
 * ruota serializzata sono ventimila caratteri di coordinate che non
 * assomigliano a niente. Il raster invece si guarda.
 *
 * La riga di testo che l'accompagna non è cortesia: dice su quali dati il
 * disegno è stato fatto, e serve a impedire che un'immagine venga presentata
 * per il tema di qualcun altro.
 */
function immagine(png: Buffer, didascalia: string): CallToolResult {
  return {
    content: [
      { type: 'text', text: didascalia },
      { type: 'image', data: png.toString('base64'), mimeType: 'image/png' },
    ],
  };
}

/**
 * Un errore restituito come risultato, non sollevato.
 *
 * Un tool che lancia un'eccezione dice all'agente solo "è andata male"; un
 * tool che restituisce un messaggio con il rimedio gli permette di correggersi
 * da solo alla chiamata successiva. Da qui l'insistenza sul suggerire l'azione.
 */
function fail(message: string): CallToolResult {
  return { content: [{ type: 'text', text: message }], isError: true };
}

/**
 * Un elenco del motore nella forma che `z.enum` vuole: almeno un valore.
 *
 * Gli enum dei tool si leggono dal motore e non si ricopiano: questo è codice
 * di server, e una copia qui rifiuterebbe in silenzio il valore che il motore
 * ha appena imparato. Un elenco vuoto è un guasto del motore, e lo si dice
 * all'avvio invece che alla prima chiamata.
 */
function nonEmpty<T extends string>(values: readonly T[]): [T, ...T[]] {
  const [first, ...rest] = values;
  if (first === undefined) throw new Error('Elenco vuoto: z.enum vuole almeno un valore.');
  return [first, ...rest];
}

const AYANAMSAS = nonEmpty<AyanamsaId>(AYANAMSA_DEFINITIONS.map((ayanamsa) => ayanamsa.id));

/**
 * L'orologio dell'ora di nascita, uguale per ogni tool che parta da una
 * nascita. Una definizione sola, come per lo zodiaco qui sotto. Dove le
 * nascite sono due, `chi` dice di quale si parla: ciascuna ha il suo.
 */
const orologio = (chi?: string) =>
  z
    .enum(nonEmpty<LocalClock>(LOCAL_CLOCKS))
    .optional()
    .describe(
      `${chi === undefined ? 'Su' : `${chi}: su`} quale orologio è stata letta l'ora di nascita. OMETTILO quasi ` +
        "sempre: il default, fuso, è l'ora civile con le regole storiche del fuso. Gli altri due servono alle " +
        "nascite di prima dell'ora unica (in Italia prima del 1893), quando ogni città teneva " +
        "l'ora del proprio meridiano: tempo-medio-locale conta quattro minuti per grado di " +
        'longitudine del luogo, tempo-vero-locale è l\'ora della meridiana (il medio più ' +
        "l'equazione del tempo). Non sceglierlo tu: usalo solo se chi chiede dice quale " +
        "orologio segnava l'ora, o dopo averglielo chiesto quando il tool avverte che l'ora " +
        'è stata letta come tempo medio della città del fuso.',
    );

export const CLOCK_SCHEMA = { clock: orologio() };

/** Gli orologi delle due nascite di una relazione. */
export const CLOCK_COPPIA_SCHEMA = {
  clock: orologio('Prima nascita'),
  partner_clock: orologio('Seconda nascita'),
};

/**
 * I due parametri dello zodiaco, uguali per ogni tool che riporti un segno.
 *
 * Una definizione sola e non quattro copie: le descrizioni dei tool sono la
 * documentazione del progetto, e quattro copie divergono alla prima modifica.
 */
const ZODIAC_SCHEMA = {
  zodiac: z
    .enum(['tropicale', 'siderale'])
    .optional()
    .describe(
      'Zodiaco in cui esprimere le longitudini. Default: tropicale, che è quello ' +
        "dell'astrologia occidentale. siderale è quello ancorato alle stelle fisse, " +
        "usato dall'astrologia indiana: fra i due corrono oltre ventiquattro gradi, " +
        'cioè quasi un segno intero. Non sceglierlo tu: è una convenzione di scuola, ' +
        'e va usata solo se chi scrive la chiede.',
    ),
  ayanamsa: z
    .enum(AYANAMSAS)
    .optional()
    .describe(
      "Convenzione siderale, cioè dove si fissa l'inizio dell'Ariete. Richiede " +
        'zodiac=siderale. Default: lahiri, ufficiale in India e la più diffusa.',
    ),
} as const;

const VARGA_IDS = nonEmpty<VargaId>(VARGAS.map((varga) => varga.id));
const HORA_IDS = nonEmpty<HoraConvention>(HORA_CONVENTIONS.map((convenzione) => convenzione.id));

const HOUSE_SYSTEMS = nonEmpty(Object.keys(HOUSE_SYSTEM_CODES) as HouseSystem[]);

const DIGNITY_SCHOOLS = nonEmpty(Object.keys(DIGNITY_SCHOOL_NAMES) as DignitySchool[]);

const ORB_CONVENTIONS = nonEmpty<NatalOrbConvention>(NATAL_ORB_CONVENTIONS.map((c) => c.id));

/**
 * La convenzione delle orbite, per i tool che calcolano gli aspetti di un
 * tema o del cielo. I transiti non la prendono: hanno la loro, più stretta.
 */
const ORB_CONVENTION_SCHEMA = {
  orb_convention: z
    .enum(ORB_CONVENTIONS)
    .optional()
    .describe(
      'Convenzione delle orbite, cioè quanto largo può essere un aspetto. greene (default): la ' +
        'tavola predefinita di Astrodienst, di Liz Greene, 10° ai maggiori e 6° al sestile, con ' +
        'quintile e biquintile fra i minori. leo: Alan Leo (1928), 8° ai maggiori, 10-12° con i ' +
        'luminari solo per congiunzione e opposizione, niente quintili. lilly: Christian Astrology ' +
        "(1647), l'orbita è del pianeta e la coppia vale la metà dell'uno più la metà dell'altro " +
        '(moieties), solo fra i sette pianeti e solo i cinque aspetti tolemaici: Urano, Nettuno, ' +
        'Plutone, Nodi e assi restano senza aspetti. Non sceglierla tu: è una ' +
        'convenzione di scuola, da usare solo se chi scrive la chiede. Il risultato dice quale ' +
        'è stata usata, in orbConvention.',
    ),
} as const;

const MINOR_ASPECTS_TEXT =
  'Includi gli aspetti minori: semisestile, quinconce, semiquadrato, sesquiquadrato, e quintile ' +
  'e biquintile se la convenzione delle orbite li tratta. Default: false.';

/**
 * Lo zodiaco chiesto, tradotto in opzioni del motore.
 *
 * Rifiuta l'ayanamsa senza il siderale invece di ignorarlo: accettarlo in
 * silenzio restituirebbe un tema in cui la convenzione chiesta non compare da
 * nessuna parte, e l'agente non avrebbe modo di accorgersene.
 */
function zodiacOptions(args: {
  zodiac?: string | undefined;
  ayanamsa?: string | undefined;
}): ZodiacOptions | { error: string } {
  if (args.ayanamsa && args.zodiac !== 'siderale') {
    return { error: 'Il parametro ayanamsa richiede zodiac=siderale.' };
  }
  const options: ZodiacOptions = {};
  if (args.zodiac) options.zodiac = args.zodiac as ZodiacOptions['zodiac'];
  if (args.ayanamsa) options.ayanamsa = args.ayanamsa as ZodiacOptions['ayanamsa'];
  return options;
}

export interface ToolContext {
  /** Percorso del database delle località. Default: quello del pacchetto geo. */
  databasePath?: string;
  /** Percorso dei file di effemeridi. Default: quello del pacchetto core. */
  ephemerisPath?: string;
  /**
   * Registra anche i tool e la lettura dell'astrologia vedica, congelata:
   * senza, il server non li nomina. Vedi `vedicaAccesa` in `core`.
   */
  vedica?: boolean;
}

export function registerSearchLocation(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'search_location',
    {
      title: 'Cerca una località',
      description:
        'Cerca una località per nome e restituisce coordinate e fuso orario IANA. ' +
        'CHIAMA QUESTO TOOL PRIMA di compute_natal_chart ogni volta che hai un nome di città ' +
        'invece di coordinate già note: non inventare latitudine, longitudine o fuso orario. ' +
        'Molti nomi sono ambigui (esistono decine di "Roma" nel mondo): se la ricerca ' +
        'restituisce più candidati plausibili, chiedi conferma alla persona invece di ' +
        'scegliere il più popoloso. Passa poi location_id a compute_natal_chart.',
      inputSchema: {
        query: z
          .string()
          .min(1)
          .max(200)
          .describe('Nome della località. Sono riconosciuti gli esonimi, es. "Monaco di Baviera".'),
        country_code: z
          .string()
          .length(2)
          .optional()
          .describe('Restringe la ricerca a un paese, codice ISO 3166-1 alpha-2, es. "IT".'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .optional()
          .describe('Numero massimo di candidati da restituire. Default 10.'),
      },
    },
    async (args) => {
      try {
        const options: Parameters<typeof searchLocations>[1] = {};
        if (context.databasePath) options.databasePath = context.databasePath;
        if (args.country_code) options.countryCode = args.country_code;
        if (args.limit !== undefined) options.limit = args.limit;

        const results = searchLocations(args.query, options);

        if (results.length === 0) {
          return ok(
            `Nessuna località trovata per "${args.query}".\n\n` +
              'Il dataset copre i centri abitati con più di 500 abitanti. Da provare: ' +
              'la grafia locale del nome, il nome del comune invece della frazione, ' +
              'oppure una città vicina più grande.',
          );
        }

        return ok(formatLocations(results, args.query));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeNatalChart(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_natal_chart',
    {
      title: 'Calcola un tema natale',
      description:
        'Calcola le posizioni planetarie, le case, gli assi e gli aspetti di un tema natale. ' +
        'Restituisce solo dati astronomici verificabili: nessuna interpretazione. ' +
        'Indica il luogo con location_id (ottenuto da search_location) oppure con la terna ' +
        'latitude + longitude + timezone. Fornisci data e ora COME SONO SEGNATE sul documento ' +
        'di nascita, cioè in ora locale: la conversione a Tempo Universale la fa questo tool, ' +
        'applicando le regole storiche del fuso. Non convertire tu. ' +
        "Se l'ora di nascita è ignota, ometti il parametro time invece di indovinarne una: " +
        'il tema verrà calcolato senza case né assi, che è il risultato corretto in quel caso.',
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe(
            "Ora di nascita locale, formato HH:mm. Ometti se ignota: non tirare a indovinare.",
          ),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Identificatore GeoNames restituito da search_location. Alternativo alla terna di coordinate.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord.'),
        longitude: z
          .number()
          .min(-180)
          .max(180)
          .optional()
          .describe('Longitudine, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA, es. "Europe/Rome". Obbligatorio se non usi location_id.'),
        ...ZODIAC_SCHEMA,
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe('Sistema di domificazione. Default: placidus.'),
        minor_aspects: z
          .boolean()
          .optional()
          .describe(MINOR_ASPECTS_TEXT),
        ...ORB_CONVENTION_SCHEMA,
        part_of_fortune_formula: z
          .enum(['settore', 'diurna'])
          .optional()
          .describe(
            'Formula della Parte di Fortuna. settore (default): si inverte nei temi notturni, ' +
              'secondo la tradizione. diurna: sempre ASC + Luna − Sole, da usare solo per ' +
              'riprodurre il risultato di un programma che ignora il settore.',
          ),
        dignity_school: z
          .enum(DIGNITY_SCHOOLS)
          .optional()
          .describe(
            'Aggiunge alle dignità comuni (domicili tradizionali e moderni, esaltazioni, esili, ' +
              'cadute, ricezioni) la tavola di una scuola nominata. lilly: Christian Astrology ' +
              '(1647), con triplicità, termini e facce e le ricezioni contate su tutte e cinque, ' +
              'e la sezione CONDIZIONI (LILLY): ora planetaria, casa con la regola dei cinque gradi, ' +
              'combustione e raggi, moto, orientalità, partili, stelle, e il conto della sua tavola ' +
              'delle fortezze (p. 115) voce per voce, con fortezze, debilità e differenza. Le case, ' +
              "l'ora planetaria e le righe che ne dipendono vogliono l'ora di nascita. " +
              'tolomeo: Tetrabiblos I.17-21 (ed. Robbins, Loeb 1940), con domicilio, esaltazione per ' +
              'segno, i signori del triangolo e chi lo governa nella setta, e i termini tolemaici della ' +
              'tavola greca; niente facce, esilio né punteggio, che Tolomeo non ha, e le ricezioni restano ' +
              'quelle comuni, perché la ricezione è una definizione di Lilly. Non chiedere tolomeo per ' +
              'avere i termini di Lilly, né lilly per quelli di Tolomeo: le due tavole differiscono in sette ' +
              'segni. ' +
              'bonatti: Decem tractatus astronomiae (Ratdolt 1491), tratt. II, con domicilio, esaltazione ' +
              'col grado e i Nodi, i tre signori della triplicità (di giorno, di notte e il partecipe) e chi ' +
              'la governa nella setta, termini tolemaici col Leone che comincia da Saturno, facce caldee, ' +
              'esilio e caduta; niente punteggio. Le ricezioni sono le sue: il più pesante riceve il più ' +
              "leggero che gli si applica entro sei gradi, per corpo, sestile, quadrato o trigono, se sta nel " +
              'suo domicilio, nella sua esaltazione o in due sue dignità minori; ogni ricezione dice l\'aspetto ' +
              "e la distanza, e mutue non ce ne sono. È la scuola medievale: non chiederla per avere " +
              'le triplicità di Lilly o di Tolomeo, che nell\'acqua sono diverse. ' +
              'valente: Anthologiae (ed. Kroll), la scuola ellenistica, con domicilio, esaltazione col grado, ' +
              'i tre signori del triangolo e il loro ordine nella setta (chi presiede, il secondo, il terzo), ' +
              'e i termini di I.3 nell\'edizione critica di Pingree, che sono gli egizi tranne la Bilancia, ' +
              'dove Valente ha numeri suoi (la riga della fonte li dice); niente Nodi, facce, esilio né punteggio, e le ricezioni restano quelle comuni. ' +
              'Ometti se chi scrive non chiede l\'astrologia tradizionale: non è un default ' +
              'migliore, è una scuola. Solo nello zodiaco tropicale; con zodiac siderale è un ' +
              'errore. Le dignità sono tavole di una tradizione, non giudizi sul tema.',
          ),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe(
            'compact (default): tabella densa, circa un quarto del JSON. ' +
              'json: oggetto completo, coi decimali e con ciò che la tabella non porta (latitudine, distanza e ' +
              'velocità dei corpi, Vertex, i punti contati nella distribuzione): da usare solo se ti servono.',
          ),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const zodiaco = zodiacOptions(args);
        if ('error' in zodiaco) return fail(zodiaco.error);

        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false, ...zodiaco };
        if (args.orb_convention) options.orbConvention = args.orb_convention;
        if (args.house_system) options.houseSystem = args.house_system;
        if (args.part_of_fortune_formula) {
          options.partOfFortuneFormula = args.part_of_fortune_formula;
        }
        if (args.dignity_school) options.dignitySchool = args.dignity_school;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;

        const chart = computeNatalChart(birth, options);

        if (args.format === 'json') {
          return ok(JSON.stringify(chart, null, 2));
        }

        const header = place.label ? `Luogo: ${place.label}\n` : '';
        return ok(header + formatChartCompact(chart));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeJyotishaChart(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_jyotisha_chart',
    {
      title: 'Calcola un tema vedico',
      description:
        "Calcola un tema secondo l'astrologia indiana (Jyotisha): zodiaco siderale, case a " +
        'segni interi dal lagna, e in più i nakshatra dei graha, la catena delle dasha ' +
        'vimshottari, le carte divisionali, le drishti e le dignità secondo Parashara ' +
        '(uccha, moolatrikona, segno proprio, neecha; per Rahu e Ketu solo per segno e senza ' +
        'neecha, BPHS 47.35-36), le relazioni fra i graha (naturali, ' +
        'temporanee e composte, BPHS 3.55-58, con un verso: come A vede B non è come B vede A) ' +
        'il vimshopaka (la forza su 20 di BPHS 7.17-27, per schema), gli arudha dei nove graha ' +
        'secondo Narasimha Rao (un\'altra scuola, nominata) e, con l\'ora, gli arudha ' +
        'dei dodici bhava e i varga buoni contati per schema, con i versi del BPHS da cui ' +
        'vengono, in due conti nominati: quello di Santhanam con l\'arudha e quello di Narasimha ' +
        'Rao senza (non sceglierne uno al posto di chi chiede); e gli stati di BPHS 6.53: combustione e guerra planetaria secondo il Surya ' +
        'Siddhanta (la combustione nei suoi gradi di tempo, all\'orizzonte del luogo, con la ' +
        'distanza in longitudine accanto) e, con ' +
        'l\'ora, le avastha śayanādi di BPHS 45.30-33. Quali avastha annullino i varga buoni ' +
        'il testo non lo dice, e il risultato nemmeno: non dedurlo. ' +
        "NON è compute_natal_chart con un'opzione: i gradi sono contati dalle stelle fisse " +
        'invece che dal punto vernale, e fra i due zodiaci corrono oltre ventiquattro gradi, ' +
        'cioè quasi un segno. Chi qui ha il Sole in Acquario in occidente ce l\'ha in Pesci, e ' +
        'non è un errore. ' +
        'Usalo solo se chi scrive chiede astrologia vedica, indiana o Jyotisha: per il tema ' +
        'occidentale c\'è compute_natal_chart. ' +
        'Restituisce solo dati verificabili: nessuna interpretazione. Le dasha portano delle ' +
        'DATE, e sono aritmetica: dicono quando comincia un periodo, non che cosa accadrà ' +
        'dentro: non usarle per predire. ' +
        'Fornisci data e ora COME SONO SEGNATE sul documento di nascita, in ora locale. ' +
        "Se l'ora è ignota ometti time: le date delle dasha allora non sono approssimate ma " +
        'inservibili (dodici ore di Luna spostano una mahadasha lunga di quasi cinque anni), ' +
        'e il tool lo dichiara fra le avvertenze: non riportarle.',
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe(
            "Ora di nascita locale, formato HH:mm. Ometti se ignota, e non tirare a indovinare: " +
              'qui un\'ora sbagliata sposta le dasha di anni.',
          ),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Identificatore GeoNames restituito da search_location.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA, es. "Asia/Kolkata". Obbligatorio se non usi location_id.'),
        ayanamsa: z
          .enum(AYANAMSAS)
          .optional()
          .describe(
            "La convenzione siderale, cioè dove si fissa l'inizio dell'Ariete. Default: " +
              'lahiri, ufficiale in India e la più diffusa. Fra lahiri e raman corre più di un ' +
              'grado e mezzo, abbastanza da spostare il nakshatra della Luna e con esso tutte ' +
              'le dasha: non cambiarlo se non te lo chiedono.',
          ),
        dasha_levels: z
          .number()
          .int()
          .min(1)
          .max(3)
          .optional()
          .describe(
            'Ordini di periodo nella catena. 1 sono nove mahadasha, 2 (default) sono ' +
              'ottantuno, 3 sono settecentoventinove: chiedi il terzo solo se ti serve davvero.',
          ),
        dasha_year: z
          .enum(['solare', 'savana'])
          .optional()
          .describe(
            "Quanti giorni valga un anno di dasha: solare (default, 365,25) è la convenzione " +
              'dei panchanga moderni, savana (360) quella tradizionale. Su ottant\'anni di ' +
              'catena la differenza supera l\'anno.',
          ),
        vargas: z
          .array(z.enum(VARGA_IDS))
          .min(1)
          .optional()
          .describe(
            'Carte divisionali. Default: il solo d9 (navamsa), che è quella che si legge ' +
              'sempre accanto al tema. Le altre riguardano un\'area ciascuna. Per i sette ' +
              'graha ogni varga dice in quali loro segni di uccha, moolatrikona, proprio o ' +
              'neecha cade, per segno e senza gradi. Con l\'ora, il tema porta anche i varga buoni ' +
              '(BPHS 6.42-53) contati su tutti e sedici i varga, con le scelte di lettura in ' +
              'testa: vanno riferite, non ricalcolate. d24, d27, d40, d45 e ' +
              'd60 hanno parti di un grado e un quarto o meno: portano un\'avvertenza con i minuti di ' +
              'cui l\'ora di nascita può sbagliare prima che lagna e Luna cambino segno, e ' +
              'va riferita a chi chiede. Nel d60 ogni graha e il lagna portano anche lo ' +
              'shashtiamsa, il mezzo grado col nome di BPHS 6.34-40 (rovesciato nei segni pari, ' +
              'col numero della lista): è un nome, e il giudizio benefico o malefico del ' +
              'verso 41 non è riportato. Ogni varga con i segni porta anche gli arudha dei nove ' +
              'graha contati coi suoi segni, secondo Narasimha Rao (§9.5); dove la sua catena ' +
              'guarda il grado nel segno, che nel varga non c\'è, Marte o Saturno possono restare ' +
              'senza arudha, e la regola dice perché: riferiscilo, non completarlo.',
          ),
        hora: z
          .enum(HORA_IDS)
          .optional()
          .describe(
            'Come leggere il d2, se è fra i vargas. parashara (default) è il testo, BPHS ' +
              '6.5-6: ogni graha sta nella hora del Sole o della Luna, e un segno non c\'è. ' +
              'leone-cancro manda la hora del Sole al Leone e quella della Luna al Cancro: è ' +
              'la lettura corrente, ma nessun classico la enuncia. Le altre quattro sono letture ' +
              'moderne con un autore, ciascuna con un segno per metà: parivritti-dvaya (due giri ' +
              "dall'Ariete), kashinatha (di Kashinath Rath, nella dispensa di Narasimha Rao del 2003: " +
              'segni forti di giorno e di notte), suprajarama (Raman Suprajarama, 2005) e ' +
              'uma-shambhu (Narasimha Rao, 2012). Con queste quattro i varga buoni e il vimshopaka, ' +
              'che sono conti del BPHS, contano la hora di Parashara, e la risposta lo dice. Non ' +
              "sceglierne una per conto tuo; se l'utente la chiede per nome o vuole la carta hora " +
              "coi segni, usala e digli di chi è.",
          ),
        drishti_nodes: z
          .enum(['nessuna', 'gioviana'])
          .optional()
          .describe(
            'Se Rahu e Ketu gettino sguardi. nessuna (default) è la forma classica; gioviana ' +
              'dà loro la quinta, la settima e la nona. Le scuole divergono.',
          ),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe('compact (default): tabelle dense. json: oggetto completo.'),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        // Siderale e a segni interi non sono predefiniti che si possono
        // cambiare: sono ciò che rende vedico questo tema. Chi vuole altro
        // usa compute_natal_chart, che le opzioni ce le ha.
        const chartOptions: ChartOptions = { zodiac: 'siderale', houseSystem: 'segni-interi' };
        if (args.ayanamsa) chartOptions.ayanamsa = args.ayanamsa;
        if (context.ephemerisPath) chartOptions.ephemerisPath = context.ephemerisPath;

        const options: JyotishaOptions = {};
        const dasha: VimshottariOptions = {};
        if (args.dasha_levels) dasha.levels = args.dasha_levels as 1 | 2 | 3;
        if (args.dasha_year) dasha.yearLength = args.dasha_year;
        if (Object.keys(dasha).length > 0) options.dasha = dasha;
        if (args.vargas) options.vargas = args.vargas;
        if (args.hora) options.hora = args.hora;
        if (args.drishti_nodes) options.drishti = { nodes: args.drishti_nodes };

        const jyotisha = computeJyotisha(computeNatalChart(birth, chartOptions), options);

        if (args.format === 'json') return ok(JSON.stringify(jyotisha, null, 2));

        const header = place.label ? `Luogo: ${place.label}\n` : '';
        return ok(header + formatJyotishaCompact(jyotisha));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeTransits(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_transits',
    {
      title: 'Calcola i transiti su un tema natale',
      description:
        'Calcola dove sono i pianeti in un dato momento e che aspetti formano con un tema di ' +
        'nascita. Vuole i dati di nascita come compute_natal_chart, più il momento del transito. ' +
        'OMETTI transit_date per il cielo di adesso: la data corrente la mette il server, tu non ' +
        'la sai e non devi indovinarla. Le case indicate sono quelle NATALI, cioè il settore del ' +
        'tema in cui il transito cade. Se indichi anche un luogo del transito se ne aggiungono le ' +
        "case DELL'ISTANTE, che sono un'altra cosa: dicono dove i corpi stanno rispetto " +
        "all'orizzonte di quel posto, non in quale settore della vita passano. Non confonderle e " +
        'non sostituire le prime con le seconde. ' +
        `Le orbite sono molto più strette di quelle natali (${ORBITE_A_CONFRONTO}) perché ` +
        'altrimenti un transito di Saturno risulterebbe attivo per mesi di fila. ' +
        'Un transito è una FASE, non un evento con una data: non trasformarlo in una previsione, ' +
        'non dire che cosa accadrà né quando, e non attribuirgli un esito.',
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe(
            "Ora di nascita locale, formato HH:mm. Ometti se ignota: i transiti resteranno " +
              'senza case natali e senza aspetti agli assi.',
          ),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Identificatore GeoNames restituito da search_location. Alternativo alla terna di coordinate.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA della nascita. Obbligatorio se non usi location_id.'),
        transit_date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(
            'Giorno del transito, formato YYYY-MM-DD. OMETTILO per adesso, invece di scrivere ' +
              'una data che credi corrente.',
          ),
        transit_time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe(
            "Ora del transito, formato HH:mm. Se la ometti vale mezzogiorno: nell'arco della " +
              'giornata solo la Luna si sposta sensibilmente.',
          ),
        transit_timezone: z
          .string()
          .optional()
          .describe(
            'Fuso IANA in cui leggere transit_date e transit_time. Default: quello del luogo del ' +
              'transito se ne indichi uno, altrimenti quello di nascita. ' +
              'Le posizioni non cambiano, cambia solo come si nomina l\'istante.',
          ),
        transit_location_id: z
          .number()
          .int()
          .optional()
          .describe(
            'Luogo da cui si guarda il transito, da search_location. FACOLTATIVO: senza, i ' +
              'transiti sono completi lo stesso. Non è il luogo di nascita e non va riempito con ' +
              'quello. Indicalo solo se chi chiede dice da dove sta guardando.',
          ),
        transit_latitude: z
          .number()
          .min(-90)
          .max(90)
          .optional()
          .describe('Alternativa a transit_location_id. Va insieme a transit_longitude.'),
        transit_longitude: z
          .number()
          .min(-180)
          .max(180)
          .optional()
          .describe('Alternativa a transit_location_id. Va insieme a transit_latitude.'),
        ...ZODIAC_SCHEMA,
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe('Sistema di domificazione del tema natale. Default: placidus.'),
        minor_aspects: z
          .boolean()
          .optional()
          .describe(MINOR_ASPECTS_TEXT),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe(
            'compact (default): tabella densa. json: tema e transiti completi, da usare solo ' +
              'se devi elaborare i valori numerici.',
          ),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const zodiaco = zodiacOptions(args);
        if ('error' in zodiaco) return fail(zodiaco.error);

        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false, ...zodiaco };
        if (args.house_system) options.houseSystem = args.house_system;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;

        const chart = computeNatalChart(birth, options);

        // Il luogo del transito viaggia con i propri nomi: negli stessi
        // parametri della nascita, uno dei due andrebbe perso.
        const daDove = resolveObservation(
          {
            location_id: args.transit_location_id,
            latitude: args.transit_latitude,
            longitude: args.transit_longitude,
          },
          context,
          "i transiti si calcolano lo stesso, senza assi né case dell'istante",
          'transit_',
        );
        if ('error' in daDove) return fail(daDove.error);

        // Chi nomina una città per il transito intende l'ora di lì.
        const moment = transitMoment(args, daDove.timezone ?? place.timezone);

        const transitOptions: TransitOptions = { minorAspects: args.minor_aspects ?? false };
        if (args.house_system) transitOptions.houseSystem = args.house_system;
        if (context.ephemerisPath) transitOptions.ephemerisPath = context.ephemerisPath;
        if (daDove.place) transitOptions.place = daDove.place;

        const transits = computeTransits(chart, moment, transitOptions);

        if (args.format === 'json') {
          return ok(JSON.stringify({ chart, transits }, null, 2));
        }

        const header =
          (place.label ? `Luogo di nascita: ${place.label}\n` : '') +
          (daDove.label ? `Luogo del transito: ${daDove.label}\n` : '');
        return ok(header + formatTransitsCompact(chart, transits));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeReturn(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_return',
    {
      title: 'Calcola una rivoluzione solare o lunare',
      description:
        "Calcola la rivoluzione: l'istante, al secondo, in cui il Sole (kind=solare, Lilly, " +
        'Christian Astrology 1647, cap. CLXXII) o la Luna (kind=lunare, Morin, Astrologia ' +
        'Gallica 1661, XXIII.9) tornano alla longitudine che avevano alla nascita, nello ' +
        'zodiaco tropicale, e la figura eretta in quell\'istante: corpi, case, assi, aspetti, ' +
        'Parte di Fortuna, e le dignità se chiedi una scuola. Vuole i dati di nascita come ' +
        'compute_natal_chart. La solare si chiede per anno (year), la lunare come primo ritorno ' +
        "da un giorno (from): OMETTILI per l'anno corrente o per oggi, la data la mette il " +
        'server. La figura si erige nel luogo di nascita (l\'uso comune, e l\'esempio di Lilly) ' +
        'oppure, se indichi return_location_id o le coordinate, dove il nativo si trova al ' +
        'ritorno (Morin, XXIII.4): la risposta dice quale. Non riempire il luogo del ritorno col ' +
        'luogo di nascita, e non indovinarlo: indicalo solo se chi chiede dice dove sarà. La ' +
        'solare porta anche la Parte di Fortuna di Lilly (Ascendente della rivoluzione + Luna ' +
        'radicale − Sole radicale, p. 736), i signori delle case del radix, Giove e quella Parte nelle case ' +
        'in cui stanno nella rivoluzione, coi cinque gradi di p. 33, e ' +
        "l'Ascendente della rivoluzione nelle case del radix (pp. 737 e 783), e per ciascuno dei sette " +
        "l'arco dal proprio luogo radicale e dal luogo radicale più vicino (cap. CLXXIII): Lilly " +
        'non dà orbite, e quando un pianeta sia «sul» luogo non lo dice il server. Senza ora di ' +
        "nascita l'istante è incerto di circa dodici ore e la figura non ha case: dillo, non " +
        'leggere case o assi che non ci sono. Con zodiac=siderale, solo se chi scrive la chiede, ' +
        'la solare e la lunare sono di Bradley (Solar and Lunar Returns, 1948, cap. 2): il ritorno ' +
        "alla longitudine siderale col punto vernale di Fagan/Bradley, l'unico ayanamsa ammesso, " +
        'case di Campano per default (p. 21), e nessuna delle aggiunte di Lilly: è un altro ' +
        'istante, più tardi della tropicale: ogni settant\'anni di età, di circa un giorno la solare ' +
        'e di circa due ore la lunare. Il ' +
        'risultato è astronomico: non dire che cosa porterà l\'anno o il mese. Se chi scrive vuole un ' +
        'giudizio della rivoluzione e non i suoi numeri, c\'è il prompt lettura_rivoluzione. Con ' +
        'school=morin, solo se chi scrive nomina Morin, al posto delle aggiunte di Lilly c\'è il confronto fra le ' +
        'due figure del libro XXIII, coi signori dei luoghi principali, gli aspetti che ricevono e la triplicità di Morin (XV.7), che non è quella ' +
        'di Lilly: chi sia il signore della rivoluzione non lo dice; e il moto, la combustione e l\'orientalità dei sette, con le ' +
        'soglie di Morin; i luoghi e gli aspetti radicali completi secondo i suoi orbi, e a parte semisestile e quinconce entro 2°. E, con directions_date, dove sono arrivati per direzione i significatori ' +
        'della rivoluzione e quali direzioni si compiono quel giorno (capp. XV-XVI). La lunare di Morin si giudica con la solare in ' +
        'corso: chiedi a chi scrive dove si trovava allora (solar_location_id).',
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe(
            "Ora di nascita locale, formato HH:mm. Ometti se ignota: l'istante del ritorno resta " +
              'incerto e la figura senza case.',
          ),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Luogo di nascita, identificatore GeoNames da search_location. Alternativo alla terna di coordinate.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine di nascita, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine di nascita, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA della nascita. Obbligatorio se non usi location_id.'),
        kind: z
          .enum(['solare', 'lunare'])
          .describe('solare: il ritorno del Sole, uno all\'anno. lunare: il ritorno della Luna, uno al mese.'),
        zodiac: z
          .enum(['tropicale', 'siderale'])
          .optional()
          .describe(
            'tropicale (default): Lilly per la solare, Morin per la lunare. siderale: Bradley, con ' +
              "l'ayanamsa Fagan/Bradley, per tema e figura. Non sceglierlo tu: solo se chi scrive " +
              'chiede la rivoluzione siderale.',
          ),
        year: z
          .number()
          .int()
          .optional()
          .describe(
            "Con la solare: l'anno del ritorno, quello in cui cade il compleanno, dopo l'anno di " +
              "nascita. OMETTILO per l'anno corrente. Con la lunare non va dato.",
          ),
        from: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(
            'Con la lunare: il giorno YYYY-MM-DD dalla cui mezzanotte si cerca il primo ritorno, ' +
              'nel fuso del luogo della figura. OMETTILO per oggi. Con la solare non va dato.',
          ),
        return_location_id: z
          .number()
          .int()
          .optional()
          .describe(
            'Dove il nativo si trova al ritorno, da search_location (Morin). FACOLTATIVO: senza, ' +
              'la figura si erige nel luogo di nascita.',
          ),
        return_latitude: z
          .number()
          .min(-90)
          .max(90)
          .optional()
          .describe('Alternativa a return_location_id, con return_longitude e return_timezone.'),
        return_longitude: z
          .number()
          .min(-180)
          .max(180)
          .optional()
          .describe('Alternativa a return_location_id, con return_latitude e return_timezone.'),
        return_timezone: z
          .string()
          .optional()
          .describe('Fuso IANA del luogo del ritorno, con le sue coordinate. Con return_location_id non serve.'),
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe(
            'Sistema di domificazione del tema e della figura, lo stesso per i due. Default: ' +
              'regiomontano, quello di Lilly e di Morin; con zodiac=siderale campano, quello di ' +
              'Bradley. Non cambiarlo se chi scrive non lo chiede.',
          ),
        school: z
          .enum(['lilly', 'morin'])
          .optional()
          .describe('La scuola delle aggiunte. Default: lilly. Non sceglierla tu: morin solo se chi scrive lo nomina.'),
        solar_location_id: z
          .number()
          .int()
          .optional()
          .describe(
            'Solo con kind=lunare e school=morin: dove il nativo si trovava al ritorno del Sole che ha aperto ' +
              "l'anno, da search_location. CHIEDILO sempre a chi scrive, non supporlo: senza, la risposta dice la data " +
              'di quel ritorno e che la solare manca.',
          ),
        solar_latitude: z.number().min(-90).max(90).optional().describe('Alternativa a solar_location_id, con solar_longitude e solar_timezone.'),
        solar_longitude: z.number().min(-180).max(180).optional().describe('Alternativa a solar_location_id, con solar_latitude e solar_timezone.'),
        solar_timezone: z.string().optional().describe('Fuso IANA, con solar_latitude e solar_longitude.'),
        directions_date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(
            'Solo con school=morin: il giorno, dentro la rivoluzione, di cui si vogliono le direzioni, YYYY-MM-DD ' +
              'nel fuso del luogo della figura.',
          ),
        directions_time: z
          .string()
          .regex(/^\d{2}:\d{2}$/)
          .optional()
          .describe("Con directions_date: l'ora HH:mm dei luoghi raggiunti. Facoltativa."),
        minor_aspects: z.boolean().optional().describe(MINOR_ASPECTS_TEXT),
        ...ORB_CONVENTION_SCHEMA,
        dignity_school: z
          .enum(DIGNITY_SCHOOLS)
          .optional()
          .describe(
            'Aggiunge alla figura le dignità di una scuola nominata, come in compute_natal_chart ' +
              '(lilly, tolomeo, bonatti, valente). Non sceglierla tu: solo se chi scrive la chiede.',
          ),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe(
            'compact (default): tabella densa. json: tema e rivoluzione completi, da usare solo ' +
              'se devi elaborare i valori numerici.',
          ),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        if (args.kind === 'solare' && args.from !== undefined) {
          return fail('from vale per la rivoluzione lunare: la solare si chiede con year, o senza per l\'anno corrente.');
        }
        if (args.kind === 'lunare' && args.year !== undefined) {
          return fail('year vale per la rivoluzione solare: la lunare si cerca da un giorno con from, o senza per oggi.');
        }

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const siderale = args.zodiac === 'siderale';
        const options: ChartOptions = {
          minorAspects: args.minor_aspects ?? false,
          houseSystem: args.house_system ?? (siderale ? 'campano' : 'regiomontano'),
        };
        // La siderale è di Bradley, che conta solo dal punto vernale di Fagan/Bradley.
        if (siderale) Object.assign(options, { zodiac: 'siderale', ayanamsa: 'fagan-bradley' });
        if (args.orb_convention) options.orbConvention = args.orb_convention;
        if (args.dignity_school) options.dignitySchool = args.dignity_school;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;

        const chart = computeNatalChart(birth, options);

        const dove = resolveObservation(
          {
            location_id: args.return_location_id,
            latitude: args.return_latitude,
            longitude: args.return_longitude,
          },
          context,
          'la figura si erige nel luogo di nascita',
          'return_',
        );
        if ('error' in dove) return fail(dove.error);
        if (!dove.place && args.return_timezone !== undefined) {
          return fail('return_timezone va con return_latitude e return_longitude: da solo non dice dove.');
        }

        const request: ReturnRequest = { kind: args.kind };
        if (dove.place) {
          const timezone = dove.timezone ?? args.return_timezone;
          if (timezone === undefined) {
            return fail(
              'Il luogo del ritorno vuole il suo fuso: aggiungi return_timezone alle coordinate, ' +
                'oppure usa return_location_id.',
            );
          }
          request.place = { ...dove.place, timezone };
        }
        const timezone = request.place?.timezone ?? place.timezone;
        if (args.kind === 'solare') {
          request.year = args.year ?? Number(currentMoment(timezone).date.slice(0, 4));
        } else {
          request.from = args.from ?? currentMoment(timezone).date;
        }
        if (args.school) request.school = args.school;
        const doveSolare = resolveObservation(
          { location_id: args.solar_location_id, latitude: args.solar_latitude, longitude: args.solar_longitude },
          context,
          'la solare in corso resta fuori, e la risposta lo dice',
          'solar_',
        );
        if ('error' in doveSolare) return fail(doveSolare.error);
        if (doveSolare.place) {
          if (args.kind !== 'lunare' || args.school !== 'morin') {
            return fail('Il luogo della solare in corso vale con kind=lunare e school=morin.');
          }
          const suo = doveSolare.timezone ?? args.solar_timezone;
          if (suo === undefined) return fail('Il luogo della solare vuole solar_timezone, oppure solar_location_id.');
          request.solarPlace = { ...doveSolare.place, timezone: suo };
        }
        if (args.directions_date !== undefined) {
          if (args.school !== 'morin') return fail('directions_date vale con school=morin.');
          request.directionsAt = {
            date: args.directions_date,
            ...(args.directions_time ? { time: args.directions_time } : {}),
            timezone,
          };
        } else if (args.directions_time !== undefined) {
          return fail('directions_time va con directions_date.');
        }

        const ret = computeReturn(chart, request, options);

        if (args.format === 'json') {
          return ok(JSON.stringify({ chart, return: ret }, null, 2));
        }

        const header =
          (place.label ? `Luogo di nascita: ${place.label}\n` : '') +
          (dove.label ? `Luogo del ritorno: ${dove.label}\n` : '');
        return ok(header + formatReturnCompact(chart, ret));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeProfections(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_profections',
    {
      title: 'Calcola le profezioni annue e mensili',
      description:
        'Calcola le profezioni a un istante, in due scuole accanto e mai mescolate. LILLY ' +
        '(Christian Astrology 1647, capp. CLXVI-CLXVII): ogni luogo del tema tiene grado e minuto ' +
        "del radix e avanza di un segno per anno compiuto; l'anno comincia al ritorno del Sole, non " +
        'al compleanno civile (p. 716); il mese profezionale è un tredicesimo dell\'anno solare, un ' +
        "segno per mese; il signore dell'anno è il signore del segno dell'Ascendente profetto, e da " +
        "15° del segno in su anche quello del segno seguente (p. 720); accanto, la regola di p. 727, che " +
        "divide l'anno fra il signore del segno e quello del seguente per i gradi che mancano alla fine " +
        "del segno, coi due periodi e le date: le due regole di Lilly non si accordano, e nessuna è " +
        "predefinita; i luoghi ilegiaci (Ascendente, " +
        'Medio Cielo, Sole, Luna, Parte di Fortuna) sono segnati. VALENTE (Anthologiae IV.11): per ' +
        "segni interi dai pianeti, dai quattro angoli (p. 175) e dai lotti della Fortuna e del Demone, " +
        "con le formule di Valente, e l'anno passa ai pianeti nel segno d'arrivo, o al suo signore " +
        'se è vuoto (accanto, i pianeti che vi transitano, che per Valente ricevono); Eros e Ananke no, Pingree li espunge. Con l\'ora di nascita, anche il mese, il ' +
        'giorno e l\'ora di Valente (IV.28-29, che cita la scuola di Ermeia): il mese dal luminare di ' +
        'transito a quello natale, contato alla lettera, sicché arretra; il giorno dai giorni passati ' +
        'dalla nascita; le ore a due a due dall\'ora natale; a parte, I TEMPI DI VALENTE (V.4), le regole sue: i mesi in cui il Sole ' +
        'passa nei segni degli anni, nei quadrati e negli opposti, il giorno contato dall\'Ascendente, e il mese e il ' +
        'giorno del «re»; non fonderli con quelli di IV.28-29, che danno segni diversi. Vuole i dati di nascita come ' +
        "compute_natal_chart. OMETTI at_date per adesso: la data corrente la mette il server. Senza ora " +
        "di nascita restano i corpi: niente Ascendente, cuspidi, Parte di Fortuna né signore dell'anno. " +
        "Lilly stesso dice che le profezioni senza direzioni valgono poco (p. 719): non dire che cosa " +
        "porterà l'anno, e non fondere le due scuole in un verdetto solo.",
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe("Ora di nascita locale, formato HH:mm. Ometti se ignota: si perdono Ascendente e cuspidi."),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Luogo di nascita, identificatore GeoNames da search_location. Alternativo alla terna di coordinate.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine di nascita, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine di nascita, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA della nascita. Obbligatorio se non usi location_id.'),
        at_date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(
            "Il giorno di cui si vogliono le profezioni, YYYY-MM-DD, nel fuso di nascita. OMETTILO per " +
              'adesso, invece di scrivere una data che credi corrente.',
          ),
        at_time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe("Ora del giorno chiesto, HH:mm. Conta a ridosso del ritorno del Sole o di un cambio di mese, e per il giorno e l'ora di Valente, che cambiano con l'ora."),
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe('Il sistema delle cuspidi radicali che si profettano. Default: placidus; Lilly usa regiomontano.'),
        directions: z
          .boolean()
          .optional()
          .describe(
            "Aggiunge le profezioni dirette di Lilly (pp. 718-725): i cinque luoghi ilegiaci diretti ai " +
              "promittori che incontrano nell'anno, coi giorni dal ritorno del Sole (30° = 365 g 5 h 49 m). " +
              'Chiedile solo se servono: sono decine di righe. Lilly le usa per trovare mese e giorno di ' +
              "un effetto già indicato dalle direzioni del tema (p. 719), non per predire da sole.",
          ),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe('compact (default): tabella densa. json: tema e profezioni completi.'),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const options: ChartOptions = {};
        if (args.house_system) options.houseSystem = args.house_system;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        const chart = computeNatalChart(birth, options);

        const moment = transitMoment(
          { transit_date: args.at_date, transit_time: args.at_time },
          place.timezone,
        );
        const profections = computeProfections(chart, moment, {
          ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
          directions: args.directions ?? false,
        });

        if (args.format === 'json') return ok(JSON.stringify({ chart, profections }, null, 2));
        const header = place.label ? `Luogo di nascita: ${place.label}\n` : '';
        return ok(header + formatProfectionsCompact(chart, profections));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputePrimaryDirections(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_primary_directions',
    {
      title: 'Calcola le direzioni primarie di Lilly o di Morin',
      description:
        'Calcola le direzioni primarie come le insegna Lilly (Christian Astrology 1647): l\'Ascendente ' +
        'per ascensioni oblique sotto la latitudine di nascita, il Medio Cielo per ascensioni rette (p. 709, da ' +
        'Tolomeo), ai promittori dello speculum (pp. 509-515: i sette con gli aspetti tolemaici destri e ' +
        'sinistri, antiscia e contrantiscia, l\'inizio dei termini, le cuspidi, i corpi dei Nodi e la Parte di Fortuna; senza latitudine, e ' +
        'senza gli aspetti di Keplero e le stelle fisse, che Lilly ha). Ogni ' +
        "direzione ha l'arco in gradi d'equatore e gli anni dalla nascita nelle TRE misure che Lilly riferisce e " +
        'che divergono: Tolomeo (1° l\'anno), Naibod (59\'8", quella che Lilly preferisce) e Magini (il moto ' +
        'del Sole del giorno di nascita), più quella di Placido (i giorni che il Sole impiega a crescere ' +
        "dell'arco in ascensione retta); riportale come misure distinte, non sceglierne una in silenzio. Sole e " +
        'Luna non si dirigono, perché Lilly non ne insegna il metodo. Vuole i dati di nascita CON l\'ora: ' +
        "senza, è un errore, e non va inventata. Un errore di pochi minuti sull'ora sposta le direzioni di " +
        'anni (Lilly, p. 652): dillo. Lilly usa le direzioni per il tempo di ciò che il tema promette, non per ' +
        'predire un evento: non dire che cosa accadrà. Con school=morin, solo se chi scrive nomina Morin, ' +
        'quelle di Astrologia Gallica (1661, libro XXII) che si compiono in un anno, da un ritorno del Sole ' +
        'al seguente (year): venti significatori (le cuspidi, i sette pianeti, la Parte di Fortuna), dirette e ' +
        'converse, con latitudine e senza, con la sola misura di Naibod. Le due scuole non si mescolano, e per ' +
        'Morin una direzione conta solo se la rivoluzione solare di quell\'anno concorda: compute_return con ' +
        'school=morin.',
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .describe("Ora di nascita locale, formato HH:mm. Obbligatoria: si dirigono gli angoli."),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Luogo di nascita, identificatore GeoNames da search_location. Alternativo alla terna di coordinate.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine di nascita, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine di nascita, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA della nascita. Obbligatorio se non usi location_id.'),
        max_arc: z
          .number()
          .min(1)
          .max(180)
          .optional()
          .describe("Fin dove dirigere, in gradi d'equatore (circa un anno per grado). Default 90. Non con school=morin."),
        school: z
          .enum(['lilly', 'morin'])
          .optional()
          .describe('La scuola. Default: lilly. Non sceglierla tu: morin solo se chi scrive lo nomina.'),
        year: z
          .number()
          .int()
          .optional()
          .describe(
            "Solo con school=morin: l'anno della rivoluzione solare che apre il periodo. OMETTILO per l'anno corrente.",
          ),
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe('Il sistema delle cuspidi usate come promittori. Default: placidus; Lilly usa regiomontano.'),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe('compact (default): tabella densa. json: tema e direzioni completi.'),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          time: args.time,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.clock !== undefined) birth.clock = args.clock;

        const options: ChartOptions = {};
        if (args.house_system) options.houseSystem = args.house_system;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        const chart = computeNatalChart(birth, options);
        if (args.school === 'morin') {
          if (args.max_arc !== undefined) {
            return fail('max_arc vale con Lilly: le direzioni di Morin si chiedono per anno, con year.');
          }
          const anno = args.year ?? Number(currentMoment(place.timezone).date.slice(0, 4));
          const morin = computeMorinDirections(
            chart,
            anno,
            context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {},
          );
          if (args.format === 'json') return ok(JSON.stringify({ chart, morinDirections: morin }, null, 2));
          return ok((place.label ? `Luogo di nascita: ${place.label}\n` : '') + formatMorinDirectionsCompact(chart, morin));
        }
        if (args.year !== undefined) {
          return fail('year vale con school=morin: le direzioni di Lilly si chiedono per arco, con max_arc.');
        }
        const directions = computePrimaryDirections(chart, {
          ...(args.max_arc !== undefined ? { maxArc: args.max_arc } : {}),
          ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
        });

        if (args.format === 'json') return ok(JSON.stringify({ chart, directions }, null, 2));
        const header = place.label ? `Luogo di nascita: ${place.label}\n` : '';
        return ok(header + formatPrimaryDirectionsCompact(chart, directions));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputePlacidus(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_placidus',
    {
      title: 'Calcola le direzioni secondarie o le progressioni di Placido',
      description:
        'Placido de Titi, Tabulae primi mobilis (1657), a un giorno della vita. kind=secondary: la direzione ' +
        'secondaria (canone XXXIX), la figura di un giorno dopo la nascita per anno di vita, coi cardini del ' +
        "cielo di quell'istante nel luogo di nascita (pp. 66-67). kind=progression: le progressioni (canone XL), " +
        'dalla lunazione degli anni compiuti la Luna avanza di 32°30\' per mese, e la figura è il cielo ' +
        'dell\'istante in cui vi arriva (p. 62). NON sono le ' +
        'progressioni secondarie dei programmi moderni, che progrediscono gli angoli per arco solare: qui i ' +
        'cardini sono quelli del cielo dell\'istante, e fanno un giro in un anno di vita. Entrambe danno le ' +
        'familiarità (aspetti tolemaici e paralleli di declinazione) dei luminari, e nelle secondarie dei ' +
        'cardini, coi sette del natale (ciascun luminare anche col proprio luogo natale) e della figura mobile; il ' +
        'parallelo vale dalla stessa parte dell\'equatore e da parti opposte, e la risposta li distingue. Danno ' +
        'l\'arco dall\'esatto e il giorno della vita in cui ' +
        "si compie, SENZA orbita, perché Placido non ne dà: non inventarne una. OMETTI at_date per adesso: la " +
        'data corrente la mette il server. Vuole i dati di nascita come compute_natal_chart; senza ora le ' +
        'secondarie non hanno cardini. Non dire che cosa accadrà.',
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe('Ora di nascita locale, formato HH:mm. Ometti se ignota: le secondarie restano senza cardini.'),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Luogo di nascita, identificatore GeoNames da search_location. Alternativo alla terna di coordinate.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine di nascita, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine di nascita, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA della nascita. Obbligatorio se non usi location_id.'),
        kind: z.enum(['secondary', 'progression']).describe('secondary: un giorno per anno. progression: una lunazione per anno.'),
        at_date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe('Il giorno della vita, YYYY-MM-DD nel fuso di nascita. OMETTILO per adesso.'),
        at_time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe("Ora del giorno chiesto, HH:mm. Nelle secondarie conta: i cardini fanno un grado ogni giorno e mezzo di vita."),
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe('Sistema di case della figura secondaria. Default: placidus.'),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe('compact (default): tabella densa. json: tema e risultato completi.'),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const options: ChartOptions = {};
        if (args.house_system) options.houseSystem = args.house_system;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        const chart = computeNatalChart(birth, options);
        const moment = transitMoment({ transit_date: args.at_date, transit_time: args.at_time }, place.timezone);
        const header = place.label ? `Luogo di nascita: ${place.label}\n` : '';

        if (args.kind === 'secondary') {
          const secondary = computePlacidusSecondary(chart, moment, options);
          if (args.format === 'json') return ok(JSON.stringify({ chart, secondary }, null, 2));
          return ok(header + formatPlacidusSecondaryCompact(chart, secondary));
        }
        const progression = computePlacidusProgression(
          chart,
          moment,
          context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {},
        );
        if (args.format === 'json') return ok(JSON.stringify({ chart, progression }, null, 2));
        return ok(header + formatPlacidusProgressionCompact(chart, progression));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeComposite(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_composite',
    {
      title: 'Calcola il composito dei punti medi di due temi',
      description:
        'Il composito di Robert Hand (Planets in Composite, 1975) fra due nascite: di ogni coppia di punti ' +
        'uguali il punto medio più vicino, e il più lontano accanto quando i due distano più di 150° (p. 12) o, ' +
        'per Mercurio e Venere, quando i due Soli lo fanno; il Medio Cielo composito come cuspide della decima, ' +
        'e le case alla latitudine geocentrica di dove la coppia vive (p. 15), Koch se non chiedi altro; ' +
        "l'Ascendente medio come punto a sé, che non è la cuspide della prima. Un'opposizione fra Sole, Mercurio " +
        'e Venere nel composito va letta come una congiunzione (Hand). Le case vogliono la residenza: chiedila, ' +
        'non usare uno dei luoghi di nascita al suo posto. Gli aspetti sono fra punti medi fermi, senza verso, ' +
        'con la convenzione delle orbite indicata (Hand non ne dà). Per il confronto dei due temi c\'è ' +
        'compute_synastry, e per il tema di relazione di Davison compute_davison. Il ' +
        'composito descrive la relazione come una carta, non dice se funzionerà.',
      inputSchema: {
        ...COPPIA_SCHEMA,
        partner_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional().describe('Seconda nascita: ora locale, HH:mm. Senza, niente angoli né case.'),
        residence_location_id: z.number().int().optional().describe('Dove la coppia vive, da search_location: dà le case. FACOLTATIVO.'),
        residence_latitude: z.number().min(-90).max(90).optional().describe('In alternativa: la sola latitudine della residenza.'),
        house_system: z.enum(HOUSE_SYSTEMS).optional().describe('Sistema delle case del composito. Default: koch, quello degli esempi di Hand.'),
        minor_aspects: z.boolean().optional().describe('Includi anche gli aspetti minori. Default: false.'),
        ...ORB_CONVENTION_SCHEMA,
        format: z.enum(['compact', 'json']).optional().describe('compact (default): tabella densa. json: i due temi e il composito.'),
      },
    },
    async (args) => {
      try {
        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false };
        if (args.orb_convention) options.orbConvention = args.orb_convention;
        const temi = dueTemi(args, context, options);
        if ('error' in temi) return fail(temi.error);
        const { primo: temaA, secondo: temaB, luoghi } = temi;

        let residenza: { latitude: number; label?: string } | undefined;
        if (args.residence_location_id !== undefined) {
          const r = resolvePlace({ location_id: args.residence_location_id }, context);
          if ('error' in r) return fail(`Residenza: ${r.error}`);
          residenza = { latitude: r.latitude, ...(r.label ? { label: r.label } : {}) };
        } else if (args.residence_latitude !== undefined) {
          residenza = { latitude: args.residence_latitude };
        }

        const composite = computeComposite(temaA, temaB, {
          ...(residenza ? { residence: { latitude: residenza.latitude } } : {}),
          houseSystem: args.house_system ?? 'koch',
          ...(args.orb_convention ? { orbConvention: args.orb_convention } : {}),
          minorAspects: args.minor_aspects ?? false,
        });
        if (args.format === 'json') return ok(JSON.stringify({ charts: [temaA, temaB], composite }, null, 2));
        const header =
          intestazioneDellaCoppia(luoghi) +
          (residenza?.label ? `Residenza: ${residenza.label}\n` : '');
        return ok(header + formatCompositeCompact(temaA, temaB, composite));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeDavison(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_davison',
    {
      title: 'Calcola il tema di relazione di Davison fra due nascite',
      description:
        'Il tema di relazione di Ronald C. Davison (Synastry, 1983, cap. 9): una carta vera, il cielo di un ' +
        'istante e di un luogo, non punti medi come il composito di compute_composite. L\'istante è il punto ' +
        'medio fra le due nascite (p. 246), il luogo la media aritmetica delle due latitudini e delle due ' +
        'longitudini (p. 247), che può cadere in mare; poi l\'ora si sposta perché il Medio Cielo cada sul ' +
        'punto medio dei due Medi Cieli natali, quello più vicino al Medio Cielo dell\'istante medio (p. 247). ' +
        'La risposta dà i passi (luogo medio, istante medio, Medio Cielo voluto, minuti di correzione) e la ' +
        'figura: corpi, case di Placido (il sistema di Davison) se non chiedi altro, aspetti. Con un\'ora di ' +
        'nascita ignota non c\'è correzione e la figura non ha case: non inventare un\'ora per averle. Il luogo ' +
        'medio non è un luogo da cercare con search_location. Il tema descrive la relazione come una carta, ' +
        'non dice se funzionerà.',
      inputSchema: {
        ...COPPIA_SCHEMA,
        partner_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional().describe('Seconda nascita: ora locale, HH:mm. Senza, niente correzione né case.'),
        house_system: z.enum(HOUSE_SYSTEMS).optional().describe('Sistema delle case della figura. Default: placidus, quello di Davison.'),
        minor_aspects: z.boolean().optional().describe('Includi anche gli aspetti minori. Default: false.'),
        ...ORB_CONVENTION_SCHEMA,
        format: z.enum(['compact', 'json']).optional().describe('compact (default): tabella densa. json: i due temi e il tema di Davison.'),
      },
    },
    async (args) => {
      try {
        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false };
        if (args.orb_convention) options.orbConvention = args.orb_convention;
        if (args.house_system) options.houseSystem = args.house_system;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        const temi = dueTemi(args, context, options);
        if ('error' in temi) return fail(temi.error);
        const { primo: temaA, secondo: temaB, luoghi } = temi;

        const davison = computeDavison(temaA, temaB, options);
        if (args.format === 'json') return ok(JSON.stringify({ charts: [temaA, temaB], davison }, null, 2));
        return ok(intestazioneDellaCoppia(luoghi) + formatDavisonCompact(temaA, temaB, davison));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerComputeSynastry(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_synastry',
    {
      title: 'Confronta due temi: la sinastria',
      description:
        'Due temi a confronto, in due scuole accanto: riportale separate, non fonderle in un verdetto. TOLOMEO ' +
        '(Tetrabiblos IV.5): le quattro coppie di luminari dei due temi (Sole-Sole, Luna-Luna, e in scambio ' +
        'Sole-Luna) per segno, armoniche (trigono, sestile), disarmoniche (quadrato, opposizione) o disgiunte, e i ' +
        'pianeti che guardano i luminari per segno; Tolomeo parla di marito e moglie, qui ci sono il primo e il ' +
        'secondo tema: chi è chi lo sai tu dalla domanda, non presumerlo. TOLOMEO, L\'AMICIZIA E L\'INIMICIZIA (IV.7), per ' +
        'qualunque rapporto: Sole, Luna, Ascendente e Parte di Fortuna dei due temi per segno, i luoghi scambiati, ' +
        'e se «tutti o i più» vanno da una parte; se non lo dice, non dirlo tu. DAVISON (Synastry, 1983, p. 97): gli aspetti ' +
        "fra i punti dei due temi e i corpi di ciascuno nelle case dell'altro, con orbite 3° ai maggiori, +2° coi " +
        'luminari, 1°30\' ai minori; si cambiano con orb_major, orb_luminary_bonus, orb_minor, solo se chi chiede ' +
        'lo vuole, e la risposta dice se escono da Davison. Vuole le due nascite; senza ora la Luna e le case ' +
        "sono incerte o assenti. Non dire se la relazione funzionerà né dare un punteggio di compatibilità.",
      inputSchema: {
        ...COPPIA_SCHEMA,
        minor_aspects: z.boolean().optional().describe('Includi i minori di Davison: semisestile, semiquadrato, sesquiquadrato, quinconce.'),
        orb_major: z.number().min(0).max(15).optional().describe('Orbita dei cinque maggiori. Default 3 (Davison: due o tre).'),
        orb_luminary_bonus: z.number().min(0).max(15).optional().describe('Gradi in più coi luminari. Default 2 (Davison: uno o due).'),
        orb_minor: z.number().min(0).max(15).optional().describe('Orbita dei minori. Default 1,5 (Davison).'),
        format: z.enum(['compact', 'json']).optional().describe('compact (default): tabella densa. json: i due temi e la sinastria.'),
      },
    },
    async (args) => {
      try {
        const options: ChartOptions = {};
        const temi = dueTemi(args, context, options);
        if ('error' in temi) return fail(temi.error);
        const { primo: temaA, secondo: temaB, luoghi } = temi;
        const synastry = computeSynastry(temaA, temaB, {
          orbs: {
            ...(args.orb_major !== undefined ? { major: args.orb_major } : {}),
            ...(args.orb_luminary_bonus !== undefined ? { luminaryBonus: args.orb_luminary_bonus } : {}),
            ...(args.orb_minor !== undefined ? { minor: args.orb_minor } : {}),
          },
          minorAspects: args.minor_aspects ?? false,
        });
        if (args.format === 'json') return ok(JSON.stringify({ charts: [temaA, temaB], synastry }, null, 2));
        return ok(intestazioneDellaCoppia(luoghi) + formatSynastryCompact(temaA, temaB, synastry));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/**
 * L'istante del transito.
 *
 * Senza `transit_date` vale adesso, e la data la mette il server: è la sola
 * fonte che la sappia davvero. Con un giorno ma senza ora decide il motore,
 * che ripiega su mezzogiorno e lo dichiara fra le avvertenze.
 */
export function transitMoment(
  args: {
    transit_date?: string | undefined;
    transit_time?: string | undefined;
    transit_timezone?: string | undefined;
  },
  birthTimezone: string,
): TransitMoment {
  const timezone = args.transit_timezone ?? birthTimezone;

  if (args.transit_date === undefined) {
    const now = currentMoment(timezone);
    return args.transit_time ? { ...now, time: args.transit_time } : now;
  }

  const moment: TransitMoment = { date: args.transit_date, timezone };
  if (args.transit_time !== undefined) moment.time = args.transit_time;
  return moment;
}

export function registerComputeSky(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_sky',
    {
      title: 'Calcola il cielo di un istante',
      description:
        'Calcola dove sono i pianeti in un dato momento e che aspetti formano fra loro, ' +
        'senza riferirli a nessuna nascita. USA QUESTO TOOL quando non c\'è un tema natale: ' +
        '"dov\'è la Luna adesso", "in che segno è Marte", "quando è il prossimo plenilunio". ' +
        'Se invece una data di nascita c\'è, e la domanda è che cosa il cielo tocchi di quella ' +
        'persona, il tool giusto è compute_transits: senza un tema non esistono transiti, ' +
        'esiste solo il cielo. Non chiamare questo tool inventando una nascita. Se chi scrive ' +
        'pone una domanda da giudicare con l\'astrologia oraria («otterrò il lavoro?»), il tool ' +
        'giusto è compute_horary, che erige la figura col metodo di Lilly. ' +
        'OMETTI date per adesso: la data corrente la mette il server, tu non la sai. ' +
        'Il luogo è FACOLTATIVO perché le posizioni nello zodiaco sono le stesse ovunque ' +
        'sulla Terra: indicalo solo se ti servono Ascendente e case, e non inventarlo mai. ' +
        "Restano dati astronomici: l'interpretazione, se richiesta, spetta a te.",
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe('Giorno, formato YYYY-MM-DD. OMETTILO per adesso, invece di scrivere una data che credi corrente.'),
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe(
            "Ora, formato HH:mm. Se la ometti vale mezzogiorno: nell'arco della giornata " +
              'solo la Luna si sposta sensibilmente, ma assi e case non verranno calcolati.',
          ),
        timezone: z
          .string()
          .optional()
          .describe(
            'Fuso IANA in cui leggere e scrivere l\'istante. Default: quello della località ' +
              'se ne indichi una, altrimenti UTC. Non cambia il cielo, solo come lo si data.',
          ),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Luogo da cui si guarda, da search_location. Facoltativo: serve solo ad assi e case.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord. Va insieme a longitude.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine, positiva a Est. Va insieme a latitude.'),
        ...ZODIAC_SCHEMA,
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe('Sistema di domificazione. Default: placidus. Ha effetto solo con un luogo.'),
        minor_aspects: z
          .boolean()
          .optional()
          .describe(MINOR_ASPECTS_TEXT),
        ...ORB_CONVENTION_SCHEMA,
        dignity_school: z
          .enum(DIGNITY_SCHOOLS)
          .optional()
          .describe(
            'Le dignità di una scuola nominata per i corpi dell\'istante: lilly (con le condizioni ' +
              'dell\'istante e il conto delle fortezze, che per case, ora planetaria e Parte di Fortuna ' +
              'vogliono luogo e ora), tolomeo, bonatti, valente; le stesse di dignity_school in ' +
              'compute_natal_chart. Ometti se non è chiesta l\'astrologia tradizionale: senza, il cielo non ' +
              'porta dignità. Per una domanda oraria usa compute_horary, che sceglie Lilly da sé. Solo ' +
              'nello zodiaco tropicale.',
          ),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe('compact (default): tabella densa. json: oggetto completo.'),
      },
    },
    async (args) => {
      try {
        const observation = resolveObservation(args, context);
        if ('error' in observation) return fail(observation.error);

        const timezone = args.timezone ?? observation.timezone ?? 'UTC';
        const moment = skyMoment(args, timezone);

        const zodiaco = zodiacOptions(args);
        if ('error' in zodiaco) return fail(zodiaco.error);

        const options: SkyOptions = { minorAspects: args.minor_aspects ?? false, ...zodiaco };
        if (args.orb_convention) options.orbConvention = args.orb_convention;
        if (args.house_system) options.houseSystem = args.house_system;
        if (args.dignity_school) options.dignitySchool = args.dignity_school;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        if (observation.place) options.place = observation.place;

        const sky = computeSky(moment, options);

        if (args.format === 'json') {
          return ok(JSON.stringify(sky, null, 2));
        }

        const header = observation.label ? `Luogo: ${observation.label}\n` : '';
        return ok(header + formatSkyCompact(sky));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/** I corpi di cui si può chiedere il corso: i sette, che sono quelli che le due Lune vuote sanno leggere. */
const CORPI_DEL_CORSO = ['luna', 'sole', 'mercurio', 'venere', 'marte', 'giove', 'saturno'] as const;

export function registerFindSignCourse(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'find_sign_course',
    {
      title: 'Il corso di un corpo fino al cambio di segno',
      description:
        'Elenca che cosa fa un corpo dall\'istante dato finché non cambia segno: gli aspetti tolemaici ' +
        'esatti coi sette pianeti, ciascuno con chi si avvicina, le stazioni, l\'ingresso nel segno dopo; da ' +
        'che cosa si sta separando; e, per tutti, la Luna vuota di corso in due letture nominate, la moderna ' +
        '(nessun aspetto esatto fino al cambio di segno) e quella di Lilly (p. 112: adesso non applica a nessuno ' +
        'entro le orbite), che possono divergere. USA QUESTO TOOL per «la Luna è vuota di corso?», ' +
        '«a che cosa applica la Luna?», «quando Marte cambia segno?». Non serve una nascita né un luogo: il ' +
        'corso è lo stesso ovunque. Per un calendario di giorni con le ore planetarie usa find_election_hours; ' +
        'per una domanda oraria compute_horary, che il corso lo contiene già. OMETTI date e time per adesso. ' +
        'Il risultato dice quando, non che cosa significhi.',
      inputSchema: {
        body: z
          .enum(CORPI_DEL_CORSO)
          .optional()
          .describe('Il corpo di cui seguire il corso. Default: luna.'),
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe('Giorno di partenza, YYYY-MM-DD. OMETTILO per adesso.'),
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe('Ora di partenza, HH:mm. OMETTILA per adesso; con una date senza time vale mezzogiorno.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso IANA in cui leggere l\'istante e scrivere gli eventi. Default: UTC, o quello della località.'),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Facoltativo: serve solo a prendere il fuso della località, il corso non dipende dal luogo.'),
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe('compact (default): elenco denso. json: oggetto completo.'),
      },
    },
    async (args) => {
      try {
        let timezone = args.timezone;
        if (!timezone && args.location_id !== undefined) {
          const observation = resolveObservation({ location_id: args.location_id }, context);
          if ('error' in observation) return fail(observation.error);
          timezone = observation.timezone;
        }
        const zona = timezone ?? 'UTC';
        const istante = resolveTime(skyMoment(args, zona)).time.julianDayUT;
        const corso = findSignCourse(istante, args.body ?? 'luna', {
          timezone: zona,
          ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
        });
        if (args.format === 'json') return ok(JSON.stringify(corso, null, 2));
        return ok(formatSignCourseCompact(corso));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/** I parametri di una domanda, gli stessi per i dati e per il disegno. */
const HORARY_SCHEMA = {
  question_house: z
    .number()
    .int()
    .min(1)
    .max(12)
    .describe('La casa del quesito, 1-12, contata dall\'Ascendente o da derived_from.'),
  derived_from: z
    .number()
    .int()
    .min(1)
    .max(12)
    .optional()
    .describe('Per le case derivate: la casa da cui contare question_house. Ometti altrimenti.'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe('Giorno della domanda, YYYY-MM-DD. OMETTILO per adesso.'),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .optional()
    .describe(
      "Ora della domanda, HH:mm. OMETTILA per adesso. Con una date passata è obbligatoria: " +
        "senza l'ora la figura non ha case.",
    ),
  timezone: z
    .string()
    .optional()
    .describe("Fuso IANA dell'istante. Default: quello della località, se viene da search_location."),
  location_id: z.number().int().optional().describe('Dove si trova chi chiede, da search_location.'),
  latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord. Con longitude.'),
  longitude: z.number().min(-180).max(180).optional().describe('Longitudine, positiva a Est. Con latitude.'),
};

/** Erige la figura di una domanda, o dice che cosa manca. */
function erigiOraria(
  args: z.infer<z.ZodObject<typeof HORARY_SCHEMA>>,
  context: ToolContext,
): { horary: HoraryLilly; label: string | undefined } | { error: string } {
  const observation = resolveObservation(
    args,
    context,
    'senza luogo la figura non ha case, e la domanda non ha un significatore',
  );
  if ('error' in observation) return { error: observation.error };
  if (!observation.place) {
    return {
      error:
        'Il tema orario vuole il luogo in cui si trova chi chiede: indica location_id (da ' +
          'search_location) oppure latitude e longitude. Non inventarlo: chiedilo.',
    };
  }
  if (args.date !== undefined && args.time === undefined) {
    return {
      error:
        "Con una date va indicata anche time: senza l'ora della domanda la figura non ha case. " +
          "Per l'istante presente ometti tutte e due.",
    };
  }
  const timezone = args.timezone ?? observation.timezone ?? 'UTC';
  const question: HoraryQuestion = { house: args.question_house };
  if (args.derived_from !== undefined) question.derivedFrom = args.derived_from;

  const horary = computeHoraryLilly(skyMoment(args, timezone), observation.place, {
    question,
    ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
  });
  return { horary, label: observation.label };
}

export function registerComputeHorary(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'compute_horary',
    {
      title: 'Erige il tema orario di una domanda, secondo Lilly',
      description:
        "Erige la figura dell'istante in cui una domanda viene posta e la analizza col metodo " +
        'di William Lilly (Christian Astrology, 1647): significatori, modi della perfezione ' +
        '(congiunzione, aspetto, traslazione, collezione) e impedimenti (proibizione, ' +
        'frustrazione, refranazione) con la pagina del libro e, per congiunzione e aspetto, le condizioni ' +
        'di qualità di p. 125 e per la collezione quelle di p. 446 (righe «Qualità»), aspetti fra significatori già in ' +
        'orbita che si compiono oltre il segno (a parte, e non fra le perfezioni), raggi dei sette alle cuspidi (p. 208) e alla Parte di Fortuna (p. 145), ' +
        'aspetti nei segni di ascensione lunga o breve (p. 92; a sud la lista rovesciata, calcolata col criterio di p. 754, ' +
        'e lo dice un avviso), accanto all\'aspetto e mai al suo posto, ' +
        'considerazioni prima del giudizio, ' +
        'la figura col conto delle fortezze, il corso dei significatori. USA QUESTO TOOL quando ' +
        'chi scrive pone una domanda da giudicare con l\'astrologia oraria: «otterrò il lavoro?», ' +
        '«dov\'è l\'anello?», «tornerà?». Non per il cielo di un momento senza domanda ' +
        '(compute_sky), non per una nascita (compute_natal_chart). ' +
        'La CASA DEL QUESITO la scegli tu dalla domanda, come la sceglieva Lilly: la 7 per il ' +
        'partner o la controparte, la 10 per il lavoro e la carriera, la 2 per i beni mobili, la ' +
        '3 per fratelli e brevi viaggi, la 5 per i figli, la 11 per gli amici e le speranze; per ' +
        'le persone della persona usa le case derivate (il partner del fratello è house 7 con ' +
        'derived_from 3). Se la domanda non indica con chiarezza una casa, chiedilo prima di ' +
        'chiamare il tool. Sulle questioni mediche, legali e finanziarie ricorda a chi chiede che ' +
        'la lettura non sostituisce il parere di professionisti. ' +
        "OMETTI date e time per l'istante presente: la figura si erige quando la domanda è " +
        "posta, e l'ora corrente la mette il server, tu non la sai. Il LUOGO È OBBLIGATORIO, " +
        'perché senza non ci sono case: è dove si trova chi chiede; non inventarlo, chiedilo o ' +
        'cercalo con search_location. Il risultato non dice se la cosa avverrà: il giudizio, ' +
        'attribuito a Lilly, lo fa chi legge, e il prompt lettura_oraria porta le istruzioni.',
      inputSchema: {
        ...HORARY_SCHEMA,
        format: z
          .enum(['compact', 'json'])
          .optional()
          .describe('compact (default): tabella densa. json: oggetto completo.'),
      },
    },
    async (args) => {
      try {
        const eretto = erigiOraria(args, context);
        if ('error' in eretto) return fail(eretto.error);
        const { horary, label } = eretto;
        if (args.format === 'json') return ok(JSON.stringify(horary, null, 2));
        const header = label ? `Luogo: ${label}\n` : '';
        return ok(header + formatHoraryCompact(horary));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/**
 * L'istante del cielo.
 *
 * Senza `date` vale adesso, e la data la mette il server: è la sola fonte che
 * la sappia davvero.
 */
function skyMoment(
  args: { date?: string | undefined; time?: string | undefined },
  timezone: string,
): SkyMoment {
  if (args.date === undefined) {
    const now = currentMoment(timezone);
    return args.time ? { ...now, time: args.time } : now;
  }

  const moment: SkyMoment = { date: args.date, timezone };
  if (args.time !== undefined) moment.time = args.time;
  return moment;
}

/**
 * Il punto di osservazione, che può non esserci.
 *
 * A differenza della nascita, qui il luogo non è un requisito ma un'aggiunta:
 * senza, il risultato è comunque completo. Mezzo luogo invece è un errore,
 * perché una coordinata sola metterebbe l'osservatore su un meridiano
 * arbitrario.
 *
 * `senzaLuogo` è ciò che si perde omettendolo, e cambia con lo strumento: il
 * cielo resterebbe senza Ascendente, i transiti senza gli assi dell'istante.
 * Dirlo per esteso è il modo di far scegliere un agente invece di fargli
 * indovinare un luogo pur di riprovare. `prefisso` serve allo stesso scopo:
 * nei transiti i parametri si chiamano `transit_latitude` e
 * `transit_longitude`, e un errore che nominasse gli altri manderebbe a
 * correggere il campo sbagliato.
 */
function resolveObservation(
  args: {
    location_id?: number | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
  },
  context: ToolContext,
  senzaLuogo = 'il cielo si calcola lo stesso, senza Ascendente e senza case',
  prefisso = '',
): { place?: Place; timezone?: string; label?: string } | { error: string } {
  if (args.location_id !== undefined) {
    const place = resolvePlace({ location_id: args.location_id }, context);
    if ('error' in place) return place;

    const resolved: { place: Place; timezone: string; label?: string } = {
      place: { latitude: place.latitude, longitude: place.longitude },
      timezone: place.timezone,
    };
    if (place.label) resolved.label = place.label;
    return resolved;
  }

  const { latitude, longitude } = args;
  if (latitude === undefined && longitude === undefined) return {};

  if (latitude === undefined || longitude === undefined) {
    return {
      error:
        `Luogo incompleto: ${prefisso}latitude e ${prefisso}longitude vanno indicate insieme. ` +
        `Se il luogo non ti serve, omettile entrambe: ${senzaLuogo}.`,
    };
  }

  return { place: { latitude, longitude } };
}

/**
 * Il tetto alle righe, detto prima che l'agente lo incontri. Il numero si
 * legge dal motore, che è chi rifiuta.
 */
const TETTO_RIGHE =
  `Oltre ${MAX_READABLE_ROWS} righe la risposta è un errore e non un elenco tagliato: con la ` +
  'Luna fra i corpi resta sotto i tre mesi, e su archi di anni non chiedere gli aspetti minori. ';

const SKY_EVENT_KINDS = ['incontri', 'ingressi', 'stazioni'] as const;

export function registerFindSkyEvents(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'find_sky_events',
    {
      title: 'Trova che cosa succede in cielo',
      description:
        "Elenca che cosa accade in cielo nell'arco di tempo indicato, senza riferirlo a " +
        'nessuna nascita: gli INCONTRI fra due corpi (compresi noviluni e pleniluni, che ' +
        'sono la congiunzione e l\'opposizione fra Sole e Luna), gli INGRESSI nei segni e le ' +
        'STAZIONI, cioè quando un pianeta si ferma e inverte il moto. ' +
        'Sta a find_transit_passages come compute_sky sta a compute_transits: qui non c\'è ' +
        'nessuno a cui riferire gli eventi. Se hai i dati di nascita e la domanda riguarda ' +
        'quella persona, il tool giusto è find_transit_passages. ' +
        'OMETTI from per partire da oggi: la data corrente la mette il server. ' +
        'La Luna è esclusa per impostazione predefinita perché cambia segno ogni due giorni ' +
        'e mezzo: chiedila per nome in bodies se ti servono le lunazioni. ' +
        'Un ingresso non è sempre un progresso: un pianeta che retrograda rientra nel segno ' +
        'da cui era uscito, e i tre attraversamenti sono un passaggio solo. ' +
        TETTO_RIGHE +
        "Restano istanti astronomici, non eventi che accadranno a qualcuno.",
      inputSchema: {
        ...ZODIAC_SCHEMA,
        from: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe("Primo giorno dell'arco. OMETTILO per partire da oggi."),
        to: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(`Ultimo giorno. Default: un anno dopo l'inizio. Massimo ${MAX_RANGE_DAYS} giorni.`),
        timezone: z
          .string()
          .optional()
          .describe('Fuso IANA in cui leggere le date e gli istanti restituiti. Default: UTC.'),
        include: z
          .array(z.enum(SKY_EVENT_KINDS))
          .min(1)
          .optional()
          .describe(
            'Che cosa elencare. Default: tutto. Restringere accorcia la risposta quando ' +
              'la domanda riguarda una cosa sola, es. ["ingressi"].',
          ),
        bodies: z
          .array(z.string())
          .min(1)
          .optional()
          .describe(
            'Corpi da seguire, es. ["saturno", "nettuno"] oppure ["sole", "luna"] per le ' +
              'lunazioni. Default: tutti tranne la Luna. Restringere rende leggibile un arco lungo.',
          ),
        minor_aspects: z
          .boolean()
          .optional()
          .describe('Includi anche gli aspetti minori fra gli incontri. Default: false.'),
        format: z.enum(['compact', 'json']).optional().describe('compact (default) oppure json.'),
      },
    },
    async (args) => {
      try {
        const timezone = args.timezone ?? 'UTC';
        const range = passageRange({ ...args, timezone_range: timezone }, timezone);

        const durata =
          (Date.parse(`${range.to}T00:00:00Z`) - Date.parse(`${range.from}T00:00:00Z`)) / 86_400_000;
        if (durata > MAX_RANGE_DAYS) {
          return fail(
            `Arco di ${Math.round(durata)} giorni: il massimo è ${MAX_RANGE_DAYS}, cioè tre anni. ` +
              "Chiedi periodi più brevi, uno dopo l'altro, oppure restringi bodies.",
          );
        }

        const kinds = new Set<string>(args.include ?? SKY_EVENT_KINDS);

        const passageOptions: SkyPassageOptions = { minorAspects: args.minor_aspects ?? false };
        const zodiaco = zodiacOptions(args);
        if ('error' in zodiaco) return fail(zodiaco.error);

        // Solo gli eventi lo prendono: un incontro fra due corpi è una
        // differenza fra longitudini dello stesso istante, e l'ayanamsa le
        // sposta entrambe. Un ingresso invece è un confine, e i confini si
        // spostano di tutto l'ayanamsa.
        const eventOptions: SkyEventOptions = { ...zodiaco };
        if (context.ephemerisPath) {
          passageOptions.ephemerisPath = context.ephemerisPath;
          eventOptions.ephemerisPath = context.ephemerisPath;
        }
        if (args.bodies) {
          passageOptions.bodies = args.bodies as SkyPassageOptions['bodies'];
          eventOptions.bodies = args.bodies as SkyEventOptions['bodies'];
        }

        const incontri = kinds.has('incontri')
          ? findSkyPassages(range, passageOptions)
          : { passages: [], warnings: [], orbConvention: undefined };
        const ingressi = kinds.has('ingressi')
          ? findSignIngresses(range, eventOptions)
          : { ingresses: [], warnings: [] };
        const stazioni = kinds.has('stazioni')
          ? findStations(range, eventOptions)
          : { stations: [], warnings: [] };

        // Le tre ricerche attraversano gli stessi corpi: le avvertenze
        // uscirebbero identiche, e ripeterle non aggiunge niente.
        const warnings = [
          ...new Set([...incontri.warnings, ...ingressi.warnings, ...stazioni.warnings]),
        ];

        assertReadable(
          incontri.passages.length + ingressi.ingresses.length + stazioni.stations.length,
          range,
        );

        if (args.format === 'json') {
          return ok(
            JSON.stringify(
              {
                range,
                orbConvention: incontri.orbConvention,
                passages: incontri.passages,
                ingresses: ingressi.ingresses,
                stations: stazioni.stations,
                warnings,
              },
              null,
              2,
            ),
          );
        }

        const parti: string[] = [];
        // C'è solo se gli incontri sono stati chiesti, cioè quando servono.
        if (incontri.orbConvention) {
          parti.push(
            formatSkyPassagesCompact(incontri.passages, range, incontri.orbConvention, warnings),
          );
        }
        if (kinds.has('ingressi') || kinds.has('stazioni')) {
          parti.push(
            formatSkyEventsCompact(
              kinds.has('ingressi') ? ingressi.ingresses : null,
              kinds.has('stazioni') ? stazioni.stations : null,
              range,
              kinds.has('incontri') ? [] : warnings,
              zodiaco,
            ),
          );
        }

        return ok(parti.join('\n\n'));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}


export function registerFindElectionHours(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'find_election_hours',
    {
      title: 'Trova le ore planetarie e i vuoti di corso di un luogo',
      description:
        "Restituisce di che cosa è fatto il tempo in un luogo: le ORE PLANETARIE con il " +
        "pianeta che le regge, l'ASCENDENTE che sorge all'inizio di ciascuna, e i tratti in " +
        'cui la LUNA È VUOTA DI CORSO, cioè non perfeziona più alcun aspetto maggiore prima ' +
        'di cambiare segno. È il materiale dell\'elezione, la tecnica che sceglie QUANDO ' +
        'cominciare qualcosa: non riguarda nessuna nascita e non va confuso con i transiti. ' +
        'Il luogo è OBBLIGATORIO e senza alternative: alba e tramonto vengono da lì, e senza ' +
        'di loro non ci sono ore planetarie. Non inventarlo, chiedilo o cercalo con ' +
        'search_location. ' +
        'OMETTI from per partire da oggi: la data corrente la mette il server. ' +
        "Un'ora planetaria dura sessanta minuti soltanto agli equinozi: d'estate quelle " +
        'diurne si allungano e le notturne si accorciano. Il giorno planetario comincia ' +
        "all'alba, non a mezzanotte. " +
        'Il risultato NON contiene raccomandazioni e non è una classifica: dice quale pianeta ' +
        'regge un\'ora, non se quell\'ora sia buona per qualcosa. Se ti viene chiesto quando ' +
        "giocare, scommettere o comprare un biglietto della lotteria, queste ore non lo " +
        "dicono: l'esito di un sorteggio non dipende dal momento in cui lo si compra. " +
        'Su archi lunghi restringi con rulers: un mese intero sono più di settecento ore.',
      inputSchema: {
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Identificatore GeoNames da search_location. La via preferibile.'),
        latitude: z.number().min(-90).max(90).optional().describe('Alternativa a location_id.'),
        longitude: z.number().min(-180).max(180).optional().describe('Alternativa a location_id.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso IANA del luogo. Obbligatorio se non usi location_id.'),
        from: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe("Primo giorno dell'arco. OMETTILO per partire da oggi."),
        to: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(
            `Ultimo giorno. Default: lo stesso di from, cioè un giorno solo. ` +
              `Massimo ${MAX_ELECTION_DAYS} giorni, contando il primo e l'ultimo.`,
          ),
        bodies: z
          .array(z.string())
          .min(1)
          .optional()
          .describe(
            'Corpi il cui incontro toglie la Luna dal vuoto di corso. Default: i sei ' +
              'classici (Sole, Mercurio, Venere, Marte, Giove, Saturno), che è la regola ' +
              'nella forma in cui è nata. Aggiungere i pianeti moderni è una dottrina diversa.',
          ),
        rulers: z
          .array(z.string())
          .min(1)
          .optional()
          .describe(
            'Restringe l\'elenco alle ore rette da questi pianeti, es. ["giove", "venere"]. ' +
              'USALO quando l\'arco supera i due o tre giorni: un mese intero sono più di ' +
              'settecento ore, che non sono un calendario ma un muro di righe.',
          ),
        skip_moon_void: z
          .boolean()
          .optional()
          .describe(
            'Scarta le ore che un vuoto di corso attraversa. I vuoti restano elencati, ' +
              'perché sono la ragione per cui quelle ore mancano. È una scelta di chi ' +
              'chiede, non un consiglio del server.',
          ),
        format: z.enum(['compact', 'json']).optional().describe('compact (default) oppure json.'),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const from = args.from ?? currentMoment(place.timezone).date;
        const range: PassageRange = { from, to: args.to ?? from, timezone: place.timezone };

        // Estremi compresi, come li conta il motore: dal 10 gennaio al 10
        // febbraio sono trentadue giorni di ore planetarie, non trentuno.
        const durata =
          (Date.parse(`${range.to}T00:00:00Z`) - Date.parse(`${range.from}T00:00:00Z`)) / 86_400_000 + 1;
        if (durata > MAX_ELECTION_DAYS) {
          return fail(
            `Arco di ${Math.round(durata)} giorni: il massimo è ${MAX_ELECTION_DAYS}, ` +
              'perché ogni giorno porta ventiquattro ore planetarie. Chiedi periodi più brevi.',
          );
        }

        const options: ElectionOptions = {};
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        if (args.bodies) options.bodies = args.bodies as ElectionOptions['bodies'];
        if (args.rulers) options.rulers = args.rulers as ElectionOptions['rulers'];
        if (args.skip_moon_void) options.skipMoonVoid = true;

        const election = findElectionHours(
          range,
          { latitude: place.latitude, longitude: place.longitude },
          options,
        );

        if (args.format === 'json') {
          return ok(JSON.stringify(election, null, 2));
        }

        const intestazione = place.label ? `Luogo: ${place.label}\n` : '';
        return ok(`${intestazione}${formatElectionCompact(election)}`);
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerFindElectionMoments(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'find_election_moments',
    {
      title: "Guarda le regole di Ramesey per il momento di una faccenda",
      description:
        'Le elezioni di WILLIAM RAMESEY (Astrologie Restored, 1653, libro III): per una faccenda (un trasloco, un ' +
        'viaggio, un matrimonio, un accordo…) e una nascita, quali delle sue regole ogni momento di un arco NON ' +
        'osserva, ciascuna con la pagina: la casa e il pianeta della faccenda, i dieci impedimenti della Luna, ' +
        "l'Ascendente e gli angoli, la casa della faccenda nel tema di nascita. USALO quando chi scrive chiede quando " +
        'cominciare qualcosa e ha una nascita CON L\'ORA, che Ramesey pretende (p. 122): non inventarla. Per le ore ' +
        'planetarie di un luogo, senza una nascita, il tool è find_election_hours. ' +
        'I momenti sono in ordine di TEMPO e non di merito: il server non sceglie e non dà voti. Se ne proponi uno, di\' ' +
        'le regole che osserva e quelle che gli mancano; quasi nessun momento le osserva tutte, e Ramesey chiede di ' +
        'osservarne quante si può (p. 125). Non promettere un esito, e una scadenza vera viene prima del cielo. ' +
        'Non c\'è una faccenda per le cure, le cause, i prestiti o il gioco: non ripiegare su un\'altra. ' +
        'Il luogo dove si comincia (election_…) è OBBLIGATORIO e può non essere quello di nascita: chiedilo. ' +
        'Un arco lungo dà centinaia di righe: restringi con from_time, to_time e min_minutes.',
      inputSchema: {
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Data di nascita locale, YYYY-MM-DD.'),
        time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).describe('Ora di nascita locale, HH:mm. Obbligatoria.'),
        clock: orologio(),
        location_id: z.number().int().optional().describe('Luogo di nascita, da search_location.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine di nascita, se non usi location_id.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine di nascita.'),
        timezone: z.string().optional().describe('Fuso IANA della nascita, se non usi location_id.'),
        matter: z
          .enum(ELECTION_MATTERS.map((m) => m.id) as [string, ...string[]])
          .describe(`La faccenda: ${ELECTION_MATTERS.map((m) => `${m.id} (${m.title.toLowerCase()})`).join('; ')}.`),
        election_location_id: z.number().int().optional().describe('Dove si comincia, da search_location.'),
        election_latitude: z.number().min(-90).max(90).optional().describe('Alternativa a election_location_id.'),
        election_longitude: z.number().min(-180).max(180).optional().describe('Alternativa a election_location_id.'),
        election_timezone: z.string().optional().describe('Fuso IANA di dove si comincia, se non usi election_location_id.'),
        from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Primo giorno dell'arco. OMETTILO per partire da oggi."),
        to: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(`Ultimo giorno. Default: lo stesso di from. Massimo ${MAX_ELECTION_MOMENTS_DAYS} giorni.`),
        from_time: z.string().regex(/^\d{2}:\d{2}$/).optional().describe('Le ore del giorno da guardare: da, es. 08:00.'),
        to_time: z.string().regex(/^\d{2}:\d{2}$/).optional().describe('Le ore del giorno da guardare: fino a, es. 20:00.'),
        min_minutes: z.number().min(0).max(1440).optional().describe('Lascia fuori i tratti più corti, in minuti.'),
        house: z
          .number()
          .int()
          .min(2)
          .max(12)
          .optional()
          .describe("Solo con riconciliazione: la casa dell'altra persona (3 fratelli, 4 il padre, 5 figli, 7 il coniuge, 10 la madre, 11 amici)."),
        planet: z.enum(LILLY_PLANETS).optional().describe('Solo con mestiere: il pianeta che lo significa. Default: mercurio.'),
        format: z.enum(['compact', 'json']).optional().describe('compact (default) oppure json.'),
      },
    },
    async (args) => {
      try {
        const nascita = resolvePlace(args, context);
        if ('error' in nascita) return fail(`Nascita: ${nascita.error}`);
        const luogo = resolvePlace(
          {
            location_id: args.election_location_id,
            latitude: args.election_latitude,
            longitude: args.election_longitude,
            timezone: args.election_timezone,
          },
          context,
        );
        if ('error' in luogo) return fail(`Il luogo dove si comincia (election_…): ${luogo.error}`);

        const birth: BirthData = {
          date: args.date,
          time: args.time,
          latitude: nascita.latitude,
          longitude: nascita.longitude,
          timezone: nascita.timezone,
        };
        if (args.clock !== undefined) birth.clock = args.clock;

        const from = args.from ?? currentMoment(luogo.timezone).date;
        const options: ElectionMomentsOptions = { matter: args.matter as ElectionMomentsOptions['matter'] };
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        if (args.from_time !== undefined) options.fromTime = args.from_time;
        if (args.to_time !== undefined) options.toTime = args.to_time;
        if (args.min_minutes !== undefined) options.minMinutes = args.min_minutes;
        if (args.house !== undefined) options.house = args.house;
        if (args.planet !== undefined) options.planet = args.planet;

        const election = findElectionMoments(
          birth,
          { from, to: args.to ?? from, timezone: luogo.timezone },
          { latitude: luogo.latitude, longitude: luogo.longitude },
          options,
        );
        if (args.format === 'json') return ok(JSON.stringify(election));
        const intestazione =
          (nascita.label ? `Luogo di nascita: ${nascita.label}\n` : '') + (luogo.label ? `Luogo dove si comincia: ${luogo.label}\n` : '');
        return ok(intestazione + formatElectionMomentsCompact(election));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/**
 * Larghezza predefinita del disegno, in punti.
 *
 * Non la più grande possibile: un'immagine viaggia verso il modello come
 * token, e raddoppiare il lato ne quadruplica il costo senza aggiungere nulla
 * a un disegno di linee e glifi. A 900 punti la ruota resta leggibile —
 * pianeti, gradi e numeri delle case — e costa poco.
 */
export const LARGHEZZA_MCP = 900;

/**
 * I limiti della larghezza, gli stessi per la ruota e per il quadro, e gli
 * stessi delle rotte di disegno (`apps/web/src/lib/server/wheel.ts`): prima la
 * ruota ne aveva di suoi, più stretti, senza una ragione scritta.
 */
export const LARGHEZZA_MINIMA = 200;
export const LARGHEZZA_MASSIMA = 4000;

export function registerDrawChartWheel(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'draw_chart_wheel',
    {
      title: 'Disegna la ruota di un tema natale',
      description:
        'Restituisce il tema come IMMAGINE: la ruota con i segni, le case, i corpi e le linee ' +
        'degli aspetti. Serve a mostrare la carta a chi la sta leggendo, non a calcolarla: i ' +
        'numeri stanno in compute_natal_chart, e un disegno non contiene le avvertenze del ' +
        'calcolo. Chiama prima quello: presentare una ruota senza aver letto i dati significa ' +
        'mostrare una carta di cui non sai se un corpo non è stato calcolato o se l\'ora era ' +
        'ambigua. ' +
        'Prende gli stessi parametri di nascita di compute_natal_chart, con le stesse regole: ' +
        "il luogo da search_location, l'ora come è segnata sul documento, e se è ignota si " +
        'omette, e la ruota uscirà senza case né assi, che è il disegno corretto in quel caso. ' +
        'Con with_transits diventa una bi-ruota: il tema al centro e i corpi in transito ' +
        "nell'anello esterno.",
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe(
            "Ora di nascita locale, formato HH:mm. Ometti se ignota, e non tirare a indovinare: " +
              'la ruota verrà disegnata senza case né assi.',
          ),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Identificatore GeoNames restituito da search_location.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord.'),
        longitude: z
          .number()
          .min(-180)
          .max(180)
          .optional()
          .describe('Longitudine, positiva a Est.'),
        timezone: z
          .string()
          .optional()
          .describe('Fuso orario IANA, es. "Europe/Rome". Obbligatorio se non usi location_id.'),
        ...ZODIAC_SCHEMA,
        house_system: z
          .enum(HOUSE_SYSTEMS)
          .optional()
          .describe('Sistema di domificazione. Default: placidus.'),
        minor_aspects: z
          .boolean()
          .optional()
          .describe(
            'Disegna anche semisestile, quinconce, semiquadrato, sesquiquadrato e, con greene, ' +
              'quintile e biquintile. Default: false. ' +
              'Non è solo una questione di calcolo: undici specie di linea sullo stesso cerchio ' +
              'smettono di essere una trama leggibile.',
          ),
        ...ORB_CONVENTION_SCHEMA,
        form: z
          .enum(['ruota', 'figura'])
          .optional()
          .describe(
            'ruota (default). figura: la figura quadrata di Lilly (Christian Astrology, 1647, p. 33), con le ' +
              "cuspidi sulle linee e i pianeti coi loro gradi, senza linee d'aspetto né trans-saturniani. Solo " +
              "se chi scrive chiede Lilly o la figura tradizionale: vuole l'ora, lo zodiaco tropicale e non " +
              'ammette with_transits; senza house_system usa Regiomontano, come Lilly. Per una domanda oraria ' +
              "c'è draw_horary_figure.",
          ),
        antiscia: z
          .boolean()
          .optional()
          .describe(
            'Segna sul bordo dello zodiaco gli antiscia (pieni) e i contrantiscia (vuoti) dei sette, col loro ' +
              'asse: Lilly, pp. 90-92. Default: false. Solo se chi scrive li chiede. Il disegno è nostro e non ' +
              'dice quali cadono su qualcosa; i gradi stanno in compute_natal_chart con dignity_school=lilly. ' +
              'Vuole lo zodiaco tropicale e form=ruota, e non ammette with_transits.',
          ),
        with_transits: z
          .boolean()
          .optional()
          .describe(
            'Disegna una bi-ruota con i corpi in transito in un anello esterno. Default: false. ' +
              'Le linee al centro diventano gli aspetti dei transiti al tema, non quelli interni ' +
              'al tema.',
          ),
        transit_date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(
            'Giorno del transito, con with_transits. OMETTILO per adesso, invece di scrivere ' +
              'una data che credi corrente.',
          ),
        transit_time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe('Ora del transito. Se la ometti vale mezzogiorno.'),
        transit_timezone: z
          .string()
          .optional()
          .describe('Fuso IANA in cui leggere transit_date e transit_time. Default: quello di nascita.'),
        theme: z
          .enum(['chiaro', 'scuro'])
          .optional()
          .describe(
            'Colori del disegno. Default: chiaro, che è il fondo su cui una carta finisce ' +
              'quasi sempre: stampata, o incollata in un documento.',
          ),
        width: z
          .number()
          .int()
          .min(LARGHEZZA_MINIMA)
          .max(LARGHEZZA_MASSIMA)
          .optional()
          .describe(
            `Larghezza in punti, da ${LARGHEZZA_MINIMA} a ${LARGHEZZA_MASSIMA}. Default ${LARGHEZZA_MCP}. Alzala solo se chi guarda dice di ` +
              "non riuscire a leggere i glifi: un'immagine più grande costa token e non " +
              'aggiunge dettaglio a un disegno di linee.',
          ),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const zodiaco = zodiacOptions(args);
        if ('error' in zodiaco) return fail(zodiaco.error);

        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false, ...zodiaco };
        if (args.orb_convention) options.orbConvention = args.orb_convention;
        if (args.house_system) options.houseSystem = args.house_system;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;

        if (args.antiscia) {
          if (args.form === 'figura') return fail('Gli antiscia si segnano sulla ruota: togli antiscia o usa form=ruota.');
          if (args.with_transits) return fail('La bi-ruota non ha posto per gli antiscia: togli antiscia o with_transits.');
          if (options.zodiac === 'siderale') {
            return fail('Gli antiscia sono della scuola di Lilly, che è tropicale: togli antiscia o lo zodiaco siderale.');
          }
          options.dignitySchool = 'lilly';
        }

        if (args.form === 'figura') {
          if (args.with_transits) return fail('La figura di Lilly non ha un anello per i transiti: togli with_transits o usa form=ruota.');
          if (args.time === undefined) {
            return fail("La figura di Lilly è fatta di case, e senza l'ora di nascita non ce ne sono: usa form=ruota.");
          }
          const natale = computeNatalChart(birth, {
            ...options,
            houseSystem: options.houseSystem ?? 'regiomontano',
            dignitySchool: 'lilly',
          });
          const figura = figuraPng(figuraNatale(natale), {
            palette: paletteDi(args.theme ?? 'chiaro'),
            larghezza: args.width ?? LARGHEZZA_MCP,
          });
          return immagine(
            figura,
            `Figura di Lilly del tema natale — ${args.date} ${args.time}${place.label ? ` — ${place.label}` : ''}, case ${natale.houseSystem}.`,
          );
        }

        const chart = computeNatalChart(birth, options);

        const disegno: OpzioniDisegno = {
          palette: paletteDi(args.theme ?? 'chiaro'),
          aspettiMinori: args.minor_aspects ?? false,
          antiscia: args.antiscia ?? false,
        };

        let didascalia = descriviDisegno(chart, args.time, place.label);

        if (args.antiscia) {
          didascalia += '\nAntiscia pieni e contrantiscia vuoti sul bordo dello zodiaco (Lilly, pp. 90-92); il disegno è nostro.';
        }

        if (args.with_transits) {
          const moment = transitMoment(args, place.timezone);
          const transitOptions: TransitOptions = { minorAspects: args.minor_aspects ?? false };
          if (args.house_system) transitOptions.houseSystem = args.house_system;
          if (context.ephemerisPath) transitOptions.ephemerisPath = context.ephemerisPath;

          const transits = computeTransits(chart, moment, transitOptions);
          disegno.transits = transits;
          disegno.label = 'Ruota con il tema natale, i corpi in transito e i loro aspetti';
          didascalia += `\nTransiti al ${transits.time.utc.slice(0, 16).replace('T', ' ')} UT.`;
        }

        const png = ruotaPng(chart, {
          ...disegno,
          larghezza: args.width ?? LARGHEZZA_MCP,
        });

        return immagine(png, didascalia);
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/**
 * La riga che accompagna il disegno.
 *
 * Dice di quale carta si tratta, perché un'immagine da sola non lo dice e due
 * ruote di due persone diverse si somigliano abbastanza da confondersi. E dice
 * quando mancano le case, che nel disegno si vedrebbe solo sapendo dove
 * guardare.
 */
function descriviDisegno(
  chart: ReturnType<typeof computeNatalChart>,
  ora: string | undefined,
  luogo: string | undefined,
): string {
  const dove = luogo ? ` — ${luogo}` : '';
  const quando = ora ? ` ${ora}` : '';
  const senzaCase =
    chart.houses.length === 0
      ? "\nOra di nascita ignota: la ruota non ha case né assi, ed è ruotata su 0° Ariete invece che sull'Ascendente."
      : '';

  return `Ruota del tema natale — ${chart.input.date}${quando}${dove}.${senzaCase}`;
}

export function registerDrawJyotishaChart(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'draw_jyotisha_chart',
    {
      title: 'Disegna un quadro vedico',
      description:
        "Disegna il quadro di un tema vedico e ne restituisce l'immagine. Sta a " +
        'compute_jyotisha_chart come draw_chart_wheel sta a compute_natal_chart: si chiama ' +
        'dopo e non al posto suo, perché **un disegno non contiene le avvertenze del ' +
        'calcolo** né i gradi. ' +
        'Il Jyotisha non si disegna in una ruota ma in un quadrato, e in due forme: nel ' +
        'SUD i segni stanno fermi e le case si spostano, nel NORD il contrario. Dicono la ' +
        'stessa cosa in due disposizioni diverse (è presentazione, non dottrina), quindi ' +
        'non sceglierne una per conto tuo se chi scrive non la nomina. ' +
        'Disegna un varga alla volta: senza indicarne uno esce la carta rashi (d1), che è ' +
        'quella che si guarda per prima. ' +
        "Lo stile del nord richiede l'ora di nascita: le sue caselle sono case, e senza " +
        "lagna non c'è una prima casa da mettere in alto.",
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe("Ora di nascita locale. Ometti se ignota: allora solo stile=sud."),
        location_id: z
          .number()
          .int()
          .optional()
          .describe('Identificatore GeoNames restituito da search_location.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine, positiva a Est.'),
        timezone: z.string().optional().describe('Fuso orario IANA. Obbligatorio senza location_id.'),
        ayanamsa: z
          .enum(AYANAMSAS)
          .optional()
          .describe('La convenzione siderale. Default: lahiri. Non cambiarla se non te lo chiedono.'),
        stile: z
          .enum(['sud', 'nord'])
          .optional()
          .describe(
            'La forma del quadro. sud (default): segni fissi, case mobili, si disegna ' +
              "sempre. nord: case fisse, segni mobili, vuole l'ora di nascita.",
          ),
        varga: z
          .enum(VARGA_IDS)
          .optional()
          .describe(
            'Quale carta disegnare. Default: d1, la carta rashi. Per d24, d27, d40, d45 e d60 il ' +
              'disegno non dice quanto il lagna dipenda dai minuti: lo dice ' +
              'compute_jyotisha_chart.',
          ),
        hora: z
          .enum(HORA_IDS)
          .optional()
          .describe(
            'Solo con varga=d2. Con parashara (default) il d2 non ha segni e non si disegna: ' +
              'serve una convenzione con i segni, di solito leone-cancro, la lettura corrente che ' +
              'manda la hora del Sole al Leone e quella della Luna al Cancro; le altre sono ' +
              'parivritti-dvaya, kashinatha, suprajarama e uma-shambhu, descritte in ' +
              "compute_jyotisha_chart. Dillo all'utente, perché nessuna è il testo.",
          ),
        theme: z.enum(['chiaro', 'scuro']).optional().describe('Colori. Default: chiaro.'),
        width: z
          .number()
          .int()
          .min(LARGHEZZA_MINIMA)
          .max(LARGHEZZA_MASSIMA)
          .optional()
          .describe(
            `Larghezza in punti, da ${LARGHEZZA_MINIMA} a ${LARGHEZZA_MASSIMA}. Default: ${LARGHEZZA_MCP}.`,
          ),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const options: ChartOptions = { zodiac: 'siderale', houseSystem: 'segni-interi' };
        if (args.ayanamsa) options.ayanamsa = args.ayanamsa;
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;

        const id = (args.varga ?? 'd1');
        const varga = computeVarga(computeNatalChart(birth, options), id, args.hora ? { hora: args.hora } : {});
        const stile = (args.stile ?? 'sud');

        // Il D-2 di Parashara non ha segni, e un quadro è fatto di segni.
        if (varga.kind !== 'segni') {
          return fail(
            `Il D-2 secondo ${varga.convention.name} non ha segni: ogni graha sta nella hora del Sole o ` +
              'della Luna, e il quadro non ha dove metterlo. Per disegnarlo serve una convenzione con ' +
              'i segni: di solito hora=leone-cancro, che manda la hora del Sole al Leone e quella ' +
              'della Luna al Cancro; le altre sono parivritti-dvaya, kashinatha, suprajarama e ' +
              "uma-shambhu. Dillo all'utente, perché nessuna è il testo. Per la tabella usa " +
              'compute_jyotisha_chart.',
          );
        }

        // Il rifiuto prima del disegno: la geometria solleverebbe lo stesso,
        // ma con un messaggio che parla di poligoni invece che di che cosa fare.
        if (stile === 'nord' && !varga.ascendant) {
          return fail(
            "Lo stile del nord ha le case fisse, e senza ora di nascita non c'è un lagna da " +
              'mettere in prima casa. Usa stile=sud, dove a essere fissi sono i segni.',
          );
        }

        const png = quadroPng(varga, {
          stile,
          palette: paletteDi(args.theme ?? 'chiaro'),
          larghezza: args.width ?? LARGHEZZA_MCP,
        });

        const dove = place.label ? ` — ${place.label}` : '';
        const quale = varga.name === 'Rashi' ? 'Carta rashi' : `${varga.name} (${id.toUpperCase()})`;
        const forma = stile === 'nord' ? 'nord-indiano' : 'sud-indiano';

        return immagine(
          png,
          `${quale} in stile ${forma} — ${args.date}${dove}. ` +
            'I nove graha nei dodici segni, col ℞ sui retrogradi; i gradi e le ' +
            'avvertenze stanno in compute_jyotisha_chart, e un disegno non li porta.',
        );
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerDrawHoraryFigure(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'draw_horary_figure',
    {
      title: 'Disegna la figura di un tema orario, come la stampa Lilly',
      description:
        "Restituisce il tema orario come IMMAGINE: la figura quadrata di Lilly (Christian Astrology, 1647, " +
        'p. 33), col segno e il grado sulle linee delle cuspidi, i sette pianeti coi Nodi e la Parte di ' +
        "Fortuna, e al centro giorno, ora, signori del giorno e dell'ora e corso della Luna. " +
        'Con form=ruota disegna invece la ruota, la stessa del sito: segni, case, corpi, linee degli ' +
        'aspetti e la Parte di Fortuna di Lilly; la ruota è nostra, il modo di Lilly è la figura. ' +
        'Sta a compute_horary come draw_chart_wheel sta a compute_natal_chart: si chiama dopo e non al ' +
        'posto suo, perché **un disegno non contiene le avvertenze del calcolo**, né la perfezione, gli ' +
        'impedimenti e le considerazioni prima del giudizio. ' +
        'Prende gli stessi parametri di compute_horary: passa gli STESSI che hai usato là. Se là hai ' +
        'omesso date e time, qui scrivi quelli della figura che hai ricevuto, o disegneresti un altro istante. ' +
        'Sottolineati i significatori e in tinta la casa del quesito: evidenziarli è nostro, Lilly non lo fa. ' +
        "Nel cartiglio «a» è la separazione della Luna e «ad» le applicazioni in orbita, fino a due, anche oltre il segno; «vac.» vuol " +
        'dire fuori dalle orbite di p. 107, ed è una lettura: Lilly la regola non la scrive. Dopo «ad vac.» vengono i primi ' +
        'due aspetti che la Luna compie nel segno, che all\'istante NON sono in orbita (p. 439). ' +
        'Per la ruota di una nascita c\'è draw_chart_wheel.',
      inputSchema: {
        ...HORARY_SCHEMA,
        form: z
          .enum(['figura', 'ruota'])
          .optional()
          .describe(
            'figura (default): la figura quadrata di Lilly. ruota: la ruota del tema orario, come sul sito, ' +
              'se chi scrive la chiede o è abituato alle ruote.',
          ),
        theme: z.enum(['chiaro', 'scuro']).optional().describe('Colori. Default: chiaro.'),
        width: z
          .number()
          .int()
          .min(LARGHEZZA_MINIMA)
          .max(LARGHEZZA_MASSIMA)
          .optional()
          .describe(
            `Larghezza in punti, da ${LARGHEZZA_MINIMA} a ${LARGHEZZA_MASSIMA}. Default: ${LARGHEZZA_MCP}.`,
          ),
      },
    },
    async (args) => {
      try {
        const eretto = erigiOraria(args, context);
        if ('error' in eretto) return fail(eretto.error);
        const { horary, label } = eretto;

        const palette = paletteDi(args.theme ?? 'chiaro');
        const larghezza = args.width ?? LARGHEZZA_MCP;
        const ruota = args.form === 'ruota';
        const png = ruota
          ? ruotaPng(ruotaOraria(horary), { palette, aspettiMinori: false, larghezza, label: ETICHETTA_RUOTA_ORARIA })
          : figuraPng(figuraOraria(horary), { palette, larghezza });

        const { date, time } = horary.chart.input;
        return immagine(
          png,
          `${ruota ? 'Ruota' : 'Figura'} del tema orario, casa ${horary.question.effectiveHouse} — ${date} ${time ?? ''}${
            label ? ` — ${label}` : ''
          }. La perfezione, gli impedimenti e le avvertenze stanno in compute_horary, e un disegno non li porta.`,
        );
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/** La linea è stretta e alta: alla larghezza degli altri disegni l'immagine pesa il doppio. */
export const LARGHEZZA_LINEA = 640;

export function registerDrawHoraryCourse(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'draw_horary_course',
    {
      title: 'Disegna la linea del corso di un tema orario',
      description:
        'Restituisce come IMMAGINE il corso dei significatori e della Luna di un tema orario: separazioni, ' +
        'applicazioni, stazioni e cambi di segno in un ordine solo, col tempo che scende, la domanda in ' +
        "mezzo e i modi (traslazione, collezione, proibizione, frustrazione, refranazione) nominati accanto ai loro eventi. Serve a mostrare chi " +
        'arriva prima. Sta dopo compute_horary e non al suo posto: passa gli STESSI parametri (se là hai ' +
        'omesso date e time, scrivi qui quelli della figura che hai ricevuto), e ricorda che **un disegno ' +
        'non contiene le avvertenze del calcolo** né le considerazioni prima del giudizio. ' +
        'È un disegno di questo programma e non di Lilly: non attribuirglielo. La distanza fra le righe non ' +
        'è una durata, e un tetto lascia fuori gli eventi più lontani: il disegno dice quanti, e compute_horary ha ' +
        'il corso. Non giudica: perfezioni e impedimenti hanno lo stesso colore. La figura è ' +
        'draw_horary_figure.',
      inputSchema: {
        ...HORARY_SCHEMA,
        theme: z.enum(['chiaro', 'scuro']).optional().describe('Colori. Default: chiaro.'),
        width: z
          .number()
          .int()
          .min(LARGHEZZA_MINIMA)
          .max(LARGHEZZA_MASSIMA)
          .optional()
          .describe(
            `Larghezza in punti, da ${LARGHEZZA_MINIMA} a ${LARGHEZZA_MASSIMA}. Default: ${LARGHEZZA_LINEA}. ` +
              "L'altezza segue il numero di righe.",
          ),
      },
    },
    async (args) => {
      try {
        const eretto = erigiOraria(args, context);
        if ('error' in eretto) return fail(eretto.error);
        const { horary, label } = eretto;

        const png = corsoPng(lineaCorso(horary), {
          palette: paletteDi(args.theme ?? 'chiaro'),
          larghezza: args.width ?? LARGHEZZA_LINEA,
        });

        const { date, time } = horary.chart.input;
        return immagine(
          png,
          `Linea del corso, casa ${horary.question.effectiveHouse} — ${date} ${time ?? ''}${
            label ? ` — ${label}` : ''
          }. Disegno di questo programma, non di Lilly; le avvertenze stanno in compute_horary, e un disegno non le porta.`,
        );
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerFindTransitPassages(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'find_transit_passages',
    {
      title: 'Trova quando i transiti diventano esatti',
      description:
        "Elenca gli istanti in cui i transiti si perfezionano nell'arco di tempo indicato. " +
        'È la risposta a QUANDO e a QUANTE VOLTE, che compute_transits non può dare: quello ' +
        'fotografa un momento, questo guarda un periodo. Un pianeta lento che passa in ' +
        'retrogradazione tocca lo stesso punto natale tre volte (avanti, indietro, avanti) ' +
        'e quelle tre righe sono UN SOLO periodo letto in tre momenti, non tre fatti distinti: ' +
        'dillo, invece di elencarle come eventi separati. ' +
        "Per sapere CHE COSA è attivo in un periodo, anche senza un istante esatto dentro, " +
        'c\'è find_active_transits: qui un transito in orbita per tutto l\'arco ma esatto fuori non compare. ' +
        'OMETTI from per partire da oggi: la data corrente la mette il server. ' +
        'La Luna è esclusa perché da sola perfeziona qualche migliaio di aspetti all\'anno. ' +
        TETTO_RIGHE +
        "Restano dati astronomici: l'istante in cui un angolo si chiude, non un evento che " +
        'accadrà. Non trasformare una data in una previsione e non dire che cosa succederà.',
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe("Ora di nascita locale. Ometti se ignota: niente case natali né assi."),
        location_id: z.number().int().optional().describe('Identificatore GeoNames da search_location.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine, positiva a Est.'),
        timezone: z.string().optional().describe('Fuso IANA della nascita, se non usi location_id.'),
        from: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe('Primo giorno dell\'arco. OMETTILO per partire da oggi.'),
        to: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(`Ultimo giorno. Default: un anno dopo l'inizio. Massimo ${MAX_RANGE_DAYS} giorni.`),
        timezone_range: z
          .string()
          .optional()
          .describe('Fuso in cui leggere le date e gli istanti restituiti. Default: quello di nascita.'),
        bodies: z
          .array(z.string())
          .min(1)
          .optional()
          .describe(
            'Corpi in transito da seguire, es. ["saturno", "plutone"]. Default: tutti tranne la Luna. ' +
              'Restringere a uno o due rende l\'elenco leggibile quando l\'arco è lungo.',
          ),
        targets: z
          .array(z.string())
          .min(1)
          .optional()
          .describe('Punti natali da bersagliare, es. ["sole", "ascendente"]. Default: corpi, ASC e MC.'),
        minor_aspects: z.boolean().optional().describe('Includi anche gli aspetti minori. Default: false.'),
        format: z.enum(['compact', 'json']).optional().describe('compact (default) oppure json.'),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false };
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        const chart = computeNatalChart(birth, options);

        const range = passageRange(args, place.timezone);
        const durata = (Date.parse(`${range.to}T00:00:00Z`) - Date.parse(`${range.from}T00:00:00Z`)) / 86_400_000;
        if (durata > MAX_RANGE_DAYS) {
          return fail(
            `Arco di ${Math.round(durata)} giorni: il massimo è ${MAX_RANGE_DAYS}, cioè tre anni. ` +
              'Chiedi periodi più brevi, uno dopo l\'altro, oppure restringi bodies ai soli pianeti che ti servono.',
          );
        }

        const passageOptions: PassageOptions = { minorAspects: args.minor_aspects ?? false };
        if (context.ephemerisPath) passageOptions.ephemerisPath = context.ephemerisPath;
        if (args.bodies) passageOptions.bodies = args.bodies as PassageOptions['bodies'];
        if (args.targets) passageOptions.targets = args.targets as PassageOptions['targets'];

        const { passages, warnings, orbConvention } = findTransitPassages(
          chart,
          range,
          passageOptions,
        );

        assertReadable(passages.length, range);

        if (args.format === 'json') {
          return ok(JSON.stringify({ range, orbConvention, passages, warnings, natalWarnings: chart.warnings }, null, 2));
        }

        const header = place.label ? `Luogo di nascita: ${place.label}\n` : '';
        return ok(header + formatPassagesCompact(chart, passages, range, orbConvention, warnings));
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerFindActiveTransits(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'find_active_transits',
    {
      title: 'Trova quali transiti sono attivi in un periodo',
      description:
        "Elenca i transiti in orbita in qualche momento dell'arco indicato: è la risposta a CHE COSA " +
        'è attivo in un periodo (un giorno, una settimana, un mese, una stagione), che né ' +
        'compute_transits (un istante solo) né find_transit_passages (QUANDO un aspetto è esatto) ' +
        'danno. Un transito di Saturno esatto a giugno e ad agosto in un arco di luglio non ha ' +
        'nessun passaggio ed è attivo per tutto il mese: lo vedi solo qui. Lo stesso per un ' +
        "pianeta che si ferma a due gradi da un punto natale e torna indietro senza diventare " +
        'mai esatto. Per ogni transito: da quando a quando resta in orbita, se lo è per tutto ' +
        "l'arco, quanto è stretto ai due bordi, le perfezioni che cadono dentro e, se non ce ne " +
        "sono, l'avvicinamento massimo. Il periodo si dice con from e to, non con un nome. " +
        'OMETTI from per partire da oggi: la data corrente la mette il server. La Luna è esclusa ' +
        "perché da sola fa qualche migliaio di righe l'anno. " +
        TETTO_RIGHE +
        "Non c'è nessun punteggio, e non " +
        'inventarne uno: quale transito conti di più non lo dicono i dati. Restano dati ' +
        "astronomici, non eventi: non dire che cosa succederà nel periodo.",
      inputSchema: {
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .describe('Data di nascita locale, formato YYYY-MM-DD.'),
        ...CLOCK_SCHEMA,
        time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .describe("Ora di nascita locale. Ometti se ignota: niente case natali né assi."),
        location_id: z.number().int().optional().describe('Identificatore GeoNames da search_location.'),
        latitude: z.number().min(-90).max(90).optional().describe('Latitudine, positiva a Nord.'),
        longitude: z.number().min(-180).max(180).optional().describe('Longitudine, positiva a Est.'),
        timezone: z.string().optional().describe('Fuso IANA della nascita, se non usi location_id.'),
        from: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe('Primo giorno dell\'arco. OMETTILO per partire da oggi.'),
        to: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional()
          .describe(`Ultimo giorno. Default: un anno dopo l'inizio. Massimo ${MAX_RANGE_DAYS} giorni.`),
        timezone_range: z
          .string()
          .optional()
          .describe('Fuso in cui leggere le date e gli istanti restituiti. Default: quello di nascita.'),
        bodies: z
          .array(z.string())
          .min(1)
          .optional()
          .describe(
            'Corpi in transito da seguire, es. ["saturno", "plutone"]. Default: tutti tranne la Luna. ' +
              'Restringere a uno o due rende l\'elenco leggibile quando l\'arco è lungo.',
          ),
        targets: z
          .array(z.string())
          .min(1)
          .optional()
          .describe('Punti natali da bersagliare, es. ["sole", "ascendente"]. Default: corpi, ASC e MC.'),
        minor_aspects: z.boolean().optional().describe('Includi anche gli aspetti minori. Default: false.'),
        format: z.enum(['compact', 'json']).optional().describe('compact (default) oppure json.'),
      },
    },
    async (args) => {
      try {
        const place = resolvePlace(args, context);
        if ('error' in place) return fail(place.error);

        const birth: BirthData = {
          date: args.date,
          latitude: place.latitude,
          longitude: place.longitude,
          timezone: place.timezone,
        };
        if (args.time !== undefined) birth.time = args.time;
        if (args.clock !== undefined) birth.clock = args.clock;

        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false };
        if (context.ephemerisPath) options.ephemerisPath = context.ephemerisPath;
        const chart = computeNatalChart(birth, options);

        const range = passageRange(args, place.timezone);
        const durata = (Date.parse(`${range.to}T00:00:00Z`) - Date.parse(`${range.from}T00:00:00Z`)) / 86_400_000;
        if (durata > MAX_RANGE_DAYS) {
          return fail(
            `Arco di ${Math.round(durata)} giorni: il massimo è ${MAX_RANGE_DAYS}, cioè tre anni. ` +
              'Chiedi periodi più brevi, uno dopo l\'altro, oppure restringi bodies ai soli pianeti che ti servono.',
          );
        }

        const passageOptions: PassageOptions = { minorAspects: args.minor_aspects ?? false };
        if (context.ephemerisPath) passageOptions.ephemerisPath = context.ephemerisPath;
        if (args.bodies) passageOptions.bodies = args.bodies as PassageOptions['bodies'];
        if (args.targets) passageOptions.targets = args.targets as PassageOptions['targets'];

        const { transits, warnings, orbConvention } = findActiveTransits(
          chart,
          range,
          passageOptions,
        );

        assertReadable(transits.length, range);

        if (args.format === 'json') {
          return ok(JSON.stringify({ range, orbConvention, transits, warnings, natalWarnings: chart.warnings }, null, 2));
        }

        const header = place.label ? `Luogo di nascita: ${place.label}\n` : '';
        return ok(
          header + formatActiveTransitsCompact(chart, transits, range, orbConvention, warnings),
        );
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

/**
 * L'arco su cui cercare.
 *
 * Senza `from` si parte da oggi, e la data la mette il server: è la sola
 * fonte che la sappia. Senza `to` si arriva a un anno dopo, che è il tempo in
 * cui un pianeta lento completa l'andirivieni su uno stesso punto.
 */
export function passageRange(
  args: { from?: string | undefined; to?: string | undefined; timezone_range?: string | undefined },
  birthTimezone: string,
): PassageRange {
  const timezone = args.timezone_range ?? birthTimezone;
  const from = args.from ?? currentMoment(timezone).date;
  const to = args.to ?? addYear(from);
  return { from, to, timezone };
}

function addYear(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCFullYear(next.getUTCFullYear() + 1);
  return next.toISOString().slice(0, 10);
}

export interface ResolvedPlace {
  latitude: number;
  longitude: number;
  timezone: string;
  label?: string;
}

/**
 * Ricava il luogo da `location_id` oppure dalla terna esplicita.
 *
 * `location_id` è la via preferibile: evita che l'agente ricopi a mano tre
 * valori, che è il punto in cui si introducono errori silenziosi (una cifra
 * di longitudine sbagliata sposta l'Ascendente senza che nulla fallisca).
 */
export function resolvePlace(
  args: {
    location_id?: number | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    timezone?: string | undefined;
  },
  context: ToolContext,
): ResolvedPlace | { error: string } {
  if (args.location_id !== undefined) {
    const options = context.databasePath ? { databasePath: context.databasePath } : {};
    const location = getLocation(args.location_id, options);
    if (!location) {
      return {
        error:
          `Nessuna località con identificatore ${args.location_id}. ` +
          'Riesegui search_location e usa un location_id fra quelli restituiti.',
      };
    }
    return {
      latitude: location.latitude,
      longitude: location.longitude,
      timezone: location.timezone,
      label: describeLocation(location),
    };
  }

  const { latitude, longitude, timezone } = args;
  if (latitude === undefined || longitude === undefined || !timezone) {
    return {
      error:
        'Luogo non specificato. Indica location_id (ottenuto da search_location) ' +
        'oppure tutti e tre i valori latitude, longitude e timezone. ' +
        'Il fuso orario è indispensabile: senza non è possibile convertire ' +
        "l'ora locale in Tempo Universale.",
    };
  }

  return { latitude, longitude, timezone };
}

function formatLocations(results: Location[], query: string): string {
  const lines = [
    `${results.length} risultat${results.length === 1 ? 'o' : 'i'} per "${query}":`,
    '',
  ];

  for (const location of results) {
    lines.push(
      `location_id ${location.id} — ${describeLocation(location)}`,
      `  ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)} | ` +
        `fuso ${location.timezone} | popolazione ${location.population.toLocaleString('it-IT')}`,
    );
  }

  if (results.length > 1) {
    lines.push(
      '',
      'Più candidati: se non è chiaro quale sia quello giusto, chiedi conferma ' +
        'invece di scegliere il primo.',
    );
  }

  return lines.join('\n');
}

/**
 * Compone l'etichetta di una località.
 *
 * Nelle città-stato regione e città coincidono ("Berlino, Berlino, Germania"):
 * la ripetizione non aggiunge nulla e si omette.
 */
function describeLocation(location: Location): string {
  const parts = [location.name];
  if (location.region && location.region !== location.name) parts.push(location.region);
  parts.push(location.country);
  return parts.join(', ');
}

export function describeError(error: unknown): string {
  if (error instanceof ChartError || error instanceof GeoError) {
    return `${error.code}: ${error.message}`;
  }
  return `Errore inatteso: ${error instanceof Error ? error.message : String(error)}`;
}

/** Le due nascite di una relazione, uguali per i tre calcoli e i tre disegni. */
const COPPIA_SCHEMA = {
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Prima nascita: data locale, YYYY-MM-DD.'),
  time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional().describe('Prima nascita: ora locale, HH:mm.'),
  location_id: z.number().int().optional().describe('Prima nascita: luogo da search_location.'),
  latitude: z.number().min(-90).max(90).optional().describe('Prima nascita: latitudine.'),
  longitude: z.number().min(-180).max(180).optional().describe('Prima nascita: longitudine.'),
  timezone: z.string().optional().describe('Prima nascita: fuso IANA, se non usi location_id.'),
  ...CLOCK_COPPIA_SCHEMA,
  partner_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Seconda nascita: data locale, YYYY-MM-DD.'),
  partner_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional().describe('Seconda nascita: ora locale, HH:mm.'),
  partner_location_id: z.number().int().optional().describe('Seconda nascita: luogo da search_location.'),
  partner_latitude: z.number().min(-90).max(90).optional().describe('Seconda nascita: latitudine.'),
  partner_longitude: z.number().min(-180).max(180).optional().describe('Seconda nascita: longitudine.'),
  partner_timezone: z.string().optional().describe('Seconda nascita: fuso IANA, se non usi partner_location_id.'),
};

/** Il tema e la larghezza dei disegni delle relazioni. */
const DISEGNO_SCHEMA = {
  theme: z.enum(['chiaro', 'scuro']).optional().describe('Colori. Default: chiaro.'),
  width: z
    .number()
    .int()
    .min(LARGHEZZA_MINIMA)
    .max(LARGHEZZA_MASSIMA)
    .optional()
    .describe(`Larghezza in punti, da ${LARGHEZZA_MINIMA} a ${LARGHEZZA_MASSIMA}. Default: ${LARGHEZZA_MCP}.`),
};

type ArgomentiCoppia = {
  date: string;
  time?: string | undefined;
  location_id?: number | undefined;
  latitude?: number | undefined;
  longitude?: number | undefined;
  timezone?: string | undefined;
  clock?: LocalClock | undefined;
  partner_date: string;
  partner_time?: string | undefined;
  partner_clock?: LocalClock | undefined;
  partner_location_id?: number | undefined;
  partner_latitude?: number | undefined;
  partner_longitude?: number | undefined;
  partner_timezone?: string | undefined;
};

/** I due temi di una relazione, calcolati con le stesse opzioni. */
function dueTemi(
  args: ArgomentiCoppia,
  context: ToolContext,
  options: ChartOptions,
): { error: string } | { primo: NatalChart; secondo: NatalChart; luoghi: [string | undefined, string | undefined] } {
  const a = resolvePlace(args, context);
  if ('error' in a) return { error: a.error };
  const b = resolvePlace(
    { location_id: args.partner_location_id, latitude: args.partner_latitude, longitude: args.partner_longitude, timezone: args.partner_timezone },
    context,
  );
  if ('error' in b) return { error: `Seconda nascita: ${b.error}` };
  const nascitaA: BirthData = { date: args.date, latitude: a.latitude, longitude: a.longitude, timezone: a.timezone };
  if (args.time !== undefined) nascitaA.time = args.time;
  if (args.clock !== undefined) nascitaA.clock = args.clock;
  const nascitaB: BirthData = { date: args.partner_date, latitude: b.latitude, longitude: b.longitude, timezone: b.timezone };
  if (args.partner_time !== undefined) nascitaB.time = args.partner_time;
  if (args.partner_clock !== undefined) nascitaB.clock = args.partner_clock;
  const opzioni = { ...options, ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}) };
  return {
    primo: computeNatalChart(nascitaA, opzioni),
    secondo: computeNatalChart(nascitaB, opzioni),
    luoghi: [a.label, b.label],
  };
}

/** I nomi dei due luoghi in testa alla tavola, quelli che ne hanno uno. */
function intestazioneDellaCoppia([primo, secondo]: [string | undefined, string | undefined]): string {
  return (primo ? `Primo luogo: ${primo}\n` : '') + (secondo ? `Secondo luogo: ${secondo}\n` : '');
}

/** «Napoli e Roma», per la didascalia di un disegno di coppia. */
function coppiaDi(luoghi: [string | undefined, string | undefined], primo: NatalChart, secondo: NatalChart): string {
  const uno = (chart: NatalChart, luogo: string | undefined) =>
    `${chart.input.date}${chart.input.time ? ` ${chart.input.time}` : ''}${luogo ? `, ${luogo}` : ''}`;
  return `I: ${uno(primo, luoghi[0])}; II: ${uno(secondo, luoghi[1])}`;
}

export function registerDrawSynastryWheel(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'draw_synastry_wheel',
    {
      title: 'Disegna la bi-ruota della sinastria',
      description:
        "Restituisce la sinastria come IMMAGINE: la bi-ruota, un tema al centro con le sue case e l'altro " +
        "nell'anello esterno coi suoi corpi, Ascendente (AC) e Medio Cielo (MC), e al centro le linee degli " +
        "aspetti fra i due con le orbite di Davison. I corpi di fuori cadono nelle case di chi sta dentro. " +
        'Il disegno è di questo programma, non di Davison: lui consiglia di mettere i pianeti dell\'altro in un anello esterno ' +
        '(p. 159), ma nel libro disegna i due temi in due ruote separate; non attribuirglielo. I luminari di Tolomeo non ci sono. Sta a compute_synastry come draw_chart_wheel sta ' +
        'a compute_natal_chart: si chiama dopo e non al posto suo, con gli STESSI parametri e le stesse ' +
        'orbite, perché **un disegno non contiene le avvertenze del calcolo**. Senza l\'ora di chi sta dentro ' +
        'la ruota non ha case: non inventarla.',
      inputSchema: {
        ...COPPIA_SCHEMA,
        inner: z
          .enum(['primo', 'secondo'])
          .optional()
          .describe(
            'Chi sta al centro, con le sue case. Default: primo. Davison legge i corpi nelle case dell\'altro nei ' +
              'due versi: chiedi il secondo quando la domanda è su come il primo cade nelle sue case.',
          ),
        minor_aspects: z.boolean().optional().describe('Disegna anche i minori di Davison. Default: false.'),
        orb_major: z.number().min(0).max(15).optional().describe('Come in compute_synastry. Default 3.'),
        orb_luminary_bonus: z.number().min(0).max(15).optional().describe('Come in compute_synastry. Default 2.'),
        orb_minor: z.number().min(0).max(15).optional().describe('Come in compute_synastry. Default 1,5.'),
        ...DISEGNO_SCHEMA,
      },
    },
    async (args) => {
      try {
        const temi = dueTemi(args, context, {});
        if ('error' in temi) return fail(temi.error);
        const { primo, secondo, luoghi } = temi;
        const synastry = computeSynastry(primo, secondo, {
          orbs: {
            ...(args.orb_major !== undefined ? { major: args.orb_major } : {}),
            ...(args.orb_luminary_bonus !== undefined ? { luminaryBonus: args.orb_luminary_bonus } : {}),
            ...(args.orb_minor !== undefined ? { minor: args.orb_minor } : {}),
          },
          minorAspects: args.minor_aspects ?? false,
        });
        const dentro = args.inner ?? 'primo';
        const bi = biRuotaSinastria(primo, secondo, synastry, dentro);
        const png = ruotaPng(bi.chart, {
          anello: bi.anello,
          label: bi.label,
          aspettiMinori: args.minor_aspects ?? false,
          palette: paletteDi(args.theme ?? 'chiaro'),
          larghezza: args.width ?? LARGHEZZA_MCP,
        });
        const senzaCase = bi.chart.houses.length === 0 ? " Chi sta al centro non ha l'ora: la ruota non ha case." : '';
        return immagine(
          png,
          `Bi-ruota della sinastria, ${dentro === 'primo' ? 'I' : 'II'} al centro — ${coppiaDi(luoghi, primo, secondo)}.${senzaCase} ` +
            'Il disegno è nostro; gli aspetti e le case sono di Davison, e le avvertenze stanno in compute_synastry.',
        );
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerDrawDavisonWheel(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'draw_davison_wheel',
    {
      title: 'Disegna la ruota del tema di relazione di Davison',
      description:
        "Restituisce il tema di relazione di Davison (Synastry, 1983, cap. 9) come IMMAGINE: la ruota coi " +
        'segni, le case, i corpi e le linee degli aspetti, come Davison la disegna (pp. 264 e 290), che è ' +
        'una figura vera e si disegna come una natale. Sta a compute_davison come draw_chart_wheel sta a ' +
        'compute_natal_chart: si chiama dopo e non al posto suo, con gli STESSI parametri, perché **un disegno ' +
        'non contiene le avvertenze del calcolo** né i passi del metodo (luogo medio, istante medio, minuti ' +
        "di correzione). Con un'ora di nascita ignota la figura non ha case: non inventarla. Per i punti medi " +
        "di Hand c'è draw_composite_wheel, per i due temi a confronto draw_synastry_wheel.",
      inputSchema: {
        ...COPPIA_SCHEMA,
        house_system: z.enum(HOUSE_SYSTEMS).optional().describe('Come in compute_davison. Default: placidus, quello di Davison.'),
        minor_aspects: z.boolean().optional().describe('Disegna anche gli aspetti minori. Default: false.'),
        ...ORB_CONVENTION_SCHEMA,
        ...DISEGNO_SCHEMA,
      },
    },
    async (args) => {
      try {
        const options: ChartOptions = { minorAspects: args.minor_aspects ?? false };
        if (args.orb_convention) options.orbConvention = args.orb_convention;
        if (args.house_system) options.houseSystem = args.house_system;
        const temi = dueTemi(args, context, options);
        if ('error' in temi) return fail(temi.error);
        const { primo, secondo, luoghi } = temi;
        const davison = computeDavison(primo, secondo, {
          ...options,
          ...(context.ephemerisPath ? { ephemerisPath: context.ephemerisPath } : {}),
        });
        const figura = ruotaDavison(davison);
        const png = ruotaPng(figura.chart, {
          label: figura.label,
          aspettiMinori: args.minor_aspects ?? false,
          palette: paletteDi(args.theme ?? 'chiaro'),
          larghezza: args.width ?? LARGHEZZA_MCP,
        });
        const senzaCase = figura.chart.houses.length === 0 ? " Manca un'ora di nascita: la figura non ha case." : '';
        return immagine(
          png,
          `Ruota del tema di Davison — ${coppiaDi(luoghi, primo, secondo)}.${senzaCase} I passi del metodo e le ` +
            'avvertenze stanno in compute_davison.',
        );
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}

export function registerDrawCompositeWheel(server: McpServer, context: ToolContext = {}): void {
  server.registerTool(
    'draw_composite_wheel',
    {
      title: 'Disegna la ruota del composito di Hand',
      description:
        'Restituisce il composito dei punti medi di Hand (Planets in Composite, 1975) come IMMAGINE, come lo ' +
        'disegna lui (Figure 4, p. 18): una ruota sola con le case dalla residenza, ORIENTATA SULLA CUSPIDE ' +
        "DELLA PRIMA, che non è l'Ascendente: le sigle sono solo MC e IC, e l'Ascendente composito è un punto, " +
        'AC. Oltre i 150° i punti medi sono due, N il più vicino e F il più lontano, come Hand segna gli ' +
        'Ascendenti a p. 54, e qui per ogni corpo. Niente retrogradi. Le linee sono gli aspetti fra i punti ' +
        'medi più vicini. Sta a compute_composite come draw_chart_wheel sta a compute_natal_chart: si chiama ' +
        'dopo e non al posto suo, con gli STESSI parametri, perché **un disegno non contiene le avvertenze del ' +
        'calcolo** né le cuspidi dal Medio Cielo lontano. Le case vogliono la residenza della coppia: senza, ' +
        'la ruota non ne ha, e non va presa da uno dei luoghi di nascita.',
      inputSchema: {
        ...COPPIA_SCHEMA,
        residence_location_id: z.number().int().optional().describe('Dove la coppia vive, da search_location: dà le case. FACOLTATIVO.'),
        residence_latitude: z.number().min(-90).max(90).optional().describe('In alternativa: la sola latitudine della residenza.'),
        house_system: z.enum(HOUSE_SYSTEMS).optional().describe('Come in compute_composite. Default: koch, quello degli esempi di Hand.'),
        minor_aspects: z.boolean().optional().describe('Disegna anche gli aspetti minori. Default: false.'),
        ...ORB_CONVENTION_SCHEMA,
        ...DISEGNO_SCHEMA,
      },
    },
    async (args) => {
      try {
        const temi = dueTemi(args, context, {});
        if ('error' in temi) return fail(temi.error);
        const { primo, secondo, luoghi } = temi;

        let residenza: { latitude: number; label?: string } | undefined;
        if (args.residence_location_id !== undefined) {
          const r = resolvePlace({ location_id: args.residence_location_id }, context);
          if ('error' in r) return fail(`Residenza: ${r.error}`);
          residenza = { latitude: r.latitude, ...(r.label ? { label: r.label } : {}) };
        } else if (args.residence_latitude !== undefined) {
          residenza = { latitude: args.residence_latitude };
        }

        const composite = computeComposite(primo, secondo, {
          ...(residenza ? { residence: { latitude: residenza.latitude } } : {}),
          houseSystem: args.house_system ?? 'koch',
          ...(args.orb_convention ? { orbConvention: args.orb_convention } : {}),
          minorAspects: args.minor_aspects ?? false,
        });
        const figura = ruotaComposito(composite);
        const png = ruotaPng(figura.chart, {
          punti: figura.punti,
          orientamento: 'cuspide',
          label: figura.label,
          aspettiMinori: args.minor_aspects ?? false,
          palette: paletteDi(args.theme ?? 'chiaro'),
          larghezza: args.width ?? LARGHEZZA_MCP,
        });
        const senzaCase =
          figura.chart.houses.length === 0
            ? composite.midheaven
              ? ' Senza la residenza la ruota non ha case: il Medio Cielo è un punto.'
              : " Manca un'ora di nascita: niente Medio Cielo, Ascendente né case."
            : '';
        return immagine(
          png,
          `Ruota del composito di Hand — ${coppiaDi(luoghi, primo, secondo)}${
            residenza?.label ? `; residenza: ${residenza.label}` : ''
          }.${senzaCase} Le avvertenze stanno in compute_composite.`,
        );
      } catch (error) {
        return fail(describeError(error));
      }
    },
  );
}
