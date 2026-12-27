/**
 * Il cielo che compare dietro la pagina quando si preme il pulsante della
 * stella, nella testata: la fascia dell'eclittica come si vede guardando a sud,
 * con l'est a sinistra, che scorre da est a ovest come in una notte.
 *
 * **Quel che ha un nome sta al suo posto.** Stelle, figure, nebulose e Via
 * Lattea hanno le coordinate vere (`stelle.ts`, dal catalogo della Swiss
 * Ephemeris), e il Sole, la Luna e i pianeti vengono dal motore. È inventato
 * solo ciò che un nome non ce l'ha: la polvere delle stelle minute, le nubi
 * dentro la Via Lattea, lo scintillio e la fretta con cui tutto gira.
 *
 * Le figure sono le dodici **costellazioni**, non i dodici segni: larghezze
 * diverse, e per la precessione quasi un segno più in là. Un pianeta che il
 * tema dà in Capricorno qui può stare nel Sagittario, ed è giusto.
 *
 * Quel che sta qui è puro — numeri e geometria — perché è la parte che si può
 * sbagliare e quindi si può provare. Il `<canvas>` che la dipinge, il tempo che
 * scorre e la scheda che passa in secondo piano stanno in
 * `CieloStellato.svelte`.
 */

/** Un punto sullo schermo, in pixel. */
export interface Punto {
  x: number;
  y: number;
}

const RAD = Math.PI / 180;

/** Da dove si guarda: le misure dello schermo e la longitudine che sta in mezzo. */
export interface Vista {
  larghezza: number;
  altezza: number;
  /** Longitudine eclittica J2000 al centro, in gradi. */
  centro: number;
  /** Pixel per grado. */
  scala: number;
}

/**
 * Quanti pixel vale un grado: in altezza ci sta una fascia di un'ottantina di
 * gradi, che porta dentro Orione e il Grande Carro, e in larghezza mai più di
 * 190, perché oltre il mezzo giro una stella comparirebbe da tutti e due i lati.
 */
export function scalaDi(larghezza: number, altezza: number): number {
  return Math.max(altezza / 82, larghezza / 190);
}

/**
 * La latitudine stirata secondo Mercatore, in gradi: così lontano
 * dall'eclittica le figure crescono ma non si deformano.
 */
export function mercatore(latitudine: number): number {
  return Math.asinh(Math.tan(latitudine * RAD)) / RAD;
}

/**
 * Di quanto l'eclittica si abbassa verso i bordi: è un arco, come a sud. Su uno
 * schermo stretto si misura sulla larghezza, se no diventa una gobba ripida.
 */
export function arco(x: number, { larghezza, altezza }: Vista): number {
  const dalCentro = (2 * x) / larghezza - 1;
  return Math.min(altezza, larghezza * 0.55) * (0.09 * dalCentro * dalCentro - 0.03);
}

/** La distanza in longitudine dal centro della vista, fra -180 e 180. */
export function scarto(longitudine: number, centro: number): number {
  return avvolgi(longitudine - centro, -180, 360);
}

/** Dove cade un punto, dati lo scarto dal centro e la latitudine già stirata. */
export function proietta(vista: Vista, gradi: number, stirata: number): Punto {
  const x = vista.larghezza / 2 - gradi * vista.scala;
  return { x, y: vista.altezza / 2 + arco(x, vista) - stirata * vista.scala };
}

/** Quanti gradi passano in un secondo: un giro intero in dieci minuti. */
export const DERIVA = 0.6;

const J2000 = Date.UTC(2000, 0, 1, 12);
const GIORNO = 86_400_000;

/**
 * La longitudine che sta a sud a mezzanotte, cioè quella opposta al Sole: è da
 * lì che il cielo comincia, e chi lo tiene fermo vede quello della stagione.
 * Il Sole è quello medio con l'equazione del centro: qui un grado basta.
 */
export function mezzanotte(istante: Date): number {
  const giorni = (istante.getTime() - J2000) / GIORNO;
  const anomalia = (357.53 + 0.9856003 * giorni) * RAD;
  return avvolgi(280.46 + 0.9856474 * giorni + 1.915 * Math.sin(anomalia) + 180, 0, 360);
}

