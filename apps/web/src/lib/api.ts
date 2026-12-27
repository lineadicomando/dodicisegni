/**
 * Chiamate all'API dal browser.
 *
 * Sta in un modulo suo perché la gestione degli errori è la parte che si
 * ripete: ogni sezione deve distinguere un errore di dominio — che ha un
 * messaggio già scritto in italiano, prodotto da `ChartError` — da un guasto
 * di rete, e mostrarli in modo diverso.
 */

import type {
  ElectionMatterId,
  ElectionMoments,
  AyanamsaId,
  DignitySchool,
  BodyId,
  DashaYear,
  HoraConvention,
  HoraryLilly,
  HouseSystem,
  JyotishaChart,
  NatalChart,
  NatalOrbConvention,
  NodeDrishti,
  OrbConventionInfo,
  PassageRange,
  PlanetaryHour,
  ReturnChart,
  Profections,
  MorinDirections,
  PrimaryDirections,
  CompositeChart,
  DavisonChart,
  Synastry,
  PlacidusProgression,
  PlacidusSecondary,
  ReturnKind,
  SignIngress,
  SkyChart,
  SkyPassage,
  Station,
  TransitChart,
  VargaId,
  TransitPassage,
  VoidOfCourse,
  Zodiac,
} from '@dodicisegni/core';
import { DEFAULT_ORB_CONVENTION } from './orbite';
import type { Location } from '@dodicisegni/geo';
import type {
  ParametriRelazione,
  ParametriTransiti,
  ScuolaRivoluzione,
  TavoleRelazione,
  TavoleRivoluzione,
  TavoleTransiti,
} from '@dodicisegni/lettura';
import type { BirthInput } from './birth';
import { refinedCoordinates } from './birth';
import type { MomentInput } from './moment';
import { shiftDate } from './moment';
import { VERSION, VERSION_HEADER } from './version';

/** Errore con un messaggio già presentabile a schermo. */
export class RequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RequestError';
  }
}

/**
 * La località dietro un identificativo.
 *
 * Serve alle pagine che si rimettono in piedi da un indirizzo: là il luogo è un
 * numero, e per riempire il campo di ricerca ci vogliono il nome e il fuso.
 * `null` quando quel numero non è di nessuno — un indirizzo scritto a mano, o
 * un dataset reimportato — e la pagina prosegue senza luogo invece di fermarsi.
 */
export async function fetchLocation(id: number): Promise<Location | null> {
  try {
    const body = await request<{ results: Location[] }>(
      `/api/locations?id=${id}`,
      'Località non trovata',
    );
    return body.results[0] ?? null;
  } catch {
    return null;
  }
}

export interface ChartResponse {
  chart: NatalChart;
  place?: { label: string; refined: boolean };
}

export interface ChartOptionsInput {
  houseSystem: HouseSystem;
  minorAspects: boolean;
  /**
   * Lo zodiaco. Omesso o `tropicale`, **non finisce nell'indirizzo**.
   *
   * Questi indirizzi sono fatti per essere condivisi, e il predefinito scritto
   * ogni volta è rumore in una cosa che si incolla in un messaggio. Il motore
   * legge la stessa cosa da un parametro assente.
   */
  zodiac?: Zodiac;
  /** Vale solo con `zodiac: 'siderale'`. Omesso vale Lahiri. */
  ayanamsa?: AyanamsaId;
  /**
   * La scuola delle dignità da aggiungere alle comuni. Omessa, non finisce
   * nell'indirizzo, come lo zodiaco tropicale. Vale solo nel tropicale.
   */
  dignitySchool?: DignitySchool;
  /**
   * La convenzione delle orbite. Omessa o predefinita, non finisce
   * nell'indirizzo, come lo zodiaco tropicale.
   */
  orbConvention?: NatalOrbConvention;
}

/**
 * Scrive zodiaco e ayanamsa nei parametri, se c'è qualcosa da scrivere.
 *
 * Una funzione sola perché la regola — il tropicale non si scrive, l'ayanamsa
 * solo accanto al siderale — vale per il tema e per il cielo, e due copie si
 * disallineerebbero al primo cambiamento.
 */
function setZodiac(parameters: URLSearchParams, options: ChartOptionsInput): void {
  // Le orbite stanno qui perché valgono per gli stessi due indirizzi, tema e
  // cielo, con la stessa regola: il predefinito non si scrive.
  if (options.orbConvention && options.orbConvention !== DEFAULT_ORB_CONVENTION) {
    parameters.set('orbConvention', options.orbConvention);
  }
  if (options.zodiac !== 'siderale') return;
  parameters.set('zodiac', 'siderale');
  if (options.ayanamsa) parameters.set('ayanamsa', options.ayanamsa);
}

/**
 * L'orologio dell'ora di nascita, scritto solo quando non è quello del fuso:
 * è il caso ordinario, e un indirizzo che lo ripetesse sarebbe più lungo
 * senza dire niente. Senza l'ora non c'è niente da leggere su nessun orologio.
 */
