/**
 * La geometria della ruota.
 *
 * Sta fuori dal componente per tre ragioni. È la parte che si sbaglia in
 * silenzio — un glifo qualche grado fuori posto non fa fallire nulla, si vede
 * soltanto — e quindi va messa alla prova; è la stessa per la ruota semplice
 * del tema e per la bi-ruota dei transiti, che cambiano solo nei raggi degli
 * anelli; ed è la sola cosa che il disegno della pagina e quello di `svg.ts`
 * abbiano in comune. Quei due non si possono accorpare, perché uno è
 * interattivo e l'altro è un file: condividere qui vuol dire che a divergere
 * possano essere i colori e i pesi, mai le posizioni.
 *
 * Del motore di calcolo non si importa **niente**, nemmeno i tipi: vedi
 * `types.ts`, che dice perché e come le due dichiarazioni restano allineate.
 */

import type {
  Angles,
  Aspect,
  AspectId,
  BodyId,
  CelestialBody,
  ChartPoint,
  House,
  NatalPointId,
  TransitChart,
  ZodiacSign,
} from './types.js';
import { BODY_GLYPH, BODY_LABEL, POINT_GLYPH, signOfLongitude } from './glyphs.js';

/**
 * Quel che alla ruota serve di una carta.
 *
 * Un tipo strutturale invece di `NatalChart`, perché la stessa ruota disegna
 * il cielo di un istante — che non ha nascita, e quindi nemmeno Parte di
 * Fortuna. Elencare qui i campi usati dice anche quanto poco ne serva.
 */
export interface WheelChart {
  bodies: readonly CelestialBody[];
  houses: readonly House[];
  angles?: Angles;
  partOfFortune?: ChartPoint;
  aspects: readonly Aspect[];
  /** Le condizioni di Lilly, da cui vengono gli antiscia. Ci sono solo con la sua scuola. */
  dignities?: { lilly?: { conditions: { bodies: readonly AntisciaDiUnCorpo[] } } };
}

/** Come la ruota di un tema si annuncia a chi non la vede. Senza l'ora non ci sono case da nominare. */
export function etichettaRuota(chart: WheelChart): string {
  return `Ruota del tema natale con posizioni planetarie${chart.houses.length === 12 ? ', case' : ''} e aspetti`;
}

/**
 * Quel che la ruota chiede di un tema orario. `HoraryLilly` lo soddisfa.
 *
 * La Parte di Fortuna della ruota oraria è quella di Lilly (p. 145), che nella
 * risposta sta fra le condizioni e non nella carta.
 */
export interface OrariaRuota {
  chart: WheelChart & {
    dignities?: {
      lilly?: {
        conditions: {
          bodies: readonly AntisciaDiUnCorpo[];
          partOfFortune?: { longitude: number; sign: ZodiacSign; house?: number };
        };
      };
    };
  };
}

/** Come la ruota di un tema orario si annuncia a chi non la vede, al posto di quella natale. */
export const ETICHETTA_RUOTA_ORARIA = 'Ruota del tema orario con le posizioni planetarie e i loro aspetti';

/**
 * La carta che la ruota di un tema orario disegna: quella della figura, con
 * la Parte di Fortuna di Lilly al posto di quella della carta.
 *
 * Una funzione sola per la pagina, la rotta, la riga di comando e il server
 * MCP: la ruota della pagina e quella che un agente scarica devono essere la
 * stessa.
 */
export function ruotaOraria(horary: OrariaRuota): WheelChart {
  const { chart } = horary;
  const fortuna = chart.dignities?.lilly?.conditions.partOfFortune;
  if (!fortuna) return chart;
  const { longitude, sign, house } = fortuna;
  return {
    ...chart,
    partOfFortune: { longitude, sign, signDegree: longitude % 30, ...(house !== undefined ? { house } : {}) },
  };
}

