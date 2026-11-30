<script lang="ts">
  import type { OrbConventionInfo, TransitPassage } from '@dodicisegni/core';
  import {
    ASPECT_MAJOR,
    BODY_GLYPH,
    BODY_LABEL,
    isNatalPointSigla,
    natalPointGlyph,
    natalPointLabel,
  } from '@dodicisegni/ruota';
  import { formatLocalInstant, formatWindow } from '#lib/format.js';
  import { byInstant, collapseNodalAxis } from '#lib/nodal-axis.js';
  import TabellaLarga from '#lib/components/TabellaLarga.svelte';

  /**
   * Gli istanti in cui i transiti si perfezionano.
   *
   * La colonna del moto è quella che dà senso all'elenco: tre righe uguali a
   * mesi di distanza, con una in moto retrogrado nel mezzo, sono un pianeta
   * lento che passa e ripassa — un periodo unico, non tre fatti separati.
   */
  interface Props {
    passages: TransitPassage[];
    title?: string;
    /** Con quali orbite le finestre: vedi `AspectTable`. */
    orbite?: OrbConventionInfo | undefined;
  }

  let { passages, title = 'Passaggi esatti', orbite = undefined }: Props = $props();

  const id = $props.id();

  const righe = $derived(collapseNodalAxis(passages, byInstant));
  const accorpato = $derived(righe.length < passages.length);
</script>

<section>
  <h3 class="titolo-sezione" {id}>{title} <span class="conteggio">{righe.length}</span></h3>
  {#if righe.length === 0}
    <p class="tenue">Nessun aspetto si perfeziona in questo arco di tempo.</p>
  {:else}
    <TabellaLarga titolo={id}>
      <table>
        <thead>
          <tr>
            <th>Quando</th>
            <th colspan="2">In transito</th>
            <th colspan="2">Al punto natale</th>
            <th>In orbita</th>
          </tr>
        </thead>
        <tbody>
          {#each righe as passage, index (index)}
            <tr class:minore={!ASPECT_MAJOR[passage.aspect]}>
              <td class="quando">{formatLocalInstant(passage.local)}</td>
              <td class="glifo-piccolo" title={BODY_LABEL[passage.transiting]}>
                {BODY_GLYPH[passage.transiting]}{passage.retrograde ? ' ℞' : ''}
              </td>
              <td>{passage.aspect}</td>
              <td
                class="glifo-piccolo"
                class:sigla={isNatalPointSigla(passage.natal)}
                title={natalPointLabel(passage.natal)}
              >
                {natalPointGlyph(passage.natal)}
              </td>
              <td class="tenue">{natalPointLabel(passage.natal)}</td>
              <td class="tenue finestra">{formatWindow(passage.window)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </TabellaLarga>
    {#if accorpato}
      <p class="nota-asse">
        L'asse dei Nodi compare una volta sola: un aspetto a un nodo è per
        definizione un aspetto all'altro.
      </p>
    {/if}
  {/if}
  {#if orbite}
    <p class="fonti" title={orbite.rule}>Orbite delle finestre: {orbite.name}. {orbite.source}</p>
  {/if}
</section>

<style>
  .fonti {
    margin: 0.5rem 0 0;
    font-size: 0.8rem;
    color: var(--testo-tenue);
  }

  .nota-asse {
    margin: 0.5rem 0 0;
    font-size: 0.78rem;
    color: var(--testo-tenue);
  }

  /* Il numero accanto al nome della sezione. Prendeva `--linea-forte`, che è
     il colore di un bordo: 1,89:1 sulla superficie chiara, illeggibile. Sta già
     dentro un titolo tenue, quindi non c'è un colore più debole da dargli — la
     subordinazione la fa il peso, che il titolo ha a 600 e lui no. */
  .conteggio {
    color: var(--testo-tenue);
    font-weight: 400;
  }

  tr.minore td {
    color: var(--testo-tenue);
  }

  .quando {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  .finestra {
    white-space: nowrap;
    font-size: 0.8rem;
  }

  .sigla {
    font-size: 0.72rem;
    letter-spacing: 0.02em;
  }
</style>
