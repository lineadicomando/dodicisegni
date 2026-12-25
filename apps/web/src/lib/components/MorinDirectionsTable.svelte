<script lang="ts">
  import type { MorinDirection, MorinDirections } from '@dodicisegni/core';
  import { formatDegrees, formatLocalDay, formatSignDegree } from '#lib/format.js';
  import { SIGN_GLYPH, signOfLongitude } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /**
   * Le direzioni primarie di Morin che si compiono nell'anno di una
   * rivoluzione solare, in ordine di giorno. Prende le direzioni, non il tema.
   */
  interface Props {
    directions: MorinDirections;
  }

  let { directions }: Props = $props();

  const LATITUDINE: Record<MorinDirection['latitude'], string> = { con: 'con', senza: 'senza', nessuna: 'zero' };
</script>

<section>
  <h3 class="titolo-sezione" id="titolo-direzioni-morin">Direzioni primarie di Morin</h3>
  <p>
    Dal {formatLocalDay(directions.start)} al {formatLocalDay(directions.end)}, da un ritorno del Sole al
    seguente. Per Morin una direzione dà l'anno, e conta se la rivoluzione concorda.
  </p>
  {#if directions.list.length > 0}
    <TabellaLarga titolo="titolo-direzioni-morin">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Significatore</th>
            <th>Promittore</th>
            <th>Moto</th>
            <th>Latitudine</th>
            <th>Arco</th>
          </tr>
        </thead>
        <tbody>
          {#each directions.list as voce, i (i)}
            <tr>
              <td>{formatLocalDay(voce.date)}</td>
              <td>{voce.significator.label}</td>
              <td>
                {voce.promittor.label}
                <span class="tenue">{formatSignDegree(voce.longitude % 30)} {SIGN_GLYPH[signOfLongitude(voce.longitude)]}</span>
              </td>
              <td>{voce.motion}</td>
              <td>{LATITUDINE[voce.latitude]}</td>
              <td>{formatDegrees(voce.arc)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </TabellaLarga>
  {:else}
    <p>Nessuna direzione si compie nell'anno.</p>
  {/if}
  <p class="suggerimento">{directions.source}. {directions.note}</p>
</section>