/** Riporta all'equinozio J2000 delle stelle una longitudine della data. */
export function aJ2000(longitudine: number, istante: Date): number {
  const anni = (istante.getTime() - J2000) / GIORNO / 365.25;
  return avvolgi(longitudine - (anni * 50.29) / 3600, 0, 360);
}

type Versore = readonly [number, number, number];

function versore(lon: number, lat: number): Versore {
  const raggio = Math.cos(lat * RAD);
  return [raggio * Math.cos(lon * RAD), raggio * Math.sin(lon * RAD), Math.sin(lat * RAD)];
}

const scalare = (a: Versore, b: Versore): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Il polo nord e il centro della Galassia, in coordinate eclittiche J2000. */
const POLO = versore(180.02, 29.81);
const NUCLEO = versore(266.84, -5.54);
const LATO: Versore = [
  POLO[1] * NUCLEO[2] - POLO[2] * NUCLEO[1],
  POLO[2] * NUCLEO[0] - POLO[0] * NUCLEO[2],
  POLO[0] * NUCLEO[1] - POLO[1] * NUCLEO[0],
];

/** Longitudine (da -180 a 180) e latitudine galattiche, in gradi. */
export function galattiche(lon: number, lat: number): { l: number; b: number } {
  const v = versore(lon, lat);
  return {
    l: Math.atan2(scalare(v, LATO), scalare(v, NUCLEO)) / RAD,
    b: Math.asin(Math.min(1, Math.max(-1, scalare(v, POLO)))) / RAD,
  };
}

/**
 * Quanto è chiara la Via Lattea in un punto, da 0 a 1.
 *
 * Il piano e il rigonfiamento verso il Sagittario sono veri, e la fenditura
 * scura che la divide da lì al Cigno sta dove sta; le nubi le dà `nubi`, un
 * rumore qualunque fra 0 e 1.
 */
export function viaLattea(lon: number, lat: number, nubi: (l: number, b: number) => number): number {
  const { l, b } = galattiche(lon, lat);
  const verso = Math.exp(-((l / 65) ** 2));
  const spessore = 6.5 + 5 * verso;
  const fascia = Math.exp(-((b / spessore) ** 2)) * (0.42 + 0.58 * verso);
  const fenditura = 0.6 * Math.exp(-(((b - 1.5) / 2.6) ** 2)) * Math.exp(-(((l - 25) / 38) ** 2));
  const nube = 0.1 + 1.6 * nubi(l, b) ** 1.4;
  return Math.min(1, Math.max(0, fascia * (1 - fenditura) * nube));
}

/** Un rumore morbido fra 0 e 1, che si richiude dopo un giro di longitudine. */
export function rumore(caso: () => number): (l: number, b: number) => number {
  const strato = (passo: number): ((l: number, b: number) => number) => {
    const colonne = 360 / passo;
    const righe = Math.ceil(180 / passo) + 2;
    const griglia = Array.from({ length: colonne * righe }, caso);
    const nodo = (i: number, j: number): number => griglia[(i % colonne) + j * colonne] ?? 0;
    const liscia = (t: number): number => t * t * (3 - 2 * t);
    return (l, b) => {
      const x = avvolgi(l, 0, 360) / passo;
      const y = (b + 90) / passo;
      const [i, j] = [Math.floor(x), Math.floor(y)];
      const [u, v] = [liscia(x - i), liscia(y - j)];
      const sopra = nodo(i, j) * (1 - u) + nodo(i + 1, j) * u;
      const sotto = nodo(i, j + 1) * (1 - u) + nodo(i + 1, j + 1) * u;
      return sopra * (1 - v) + sotto * v;
    };
  };
  const [largo, medio, fine] = [strato(12), strato(5), strato(2)];
  return (l, b) => 0.45 * largo(l, b) + 0.35 * medio(l, b) + 0.2 * fine(l, b);
}

