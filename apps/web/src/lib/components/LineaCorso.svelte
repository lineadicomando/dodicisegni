<!--
  La linea del corso dei significatori e della Luna: il disegno di
  `@dodicisegni/ruota` coi colori della pagina, e sotto le stesse righe a
  parole per chi non lo vede. È nostra, non di Lilly, e il disegno porta la firma.
-->
<script lang="ts">
  import { corsoAParole, corsoSvg, lineaCorso, type OrariaCorso } from '@dodicisegni/ruota';
  import StrumentiDisegno from '#lib/components/StrumentiDisegno.svelte';
  import type { Evidenza } from '#lib/evidenza.svelte.js';
  import { PALETTE_PAGINA } from '#lib/palette-pagina.js';

  interface Props {
    horary: OrariaCorso;
    evidenza: Evidenza;
    /** Per il nome del file. */
    nome: readonly (string | null | undefined)[];
  }

  let { horary, evidenza, nome }: Props = $props();

  let contenitore = $state<HTMLDivElement | null>(null);
  let elemento = $state<SVGSVGElement | null>(null);

  const linea = $derived(lineaCorso(horary));
  const svg = $derived(corsoSvg(linea, { palette: PALETTE_PAGINA, fondo: false }));

  $effect(() => {
    void svg;
    elemento = contenitore?.querySelector('svg') ?? null;
  });

  $effect(() => {
    void svg;
    const scelto = evidenza.attivo;
    for (const nodo of contenitore?.querySelectorAll('[data-corpo]') ?? []) {
      nodo.classList.toggle('acceso', nodo.getAttribute('data-corpo') === scelto);
    }
  });
</script>

<section>
  <h3 class="titolo-sezione">La linea del corso</h3>
  <div class="linea" bind:this={contenitore}>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- è il nostro SVG, non input -->
    {@html svg}
  </div>
  <ol class="nascosto">
    {#each corsoAParole(linea) as riga, i (i)}
      <li>{riga}</li>
    {/each}
  </ol>
  <StrumentiDisegno svg={elemento} {evidenza} {nome} stampa={false} />
</section>

<style>
  .linea :global(svg) {
    display: block;
    width: 100%;
    max-width: 35rem;
    height: auto;
  }

  .linea :global(text.acceso),
  .linea :global(circle.acceso) {
    fill: var(--accento);
  }
</style>