function setClock(parameters: URLSearchParams, birth: BirthInput): void {
  if (!birth.timeUnknown && birth.clock !== 'fuso') parameters.set('clock', birth.clock);
}

/**
 * Compone i parametri di `/api/chart`.
 *
 * `locationId` viaggia sempre insieme alle coordinate corrette, quando ci
 * sono: la località resta la fonte del fuso orario e del nome, il punto lo dà
 * chi chiama. Vedi `resolvePlace` in `routes/api/chart/+server.ts`.
 */
export function chartParameters(
  birth: BirthInput,
  options: ChartOptionsInput,
): URLSearchParams {
  if (!birth.location) throw new RequestError('Luogo di nascita non scelto.');

  const parameters = new URLSearchParams({
    date: birth.date,
    locationId: String(birth.location.id),
    houseSystem: options.houseSystem,
    minorAspects: String(options.minorAspects),
  });

  setZodiac(parameters, options);
  if (options.dignitySchool) parameters.set('dignitySchool', options.dignitySchool);

  if (!birth.timeUnknown && birth.time) parameters.set('time', birth.time);
  setClock(parameters, birth);

  const refined = refinedCoordinates(birth);
  if (refined) {
    parameters.set('latitude', String(refined.latitude));
    parameters.set('longitude', String(refined.longitude));
  }

  return parameters;
}

/**
 * `true` se dei parametri già composti parlano di questa nascita.
 *
 * Una figura che si ritrova tornando in una sezione può essere di una nascita
 * che nel frattempo, altrove, è stata cambiata. Si guardano i soli parametri
 * della nascita: le convenzioni possono essere diverse, e non importa.
 */
export function stessaNascita(birth: BirthInput, parameters: URLSearchParams): boolean {
  if (!birth.location) return false;
  const nascita = chartParameters(birth, { houseSystem: 'placidus', minorAspects: false });
  return ['date', 'time', 'clock', 'locationId', 'latitude', 'longitude'].every(
    (nome) => nascita.get(nome) === parameters.get(nome),
  );
}

export async function fetchChart(parameters: URLSearchParams): Promise<ChartResponse> {
  return request<ChartResponse>(`/api/chart?${parameters}`, 'Calcolo non riuscito');
}

/**
 * Il tema come tabella di testo, per chi deve portarselo via.
 *
 * Non si compone dal `NatalChart` che la pagina ha già in mano: la resa
 * compatta vive in `core`, e il client di `apps/web` da `core` importa solo
 * tipi. Riscriverla qui significherebbe due formattatori che divergono, e a
 * divergere sarebbe proprio il testo che qualcun altro legge.
 */
export async function fetchChartCompact(parameters: URLSearchParams): Promise<string> {
  return requestCompact('/api/chart', parameters, 'Tema non riletto');
}

/**
 * La resa compatta di una rotta: lo stesso indirizzo con `format=compact`.
 *
 * Non passa da `request` perché la risposta buona è testo e non JSON; quella
 * d'errore invece è JSON come altrove, e il messaggio si legge allo stesso
 * modo.
 */
async function requestCompact(
  path: string,
  parameters: URLSearchParams,
  failure: string,
): Promise<string> {
  const compatti = new URLSearchParams(parameters);
  compatti.set('format', 'compact');

  let response: Response;
  try {
    response = await chiedi(`${path}?${compatti}`);
  } catch {
    throw new RequestError(`${failure}: server non raggiungibile.`);
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    throw new RequestError(messageOf(body) ?? `${failure} (errore ${response.status}).`);
  }

  return response.text();
}

export interface JyotishaResponse {
  jyotisha: JyotishaChart;
  place?: { label: string; refined: boolean };
}

/**
 * Le scelte che questa sezione lascia fare.
 *
 * Zodiaco e case non ci sono: siderale e segni interi sono ciò che rende
 * vedico un tema, non un predefinito da cambiare. Restano le divergenze vere,
 * quelle su cui le scuole non concordano.
 */
export interface JyotishaOptionsInput {
  ayanamsa: AyanamsaId;
  /** 1, 2 o 3 ordini di dasha. */
  dashaLevels: 1 | 2 | 3;
  dashaYear: DashaYear;
  vargas: VargaId[];
  /** Come leggere il D-2. Si manda solo se il D-2 è fra i `vargas`. */
  hora: HoraConvention;
  drishtiNodes: NodeDrishti;
}

/**
 * Compone i parametri di `/api/jyotish`.
 *
 * Non riusa `chartParameters` e non è una dimenticanza: quello scrive sistema
 * di case, aspetti minori e zodiaco, che qui o non si scelgono o non esistono.
 * Le due funzioni condividono la nascita, non le opzioni.
 */
