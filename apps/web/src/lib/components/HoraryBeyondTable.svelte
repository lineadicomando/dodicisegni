<!--
  Gli aspetti fra i significatori già in applicazione che si compiono dopo il
  cambio di segno del più leggero (Lilly, pp. 250, 401, 471). Prende gli
  aspetti, non la figura.
-->
<script lang="ts">
  import type { HoraryBeyondSign } from '@dodicisegni/core';
  import { formatDegrees, formatLocalInstant } from '#lib/format.js';
  import { BODY_LABEL, SIGN_LABEL } from '@dodicisegni/ruota';

  interface Props {
    beyond: HoraryBeyondSign[];
  }

  let { beyond }: Props = $props();
</script>

<section>
  <h3 class="titolo-sezione">Oltre il segno</h3>
  {#if beyond.length === 0}
    <p class="tenue">
      Nessun aspetto fra i significatori applica in orbita per compiersi dopo il cambio di segno.
    </p>
  {:else}
    <ul>
      {#each beyond as o, i (i)}
        <li>
          {BODY_LABEL[o.body]} {o.aspect} {BODY_LABEL[o.with]}, orbita {formatDegrees(o.orb)}: {BODY_LABEL[o.body]}
          cambia segno il {formatLocalInstant(o.leaves.local)}, l'aspetto è esatto in {SIGN_LABEL[o.sign]} il
          {formatLocalInstant(o.local)}
        </li>
      {/each}
    </ul>
  {/if}
  <p class="fonti">
    Lilly, pp. 250, 401-402 e 471. Non sono perfezioni: altrove Lilly si ferma al cambio di segno, e i
    luoghi stanno sotto, in «Fonte e letture».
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
