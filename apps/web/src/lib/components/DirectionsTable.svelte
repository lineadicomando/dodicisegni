<script lang="ts">
  import type { LillyDirections, ProfectedPoint } from '@dodicisegni/core';
  import { formatDegrees, formatLocalDay, formatSignDegree } from '#lib/format.js';
  import { SIGN_GLYPH, signOfLongitude } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /**
   * Le profezioni dirette di Lilly: per ogni luogo ilegiaco i promittori che
   * incontra nell'anno, coi giorni dal ritorno del Sole. Prende le dirette e i
   * luoghi, non il tema.
   */
  interface Props {
    directions: LillyDirections;
    points: ProfectedPoint[];
  }

  let { directions, points }: Props = $props();

  const gruppi = $derived(
    points
      .filter((point) => point.hylegiacal)
      .map((point) => ({ point, voci: directions.list.filter((d) => d.significator === point.id) }))
      .filter((gruppo) => gruppo.voci.length > 0),
  );
</script>

<section>
  <h3 class="titolo-sezione" id="titolo-dirette">Profezioni dirette di Lilly</h3>
  <TabellaLarga titolo="titolo-dirette">
    <table>
      <thead>
        <tr>
          <th class="numerico">Giorni</th>
          <th>Data</th>
          <th>Promittore</th>
          <th>Arco</th>
        </tr>
      </thead>
      {#each gruppi as { point, voci } (point.id)}
        <tbody>
          <tr class="gruppo">
            <th colspan="4" scope="rowgroup">
              {point.name} da {formatSignDegree(point.signDegree)} {SIGN_GLYPH[point.sign]}
            </th>
          </tr>
          {#each voci as voce, i (i)}
            <tr>
              <td class="numerico">{Math.round(voce.days)}</td>
              <td>{formatLocalDay(voce.date)}</td>
              <td>
                {voce.promittor.label}
                <span class="tenue">
                  {formatSignDegree(voce.longitude % 30)}
                  {SIGN_GLYPH[signOfLongitude(voce.longitude)]}
                </span>
              </td>
              <td>{formatDegrees(voce.arc)}</td>
            </tr>
          {/each}
        </tbody>
      {/each}
    </table>
  </TabellaLarga>
  <p class="suggerimento">{directions.source}. {directions.note}</p>
</section>

<style>
  .gruppo th {
    padding-top: 1rem;
    text-align: left;
    font-weight: 600;
  }
</style>