export function jyotishaParameters(
  birth: BirthInput,
  options: JyotishaOptionsInput,
): URLSearchParams {
  if (!birth.location) throw new RequestError('Luogo di nascita non scelto.');

  const parameters = new URLSearchParams({
    date: birth.date,
    locationId: String(birth.location.id),
    ayanamsa: options.ayanamsa,
    dashaLevels: String(options.dashaLevels),
    dashaYear: options.dashaYear,
    vargas: options.vargas.join(','),
    drishtiNodes: options.drishtiNodes,
  });

  if (!birth.timeUnknown && birth.time) parameters.set('time', birth.time);
  setClock(parameters, birth);
  if (options.vargas.includes('d2')) parameters.set('hora', options.hora);

  const refined = refinedCoordinates(birth);
  if (refined) {
    parameters.set('latitude', String(refined.latitude));
    parameters.set('longitude', String(refined.longitude));
  }

  return parameters;
}

export async function fetchJyotisha(parameters: URLSearchParams): Promise<JyotishaResponse> {
  return request<JyotishaResponse>(
    `/api/jyotish?${parameters}`,
    'Calcolo del tema vedico non riuscito',
  );
}

/** Lo stesso tema in forma compatta, per il prompt di lettura. */
export async function fetchJyotishaCompact(parameters: URLSearchParams): Promise<string> {
  return requestCompact('/api/jyotish', parameters, 'Tema vedico non riletto');
}

export interface SkyResponse {
  sky: SkyChart;
  place?: { label: string; refined: boolean };
}

/**
 * Compone i parametri di `/api/sky`.
 *
 * Non riusa quelli del tema perché non c'è nessuna nascita: il luogo è
 * facoltativo e l'istante non è riferito a niente.
 *
 * Il fuso resta quello di chi guarda anche quando si sceglie un luogo
 * lontano: l'ora scritta nel modulo deve corrispondere all'orologio di chi la
 * scrive. Il luogo serve solo a orientare assi e case.
 */
export function skyParameters(
  moment: MomentInput,
  options: ChartOptionsInput,
  location: Location | null,
): URLSearchParams {
  const parameters = new URLSearchParams({
    date: moment.date,
    timezone: moment.timezone,
    houseSystem: options.houseSystem,
    minorAspects: String(options.minorAspects),
  });

  setZodiac(parameters, options);
  if (options.dignitySchool) parameters.set('dignitySchool', options.dignitySchool);

  if (moment.time) parameters.set('time', moment.time);
  if (location) parameters.set('locationId', String(location.id));

  return parameters;
}

export async function fetchSky(parameters: URLSearchParams): Promise<SkyResponse> {
  return request<SkyResponse>(`/api/sky?${parameters}`, 'Calcolo del cielo non riuscito');
}

export interface SkyCalendarResponse {
  range: PassageRange;
  orbConvention?: OrbConventionInfo;
  passages: SkyPassage[];
  ingresses: SignIngress[];
  stations: Station[];
  warnings: string[];
}

/**
 * Compone i parametri del calendario del cielo.
 *
 * Non porta il luogo, che qui non serve a niente: un incontro fra due pianeti
 * avviene alla stessa ora ovunque lo si guardi. Resta il fuso, perché è in
 * quello che le date vanno lette.
 */
export function skyCalendarParameters(
  moment: MomentInput,
  months: number,
  zodiac?: Zodiac,
  ayanamsa?: AyanamsaId,
): URLSearchParams {
  const parameters = new URLSearchParams({
    from: moment.date,
    to: shiftDate(moment.date, 'month', months),
    timezone: moment.timezone,
  });

  // Qui lo zodiaco tocca i soli ingressi nei segni: un incontro fra due corpi
  // avviene nello stesso istante in entrambi. Vedi la rotta.
  if (zodiac === 'siderale') {
    parameters.set('zodiac', 'siderale');
    if (ayanamsa) parameters.set('ayanamsa', ayanamsa);
  }

  return parameters;
}

export async function fetchSkyCalendar(
  parameters: URLSearchParams,
  signal?: AbortSignal,
): Promise<SkyCalendarResponse> {
  return request<SkyCalendarResponse>(
    `/api/sky/calendar?${parameters}`,
    'Ricerca del calendario non riuscita',
    signal,
  );
}

export interface ElectionResponse {
  range: PassageRange;
  place: { label?: string; refined: boolean };
  hours: PlanetaryHour[];
  voids: VoidOfCourse[];
  filters?: { rulers?: BodyId[]; skipMoonVoid?: boolean };
  warnings: string[];
}

export interface ElectionFilters {
  /** `null` per tutte le ore: è il caso normale su archi brevi. */
  ruler: BodyId | null;
  skipMoonVoid: boolean;
}

/**
 * Compone i parametri dell'elezione.
 *
 * Il luogo è obbligatorio e non ha alternative: alba e tramonto vengono da lì.
 * L'arco è corto per costruzione — ventiquattro ore planetarie al giorno
 * riempiono in fretta uno schermo — e il fuso lo dà la località.
 */
export function electionParameters(
  location: Location,
  from: string,
  days: number,
  filters: ElectionFilters,
): URLSearchParams {
  const parameters = new URLSearchParams({
    locationId: String(location.id),
    from,
    to: shiftDate(from, 'day', days),
  });

  if (filters.ruler) parameters.set('rulers', filters.ruler);
  if (filters.skipMoonVoid) parameters.set('skipMoonVoid', 'true');

  return parameters;
}

