/**
 * Tipi pubblici del motore di calcolo.
 *
 * Tutte le longitudini eclittiche sono in gradi decimali nell'intervallo [0, 360).
 * Le latitudini geografiche sono positive a Nord, le longitudini geografiche
 * positive a Est (convenzione Swiss Ephemeris).
 */

export type ZodiacSign =
  | 'ariete'
  | 'toro'
  | 'gemelli'
  | 'cancro'
  | 'leone'
  | 'vergine'
  | 'bilancia'
  | 'scorpione'
  | 'sagittario'
  | 'capricorno'
  | 'acquario'
  | 'pesci';

export type BodyId =
  | 'sole'
  | 'luna'
  | 'mercurio'
  | 'venere'
  | 'marte'
  | 'giove'
  | 'saturno'
  | 'urano'
  | 'nettuno'
  | 'plutone'
  | 'nodo-nord'
  | 'nodo-sud'
  | 'lilith'
  | 'chirone';

export type HouseSystem =
  | 'placidus'
  | 'koch'
  | 'segni-interi'
  | 'equale'
  | 'regiomontano'
  | 'campano'
  | 'porfirio'
  | 'topocentrico'
  | 'alcabizio';

/**
 * Da dove si comincia a contare i segni.
 *
 * `tropicale` parte dal punto vernale, `siderale` dalle stelle fisse. Fra i
 * due corrono oggi più di ventiquattro gradi: quasi un segno, quindi non è una
 * sfumatura ma un altro tema. Vedi `ayanamsa.ts`.
 */
export type Zodiac = 'tropicale' | 'siderale';

/** Le convenzioni siderali esposte dal motore. */
export type AyanamsaId =
  | 'lahiri'
  | 'true-chitra'
  | 'krishnamurti'
  | 'raman'
  | 'yukteshwar'
  | 'fagan-bradley';

/**
 * L'ayanamsa usato e quanto valeva in quell'istante.
 *
 * Il valore viaggia col risultato e non resta implicito: è la differenza fra
 * un tema che si può ricontrollare e uno di cui bisogna fidarsi. Chi segue
 * un'altra scuola sottrae la differenza invece di rifare tutto.
 */
export interface AyanamsaInfo {
  id: AyanamsaId;
  /** Il nome con cui la convenzione si trova sui libri. */
  name: string;
  /** Scarto fra longitudine tropicale e siderale, in gradi decimali. */
  degrees: number;
}

/**
 * Lo zodiaco in cui esprimere le longitudini.
 *
 * Un'opzione e non un motore a parte: cambiare zodiaco è cambiare l'origine da
 * cui si contano i gradi, non il modo di calcolarli. Le portano tutte le
 * funzioni che riportano un segno.
 */
export interface ZodiacOptions {
  /** Default: `tropicale`. */
  zodiac?: Zodiac;
  /** Vale solo nello zodiaco siderale. Default: `lahiri`. */
  ayanamsa?: AyanamsaId;
}

/** I ventisette nakshatra, nell'ordine a partire da 0° dell'Ariete siderale. */
export type NakshatraId =
  | 'ashwini'
  | 'bharani'
  | 'krittika'
  | 'rohini'
  | 'mrigashira'
  | 'ardra'
  | 'punarvasu'
  | 'pushya'
  | 'ashlesha'
  | 'magha'
  | 'purva-phalguni'
  | 'uttara-phalguni'
  | 'hasta'
  | 'chitra'
  | 'swati'
  | 'vishakha'
  | 'anuradha'
  | 'jyeshtha'
  | 'mula'
  | 'purva-ashadha'
  | 'uttara-ashadha'
  | 'shravana'
  | 'dhanishta'
  | 'shatabhisha'
  | 'purva-bhadrapada'
  | 'uttara-bhadrapada'
  | 'revati';

/**
 * Dove cade una longitudine fra i ventisette nakshatra.
 *
 * Vale **solo su una longitudine siderale**: un nakshatra è un tratto di cielo
 * fra stelle fisse. Vedi `nakshatra.ts`.
 */
export interface NakshatraPosition {
  id: NakshatraId;
  /** Il nome in sanscrito, che non si traduce. */
  name: string;
  /** Posizione nei ventisette, 1-27. */
  index: number;
  /**
   * Il graha che lo regge, nell'ordine vimshottari.
   *
   * `nodo-nord` e `nodo-sud` vanno letti come Rahu e Ketu: in questo sistema
   * non sono punti calcolati ma graha con un nome. Vedi `GRAHA_NAMES`.
   */
  lord: BodyId;
  /** Il quarto di nakshatra, 1-4. Ognuno misura 3°20'. */
  pada: 1 | 2 | 3 | 4;
  /** Posizione dentro il nakshatra in gradi decimali, [0, 13.333). */
  degree: number;
}

/** Le due metà del mese lunare: crescente e calante. */
export type Paksha = 'shukla' | 'krishna';

/**
 * Il tithi: il giorno lunare, cioè dodici gradi di distanza fra Luna e Sole.
 *
 * Non dura un giorno solare. La Luna si allontana dal Sole di dodici gradi in
 * poco più di ventidue ore quando corre e in quasi ventisette quando è lenta,
 * quindi un tithi può cominciare e finire nello stesso giorno civile oppure
 * saltarne uno.
 */
export interface Tithi {
  /** Posizione nel mese lunare, 1-30. */
  index: number;
  /** Il nome in sanscrito. */
  name: string;
  paksha: Paksha;
  /** Posizione dentro il paksha, 1-15. */
  numberInPaksha: number;
  /** Quanto del tithi è già percorso, in gradi [0, 12). */
  degree: number;
}

/** Il karana: mezzo tithi, sei gradi di allontanamento. Sessanta in un mese. */
export interface Karana {
  /** Posizione nel mese lunare, 1-60. */
  index: number;
  name: string;
  /**
   * `false` per i quattro fissi, che nel mese compaiono una volta sola:
   * Kimstughna apre, Shakuni, Chatushpada e Naga chiudono. Gli altri sette
   * girano otto volte.
   */
  movable: boolean;
  /** Quanto del karana è già percorso, in gradi [0, 6). */
  degree: number;
}

/**
 * Lo yoga del panchanga: la **somma** delle due longitudini divisa in
 * ventisette.
 *
 * Non ha niente a che vedere con gli yoga combinatori di un tema, che sono
 * configurazioni fra pianeti. Qui è una delle cinque parti del calendario, e
 * la sua è l'unica formula che usi la somma invece della differenza — il che
 * la rende dipendente dall'ayanamsa il doppio delle altre.
 */
export interface PanchangaYoga {
  /** Posizione nei ventisette, 1-27. */
  index: number;
  name: string;
  /** Quanto dello yoga è già percorso, in gradi [0, 13.333). */
  degree: number;
}

/**
 * La vara: il giorno della settimana, che comincia **all'alba** e non a
 * mezzanotte.
 *
 * È la sola delle cinque parti che chieda un luogo, ed è la ragione per cui il
 * panchanga ne vuole uno. Fra mezzanotte e l'alba di lunedì regge ancora la
 * domenica — la stessa regola che governa le ore planetarie in `election.ts`.
 */
export interface Vara {
  /** Posizione nella settimana, 1-7, a partire da Ravivara (domenica). */
  index: number;
  name: string;
  /** Il graha che la regge. */
  lord: BodyId;
  /** L'alba da cui comincia, in UTC, ISO 8601. */
  sunrise: string;
  /** La stessa alba nel fuso richiesto. */
  local: string;
}

