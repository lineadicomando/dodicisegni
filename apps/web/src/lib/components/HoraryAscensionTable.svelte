<!--
  Gli aspetti in orbita fra i significatori nei segni di ascensione lunga o
  breve (Lilly, p. 92). Prende gli aspetti, non la figura.
-->
<script lang="ts">
  import type { HoraryAscensionAspect } from '@dodicisegni/core';
  import { ascensione } from '#lib/ascensione.js';
  import { formatDegrees } from '#lib/format.js';
  import { BODY_LABEL } from '@dodicisegni/ruota';

  interface Props {
    /** Assente dove nessun segno è lungo o breve: all'equatore e oltre i 78°30' circa. */
    ascensions: HoraryAscensionAspect[] | undefined;
  }

  let { ascensions }: Props = $props();
</script>

<section>
  <h3 class="titolo-sezione">Ascensioni lunghe e brevi</h3>
  {#if !ascensions}
    <p class="tenue">Non segnalate: a questa latitudine nessun segno è lungo o breve (vedi gli avvisi).</p>
  {:else if ascensions.length === 0}
    <p class="tenue">Nessuna di quelle che Lilly nomina, fra gli aspetti in orbita dei significatori.</p>
  {:else}
    <ul>
      {#each ascensions as a, i (i)}
        <li>
          {BODY_LABEL[a.from]} {a.aspect} {BODY_LABEL[a.to]}, orbita {formatDegrees(a.orb)},
          {a.applying ? 'applica' : 'separa'}: {ascensione(a.ascension)}
        </li>
      {/each}
    </ul>
  {/if}
  <p class="fonti">
    Lilly, p. 92: lunghi dal Cancro al Sagittario, brevi dal Capricorno ai Gemelli, a nord
    dell'equatore. A sud la lista si rovescia: lungo è il segno che sorge più lento che nella
    sfera retta (al-Biruni, Lilly p. 754), e del sud nessun testo parla. L'aspetto resta quello che è: Lilly non lo conta sempre, e i luoghi contrari
    stanno sotto, in «Fonte e letture».
  </p>
</section>

<style>
  ul {
    margin: 0;
    padding-left: 1.25rem;
  }

  .fonti {
    margin: 0.5rem 0 0;
    font-size: 0.8rem;
    color: var(--testo-tenue);
  }
</style>
