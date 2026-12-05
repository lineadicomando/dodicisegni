/**
 * La figura quadrata di Lilly: geometria e contenuto, senza la resa.
 *
 * *Christian Astrology* (1647), p. 33 lo schema vuoto, p. 35 lo stesso
 * riempito: un quadrato, dentro un quadrato di metà lato, e da ogni vertice di
 * quello tre linee, una al vertice esterno e due ai punti medi dei lati
 * vicini. Ne escono dodici triangoli uguali, la prima casa a sinistra e le
 * altre in senso antiorario. **La cuspide è la linea** («upon which line you
 * must ever place the Signe and degree»), e il quadrato interno è per giorno,
 * anno e ora.
 *
 * Non è il quadro del nord di `quadro.ts`, che è fatto di case a segni interi:
 * qui le case sono quelle della carta, coi gradi della cuspide, e in una
 * stessa casa possono stare due segni.
 *
 * Il pianeta sta nello spazio che la sua longitudine gli dà. La regola dei
 * cinque gradi della stessa p. 33 riguarda la virtù, non il disegno: nelle
 * figure del libro un pianeta vicino alla cuspide seguente è scritto ancora
 * prima della linea.
 */

import { POINT_GLYPH, ASPECT_GLYPH, BODY_GLYPH, ZODIAC_ORDER, signOfLongitude } from './glyphs.js';
import { distanzaDalBordo, ritaglia, type Punto } from './quadro.js';
import type { AspectId, BodyId, CelestialBody, House, NatalPointId, ZodiacSign } from './types.js';

/** Il lato del riquadro, come la ruota e il quadro. */
export const FIGURA_SIZE = 800;

/**
 * I corpi che la figura porta: i sette e i Nodi.
 *
 * I trans-saturniani Lilly non li aveva, e in una forma con una dottrina
 * attaccata non si aggiungono: la stessa scelta di `GRAHA` in `quadro.ts`. La
 * Parte di Fortuna si aggiunge a parte, perché non è un corpo.
 */
export const CORPI_FIGURA: readonly BodyId[] = [
  'saturno',
  'giove',
  'marte',
  'sole',
  'venere',
  'mercurio',
  'luna',
  'nodo-nord',
  'nodo-sud',
];

/** I sette: i Nodi non gettano aspetti (p. 511), e nel cartiglio non vanno. */
const CORPI_PIANETI: readonly BodyId[] = CORPI_FIGURA.filter((id) => id !== 'nodo-nord' && id !== 'nodo-sud');

/** Un evento del corso della Luna, quel poco che il cartiglio ne legge. */
export type EventoCorso =
  | { kind: 'aspetto'; with: BodyId; aspect: AspectId }
  | { kind: 'stazione' }
  | { kind: 'ingresso' };

/** Il corso di un corpo nel segno. Un `SignCourse` del motore lo soddisfa. */
export interface CorsoFigura {
  body: BodyId;
  events: readonly EventoCorso[];
}

/** Quel che la figura chiede di una carta. `SkyChart` e `NatalChart` lo soddisfano. */
export interface CartaFigura {
  input: { date: string; time?: string };
  bodies: readonly CelestialBody[];
  houses: readonly House[];
  dignities?: {
    lilly?: {
      conditions: {
        hour?: { dayRuler: BodyId; ruler: BodyId };
        partOfFortune?: { longitude: number };
      };
    };
  };
}

/** Quel che la figura chiede di una nascita. Un `NatalChart` lo soddisfa. */
export interface NatalFigura extends CartaFigura {
  input: CartaFigura['input'] & { latitude: number };
}

/** Una carta con gli aspetti in orbita, che il cartiglio legge. */
export interface CartaOraria extends CartaFigura {
  aspects: readonly { aspect: AspectId; from: NatalPointId; to: NatalPointId; orb: number; applying: boolean }[];
}

/** Quel che la figura chiede di un tema orario. `HoraryLilly` lo soddisfa. */
export interface OrariaFigura {
  chart: CartaOraria;
  question: { effectiveHouse: number };
  significators: readonly { role: string; body: BodyId }[];
  courses: readonly CorsoFigura[];
}

/** Un aspetto scritto nel cartiglio. */
export interface AspettoCartiglio {
  aspect: AspectId;
  with: BodyId;
}

