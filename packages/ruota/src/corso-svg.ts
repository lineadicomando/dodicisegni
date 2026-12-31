/**
 * La linea del corso come stringa SVG. Che cosa contiene e perché sta in
 * `corso.ts`. Il tempo scende, e l'altezza segue il numero di righe.
 */

import { corsoAParole, fuoriAParole, quandoCorso, type LineaCorso, type RigaCorso } from './corso.js';
import { ASPECT_GLYPH, BODY_GLYPH, SIGN_GLYPH } from './glyphs.js';
import { CHIARA, type Palette } from './palette.js';
import type { BodyId } from './types.js';

export const LARGHEZZA_CORSO = 560;

const FONT = "'DejaVu Sans', system-ui, sans-serif";
/** Dove comincia la prima linea, e quanto distano. */
const PRIMA_LINEA = 168;
const PASSO_LINEA = 96;
/** Dove si scrivono i modi, allineati a destra. */
const COLONNA_MODI = LARGHEZZA_CORSO - 12;
const TESTATA = 74;
const RIGA = 46;
const RIGA_MODO = 17;
const NOTA = 19;
/** I caratteri per riga di nota: a 13 punti stanno nella larghezza. */
const NOTA_CARATTERI = 66;

export interface OpzioniCorso {
  palette?: Palette;
  /**
   * Se dipingere il fondo. Default: sì, che un file trasparente perde i glifi.
   *
   * Dentro una pagina no: il fondo c'è già, e un rettangolo opaco che finisce
   * a mezzo punto lascia sul bordo una colonna semitrasparente che Chrome,
   * componendo a parte lo strato del disegno, può mostrare come una riga.
   */
  fondo?: boolean;
  /** Descrizione per chi non vede il disegno; le righe la seguono in `desc`. */
  label?: string;
}

/** Disegna la linea e restituisce un documento SVG completo. */
export function corsoSvg(linea: LineaCorso, opzioni: OpzioniCorso = {}): string {
  const { palette = CHIARA, label = 'La linea del corso dei significatori e della Luna, in ordine di tempo', fondo = true } =
    opzioni;
  const { corpi, righe } = linea;

  const alte = righe.map((r) => Math.max(RIGA, r.modi.length * RIGA_MODO + 12));
  const centri = alte.map((alta, i) => TESTATA + alte.slice(0, i).reduce((s, x) => s + x, 0) + alta / 2);
  const piede = TESTATA + alte.reduce((s, x) => s + x, 0);
  const x = (i: number): number => PRIMA_LINEA + i * PASSO_LINEA;

  const note = [
    'Le righe sono in ordine di tempo, ma la loro distanza non è una durata.',
    'Degli incontri con la Luna ci sono quelli del segno in cui sta, e quelli che compongono un modo.',
    ...(corpi.some((c) => c.fine === undefined)
      ? ['La linea che finisce tratteggiata prosegue oltre la finestra calcolata.']
      : []),
    ...fuoriAParole(corpi).map((r) => `${r}.`),
    'Elaborazione grafica di dodicisegni.',
  ].flatMap((nota) => aCapo(nota, NOTA_CARATTERI));
  const altezza = piede + 22 + note.length * NOTA + 6;

  const pezzi: string[] = fondo
    ? [
        `<rect x="0" y="0" width="${LARGHEZZA_CORSO}" height="${altezza}" fill="${palette.sfondo}"/>`,
      ]
    : [];

  // Prima le linee, poi ciò che ci sta sopra.
  corpi.forEach(({ body, ruolo, fine }, i) => {
    const giu = fine === undefined ? piede : (centri[fine] as number);
    const tratto = (da: number, a: number, extra = ''): string =>
      `<path d="M ${x(i)} ${n(da)} L ${x(i)} ${n(a)}" stroke="${palette.quadranteForte}" stroke-width="2" fill="none"${extra}/>`;
    if (fine === undefined) {
      pezzi.push(tratto(TESTATA - 10, giu - 26), tratto(giu - 26, giu + 8, ' stroke-dasharray="3 5"'));
    } else pezzi.push(tratto(TESTATA - 10, giu));
    pezzi.push(testo(x(i), 26, BODY_GLYPH[body], 26, palette.testo, 'middle', corpo(body)));
    ruolo
      .replace('cosignificatore', 'cosignif.')
      .split(' e ')
      .forEach((r, k) => pezzi.push(testo(x(i), 47 + k * 14, r, 12, palette.testoTenue)));
  });

  righe.forEach((riga, i) => {
    const y = centri[i] as number;
    const { giorno, ora } = quandoCorso(riga.local);
    const diDomanda = riga.tipo === 'domanda';
    const colore = diDomanda ? palette.accento : palette.testo;
    if (diDomanda) {
      pezzi.push(
        `<path data-domanda="" d="M 128 ${n(y)} L ${LARGHEZZA_CORSO - 12} ${n(y)}" stroke="${palette.accento}" stroke-width="2.5" fill="none"/>`,
        testo(COLONNA_MODI, y - 11, 'la domanda', 14, palette.accento, 'end'),
      );
    }
    pezzi.push(
      testo(12, y - 8, giorno, 15, colore, 'start', ` data-riga="${i}"`),
      testo(12, y + 10, ora, 13, diDomanda ? palette.accento : palette.testoTenue, 'start'),
    );
    if (riga.evento) pezzi.push(...disegnaEvento(riga, y, x, corpi.map((c) => c.body), palette));
    riga.modi.forEach((modo, k) => {
      pezzi.push(
        testo(COLONNA_MODI, y + (k - (riga.modi.length - 1) / 2) * RIGA_MODO, modo, 14, palette.accento, 'end', ' data-modo=""'),
      );
    });
  });

  note.forEach((nota, i) => pezzi.push(testo(12, piede + 26 + i * NOTA, nota, 13, palette.testoTenue, 'start')));

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGHEZZA_CORSO} ${altezza}" width="${LARGHEZZA_CORSO}" height="${altezza}" font-family="${FONT}" role="img" aria-label="${esc(label)}">`,
    `<title>${esc(label)}</title>`,
    `<desc>${esc(corsoAParole(linea).join('. '))}</desc>`,
    ...pezzi,
    '</svg>',
  ].join('\n');
}

