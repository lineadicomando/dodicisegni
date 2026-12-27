import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ASTRI, TAVOLOZZE, type Colore } from './cielo';

/**
 * Il testo sopra il velo del guscio, col cielo o la neve dietro: il minimo è
 * 4,5:1 anche esattamente sopra la stella più luminosa o un fiocco pieno. Velo,
 * colori del testo, stelle e fiocchi stanno in tre file, e ritoccarne uno solo
 * porterebbe il testo sotto senza che si veda.
 */
const leggi = (percorso: string): string => readFileSync(new URL(percorso, import.meta.url), 'utf8');
const LAYOUT = leggi('../routes/+layout.svelte');
const APP = leggi('../app.css');

function trova(testo: string, regola: RegExp): string[] {
  const trovato = regola.exec(testo);
  if (!trovato) throw new Error(`Non trovato: ${regola.source}`);
  return trovato.slice(1);
}

const esadecimale = (colore: string): Colore => [
  parseInt(colore.slice(1, 3), 16),
  parseInt(colore.slice(3, 5), 16),
  parseInt(colore.slice(5, 7), 16),
];

const sopra = (a: Colore, b: Colore, opacita: number): Colore => [
  a[0] * opacita + b[0] * (1 - opacita),
  a[1] * opacita + b[1] * (1 - opacita),
  a[2] * opacita + b[2] * (1 - opacita),
];

function luminanza(colore: Colore): number {
  const [r, g, b] = colore.map((valore) => {
    const v = valore / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrasto(a: Colore, b: Colore): number {
  const [x, y] = [luminanza(a), luminanza(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const coppia = (testo: string, nome: string): string[] =>
  trova(testo, new RegExp(`--${nome}: light-dark\\((#\\w{6}), (#\\w{6})\\)`));
const VELI = trova(LAYOUT, /var\(--sfondo\) (\d+)%[^;]*var\(--sfondo\) (\d+)%/);
const FIOCCHI = trova(
  APP,
  /--neve: light-dark\(rgb\((\d+ \d+ \d+ \/ [\d.]+)\), rgb\((\d+ \d+ \d+ \/ [\d.]+)\)\)/,
);

describe.each([
  ['light', 0],
  ['dark', 1],
] as const)('il testo sopra il velo, aspetto %s', (aspetto, i) => {
  const sfondo = esadecimale(coppia(APP, 'sfondo')[i]!);
  const velo = Number(VELI[i]) / 100;
  const { cieloAlto, cieloBasso, stella, figura, nebbia, via, intensita } = TAVOLOZZE[aspetto];
  // Una stella può cadere sulla Via Lattea, dov'è più chiara.
  const lattea = sopra(nebbia, cieloAlto, via * intensita);
  const [r, g, b, opacita] = FIOCCHI[i]!.split(/[ /]+/).map(Number) as [number, number, number, number];

  const dietro: [string, Colore][] = [
    ['stella in alto', sopra(stella, cieloAlto, intensita)],
    ['stella in basso', sopra(stella, cieloBasso, intensita)],
    ['figura in alto', sopra(figura, cieloAlto, 0.85 * intensita)],
    ['figura in basso', sopra(figura, cieloBasso, 0.85 * intensita)],
    ['Via Lattea', lattea],
    ['stella sulla Via Lattea', sopra(stella, lattea, intensita)],
    ['nebulosa sulla Via Lattea', sopra(nebbia, lattea, 0.6 * intensita)],
    ...Object.entries(ASTRI).map(([id, astro]): [string, Colore] => [
      id,
      sopra(astro[aspetto], lattea, 0.95 * intensita),
    ]),
    ['fiocco', sopra([r, g, b], sfondo, opacita)],
  ];

  it.each(['testo-tenue', 'accento'])('--%s resta sopra 4,5:1', (nome) => {
    const testo = esadecimale(coppia(LAYOUT, nome)[i]!);
    for (const [cosa, colore] of dietro) {
      expect(contrasto(testo, sopra(sfondo, colore, velo)), cosa).toBeGreaterThanOrEqual(4.5);
    }
  });
});