/** Il corso della Luna come il cartiglio lo scrive. Vedi `cartiglioLuna`. */
export interface CartiglioLuna {
  /** La separazione più stretta fra quelle in orbita, o `vac`. */
  da: AspettoCartiglio | 'vac';
  /** Se davanti alle applicazioni va scritto «ad vac». */
  vacuaPrima: boolean;
  /** Le applicazioni in orbita, fino a due; con `vacuaPrima`, le prime due del segno. */
  a: readonly AspettoCartiglio[];
}

/** Una voce dentro una casa: un corpo, la Parte di Fortuna, un segno intercettato. */
export interface VoceFigura {
  id: BodyId | 'fortuna' | ZodiacSign;
  tipo: 'corpo' | 'fortuna' | 'intercettato';
  /** Il simbolo, e poi grado e primo, vuoti per un segno intercettato. */
  glifo: string;
  gradi: string;
  sign: ZodiacSign;
  retrograde: boolean;
  /** Il ruolo nel giudizio, se il corpo è un significatore. */
  ruolo?: string;
}

export interface CasaFigura {
  number: number;
  polygon: readonly Punto[];
  /** La linea della cuspide, dal vertice del quadrato interno al bordo. */
  cuspide: { da: Punto; a: Punto; sign: ZodiacSign; gradi: string };
  /** In ordine zodiacale a partire dalla cuspide. */
  voci: readonly VoceFigura[];
  /** La casa del quesito. */
  quesito: boolean;
}

export interface Figura {
  case: readonly CasaFigura[];
  /** Le righe del quadrato interno. */
  cartiglio: readonly string[];
  /** Il corso della Luna, per la descrizione di chi il disegno non lo vede. */
  luna?: CartiglioLuna;
}

const MESI = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre',
];

/** Gradi e primi nel segno, **troncati**: 29°59′40″ non deve diventare 30°0′. */
export function gradiFigura(longitude: number): string {
  // Un miliardesimo di grado assorbe la virgola mobile: 25.35 deve dare 21′.
  const nelSegno = (((longitude % 30) + 30) % 30) + 1e-9;
  const primi = Math.floor(nelSegno * 60);
  // Per un soffio sotto 30 la tolleranza porterebbe a 30°0′.
  const dentro = Math.min(primi, 30 * 60 - 1);
  return `${Math.floor(dentro / 60)}°${String(dentro % 60).padStart(2, '0')}′`;
}

/**
 * Il corso della Luna del cartiglio: «☽ a ☌ ♂ / ad ☌ ☉ / et □ ♄».
 *
 * Lilly non dice la regola. Confrontata con 28 suoi cartigli (la tavola, col
 * commit, in `docs/decisioni.md`), la lettura è questa:
 *
 * - **una separazione**, la più stretta fra quelle in orbita nell'istante, anche
 *   se si è compiuta nel segno prima (pp. 415, 442, 468; p. 399 ne scrive
 *   due). Nessuna in orbita è «vac» (pp. 385, 401, 436);
 * - **fino a due applicazioni** in orbita, dalla più stretta, anche se si
 *   compiranno nel segno dopo (pp. 401, 417, 471; p. 421 ne scrive tre). La
 *   seconda Lilly la omette in alcune figure che l'avrebbero;
 * - nessuna in orbita è «ad vac», seguito dalle prime due del segno se ci sono
 *   (p. 439; a p. 467 non ce n'è). A p. 399 Lilly non scrive il «vac».
 *
 * Se un aspetto è in orbita lo dice la carta, che l'elenco degli aspetti lo
 * calcola con le orbite di Lilly: qui non c'è una seconda tavola.
 */
export function cartiglioLuna(corso: CorsoFigura, aspetti: CartaOraria['aspects']): CartiglioLuna {
  const inOrbita = (applying: boolean): AspettoCartiglio[] =>
    aspetti
      .flatMap((a) => {
        if (a.applying !== applying) return [];
        const altro = a.from === corso.body ? a.to : a.to === corso.body ? a.from : undefined;
        const corpo = CORPI_PIANETI.find((id) => id === altro);
        return corpo === undefined ? [] : [{ aspect: a.aspect, with: corpo, orb: a.orb }];
      })
      .sort((x, y) => x.orb - y.orb)
      .map(({ aspect, with: corpo }) => ({ aspect, with: corpo }));

  const applica = inOrbita(true);
  const nelSegno = corso.events.flatMap((e) =>
    e.kind === 'aspetto' && CORPI_PIANETI.includes(e.with) ? [{ aspect: e.aspect, with: e.with }] : [],
  );
  return {
    da: inOrbita(false)[0] ?? 'vac',
    vacuaPrima: applica.length === 0,
    a: (applica.length > 0 ? applica : nelSegno).slice(0, 2),
  };
}

