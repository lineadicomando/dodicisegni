<script lang="ts">
  import type { PrimaryDirections } from '@dodicisegni/core';
  import { formatDegrees, formatLocalDay, formatSignDegree } from '#lib/format.js';
  import { SIGN_GLYPH, signOfLongitude } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /**
   * Le direzioni primarie di Lilly: per ciascun angolo i promittori in ordine
   * d'arco, con gli anni nelle tre misure. Prende le direzioni, non il tema.
   */
  interface Props {
    directions: PrimaryDirections;
  }

  let { directions }: Props = $props();

  const gruppi = $derived(
    (['medio-cielo', 'ascendente'] as const).map((significator) => ({
      significator,
      titolo: significator === 'medio-cielo' ? 'Medio Cielo, per ascensioni rette' : 'Ascendente, per ascensioni oblique',
      voci: directions.list.filter((d) => d.significator === significator),
    })),
  );
  const anni = (valore: number): string => valore.toFixed(1);
</script>

<section>
  <h3 class="titolo-sezione" id="titolo-direzioni">Direzioni primarie di Lilly</h3>
  <p>
    Magini per questo tema: {formatDegrees(directions.maginusKey)} d'equatore l'anno. La data è quella
    della misura di Naibod, che Lilly usa quando ha tempo.
  </p>
  <TabellaLarga titolo="titolo-direzioni">
    <table>
      <thead>
        <tr>
          <th>Arco</th>
          <th>Promittore</th>
          <th class="numerico">Tolomeo</th>
          <th class="numerico">Naibod</th>
          <th class="numerico">Magini</th>
          <th class="numerico">Placido</th>
          <th>Data</th>
        </tr>
      </thead>
      {#each gruppi as { significator, titolo, voci } (significator)}
        <tbody>
          <tr class="gruppo"><th colspan="7" scope="rowgroup">{titolo}</th></tr>
          {#each voci as voce, i (i)}
            <tr>
              <td>{formatDegrees(voce.arc)}</td>
              <td>
                {voce.promittor.label}
                <span class="tenue">{formatSignDegree(voce.longitude % 30)} {SIGN_GLYPH[signOfLongitude(voce.longitude)]}</span>
              </td>
              <td class="numerico">{anni(voce.years.ptolemy)}</td>
              <td class="numerico">{anni(voce.years.naibod)}</td>
              <td class="numerico">{anni(voce.years.maginus)}</td>
              <td class="numerico">{anni(voce.years.placidus)}</td>
              <td>{formatLocalDay(voce.dates.naibod)}</td>
            </tr>
          {/each}
        </tbody>
      {/each}
    </table>
  </TabellaLarga>
  <p class="suggerimento">Anni dalla nascita. {directions.source}. {directions.note}</p>
</section>

<style>
  .gruppo th {
    padding-top: 1rem;
    text-align: left;
    font-weight: 600;
  }
</style>