export async function fetchElection(
  parameters: URLSearchParams,
  signal?: AbortSignal,
): Promise<ElectionResponse> {
  return request<ElectionResponse>(
    `/api/election?${parameters}`,
    'Calcolo dell\'elezione non riuscito',
    signal,
  );
}

export interface ElectionMomentsResponse {
  election: ElectionMoments;
}

/** Quanto deve durare un tratto per stare nella tabella: più corto non ci si comincia niente. */
export const DURATA_MINIMA_TRATTO = 20;

/** I momenti di Ramesey: la nascita vuole l'ora, e il luogo è quello dell'elezione. */
export function electionMomentsParameters(
  birth: BirthInput,
  location: Location,
  from: string,
  days: number,
  matter: ElectionMatterId,
): URLSearchParams {
  const parameters = new URLSearchParams({
    electionLocationId: String(location.id),
    from,
    to: shiftDate(from, 'day', days),
    matter,
    minMinutes: String(DURATA_MINIMA_TRATTO),
  });
  const nascita = chartParameters(birth, { houseSystem: 'regiomontano', minorAspects: false });
  for (const nome of ['date', 'time', 'clock', 'locationId', 'latitude', 'longitude']) {
    const valore = nascita.get(nome);
    if (valore !== null) parameters.set(nome, valore);
  }
  return parameters;
}

export async function fetchElectionMoments(
  parameters: URLSearchParams,
  signal?: AbortSignal,
): Promise<ElectionMomentsResponse> {
  return request<ElectionMomentsResponse>(`/api/election/moments?${parameters}`, 'Calcolo dei momenti non riuscito', signal);
}

export interface HoraryResponse {
  horary: HoraryLilly;
  place?: { label: string; refined: boolean };
}

/**
 * Compone i parametri di `/api/horary`.
 *
 * Il luogo è obbligatorio: senza non ci sono case, e senza case non c'è una
 * casa del quesito. Il fuso resta quello del modulo, come nel cielo: l'ora
 * scritta è quella dell'orologio di chi ha posto la domanda.
 *
 * La domanda scritta non ci entra: serve solo al prompt, che si compone nel
 * browser, e un indirizzo con dentro «tornerà?» finirebbe nella cronologia e
 * nei registri del server.
 */
export function horaryParameters(
  moment: MomentInput,
  location: Location,
  house: number,
  derivedFrom: number | null,
): URLSearchParams {
  const parameters = new URLSearchParams({
    date: moment.date,
    timezone: moment.timezone,
    locationId: String(location.id),
    house: String(house),
  });
  if (moment.time) parameters.set('time', moment.time);
  if (derivedFrom !== null) parameters.set('derivedFrom', String(derivedFrom));
  return parameters;
}

export async function fetchHorary(parameters: URLSearchParams): Promise<HoraryResponse> {
  return request<HoraryResponse>(`/api/horary?${parameters}`, 'Calcolo della figura non riuscito');
}

/** La figura in forma compatta, per il prompt: la stessa tabella che il server MCP dà agli agenti. */
export async function fetchHoraryCompact(parameters: URLSearchParams): Promise<string> {
  return requestCompact('/api/horary', parameters, 'Figura non riletta');
}

export interface TransitsResponse extends ChartResponse {
  transits: TransitChart;
  /** Il luogo da cui il transito è guardato, se ne è stato scelto uno. */
  transitPlace?: { label: string; refined: boolean };
}

/**
 * Compone i parametri di `/api/transits`.
 *
 * Sono quelli del tema più l'istante: i due endpoint condividono la parte
 * della nascita di proposito, e qui si vede perché — una funzione sola che
 * ne chiama un'altra, invece di due elenchi da tenere allineati.
 *
 * Il luogo del transito è facoltativo e viaggia con i nomi prefissati: senza
 * di essi sovrascriverebbe quello di nascita, che sta negli stessi parametri.
 */
export function transitParameters(
  birth: BirthInput,
  options: ChartOptionsInput,
  transit: MomentInput,
  location?: Location | null,
): URLSearchParams {
  const parameters = chartParameters(birth, options);

  parameters.set('transitDate', transit.date);
  parameters.set('transitTimezone', transit.timezone);
  // Un'ora vuota non si manda: al suo posto il motore usa mezzogiorno e lo
  // dichiara fra le avvertenze, che è più onesto di un mezzogiorno implicito.
  if (transit.time) parameters.set('transitTime', transit.time);
  if (location) parameters.set('transitLocationId', String(location.id));

  return parameters;
}

export async function fetchTransits(parameters: URLSearchParams): Promise<TransitsResponse> {
  return request<TransitsResponse>(`/api/transits?${parameters}`, 'Calcolo dei transiti non riuscito');
}

export interface ReturnsResponse extends ChartResponse {
  return: ReturnChart;
  /** Con la solare tropicale: il giorno, nel fuso di nascita, per le profezioni dell'anno che apre. */
  profectionDate?: string;
  returnPlace?: { label: string; refined: boolean };
}