/** La figura di una domanda, coi significatori e la casa del quesito. */
export function figuraOraria(horary: OrariaFigura): Figura {
  const corso = horary.courses.find((c) => c.body === 'luna');
  const luna = corso ? cartiglioLuna(corso, horary.chart.aspects) : undefined;
  return componi(horary.chart, {
    ...(luna ? { luna } : {}),
    quesito: horary.question.effectiveHouse,
    // La Luna cosignificatrice può essere anche il signore di una delle due
    // case: vince il primo ruolo, che è quello principale.
    ruoli: new Map([...horary.significators].reverse().map((s) => [s.body, s.role])),
  });
}

/**
 * La figura di una nascita. Nel cartiglio non c'è il corso della Luna: Lilly
 * nelle natività non lo scrive (pp. 500 e 742), e mette la latitudine.
 */
export function figuraNatale(chart: NatalFigura): Figura {
  return componi(chart, { latitudine: chart.input.latitude });
}

interface Aggiunte {
  luna?: CartiglioLuna;
  latitudine?: number;
  quesito?: number;
  ruoli?: ReadonlyMap<BodyId, string>;
}

function componi(chart: CartaFigura, { luna, latitudine, quesito, ruoli }: Aggiunte): Figura {
  if (chart.houses.length !== 12) {
    throw new Error("La figura di Lilly è fatta di dodici case: senza l'ora e il luogo non si disegna.");
  }
  const cuspidi = [...chart.houses].sort((a, b) => a.number - b.number).map((h) => h.longitude);
  const condizioni = chart.dignities?.lilly?.conditions;

  const abitanti: { casa: number; longitude: number; voce: VoceFigura }[] = [];
  for (const id of CORPI_FIGURA) {
    const corpo = chart.bodies.find((b) => b.id === id);
    if (!corpo) continue;
    const ruolo = ruoli?.get(id);
    abitanti.push({
      casa: casaDi(corpo.longitude, cuspidi) ?? corpo.house ?? 1,
      longitude: corpo.longitude,
      voce: {
        id,
        tipo: 'corpo',
        glifo: BODY_GLYPH[id],
        gradi: gradiFigura(corpo.longitude),
        sign: signOfLongitude(corpo.longitude),
        // I Nodi vanno all'indietro quasi sempre, e nelle figure del libro il
        // ℞ non lo portano: lì dice qualcosa di un pianeta.
        retrograde: corpo.retrograde && id !== 'nodo-nord' && id !== 'nodo-sud',
        ...(ruolo ? { ruolo } : {}),
      },
    });
  }
  if (condizioni?.partOfFortune) {
    const { longitude } = condizioni.partOfFortune;
    abitanti.push({
      casa: casaDi(longitude, cuspidi) ?? 1,
      longitude,
      voce: {
        id: 'fortuna',
        tipo: 'fortuna',
        glifo: POINT_GLYPH.fortuna,
        gradi: gradiFigura(longitude),
        sign: signOfLongitude(longitude),
        retrograde: false,
      },
    });
  }
  // p. 736: il segno che sta tutto fra due cuspidi si scrive nello spazio.
  for (const sign of ZODIAC_ORDER) {
    const inizio = ZODIAC_ORDER.indexOf(sign) * 30;
    const casa = casaDi(inizio, cuspidi);
    if (casa === undefined) continue;
    const cuspide = cuspidi[casa - 1] as number;
    const seguente = cuspidi[casa % 12] as number;
    // Un segno che comincia sulla cuspide non è intercettato: è il suo.
    if (giro(inizio - cuspide) > 0 && giro(inizio - cuspide) + 30 <= giro(seguente - cuspide)) {
      abitanti.push({
        casa,
        longitude: inizio,
        voce: { id: sign, tipo: 'intercettato', glifo: '', gradi: '', sign, retrograde: false },
      });
    }
  }

  const case_ = SPAZI.map((spazio, i): CasaFigura => {
    const longitude = cuspidi[i] as number;
    return {
      number: i + 1,
      polygon: spazio.polygon,
      cuspide: {
        da: spazio.da,
        a: spazio.a,
        sign: signOfLongitude(longitude),
        gradi: gradiFigura(longitude),
      },
      voci: abitanti
        .filter((x) => x.casa === i + 1)
        .sort((x, y) => giro(x.longitude - longitude) - giro(y.longitude - longitude))
        .map((x) => x.voce),
      quesito: quesito === i + 1,
    };
  });

  return {
    case: case_,
    cartiglio: righeCartiglio(chart, condizioni?.hour, latitudine, luna),
    ...(luna ? { luna } : {}),
  };
}