/** Quel che agli antiscia serve delle condizioni di un pianeta. */
export interface AntisciaDiUnCorpo {
  id: BodyId;
  antiscion: number;
  contrantiscion: number;
}

export const SIZE = 800;
export const CENTER = SIZE / 2;
/** Margine attorno al riquadro: le etichette degli assi sporgono dal cerchio. */
export const PADDING = 26;

/** I raggi degli anelli concentrici, dall'esterno verso l'interno. */
export interface WheelRadii {
  zodiacOuter: number;
  zodiacInner: number;
  /** Anello dei corpi in transito. Assente nella ruota semplice. */
  outerBodies?: number;
  /** Dove cominciano le cuspidi: sotto l'anello esterno, se c'è. */
  houseSpanOuter: number;
  houses: number;
  /**
   * Raggio dei numeri delle case.
   *
   * Sta **fuori** dalla fascia dei corpi: alla loro stessa altezza un pianeta
   * a metà casa finiva sopra il numero, e a metà casa i pianeti ci vanno
   * spesso. Qui il numero è invece alla massima distanza dalle due cuspidi
   * che lo delimitano, perché lo si disegna a metà del settore.
   */
  houseNumbers: number;
  bodies: number;
  aspects: number;
  /** Distanza angolare minima fra due glifi dell'anello dei corpi. */
  separation: number;
  /** La stessa, per l'anello esterno: più largo, quindi tollera meno gradi. */
  outerSeparation: number;
}

const SINGLE: WheelRadii = {
  zodiacOuter: 390,
  zodiacInner: 335,
  houseSpanOuter: 335,
  houses: 300,
  houseNumbers: 316,
  bodies: 268,
  aspects: 232,
  separation: 7,
  outerSeparation: 7,
};

/**
 * Con due insiemi di corpi gli anelli interni si stringono per far posto ai
 * transiti, che stanno fuori: è la convenzione della bi-ruota, e mette i
 * transitanti dalla parte del cielo che si muove.
 *
 * I glifi dell'anello interno vogliono più gradi di separazione proprio
 * perché il raggio è minore: a parità di angolo l'arco è più corto.
 */
const DOUBLE: WheelRadii = {
  zodiacOuter: 390,
  zodiacInner: 335,
  outerBodies: 306,
  houseSpanOuter: 282,
  houses: 258,
  houseNumbers: 270,
  bodies: 228,
  aspects: 196,
  separation: 8,
  outerSeparation: 6,
};

export function radiiFor(withOuterRing: boolean): WheelRadii {
  return withOuterRing ? DOUBLE : SINGLE;
}

/**
 * Converte una longitudine eclittica in coordinate sullo schermo.
 *
 * L'origine è a sinistra — dove si pone `rotation`, cioè l'Ascendente — e le
 * longitudini crescenti scendono verso il basso, verso il Fondo Cielo, come
 * in una carta tracciata a mano.
 */
export function polar(
  longitude: number,
  radius: number,
  rotation: number,
): { x: number; y: number } {
  const angle = ((180 + (longitude - rotation)) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(angle),
    y: CENTER - radius * Math.sin(angle),
  };
}

/**
 * Percorso di un arco lungo il cerchio degli aspetti.
 *
 * Serve alle congiunzioni. Disegnate come corda, fra due longitudini che
 * quasi coincidono, si riducono a un punto invisibile — e nei transiti la
 * congiunzione è l'aspetto che conta di più. L'arco invece si vede, e la sua
 * ampiezza **è** l'orbita: dice qualcosa invece di essere un espediente.
 *
 * `minSpan` gli dà una lunghezza minima, perché un'orbita di pochi primi
 * resterebbe comunque invisibile.
 */