/** Che rivoluzione chiedere: la solare di un anno, o la lunare che segue un giorno. */
export interface ReturnInput {
  kind: ReturnKind;
  /** Con la solare. */
  year: string;
  /** Con la lunare, `YYYY-MM-DD`. */
  from: string;
}

/**
 * Compone i parametri di `/api/returns`: quelli del tema, il tipo, l'anno o il
 * giorno, e il luogo dove il nativo si trova, se è stato scelto. Senza, la
 * figura si erige nel luogo di nascita, e la risposta lo dice.
 */
export function returnParameters(
  birth: BirthInput,
  options: ChartOptionsInput,
  request: ReturnInput,
  location?: Location | null,
): URLSearchParams {
  const parameters = chartParameters(birth, options);
  parameters.set('kind', request.kind);
  if (request.kind === 'solare') parameters.set('year', request.year);
  else parameters.set('from', request.from);
  if (location) parameters.set('returnLocationId', String(location.id));
  return parameters;
}

export async function fetchReturns(parameters: URLSearchParams): Promise<ReturnsResponse> {
  return request<ReturnsResponse>(`/api/returns?${parameters}`, 'Calcolo della rivoluzione non riuscito');
}

/** La rivoluzione in forma compatta: la stessa tabella che il server MCP dà agli agenti. */
export async function fetchReturnsCompact(parameters: URLSearchParams): Promise<string> {
  return requestCompact('/api/returns', parameters, 'Rivoluzione non riletta');
}

/** Le profezioni in forma compatta, come sopra. */
export async function fetchProfectionsCompact(parameters: URLSearchParams): Promise<string> {
  return requestCompact('/api/profections', parameters, 'Profezioni non rilette');
}

/**
 * Le tavole del prompt di una rivoluzione: il tema natale, la rivoluzione e,
 * con la solare, le profezioni dell'anno che apre e, con l'ora di nascita, le
 * direzioni primarie che vi cadono o vi sono in forza.
 *
 * Tutte con le dignità di Lilly, qualunque scuola sia scelta a schermo: il
 * documento giudica con Lilly, e la forza dei pianeti la vuole da CONDIZIONI
 * (LILLY), non a memoria. Le posizioni e le case non cambiano. `giorno` è
 * quello da cui leggere le profezioni, il giorno dopo il ritorno; `null` con
 * la lunare, che non ne ha.
 */
export async function fetchTavoleRivoluzione(
  quadro: URLSearchParams,
  giorno: string | null,
  scuola: ScuolaRivoluzione = 'lilly',
  luogoSolare: Location | null = null,
): Promise<TavoleRivoluzione> {
  const rivoluzione = parametriDellaLettura(quadro, scuola, luogoSolare);
  if (scuola === 'morin') {
    // Morin: il tema, la rivoluzione col suo confronto e, con la solare e
    // l'ora, le sue direzioni dell'anno; niente profezioni né direzioni di Lilly.
    const natale = new URLSearchParams(rivoluzione);
    for (const nome of ['kind', 'year', 'from', 'returnLocationId', 'returnLatitude', 'returnLongitude', 'returnTimezone', 'returnSchool', 'directionsOn', 'directionsTime', 'solarLocationId']) {
      natale.delete(nome);
    }
    // La lunare si giudica con la solare in corso: l'anno lo dice la risposta.
    const conOra = Boolean(natale.get('time'));
    const anno =
      rivoluzione.get('year') ??
      (conOra ? String((await fetchReturns(rivoluzione)).return.solarInForce?.year ?? '') : null);
    const [tema, figura, direzioni] = await Promise.all([
      fetchChartCompact(natale),
      fetchReturnsCompact(rivoluzione),
      anno && conOra ? fetchDirectionsCompact(morinDirectionParameters(natale, anno)) : undefined,
    ]);
    return { natale: tema, rivoluzione: figura, ...(direzioni === undefined ? {} : { direzioni }) };
  }
  const natale = new URLSearchParams(rivoluzione);
  for (const nome of ['kind', 'year', 'from', 'returnLocationId', 'returnLatitude', 'returnLongitude', 'returnTimezone']) {
    natale.delete(nome);
  }
  // Le direzioni dell'anno vogliono la solare e l'ora di nascita.
  const anno = rivoluzione.get('year');
  const direzioni = giorno !== null && anno && natale.get('time') ? new URLSearchParams(natale) : null;
  direzioni?.set('year', anno!);
  const [tema, figura, profezioni, direzioniDellAnno] = await Promise.all([
    fetchChartCompact(natale),
    fetchReturnsCompact(rivoluzione),
    giorno === null ? Promise.resolve(undefined) : fetchProfectionsCompact(profectionParameters(rivoluzione, giorno)),
    direzioni === null ? Promise.resolve(undefined) : fetchDirectionsCompact(direzioni),
  ]);
  return {
    natale: tema,
    rivoluzione: figura,
    ...(profezioni === undefined ? {} : { profezioni }),
    ...(direzioniDellAnno === undefined ? {} : { direzioni: direzioniDellAnno }),
  };
}