/** Il raggio in pixel di una stella di questa magnitudine, e la sua luce. */
export function aspettoDi(magnitudine: number): { raggio: number; luce: number } {
  const forza = Math.min(1, Math.max(0, (5.4 - magnitudine) / 5.4));
  return { raggio: 0.7 + 2.5 * forza ** 1.6, luce: 0.5 + 0.48 * forza };
}

/**
 * Una stella della polvere, posizione in frazioni dello schermo: sta sotto la
 * magnitudine del catalogo, e la sua posizione non è di nessuna stella vera.
 */
export interface Stella {
  x: number;
  y: number;
  /** Raggio in pixel a densità 1. */
  raggio: number;
  /** Quanto brilla da ferma, da 0 a 1. */
  luce: number;
  /** Da che punto del suo scintillio comincia: senza, il cielo pulserebbe tutto insieme. */
  fase: number;
  /** Quanto è veloce a scintillare. Le stelle non respirano allo stesso ritmo. */
  ritmo: number;
}

/**
 * Sorteggio riproducibile.
 *
 * `Math.random` andrebbe bene per un fondale, ma non per un test: qui il seme
 * si può fissare, e la disposizione si verifica invece di sperarla. È mulberry32, trenta righe
 * di aritmetica a 32 bit — non serve altro per spargere dei puntini.
 */
