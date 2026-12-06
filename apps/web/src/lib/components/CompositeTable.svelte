<script lang="ts">
  import type { CompositeChart } from '@dodicisegni/core';
  import { formatDegrees, formatSignDegree } from '#lib/format.js';
  import { SIGN_GLYPH, SIGN_LABEL } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /** Il composito di Hand: i punti medi, il più lontano accanto, le cuspidi e gli aspetti. */
  interface Props {
    composite: CompositeChart;
  }

  let { composite }: Props = $props();
  const punti = $derived([
    ...composite.bodies,
    ...(composite.midheaven ? [composite.midheaven] : []),
    ...(composite.ascendant ? [composite.ascendant] : []),
  ]);
</script>

<section>
  <h3 class="titolo-sezione" id="titolo-composito">Il composito di Hand</h3>
  <TabellaLarga titolo="titolo-composito">
    <table>
      <thead>
        <tr><th>Punto</th><th>Punto medio</th><th class="numerico">Casa</th><th>Più lontano</th></tr>
      </thead>
      <tbody>
        {#each punti as p (p.id)}
          <tr>
            <td>{p.name}</td>
            <td>
              {formatSignDegree(p.signDegree)} <span class="glifo-piccolo">{SIGN_GLYPH[p.sign]}</span>
              <span class="tenue">{SIGN_LABEL[p.sign]}</span>
            </td>
            <td class="numerico">{p.house ?? '—'}</td>
            <td>
              {#if p.farther}
                {formatSignDegree(p.farther.signDegree)} <span class="glifo-piccolo">{SIGN_GLYPH[p.farther.sign]}</span>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </TabellaLarga>
  {#if composite.houses.length > 0}
    <p>
      Cuspidi ({composite.houseSystem}, residenza a {formatDegrees(composite.residence?.latitude ?? 0)}):
      {composite.houses.map((h) => `${h.number}. ${formatSignDegree(h.signDegree)} ${SIGN_GLYPH[h.sign]}`).join(' · ')}
    </p>
  {:else}
    <p class="suggerimento">Senza la residenza della coppia il composito non ha case.</p>
  {/if}
  {#if composite.aspects.length > 0}
    <p>
      Aspetti: {composite.aspects.map((a) => `${a.from} ${a.aspect} ${a.to} (${formatDegrees(a.orb)})`).join('; ')}.
    </p>
  {/if}
  <p class="suggerimento">{composite.source}. {composite.note}</p>
</section>