/** Le direzioni primarie in forma compatta; con `year`, quelle dell'anno di una rivoluzione solare. */
export async function fetchDirectionsCompact(parameters: URLSearchParams): Promise<string> {
  return requestCompact('/api/directions', parameters, 'Direzioni non rilette');
}

/**
 * I parametri di una rivoluzione per il prompt: con Lilly le sue dignità; con
 * Morin il suo confronto e le sole dignità comuni, quelle che usa (XXIII.17-18).
 * `luogoSolare`: dove il nativo era alla solare in corso, solo con la lunare di
 * Morin. Vedi `fetchTavoleRivoluzione`.
 */
export function parametriDellaLettura(
  quadro: URLSearchParams,
  scuola: ScuolaRivoluzione = 'lilly',
  luogoSolare: Location | null = null,
): URLSearchParams {
  const parametri = new URLSearchParams(quadro);
  if (scuola === 'morin') {
    parametri.delete('dignitySchool');
    parametri.set('returnSchool', 'morin');
    if (luogoSolare && parametri.get('kind') === 'lunare') parametri.set('solarLocationId', String(luogoSolare.id));
  } else {
    parametri.set('dignitySchool', 'lilly');
  }
  return parametri;
}

export interface ProfectionsResponse extends ChartResponse {
  profections: Profections;
}

/**
 * I parametri di `/api/profections`: quelli del tema e il giorno. Si compongono
 * da quelli della rivoluzione a schermo, così il tema è lo stesso.
 */
export function profectionParameters(quadro: URLSearchParams, date: string): URLSearchParams {
  const parameters = new URLSearchParams(quadro);
  for (const nome of ['kind', 'year', 'from', 'returnLocationId']) parameters.delete(nome);
  parameters.set('profectionDate', date);
  parameters.set('directions', 'true');
  return parameters;
}

export async function fetchProfections(
  parameters: URLSearchParams,
  signal?: AbortSignal,
): Promise<ProfectionsResponse> {
  return request<ProfectionsResponse>(
    `/api/profections?${parameters}`,
    'Calcolo delle profezioni non riuscito',
    signal,
  );
}

export interface DirectionsResponse extends ChartResponse {
  directions: PrimaryDirections;
}

/** I parametri di `/api/directions`: quelli del tema a schermo, e l'arco. */
export function directionParameters(tema: URLSearchParams, maxArc: number): URLSearchParams {
  const parameters = new URLSearchParams(tema);
  parameters.set('maxArc', String(maxArc));
  return parameters;
}

export async function fetchDirections(parameters: URLSearchParams, signal?: AbortSignal): Promise<DirectionsResponse> {
  return request<DirectionsResponse>(`/api/directions?${parameters}`, 'Calcolo delle direzioni non riuscito', signal);
}

export interface MorinDirectionsResponse extends ChartResponse {
  morinDirections: MorinDirections;
}

/**
 * I parametri delle direzioni di Morin di un anno: il tema di una rivoluzione a
 * schermo, senza ciò che è della rivoluzione, e l'anno.
 */
export function morinDirectionParameters(quadro: URLSearchParams, year: string): URLSearchParams {
  const parameters = new URLSearchParams(quadro);
  for (const nome of ['kind', 'from', 'returnLocationId', 'returnSchool', 'dignitySchool']) parameters.delete(nome);
  parameters.set('year', year);
  parameters.set('school', 'morin');
  return parameters;
}

export async function fetchMorinDirections(parameters: URLSearchParams, signal?: AbortSignal): Promise<MorinDirectionsResponse> {
  return request<MorinDirectionsResponse>(
    `/api/directions?${parameters}`,
    'Calcolo delle direzioni di Morin non riuscito',
    signal,
  );
}

export interface PlacidusSecondaryResponse extends ChartResponse {
  secondary: PlacidusSecondary;
}

export interface PlacidusProgressionResponse extends ChartResponse {
  progression: PlacidusProgression;
}

/** I parametri di `/api/placidus`: quelli del tema a schermo, il tipo e il giorno della vita. */
export function placidusParameters(tema: URLSearchParams, kind: 'secondary' | 'progression', date: string): URLSearchParams {
  const parameters = new URLSearchParams(tema);
  parameters.set('kind', kind);
  parameters.set('atDate', date);
  return parameters;
}

export async function fetchPlacidusSecondary(parameters: URLSearchParams, signal?: AbortSignal): Promise<PlacidusSecondaryResponse> {
  return request<PlacidusSecondaryResponse>(`/api/placidus?${parameters}`, 'Calcolo delle secondarie non riuscito', signal);
}

export async function fetchPlacidusProgression(
  parameters: URLSearchParams,
  signal?: AbortSignal,
): Promise<PlacidusProgressionResponse> {
  return request<PlacidusProgressionResponse>(`/api/placidus?${parameters}`, 'Calcolo delle progressioni non riuscito', signal);
}

export interface SynastryResponse {
  charts: [NatalChart, NatalChart];
  synastry: Synastry;
  places: Array<{ label: string; refined: boolean } | undefined>;
}

