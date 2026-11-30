/**
 * La figura quadrata di Lilly come stringa SVG. La geometria e il contenuto
 * stanno in `figura.ts`.
 *
 * Come il quadro vedico, la pagina inserisce questo stesso disegno: i nodi
 * portano `data-corpo` perché si possa accendere un corpo senza rifarlo.
 *
 * I significatori e la casa del quesito evidenziati sono **nostri, non di
 * Lilly**, che nelle figure non segna niente.
 */

import {
  FIGURA_SIZE,
  postaMigliore,
  zonaLibera,
  type CartiglioLuna,
  type CasaFigura,
  type Figura,
  type VoceFigura,
} from './figura.js';
import { ASPECT_GLYPH, BODY_LABEL, SIGN_ELEMENT, SIGN_GLYPH, SIGN_LABEL } from './glyphs.js';
import { CHIARA, type Palette } from './palette.js';
import { corpoCheEntra, type Punto } from './quadro.js';

/** Margine attorno al riquadro. */
export const FIGURA_PADDING = 16;

const FONT = "'DejaVu Sans', system-ui, sans-serif";

/** Il corpo oltre il quale le voci di una casa non crescono. */
const TETTO = 27;
/** L'altezza di una riga e il passo fra due, in multipli del corpo. */
const ALTEZZA_RIGA = 0.95;
const PASSO_RIGA = 1.25;
/** Lo spazio fra due colonne. */
const GRONDA = 0.6;
/** `corpoCheEntra` dà il corpo che tocca il bordo: qui si resta poco sotto. */
const MARGINE = 0.95;

const CORPO_CUSPIDE = 20;
const CORPO_NUMERO = 14;
/** A che distanza dal vertice interno si scrive il numero della casa. */
const DISTANZA_NUMERO = 44;
/** E il segno col grado della cuspide. */
const DISTANZA_CUSPIDE = 154;

const TETTO_CARTIGLIO = 34;

export interface OpzioniFigura {
  palette?: Palette;
  /**
   * Se dipingere il fondo. Default: sì, che un file trasparente perde i glifi.
   *
   * Dentro una pagina no: il fondo c'è già, e un rettangolo opaco che finisce
   * a mezzo punto lascia sul bordo una colonna semitrasparente che Chrome,
   * componendo a parte lo strato del disegno, può mostrare come una riga.
   */
  fondo?: boolean;
  /** Descrizione per chi non vede il disegno. */
  label?: string;
}

/** Disegna la figura e restituisce un documento SVG completo. */
export function figuraSvg(figura: Figura, opzioni: OpzioniFigura = {}): string {
  const { palette = CHIARA, label, fondo = true } = opzioni;
  const descrizione = descrivi(figura, label);
  const lato = FIGURA_SIZE + FIGURA_PADDING * 2;

  const pezzi: string[] = fondo
    ? [
        `<rect x="${-FIGURA_PADDING}" y="${-FIGURA_PADDING}" width="${lato}" height="${lato}" fill="${palette.sfondo}"/>`,
      ]
    : [];

  for (const casa of figura.case) {
    if (casa.quesito) {
      pezzi.push(`<path data-casa="${casa.number}" d="${percorso(casa.polygon)}" fill="${palette.accento}" fill-opacity="0.12"/>`);
    }
  }

  const s = FIGURA_SIZE;
  for (const [x, y, lunga] of [
    [0, 0, s],
    [s / 4, s / 4, s / 2],
  ] as const) {
    pezzi.push(
      `<rect x="${x}" y="${y}" width="${lunga}" height="${lunga}" fill="none" stroke="${palette.quadranteForte}" stroke-width="1.5"/>`,
    );
  }
  for (const { number, cuspide } of figura.case) {
    const angolare = number % 3 === 1;
    pezzi.push(
      `<path d="M ${n(cuspide.da.x)} ${n(cuspide.da.y)} L ${n(cuspide.a.x)} ${n(cuspide.a.y)}" stroke="${
        angolare ? palette.accento : palette.quadranteForte
      }" stroke-width="${angolare ? 2.25 : 1.25}" fill="none"/>`,
    );
  }
  for (const casa of figura.case) pezzi.push(...cuspide(casa, palette));

  pezzi.push(...voci(figura, palette));
  pezzi.push(...cartiglio(figura.cartiglio, palette));

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-FIGURA_PADDING} ${-FIGURA_PADDING} ${lato} ${lato}" width="${lato}" height="${lato}" font-family="${FONT}" role="img" aria-label="${esc(descrizione)}">`,
    `<title>${esc(descrizione)}</title>`,
    ...pezzi,
    '</svg>',
  ].join('\n');
}