/** Le righe del quadrato interno, nell'ordine in cui Lilly le scrive. */
function righeCartiglio(
  { input }: CartaFigura,
  ora: { dayRuler: BodyId; ruler: BodyId } | undefined,
  latitudine: number | undefined,
  luna: CartiglioLuna | undefined,
): string[] {
  const [anno, mese, giorno] = input.date.split('-').map(Number) as [number, number, number];
  const righe = [`${giorno} ${MESI[mese - 1] ?? ''} ${anno}`];
  if (input.time) righe.push(input.time);
  if (latitudine !== undefined) {
    const primi = Math.floor(Math.abs(latitudine) * 60 + 1e-6);
    righe.push(
      `Lat. ${Math.floor(primi / 60)}°${String(primi % 60).padStart(2, '0')}′ ${latitudine < 0 ? 'S' : 'N'}`,
    );
  }
  if (ora) righe.push(`Dns. diei ${BODY_GLYPH[ora.dayRuler]}`, `Hor. astr. ${BODY_GLYPH[ora.ruler]}`);
  if (luna) {
    const scritto = (x: AspettoCartiglio): string => `${ASPECT_GLYPH[x.aspect]} ${BODY_GLYPH[x.with]}`;
    righe.push(`${BODY_GLYPH.luna} a ${luna.da === 'vac' ? 'vac.' : scritto(luna.da)}`);
    if (luna.vacuaPrima) righe.push('ad vac.');
    luna.a.forEach((x, i) => righe.push(`${i === 0 ? 'ad' : 'et'} ${scritto(x)}`));
  }
  return righe;
}

/** La casa in cui cade una longitudine: dalla sua cuspide, compresa, alla seguente. */
function casaDi(longitude: number, cuspidi: readonly number[]): number | undefined {
  const indice = cuspidi.findIndex(
    (cuspide, i) => giro(longitude - cuspide) < giro((cuspidi[(i + 1) % 12] as number) - cuspide),
  );
  return indice === -1 ? undefined : indice + 1;
}

function giro(gradi: number): number {
  return ((gradi % 360) + 360) % 360;
}

/** I dodici spazi: il triangolo e la linea della sua cuspide. */
const SPAZI: readonly { polygon: readonly Punto[]; da: Punto; a: Punto }[] = (() => {
  const s = FIGURA_SIZE;
  const [q, m, t] = [s / 4, s / 2, (s * 3) / 4];
  const p = (x: number, y: number): Punto => ({ x, y });
  // Le dodici linee in ordine di casa: dal vertice interno al bordo.
  const linee: readonly (readonly [Punto, Punto])[] = [
    [p(q, q), p(0, m)],
    [p(q, t), p(0, m)],
    [p(q, t), p(0, s)],
    [p(q, t), p(m, s)],
    [p(t, t), p(m, s)],
    [p(t, t), p(s, s)],
    [p(t, t), p(s, m)],
    [p(t, q), p(s, m)],
    [p(t, q), p(s, 0)],
    [p(t, q), p(m, 0)],
    [p(q, q), p(m, 0)],
    [p(q, q), p(0, 0)],
  ];
  return linee.map(([da, a], i) => {
    const [da2, a2] = linee[(i + 1) % 12] as readonly [Punto, Punto];
    // Due linee consecutive hanno in comune un capo: i vertici distinti sono tre.
    const polygon = [a, da, da2, a2].filter(
      (v, j, tutti) => tutti.findIndex((w) => w.x === v.x && w.y === v.y) === j,
    );
    return { polygon, da, a };
  });
})();

/** Quanto spazio le scritte delle cuspidi tolgono alla casa, per ogni loro linea. */
const FASCIA_CUSPIDE = 17;
/** L'aria dagli altri due bordi. */
const FASCIA_BORDO = 8;