export interface CompositeResponse {
  charts: [NatalChart, NatalChart];
  composite: CompositeChart;
  places: Array<{ label: string; refined: boolean } | undefined>;
  residence?: { label: string; refined: boolean };
}

export interface DavisonResponse {
  charts: [NatalChart, NatalChart];
  davison: DavisonChart;
  places: Array<{ label: string; refined: boolean } | undefined>;
}

/** Le orbite di Davison che chi consulta può cambiare. */
/** Un campo svuotato è `null`, come lo dà `bind:value`: vale l'orbita predefinita. */
export interface DavisonOrbsInput {
  major: number | null;
  luminaryBonus: number | null;
  minor: number | null;
}

/** Scrive le orbite che ci sono; per le altre decide il motore. */
function mettiOrbite(parameters: URLSearchParams, orbs: DavisonOrbsInput): void {
  if (orbs.major !== null) parameters.set('orbMajor', String(orbs.major));
  if (orbs.luminaryBonus !== null) parameters.set('orbLuminaryBonus', String(orbs.luminaryBonus));
  if (orbs.minor !== null) parameters.set('orbMinor', String(orbs.minor));
}

/**
 * I parametri delle rotte delle relazioni: la prima nascita come il tema,
 * la seconda coi nomi `partner…`. Il luogo della seconda viaggia col suo
 * `partnerLocationId`, che dà anche il fuso.
 */
export function relationParameters(
  primo: BirthInput,
  secondo: BirthInput,
  options: { houseSystem: HouseSystem; minorAspects: boolean },
): URLSearchParams {
  const parameters = chartParameters(primo, { houseSystem: options.houseSystem, minorAspects: options.minorAspects });
  if (!secondo.location) throw new RequestError('Luogo della seconda nascita non scelto.');
  parameters.set('partnerDate', secondo.date);
  parameters.set('partnerLocationId', String(secondo.location.id));
  if (!secondo.timeUnknown && secondo.time) parameters.set('partnerTime', secondo.time);
  if (!secondo.timeUnknown && secondo.clock !== 'fuso') parameters.set('partnerClock', secondo.clock);
  const refined = refinedCoordinates(secondo);
  if (refined) {
    parameters.set('partnerLatitude', String(refined.latitude));
    parameters.set('partnerLongitude', String(refined.longitude));
  }
  return parameters;
}

export async function fetchSynastry(
  parameters: URLSearchParams,
  orbs: DavisonOrbsInput,
  signal?: AbortSignal,
): Promise<SynastryResponse> {
  const p = new URLSearchParams(parameters);
  mettiOrbite(p, orbs);
  return request<SynastryResponse>(`/api/synastry?${p}`, 'Calcolo della sinastria non riuscito', signal);
}

export async function fetchComposite(
  parameters: URLSearchParams,
  residence: Location | null,
  signal?: AbortSignal,
): Promise<CompositeResponse> {
  const p = new URLSearchParams(parameters);
  p.delete('houseSystem');
  if (residence) p.set('residenceLocationId', String(residence.id));
  return request<CompositeResponse>(`/api/composite?${p}`, 'Calcolo del composito non riuscito', signal);
}

export interface PassagesResponse extends ChartResponse {
  range: PassageRange;
  passages: TransitPassage[];
  orbConvention?: OrbConventionInfo;
  warnings: string[];
}

/**
 * Compone i parametri del calendario dei passaggi.
 *
 * L'arco parte dal giorno che si sta guardando: chi ha davanti il cielo di
 * una data vuole sapere che cosa si perfeziona a partire da lì, non da oggi.
 * Si compone dai parametri del quadro a schermo, quelli di
 * `transitParameters`, e non dal modulo: cambiato senza ricalcolare, darebbe i
 * passaggi di un'altra nascita sotto il tema vecchio.
 */
export function passageParameters(quadro: URLSearchParams, months: number): URLSearchParams {
  const parameters = new URLSearchParams(quadro);
  const from = quadro.get('transitDate') ?? '';

  for (const nome of ['transitDate', 'transitTime', 'transitLocationId']) parameters.delete(nome);
  parameters.set('from', from);
  parameters.set('to', shiftDate(from, 'month', months));

  return parameters;
}

/**
 * Le tavole del prompt dei transiti: il tema natale, il quadro dell'istante a
 * schermo e i passaggi esatti dei mesi che ne partono, come il calendario
 * della pagina.
 *
 * Dodici mesi se la tabella li regge; con gli aspetti minori possono passare
 * le righe che la forma compatta accetta, e allora tre. Il documento cita solo
 * date della tavola, e un calendario più corto vale più di nessuno.
 *
 * Coi parametri delle tavole arrivate, per gli indirizzi del prompt: quanti
 * mesi di passaggi si sa solo dopo averli chiesti.
 */
