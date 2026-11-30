<!--
  La figura quadrata di Lilly dentro la pagina: il disegno che si scarica, come
  `QuadroVedico.svelte`, coi colori della pagina al posto di quelli scritti.
  L'evidenza tocca i `data-corpo` invece di rifare l'SVG.
-->
<script lang="ts">
  import { figuraSvg, type Figura } from '@dodicisegni/ruota';
  import type { Evidenza } from '#lib/evidenza.svelte.js';
  import { PALETTE_PAGINA } from '#lib/palette-pagina.js';

  interface Props {
    figura: Figura;
    /** Di che carta è la figura: finisce nella descrizione per chi non la vede. */
    titolo: string;
    evidenza: Evidenza;
    /** Il nodo SVG, per `StrumentiDisegno`. */
    elemento?: SVGSVGElement | null;
  }

  let { figura, titolo, evidenza, elemento = $bindable(null) }: Props = $props();

  let contenitore = $state<HTMLDivElement | null>(null);

  const svg = $derived(figuraSvg(figura, { palette: PALETTE_PAGINA, fondo: false, label: titolo }));

  // Il nodo cambia a ogni ridisegno: si rilega dopo che l'HTML è entrato.
  $effect(() => {
    void svg;
    elemento = contenitore?.querySelector('svg') ?? null;
    return () => (elemento = null);
  });

  $effect(() => {
    void svg;
    const scelto = evidenza.attivo;
    for (const nodo of contenitore?.querySelectorAll('[data-corpo]') ?? []) {
      nodo.classList.toggle('acceso', nodo.getAttribute('data-corpo') === scelto);
    }
  });
</script>

<div class="figura" bind:this={contenitore}>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- è il nostro SVG, non input -->
  {@html svg}
</div>

<style>
  .figura :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }

  .figura :global([data-corpo].acceso) {
    fill: var(--accento);
    font-weight: 700;
  }
</style>
