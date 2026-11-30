import { readFileSync } from 'node:fs';
import { ASPECT_COLOR, CHIARA, ELEMENT_COLOR, SCURA, type Palette } from '@dodicisegni/ruota';
import { describe, expect, it } from 'vitest';

/**
 * I colori dei disegni stanno in due posti: `app.css` per la pagina, che li
 * risolve con `light-dark()`, e le palette di `ruota` per i file. Uno ritoccato
 * da un lato solo darebbe una ruota scaricata diversa da quella a schermo.
 */
const CSS = readFileSync(new URL('../app.css', import.meta.url), 'utf8');

const VALORI = new Map(
  [...CSS.matchAll(/--([\w-]+):\s*light-dark\((#\w+),\s*(#\w+)\)/g)].map(([, nome, chiaro, scuro]) => [
    nome!,
    { chiaro, scuro },
  ]),
);

function confronta(nome: string, colore: (palette: Palette) => string): void {
  expect(VALORI.get(nome), nome).toEqual({ chiaro: colore(CHIARA), scuro: colore(SCURA) });
}

describe('i colori della pagina e quelli dei file', () => {
  it('sono gli stessi per gli elementi e per gli aspetti', () => {
    const nome = (variabile: string): string => variabile.replace(/^var\(--(.+)\)$/, '$1');
    for (const id of Object.keys(ELEMENT_COLOR) as (keyof typeof ELEMENT_COLOR)[]) {
      confronta(nome(ELEMENT_COLOR[id]), (palette) => palette.elementi[id]);
    }
    for (const id of Object.keys(ASPECT_COLOR) as (keyof typeof ASPECT_COLOR)[]) {
      confronta(nome(ASPECT_COLOR[id]), (palette) => palette.aspetti[id]);
    }
  });

  it('sono gli stessi per il foglio e il quadrante', () => {
    confronta('sfondo', (palette) => palette.sfondo);
    confronta('testo', (palette) => palette.testo);
    confronta('testo-tenue', (palette) => palette.testoTenue);
    confronta('accento', (palette) => palette.accento);
    confronta('quadrante', (palette) => palette.quadrante);
    confronta('quadrante-forte', (palette) => palette.quadranteForte);
  });
});
