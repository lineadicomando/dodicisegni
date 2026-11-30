import { readFileSync } from 'node:fs';
import { natalOrbConvention, transitOrbConvention, type AspectId } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';

/** Le tavole che `/metodo` ricopia dal motore: un numero corretto di là sarebbe falso di qua. */
const PAGINA = readFileSync(new URL('../routes/(informativa)/metodo/+page.svelte', import.meta.url), 'utf8');

const RIGHE = [...PAGINA.matchAll(/<tr>((?:<td>[^<]*<\/td>)+)<\/tr>/g)].map(([, celle]) =>
  [...celle!.matchAll(/<td>([^<]*)<\/td>/g)].map(([, testo]) => testo!),
);

/** `12°30'` → 12.5; un trattino è un aspetto che la scuola non ha. */
function gradi(testo: string): number | undefined {
  const match = /^(\d+)°(?:(\d+)')?$/.exec(testo);
  return match ? Number(match[1]) + Number(match[2] ?? 0) / 60 : undefined;
}

describe('le orbite scritte su /metodo', () => {
  it('sono quelle del motore, scuola per scuola', () => {
    const tavola = RIGHE.filter((riga) => riga.length === 5);
    expect(tavola).toHaveLength(11);
    for (const [nome, , greene, leo, hand] of tavola) {
      const aspect = nome!.toLowerCase() as AspectId;
      const scuola = (id: 'greene' | 'leo'): number | undefined => {
        const { aspects, orbOf } = natalOrbConvention(id);
        return aspects.includes(aspect) ? orbOf(aspect, 'marte', 'giove') : undefined;
      };
      expect([gradi(greene!), gradi(leo!), gradi(hand!)], nome).toEqual([
        scuola('greene'),
        scuola('leo'),
        transitOrbConvention().orbOf(aspect, 'marte', 'giove'),
      ]);
    }
  });

  it('e così le sette di Lilly', () => {
    const tavola = RIGHE.filter((riga) => riga.length === 2);
    expect(tavola).toHaveLength(7);
    const { orbOf } = natalOrbConvention('lilly');
    for (const [nome, orbita] of tavola) {
      const id = nome!.toLowerCase();
      expect(gradi(orbita!), nome).toBe(orbOf('trigono', id, id));
    }
  });
});