/** Dove e come si scrivono le voci di una casa. */
export interface PostaFigura {
  centro: Punto;
  colonne: number;
}

/** La zona di una casa che resta libera dalle scritte delle cuspidi. */
export function zonaLibera(casa: CasaFigura, seguente: CasaFigura): Punto[] {
  const cuspidi = [casa.cuspide, seguente.cuspide];
  const baricentro = media(casa.polygon);
  let zona = [...casa.polygon];
  casa.polygon.forEach((a, i) => {
    const b = casa.polygon[(i + 1) % casa.polygon.length] as Punto;
    const diCuspide = cuspidi.some((c) => (uguali(c.da, a) && uguali(c.a, b)) || (uguali(c.da, b) && uguali(c.a, a)));
    const fascia = diCuspide ? FASCIA_CUSPIDE : FASCIA_BORDO;
    const lungo = Math.hypot(b.x - a.x, b.y - a.y);
    let fuori = { x: (b.y - a.y) / lungo, y: -(b.x - a.x) / lungo };
    if ((baricentro.x - a.x) * fuori.x + (baricentro.y - a.y) * fuori.y > 0) fuori = { x: -fuori.x, y: -fuori.y };
    zona = ritaglia(zona, { x: a.x - fuori.x * fascia, y: a.y - fuori.y * fascia }, fuori);
  });
  return zona;
}

/**
 * La posta migliore per un blocco di righe: dove, e su quante colonne, il
 * carattere può essere più grande.
 *
 * Il centro inscritto di `quadro.ts` non basta: un blocco di sei righe è alto
 * e stretto, e in questi triangoli schiacciati il suo posto è verso la base.
 * Si cerca su una griglia, che per dodici spazi costa poco.
 */
export function postaMigliore(
  zona: readonly Punto[],
  larghezze: readonly number[],
  misure: { altezza: number; passo: number; gronda: number },
): PostaFigura & { corpo: number } {
  let migliore = { centro: media(zona), colonne: 1, corpo: 0 };
  const massima = Math.max(0, ...larghezze);
  const xs = zona.map((v) => v.x);
  const ys = zona.map((v) => v.y);
  const PASSI = 16;
  for (let colonne = 1; colonne <= Math.min(3, larghezze.length); colonne += 1) {
    const righe = Math.ceil(larghezze.length / colonne);
    const larga = colonne * massima + (colonne - 1) * misure.gronda;
    const alta = (righe - 1) * misure.passo + misure.altezza;
    for (let i = 1; i < PASSI; i += 1) {
      for (let j = 1; j < PASSI; j += 1) {
        const centro = {
          x: Math.min(...xs) + ((Math.max(...xs) - Math.min(...xs)) * i) / PASSI,
          y: Math.min(...ys) + ((Math.max(...ys) - Math.min(...ys)) * j) / PASSI,
        };
        const corpo = corpoDelRettangolo(zona, centro, larga, alta);
        if (corpo > migliore.corpo) migliore = { centro, colonne, corpo };
      }
    }
  }
  return migliore;
}

/**
 * Quante volte un rettangolo `larga` per `alta`, centrato su `centro`, si può
 * ingrandire prima di toccare un lato. In un poligono convesso ogni lato dà un
 * limite lineare, e non serve la bisezione di `corpoCheEntra`, che qui
 * girerebbe qualche migliaio di volte.
 */
function corpoDelRettangolo(zona: readonly Punto[], centro: Punto, larga: number, alta: number): number {
  if (distanzaDalBordo(zona, centro) <= 0) return 0;
  return zona.reduce((meno, a, i) => {
    const b = zona[(i + 1) % zona.length] as Punto;
    const lungo = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = (b.y - a.y) / lungo;
    const ny = -(b.x - a.x) / lungo;
    const distanza = Math.abs((centro.x - a.x) * nx + (centro.y - a.y) * ny);
    return Math.min(meno, distanza / ((Math.abs(nx) * larga + Math.abs(ny) * alta) / 2));
  }, Infinity);
}

function media(punti: readonly Punto[]): Punto {
  const n = punti.length || 1;
  return {
    x: punti.reduce((s, v) => s + v.x, 0) / n,
    y: punti.reduce((s, v) => s + v.y, 0) / n,
  };
}

function uguali(a: Punto, b: Punto): boolean {
  return a.x === b.x && a.y === b.y;
}