/** Il segno e il grado sulla linea, e il numero della casa vicino al quadrato interno. */
function cuspide({ number, cuspide: { da, a, sign, gradi } }: CasaFigura, palette: Palette): string[] {
  const lunga = Math.hypot(a.x - da.x, a.y - da.y);
  const verso = { x: (a.x - da.x) / lunga, y: (a.y - da.y) / lunga };
  const su = (quanto: number): Punto => ({ x: da.x + verso.x * quanto, y: da.y + verso.y * quanto });

  // Le dodici linee sono tutte a quarantacinque gradi: si scrive lungo la
  // linea, nel verso in cui il testo non sta a testa in giù.
  const angolo = verso.x * verso.y > 0 ? 45 : -45;
  const centro = su(DISTANZA_CUSPIDE);
  const larga = larghezza([1.1, 0.32, larghezzaGradi(gradi)]) * CORPO_CUSPIDE + 8;
  const alta = CORPO_CUSPIDE * 1.25;
  const numero = su(DISTANZA_NUMERO);

  return [
    `<g transform="translate(${n(centro.x)} ${n(centro.y)}) rotate(${angolo})">`,
    `<rect x="${n(-larga / 2)}" y="${n(-alta / 2)}" width="${n(larga)}" height="${n(alta)}" fill="${palette.sfondo}"/>`,
    `<text data-cuspide="${number}" x="0" y="0" font-size="${CORPO_CUSPIDE}" fill="${palette.testo}" text-anchor="middle" dominant-baseline="central"><tspan fill="${
      palette.elementi[SIGN_ELEMENT[sign]]
    }">${SIGN_GLYPH[sign]}</tspan> ${gradi}</text>`,
    '</g>',
    `<circle cx="${n(numero.x)}" cy="${n(numero.y)}" r="${n(CORPO_NUMERO * 0.85)}" fill="${palette.sfondo}"/>`,
    `<text x="${n(numero.x)}" y="${n(numero.y)}" font-size="${CORPO_NUMERO}" fill="${palette.testoTenue}" text-anchor="middle" dominant-baseline="central">${number}</text>`,
  ];
}

/**
 * Le voci di ogni casa, con **una misura sola per tutto il disegno**, quella
 * della casa più affollata: la stessa scelta di `quadro-svg.ts`.
 */
function voci(figura: Figura, palette: Palette): string[] {
  const poste = figura.case
    .filter((casa) => casa.voci.length > 0)
    .map((casa) => {
      const seguente = figura.case[casa.number % 12] as CasaFigura;
      const larghezze = casa.voci.map(larghezzaVoce);
      const posta = postaMigliore(zonaLibera(casa, seguente), larghezze, {
        altezza: ALTEZZA_RIGA,
        passo: PASSO_RIGA,
        gronda: GRONDA,
      });
      return { casa, posta, massima: Math.max(...larghezze) };
    });
  const corpo = Math.min(TETTO, MARGINE * Math.min(...poste.map(({ posta }) => posta.corpo)));

  return poste.flatMap(({ casa, posta, massima }) => {
    const righe = Math.ceil(casa.voci.length / posta.colonne);
    const larga = posta.colonne * massima + (posta.colonne - 1) * GRONDA;
    const alta = (righe - 1) * PASSO_RIGA;
    // Il primo della lista sta dalla parte della sua cuspide: nelle case in
    // cui la cuspide è la linea in basso l'elenco si legge dal basso. Nelle due
    // case con la base orizzontale le due linee sono alla stessa altezza.
    const seguente = figura.case[casa.number % 12] as CasaFigura;
    const dalBasso = meta(casa.cuspide) > meta(seguente.cuspide);
    const ordinate = dalBasso ? [...casa.voci].reverse() : casa.voci;

    return ordinate.map((voce, i) => {
      const colonna = Math.floor(i / righe);
      const x = posta.centro.x + corpo * (-larga / 2 + colonna * (massima + GRONDA));
      const y = posta.centro.y + corpo * (-alta / 2 + (i % righe) * PASSO_RIGA);
      return scriviVoce(voce, x, y, corpo, palette);
    });
  });
}

function meta(cuspide: CasaFigura['cuspide']): number {
  return (cuspide.da.y + cuspide.a.y) / 2;
}

function scriviVoce(voce: VoceFigura, x: number, y: number, corpo: number, palette: Palette): string {
  const colore = palette.elementi[SIGN_ELEMENT[voce.sign]];
  const testa = `x="${n(x)}" y="${n(y)}" font-size="${n(corpo)}" dominant-baseline="central"`;
  if (voce.tipo === 'intercettato') {
    return `<text data-intercettato="${voce.sign}" ${testa} fill="${colore}">${SIGN_GLYPH[voce.sign]}</text>`;
  }
  // Il significatore si distingue anche senza il colore: è sottolineato.
  const segnato = voce.ruolo
    ? ` fill="${palette.accento}" text-decoration="underline" data-ruolo="${esc(voce.ruolo)}"`
    : ` fill="${palette.testo}"`;
  return `<text data-corpo="${esc(voce.id)}" ${testa}${segnato}>${voce.glifo} ${voce.gradi} <tspan fill="${colore}">${
    SIGN_GLYPH[voce.sign]
  }</tspan>${voce.retrograde ? ' ℞' : ''}</text>`;
}

