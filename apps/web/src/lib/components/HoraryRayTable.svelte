<!--
  I raggi dei sette alle cuspidi (Lilly, p. 208) e alla Parte di Fortuna
  (p. 145), entro la metà dell'orbita del pianeta. Prende i raggi, non la
  figura.
-->
<script lang="ts">
  import type { HoraryRay } from '@dodicisegni/core';
  import { ascensione } from '#lib/ascensione.js';
  import type { Evidenza } from '#lib/evidenza.svelte.js';
  import { formatDegrees } from '#lib/format.js';
  import { ASPECT_GLYPH, BODY_GLYPH, BODY_LABEL } from '@dodicisegni/ruota';

  interface Props {
    rays: HoraryRay[];
    evidenza?: Evidenza;
  }

  let { rays, evidenza }: Props = $props();

  function scarto(r: HoraryRay): string {
    return `${r.offset < 0 ? '−' : '+'}${formatDegrees(Math.abs(r.offset))}`;
  }
</script>

<section>
  <h3 class="titolo-sezione">Raggi alle cuspidi</h3>
  {#if rays.length === 0}
    <p class="tenue">Nessuno entro la metà dell'orbita del pianeta.</p>
  {:else}
    <table>
      <thead>
        <tr>
          <th>A</th>
          <th colspan="2">Da</th>
          <th>Aspetto</th>
          <th class="numerico">Scarto</th>
          <th>Moto</th>
        </tr>
      </thead>
      <tbody>
        {#each rays as r, i (i)}
          <tr
            onmouseenter={() => evidenza?.sorvola(r.body)}
            onmouseleave={() => evidenza?.sorvola(null)}
            class:evidenziato={evidenza?.attivo === r.body}
          >
            <td>
              {#if r.house !== undefined}
                {r.house}
              {:else}
                <abbr title="Parte di Fortuna">P. F.</abbr>
              {/if}
            </td>
            <td class="glifo-piccolo">{BODY_GLYPH[r.body]}</td>
            <td>{BODY_LABEL[r.body]}</td>
            <td>
              <span class="glifo-piccolo" title={r.aspect}>{ASPECT_GLYPH[r.aspect]}</span>
              <span class="nascosto">{r.aspect}</span>
              {#if r.side}{r.side}{/if}
              {#if r.ascension}
                <span class="tenue" title="Ascensione {ascensione(r.ascension)}">asc. {r.ascension.kind}</span>
              {/if}
            </td>
            <td class="numerico">{scarto(r)}</td>
            <td class="tenue" title={r.applying ? 'applica' : 'separa'}>{r.applying ? 'appl.' : 'sep.'}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
  <p class="fonti">
    Lilly, p. 208: l'aspetto al grado della cuspide entro la metà dell'orbita del pianeta;
    p. 145 per la Parte di Fortuna. Lo scarto è negativo quando il raggio cade prima del
    grado, nell'ordine dei segni. Quanto Lilly ne dica, e quanto venga dai suoi esempi, sta
    sotto, in «Fonte e letture».
  </p>
</section>

<style>
  .fonti {
    margin: 0.5rem 0 0;
    font-size: 0.8rem;
    color: var(--testo-tenue);
  }
</style>