export async function fetchTavoleTransiti(
  quadro: URLSearchParams,
): Promise<{ tavole: TavoleTransiti; parametri: ParametriTransiti }> {
  const natale = new URLSearchParams(quadro);
  for (const nome of ['transitDate', 'transitTime', 'transitTimezone', 'transitLocationId']) natale.delete(nome);
  const [tema, transiti] = await Promise.all([
    fetchChartCompact(natale),
    requestCompact('/api/transits', quadro, 'Transiti non riletti'),
  ]);
  for (const mesi of [12, 3]) {
    const arco = passageParameters(quadro, mesi);
    try {
      const passaggi = await requestCompact('/api/transits/passages', arco, 'Passaggi non riletti');
      return { tavole: { natale: tema, transiti, passaggi }, parametri: { natale, quadro, passaggi: arco } };
    } catch (cause) {
      if (mesi === 3 || !(cause instanceof RequestError)) throw cause;
    }
  }
  return { tavole: { natale: tema, transiti }, parametri: { natale, quadro } };
}

export async function fetchPassages(
  parameters: URLSearchParams,
  signal?: AbortSignal,
): Promise<PassagesResponse> {
  return request<PassagesResponse>(
    `/api/transits/passages?${parameters}`,
    'Ricerca dei passaggi non riuscita',
    signal,
  );
}

/**
 * Una risposta di un'altra versione si richiede saltando la cache. Le rotte
 * lasciano tenere al browser un calcolo per un giorno: dopo un rilascio la
 * pagina nuova riceverebbe la risposta di prima, senza i campi che si aspetta.
 * Una volta sola: se a essere vecchia è la pagina, la risposta resta diversa.
 */
export async function chiedi(url: string, signal?: AbortSignal): Promise<Response> {
  const opzioni: RequestInit = signal ? { signal } : {};
  const risposta = await fetch(url, opzioni);
  const versione = risposta.headers.get(VERSION_HEADER);
  if (versione === null || versione === VERSION) return risposta;
  return fetch(url, { ...opzioni, cache: 'reload' });
}

/**
 * `signal` annulla la richiesta: chi lo passa controlla `signal.aborted` prima
 * di usare l'esito, e l'errore che esce da una richiesta annullata non è un
 * guasto da mostrare (`lib/corsa.ts`).
 */
async function request<T>(url: string, fallback: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await chiedi(url, signal);
  } catch {
    throw new RequestError(`${fallback}: server non raggiungibile.`);
  }

  // Una risposta di errore può non essere JSON — un reverse proxy davanti
  // all'applicazione risponde in HTML. Un corpo illeggibile non deve
  // diventare "server non raggiungibile", che manderebbe a cercare il guasto
  // dalla parte sbagliata: il server ha risposto, ed è quello che conta.
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message = messageOf(body);
    throw new RequestError(message ?? `${fallback} (errore ${response.status}).`);
  }

  if (body === null) throw new RequestError(`${fallback}: risposta non leggibile.`);
  return body as T;
}

function messageOf(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return null;
  const message = (body as { message?: unknown }).message;
  return typeof message === 'string' && message !== '' ? message : null;
}

/** Il tema di Davison: le case sono di Placido, il suo sistema, come i parametri delle relazioni le danno. */
export async function fetchDavison(parameters: URLSearchParams, signal?: AbortSignal): Promise<DavisonResponse> {
  return request<DavisonResponse>(`/api/davison?${parameters}`, 'Calcolo del tema di Davison non riuscito', signal);
}

/**
 * I parametri delle cinque tavole del prompt di una relazione: i due temi
 * natali e le tre scuole, con le opzioni delle tabelle a schermo (le orbite di
 * Davison, la residenza del composito). Servono due volte, a chiedere le
 * tavole e a scriverne gli indirizzi, e devono essere gli stessi.
 */
export function parametriDellaRelazione(
  primo: BirthInput,
  secondo: BirthInput,
  options: { houseSystem: HouseSystem; minorAspects: boolean },
  orbs: DavisonOrbsInput,
  residence: Location | null,
): ParametriRelazione {
  const coppia = relationParameters(primo, secondo, options);
  const sinastria = new URLSearchParams(coppia);
  mettiOrbite(sinastria, orbs);
  const composito = new URLSearchParams(coppia);
  composito.delete('houseSystem');
  if (residence) composito.set('residenceLocationId', String(residence.id));
  return {
    primo: chartParameters(primo, options),
    secondo: chartParameters(secondo, options),
    sinastria,
    composito,
    davison: coppia,
  };
}

/** Le tavole del prompt di una relazione, nella forma compatta che leggono gli agenti. */
export async function fetchTavoleRelazione(parametri: ParametriRelazione): Promise<TavoleRelazione> {
  const [temaPrimo, temaSecondo, s, c, d] = await Promise.all([
    fetchChartCompact(parametri.primo),
    fetchChartCompact(parametri.secondo),
    requestCompact('/api/synastry', parametri.sinastria, 'Sinastria non riletta'),
    requestCompact('/api/composite', parametri.composito, 'Composito non riletto'),
    requestCompact('/api/davison', parametri.davison, 'Tema di Davison non riletto'),
  ]);
  return { primo: temaPrimo, secondo: temaSecondo, sinastria: s, composito: c, davison: d };
}