export function sorteggio(seme: number): () => number {
  let stato = seme >>> 0;
  return () => {
    stato = (stato + 0x6d2b79f5) >>> 0;
    let t = stato;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fra(caso: () => number, minimo: number, massimo: number): number {
  return minimo + caso() * (massimo - minimo);
}

/**
 * Quante stelle per un cielo di quest'area, in pixel quadri.
 *
 * Una densità e non un numero: lo stesso conteggio che riempie un telefono
 * lascia vuoto uno schermo largo, e quello che riempie lo schermo largo fa del
 * telefono una zuppa di puntini. Il minimo e il massimo servono ai due estremi,
 * dove la proporzione da sola darebbe un pugno di stelle o qualche migliaio.
 */
export function quanteStelle(larghezza: number, altezza: number): number {
  const dalla = Math.round((larghezza * altezza) / 5200);
  return Math.min(460, Math.max(90, dalla));
}

export function seminaStelle(quante: number, caso: () => number): Stella[] {
  const stelle: Stella[] = [];
  for (let i = 0; i < quante; i += 1) {
    stelle.push({
      x: caso(),
      y: caso(),
      // Poche grosse e molte minute: elevando al cubo un numero fra 0 e 1 la
      // maggioranza finisce vicino al minimo, ed è quello che fa un cielo —
      // qualche stella che si vede e una polvere che si intuisce.
      raggio: 0.35 + caso() ** 3 * 0.5,
      luce: fra(caso, 0.12, 0.5),
      fase: caso() * Math.PI * 2,
      ritmo: fra(caso, 0.35, 1.1),
    });
  }
  return stelle;
}

/** Riporta dentro `[minimo, minimo + ampiezza)` quel che ne è uscito da un lato. */
export function avvolgi(valore: number, minimo: number, ampiezza: number): number {
  return (((valore - minimo) % ampiezza) + ampiezza) % ampiezza + minimo;
}

/** Quanto una stella scintilla intorno alla propria luce. */
export const SCINTILLIO = 0.3;

/** La luce di una stella in questo istante, fra 0 e 1. */
export function luce(stella: Pick<Stella, 'luce' | 'fase' | 'ritmo'>, secondi: number): number {
  const onda = Math.sin(secondi * stella.ritmo + stella.fase);
  return Math.min(1, Math.max(0, stella.luce + onda * SCINTILLIO * stella.luce));
}

/** Un colore come terna, perché lo scintillio ne cambia la trasparenza a ogni fotogramma. */
export type Colore = readonly [number, number, number];

export interface Tavolozza {
  /** Il fondo, in alto e in basso: fra i due ci va una sfumatura verticale. */
  cieloAlto: Colore;
  cieloBasso: Colore;
  /** La polvere di stelle. */
  stella: Colore;
  /** Le stelle che fanno parte di una figura: si devono distinguere dal fondo. */
  figura: Colore;
  /** Le linee fra loro. */
  linea: Colore;
  /**
   * Quanto sono marcate quelle linee.
   *
   * Sta nella tavolozza e non fra le costanti perché una trama d'oro che sul
   * nero è già una linea, sulla carta è ancora un'ombra: alla stessa
   * trasparenza le due figure non si somigliano affatto.
   */
  trama: number;
  /** La Via Lattea e gli aloni delle nebulose. */
  nebbia: Colore;
  /** L'opacità della Via Lattea dov'è più chiara. */
  via: number;
  /**
   * Quanto tutto l'insieme è forte, da 0 a 1.
   *
   * Serve al fondo chiaro, dove il cielo è fatto di segni scuri su carta e non
   * di luci sul nero: la stessa opacità che sul nero è una stella, sulla crema
   * è una macchia.
   */
  intensita: number;
}

/**
 * Due cieli, uno per aspetto.
 *
 * **Scuro**: la notte. Il fondo parte da un nero appena più profondo di
 * `--sfondo` e ci ritorna in basso, così il cielo non è un riquadro incollato
 * sopra la pagina ma la pagina stessa che si apre; le stelle hanno il colore
 * del testo, le costellazioni quello dell'oro del marchio.
 *
 * **Chiaro**: una carta celeste stampata. Sulla crema una notte vera sarebbe un
 * buco nero in mezzo al foglio, quindi il cielo si rovescia — inchiostro d'oro
 * in ombra su carta, come una tavola in un libro di astronomia. Gli stessi due
 * valori di `--oro` in `app.css`, che è il colore che questo sito usa da sempre
 * per il cielo.
 */
export const TAVOLOZZE: Record<'light' | 'dark', Tavolozza> = {
  dark: {
    cieloAlto: [7, 9, 22],
    cieloBasso: [26, 25, 23],
    stella: [235, 231, 222],
    figura: [250, 178, 25],
    linea: [250, 178, 25],
    trama: 0.34,
    nebbia: [172, 186, 224],
    via: 0.42,
    intensita: 1,
  },
  light: {
    cieloAlto: [216, 204, 180],
    cieloBasso: [250, 248, 244],
    stella: [111, 106, 96],
    figura: [154, 102, 8],
    linea: [154, 102, 8],
    trama: 0.5,
    nebbia: [134, 116, 84],
    via: 0.34,
    intensita: 0.9,
  },
};

/**
 * I corpi del motore che si disegnano: il raggio in pixel e il colore nei due
 * aspetti. Le grandezze ordinano, non misurano. Sullo scuro nessuno è più
 * chiaro di `stella`, sul chiaro nessuno più scuro: è ciò che tiene leggibile
 * il testo che ci passa sopra (`contrasto.test.ts`).
 */
export const ASTRI: Readonly<Record<string, { raggio: number; dark: Colore; light: Colore }>> = {
  sole: { raggio: 11, dark: [250, 178, 25], light: [176, 116, 10] },
  luna: { raggio: 8, dark: [228, 225, 216], light: [111, 106, 96] },
  mercurio: { raggio: 2.6, dark: [190, 184, 172], light: [120, 112, 98] },
  venere: { raggio: 4, dark: [240, 224, 178], light: [150, 116, 44] },
  marte: { raggio: 3.2, dark: [226, 112, 74], light: [184, 90, 58] },
  giove: { raggio: 4.6, dark: [226, 196, 150], light: [146, 104, 58] },
  saturno: { raggio: 3.8, dark: [218, 194, 128], light: [140, 112, 48] },
  urano: { raggio: 2.6, dark: [150, 208, 210], light: [70, 124, 130] },
  nettuno: { raggio: 2.4, dark: [122, 158, 226], light: [76, 104, 164] },
  plutone: { raggio: 1.8, dark: [178, 156, 144], light: [124, 104, 96] },
};

/** Un colore e la sua trasparenza, pronti per il `canvas`. */
export function tinta(colore: Colore, alfa: number): string {
  const a = Math.min(1, Math.max(0, alfa));
  return `rgba(${colore[0]}, ${colore[1]}, ${colore[2]}, ${a.toFixed(3)})`;
}
