<script lang="ts">
  import type { PlacidusFamiliarity } from '@dodicisegni/core';
  import { formatDegrees, formatLocalDay } from '#lib/format.js';
  import { BODY_LABEL } from '@dodicisegni/ruota';
  import TabellaLarga from './TabellaLarga.svelte';

  /**
   * Le familiarità di Placido che si compiono entro un anno di vita, prima o
   * dopo il giorno chiesto: le altre stanno nella risposta della rotta, e qui
   * allungherebbero la tabella di un centinaio di righe. Prende le
   * familiarità, non la figura.
   */
  interface Props {
    familiarities: PlacidusFamiliarity[];
    titolo: string;
    id: string;
  }

  let { familiarities, titolo, id }: Props = $props();

  const NOMI = { sole: 'Sole', luna: 'Luna', ascendente: 'Ascendente', 'medio-cielo': 'Medio Cielo' } as const;
  const vicine = $derived(
    familiarities
      .filter((f) => f.yearsToExact !== undefined && Math.abs(f.yearsToExact) <= 1)
      .sort((a, b) => (a.yearsToExact ?? 0) - (b.yearsToExact ?? 0)),
  );
</script>

<section>
  <h3 class="titolo-sezione" {id}>{titolo}</h3>
  {#if vicine.length === 0}
    <p class="suggerimento">Nessuna familiarità si compie entro un anno.</p>
  {:else}
    <TabellaLarga titolo={id}>
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Significatore</th>
            <th>Familiarità</th>
            <th>Pianeta</th>
            <th>Arco</th>
          </tr>
        </thead>
        <tbody>
          {#each vicine as f, i (i)}
            <tr>
              <td>{formatLocalDay(f.date ?? '')}</td>
              <td>{NOMI[f.significator]}</td>
              <td>{f.aspect}{#if f.regions === 'opposte'}{' '}<span class="tenue">parti opposte</span>{/if}</td>
              <td>{BODY_LABEL[f.promittor.body]} <span class="tenue">{f.promittor.of}</span></td>
              <td>{f.arc < 0 ? '−' : '+'}{formatDegrees(Math.abs(f.arc))}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </TabellaLarga>
  {/if}
</section>