export interface PanchangaOptions {
  /**
   * La convenzione siderale. Default: `lahiri`.
   *
   * Lo zodiaco non è un'opzione: il panchanga è siderale per definizione, e
   * offrire una scelta che ha una risposta sola sarebbe una domanda finta.
   */
  ayanamsa?: AyanamsaId;
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/**
 * Il panchanga: le cinque parti in cui il calendario indiano divide un
 * istante.
 *
 * Tutto discende da due sole longitudini, e per questo stanno nel risultato:
 * chi vuole ricontrollare non deve fidarsi. Tithi e karana vengono dalla loro
 * **differenza**, e sono perciò indipendenti dall'ayanamsa — la scelta della
 * scuola non li tocca. Nakshatra e yoga no: il primo dipende da dove cade la
 * Luna, il secondo dalla somma, che l'ayanamsa sposta due volte.
 */
export interface Panchanga {
  input: LocalMoment;
  place: Place;
  time: ResolvedTime;
  ephemerisMode: EphemerisMode;
  /** Sempre siderale: il panchanga non esiste altrimenti. */
  zodiac: Zodiac;
  ayanamsa: AyanamsaInfo;
  /** Longitudine siderale del Sole, da cui si può rifare ogni conto. */
  sun: number;
  /** Longitudine siderale della Luna. */
  moon: number;
  tithi: Tithi;
  /** Assente alle latitudini polari, dove per settimane non c'è un'alba. */
  vara?: Vara;
  /** Il nakshatra della Luna, che è quello che si intende senza dire altro. */
  nakshatra: NakshatraPosition;
  yoga: PanchangaYoga;
  karana: Karana;
  /**
   * Avvertimenti non bloccanti: ora non indicata, alba non trovata, ripiego
   * sulle effemeridi Moshier.
   */
  warnings: string[];
}

/**
 * Quanti giorni valga un anno di dasha.
 *
 * Le scuole non concordano, e lo scarto non è trascurabile: su una mahadasha di
 * diciotto anni sono più di tre mesi, e cresce lungo la catena. `solare` è la
 * convenzione dei panchanga moderni e della maggior parte del software;
 * `savana` è l'anno tradizionale di trecentosessanta giorni, con cui i conti
 * tornano tondi.
 */
export type DashaYear = 'solare' | 'savana';

/**
 * Un periodo della catena vimshottari.
 *
 * Il livello dice di quale ordine sia: 1 mahadasha, 2 antardasha, 3
 * pratyantardasha. La struttura è annidata perché è annidato il sistema — ogni
 * periodo si divide nei nove secondo le stesse proporzioni.
 */
export interface DashaPeriod {
  /** Il graha che regge il periodo. `nodo-nord` è Rahu, `nodo-sud` è Ketu. */
  lord: BodyId;
  level: 1 | 2 | 3;
  /** Inizio in UTC, ISO 8601. */
  start: string;
  /** Fine in UTC: coincide con l'inizio del periodo successivo. */
  end: string;
  /** Gli stessi due istanti nel fuso della nascita. */
  local: { start: string; end: string };
  /** Durata in anni della convenzione scelta. */
  years: number;
  /** I sotto-periodi, se ne sono stati chiesti. */
  periods?: DashaPeriod[];
}

export interface VimshottariOptions {
  /**
   * Quanti ordini di periodo calcolare. Default 2.
   *
   * Un livello sono nove periodi, due sono ottantuno, tre settecentoventinove.
   * Il terzo si chiede quando serve: a un agente riempie il contesto, e a chi
   * legge un elenco di settecento righe non è un elenco.
   */
  levels?: 1 | 2 | 3;
  /** La lunghezza dell'anno. Default: `solare`. */
  yearLength?: DashaYear;
}

/**
 * La catena vimshottari a partire da una nascita.
 *
 * *Vimshottari* vuol dire centoventi, e tanti sono gli anni del ciclo intero.
 * Dove cominci lo dice il nakshatra della Luna alla nascita, e quanto ne resti
 * lo dice il punto esatto in cui la Luna si trovava dentro quel nakshatra: è
 * l'unico calcolo del motore in cui un secondo d'arco vale ore di calendario.
 */
export interface VimshottariDasha {
  /** Il nakshatra della Luna alla nascita: l'origine di tutta la catena. */
  nakshatra: NakshatraPosition;
  /**
   * Quanto restava della prima mahadasha alla nascita, in anni.
   *
   * È il numero che si riporta per primo in ogni lettura, e quello con cui si
   * verifica a colpo d'occhio che il conto sia stato fatto giusto.
   */
  balance: number;
  yearLength: DashaYear;
  /** Quanti giorni valga un anno, secondo la convenzione scelta. */
  daysPerYear: number;
  levels: 1 | 2 | 3;
  /** I nove mahadasha, dal primo in corso alla nascita. */
  periods: DashaPeriod[];
  /**
   * Avvertimenti non bloccanti: ora di nascita ignota, ripiego sulle
   * effemeridi Moshier.
   */
  warnings: string[];
}

/**
 * I varga calcolati.
 *
 * I sedici classici del BPHS, cap. 6.
 */
export type VargaId =
  | 'd1' | 'd2' | 'd3' | 'd4' | 'd7' | 'd9' | 'd10' | 'd12'
  | 'd16' | 'd20' | 'd24' | 'd27' | 'd30' | 'd40' | 'd45' | 'd60';

/** Le due metà di un segno nel D-2: la hora del Sole e quella della Luna. */
export type Hora = 'sole' | 'luna';

/**
 * Come si legge il D-2. `parashara` (predefinita) dà a ogni metà un luminare
 * e nessun segno, come il testo; `leone-cancro` manda la hora del Sole al
 * Leone e quella della Luna al Cancro, come l'uso corrente. Le altre quattro
 * sono letture moderne con un autore, ciascuna con un segno per metà, e i
 * conti del BPHS non le usano. Le fonti in `hora.ts`.
 */
export type HoraConvention =
  | 'parashara'
  | 'leone-cancro'
  | 'parivritti-dvaya'
  | 'kashinatha'
  | 'suprajarama'
  | 'uma-shambhu';

/** La convenzione della hora, come viaggia col risultato. */
export interface HoraConventionInfo {
  id: HoraConvention;
  name: string;
  /** L'opera e la pagina, o perché una pagina non c'è. */
  source: string;
}

/** Quello che ogni carta divisionale porta, abbia segni o no. */
interface VargaChartBase {
  varga: VargaId;
  /** Il nome sanscrito. */
  name: string;
  /**
   * Il numero che dà il nome al varga, **non sempre un conto di parti uguali**.
   * Il trimsamsa si chiama D-30 ma divide il segno in cinque tratti disuguali:
   * quanto e come si divida lo dice `rule`, che è l'unica a poterlo dire per
   * tutti.
   */
  divisions: number;
  /** La regola in una riga. Nel D-2 è quella della convenzione. */
  rule: string;
  /** Solo nel D-2: la convenzione con cui è stato letto. */
  convention?: HoraConventionInfo;
  /**
   * Solo nei varga fini (D-24, D-27, D-40, D-45, D-60): di quanti minuti l'ora di nascita
   * dovrebbe sbagliare perché lagna e Luna cambino segno, calcolato su questa
   * carta. Un segno di una parte da mezzo grado sembra preciso quanto gli
   * altri, e non lo è.
   */
  warnings?: string[];
}

/**
 * Una carta divisionale: gli stessi corpi in segni diversi.
 *
 * Porta con sé **la regola che l'ha prodotta**. Fra le sedici divisioni le
 * scuole divergono su più d'una, e un segno consegnato senza la regola non si
 * può ricontrollare: chi ne segue un'altra deve vederlo subito, invece di
 * scoprirlo confrontando i numeri con un altro programma.
 */
export interface SignVargaChart extends VargaChartBase {
  /** Ogni corpo ha un segno: è la forma di tutti i varga tranne il D-2 di Parashara. */
  kind: 'segni';
  positions: {
    id: BodyId;
    name: string;
    sign: ZodiacSign;
    /**
     * Se il graha era retrogrado, cioè *vakri*.
     *
     * Si porta in ogni varga e non solo nella rashi, ed è lecito perché
     * **la retrogradazione è del corpo e non del segno**: è il moto apparente
     * a quell'istante, e il varga non lo tocca — sposta dove il corpo cade,
     * non come si muove. Il grado invece resta fuori, e per la ragione
     * opposta: dentro un segno di varga non è definito. Il trimsamsa divide
     * il segno in cinque tratti disuguali, e là un «grado nel segno» non
     * esiste in nessun senso che si possa ricalcolare.
     */
    retrograde: boolean;
    /**
     * Solo per i sette graha dal Sole a Saturno: in quali dei loro segni di
     * uccha, moolatrikona, proprio e neecha cade il segno del varga, **per
     * segno e tutte insieme** (vuoto se nessuno). Non è la dignità della
     * rashi, che il grado decide: qui il grado non c'è. Vedi
     * `parasharaSignDignities` e `dignitySource`.
     */
    dignitySigns?: ParasharaDignity[];
    /** Solo nel D-60: in quale dei sessanta mezzi gradi cade, e il suo nome. */
    shashtiamsa?: Shashtiamsa;
  }[];
  /** Il segno del lagna. Assente se il tema non ha un Ascendente. */
  ascendant?: ZodiacSign;
  /** Solo nel D-60, e solo se c'è il lagna: il suo shashtiamsa. */
  ascendantShashtiamsa?: Shashtiamsa;
  /** Da dove vengono `dignitySigns`, e che cosa non sono. */
  dignitySource: string;
  /** Solo nel D-60: da dove vengono i nomi di `shashtiamsa`, e che cosa manca. */
  shashtiamsaSource?: string;
  /**
   * Gli arudha dei nove graha contati coi segni di questo varga, secondo
   * Narasimha Rao (§9.5). Dove la catena guarda il grado, che qui non c'è,
   * possono restare indeterminati; `source` lo dice.
   */
  grahaArudhas: GrahaArudhas;
}

/**
 * Uno dei sessanta mezzi gradi del segno, col nome che BPHS 6.34-40 gli dà.
 *
 * Il nome è un nome e basta. Il verso 41 divide i sessanta in benefici e
 * malefici, e la tavola di Santhanam (pp. 84-86) segna ciascuno con una (B) o
 * una (M): quel giudizio resta fuori, come le altre letture sull'effetto, e
 * `shashtiamsaSource` lo dice.
 */
export interface Shashtiamsa {
  /** Il mezzo grado del segno, da 1 (0°-0°30') a 60 (29°30'-30°). */
  part: number;
  /**
   * Il numero del nome nella lista del verso, da 1 (Ghora) a 60 (Chandra
   * Rekha). Nei segni dispari è `part`; nei pari la lista si legge al
   * rovescio (6.40), e vale 61 − `part`.
   */
  number: number;
  /** Il nome, nella grafia della tavola di Santhanam. */
  name: string;
}

/**
 * Il D-2 secondo Parashara: ogni corpo nella hora di un luminare, senza segno.
 *
 * È un altro tipo e non un `SignVargaChart` con il segno facoltativo perché
 * chi riceve una carta divisionale la deve poter disegnare o impaginare senza
 * scoprire a metà che un segno manca: il discriminante `kind` lo dice prima.
 */
export interface HoraVargaChart extends VargaChartBase {
  kind: 'signori';
  varga: 'd2';
  convention: HoraConventionInfo;
  positions: {
    id: BodyId;
    name: string;
    hora: Hora;
    retrograde: boolean;
  }[];
  /** La hora del lagna. Assente se il tema non ha un Ascendente. */
  ascendant?: Hora;
}

/** Una carta divisionale: con i segni, o il D-2 con i soli luminari. */
export type VargaChart = SignVargaChart | HoraVargaChart;

/**
 * Se e come i nodi gettino drishti.
 *
 * `nessuna` è la forma classica: Parashara la drishti la dà ai sette, e quella
 * dei nodi è aggiunta più tarda. `gioviana` dà a Rahu e Ketu la quinta, la
 * settima e la nona, come Giove. È una divergenza fra scuole, quindi si dichiara
 * invece di sceglierla in silenzio.
 */
export type NodeDrishti = 'nessuna' | 'gioviana';

/** Chi può ricevere uno sguardo: un graha, oppure il lagna. */
export type DrishtiTarget = BodyId | 'lagna';

/**
 * Uno sguardo fra due punti del tema.
 *
 * **I due lati non si scambiano.** Le case si contano sempre in avanti nello
 * zodiaco, quindi che `from` guardi `to` non implica il contrario: Saturno in
 * Ariete guarda i Gemelli come terza casa, ma dai Gemelli l'Ariete è
 * l'undicesimo, e l'undicesima non la guarda nessuno.
 */
export interface Drishti {
  from: BodyId;
  fromName: string;
  to: DrishtiTarget;
  toName: string;
  /**
   * A quante case di distanza, contando il segno di chi guarda come prima.
   * La settima è di tutti; la terza e la decima di Saturno, la quarta e
   * l'ottava di Marte, la quinta e la nona di Giove.
   */
  house: number;
}

export interface DrishtiOptions {
  /** Default: `nessuna`, che è la forma classica. */
  nodes?: NodeDrishti;
}

/**
 * Gli sguardi di un tema, sui graha e sui segni.
 *
 * I segni ci sono tutti, anche quelli disabitati: una drishti che cade su una
 * casa vuota è un dato che questo sistema usa, e tenerla fuori sarebbe il
 * motore che decide che cosa conti.
 */
export interface DrishtiChart {
  /** La convenzione applicata ai nodi, che viaggia col risultato. */
  nodes: NodeDrishti;
  /** Gli sguardi che trovano qualcuno: un graha o il lagna. */
  aspects: Drishti[];
  /** I segni bersagliati da ciascun graha, occupati o no. */
  signs: { from: BodyId; fromName: string; house: number; sign: ZodiacSign }[];
  /** Avvertimenti non bloccanti: tema senza ora, e quindi senza lagna. */
  warnings: string[];
}

/**
 * Che cosa mostrare della carta impaginata.
 */
export interface ChartFormatOptions {
  /**
   * Aspetti, distribuzione e Parte di Fortuna. Default `true`.
   *
   * Sono **letture occidentali** degli stessi gradi: aspetti misurati a
   * orbite, un conteggio per elementi e modalità, una sorte di origine
   * ellenistica. In un tema vedico non sono un di più ma un errore di
   * categoria — là gli aspetti si contano a segni interi e gli elementi non si
   * contano affatto — e chi le trovasse stampate le userebbe.
   */
  westernSections?: boolean;
}

/** Le scuole delle dignità che si possono chiedere per nome. */
export type DignitySchool = 'lilly' | 'tolomeo' | 'bonatti' | 'valente';

/** Le due convenzioni dei domicili, che il tema porta affiancate. */
export type DomicileScheme = 'tradizionale' | 'moderno';

/** Che cosa un corpo ha nel segno in cui sta, nelle tavole comuni. */
export type Dignity = 'domicilio' | 'esaltazione' | 'esilio' | 'caduta';

/**
 * La dignità per cui un pianeta ne riceve un altro. Le ultime tre vengono
 * solo dal pacchetto di Lilly, a richiesta.
 */
export type ReceptionDignity = 'domicilio' | 'esaltazione' | 'triplicita' | 'termine' | 'faccia';

/** `receiver` riceve `received`: il secondo sta in una dignità del primo. */
export interface Reception {
  receiver: BodyId;
  received: BodyId;
  by: ReceptionDignity[];
  /**
   * Solo con la scuola di Bonatti, dove la ricezione nasce da
   * un'applicazione: per quale aspetto `received` si applica a `receiver`, e
   * a quanti gradi dall'esatto.
   */
  application?: { aspect: 'congiunzione' | 'sestile' | 'quadrato' | 'trigono'; distance: number };
}

/** Due pianeti ciascuno nella dignità dell'altro. */
export interface MutualReception {
  /** I due pianeti, nell'ordine dei corpi del tema. */
  bodies: [BodyId, BodyId];
  /** Per che cosa il primo riceve il secondo. */
  firstReceives: ReceptionDignity[];
  /** Per che cosa il secondo riceve il primo. */
  secondReceives: ReceptionDignity[];
}

/** Le voci della tavola di Lilly, dignità e debilità. */
export type LillyDignity =
  | 'domicilio'
  | 'esaltazione'
  | 'triplicita'
  | 'termine'
  | 'faccia'
  | 'esilio'
  | 'caduta';

/** Chi ha autorità su un grado dello zodiaco secondo Lilly, dignità per dignità. */
export interface LillyRulers {
  domicilio: BodyId;
  /** Il corpo esaltato nel segno, se ce n'è uno: in Leone, Scorpione e Acquario nessuno. */
  esaltazione?: BodyId;
  /** Assente senza la setta, fuori dall'acqua. */
  triplicita?: BodyId;
  termine: BodyId;
  faccia: BodyId;
}

/**
 * Le voci di Tolomeo, *Tetrabiblos* I.17-21: quattro dignità e una debilità.
 * Niente faccia ed esilio, che Tolomeo non ha.
 */
export type PtolemyDignity = 'domicilio' | 'esaltazione' | 'triplicita' | 'termine' | 'caduta';

/** Chi ha autorità su un grado dello zodiaco secondo Tolomeo. */
export interface PtolemyRulers {
  domicilio: BodyId;
  /** Il pianeta esaltato nel segno, se ce n'è uno: in Leone, Scorpione e Acquario nessuno. */
  esaltazione?: BodyId;
  /**
   * I signori del triangolo, tutti, nell'ordine di I.18: due, e tre
   * nell'acqua (Marte, la Luna e Venere). Sono signori a prescindere dalla
   * setta.
   */
  triplicita: BodyId[];
  /**
   * Chi governa il triangolo nella setta del tema: uno, e nell'acqua Marte
   * col co-reggente della setta. Assente senza la setta.
   */
  triplicitaDiSetta?: BodyId[];
  termine: BodyId;
}

/**
 * Le voci di Bonatti, *Decem tractatus* II, parte 2: le cinque dignità del
 * cap. V e le due debilità dei capp. VII e X.
 */
export type BonattiDignity =
  | 'domicilio'
  | 'esaltazione'
  | 'triplicita'
  | 'termine'
  | 'faccia'
  | 'esilio'
  | 'caduta';

/** Chi ha autorità su un grado dello zodiaco secondo Bonatti. */
export interface BonattiRulers {
  domicilio: BodyId;
  /** Il corpo esaltato nel segno, Nodi compresi, se ce n'è uno: in Leone, Scorpione e Acquario nessuno. */
  esaltazione?: BodyId;
  /**
   * I tre signori della triplicità (cap. XI): di giorno, di notte e il
   * partecipe, che lo è in tutte e due le sette. Sono signori a prescindere
   * dalla setta.
   */
  triplicita: { diurno: BodyId; notturno: BodyId; partecipe: BodyId };
  /** Chi governa la triplicità nella setta del tema. Assente senza la setta. */
  triplicitaDiSetta?: BodyId;
  termine: BodyId;
  faccia: BodyId;
}

/**
 * Le voci di Valente, *Anthologiae* I.2-3, II.1, III.4: quattro dignità e
 * una debilità. Niente faccia ed esilio, che in Valente non si sono trovati.
 */
export type ValensDignity = 'domicilio' | 'esaltazione' | 'triplicita' | 'termine' | 'caduta';

/** Chi ha autorità su un grado dello zodiaco secondo Valente. */
export interface ValensRulers {
  domicilio: BodyId;
  /** Il pianeta esaltato nel segno, se ce n'è uno: in Gemelli, Leone, Scorpione, Sagittario e Acquario nessuno. */
  esaltazione?: BodyId;
  /**
   * I tre signori del triangolo (II.1): chi presiede di giorno, chi di notte,
   * e il terzo, che coopera in tutte e due. Sono signori a prescindere dalla
   * setta.
   */
  triplicita: { diurno: BodyId; notturno: BodyId; terzo: BodyId };
  /** I tre nell'ordine della setta del tema: chi presiede, il secondo, il terzo. Assente senza la setta. */
  triplicitaDiSetta?: BodyId[];
  termine: BodyId;
}

/** Le tre stelle fisse della tavola di Lilly, p. 115. */
export type LillyStar = 'regolo' | 'spica' | 'algol';

/**
 * Le voci della tavola delle fortezze e debilità di Lilly, p. 115. Una voce
 * può stare da una parte o dall'altra secondo il pianeta: `orientale` è una
 * fortezza per Saturno, Giove e Marte e una debilità per Venere e Mercurio,
 * e `casa` dipende dalla casa.
 */
export type LillyScoreItem =
  | 'domicilio'
  | 'ricezione-domicilio'
  | 'esaltazione'
  | 'ricezione-esaltazione'
  | 'triplicita'
  | 'termine'
  | 'faccia'
  | 'esilio'
  | 'caduta'
  | 'peregrino'
  | 'casa'
  | 'diretto'
  | 'retrogrado'
  | 'veloce'
  | 'lento'
  | 'orientale'
  | 'occidentale'
  | 'crescente'
  | 'calante'
  | 'libero'
  | 'cazimi'
  | 'combusto'
  | 'sotto-i-raggi'
  | 'partile'
  | 'assediato'
  | 'segno'
  | 'aspetto'
  | 'stella';

/** Una riga del conto di Lilly: la voce, i punti e con che cosa. */
export interface LillyScoreRow {
  item: LillyScoreItem;
  /** Sempre positivi, come li stampa Lilly: è la colonna a dire il verso. */
  points: number;
  /** Per `casa`. */
  house?: number;
  /**
   * Per `partile`, e per `aspetto` nel conto della Parte di Fortuna: l'aspetto
   * e il corpo. Per le ricezioni: l'altro pianeta. Per `segno` e `termine`
   * della Parte di Fortuna: il signore dei termini.
   */
  aspect?: AspectId;
  with?: BodyId;
  /** Per `stella`. */
  star?: LillyStar;
  /** Per `segno`, nel conto della Parte di Fortuna. */
  sign?: ZodiacSign;
}

/**
 * La Parte di Fortuna nel conto di Lilly: la tavola di p. 145, applicata come
 * a p. 180. La Parte è quella di p. 144, Ascendente più Luna meno Sole di
 * giorno e di notte («Ptolomie, day and night takes it as above directed»),
 * a prescindere dalla formula che il tema usa per la sua.
 */
export interface LillyFortuneConditions {
  longitude: number;
  sign: ZodiacSign;
  /** Con la regola dei cinque gradi, come i pianeti. */
  house: number;
  /** Distanza dal Sole e lo stato, con le soglie dei pianeti (p. 113). */
  sun: { distance: number; state: LillySolarState };
  score: {
    fortitudes: LillyScoreRow[];
    debilities: LillyScoreRow[];
    totals: { fortitudes: number; debilities: number; net: number };
  };
}

/** Il rapporto col Sole secondo Lilly, p. 113. */
export type LillySolarState = 'cazimi' | 'combusto' | 'sotto-i-raggi' | 'libero';

/** Le condizioni di uno dei sette pianeti a un istante, e il suo conto. */
export interface LillyBodyConditions {
  id: BodyId;
  name: string;
  /**
   * La casa secondo Lilly: quella del tema, salvo che il pianeta stia entro
   * cinque gradi dalla cuspide successiva (p. 33). Assente senza l'ora.
   */
  house?: number;
  angularity?: 'angolare' | 'succedente' | 'cadente';
  /** Distanza dal Sole in gradi e lo stato che ne segue. Assente per il Sole. */
  sun?: { distance: number; state: LillySolarState };
  /**
   * Orientale o occidentale del Sole, p. 114. Per la Luna occidentale vuol
   * dire crescente. Assente per il Sole.
   */
  phase?: 'orientale' | 'occidentale';
  motion: {
    /** Gradi al giorno, col segno: negativa se retrogrado. */
    speed: number;
    /** Il moto medio di Lilly, gradi al giorno (libro I, pp. 57-80). */
    mean: number;
    pace: 'veloce' | 'lento' | 'medio';
    direction: 'diretto' | 'retrogrado';
  };
  /** Nessuna delle cinque dignità essenziali nel grado, p. 112. */
  peregrine: boolean;
  /** Fra Saturno e Marte nello stesso segno, p. 114. */
  besieged: boolean;
  /** Longitudine dell'antiscion (p. 90) e del contrantiscion. */
  antiscion: number;
  contrantiscion: number;
  /**
   * Il conto della tavola di p. 115, riga per riga, e le tre somme come le fa
   * Lilly a pp. 178-181: le fortezze, le debilità, e la differenza.
   */
  score: {
    fortitudes: LillyScoreRow[];
    debilities: LillyScoreRow[];
    totals: { fortitudes: number; debilities: number; net: number };
  };
}

/**
 * Le condizioni di un istante secondo Lilly, e il suo punteggio. Vedi
 * `condizioni-lilly.ts`.
 */
export interface LillyConditions {
  source: string;
  /**
   * Le letture fatte dove il testo lascia una scelta, una riga ciascuna:
   * chi legge Lilly in un altro modo sa che cosa rifare.
   */
  readings: string[];
  /** L'ora planetaria. Assente senza l'ora o dove il Sole non sorge. */
  hour?: PlanetaryHourAt;
  /** I gradi dell'Ascendente che Lilly sconsiglia di giudicare, p. 122. */
  ascendant?: { signDegree: number; early: boolean; late: boolean };
  /** La Luna fra 15° della Bilancia e 15° dello Scorpione, p. 122. */
  moonInViaCombusta?: boolean;
  /** Le longitudini delle tre stelle all'istante, se il catalogo c'è. */
  stars?: Record<LillyStar, number>;
  /** Le voci del conto che non si sono potute calcolare, e perché. */
  missing: string[];
  bodies: LillyBodyConditions[];
  /** La Parte di Fortuna e il suo conto, p. 145. Assente senza l'ora. */
  partOfFortune?: LillyFortuneConditions;
}

/**
 * Le dignità occidentali di un tema tropicale. Vedi `dignita.ts`,
 * `dignita-lilly.ts`, `dignita-tolomeo.ts`, `dignita-bonatti.ts` e
 * `dignita-valente.ts`.
 *
 * Come per le altre dottrine, ogni blocco porta la sua fonte, e dove le scuole
 * divergono ci sono tutte e due: i domicili in due colonne mai fuse, e le
 * tavole di una scuola solo se la si è chiesta per nome.
 */
export interface WesternDignities {
  /** Da dove vengono le tavole comuni, una riga per tavola. */
  sources: {
    domicili: Record<DomicileScheme, string>;
    esilio: string;
    esaltazione: string;
  };
  /** Il signore di ciascun segno, nelle due convenzioni. */
  signLords: Record<ZodiacSign, Record<DomicileScheme, BodyId>>;
  /**
   * Ogni corpo del tema con le sue dignità nelle due convenzioni. Esaltazione
   * e caduta stanno solo nella tradizionale, l'unica che ne abbia una tavola
   * con un autore.
   */
  bodies: {
    id: BodyId;
    name: string;
    sign: ZodiacSign;
    dignities: Record<DomicileScheme, Dignity[]>;
  }[];
  /**
   * Le ricezioni fra i sette pianeti. `counted` dice per quali dignità sono
   * state contate, come `Distribution.counted`: senza la scuola, con Tolomeo
   * e con Valente, che la ricezione non la definiscono, domicilio ed
   * esaltazione secondo Lilly; con Lilly, tutte e cinque; con Bonatti tutte
   * e cinque, ma con la sua regola, che vuole un'applicazione e due minori
   * insieme (`application`, `BONATTI_RECEPTION_SOURCE`).
   */
  receptions: {
    source: string;
    counted: ReceptionDignity[];
    single: Reception[];
    mutual: MutualReception[];
  };
  /** Il pacchetto di Lilly, solo se chiesto con `dignitySchool: 'lilly'`. */
  lilly?: {
    school: 'lilly';
    source: string;
    /**
     * Per ogni corpo, i signori del grado in cui sta e le dignità che ha lì.
     * I signori sono un fatto del grado e ci sono per tutti; le dignità solo
     * per i sette pianeti e i Nodi, gli unici che la tavola nomina.
     */
    bodies: {
      id: BodyId;
      name: string;
      rulers: LillyRulers;
      dignities: LillyDignity[];
    }[];
    /**
     * Le condizioni accidentali dei sette e il punteggio di p. 115. Senza
     * l'ora mancano le case, e con loro le righe che ne dipendono: lo dice
     * `missing`.
     */
    conditions: LillyConditions;
  };
  /** Il pacchetto di Tolomeo, solo se chiesto con `dignitySchool: 'tolomeo'`. */
  tolomeo?: {
    school: 'tolomeo';
    source: string;
    /** La tavola dei termini seguita, e le sue varianti. */
    termsSource: string;
    /**
     * Per ogni corpo, i signori del grado in cui sta e le dignità che ha lì.
     * I signori ci sono per tutti; le dignità solo per i sette pianeti.
     */
    bodies: {
      id: BodyId;
      name: string;
      rulers: PtolemyRulers;
      dignities: PtolemyDignity[];
    }[];
  };
  /** Il pacchetto di Bonatti, solo se chiesto con `dignitySchool: 'bonatti'`. */
  bonatti?: {
    school: 'bonatti';
    source: string;
    /** La tavola dei termini seguita, e come si rapporta a quella di Tolomeo. */
    termsSource: string;
    /**
     * Per ogni corpo, i signori del grado in cui sta e le dignità che ha lì.
     * I signori ci sono per tutti; le dignità per i sette pianeti, e per i
     * Nodi solo esaltazione e caduta.
     */
    bodies: {
      id: BodyId;
      name: string;
      rulers: BonattiRulers;
      dignities: BonattiDignity[];
    }[];
  };
  /** Il pacchetto di Valente, solo se chiesto con `dignitySchool: 'valente'`. */
  valente?: {
    school: 'valente';
    source: string;
    /** La tavola dei termini seguita, e dove il testo di Valente se ne scosta. */
    termsSource: string;
    /**
     * Per ogni corpo, i signori del grado in cui sta e le dignità che ha lì.
     * I signori ci sono per tutti; le dignità solo per i sette pianeti.
     */
    bodies: {
      id: BodyId;
      name: string;
      rulers: ValensRulers;
      dignities: ValensDignity[];
    }[];
  };
}

/**
 * Che cosa mettere nel tema vedico.
 *
 * I predefiniti sono il taglio che serve a una lettura: due ordini di dasha e
 * il solo navamsa. Il terzo ordine sono settecentoventinove righe e le altre
 * carte divisionali riguardano un'area ciascuna: chi le vuole le chiede.
 */
export interface JyotishaOptions {
  /** Default: due ordini. */
  dasha?: VimshottariOptions;
  /** Default: il solo `d9`. */
  vargas?: VargaId[];
  /** Come leggere il D-2, se c'è fra i `vargas`. Default: `parashara`. */
  hora?: HoraConvention;
  /** Default: la forma classica, senza sguardi dei nodi. */
  drishti?: DrishtiOptions;
  /**
   * Dove cercare le effemeridi per l'alba delle avastha. Default: quello di
   * `initEphemeris`.
   */
  ephemerisPath?: string;
}

/**
 * La dignità di un graha nel suo segno secondo Parashara: esaltazione,
 * moolatrikona (il tratto migliore di uno dei segni propri), segno proprio,
 * debilitazione. Vedi `dignita-parashara.ts`.
 */
export type ParasharaDignity = 'uccha' | 'moolatrikona' | 'swakshetra' | 'neecha';

/** Le dignità di un tema vedico, con la scuola e la fonte che le assegnano. */
export interface ParasharaDignities {
  school: 'parashara';
  /** La fonte con i versi e le pagine, come la regola di un varga. */
  source: string;
  /** Il signore di ciascun segno, dalla stessa fonte. */
  signLords: Record<ZodiacSign, BodyId>;
  /**
   * I sette graha dal Sole a Saturno che la carta contiene, poi Rahu e Ketu.
   * Per i sette vale 3.49-54, col grado; per i nodi 47.34-36, solo per segno.
   */
  grahas: {
    id: BodyId;
    name: string;
    sign: ZodiacSign;
    signDegree: number;
    /**
     * `null` quando il graha non ha nessuna delle quattro nel suo segno, e
     * sempre per Rahu e Ketu: per loro vedi `signDignities`.
     */
    dignity: ParasharaDignity | null;
    /**
     * Solo per Rahu e Ketu: in quali dei loro segni di BPHS 47.34-36 cade il
     * nodo, tutte le corrispondenze nell'ordine del verso (uccha,
     * moolatrikona, segno proprio). Il testo non dà gradi né tratti, quindi
     * una sola dignità non si può scegliere: per Ketu lo Scorpione è insieme
     * uccha e segno proprio. Neecha non c'è, perché il verso non la dà.
     * Vuoto fuori da quei segni.
     */
    signDignities?: ParasharaDignity[];
    /**
     * Solo con uccha e neecha: il grado del segno dove l'esaltazione, o la
     * debilitazione, è più profonda. Il testo lo dà come numero intero e non
     * dice se intenda il punto o il grado che vi finisce.
     */
    deepestDegree?: number;
  }[];
}

/**
 * La relazione fra due graha secondo BPHS 3.55-58, coi nomi sanscriti.
 *
 * `Maitri` è quella naturale (*naisargika*, 3.55) e temporanea
 * (*tatkalika*, 3.56); `CompoundMaitri` la composta (*panchadha*, 3.57-58),
 * che ha cinque gradi.
 */
export type Maitri = 'mitra' | 'sama' | 'shatru';
export type CompoundMaitri = 'adhimitra' | 'mitra' | 'sama' | 'shatru' | 'adhishatru';

/**
 * Le relazioni fra i sette graha di un tema, BPHS 3.55-58.
 *
 * **Hanno un verso**: che il Sole sia amico della Luna non dice niente di
 * come la Luna stia col Sole. La naturale non cambia da un tema all'altro e
 * si ricava dalla regola di 3.55, non da una tavola; la temporanea dipende
 * dai segni che i due occupano nella rashi. Rahu e Ketu non ci sono: il
 * verso non li nomina.
 */
export interface GrahaRelationships {
  /** Versi, pagine e regole, in una riga. */
  source: string;
  pairs: {
    from: BodyId;
    to: BodyId;
    naisargika: Maitri;
    /** `mitra` o `shatru`: la temporanea non ha il grado di mezzo. */
    tatkalika: Exclude<Maitri, 'sama'>;
    panchadha: CompoundMaitri;
  }[];
}

/**
 * Gli arudha (pada) dei dodici bhava, BPHS 29.1-5.
 *
 * Per lo Scorpione e l'Acquario, che hanno due signori (46.157: Marte e
 * Ketu, Saturno e Rahu), si conta dal più forte (29.7), scelto con la
 * procedura di 46.158-166; `lordChoice` dice quale regola ha deciso.
 */
export interface Arudhas {
  /** Versi, pagine e la lettura seguita per i due signori, in una riga. */
  source: string;
  padas: {
    /** Il bhava, 1-12 dal lagna. */
    bhava: number;
    /** Il nome del pada, come in Santhanam a p. 295: Lagna Pada, Dhana Pada… */
    name: string;
    /** Il segno del bhava. */
    sign: ZodiacSign;
    /** Il signore da cui si è contato. */
    lord: BodyId;
    /** Solo per Scorpione e Acquario: perché quel signore e non l'altro. */
    lordChoice?: string;
    /** Il segno del pada. */
    pada: ZodiacSign;
  }[];
}

/** I quattro schemi di BPHS 6.42 e 7.17-20, dal più breve al completo. */
export type VargaScheme = 'shadvarga' | 'saptavarga' | 'dashavarga' | 'shodashavarga';

/**
 * Il vimshopaka, la forza su venti punti di BPHS 7.17-27.
 *
 * In ogni varga il graha prende un punteggio (*varga viswa*, 7.24-25): 20
 * se il segno è suo, poi secondo la relazione composta col signore del
 * segno, da 18 (adhimitra) a 5 (adhishatru). Lo si moltiplica per il peso
 * del varga nello schema (*swaviswa*, 7.17-23) e si divide per 20 (7.26):
 * la somma è la forza nello schema, al più 20. Le fasce di 7.26-27 («sotto
 * 5 non dà buoni risultati»…) sono un giudizio, e non sono riportate.
 */
export interface Vimshopaka {
  /** Versi, pagine e la tavola dei pesi seguita, in una riga. */
  source: string;
  /** I pesi di ciascun varga per schema, come nella tavola di Santhanam a p. 97. */
  weights: Record<VargaScheme, Partial<Record<VargaId, number>>>;
  grahas: {
    id: BodyId;
    name: string;
    /** Un elemento per ciascuno dei sedici varga, nell'ordine di `VARGAS`. */
    vargas: {
      varga: VargaId;
      /** Il signore del segno del varga, o del luminare nella hora di Parashara. */
      lord: BodyId;
      /** `swakshetra` se il graha è lui stesso il signore. */
      relation: CompoundMaitri | 'swakshetra';
      /** Il varga viswa: 20, 18, 15, 10, 7 o 5. */
      viswa: number;
    }[];
    /** La forza in ciascuno schema, su 20. */
    schemes: { scheme: VargaScheme; points: number }[];
  }[];
}

/**
 * Perché un varga è buono per un graha, secondo BPHS 6.52 letto da
 * Santhanam: il segno di uccha, di moolatrikona, proprio, un segno dei
 * signori dei kendra dall'arudha lagna; `hora` per il D-2 di Parashara, che
 * non ha segni e segue la nota di Santhanam a p. 90.
 */
export type GoodVargaReason = 'uccha' | 'moolatrikona' | 'swakshetra' | 'arudha' | 'hora';

/**
 * Un graha vicino al Sole secondo il *Surya Siddhanta* IX.6-9 e X.1: la
 * distanza in longitudine e il limite sotto cui il testo lo dice invisibile.
 */
export interface CombustionState {
  id: BodyId;
  name: string;
  /** Distanza dal Sole in longitudine, gradi, [0, 180]. */
  distance: number;
  /**
   * Distanza dal Sole in gradi di tempo (*kālāṃśa*, SS IX.4-5): la
   * differenza di ascensione obliqua all'orizzonte del luogo. Assente oltre
   * i circoli polari, dove uno dei due può non sorgere.
   */
  timeDegrees?: number;
  /** L'orizzonte a cui si misura: est se il graha è indietro rispetto al Sole, ovest se è avanti. */
  horizon?: 'est' | 'ovest';
  /** Quale delle due distanze ha deciso: i gradi di tempo, o la longitudine dove quelli mancano. */
  measure: 'gradi-di-tempo' | 'longitudine';
  /** Il limite del testo per questo graha, nel suo moto. */
  limit: number;
  /** Il moto che ha deciso il limite: conta solo per Mercurio e Venere. */
  retrograde: boolean;
  /** La distanza di `measure` sotto `limit`. */
  combust: boolean;
}

/**
 * Due dei cinque *tārāgraha* a meno di un grado l'uno dall'altro: la guerra
 * del *Surya Siddhanta* VII.19, col vincitore di BPHS 79.9.
 */
export interface PlanetaryWar {
  between: [BodyId, BodyId];
  /** Distanza angolare fra i due sulla sfera, in gradi. */
  separation: number;
  /** Le latitudini eclittiche dei due, nello stesso ordine di `between`. */
  latitudes: [number, number];
  /** `null` quando la regola non decide (latitudini uguali). */
  victor: BodyId | null;
  defeated: BodyId | null;
  /** Quale delle due regole ha deciso. */
  rule: string;
}

/** Le dodici avastha di BPHS 45.30-31, nell'ordine del verso e con la grafia di Santhanam. */
export type ShayanadiAvastha =
  | 'Sayana'
  | 'Upavesana'
  | 'Netrapani'
  | 'Prakasana'
  | 'Gamana'
  | 'Aagamana'
  | 'Sabha'
  | 'Agama'
  | 'Bhojana'
  | 'Nrityalipsa'
  | 'Kautuka'
  | 'Nidra';

/**
 * Le avastha *śayanādi* dei nove graha, BPHS 45.30-33 con la formula e le
 * letture di Santhanam (vol. I, pp. 454-455). I fattori comuni stanno qui,
 * quelli di ciascun graha nella sua riga: chi conta diversamente rifà la
 * somma.
 */
export interface ShayanadiAvasthas {
  source: string;
  /** L'alba da cui si contano le ghati, ISO UTC: lembo superiore e rifrazione. */
  sunrise: string;
  /** Ghati trascorse dall'alba, decimali (una ghati = 24 minuti). */
  ghatisSinceSunrise: number;
  /** g: la ghati in corso, come nell'esempio di Santhanam (30;33 → 31). */
  ghati: number;
  /** a: il nakshatra della Luna, 1-27. */
  moonNakshatra: number;
  /** r: il segno del lagna da Ariete, 1-12. */
  lagnaSign: number;
  grahas: {
    id: BodyId;
    name: string;
    /** s, il nakshatra del graha (1-27); p, il suo numero (Sole 1 … Ketu 9); n, il navamsa nel segno (1-9). */
    factors: { s: number; p: number; n: number };
    /** s × p × n + a + g + r. */
    total: number;
    /** Il resto della divisione per dodici, con lo zero letto come dodici. */
    index: number;
    avastha: ShayanadiAvastha;
  }[];
}

/**
 * Gli arudha dei nove graha secondo Narasimha Rao (2000), §9.5: un'altra
 * scuola rispetto agli arudha dei bhava, che sono del BPHS. Vedi
 * `arudha-graha.ts`.
 */
export interface GrahaArudhas {
  source: string;
  grahas: {
    id: BodyId;
    name: string;
    sign: ZodiacSign;
    /**
     * Il segno proprio da cui si conta: per i graha con due segni, il più
     * forte. Assente solo nei varga, quando la scelta resta indeterminata.
     */
    ownSign?: ZodiacSign;
    /** Solo per i graha con due segni: la regola di §15.5.2 che ha scelto, o dove si è fermata. */
    ownSignRule?: string;
    /**
     * L'arudha. Assente solo nei varga, quando il segno proprio è
     * indeterminato: `ownSignRule` dice perché.
     */
    pada?: ZodiacSign;
    /** Se è scattata l'eccezione del 1° o del 7°, e si è preso il 10°. Assente con `pada`. */
    exception?: boolean;
  }[];
}

/**
 * Le condizioni che BPHS 6.53 nomina, calcolate come dati: combustione,
 * guerra planetaria, avastha. Il motore non dice che cosa annullino: il
 * conto dei varga buoni resta quello che è.
 */
export interface GrahaStates {
  combustion: { source: string; grahas: CombustionState[] };
  wars: { source: string; pairs: PlanetaryWar[] };
  /** Assente senza ora di nascita, o dove quel giorno il Sole non sorge. */
  avasthas?: ShayanadiAvasthas;
}

/**
 * I varga buoni dei sette graha e il loro conto per schema, con il nome che
 * BPHS 6.43-51 dà a ciascun conto.
 *
 * Il motore conta e nomina; che cosa il nome prometta non lo dice. Ogni
 * scelta di lettura sta in `source`, e quelle del testo che il motore non sa
 * verificare (6.53) sono dichiarate, non taciute.
 */
export interface GoodVargas {
  /** Versi, pagine e scelte di lettura, in una riga. */
  source: string;
  /** L'arudha lagna (pada lagna) di BPHS 29.1-5, e la regola che l'ha dato. */
  arudhaLagna: ZodiacSign;
  arudhaRule: string;
  /** I signori dei quattro kendra contati dall'arudha lagna, senza ripetizioni. */
  kendraLords: BodyId[];
  /** I segni di quei signori: buoni per ogni graha. */
  arudhaSigns: ZodiacSign[];
  /** Come è stata contata la hora: la convenzione e la regola che ne segue. */
  hora: { convention: HoraConvention; rule: string };
  /**
   * BPHS 6.53: i varga buoni di un graha combusto, sconfitto, in neecha,
   * debole o in avastha come shayana «distruggono gli yoga». Letto come un
   * giudizio sull'effetto e non come una regola di conto: il conto resta, e
   * questa riga dice che cosa il motore sa verificare e che cosa no.
   */
  verse53: string;
  /**
   * Il secondo conto, di P.V.R. Narasimha Rao (2000), §6.6: solo uccha,
   * moolatrikona e segno proprio, senza l'arudha, col D-2 Leone-Cancro del
   * suo esempio. Sta accanto a quello di Santhanam e non lo sostituisce.
   */
  narasimhaRaoSource: string;
  grahas: {
    id: BodyId;
    name: string;
    /** Un elemento per ciascuno dei sedici varga, nell'ordine di `VARGAS`. */
    vargas: {
      varga: VargaId;
      /** Il segno; assente solo nel D-2 di Parashara. */
      sign?: ZodiacSign;
      /** Solo nel D-2 di Parashara. */
      hora?: Hora;
      /** Vuoto se il varga non è buono. */
      good: GoodVargaReason[];
    }[];
    schemes: {
      scheme: VargaScheme;
      /** Quanti varga lo schema considera. */
      vargas: number;
      /** Quanti di quelli sono buoni. */
      good: number;
      /** Il nome del conto (6.43-51), o `null` sotto i due. */
      name: string | null;
    }[];
    /**
     * Il conto di Narasimha Rao: i varga buoni (dignità per segno, D-2
     * Leone-Cancro) e, per schema, quanti e il nome.
     */
    narasimhaRao: {
      /** Il segno del D-2 con la convenzione Leone-Cancro, quella del suo esempio. */
      d2Sign: ZodiacSign;
      goodVargas: VargaId[];
      schemes: { scheme: VargaScheme; vargas: number; good: number; name: string | null }[];
    };
    /** Se il graha è in neecha nella rashi (6.53, *nīcagā*). */
    neecha: boolean;
    /** Se è combusto secondo `GrahaStates.combustion` (6.53, *astaṃgatā*). */
    combust: boolean;
    /** Se è vinto in una guerra di `GrahaStates.wars` (6.53, *grahajitā*). */
    defeated: boolean;
  }[];
}

/**
 * Il tema vedico: la carta più ciò che il Jyotisha ci legge sopra.
 *
 * Non è un `NatalChart` con dei campi in più. La carta ci sta dentro intera,
 * perché le posizioni sono le stesse; quello che le si affianca è un'altra
 * lettura degli stessi gradi. Vedi `jyotisha.ts`, che dice anche che cosa non
 * c'è e perché.
 */
export interface JyotishaChart {
  /** La carta siderale da cui tutto discende. */
  chart: NatalChart;
  /** Il nakshatra di ciascun corpo, col nome che il Jyotisha gli dà. */
  nakshatras: { id: BodyId; name: string; nakshatra: NakshatraPosition }[];
  dasha: VimshottariDasha;
  vargas: VargaChart[];
  drishti: DrishtiChart;
  dignities: ParasharaDignities;
  /**
   * I varga buoni e il loro conto (BPHS 6.42-53). Assente senza ora di
   * nascita: la regola dell'arudha vuole il lagna, e un conto senza sarebbe
   * un altro numero. L'assenza la dice un'avvertenza.
   */
  /** Gli arudha dei dodici bhava (BPHS 29.1-7). Assenti senza ora: vogliono il lagna. */
  arudhas?: Arudhas;
  goodVargas?: GoodVargas;
  /** Le relazioni fra i sette graha, naturali, temporanee e composte (BPHS 3.55-58). */
  relationships: GrahaRelationships;
  /** La forza su venti punti nei quattro schemi (BPHS 7.17-27). */
  vimshopaka: Vimshopaka;
  /** Combustione, guerra planetaria e avastha: le condizioni di BPHS 6.53. */
  states: GrahaStates;
  /** Gli arudha dei nove graha, secondo Narasimha Rao. Non vogliono l'ora. */
  grahaArudhas: GrahaArudhas;
  /**
   * Le avvertenze dei pezzi, raccolte qui.
   *
   * Chi legge il tema vedico non deve andarle a cercare dentro la catena delle
   * dasha. Quelle della carta restano in `chart.warnings`, dove chi conosce il
   * motore le cerca già.
   */
  warnings: string[];
}

export type AspectId =
  | 'congiunzione'
  | 'opposizione'
  | 'trigono'
  | 'quadrato'
  | 'sestile'
  | 'semisestile'
  | 'quinconce'
  | 'semiquadrato'
  | 'sesquiquadrato'
  | 'quintile'
  | 'biquintile';

/**
 * Le convenzioni delle orbite per il tema e il cielo di un istante, ciascuna
 * con un autore: vedi `orbite.ts`. `greene` è la predefinita.
 */
export type NatalOrbConvention = 'greene' | 'leo' | 'lilly';

/**
 * Le convenzioni delle orbite per i transiti e i passaggi, più strette di
 * quelle natali. Una sola, per ora: è l'unica nominata che si sia trovata.
 */
export type TransitOrbConvention = 'hand';

/**
 * La convenzione delle orbite che ha prodotto gli aspetti di un risultato.
 *
 * Sta nel risultato per la ragione per cui ci sta il sistema di case: un
 * elenco di aspetti senza le orbite che lo hanno filtrato non si può
 * ricontrollare, e fra due scuole il trigono a 9° esiste o no.
 */
export interface OrbConventionInfo {
  id: string;
  /** L'autore, per primo. */
  name: string;
  /** L'opera e la pagina, o l'indirizzo e la data della copia. */
  source: string;
  /** La regola per esteso. */
  rule: string;
  /** Gli aspetti di cui chi ha chiamato ha sostituito l'orbita, se ce ne sono. */
  overridden?: AspectId[];
}

/** Modalità di calcolo effettivamente usata dal motore. */
export type EphemerisMode = 'swisseph' | 'moshier';

/**
 * Un istante in ora **locale**: la conversione a Tempo Universale è fatta dal
 * motore.
 *
 * Non è per forza una nascita — lo stesso istante descrive il momento di cui
 * si vogliono i transiti — e non porta coordinate: quelle servono alle case,
 * non alla conversione oraria.
 */
export interface LocalMoment {
  /** Data locale, formato ISO `YYYY-MM-DD`. */
  date: string;
  /** Ora locale, formato `HH:mm` o `HH:mm:ss`. Se omessa vale mezzogiorno locale. */
  time?: string;
  /** Identificatore IANA del fuso orario, es. `Europe/Rome`. */
  timezone: string;
  /**
   * Su quale orologio è stata letta l'ora. Default: `fuso`. Gli altri due
   * vogliono la longitudine del luogo, quindi valgono per una nascita e non
   * per un istante senza luogo.
   */
  clock?: LocalClock;
}

/**
 * L'orologio su cui un'ora è stata letta.
 *
 * - `fuso`: l'ora civile, convertita con le regole storiche del fuso.
 * - `tempo-medio-locale`: il tempo medio del meridiano del luogo, quattro
 *   minuti per grado di longitudine da Greenwich. È l'ora degli orologi
 *   pubblici prima dell'ora unica.
 * - `tempo-vero-locale`: il tempo solare vero del luogo, quello della
 *   meridiana, dove il mezzogiorno è il passaggio del Sole al meridiano.
 *   Differisce dal medio dell'equazione del tempo, fino a sedici minuti.
 *
 * Il motore non sceglie fra i tre: prima dell'ora unica un atto non dice
 * quale orologio guardasse chi l'ha scritto, e lo decide chi chiede.
 */
export type LocalClock = 'fuso' | 'tempo-medio-locale' | 'tempo-vero-locale';

/**
 * Un punto sulla superficie terrestre.
 *
 * Le longitudini eclittiche sono geocentriche: a Roma e a Tokyo un pianeta è
 * allo stesso grado dello zodiaco. Il luogo serve soltanto a orientare il
 * cielo rispetto all'orizzonte, cioè agli assi e alle case.
 *
 * È un tipo a sé, e non due campi sciolti, perché latitudine e longitudine
 * non hanno senso separate: una firma che le accettasse singolarmente
 * lascerebbe passare mezzo luogo.
 */
export interface Place {
  /** Latitudine in gradi decimali, positiva a Nord. */
  latitude: number;
  /** Longitudine in gradi decimali, positiva a Est. */
  longitude: number;
  /** Altitudine in metri sul livello del mare (la riceve solo il calcolo di alba e tramonto). */
  altitude?: number;
}

/** Dati di nascita in ora **locale**: la conversione a UT è fatta dal motore. */
export interface BirthData extends LocalMoment, Place {
  /**
   * Ora locale, formato `HH:mm` o `HH:mm:ss`.
   * Se omessa la carta viene calcolata a mezzogiorno locale e le case,
   * gli assi e la posizione della Luna vanno considerati indicativi.
   */
  time?: string;
}

export interface ChartOptions extends ZodiacOptions {
  /** Sistema di domificazione. Default: `placidus`. */
  houseSystem?: HouseSystem;
  /**
   * Includi gli aspetti minori (semisestile, quinconce, semiquadrato,
   * sesquiquadrato, e quintile e biquintile se la convenzione li tratta).
   */
  minorAspects?: boolean;
  /** Convenzione delle orbite. Default: `greene`. Vedi `orbite.ts`. */
  orbConvention?: NatalOrbConvention;
  /** Corpi da calcolare. Default: tutti tranne Chirone e Lilith. */
  bodies?: BodyId[];
  /**
   * Formula della Parte di Fortuna.
   *
   * `settore` (default) inverte Sole e Luna nei temi notturni, secondo la
   * tradizione ellenistica e medievale. `diurna` usa sempre ASC + Luna − Sole:
   * è la semplificazione adottata da parte dei programmi moderni, utile solo
   * per confrontare i risultati con essi.
   */
  partOfFortuneFormula?: FortuneFormula;
  /**
   * La scuola delle dignità da aggiungere a quelle comuni, in
   * `NatalChart.dignities`. Omessa, nessuna: triplicità, termini e facce non
   * hanno una forma sola, e si chiedono nominando chi le ha scritte. Oggi ci
   * sono Lilly (1647), vedi `dignita-lilly.ts`, Tolomeo, vedi
   * `dignita-tolomeo.ts`, Bonatti (1491), vedi `dignita-bonatti.ts`, e
   * Valente, vedi `dignita-valente.ts`. Solo nello zodiaco tropicale, su
   * cui le loro tavole sono costruite: nel siderale è un `ChartError`.
   */
  dignitySchool?: DignitySchool;
  /** Percorso della cartella con i file `.se1`. Default: variabile d'ambiente o `<pkg>/ephe`. */
  ephemerisPath?: string;
}

/** Esito della conversione ora locale → tempo universale. */
export interface ResolvedTime {
  /** Giorno giuliano in Tempo Universale, l'input di tutti i calcoli. */
  julianDayUT: number;
  /** Istante UTC in formato ISO 8601. */
  utc: string;
  /** Istante locale in formato ISO 8601 con offset. */
  local: string;
  /**
   * Scarto dal UTC in minuti: dal database tzdata storico, oppure, con un
   * orologio locale, dalla longitudine del luogo (più l'equazione del tempo
   * per il tempo vero).
   */
  offsetMinutes: number;
  /** `false` quando l'ora di nascita non è stata fornita. */
  timeKnown: boolean;
  /**
   * L'orologio locale su cui l'ora è stata letta, quando non è quello del
   * fuso. Assente con `fuso`, che è il caso ordinario.
   */
  clock?: Exclude<LocalClock, 'fuso'>;
  /**
   * L'equazione del tempo all'istante, in minuti: tempo vero meno tempo
   * medio, secondo Swiss Ephemeris (`swe_time_equ`), arrotondata al secondo.
   * Solo con `tempo-vero-locale`: è il componente che lo distingue dal medio,
   * esposto perché chi usa un'altra tavola rifaccia il conto.
   */
  equationOfTimeMinutes?: number;
}

export interface CelestialBody {
  id: BodyId;
  name: string;
  /** Longitudine eclittica in gradi decimali [0, 360). */
  longitude: number;
  /** Latitudine eclittica in gradi decimali. */
  latitude: number;
  /** Distanza dalla Terra in unità astronomiche. */
  distance: number;
  /** Velocità in longitudine, gradi/giorno. Negativa se retrogrado. */
  speed: number;
  retrograde: boolean;
  sign: ZodiacSign;
  /** Posizione all'interno del segno, [0, 30). */
  signDegree: number;
  /** Casa occupata, 1-12. Assente se l'ora di nascita è ignota. */
  house?: number;
}

/**
 * Un punto calcolato: non un corpo celeste ma una posizione derivata da altri
 * elementi del tema. Non ha moto proprio, quindi non ha velocità né
 * retrogradazione.
 */
export interface ChartPoint {
  longitude: number;
  sign: ZodiacSign;
  /** Posizione all'interno del segno, [0, 30). */
  signDegree: number;
  /** Casa occupata, 1-12. */
  house?: number;
}

/**
 * La formula della Parte di Fortuna: `settore` inverte Sole e Luna nei temi
 * notturni, `diurna` usa sempre Ascendente + Luna − Sole.
 */
export type FortuneFormula = 'settore' | 'diurna';

/** La Parte di Fortuna, con la formula: di notte le due danno segni diversi. */
export interface PartOfFortune extends ChartPoint {
  formula: FortuneFormula;
}

/**
 * Settore del tema: diurno se il Sole è sopra l'orizzonte al momento della
 * nascita, notturno altrimenti.
 *
 * Determina la formula della Parte di Fortuna ed è un dato interpretativo di
 * per sé nell'astrologia tradizionale.
 */
export type Sect = 'diurna' | 'notturna';

/** Tempo siderale locale: la posizione del cielo rispetto al luogo. */
export interface SiderealTime {
  /** Ore decimali, [0, 24). */
  hours: number;
  /** Formato `HH:mm:ss`. */
  formatted: string;
}

export interface House {
  /** Numero della casa, 1-12. */
  number: number;
  /** Longitudine eclittica della cuspide. */
  longitude: number;
  sign: ZodiacSign;
  signDegree: number;
}

export interface Angles {
  ascendant: number;
  midheaven: number;
  descendant: number;
  imumCoeli: number;
  /** Assente, con avvertenza, se le effemeridi non lo riportano. */
  vertex?: number;
}

/**
 * Un punto capace di formare aspetti.
 *
 * Non deve essere un corpo celeste: a un asse o a una cuspide bastano una
 * longitudine e una velocità nulla. Il tipo esiste perché gli aspetti si
 * calcolano anche fra insiemi appartenenti a **temi diversi** — i transiti
 * aspettano le posizioni di nascita — e lì `CelestialBody` sarebbe una
 * richiesta eccessiva.
 */
export interface AspectPoint<Id extends string = string> {
  id: Id;
  /** Longitudine eclittica in gradi decimali [0, 360). */
  longitude: number;
  /** Velocità in longitudine, gradi/giorno. Zero per un punto fermo. */
  speed: number;
}

export interface PointAspect<From extends string = string, To extends string = From> {
  aspect: AspectId;
  /** Angolo esatto dell'aspetto in gradi. */
  angle: number;
  from: From;
  to: To;
  /** Scarto dall'angolo esatto, in gradi. */
  orb: number;
  /** `true` se l'aspetto si sta perfezionando, `false` se si sta separando. */
  applying: boolean;
}

/** Aspetto fra due corpi dello stesso tema. */
export type Aspect = PointAspect<BodyId>;

export interface NatalChart {
  input: BirthData;
  time: ResolvedTime;
  houseSystem: HouseSystem;
  ephemerisMode: EphemerisMode;
  /**
   * Lo zodiaco in cui sono espresse tutte le longitudini, e con esse ogni
   * segno riportato qui dentro.
   *
   * Sta nel risultato e non solo fra le opzioni, per la stessa ragione di
   * `houseSystem`: senza, «Sole in Pesci» è un'affermazione che non si può
   * verificare, perché non si sa da dove siano stati contati i gradi.
   */
  zodiac: Zodiac;
  /** L'ayanamsa usato e quanto valeva. Assente nello zodiaco tropicale. */
  ayanamsa?: AyanamsaInfo;
  bodies: CelestialBody[];
  /** Vuoto se l'ora di nascita è ignota. */
  houses: House[];
  /** Assente se l'ora di nascita è ignota. */
  angles?: Angles;
  /**
   * Parte di Fortuna, con la formula che l'ha data. Assente se l'ora di nascita
   * è ignota: dipende dall'Ascendente.
   */
  partOfFortune?: PartOfFortune;
  /** Settore diurno o notturno. Assente se l'ora di nascita è ignota. */
  sect?: Sect;
  /**
   * Tempo siderale locale all'istante di nascita.
   *
   * Serve a verificare a colpo d'occhio che la conversione oraria sia
   * avvenuta correttamente: è il dato da cui discendono Ascendente e case.
   */
  siderealTime: SiderealTime;
  /** La convenzione delle orbite con cui sono stati trovati gli aspetti. */
  orbConvention: OrbConventionInfo;
  aspects: Aspect[];
  /**
   * Quanti punti cadono in ciascun elemento e in ciascuna modalità, divisi per
   * gruppo. È un conteggio e non una lettura: vedi `Distribution`.
   */
  distribution: Distribution;
  /**
   * Le dignità occidentali. Solo nello zodiaco tropicale: le tavole sono
   * costruite lì, e nel siderale, che è anche la carta che il Jyotisha riusa,
   * sarebbero una dottrina applicata fuori dal suo zodiaco. Le dignità di
   * Parashara stanno in `JyotishaChart.dignities`.
   */
  dignities?: WesternDignities;
  /**
   * Avvertimenti non bloccanti: ora ambigua o inesistente per il cambio
   * ora legale, ripiego sulle effemeridi Moshier, corpi non calcolabili,
   * sistema di case non applicabile alla latitudine.
   */
  warnings: string[];
}

/** L'istante di cui si vuole il cielo, in ora locale. */
export type SkyMoment = LocalMoment;

export interface SkyOptions extends ZodiacOptions {
  /** Luogo di osservazione. Se assente: niente assi, niente case. */
  place?: Place;
  /** Sistema di domificazione. Default: `placidus`. Vale solo con un luogo. */
  houseSystem?: HouseSystem;
  /** Includi gli aspetti minori. */
  minorAspects?: boolean;
  /** Convenzione delle orbite per gli aspetti fra i corpi. Default: `greene`. */
  orbConvention?: NatalOrbConvention;
  /** Corpi da calcolare. Default: tutti tranne Chirone e Lilith. */
  bodies?: BodyId[];
  /**
   * Le dignità di una scuola: Lilly, con le condizioni dell'istante,
   * Tolomeo, Bonatti o Valente. Omessa, il cielo non porta dignità. Solo nel
   * tropicale, come nel tema. Per Lilly le case, l'ora planetaria e i gradi dell'Ascendente
   * chiedono il luogo e l'ora.
   */
  dignitySchool?: DignitySchool;
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/**
 * Il cielo a un istante, senza nessuna nascita a cui riferirlo.
 *
 * Non è un `NatalChart` con la data di oggi: quello pretende un luogo, e qui
 * il luogo è facoltativo. Non sono transiti: un transito è un rapporto con un
 * tema, e qui il tema non c'è. È la pagina di un'effemeride.
 */
export interface SkyChart {
  input: SkyMoment;
  /** Il luogo da cui il cielo è guardato, se ne è stato indicato uno. */
  place?: Place;
  time: ResolvedTime;
  ephemerisMode: EphemerisMode;
  /**
   * Lo zodiaco in cui sono espresse tutte le longitudini, e con esse ogni
   * segno riportato qui dentro.
   *
   * Sta nel risultato e non solo fra le opzioni, per la stessa ragione di
   * `houseSystem`: senza, «Sole in Pesci» è un'affermazione che non si può
   * verificare, perché non si sa da dove siano stati contati i gradi.
   */
  zodiac: Zodiac;
  /** L'ayanamsa usato e quanto valeva. Assente nello zodiaco tropicale. */
  ayanamsa?: AyanamsaInfo;
  bodies: CelestialBody[];
  /** Vuoto senza luogo o senza ora: in un giorno le cuspidi fanno un giro intero. */
  houses: House[];
  /** Assente alle stesse condizioni delle case. */
  angles?: Angles;
  /** Presente solo se le case sono state calcolate. */
  houseSystem?: HouseSystem;
  /** Presente solo con un luogo: è locale, dipende dalla longitudine. */
  siderealTime?: SiderealTime;
  /** Diurno se il Sole è sopra l'orizzonte. Richiede gli assi. */
  sect?: Sect;
  /** La convenzione delle orbite con cui sono stati trovati gli aspetti. */
  orbConvention: OrbConventionInfo;
  /** Aspetti reciproci fra i corpi, con le orbite di una convenzione natale. */
  aspects: Aspect[];
  /** Come nel tema. Il gruppo degli assi resta vuoto senza luogo o senza ora. */
  distribution: Distribution;
  /** Le dignità di una scuola, solo con `dignitySchool`: con Lilly anche le condizioni. */
  dignities?: WesternDignities;
  /**
   * Avvertimenti non bloccanti: ora non indicata, luogo senza ora, ripiego
   * sulle effemeridi Moshier, corpi non calcolabili.
   */
  warnings: string[];
}

/**
 * Ciò che, in un tema natale, può ricevere un transito: un corpo, un asse o
 * la Parte di Fortuna.
 *
 * Non è `BodyId` perché un transito sull'Ascendente è fra i più significativi
 * che esistano, e l'Ascendente non è un corpo celeste.
 */
export type NatalPointId =
  | BodyId
  | 'ascendente'
  | 'medio-cielo'
  | 'discendente'
  | 'fondo-cielo'
  | 'fortuna';

/** La triplicità di un segno. */
export type Element = 'fuoco' | 'terra' | 'aria' | 'acqua';

/** La quadruplicità di un segno. */
export type Modality = 'cardinale' | 'fisso' | 'mutevole';

/**
 * Quanti punti di un gruppo cadono in ciascun elemento e in ciascuna modalità.
 *
 * `counted` non è un di più: è ciò che rende il conteggio verificabile. Un
 * numero nudo — «Fuoco 3» — non si può ricontare, e chi legge non ha modo di
 * sapere se dentro ci siano i nodi, Chirone o l'Ascendente. Con l'elenco, chi
 * segue una convenzione diversa dalla nostra rifà la somma invece di doverci
 * credere.
 */
export interface DistributionGroup {
  elements: Record<Element, number>;
  modalities: Record<Modality, number>;
  counted: NatalPointId[];
}

/**
 * La distribuzione dei punti fra elementi e modalità, divisa per gruppo.
 *
 * Spezzata e non sommata di proposito. Non esiste un conteggio solo: c'è chi
 * conta i sette pianeti tradizionali, chi i dieci, chi aggiunge i nodi, chi
 * l'Ascendente, chi pesa i luminari più del resto. Dare un totale unico
 * significherebbe scegliere una scuola in silenzio e presentarne il risultato
 * come un fatto.
 *
 * Con i gruppi separati ogni convenzione si ricava sommando: chi vuole i soli
 * pianeti legge `planets`, chi vuole anche l'Ascendente aggiunge `angles`.
 * Il motore conta, la scelta di che cosa contare resta a chi legge.
 */
export interface Distribution {
  /** I dieci fra luminari e pianeti. */
  planets: DistributionGroup;
  /** Nodi, Lilith, Chirone, Parte di Fortuna: quelli che il tema porta. */
  points: DistributionGroup;
  /** Ascendente e Medio Cielo. Vuoto senza ora di nascita. */
  angles: DistributionGroup;
}

/** L'istante di cui si vogliono i transiti, in ora locale. */
export type TransitMoment = LocalMoment;

/**
 * Un punto che può trovarsi in transito.
 *
 * Ai corpi si aggiungono i due assi **dell'istante**, che esistono solo se al
 * transito è stato dato un luogo: l'Ascendente di adesso dipende da dove lo si
 * guarda, e senza coordinate non è definito. Discendente e Fondo Cielo restano
 * fuori per la stessa ragione per cui non sono bersagli predefiniti — sono
 * l'opposizione esatta degli altri due, e ogni loro contatto compare già.
 */
export type TransitingPointId = BodyId | 'ascendente' | 'medio-cielo';

export interface TransitOptions {
  /** Corpi in transito. Default: `DEFAULT_TRANSIT_BODIES`. */
  bodies?: BodyId[];
  /**
   * Luogo da cui si guarda il transito.
   *
   * Facoltativo, e senza non manca nulla di ciò che il transito aveva prima:
   * le longitudini dei corpi sono geocentriche e i loro aspetti al tema non
   * cambiano di un secondo d'arco. Serve alle sole cose che un orizzonte
   * definisce — assi dell'istante, case dell'istante, tempo siderale — e
   * vuole anche l'ora, senza la quale l'Ascendente compie un giro in un
   * giorno.
   *
   * Non è il luogo di nascita rilocato: il tema natale resta quello che è, e
   * le case in cui i transiti si leggono restano le sue.
   */
  place?: Place;
  /**
   * Domificazione delle case **dell'istante**. Default: `placidus`. Vale solo
   * con un luogo, e non tocca le case natali, che il tema porta già con sé.
   */
  houseSystem?: HouseSystem;
  /**
   * Punti natali da bersagliare. Default: i corpi del tema più Ascendente e
   * Medio Cielo. Un bersaglio assente dal tema produce un avviso, non un errore.
   */
  targets?: NatalPointId[];
  /** Includi gli aspetti minori. */
  minorAspects?: boolean;
  /** Convenzione delle orbite. Default: `hand`. Vedi `orbite.ts`. */
  orbConvention?: TransitOrbConvention;
  /**
   * Orbite per aspetto, in gradi: sostituiscono quella della convenzione per
   * i soli aspetti nominati, per ogni coppia. Il risultato lo dichiara.
   */
  orbs?: Partial<Record<AspectId, number>>;
  /** Percorso della cartella con i file `.se1`. Default: variabile d'ambiente o `<pkg>/ephe`. */
  ephemerisPath?: string;
}

/**
 * Un aspetto fra un corpo in transito e un punto del tema natale.
 *
 * I due lati non sono intercambiabili — uno si muove e l'altro è fermo per
 * sempre — quindi si chiamano `transiting` e `natal` invece di `from` e `to`.
 */
export interface TransitAspect {
  aspect: AspectId;
  /** Angolo esatto dell'aspetto in gradi. */
  angle: number;
  /**
   * Un corpo, oppure un asse dell'istante se al transito è stato dato un
   * luogo. Gli assi si muovono di un grado ogni quattro minuti: un loro
   * contatto dura minuti, non giorni come quello di un pianeta.
   */
  transiting: TransitingPointId;
  natal: NatalPointId;
  /** Scarto dall'angolo esatto, in gradi. */
  orb: number;
  /**
   * `true` se l'aspetto si sta perfezionando. Dipende dal solo corpo in
   * transito: il punto natale è fermo.
   */
  applying: boolean;
  /**
   * Il transitante è retrogrado all'istante considerato. Sempre `false` per
   * gli assi, che non hanno moto proprio da invertire.
   */
  retrograde: boolean;
}

/** L'arco di tempo su cui cercare i passaggi, in date locali. */
export interface PassageRange {
  /** Primo giorno, `YYYY-MM-DD`. */
  from: string;
  /** Ultimo giorno, incluso. */
  to: string;
  /** Fuso in cui vanno letti i due estremi. */
  timezone: string;
}

export interface PassageOptions {
  /** Corpi in transito. Default: `DEFAULT_PASSAGE_BODIES`, cioè senza la Luna. */
  bodies?: BodyId[];
  /** Punti natali da bersagliare. Default: i corpi del tema più Ascendente e Medio Cielo. */
  targets?: NatalPointId[];
  /** Includi gli aspetti minori. */
  minorAspects?: boolean;
  /** Convenzione delle orbite delle finestre. Default: `hand`. */
  orbConvention?: TransitOrbConvention;
  /** Orbite per aspetto: valgono per la finestra, non per l'istante esatto. */
  orbs?: Partial<Record<AspectId, number>>;
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/**
 * Un aspetto che si perfeziona: l'istante in cui il transitante raggiunge
 * esattamente l'angolo, non l'intervallo in cui gli è vicino.
 *
 * Un corpo lento che passa in retrogradazione perfeziona lo stesso aspetto
 * tre volte — avanti, indietro, avanti — e sono tre passaggi distinti, non
 * uno lungo: è la struttura che rende leggibile un anno.
 */
export interface TransitPassage {
  transiting: BodyId;
  natal: NatalPointId;
  aspect: AspectId;
  /** Angolo esatto dell'aspetto in gradi. */
  angle: number;
  /** Istante UTC in cui l'aspetto è esatto, ISO 8601. */
  exact: string;
  /** Lo stesso istante nel fuso richiesto. */
  local: string;
  /** Il transitante è retrogrado in quel momento. */
  retrograde: boolean;
  /**
   * Intervallo in cui l'aspetto resta entro l'orbita.
   *
   * Assente quando non si chiude entro tre anni: succede ai pianeti lenti,
   * per cui il contatto dura più di quanto abbia senso chiamare finestra.
   */
  window?: { start: string; end: string };
}

/**
 * Un transito in orbita in qualche momento di un arco di tempo.
 *
 * È l'altra metà della domanda di `TransitPassage`: quello dice *quando* un
 * aspetto si perfeziona, questo *che cosa* è in orbita fra due date, anche se
 * non si perfeziona mai. Un corpo lento che si ferma a due gradi e mezzo da un
 * punto natale e torna indietro non ha un istante esatto, ma è in orbita per
 * mesi. Lo stesso aspetto che entra in orbita due volte nell'arco dà due
 * righe, una per tratto.
 *
 * Porta i componenti e non un giudizio: quanto stretto, da quando a quando,
 * quante volte esatto. Nessun peso fra un transito e l'altro.
 */
export interface ActiveTransit {
  transiting: BodyId;
  natal: NatalPointId;
  aspect: AspectId;
  /** Angolo esatto dell'aspetto in gradi. */
  angle: number;
  /** L'orbita usata, in gradi: quella della convenzione, o la sostituta di chi chiama. */
  orb: number;
  /**
   * Ingresso in orbita, nel fuso dell'arco.
   *
   * Assente quando era già in orbita tre anni prima dell'inizio dell'arco:
   * oltre, come per `TransitPassage.window`, il bordo non si cerca.
   */
  enters?: string;
  /** Uscita dall'orbita, nel fuso dell'arco. Assente, allo stesso modo, oltre i tre anni dopo la fine. */
  leaves?: string;
  /** In orbita dal primo all'ultimo istante dell'arco. */
  throughout: boolean;
  /** Distanza dall'esatto, in gradi, all'inizio dell'arco. Solo se già in orbita allora. */
  orbAtFrom?: number;
  /** Distanza dall'esatto, in gradi, alla fine dell'arco. Solo se ancora in orbita allora. */
  orbAtTo?: number;
  /** Le perfezioni che cadono dentro l'arco, in ordine di tempo. Spesso nessuna. */
  perfections: { exact: string; local: string; retrograde: boolean }[];
  /**
   * L'avvicinamento massimo dentro l'arco, quando non si perfeziona: la
   * distanza minima dall'esatto e l'istante, nel fuso dell'arco. Assente
   * quando `perfections` non è vuoto, perché lì la distanza minima è zero.
   */
  closest?: { orb: number; local: string };
}

export interface SkyPassageOptions {
  /** Corpi da seguire. Default: `DEFAULT_PASSAGE_BODIES`, cioè senza la Luna. */
  bodies?: BodyId[];
  /** Includi gli aspetti minori. */
  minorAspects?: boolean;
  /** Convenzione delle orbite delle finestre. Default: `hand`. */
  orbConvention?: TransitOrbConvention;
  /** Orbite per aspetto: valgono per la finestra, non per l'istante esatto. */
  orbs?: Partial<Record<AspectId, number>>;
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/**
 * Un aspetto fra due corpi in cielo che si perfeziona.
 *
 * I due lati si distinguono per **velocità media** e non per moto istantaneo:
 * è il più veloce a raggiungere il più lento, ed è la convenzione con cui si
 * nomina un incontro. Presa sul moto del momento, la coppia si scambierebbe i
 * ruoli a ogni retrogradazione, e lo stesso aspetto comparirebbe ora in un
 * verso ora nell'altro.
 */
export interface SkyPassage {
  faster: BodyId;
  slower: BodyId;
  aspect: AspectId;
  /** Angolo esatto dell'aspetto in gradi. */
  angle: number;
  /** Istante UTC in cui l'aspetto è esatto, ISO 8601. */
  exact: string;
  /** Lo stesso istante nel fuso richiesto. */
  local: string;
  /**
   * Quale dei due è retrogrado in quell'istante.
   *
   * È la ragione per cui uno stesso aspetto può perfezionarsi più volte: due
   * corpi che si inseguono si incontrano una volta sola, ma se uno dei due
   * torna indietro si incontrano tre.
   */
  retrograde: { faster: boolean; slower: boolean };
  /**
   * Intervallo in cui l'aspetto resta entro l'orbita.
   *
   * Assente quando non si chiude entro tre anni: fra due pianeti lenti un
   * contatto dura più di quanto abbia senso chiamare finestra.
   */
  window?: { start: string; end: string };
}

export interface SkyEventOptions extends ZodiacOptions {
  /** Corpi da seguire. Default: `DEFAULT_PASSAGE_BODIES`, cioè senza la Luna. */
  bodies?: BodyId[];
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/**
 * Il passaggio di un corpo da un segno al successivo.
 *
 * Non è sempre un progresso: un pianeta che retrograda rientra nel segno da
 * cui era uscito, e più tardi lo lascia di nuovo. Ogni attraversamento è un
 * evento a sé, e `from` dice da dove arriva proprio perché il verso non è
 * scontato.
 */
export interface SignIngress {
  body: BodyId;
  /** Il segno in cui entra. */
  sign: ZodiacSign;
  /** Il segno che lascia. */
  from: ZodiacSign;
  /** Istante UTC dell'attraversamento, ISO 8601. */
  exact: string;
  /** Lo stesso istante nel fuso richiesto. */
  local: string;
  /** `true` se entra andando all'indietro. */
  retrograde: boolean;
}

/**
 * L'istante in cui un corpo si ferma e inverte il moto.
 *
 * La longitudine è parte dell'evento e non un dettaglio: è il grado su cui il
 * pianeta indugia per giorni, e su cui tornerà due volte.
 */
export interface Station {
  body: BodyId;
  /** `retrograda` quando comincia a tornare indietro, `diretta` quando riprende. */
  direction: 'retrograda' | 'diretta';
  /** Istante UTC della stazione, ISO 8601. */
  exact: string;
  /** Lo stesso istante nel fuso richiesto. */
  local: string;
  /** Longitudine eclittica in cui si ferma. */
  longitude: number;
  sign: ZodiacSign;
  /** Posizione all'interno del segno, [0, 30). */
  signDegree: number;
}

/**
 * Un corpo in transito, che può trovarsi in **due** case per volta.
 *
 * Non è una contraddizione ma la differenza fra due domande. `house` risponde
 * a «in quale settore della vita di questa persona sta passando», e vale
 * ovunque la persona si trovi. `transitHouse` risponde a «dove sta in cielo,
 * adesso, per chi è in quel posto»: sopra o sotto l'orizzonte, a oriente o a
 * occidente. La prima è quella che si legge di solito; la seconda esiste solo
 * se al transito è stato dato un luogo.
 */
export interface TransitingBody extends CelestialBody {
  /**
   * Casa **dell'istante**, 1-12: quella della domificazione calcolata sul
   * luogo del transito. Assente senza luogo o senza ora.
   */
  transitHouse?: number;
}

export interface TransitChart {
  input: TransitMoment;
  time: ResolvedTime;
  ephemerisMode: EphemerisMode;
  /**
   * Lo zodiaco in cui sono espresse tutte le longitudini, e con esse ogni
   * segno riportato qui dentro.
   *
   * Sta nel risultato e non solo fra le opzioni, per la stessa ragione di
   * `houseSystem`: senza, «Sole in Pesci» è un'affermazione che non si può
   * verificare, perché non si sa da dove siano stati contati i gradi.
   */
  zodiac: Zodiac;
  /** L'ayanamsa usato e quanto valeva. Assente nello zodiaco tropicale. */
  ayanamsa?: AyanamsaInfo;
  /**
   * Posizioni all'istante del transito. `house` è la casa **natale** in cui il
   * corpo cade, ed è assente se il tema di nascita non ha case.
   */
  transiting: TransitingBody[];
  /** La convenzione delle orbite con cui sono stati trovati gli aspetti. */
  orbConvention: OrbConventionInfo;
  aspects: TransitAspect[];
  /** Il luogo da cui il transito è guardato, se ne è stato indicato uno. */
  place?: Place;
  /**
   * Case **dell'istante**, non quelle natali: la domificazione del luogo del
   * transito. Vuote senza luogo o senza ora — in un giorno le cuspidi fanno
   * un giro intero. Le case natali restano nel tema, dove sono sempre state.
   */
  houses: House[];
  /** Assi dell'istante. Assenti alle stesse condizioni delle case. */
  angles?: Angles;
  /** Domificazione usata per `houses`. Presente solo se sono state calcolate. */
  houseSystem?: HouseSystem;
  /** Presente solo con un luogo: è locale, dipende dalla longitudine. */
  siderealTime?: SiderealTime;
  /**
   * Avvertimenti non bloccanti: ora del transito non fornita, tema natale
   * senza case, luogo senza ora, bersagli richiesti e non disponibili, corpi
   * non calcolabili.
   */
  warnings: string[];
}

export interface ElectionOptions {
  /**
   * Corpi il cui incontro basta a togliere la Luna dal vuoto di corso.
   * Default: i sei classici oltre alla Luna, cioè la regola nella sua forma
   * tradizionale.
   */
  bodies?: BodyId[];
  /**
   * Restringe l'elenco alle ore rette da questi pianeti.
   *
   * Serve alla leggibilità prima che alla velocità: un mese intero sono
   * settecentoquaranta ore, che nessuno consulta e che a un agente riempiono
   * il contesto. Chiedere un reggitore solo ne lascia un settimo.
   */
  rulers?: BodyId[];
  /**
   * Scarta le ore che un vuoto di corso attraversa, in tutto o in parte.
   *
   * È una scelta di chi chiede, non un consiglio del motore: i vuoti restano
   * nel risultato, perché sono la ragione per cui quelle ore mancano.
   */
  skipMoonVoid?: boolean;
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/**
 * Un'ora planetaria: una delle dodici parti in cui si divide l'arco diurno, o
 * l'arco notturno, del luogo.
 *
 * Dura sessanta minuti soltanto agli equinozi. A giugno, alle nostre
 * latitudini, un'ora diurna sfiora gli ottanta minuti e una notturna scende
 * sotto i quaranta: `minutes` dice quale delle due si sta guardando meglio di
 * qualunque etichetta.
 */
export interface PlanetaryHour {
  /** Il pianeta che la regge, secondo l'ordine caldeo. */
  ruler: BodyId;
  /** `true` fra alba e tramonto. */
  diurnal: boolean;
  /** Posizione nella dodicina, 1-12. */
  index: number;
  /** Inizio in UTC, ISO 8601. */
  start: string;
  /** Fine in UTC: coincide con l'inizio dell'ora successiva. */
  end: string;
  /** Gli stessi due istanti nel fuso richiesto. */
  local: { start: string; end: string };
  /** Durata effettiva in minuti. */
  minutes: number;
  /**
   * L'Ascendente all'inizio dell'ora.
   *
   * È il dato che si muove più in fretta di tutti: un grado ogni quattro
   * minuti, un segno intero nell'arco di due ore scarse. Vale all'istante
   * `start` e non per l'ora intera.
   */
  ascendant: { longitude: number; sign: ZodiacSign; signDegree: number };
  /** `true` se la Luna è vuota di corso durante tutta l'ora o parte di essa. */
  moonVoid: boolean;
}

/**
 * L'ora planetaria in cui cade un istante: la stessa divisione del calendario
 * elettivo, presa per un istante solo. È la prima cosa che Lilly guarda in
 * una domanda (*Christian Astrology*, p. 121).
 */
export interface PlanetaryHourAt {
  /** Il pianeta che regge l'ora, secondo l'ordine caldeo. */
  ruler: BodyId;
  /** Il pianeta del giorno planetario, che comincia all'alba. */
  dayRuler: BodyId;
  /** `true` fra alba e tramonto. */
  diurnal: boolean;
  /** Posizione nella dodicina, 1-12. */
  index: number;
  /** Inizio e fine in UTC, ISO 8601. */
  start: string;
  end: string;
  /** Gli stessi due istanti nel fuso richiesto. */
  local: { start: string; end: string };
  /** Durata effettiva in minuti. */
  minutes: number;
}

/** Come chiedere il corso di un corpo fino all'uscita dal segno. */
export interface SignCourseOptions {
  /**
   * I corpi con cui cercare gli aspetti. Default: i sette pianeti. La Luna
   * vuota di Lilly guarda comunque solo i sette, gli unici con un'orbita.
   */
  bodies?: BodyId[];
  /** Il fuso in cui scrivere gli istanti locali. Default: UTC. */
  timezone?: string;
  /**
   * Un giorno giuliano oltre il quale non cercare aspetti e stazioni, se
   * viene prima del cambio di segno. Il cambio di segno si cerca comunque, ma
   * entra negli eventi, e con lui le Lune vuote, solo se cade entro il limite.
   */
  until?: number;
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/**
 * Un evento nel corso di un corpo: un aspetto che perfeziona, una stazione,
 * il cambio di segno che chiude la sequenza.
 */
export type CourseEvent = {
  /** Istante UTC, ISO 8601, e lo stesso nel fuso richiesto. */
  exact: string;
  local: string;
} & (
  | {
      kind: 'aspetto';
      with: BodyId;
      aspect: AspectId;
      /** Chi dei due è retrogrado nell'istante esatto. */
      retrograde: { body: boolean; other: boolean };
      /**
       * Chi si avvicina all'aspetto col proprio moto, un attimo prima
       * dell'esatto: il corpo del corso, l'altro, o tutti e due quando si
       * vengono incontro (uno retrogrado). È moto, non una scuola: nel corso
       * di Saturno l'incontro con la Luna dice che a muoversi è la Luna.
       */
      approaching: ('body' | 'other')[];
    }
  | { kind: 'stazione'; direction: 'retrograda' | 'diretta'; longitude: number }
  | { kind: 'ingresso'; sign: ZodiacSign; from: ZodiacSign; retrograde: boolean }
);

/**
 * Il giudizio di un classificatore nominato sulla sequenza: se il corpo è
 * vuoto di corso secondo una scuola, con la fonte e la regola.
 */
export interface VoidVerdict {
  school: 'moderno' | 'lilly';
  name: string;
  source: string;
  rule: string;
  void: boolean;
  /**
   * Per Lilly: l'aspetto a cui il corpo applica nell'istante chiesto, il più
   * stretto entro le orbite. È ciò che lo rende non vuoto.
   */
  applyingNow?: { with: BodyId; aspect: AspectId; orb: number };
  /**
   * Per Lilly: l'aspetto che il corpo sta ancora formando quando esce dal
   * segno, entro le orbite. Non entra nel verdetto.
   */
  applyingAtExit?: { with: BodyId; aspect: AspectId; orb: number };
  note?: string;
}

/**
 * Il corso di un corpo dall'istante dato fino al cambio di segno. Vedi
 * `corso.ts`. Non sceglie nessuna scuola: gli eventi sono moto, e i
 * classificatori in `voids` dicono ciascuno il proprio nome.
 */
export interface SignCourse {
  body: BodyId;
  name: string;
  /** L'istante di partenza, UTC e nel fuso richiesto. */
  at: string;
  local: string;
  longitude: number;
  sign: ZodiacSign;
  signDegree: number;
  /** I corpi con cui sono stati cercati gli aspetti. */
  with: BodyId[];
  /** Quando il corpo è entrato nel segno, se entro l'arco cercato. */
  entered?: string;
  /**
   * L'ultimo aspetto perfezionato prima dell'istante, da quando è nel segno:
   * ciò da cui il corpo si sta separando.
   */
  lastPerfected?: CourseEvent;
  /**
   * Tutti gli aspetti perfezionati da quando il corpo è nel segno fino
   * all'istante, in ordine: le separazioni. L'ultimo è `lastPerfected`.
   */
  separations: CourseEvent[];
  /** In ordine; l'ultimo è l'ingresso nel segno dopo, se cade entro l'arco. */
  events: CourseEvent[];
  /** La Luna vuota moderna e quella di Lilly. Vuoto se il segno non finisce entro l'arco. */
  voids: VoidVerdict[];
  warnings: string[];
}

/**
 * La domanda di un tema orario, ridotta a ciò che il motore può calcolare: la
 * casa che la riguarda. Sceglierla è il primo atto del giudizio e lo fa chi
 * pone la domanda; il motore la riceve.
 */
export interface HoraryQuestion {
  /** La casa del quesito, 1-12, contata dall'Ascendente o da `derivedFrom`. */
  house: number;
  /**
   * Per le case derivate: la casa da cui contare. Il coniuge del fratello è
   * la settima dalla terza, `{ house: 7, derivedFrom: 3 }`, cioè la nona.
   */
  derivedFrom?: number;
}

export interface HoraryOptions {
  question: HoraryQuestion;
  /** Percorso della cartella con i file `.se1`. */
  ephemerisPath?: string;
}

/** Un significatore e la casa che significa. */
export interface HorarySignificator {
  body: BodyId;
  /** `querente` per l'Ascendente, `quesito` per la casa del quesito, `cosignificatore` la Luna (p. 124). */
  role: 'querente' | 'quesito' | 'cosignificatore';
  /** La casa di cui è signore; per la Luna, la prima. */
  rules: number;
  longitude: number;
  sign: ZodiacSign;
  /** La casa in cui sta, con la regola dei cinque gradi. */
  house?: number;
}

/** I modi della perfezione, pp. 125-126, e del suo impedimento, pp. 110-113. */
export type HoraryFindingMode =
  | 'congiunzione'
  | 'aspetto'
  | 'traslazione'
  | 'collezione'
  | 'proibizione'
  | 'frustrazione'
  | 'refranazione';

/** Un evento del corso di un corpo, col nome del corpo. */
export type HoraryEvent = CourseEvent & { body: BodyId };

/**
 * Ciò che un classificatore della scuola di Lilly trova nella sequenza: il
 * modo, la pagina della definizione, e gli eventi che lo compongono. Non dice
 * se la cosa domandata avverrà: dice che la figura ha questa configurazione
 * secondo quella definizione.
 */
export interface HoraryFinding {
  mode: HoraryFindingMode;
  /** La definizione in una riga e la pagina di Christian Astrology. */
  definition: string;
  page: number;
  /** Il pianeta che trasferisce, raccoglie, proibisce o frustra. */
  by?: BodyId;
  /** L'aspetto con cui la perfezione o l'impedimento avviene. */
  aspect?: AspectId;
  /** L'istante in cui si compie, se c'è. */
  exact?: string;
  local?: string;
  /** Gli eventi da cui la si legge, in ordine. */
  events: HoraryEvent[];
  /**
   * Le ricezioni che la definizione nomina: per la traslazione (p. 126) se
   * il pianeta che trasferisce è ricevuto da quello da cui si separa, per la
   * collezione se i due significatori ricevono quello che raccoglie.
   */
  reception?: { by: BodyId; of: BodyId; dignities: ReceptionDignity[] }[];
  /**
   * Le condizioni di qualità. Per la congiunzione e l'aspetto quelle di
   * p. 125: dove la congiunzione si compie, se i significatori hanno
   * dignità e applicano da case buone, per l'opposizione la mutua ricezione
   * per domicilio e la Luna. Per la collezione quelle che p. 446 chiede a chi
   * raccoglie. Predicati come le considerazioni: quelli senza soglia nel
   * testo restano senza `holds`, e `detail` dice i dati.
   */
  quality?: HoraryConsideration[];
  /** Solo per l'aspetto: l'ascensione dei due segni all'istante esatto, dove Lilly la nomina. */
  ascension?: HoraryAscension;
  /** Che cosa chiede p. 126 e qui manca: per la traslazione e per la collezione. */
  note?: string;
}

/**
 * I due segni di un aspetto della stessa ascensione, lunga o breve, nei soli
 * casi che Lilly nomina. La classe è quella del segno contro la sfera retta
 * alla latitudine di chi chiede (al-Biruni §378, Lilly p. 754): a nord la lista
 * di p. 92, a sud il suo rovescio. Nei soli casi che Lilly nomina: il quadrato e il sestile nei lunghi, il
 * quadrato nei brevi. È un dato accanto all'aspetto, che resta quello che è:
 * Lilly stesso non lo conta sempre (pp. 187, 402, 473).
 */
export interface HoraryAscension {
  kind: 'lunga' | 'breve';
  /** L'aspetto a cui Lilly lo dice equivalente. Assente nei brevi: non lo nomina. */
  equivalent?: AspectId;
  /** Le pagine dei luoghi, libro II e III. */
  pages: number[];
}

/** Un aspetto fra due significatori, in orbita all'istante, con la sua ascensione. */
export interface HoraryAscensionAspect {
  from: BodyId;
  to: BodyId;
  aspect: AspectId;
  orb: number;
  applying: boolean;
  ascension: HoraryAscension;
}

/**
 * Un aspetto fra due significatori che all'istante applica in orbita e si
 * compie dopo che il più leggero ha cambiato segno. Sta fuori dalla finestra
 * delle perfezioni, e non è una perfezione né un impedimento.
 */
export interface HoraryBeyondSign {
  /** Il più leggero dei due, quello che cambia segno. */
  body: BodyId;
  with: BodyId;
  aspect: AspectId;
  /** Lo scarto all'istante della domanda, in gradi. */
  orb: number;
  /** Il segno in cui il più leggero sta quando l'aspetto è esatto. */
  sign: ZodiacSign;
  /** Quando il più leggero lascia il segno. */
  leaves: { exact: string; local: string };
  /** Quando l'aspetto si compie. */
  exact: string;
  local: string;
  /** I luoghi di Lilly che contano un aspetto così. */
  pages: number[];
}

/**
 * Una considerazione prima del giudizio, pp. 121-123: un predicato, mai un
 * rifiuto. `holds` assente vuol dire che il testo non dà una soglia da
 * calcolare, e `detail` dice perché.
 */
export interface HoraryConsideration {
  id: string;
  page: number;
  /** La condizione, con le parole di Lilly riassunte. */
  text: string;
  holds?: boolean;
  detail?: string;
}

/**
 * Il raggio di un pianeta a una cuspide o alla Parte di Fortuna, entro la metà
 * dell'orbita del pianeta (p. 208 per la cuspide, p. 145 per la Parte). La
 * congiunzione non c'è: il corpo su una cuspide ha la regola dei cinque gradi
 * (p. 33).
 */
export interface HoraryRay {
  body: BodyId;
  aspect: AspectId;
  /** Sinistro nell'ordine dei segni, destro contro (p. 108). Assente per l'opposizione. */
  side?: 'sinistro' | 'destro';
  to: 'cuspide' | 'parte-di-fortuna';
  /** La casa della cuspide. Assente per la Parte di Fortuna. */
  house?: number;
  /** Dove cade il raggio esatto. */
  longitude: number;
  /** Il raggio meno il bersaglio, in gradi: negativo se cade prima, nell'ordine dei segni. */
  offset: number;
  /** La metà dell'orbita del pianeta, il limite di `offset`. */
  moiety: number;
  /** Se il moto del pianeta chiude lo scarto, tenuto fermo il bersaglio (p. 455). */
  applying: boolean;
  page: number;
  /** L'ascensione del segno del pianeta e di quello della cuspide, dove Lilly la nomina. */
  ascension?: HoraryAscension;
}

/**
 * Il tema orario secondo Lilly: la figura dell'istante con le sue condizioni,
 * i significatori della domanda, il loro corso fino al cambio di segno, e ciò
 * che i classificatori della scuola vi trovano. Vedi `oraria-lilly.ts`.
 *
 * Non c'è un sì o un no, né un tempo in giorni: sono il giudizio, e il
 * giudizio lo fa chi legge.
 */
export interface HoraryLilly {
  school: 'lilly';
  source: string;
  readings: string[];
  /** La figura: Regiomontano, tropicale, col pacchetto di Lilly. */
  chart: SkyChart;
  question: HoraryQuestion & { effectiveHouse: number; cuspSign: ZodiacSign };
  significators: HorarySignificator[];
  /** Lo stesso pianeta regge l'Ascendente e la casa del quesito. */
  sameSignificator: boolean;
  /** Il corso dei significatori e della Luna fino al cambio di segno. */
  courses: SignCourse[];
  perfections: HoraryFinding[];
  impediments: HoraryFinding[];
  /**
   * Gli aspetti fra significatori, la Luna compresa, già in applicazione
   * all'istante, che si compiono oltre il segno del più leggero.
   */
  beyondSign: HoraryBeyondSign[];
  /** I raggi alle dodici cuspidi, in ordine di casa, e poi alla Parte di Fortuna. */
  rays: HoraryRay[];
  /**
   * Gli aspetti in orbita fra i significatori, la Luna compresa, coi due segni
   * della stessa ascensione. Assente dove nessun segno è lungo o breve:
   * all'equatore e oltre i 78°30' circa, dove nessun segno sorge intero. Lo dice
   * un avviso, come dice il rovescio a sud.
   */
  ascensions?: HoraryAscensionAspect[];
  considerations: HoraryConsideration[];
  warnings: string[];
}

/**
 * Il tratto in cui la Luna non perfeziona più alcun aspetto maggiore prima di
 * lasciare il segno.
 *
 * Dura da pochi minuti a due giorni e mezzo, se la Luna attraversa il segno
 * senza aspetti. La tradizione sconsiglia di
 * cominciare qualcosa mentre è in corso — il perché è interpretazione, e sta
 * a chi legge; qui c'è solo quando comincia e quando finisce.
 */
export interface VoidOfCourse {
  /** Il segno che la Luna sta attraversando mentre è vuota. */
  sign: ZodiacSign;
  /** Il segno in cui entra, chiudendo il vuoto. */
  nextSign: ZodiacSign;
  /**
   * L'ultimo aspetto perfezionato prima del vuoto.
   *
   * Assente nel caso raro in cui la Luna attraversi un segno intero senza
   * concludere nulla: allora il vuoto comincia con l'ingresso stesso.
   */
  lastAspect?: { body: BodyId; aspect: AspectId };
  /** Inizio in UTC, ISO 8601. */
  start: string;
  /** Fine in UTC: l'istante in cui la Luna cambia segno. */
  end: string;
  /** Gli stessi due istanti nel fuso richiesto. */
  local: { start: string; end: string };
  /** Durata in minuti. */
  minutes: number;
}

/**
 * Il calendario elettivo di un luogo.
 *
 * Non contiene nessuna raccomandazione, ed è deliberato: dice com'è fatto il
 * tempo — chi regge ogni ora, che grado sorge, quando la Luna è vuota — e
 * lascia la scelta a chi consuma.
 */
export interface ElectionResult {
  range: PassageRange;
  place: Place;
  hours: PlanetaryHour[];
  voids: VoidOfCourse[];
  /**
   * I filtri applicati alla richiesta, se ce n'erano.
   *
   * Viaggia col risultato perché un elenco ridotto che non dichiari di esserlo
   * si legge come completo: sessanta ore al posto di settecento sembrerebbero
   * tutte quelle che esistono.
   */
  filters?: { rulers?: BodyId[]; skipMoonVoid?: boolean };
  /**
   * Avvertimenti non bloccanti: alba o tramonto non calcolabili alle latitudini
   * polari, corpi non disponibili, ripieghi sul sistema di case.
   */
  warnings: string[];
}

/**
 * Il corpo che torna: `solare` è la rivoluzione dell'anno (Lilly, cap.
 * CLXXII), `lunare` quella del mese (Morin, *Astrologia Gallica* XXIII.9).
 * Nello zodiaco siderale tutte e due sono di Bradley (*Solar and Lunar
 * Returns*, 1948).
 */
export type ReturnKind = 'solare' | 'lunare';

/**
 * Dove si erige la figura del ritorno. L'istante è lo stesso ovunque; cambiano
 * assi e case.
 *
 * - `nascita`: il luogo di nascita, l'uso comune che Morin riferisce e quello
 *   dell'esempio di Lilly;
 * - `presenza`: il luogo in cui il nativo si trova al ritorno, la regola di
 *   Morin.
 *
 * Nella siderale le convenzioni sono le stesse: Bradley non dà una regola, ed
 * erige i ritorni di Freud dove viveva (pp. 24, 26), e la fonte lo aggiunge.
 */
export type ReturnPlaceConvention = 'nascita' | 'presenza';

export interface ReturnRequest {
  kind: ReturnKind;
  /** Solare: l'anno civile del ritorno, quello in cui cade il compleanno. */
  year?: number;
  /**
   * Lunare: il giorno, `YYYY-MM-DD` nel fuso del luogo della figura, dalla cui
   * mezzanotte si cerca il primo ritorno della Luna.
   */
  from?: string;
  /** Il luogo dove il nativo si trova al ritorno (Morin). Omesso: quello di nascita. */
  place?: Place & { timezone: string };
  /**
   * La scuola delle aggiunte al ritorno. `lilly`, il default, dà alla solare la
   * Fortuna di p. 736, il radix nelle case e i ritorni del cap. CLXXIII, e alla
   * lunare niente; `morin` dà a tutte e due il confronto del libro XXIII
   * (`ReturnChart.morin`) e niente di Lilly. Le due non si mescolano. Tutte e
   * due sono tropicali: nella siderale, che è di Bradley, si omette.
   */
  school?: ReturnSchool;
  /**
   * Solo con `school: 'morin'`: l'istante, dentro la rivoluzione, di cui si
   * vogliono le direzioni revolutive (`MorinReturn.directions`).
   */
  directionsAt?: LocalMoment;
  /**
   * Solo con la lunare e `school: 'morin'`: dove il nativo si trovava al
   * ritorno del Sole che ha aperto l'anno in corso. Per Morin la lunare si
   * giudica con quella solare (XXIII.9, p. 634), eretta là. Omesso, la solare
   * non c'è e un avviso dice quale luogo manca: non se ne suppone uno.
   */
  solarPlace?: Place & { timezone: string };
}

/** La scuola che giudica un ritorno: Lilly (Christian Astrology) o Morin (Astrologia Gallica). */
export type ReturnSchool = 'lilly' | 'morin';

/** Gli aspetti che il confronto di Morin misura: i cinque che il libro XXIII nomina (il sestile a p. 645, non nelle leggi). */
export type MorinAspect = 'congiunzione' | 'sestile' | 'quadrato' | 'trigono' | 'opposizione';

/**
 * Il luogo o aspetto radicale più vicino a un punto della rivoluzione, fra
 * quelli dei sette pianeti del radix. `arc` è il punto meno il luogo
 * dell'aspetto (radicale più o meno l'angolo), in (−180, 180]: Morin parla di
 * «partile» e di «orbe» senza darne qui la misura, e chi legge decide.
 */
export interface MorinRadicalContact {
  body: BodyId;
  aspect: MorinAspect;
  arc: number;
}

/** I due aspetti che Morin aggiunge a quelli di Tolomeo (XVI, sez. I, cap. IV, pp. 352-353): 30° e 150°. */
export type MorinMinorAspect = 'semisestile' | 'quinconce';

/** Un aspetto minore radicale entro i 2° in cui per Morin è efficace (XVI, cap. XIV, p. 368). `arc` come sopra. */
export interface MorinMinorContact {
  body: BodyId;
  aspect: MorinMinorAspect;
  arc: number;
}

/** Un pianeta della rivoluzione nelle due figure (Morin, legge 10 e cap. XIX). */
export interface MorinRevolutionPlanet {
  id: BodyId;
  /** Il segno nella rivoluzione e nel radix. */
  sign: ZodiacSign;
  radixSign: ZodiacSign;
  /** La casa della rivoluzione che occupa. */
  house: number;
  /** La casa del radix in cui cade il suo luogo nella rivoluzione: la legge 10. */
  radixHouse: number;
  /** La casa che occupava nel radix. */
  natalHouse: number;
  /** Il signore del segno che occupa, nella rivoluzione e nel radix (legge 20). */
  dispositor: BodyId;
  radixDispositor: BodyId;
  /** Arco dal proprio luogo radicale, rivoluzione meno radix, in (−180, 180]. */
  ownArc: number;
  /** Il luogo o aspetto radicale più vicino, il suo compreso (legge 13 e 14). */
  nearest: MorinRadicalContact;
  /** Tutti i luoghi e aspetti radicali completi: l'arco sta negli orbi di virtù di tutti e due i pianeti (XVI, p. 367), dal più stretto; vuoto se non ce n'è. */
  contacts: MorinRadicalContact[];
  /** I minori radicali entro 2°, dal più stretto; vuoto se non ce n'è. */
  minors: MorinMinorContact[];
}

/** La relazione per segno fra due angoli, come la nominano le leggi 3 e 5-6 (p. 666): il sestile no. */
export type MorinSignRelation = 'stesso segno' | 'opposizione' | 'trigono' | 'quadrato';

/** Un angolo della rivoluzione rispetto allo stesso angolo del radix. */
export interface MorinAngle {
  longitude: number;
  radixLongitude: number;
  /** Assente se i due segni non sono in nessuna delle relazioni nominate. */
  relation?: MorinSignRelation;
  /** La casa del radix in cui cade l'angolo della rivoluzione. */
  radixHouse: number;
  nearest: MorinRadicalContact;
  /** Tutti i luoghi e aspetti radicali nell'orbe di virtù del loro pianeta (XVI, p. 367), dal più stretto; vuoto se non ce n'è. */
  contacts: MorinRadicalContact[];
  /** I minori radicali entro 2°, dal più stretto; vuoto se non ce n'è. */
  minors: MorinMinorContact[];
}

/** Uno dei tre signori della triplicità di un luogo, con ciò che guardano le regole di Morin (XV.9, p. 345). */
export interface MorinTriplicityLord {
  body: BodyId;
  /** Di giorno, di notte, o partecipe in tutti e due i tempi. */
  role: 'diurno' | 'notturno' | 'partecipe';
  /** Se sta in un segno di quel trigono (regola 1). */
  inTrigon: boolean;
  house: number;
  /** Sopra la Terra, nelle case 7-12 (regole 2-5 e 8). */
  aboveEarth: boolean;
}

/**
 * Un aspetto di uno dei sette a un luogo principale della stessa figura, negli
 * orbi di Morin (XVI, p. 367). `arc` è il luogo meno il punto dove cade
 * l'aspetto: negativo se l'aspetto segue il luogo nello zodiaco (p. 365).
 */
export interface MorinPlaceAspect {
  body: BodyId;
  aspect: MorinAspect | MorinMinorAspect;
  arc: number;
}

/** Un luogo principale di una figura, coi signori che Morin vi cerca (XXIII.17, p. 664). */
export interface MorinPrincipalPlace {
  id: 'sole' | 'luna' | 'ascendente' | 'medio-cielo' | 'fortuna';
  longitude: number;
  sign: ZodiacSign;
  domicile: BodyId;
  /** Assente se nel segno nessuno dei sette è esaltato. */
  exaltation?: BodyId;
  /** Sempre nell'ordine diurno, notturno, partecipe: non è una graduatoria. */
  triplicity: MorinTriplicityLord[];
  /** Gli aspetti dei sette a questo luogo, dal più stretto; vuoto se non ce n'è. */
  aspects: MorinPlaceAspect[];
}

/** I cinque luoghi principali di una figura: i componenti, non il signore. */
export interface MorinPrincipalPlaces {
  /** Se la figura è di giorno o di notte: le regole della triplicità lo chiedono. */
  sect: Sect;
  places: MorinPrincipalPlace[];
  /** I pianeti peregrini secondo Morin (XV.7, p. 343). */
  peregrine: BodyId[];
}

/** Lo stato di un pianeta rispetto al Sole secondo Morin (XVI, sez. III, cap. I, p. 379). */
export type MorinSolarState = 'cazimi' | 'combusto' | 'sotto-i-raggi' | 'libero';

/** Il moto di un pianeta e il suo stato rispetto al Sole, come Morin li definisce. */
export interface MorinCelestialState {
  id: BodyId;
  /** Il moto in longitudine, in gradi al giorno, negativo se retrogrado. Morin non dà una misura per dirlo veloce. */
  speed: number;
  /** Manca al Sole. */
  sun?: {
    /** La distanza dal Sole sul circolo massimo, in gradi. */
    distance: number;
    /** Il termine della combustione di quel pianeta: 18° meno il suo orbe di virtù. */
    limit: number;
    state: MorinSolarState;
    /** La longitudine del pianeta meno quella del Sole, in (−180, 180]: negativa se lo precede. */
    arc: number;
    /** Orientale se precede il Sole (XVIII.8, p. 425). Manca alla Luna, per cui Morin dice il contrario. */
    phase?: 'orientale' | 'occidentale';
  };
}

/**
 * Il confronto fra la rivoluzione e il radix come lo vuole Morin, *Astrologia
 * Gallica* (1661), libro XXIII, capp. XVIII-XIX: i dati, nessun giudizio. Solo
 * con l'ora di nascita, che dà le case alle due figure.
 */
export interface MorinReturn {
  source: string;
  /** La ⊗ della rivoluzione trovata come nella natività (p. 607; libro XXII, pp. 558-559). */
  partOfFortune: ChartPoint & { radixHouse: number; source: string };
  ascendant: MorinAngle;
  midheaven: MorinAngle;
  planets: MorinRevolutionPlanet[];
  /** I luoghi radicali dei sette nelle case della rivoluzione (cap. XIX, quinto). */
  radixPlaces: Array<{ id: BodyId; house: number }>;
  /** Le cuspidi del radix nelle case della rivoluzione (cap. XIX, primo; legge 8). */
  radixCusps: Array<{ house: number; revolutionHouse: number }>;
  /** Le cuspidi della rivoluzione: la casa del radix e il luogo o aspetto radicale più vicino (cap. XIX, secondo). */
  revolutionCusps: Array<{
    house: number;
    radixHouse: number;
    nearest: MorinRadicalContact;
    /** Le sole congiunzioni nell'orbe di virtù del pianeta (XVIII, p. 434). */
    contacts: MorinRadicalContact[];
  }>;
  /** La misura dei `contacts`, e che cosa non elencano. */
  contactsSource: string;
  /** Da dove vengono i `minors`, e perché stanno a parte dal più vicino. */
  minorsSource: string;
  /**
   * I luoghi su cui Morin cerca il signore della rivoluzione e quello della
   * genitura, che si trovano allo stesso modo (cap. XVII, p. 664).
   */
  principalPlaces?: {
    source: string;
    peregrineSource: string;
    /** Con quali orbi sono misurati gli `aspects`, e che cosa la fonte non dice. */
    aspectsSource: string;
    revolution: MorinPrincipalPlaces;
    radix: MorinPrincipalPlaces;
  };
  /** Il moto e lo stato rispetto al Sole dei sette nelle due figure (legge 17, p. 668). */
  celestialStates: { source: string; note: string; revolution: MorinCelestialState[]; radix: MorinCelestialState[] };
  /** Le direzioni della rivoluzione (capp. XV-XVI), solo se la richiesta dà `directionsAt`. */
  directions?: MorinRevolutionDirections;
}

/** Il luogo della figura, con la convenzione che l'ha scelto. */
export interface ReturnPlace extends Place {
  timezone: string;
  convention: ReturnPlaceConvention;
  /** Chi la usa, con la pagina. */
  source: string;
}

/**
 * Un pianeta della rivoluzione rispetto ai luoghi radicali (Lilly, cap.
 * CLXXIII, pp. 738-740). Lilly non dà un'orbita: qui ci sono gli archi, e chi
 * legge decide quando un pianeta è «sul» luogo.
 */
export interface PlanetReturn {
  body: BodyId;
  /** Arco dal proprio luogo radicale, rivoluzione meno radix, in (−180, 180]. */
  ownArc: number;
  /** Il luogo radicale più vicino fra quelli dei sette, e l'arco da esso, come sopra. */
  nearest: { body: BodyId; arc: number };
}

/**
 * La figura di un ritorno del Sole o della Luna alla longitudine radicale.
 *
 * `chart` è un tema come quello natale, eretto all'istante del ritorno (in
 * `chart.time`, al secondo) nel luogo di `place`: ha i suoi corpi, le sue
 * case e la sua Parte di Fortuna. Accanto, ciò che il ritorno ha in più: la
 * Parte di Fortuna di Lilly, i signori del radix nelle case della rivoluzione e
 * i ritorni dei pianeti. Nessun giudizio.
 */
export interface ReturnChart {
  kind: ReturnKind;
  /**
   * Solo con la lunare di Morin e l'ora di nascita: la solare che ha aperto
   * l'anno in cui la lunare cade (XXIII.9, p. 634). `date` è il ritorno nel
   * fuso di nascita, per chiedere dove il nativo fosse allora; `return` la
   * figura, solo se la richiesta dà quel luogo. Manca prima del primo ritorno
   * del Sole.
   */
  solarInForce?: { year: number; date: string; source: string; return?: ReturnChart };
  body: 'sole' | 'luna';
  /** La scuola del ritorno, con la pagina. */
  source: string;
  /**
   * La longitudine radicale del corpo, quella a cui torna, nello zodiaco del
   * tema: tropicale, o siderale di Fagan/Bradley.
   */
  natalLongitude: number;
  /** Ciò che è stato chiesto: l'anno della solare o il giorno da cui si è cercata la lunare. */
  request: { year?: number; from?: string };
  place: ReturnPlace;
  chart: NatalChart;
  /**
   * La Parte di Fortuna della rivoluzione secondo Lilly (p. 736): Ascendente
   * della rivoluzione più Luna radicale meno Sole radicale, senza inversione
   * notturna. Solo per la solare, e solo con l'ora di nascita.
   */
  lillyPartOfFortune?: ChartPoint & { source: string };
  /**
   * L'Ascendente della rivoluzione nelle case del radix, e i significatori del
   * radix nelle case in cui stanno nella rivoluzione (Lilly, pp. 737 e 783):
   * per ogni casa del radix il signore del segno sulla cuspide, e in più Giove
   * e la Parte di Fortuna di Lilly. Le case della rivoluzione hanno la regola
   * dei cinque gradi (p. 33). Solo per la solare, e solo con l'ora di nascita,
   * che dà le case a tutte e due le figure.
   */
  houseOverlay?: {
    ascendantInRadix: number;
    radixLords: Array<{ house: number; sign: ZodiacSign; lord: BodyId; returnHouse: number }>;
    jupiterHouse?: number;
    fortuneHouse?: number;
    source: string;
  };
  /**
   * I sette della rivoluzione sui luoghi radicali dei sette (Lilly, cap.
   * CLXXIII). Solo per la solare: la lunare è di Morin, e le due scuole non si
   * mescolano.
   */
  planetReturns?: { source: string; planets: PlanetReturn[] };
  /**
   * Il confronto di Morin col radix (libro XXIII), solo se la richiesta lo
   * chiede con `school: 'morin'`, e solo con l'ora di nascita. Allora le
   * aggiunte di Lilly mancano anche alla solare.
   */
  morin?: MorinReturn;
  warnings: string[];
}

/** Un luogo che si profetta: un corpo, un angolo o la Parte di Fortuna. */
/** `demone` è il lotto di Valente: solo nelle sue profezioni. */
export type ProfectionPointId = BodyId | 'ascendente' | 'medio-cielo' | 'discendente' | 'fondo-cielo' | 'fortuna' | 'demone';

/** Un luogo profetto secondo Lilly: grado e minuto del radix, il segno avanzato. */
export interface ProfectedPoint {
  id: ProfectionPointId;
  name: string;
  /** La longitudine radicale. */
  radix: number;
  /** La longitudine profetta: il radix più trenta gradi per anno compiuto. */
  longitude: number;
  sign: ZodiacSign;
  signDegree: number;
  /** Il segno del mese profezionale in corso: un segno avanti per mese. */
  monthSign: ZodiacSign;
  /** Uno dei cinque luoghi ilegiaci di Lilly (p. 718). */
  hylegiacal: boolean;
}

/** La figura profezionale di Lilly per l'anno in corso, col mese. */
export interface LillyProfection {
  source: string;
  /** Il sistema delle cuspidi radicali profette; assente senza ora di nascita. */
  houseSystem: HouseSystem | undefined;
  /** Il mese profezionale, 1-13: un tredicesimo dell'anno solare (p. 716). */
  month: { index: number; start: string; end: string };
  points: ProfectedPoint[];
  /** Le cuspidi del radix col segno avanzato. Vuote senza ora di nascita. */
  cusps: Array<{ house: number; longitude: number; sign: ZodiacSign; signDegree: number }>;
  /**
   * Il signore dell'anno, in due regole di Lilly che non si accordano e stanno
   * accanto: `lords` quella di p. 720, `division` quella di p. 727. Assente
   * senza Ascendente.
   */
  lordOfYear?: {
    lords: BodyId[];
    ascendantDegree: number;
    rule: string;
    division: LordOfYearDivision;
  };
  /** Le profezioni dirette (pp. 720-725), solo se chieste. */
  directions?: LillyDirections;
}

/**
 * L'anno diviso fra due signori (Lilly, p. 727): il signore del segno
 * dell'Ascendente profetto per i gradi che mancano alla fine del segno, a 30°
 * per anno, poi il signore del segno seguente fino al ritorno del Sole.
 */
export interface LordOfYearDivision {
  rule: string;
  /** Uno o due periodi, in ordine; uno solo se il primo copre l'anno. */
  periods: Array<{
    lord: BodyId;
    sign: ZodiacSign;
    /** I giorni dall'inizio dell'anno profezionale a quello del periodo. */
    fromDay: number;
    /** I giorni dall'inizio dell'anno alla fine del periodo. */
    toDay: number;
    start: string;
    end: string;
  }>;
}

/** Che cosa incontra un luogo profetto diretto. */
export interface DirectionPromittor {
  /** `fortuna`, la Parte di Fortuna, c'è solo nelle direzioni primarie. */
  kind: 'corpo' | 'aspetto' | 'antiscion' | 'contrantiscion' | 'termine' | 'cuspide' | 'fortuna';
  /** Il pianeta, per corpi, aspetti, antiscia e termini; nelle direzioni primarie anche un Nodo, solo per `corpo`. */
  body?: BodyId;
  /** Per gli aspetti. */
  aspect?: 'sestile' | 'quadrato' | 'trigono' | 'opposizione';
  /** Per gli aspetti fuori dall'opposizione: destro si toglie, sinistro si aggiunge (pp. 510-511). */
  side?: 'destro' | 'sinistro';
  /** Per le cuspidi. */
  house?: number;
  /** Il promittore detto per esteso, es. «trigono destro di Saturno». */
  label: string;
}

/** Un luogo ilegiaco profetto che raggiunge un promittore nell'anno. */
export interface DirectedProfection {
  significator: ProfectionPointId;
  promittor: DirectionPromittor;
  /** Il luogo del promittore nella figura profezionale. */
  longitude: number;
  /** La distanza promittore − significatore, in [0, 30). */
  arc: number;
  /** I giorni dall'inizio dell'anno profezionale: 30° fanno 365 g 5 h 49 m (p. 721). */
  days: number;
  /** L'istante, nel fuso dell'istante chiesto. */
  date: string;
}

export interface LillyDirections {
  source: string;
  /** Ciò che non c'è e perché. */
  note: string;
  /** In ordine di significatore e di giorni. */
  list: DirectedProfection[];
}

/** Un punto profetto per segni interi secondo Valente. */
export interface ValensProfectedPoint {
  id: ProfectionPointId;
  name: string;
  radixSign: ZodiacSign;
  /** Il segno d'arrivo. */
  sign: ZodiacSign;
  /** A chi passa l'anno: i pianeti nel segno d'arrivo, o il suo signore se è vuoto. */
  receivers: BodyId[];
  /** `true` se il segno d'arrivo è vuoto e l'anno passa al signore. */
  empty: boolean;
  /**
   * Se il segno è vuoto, i pianeti che vi transitano all'istante chiesto: per
   * IV.11 § 31 ricevono loro. Stanno accanto al signore, e possono mancare tutti.
   */
  transiting?: BodyId[];
  /** Il segno del mese (IV.28): il segno dell'anno avanzato di `subdivisions.month.offset`. */
  monthSign?: ZodiacSign;
  /** Il segno del giorno (IV.29): quello del mese avanzato di `subdivisions.day.offset`. */
  daySign?: ZodiacSign;
  /** Il segno dell'ora: quello del giorno avanzato di `subdivisions.hour.offset`. */
  hourSign?: ZodiacSign;
}

/**
 * Il mese, il giorno e l'ora di Valente (IV.28-29, dalla scuola di Ermeia): di quanti segni avanzano,
 * uguali per tutti i punti. Assenti senza ora di nascita.
 */
export interface ValensSubdivisions {
  source: string;
  /** Come si è letto il conto, e che cosa non è calcolato. */
  note: string;
  month: {
    /** Il Sole nei temi diurni, la Luna nei notturni. */
    luminary: 'sole' | 'luna';
    transitLongitude: number;
    transitSign: ZodiacSign;
    natalSign: ZodiacSign;
    /** I segni dal luminare di transito a quello natale, in [0, 12). */
    offset: number;
  };
  day: {
    /** I giorni di 24 ore passati dall'istante di nascita. */
    elapsedDays: number;
    /** `elapsedDays` tolte le dozzine. */
    offset: number;
    start: string;
    end: string;
  };
  hour: {
    /** Le coppie d'ore passate dall'inizio del giorno, in [0, 12). */
    offset: number;
    start: string;
    end: string;
  };
}

/** Un luogo dell'anno toccato da un pianeta: nel suo segno, in quadrato o all'opposto (V.4, § 8). */
export interface ValensTransitPlace {
  id: ProfectionPointId;
  relation: 'stesso segno' | 'quadrato' | 'opposizione';
}

/** Un segno contato dall'Ascendente (V.4): di quanti segni si avanza, dove si arriva, il suo signore. */
export interface ValensCountedSign {
  /** I segni dall'Ascendente, in [0, 12). */
  offset: number;
  sign: ZodiacSign;
  lord: BodyId;
}

/**
 * Il mese e il giorno secondo Valente stesso (V.4), accanto a quelli che
 * IV.28-29 cita da Ermeia (`ValensSubdivisions`). Non si fondono.
 */
export interface ValensOwnTimes {
  source: string;
  /** Come si è letto il testo, e che cosa non è calcolato. */
  note: string;
  /** I passaggi del Sole nei segni entro l'anno, coi luoghi degli anni che tocca (§ 8). */
  months: Array<{ sign: ZodiacSign; start: string; end: string; current: boolean; places: ValensTransitPlace[] }>;
  /** Marte, Venere, Mercurio e la Luna all'istante chiesto, coi luoghi che toccano (§ 8). */
  transits: Array<{ body: BodyId; sign: ZodiacSign; places: ValensTransitPlace[] }>;
  /** Il giorno contato dall'Ascendente (§ 12). Assente senza ora di nascita. */
  day?: ValensCountedSign & { start: string; end: string };
  /** Il mese e il giorno del «re», riferiti da Valente (§§ 1-3). Assenti senza ora di nascita. */
  king?: {
    /** Dal Sole di transito alla Luna natale. */
    month: ValensCountedSign & { transitSign: ZodiacSign; natalSign: ZodiacSign };
    /** Dalla Luna di transito al Sole natale. */
    day: ValensCountedSign & { transitSign: ZodiacSign; natalSign: ZodiacSign };
  };
}

export interface ValensProfection {
  source: string;
  /** Che cosa manca e perché: Eros e Ananke, e l'istante d'inizio dell'anno. */
  note: string;
  /** L'anno corrente, gli anni compiuti più uno, come lo conta Valente. */
  currentYear: number;
  points: ValensProfectedPoint[];
  /** Il mese, il giorno e l'ora; assenti senza ora di nascita. */
  subdivisions?: ValensSubdivisions;
  /** Il mese e il giorno di Valente stesso (V.4); con l'istante, anche senza ora di nascita. */
  ownTimes?: ValensOwnTimes;
}

/**
 * Le profezioni di un istante su un tema: Lilly e Valente accanto, ciascuno
 * coi suoi luoghi e le sue regole. Nessun giudizio sull'anno.
 */
export interface Profections {
  input: LocalMoment;
  time: ResolvedTime;
  /** Gli anni compiuti: i ritorni del Sole già passati all'istante. */
  yearsCompleted: number;
  /** L'anno solare in corso, da un ritorno del Sole al seguente, nel fuso dell'istante. */
  year: { start: string; end: string };
  lilly: LillyProfection;
  valens: ValensProfection;
  warnings: string[];
}

/** Gli anni di un arco di direzione nelle tre misure che Lilly riferisce (pp. 708-714). */
export interface DirectionTimes {
  /** Tolomeo: un grado d'equatore per anno (p. 709). */
  ptolemy: number;
  /** Naibod: 59'8" d'equatore per anno (pp. 712-714). */
  naibod: number;
  /** Magini: il moto del Sole in ascensione retta nel giorno della nascita, per anno (p. 710). */
  maginus: number;
  /**
   * Placido: i giorni che il Sole impiega dopo la nascita a crescere in
   * ascensione retta quanto l'arco, un giorno per anno (*Tabulae primi
   * mobilis*, 1657, p. 66 degli esempi).
   */
  placidus: number;
}

/** Una direzione primaria: un angolo che raggiunge un promittore. */
export interface PrimaryDirection {
  significator: 'ascendente' | 'medio-cielo';
  promittor: DirectionPromittor;
  /** La longitudine del promittore, senza latitudine. */
  longitude: number;
  /** L'ascensione del promittore: retta per il Medio Cielo, obliqua per l'Ascendente. */
  ascension: number;
  /** L'arco di direzione, in gradi d'equatore. */
  arc: number;
  /** Gli anni dalla nascita, nelle tre misure. */
  years: DirectionTimes;
  /** Il giorno, nel fuso di nascita, nelle tre misure: anni giuliani di 365¼ giorni. */
  dates: { ptolemy: string; naibod: string; maginus: string; placidus: string };
}

/** Una misura del tempo delle direzioni: le tre di Lilly e quella di Placido. */
export type DirectionMeasure = keyof DirectionTimes;

/**
 * Una direzione primaria rispetto a un anno di rivoluzione: in quali misure il
 * suo tempo cade nell'anno, e in quali è l'ultima del suo significatore prima
 * che l'anno cominci, ancora in forza (Lilly, p. 720).
 */
export interface YearDirection extends PrimaryDirection {
  inYear: DirectionMeasure[];
  inForce: DirectionMeasure[];
}

/** Le direzioni primarie dell'anno che una rivoluzione solare apre. */
export interface PrimaryDirectionsOfYear {
  source: string;
  note: string;
  /** L'anno della rivoluzione solare. */
  year: number;
  /** Il ritorno del Sole che apre l'anno e quello che lo chiude, nel fuso di nascita. */
  start: string;
  end: string;
  /** La misura di Magini per questo tema: gradi d'equatore per anno. */
  maginusKey: number;
  /** In ordine di significatore e d'arco. */
  list: YearDirection[];
  warnings: string[];
}

/** Gli aspetti che Morin dirige: i suoi undici sono cinque coppie e l'opposizione (XXII, p. 537). */
export type MorinDirectionAspect = 'semisestile' | 'sestile' | 'quadrato' | 'trigono' | 'quinconce' | 'opposizione';

/** Uno dei venti significatori di Morin (XXII, p. 537). */
export type MorinSignificator =
  | { kind: 'cuspide'; house: number; label: string }
  | { kind: 'pianeta'; body: BodyId; label: string }
  | { kind: 'fortuna'; label: string };

/** Uno dei promittori di Morin (XXII, pp. 537-538). */
export type MorinPromittor =
  | { kind: 'corpo' | 'antiscio'; body: BodyId; label: string }
  | { kind: 'aspetto'; body: BodyId; aspect: MorinDirectionAspect; side?: 'destro' | 'sinistro'; label: string }
  | { kind: 'fortuna'; label: string };

/** Una direzione primaria di Morin. */
export interface MorinDirection {
  significator: MorinSignificator;
  promittor: MorinPromittor;
  /** Diretta se precede il significatore, conversa se precede il promittore (p. 543). */
  motion: 'diretta' | 'conversa';
  /** Con la latitudine dei due termini, senza, o `nessuna` quando non ce l'ha nessuno dei due (pp. 548-549). */
  latitude: 'con' | 'senza' | 'nessuna';
  /** Il luogo del promittore. */
  longitude: number;
  promittorLatitude: number;
  /** L'arco di direzione, in gradi d'equatore. */
  arc: number;
  /** Gli anni dalla nascita, con la misura di Naibod. */
  years: number;
  /** Il giorno, nel fuso di nascita: anni giuliani di 365¼ giorni. */
  date: string;
}

/** Una direzione di Morin nella figura di una rivoluzione (libro XXIII, capp. XV-XVI): sono tutte dirette. */
export interface MorinRevolutionDirection extends Omit<MorinDirection, 'motion' | 'years'> {
  /** Di quale figura è il promittore. */
  figure: 'radix' | 'rivoluzione';
  /** I giorni dall'inizio della rivoluzione. */
  days: number;
}

/** Le direzioni di Morin in una rivoluzione, a un istante e nel suo giorno. */
export interface MorinRevolutionDirections {
  source: string;
  note: string;
  /** Gradi d'equatore al giorno. */
  key: number;
  /** L'istante chiesto, e l'arco dall'inizio della rivoluzione. */
  at: string;
  arc: number;
  /** Dove ogni significatore è arrivato nell'eclittica all'istante chiesto (p. 657). */
  places: Array<{ significator: MorinSignificator; from: number; longitude: number }>;
  /** Le direzioni che si compiono in quel giorno, in ordine d'arco. */
  list: MorinRevolutionDirection[];
  warnings: string[];
}

/** Le direzioni di Morin che si compiono nell'anno di una rivoluzione solare. */
export interface MorinDirections {
  source: string;
  note: string;
  year: number;
  /** I due ritorni del Sole che chiudono l'anno, nel fuso di nascita, e gli archi corrispondenti. */
  start: string;
  end: string;
  startArc: number;
  endArc: number;
  /** Gradi d'equatore per anno. */
  key: number;
  obliquity: number;
  rightAscensionMC: number;
  /** Il circolo su cui ogni pianeta getta i raggi: il nodo che sale a nord e l'inclinazione (XVI, pp. 358-359). */
  aspectCircles: Array<{ body: BodyId; node: number; inclination: number }>;
  /** In ordine d'arco. */
  list: MorinDirection[];
  warnings: string[];
}

export interface PrimaryDirections {
  source: string;
  /** Che cosa non c'è e perché. */
  note: string;
  /** L'obliquità usata, in gradi. */
  obliquity: number;
  /** L'ascensione retta del Medio Cielo e l'ascensione obliqua dell'Ascendente. */
  rightAscensionMC: number;
  obliqueAscensionAscendant: number;
  /** La misura di Magini per questo tema: gradi d'equatore per anno. */
  maginusKey: number;
  /** Fin dove si dirige, in gradi d'arco. */
  maxArc: number;
  /** In ordine di significatore e d'arco. */
  list: PrimaryDirection[];
  warnings: string[];
}

/** Un punto che si muove nelle secondarie o nelle progressioni di Placido. */
export type PlacidusSignificator = 'sole' | 'luna' | 'ascendente' | 'medio-cielo';

/**
 * Una «familiaritas» di Placido: un significatore mobile e un pianeta, natale
 * o della figura mobile, per aspetto tolemaico o per parallelo di
 * declinazione. Placido non dà orbite: c'è l'arco, e l'istante della vita in
 * cui si compie al moto di quel momento.
 */
export interface PlacidusFamiliarity {
  significator: PlacidusSignificator;
  /** Il pianeta, e se è quello del natale o quello della figura mobile. */
  promittor: { body: BodyId; of: 'natale' | 'mobile' };
  aspect: 'congiunzione' | 'sestile' | 'quadrato' | 'trigono' | 'opposizione' | 'parallelo';
  /**
   * La distanza dall'esatto, in gradi: separazione meno angolo dell'aspetto,
   * o differenza delle declinazioni per il parallelo (sempre ≥ 0 se si è oltre).
   */
  arc: number;
  /**
   * Solo per il parallelo: le due declinazioni dalla stessa parte
   * dell'equatore (il «primario» di Placido) o da parti opposte (tesi 50, p. 9).
   */
  regions?: 'stessa' | 'opposte';
  /**
   * Gli anni di vita che mancano all'esatto (negativi se è passato), al moto
   * dell'istante; assenti se il moto relativo è fermo.
   */
  yearsToExact?: number;
  /** Il giorno della vita in cui è esatta, nel fuso di nascita. */
  date?: string;
}

/** Le direzioni secondarie di Placido a un giorno della vita. */
export interface PlacidusSecondary {
  source: string;
  note: string;
  /** Gli anni di vita compiuti all'istante chiesto, con la frazione. */
  age: number;
  /** La figura dell'istante delle direzioni secondarie, coi suoi cardini. */
  chart: NatalChart;
  familiarities: PlacidusFamiliarity[];
  warnings: string[];
}

/** Le progressioni di Placido (una lunazione per anno) a un giorno della vita. */
export interface PlacidusProgression {
  source: string;
  note: string;
  age: number;
  /** La lunazione degli anni compiuti: l'istante in cui la Luna torna alla distanza natale dal Sole. */
  lunation: { index: number; utc: string; local: string };
  /** L'istante della figura: quando la Luna arriva al luogo che le danno i 32°30' per mese (p. 62). */
  figure: { utc: string; local: string };
  /** I sette all'istante della figura. */
  bodies: Array<{ id: BodyId; name: string; longitude: number; sign: ZodiacSign; signDegree: number }>;
  /** I gradi percorsi dalla Luna dalla lunazione, 32°30' per mese di vita oltre gli anni compiuti. */
  moonAdvance: number;
  familiarities: PlacidusFamiliarity[];
  warnings: string[];
}

/** Un punto del composito: il punto medio più vicino dei due natali, e il più lontano quando conta. */
export interface CompositePoint {
  id: BodyId | 'medio-cielo' | 'ascendente';
  name: string;
  /** Il punto medio più vicino (Hand, p. 12). */
  longitude: number;
  sign: ZodiacSign;
  signDegree: number;
  /** La casa del composito, dal Medio Cielo più vicino. */
  house?: number;
  /** L'arco più corto fra i due natali. */
  separation: number;
  /**
   * Il punto medio più lontano, che si considera anch'esso quando i due natali
   * distano più di 150° (p. 12), e per Mercurio e Venere quando i due Soli lo
   * fanno (p. 12, la preferenza di Hand).
   */
  farther?: { longitude: number; sign: ZodiacSign; signDegree: number };
}

/** Il composito dei punti medi di Hand, *Planets in Composite* (1975). */
export interface CompositeChart {
  source: string;
  note: string;
  bodies: CompositePoint[];
  /** Il Medio Cielo composito: cuspide della decima. */
  midheaven?: CompositePoint;
  /** L'Ascendente composito, punto medio degli Ascendenti: un punto a sé, non la cuspide della prima. */
  ascendant?: CompositePoint;
  /** Il luogo delle case: la residenza della coppia, con la latitudine geocentrica usata. */
  residence?: { latitude: number; geocentricLatitude: number };
  houseSystem?: HouseSystem;
  /** Le cuspidi dal Medio Cielo più vicino; vuote senza luogo o senza ore di nascita. */
  houses: House[];
  /** Le cuspidi dal Medio Cielo più lontano, quando i due Medi Cieli distano più di 150° (p. 15). */
  housesFarther?: House[];
  /** L'obliquità usata per le case, in gradi. */
  obliquity: number;
  /** Gli aspetti fra i punti medi più vicini, con la convenzione delle orbite dichiarata; senza verso. */
  aspects: Array<Omit<Aspect, 'applying'>>;
  orbConvention: OrbConventionInfo;
  warnings: string[];
}

/** Una longitudine del tema di Davison, col segno. */
export interface DavisonPoint {
  longitude: number;
  sign: ZodiacSign;
  signDegree: number;
}

/**
 * Il tema di relazione di Ronald C. Davison, *Synastry* (1983), cap. 9: la
 * figura del punto medio nel tempo e nel luogo, con l'ora corretta sul punto
 * medio dei due Medi Cieli natali. I componenti stanno accanto alla figura,
 * perché si rifaccia il conto.
 */
export interface DavisonChart {
  source: string;
  note: string;
  /** La media aritmetica delle due latitudini e delle due longitudini, col segno (p. 247). */
  place: { latitude: number; longitude: number };
  /** L'istante medio fra le due nascite, prima della correzione (p. 246); in tempo medio locale del luogo medio. */
  meanMoment: { julianDayUT: number; utc: string; localMeanTime: string };
  /**
   * La correzione sul Medio Cielo (p. 247). Assente se un'ora di nascita
   * manca: allora la figura è dell'istante medio, senza case.
   */
  midheavenCorrection?: {
    /** I due Medi Cieli natali, in longitudine. */
    natal: [number, number];
    /** Il Medio Cielo dell'istante medio, che sceglie fra i due punti medi. */
    atMeanMoment: DavisonPoint;
    /** Il punto medio scelto: la cuspide della decima della figura. */
    target: DavisonPoint;
    /** L'altro punto medio, opposto, scartato. */
    other: DavisonPoint;
    /** Di quanti minuti l'ora si sposta dall'istante medio: positivo se dopo. */
    minutes: number;
  };
  /** La figura, all'istante corretto, nel luogo medio, in tempo medio locale. */
  chart: NatalChart;
  warnings: string[];
}

/** Di quale dei due temi è un punto della sinastria. */
export type SynastrySide = 'primo' | 'secondo';

/** Una relazione di segno fra due luminari dei due temi (Tolomeo, IV.5). */
export interface PtolemaicLuminaryPair {
  from: { side: SynastrySide; id: 'sole' | 'luna' };
  to: { side: SynastrySide; id: 'sole' | 'luna' };
  /** Quanti segni li separano, contando il più corto: 0-6. */
  signs: number;
  relation: 'stesso segno' | 'disgiunti' | 'sestile' | 'quadrato' | 'trigono' | 'opposizione';
  /** Armonico (trigono, sestile), disarmonico (quadrato, opposizione), disgiunto, o nessuno dei tre. */
  quality: 'armonico' | 'disarmonico' | 'disgiunto' | 'nessuna';
  /** `true` per le coppie in scambio, Sole di uno con Luna dell'altro. */
  exchange: boolean;
}

/** Un pianeta che guarda per segno un luminare (Tolomeo, IV.5, «regard the luminaries»). */
export interface PtolemaicTestimony {
  luminary: { side: SynastrySide; id: 'sole' | 'luna' };
  planet: { side: SynastrySide; id: BodyId };
  relation: PtolemaicLuminaryPair['relation'];
}

/** Un aspetto fra un punto del primo tema e uno del secondo. */
export interface SynastryAspect {
  from: { side: 'primo'; id: BodyId | 'ascendente' | 'medio-cielo' };
  to: { side: 'secondo'; id: BodyId | 'ascendente' | 'medio-cielo' };
  aspect: AspectId;
  orb: number;
  /** L'orbita ammessa per questa coppia. */
  allowed: number;
}

/** Le orbite della sinastria di Davison, coi valori usati e se sono quelli del testo. */
export interface DavisonOrbs {
  major: number;
  luminaryBonus: number;
  minor: number;
  /** `true` se ogni valore sta dentro gli intervalli di Davison (2-3°, +1-2°, 1°30'). */
  withinDavison: boolean;
  source: string;
}

/** Uno dei quattro luoghi che Tolomeo confronta per l'amicizia (IV.7, p. 413). */
export type FriendshipPlaceId = 'sole' | 'luna' | 'ascendente' | 'fortuna';

/** Lo stesso luogo nei due temi, per segno (Tolomeo, IV.7). */
export interface FriendshipPlace {
  id: FriendshipPlaceId;
  /** Le due longitudini: la Fortuna è quella di Tolomeo, Asc + Luna − Sole di giorno e di notte. */
  longitudes: { primo: number; secondo: number };
  /** Quanti segni li separano, contando il più corto: 0-6. */
  signs: number;
  relation: PtolemaicLuminaryPair['relation'];
  /** Da che parte Tolomeo mette quella relazione (p. 415). */
  tendency: 'simpatia' | 'simpatia minore' | 'antipatia minore' | 'inimicizia';
  /** La specie che il luogo dà, da solo (pp. 415-417): i luminari contano insieme. */
  kind: 'scelta' | 'bisogno' | 'piacere o dolore';
}

/**
 * Il confronto di due temi per l'amicizia e l'inimicizia (Tolomeo, IV.7). I
 * componenti, senza un verdetto: può darsi che i luoghi vadano in parti opposte.
 */
export interface PtolemaicFriendship {
  source: string;
  note: string;
  /** Due luoghi su quattro se manca un'ora di nascita. */
  places: FriendshipPlace[];
  /** I luoghi scambiati: il primo dell'uno nel segno del secondo dell'altro, e viceversa. */
  exchanges: Array<[FriendshipPlaceId, FriendshipPlaceId]>;
  /** I luoghi negli stessi segni o scambiati, e se sono «tutti o i più» (almeno tre su quattro). */
  sameOrExchanged: { places: FriendshipPlaceId[]; allOrMost: boolean };
  /** I luoghi in segni disgiunti od opposti, e se sono «tutti o i più». */
  disjunctOrOpposite: { places: FriendshipPlaceId[]; allOrMost: boolean };
  /** La distanza fra i due Ascendenti, e se sta entro i 17° di p. 415. Assente senza le due ore. */
  ascendants?: { distance: number; within17: boolean };
  /** I pianeti che guardano per segno Ascendente e Fortuna; quelli dei luminari stanno in `ptolemy`. */
  testimonies: Array<{
    place: { side: SynastrySide; id: 'ascendente' | 'fortuna' };
    planet: { side: SynastrySide; id: BodyId };
    relation: PtolemaicLuminaryPair['relation'];
  }>;
}

export interface Synastry {
  ptolemy: {
    source: string;
    note: string;
    luminaries: PtolemaicLuminaryPair[];
    testimonies: PtolemaicTestimony[];
  };
  friendship: PtolemaicFriendship;
  davison: {
    source: string;
    orbs: DavisonOrbs;
    aspects: SynastryAspect[];
    /** I corpi di ciascuno nelle case dell'altro; vuoto per chi non ha l'ora. */
    overlays: Array<{ side: SynastrySide; id: BodyId; houseOfOther: number }>;
  };
  warnings: string[];
}

/** Le faccende per cui si guardano le regole di Ramesey. Vedi `elezione-ramesey.ts`. */
export type ElectionMatterId =
  | 'trasloco-casa-propria'
  | 'trasloco-in-affitto'
  | 'viaggio-breve'
  | 'viaggio-lungo'
  | 'riconciliazione'
  | 'comprare-casa'
  | 'prendere-in-affitto'
  | 'comprare'
  | 'vendere'
  | 'accordo'
  | 'matrimonio'
  | 'studio'
  | 'mestiere'
  | 'favore'
  | 'progetto'
  | 'richiesta'
  | 'lettera';

export interface ElectionMomentsOptions {
  matter: ElectionMatterId;
  /**
   * Solo per `riconciliazione`: la casa che significa l'altra persona (3 i
   * fratelli, 4 il padre, 5 i figli, 7 il coniuge…). Default: 3.
   */
  house?: number;
  /** Solo per `mestiere`: il pianeta che lo significa. Default: Mercurio. */
  planet?: BodyId;
  /** Le ore del giorno da guardare, `HH:mm` locali; la seconda è esclusa. */
  fromTime?: string;
  toTime?: string;
  /** Lascia fuori i tratti più corti, in minuti. */
  minMinutes?: number;
  ephemerisPath?: string;
}

/** Una regola di Ramesey: che cosa chiede, e la pagina. */
export interface ElectionRule {
  id: string;
  /**
   * `faccenda`: la sua casa, il suo pianeta, il suo capitolo. `luna`: i dieci
   * impedimenti. `generale`: l'Ascendente, gli angoli e il resto di pp.
   * 123-127. `natale`: la casa della faccenda nel tema di nascita.
   */
  scope: 'faccenda' | 'luna' | 'generale' | 'natale';
  page: string;
  /** Il numero nell'elenco degli impedimenti della Luna, p. 127. */
  number?: number;
  text: string;
}

/** Un pianeta che conta per la faccenda, all'inizio del momento. */
export interface ElectionPlanetState {
  /** Chi è: il signore dell'Ascendente, della faccenda, della quarta casa, della casa natale, o il pianeta della faccenda. */
  role: 'ascendente' | 'faccenda' | 'conclusione' | 'natale' | 'pianeta';
  id: BodyId;
  sign: ZodiacSign;
  house: number;
  dignities: LillyDignity[];
  /** Vuoto: il pianeta è «fortificato» nel senso detto in `readings`. */
  impediments: {
    kind: 'esilio' | 'caduta' | 'retrogrado' | 'combusto' | 'sotto-i-raggi' | 'afflitto';
    by?: BodyId;
    aspect?: AspectId;
  }[];
  /** Congiunzioni, sestili e trigoni con Giove e Venere. */
  helps: { by: BodyId; aspect: AspectId }[];
}

/** Un tratto di tempo in cui l'Ascendente e l'esito delle regole non cambiano. */
export interface ElectionMoment {
  /** In UTC, ISO 8601. */
  start: string;
  end: string;
  local: { start: string; end: string };
  ascendant: ZodiacSign;
  moon: { sign: ZodiacSign; house: number };
  /** Le regole che il momento non osserva; le altre le osserva. */
  unmet: string[];
  /** Le regole che qui non si pongono, per esempio due signori che sono lo stesso pianeta. */
  undetermined: string[];
  significators: ElectionPlanetState[];
}

/** I momenti di un arco secondo Ramesey, in ordine di tempo e non di merito. */
export interface ElectionMoments {
  school: 'ramesey';
  source: string;
  readings: string[];
  matter: { id: ElectionMatterId; title: string; source: string; house: number; planet?: BodyId };
  /** Il segno e il signore della casa della faccenda nel tema di nascita. */
  natal: { sign: ZodiacSign; lord: BodyId };
  range: PassageRange;
  place: Place;
  /** Le ore del giorno guardate, se non tutte. */
  hours?: { from: string; to: string };
  /** I tratti più corti di così non ci sono, se lo si è chiesto. */
  minMinutes?: number;
  stepMinutes: number;
  rules: ElectionRule[];
  /** Ciò che il capitolo chiede e il motore non calcola. */
  notComputed: string[];
  moments: ElectionMoment[];
  warnings: string[];
}