function cartiglio(righe: readonly string[], palette: Palette): string[] {
  const s = FIGURA_SIZE;
  const bordo = s / 4 + 18;
  const opposto = (s * 3) / 4 - 18;
  const zona = [
    { x: bordo, y: bordo },
    { x: opposto, y: bordo },
    { x: opposto, y: opposto },
    { x: bordo, y: opposto },
  ];
  const centro = { x: s / 2, y: s / 2 };
  const corpo = corpoCheEntra(
    zona,
    centro,
    { righe: righe.map(larghezzaRiga), altezza: 1, passo: 1.35 },
    TETTO_CARTIGLIO,
  );
  return righe.map(
    (riga, i) =>
      `<text data-cartiglio="${i}" x="${n(centro.x)}" y="${n(
        centro.y + (i - (righe.length - 1) / 2) * 1.35 * corpo,
      )}" font-size="${n(corpo)}" fill="${palette.testo}" text-anchor="middle" dominant-baseline="central">${esc(
        riga,
      )}</text>`,
  );
}

/*
 * Le larghezze in multipli del corpo, stimate per eccesso su DejaVu Sans: chi
 * da questo numero decide il corpo, sbagliando per eccesso scrive un po' più
 * piccolo. `figura.test.ts` le confronta con quelle vere.
 */
const CIFRA = 0.637;
const SPAZIO = 0.32;

function larghezzaGradi(gradi: string): number {
  return [...gradi].reduce((somma, c) => somma + (/\d/.test(c) ? CIFRA : c === '°' ? 0.5 : 0.3), 0);
}

/** La larghezza stimata di una voce. */
export function larghezzaVoce(voce: VoceFigura): number {
  if (voce.tipo === 'intercettato') return 1.1;
  return larghezza([1.1, SPAZIO, larghezzaGradi(voce.gradi), SPAZIO, 1.1, ...(voce.retrograde ? [SPAZIO, 1] : [])]);
}

function larghezzaRiga(riga: string): number {
  return [...riga.replaceAll('︎', '')].reduce(
    (somma, c) => somma + (c === ' ' ? SPAZIO : /[ -~]/.test(c) ? 0.66 : 1.1),
    0,
  );
}

function larghezza(pezzi: readonly number[]): number {
  return pezzi.reduce((somma, x) => somma + x, 0);
}

/** La descrizione: dice a parole i significatori, la casa e il corso della Luna. */
function descrivi(figura: Figura, label: string | undefined): string {
  const pezzi = [label ?? 'Figura quadrata di Lilly, con le dodici cuspidi e i pianeti nelle case'];
  const quesito = figura.case.find((casa) => casa.quesito);
  if (quesito) pezzi.push(`casa del quesito ${quesito.number}`);
  const ruoli = figura.case.flatMap((casa) =>
    casa.voci.flatMap((v) => (v.tipo === 'corpo' && v.ruolo ? [`${nome(v.id)} ${v.ruolo}`] : [])),
  );
  if (ruoli.length > 0) pezzi.push(`significatori: ${ruoli.join(', ')}`);
  const retrogradi = figura.case.flatMap((casa) => casa.voci.flatMap((v) => (v.retrograde ? [nome(v.id)] : [])));
  if (retrogradi.length > 0) pezzi.push(`retrogradi: ${retrogradi.join(', ')}`);
  if (figura.luna) pezzi.push(corsoAParole(figura.luna));
  return pezzi.join('; ');
}

function corsoAParole({ da, vacuaPrima, a }: CartiglioLuna): string {
  const detto = (x: { aspect: keyof typeof ASPECT_GLYPH; with: string }): string => `${x.aspect} con ${nome(x.with)}`;
  const separa = da === 'vac' ? 'la Luna non si separa da nessuno in orbita' : `la Luna si separa da ${detto(da)}`;
  const applica = a.length === 0 ? 'non applica a nessuno' : `applica a ${a.map(detto).join(' e ')}`;
  return `${separa}, ${applica}${vacuaPrima && a.length > 0 ? ', ora fuori orbita' : ''}`;
}

function nome(id: string): string {
  const noti: Readonly<Partial<Record<string, string>>> = { ...BODY_LABEL, ...SIGN_LABEL };
  return noti[id] ?? id;
}

function percorso(polygon: readonly Punto[]): string {
  return `${polygon.map((v, i) => `${i === 0 ? 'M' : 'L'} ${n(v.x)} ${n(v.y)}`).join(' ')} Z`;
}

function n(valore: number): string {
  return String(Math.round(valore * 100) / 100);
}

function esc(testo: string): string {
  return testo.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