function disegnaEvento(
  { evento, linee, modi }: RigaCorso,
  y: number,
  x: (i: number) => number,
  ids: readonly BodyId[],
  palette: Palette,
): string[] {
  if (!evento) return [];
  const segnato = modi.length > 0;
  const colore = segnato ? palette.accento : palette.testo;
  const punto = (i: number): string =>
    `<circle${corpo(ids[i])} cx="${x(i)}" cy="${n(y)}" r="${segnato ? 7 : 5}" fill="${
      segnato ? palette.accento : palette.quadranteForte
    }"/>`;
  const etichetta = (i: number, scritta: string): string =>
    testo(x(i) + 13, y, scritta, 17, colore, 'start');

  if (evento.kind !== 'aspetto') {
    const i = linee[0] ?? 0;
    const scritta =
      evento.kind === 'ingresso' ? `→ ${SIGN_GLYPH[evento.sign]}` : evento.direction === 'retrograda' ? 'st. ℞' : 'st. dir.';
    const segno =
      evento.kind === 'ingresso'
        ? `<path${corpo(ids[i])} d="M ${x(i) - 9} ${n(y)} L ${x(i) + 9} ${n(y)}" stroke="${colore}" stroke-width="3" fill="none"/>`
        : punto(i);
    return [segno, etichetta(i, scritta)];
  }

  if (linee.length === 2) {
    const [a, b] = [Math.min(...linee), Math.max(...linee)];
    const centro = x(a) + PASSO_LINEA / 2;
    return [
      `<path d="M ${x(a)} ${n(y)} L ${x(b)} ${n(y)}" stroke="${colore}" stroke-width="1.75" fill="none"/>`,
      punto(a),
      punto(b),
      `<circle cx="${centro}" cy="${n(y)}" r="13" fill="${palette.sfondo}"/>`,
      testo(centro, y, ASPECT_GLYPH[evento.aspect], 17, colore),
    ];
  }

  const i = linee[0] ?? 0;
  const altro = evento.corpi.find((id) => id !== ids[i]) ?? evento.corpi[1];
  return [punto(i), etichetta(i, `${ASPECT_GLYPH[evento.aspect]} ${BODY_GLYPH[altro]}`)];
}

function corpo(id: BodyId | undefined): string {
  return id ? ` data-corpo="${id}"` : '';
}

function aCapo(frase: string, massimo: number): string[] {
  const righe: string[] = [];
  for (const parola of frase.split(' ')) {
    const ultima = righe.at(-1);
    if (ultima !== undefined && ultima.length + 1 + parola.length <= massimo) righe[righe.length - 1] = `${ultima} ${parola}`;
    else righe.push(parola);
  }
  return righe;
}

function testo(
  x: number,
  y: number,
  contenuto: string,
  grande: number,
  colore: string,
  ancora: 'start' | 'middle' | 'end' = 'middle',
  extra = '',
): string {
  return `<text${extra} x="${n(x)}" y="${n(y)}" font-size="${grande}" fill="${colore}" text-anchor="${ancora}" dominant-baseline="central">${esc(contenuto)}</text>`;
}

function n(valore: number): string {
  return String(Math.round(valore * 100) / 100);
}

function esc(grezzo: string): string {
  return grezzo.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