export function arcPath(
  from: number,
  to: number,
  radius: number,
  rotation: number,
  minSpan = 0,
): string {
  const forward = (to - from + 360) % 360;
  // Sempre per la via breve: fra due punti in aspetto l'arco lungo passerebbe
  // dall'altra parte della ruota.
  const [start, span] = forward <= 180 ? [from, forward] : [to, 360 - forward];

  const widened = Math.max(span, minSpan);
  const begin = start - (widened - span) / 2;
  const end = begin + widened;

  const a = polar(begin, radius, rotation);
  const b = polar(end, radius, rotation);
  // Longitudini crescenti girano in senso antiorario sullo schermo: per l'arco
  // SVG è il verso negativo, quindi sweep 0.
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 0 0 ${b.x} ${b.y}`;
}

/** Un corpo o un punto da disegnare sulla ruota. */
export interface WheelPoint {
  id: string;
  glyph: string;
  /** Longitudine vera: trattini e linee degli aspetti restano ancorati a questa. */
  longitude: number;
  retrograde: boolean;
  /**
   * Una lettera piccola accanto al glifo, dove starebbe il ℞: N e F per il punto
   * medio più vicino e per il più lontano del composito, come li scrive Hand
   * (p. 54). Non la porta nessun altro disegno.
   */
  apice?: string;
  /** Descrizione a parole, per chi non vede il disegno. */
  label: string;
}

export interface PlacedPoint {
  point: WheelPoint;
  /** Longitudine di disegno del glifo, distanziata dai vicini. */
  display: number;
}

/**
 * Distanzia i glifi troppo vicini fra loro.
 *
 * A spostarsi è il solo glifo: la longitudine vera resta quella del punto,
 * così che uno stellium diventi leggibile senza mentire sulle posizioni.
 *
 * Il cerchio viene prima **tagliato nel vuoto più ampio** e steso in una
 * sequenza crescente. Su un cerchio due glifi spinti in direzioni opposte
 * possono scavalcarsi — il vicino di destra finisce a sinistra — e da lì in
 * poi ogni passata allontana la coppia sbagliata; in linea l'ordine non si
 * può perdere, perché spingere due vicini li porta al più a toccarsi.
 */
export function spread(points: readonly WheelPoint[], minSeparation: number): PlacedPoint[] {
  const sorted = [...points].sort((a, b) => a.longitude - b.longitude);
  if (sorted.length < 2) {
    return sorted.map((point) => ({ point, display: point.longitude }));
  }

  const ordered = fromWidestGap(sorted);
  const origin = ordered[0]!.longitude;
  // Coordinate stese: crescenti e non più modulari, a partire dal taglio.
  const display = ordered.map((point) => origin + ((point.longitude - origin + 360) % 360));

  for (let pass = 0; pass < 60; pass += 1) {
    let moved = false;
    for (let i = 1; i < display.length; i += 1) {
      const gap = display[i]! - display[i - 1]!;
      if (gap < minSeparation) {
        const push = (minSeparation - gap) / 2;
        display[i - 1] = display[i - 1]! - push;
        display[i] = display[i]! + push;
        moved = true;
      }
    }
    if (!moved) break;
  }

  return ordered
    .map((point, i) => ({ point, display: normalize360(display[i]!) }))
    .sort((a, b) => a.point.longitude - b.point.longitude);
}

/**
 * Rimette in fila i punti a partire da quello che segue il vuoto più ampio.
 *
 * È lì che il cerchio si può tagliare senza spezzare un gruppo: il taglio
 * cade dove i glifi non si contendono lo spazio.
 */
function fromWidestGap(sorted: readonly WheelPoint[]): WheelPoint[] {
  let seam = 0;
  let widest = -1;

  for (let i = 0; i < sorted.length; i += 1) {
    const next = sorted[(i + 1) % sorted.length]!;
    const gap = (next.longitude - sorted[i]!.longitude + 360) % 360;
    if (gap > widest) {
      widest = gap;
      seam = (i + 1) % sorted.length;
    }
  }

  return [...sorted.slice(seam), ...sorted.slice(0, seam)];
}

function normalize360(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Dove sta la sinistra della ruota, se le case si disegnano, e le sigle degli
 * assi. La condividono il file e la pagina (`ChartWheel`), che non devono
 * divergere.
 */
export function orientaRuota(
  chart: WheelChart,
  orientamento: 'ascendente' | 'cuspide',
): { rotation: number; hasHouses: boolean; assi: readonly (readonly [string, number])[] } {
  const dodici = chart.houses.length === 12;
  if (orientamento === 'cuspide') {
    // Senza case la ruota ripiega su 0° Ariete, come un tema senza ora.
    if (!dodici) return { rotation: 0, hasHouses: false, assi: [] };
    return {
      rotation: chart.houses[0]!.longitude,
      hasHouses: true,
      assi: [
        ['MC', chart.houses[9]!.longitude],
        ['IC', chart.houses[3]!.longitude],
      ],
    };
  }
  // Senza ora di nascita non esiste un Ascendente: si ripiega su 0° Ariete, e
  // le case non vengono disegnate affatto.
  if (!dodici || chart.angles === undefined) {
    return { rotation: chart.angles?.ascendant ?? 0, hasHouses: false, assi: [] };
  }
  return {
    rotation: chart.angles.ascendant,
    hasHouses: true,
    assi: [
      ['ASC', chart.angles.ascendant],
      ['MC', chart.angles.midheaven],
      ['DSC', chart.angles.descendant],
      ['IC', chart.angles.imumCoeli],
    ],
  };
}

/**
 * I punti che sono sigle (AC, MC) e non glifi. Si scrivono più piccoli e, fra i
 * corpi, con un contorno del colore del fondo: il Medio Cielo lontano del
 * composito sta sempre sulla cuspide della quarta, e la sua linea passerebbe
 * fra le lettere.
 */
export const SIGLE_ANGOLO: ReadonlySet<string> = new Set([
  'ascendente',
  'medio-cielo',
  'ascendente-lontano',
  'medio-cielo-lontano',
]);

/** Quanto è spesso quel contorno, metà fuori dalla lettera. */
export const CONTORNO_SIGLA = 8;

/** I corpi della carta, con la Parte di Fortuna se è stata calcolata. */
export function natalWheelPoints(chart: WheelChart): WheelPoint[] {
  const points: WheelPoint[] = chart.bodies.map((body) => ({
    id: body.id,
    glyph: BODY_GLYPH[body.id],
    longitude: body.longitude,
    retrograde: body.retrograde,
    label: bodyLabel(body),
  }));

  if (chart.partOfFortune) {
    const { longitude, signDegree, sign, house } = chart.partOfFortune;
    points.push({
      id: 'fortuna',
      glyph: POINT_GLYPH.fortuna,
      longitude,
      retrograde: false,
      label: `Parte di Fortuna a ${gradiNelSegno(signDegree)} gradi ${sign}${house !== undefined ? `, casa ${house}` : ''}`,
    });
  }

  return points;
}

/** Un antiscion o un contrantiscion da segnare sul bordo interno dello zodiaco. */
export interface AntiscioSegnato {
  body: BodyId;
  kind: 'antiscion' | 'contrantiscion';
  glyph: string;
  /** La longitudine vera, dove sta il segno. */
  longitude: number;
  /** Dove sta il glifo, spostato da ciò che gli sta accanto. */
  display: number;
  label: string;
}

/** L'asse degli antiscia: 0° Cancro e 0° Capricorno (Lilly, p. 90). */
export const ASSE_ANTISCIA: readonly [number, number] = [90, 270];

/** Raggio del glifo piccolo: fra lo zodiaco e il cerchio delle case, coi numeri. */
export const RAGGIO_ANTISCIA = 316;

/* In gradi, a quel raggio e coi caratteri più grandi dello schermo stretto. */
const FRA_ANTISCIA = 3.6;
const DAL_NUMERO = 3.6;
const DALLA_CUSPIDE = 1.8;

/**
 * Gli antiscia e i contrantiscia della carta (Lilly, *Christian Astrology*,
 * pp. 90-92), se ne porta le condizioni. Il disegno è nostro: Lilly ne dà solo
 * tavole (p. 181), e non dice quali cadono su qualcosa.
 *
 * Il segno sta sul grado vero; a spostarsi è il glifo, di quanto basta per non
 * finire su un altro, su un numero di casa o su una cuspide.
 */
export function antisciaDi(chart: WheelChart): AntiscioSegnato[] {
  const corpi = chart.dignities?.lilly?.conditions.bodies ?? [];
  const ostacoli: { longitude: number; distanza: number }[] = [];
  if (chart.houses.length === 12 && chart.angles) {
    chart.houses.forEach((house, i) => {
      const span = normalize360(chart.houses[(i + 1) % 12]!.longitude - house.longitude);
      ostacoli.push({ longitude: house.longitude, distanza: DALLA_CUSPIDE });
      ostacoli.push({ longitude: house.longitude + span / 2, distanza: DAL_NUMERO });
    });
  }

  const segni = corpi.flatMap(({ id, antiscion, contrantiscion }) => [
    { body: id, kind: 'antiscion' as const, longitude: antiscion },
    { body: id, kind: 'contrantiscion' as const, longitude: contrantiscion },
  ]);
  return posa(segni, ostacoli).map(({ segno, display }) => ({
    ...segno,
    glyph: BODY_GLYPH[segno.body],
    display,
    label:
      `${segno.kind === 'antiscion' ? 'Antiscion' : 'Contrantiscion'} di ${BODY_LABEL[segno.body]} ` +
      `a ${gradiNelSegno(segno.longitude % 30)} gradi ${signOfLongitude(segno.longitude)}`,
  }));
}

/** Le caselle in cui si prova un glifo, per grado. */
const CASELLE = 4;

/**
 * Posa i glifi nelle caselle libere, **nell'ordine in cui stanno** e spostandoli
 * nel complesso il meno possibile: spinti uno alla volta, in un gruppo stretto
 * l'ultimo scavalcava gli altri, e la sua lineetta li attraversava.
 *
 * Il cerchio si taglia nel vuoto più ampio, come in `spread`.
 */
function posa<T extends { longitude: number }>(
  segni: readonly T[],
  ostacoli: readonly { longitude: number; distanza: number }[],
): { segno: T; display: number }[] {
  if (segni.length === 0) return [];
  const ordinati = [...segni].sort((a, b) => a.longitude - b.longitude);
  const vuoti = ordinati.map((s, i) => normalize360(s.longitude - ordinati.at(i - 1)!.longitude));
  const primo = vuoti.indexOf(Math.max(...vuoti));
  const origine = ordinati[primo]!.longitude - vuoti[primo]! / 2;
  const inFila = [...ordinati.slice(primo), ...ordinati.slice(0, primo)];

  const posti = Array.from({ length: 360 * CASELLE }, (_, k) => origine + k / CASELLE);
  const libero = posti.map((posto) =>
    ostacoli.every((o) => {
      const scarto = normalize360(posto - o.longitude);
      return Math.min(scarto, 360 - scarto) >= o.distanza;
    }),
  );
  const salto = Math.ceil(FRA_ANTISCIA * CASELLE);

  // `costo[k]`: il meglio coi segni fin qui, l'ultimo nella casella k o prima.
  let costo = posti.map(() => 0);
  const scelte: number[][] = [];
  inFila.forEach((segno, i) => {
    const vero = normalize360(segno.longitude - origine);
    const nuovo: number[] = [];
    const scelta: number[] = [];
    let migliore = Infinity;
    let dove = -1;
    for (let k = 0; k < posti.length; k += 1) {
      const prima = i === 0 ? 0 : k >= salto ? costo[k - salto]! : Infinity;
      const qui = libero[k] ? prima + (k / CASELLE - vero) ** 2 : Infinity;
      if (qui < migliore) {
        migliore = qui;
        dove = k;
      }
      nuovo.push(migliore);
      scelta.push(dove);
    }
    costo = nuovo;
    scelte.push(scelta);
  });

  // Senza posto per tutti restano dove sono: meglio accavallati che spariti.
  if (costo.at(-1) === Infinity) return inFila.map((segno) => ({ segno, display: segno.longitude }));

  const posati: { segno: T; display: number }[] = [];
  let limite = posti.length - 1;
  for (let i = inFila.length - 1; i >= 0; i -= 1) {
    const k = scelte[i]![limite]!;
    posati.push({ segno: inFila[i]!, display: normalize360(posti[k]!) });
    limite = k - salto;
  }
  return posati.reverse();
}

/** I corpi in transito, che vanno nell'anello esterno. */
export function transitWheelPoints(transits: TransitChart): WheelPoint[] {
  return transits.transiting.map((body) => ({
    id: body.id,
    glyph: BODY_GLYPH[body.id],
    longitude: body.longitude,
    retrograde: body.retrograde,
    label: `${bodyLabel(body)}, in transito`,
  }));
}

/**
 * L'anello esterno della bi-ruota: i punti di fuori e i loro aspetti ai punti
 * di dentro.
 *
 * Lo portano i transiti (`anelloDeiTransiti`) e il secondo tema della sinastria
 * (`biRuotaSinastria`): il disegno è lo stesso, e cambia solo chi sta fuori.
 * Quando c'è, le linee al centro sono questi aspetti e non quelli interni al
 * tema, che sovrapposti renderebbero illeggibili entrambe le trame.
 */
export interface AnelloEsterno {
  punti: readonly WheelPoint[];
  aspetti: readonly AspettoAnello[];
}

/** Un aspetto fra un punto dell'anello esterno e un punto del tema di dentro. */
export interface AspettoAnello {
  aspect: AspectId;
  orb: number;
  /** L'`id` di uno dei `punti` dell'anello. */
  esterno: string;
  interno: NatalPointId;
}

/** I transiti come anello esterno. */
export function anelloDeiTransiti(transits: TransitChart): AnelloEsterno {
  return {
    punti: transitWheelPoints(transits),
    aspetti: transits.aspects.map((a) => ({
      aspect: a.aspect,
      orb: a.orb,
      esterno: a.transiting,
      interno: a.natal,
    })),
  };
}

/**
 * La longitudine di un bersaglio natale, corpo o asse che sia.
 *
 * `undefined` quando il punto non c'è — un asse in un tema senza ora — così
 * che la linea dell'aspetto non venga tracciata verso il centro della ruota.
 */
export function natalPointLongitude(chart: WheelChart, id: NatalPointId): number | undefined {
  if (chart.angles) {
    if (id === 'ascendente') return chart.angles.ascendant;
    if (id === 'medio-cielo') return chart.angles.midheaven;
    if (id === 'discendente') return chart.angles.descendant;
    if (id === 'fondo-cielo') return chart.angles.imumCoeli;
  }
  if (id === 'fortuna') return chart.partOfFortune?.longitude;
  return chart.bodies.find((body) => body.id === id)?.longitude;
}

/**
 * Il grado da leggere ad alta voce, che non arriva mai a trenta.
 *
 * Si arrotonda, come è giusto per un numero intero letto a voce, ma non oltre
 * il ventinovesimo: «trenta gradi acquario» è un posto che non esiste, perché
 * lì comincia il segno dopo.
 */
export function gradiNelSegno(signDegree: number): number {
  return Math.min(Math.round(signDegree), 29);
}

/** Che cosa legge ad alta voce chi non vede il disegno. */
function bodyLabel(body: CelestialBody): string {
  const house = body.house !== undefined ? `, casa ${body.house}` : '';
  const retrograde = body.retrograde ? ', retrogrado' : '';
  return `${body.name} a ${gradiNelSegno(body.signDegree)} gradi ${body.sign}${house}${retrograde}`;
}
