<script lang="ts">
  import type { ElectionMatterId, ElectionMoments } from '@dodicisegni/core';
  import type { Location } from '@dodicisegni/geo';
  import { onDestroy, untrack } from 'svelte';
  import { SIGN_GLYPH, SIGN_LABEL } from '@dodicisegni/ruota';
  import { DURATA_MINIMA_TRATTO, electionMomentsParameters, fetchElectionMoments, RequestError } from '#lib/api.js';
  import type { BirthInput } from '#lib/birth.js';
  import { Corsa } from '#lib/corsa.js';
  import { FACCENDE } from '#lib/faccende.js';

  /**
   * Le regole di Ramesey per una faccenda, sui giorni che la pagina mostra.
   *
   * Le righe sono in ordine di tempo. Il numero accanto a ogni tratto è quante
   * regole non osserva, con l'elenco sotto: Ramesey chiede di osservarne quante
   * si può (p. 125), ma quali contino di più per quella faccenda è di chi legge.
   */
  interface Props {
    birth: BirthInput;
    location: Location;
    from: string;
    giorni: number;
  }

  let { birth, location, from, giorni }: Props = $props();

  const id = $props.id();
  let faccenda = $state<ElectionMatterId | ''>('');
  let esito = $state<ElectionMoments | null>(null);
  let errore = $state<string | null>(null);
  let attesa = $state(false);
  const corsa = new Corsa();
  onDestroy(() => corsa.ferma());

  /** Una risposta di un altro giorno, luogo o nascita non resta a schermo. */
  $effect(() => {
    void [from, location.id, JSON.stringify(birth)];
    untrack(() => void calcola());
  });

  async function calcola(): Promise<void> {
    const segnale = corsa.parti();
    esito = null;
    errore = null;
    if (faccenda === '') {
      attesa = false;
      return;
    }
    attesa = true;
    try {
      const risposta = await fetchElectionMoments(
        electionMomentsParameters(birth, location, from, giorni - 1, faccenda),
        segnale,
      );
      if (!segnale.aborted) esito = risposta.election;
    } catch (cause) {
      if (!segnale.aborted) errore = cause instanceof RequestError ? cause.message : 'Calcolo dei momenti non riuscito.';
    } finally {
      if (!segnale.aborted) attesa = false;
    }
  }

  const regole = $derived(new Map(esito?.rules.map((r) => [r.id, r])));

  function giorno(locale: string): string {
    return new Date(`${locale.slice(0, 10)}T12:00:00Z`).toLocaleDateString('it-IT', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    });
  }
</script>

<section class="ramesey">
  <h3 class="titolo-sezione">Per una faccenda, con le regole di Ramesey</h3>
  <p class="tenue">
    William Ramesey, <cite>Astrologie Restored</cite> (1653), libro III: quali delle sue regole ogni tratto non osserva,
    per questa nascita. <a href="/metodo#ramesey">Come si leggono</a>.
  </p>

  <div class="scelta">
    <label for="{id}-faccenda">Faccenda</label>
    <select id="{id}-faccenda" bind:value={faccenda} onchange={() => void calcola()}>
      <option value="">nessuna</option>
      {#each FACCENDE as voce (voce.value)}
        <option value={voce.value}>{voce.label}</option>
      {/each}
    </select>
  </div>

  {#if errore}
    <p class="errore" role="alert">{errore}</p>
  {:else if attesa}
    <p class="tenue" aria-live="polite">Calcolo dei momenti…</p>
  {:else if esito}
    <p class="tenue">
      {esito.matter.title}: {esito.matter.source}. I tratti sono in ordine di tempo, da {DURATA_MINIMA_TRATTO} minuti in su.
    </p>
    {#if esito.moments.length === 0}
      <p class="tenue">Nessun tratto così lungo in questi giorni.</p>
    {:else}
      <ol class="tratti">
        {#each esito.moments as tratto (tratto.start)}
          <li>
            <details>
              <summary>
                <span class="quando">
                  {giorno(tratto.local.start)}, {tratto.local.start.slice(11, 16)}–{tratto.local.end.slice(11, 16)}
                </span>
                <span>Ascendente <span class="glifo-piccolo">{SIGN_GLYPH[tratto.ascendant]}</span> {SIGN_LABEL[tratto.ascendant]}</span>
                <span>
                  Luna <span class="glifo-piccolo">{SIGN_GLYPH[tratto.moon.sign]}</span>
                  {SIGN_LABEL[tratto.moon.sign]}, casa {tratto.moon.house}
                </span>
                <span class="tenue">non osservate {tratto.unmet.length} regole su {esito.rules.length - tratto.undetermined.length}</span>
              </summary>
              <ul>
                {#each tratto.unmet as regola (regola)}
                  <li>{regole.get(regola)?.text} <span class="tenue">(p. {regole.get(regola)?.page})</span></li>
                {/each}
              </ul>
            </details>
          </li>
        {/each}
      </ol>
    {/if}
    {#if esito.notComputed.length > 0}
      <p class="tenue">Il capitolo chiede anche, e qui non si calcola: {esito.notComputed.join('; ')}.</p>
    {/if}
  {/if}
</section>

<style>
  .ramesey {
    margin-top: 2rem;
  }

  .scelta {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    max-width: 24rem;
    margin: 1rem 0;
  }

  .tratti {
    margin: 1rem 0;
    padding: 0;
    list-style: none;
  }

  .tratti > li {
    border-bottom: 1px solid var(--linea);
  }

  .tratti summary {
    display: flex;
    flex-wrap: wrap;
    gap: 0.1rem 1.25rem;
    padding: 0.6rem 0;
    cursor: pointer;
  }

  .quando {
    min-width: 11.5rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .tratti ul {
    margin: 0 0 0.8rem;
    padding-left: 1.1rem;
  }
</style>
