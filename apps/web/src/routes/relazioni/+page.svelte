<script lang="ts">
  import type { CompositeChart, DavisonChart, NatalChart, Synastry } from '@dodicisegni/core';
  import type { Location } from '@dodicisegni/geo';
  import { onMount } from 'svelte';
  import { biRuotaSinastria, ruotaComposito, ruotaDavison, type LatoSinastria } from '@dodicisegni/ruota';
  import {
    chartParameters,
    fetchComposite,
    fetchDavison,
    fetchSynastry,
    fetchTavoleRelazione,
    parametriDellaRelazione,
    relationParameters,
    RequestError,
    stessaNascita,
    type DavisonOrbsInput,
  } from '#lib/api.js';
  import { emptyBirthInput, isComplete, missingBirthFields, type BirthInput } from '#lib/birth.js';
  import { birthStore } from '#lib/birth-store.svelte.js';
  import { scomparto, ricomincia } from '#lib/riposte.svelte.js';
  import { avvertenzeColTema } from '#lib/avvertenze.js';
  import { collegamentiRelazione } from '#lib/collegamenti.js';
  import BirthForm from '#lib/components/BirthForm.svelte';
  import CampiMancanti from '#lib/components/CampiMancanti.svelte';
  import ChartWheel from '#lib/components/ChartWheel.svelte';
  import CompositeTable from '#lib/components/CompositeTable.svelte';
  import DavisonTable from '#lib/components/DavisonTable.svelte';
  import LegendaElementi from '#lib/components/LegendaElementi.svelte';
  import LocationSearch from '#lib/components/LocationSearch.svelte';
  import Meta from '#lib/components/Meta.svelte';
  import ModuloPieghevole from '#lib/components/ModuloPieghevole.svelte';
  import Risultato from '#lib/components/Risultato.svelte';
  import SceltaFra from '#lib/components/SceltaFra.svelte';
  import StrumentiDisegno from '#lib/components/StrumentiDisegno.svelte';
  import StrumentiLettura from '#lib/components/StrumentiLettura.svelte';
  import SynastryTables from '#lib/components/SynastryTables.svelte';
  import { Evidenza } from '#lib/evidenza.svelte.js';

  // La prima nascita è quella condivisa con le altre sezioni; la seconda è di
  // questa pagina, e come la prima vive in memoria e basta.
  const primo = $derived(birthStore.value);
  let secondo = $state<BirthInput>(emptyBirthInput());
  /** Dove la coppia vive: dà le case del composito. Facoltativa. */
  let residenza = $state<Location | null>(null);
  let minorAspects = $state(false);
  /** Le orbite di Davison, coi predefiniti scelti dentro il suo testo. */
  let orbs = $state<DavisonOrbsInput>({ major: 3, luminaryBonus: 2, minor: 1.5 });

  let synastry = $state<Synastry | null>(null);
  /** I due temi natali, per la bi-ruota. */
  let temi = $state<[NatalChart, NatalChart] | null>(null);
  /** Quale tema sta al centro della bi-ruota: non ricalcola niente. */
  let dentro = $state<LatoSinastria>('primo');
  const evidenzaSinastria = new Evidenza();
  let disegnoSinastria = $state<SVGSVGElement | null>(null);
  const biRuota = $derived(synastry && temi ? biRuotaSinastria(temi[0], temi[1], synastry, dentro) : null);
  let composite = $state<CompositeChart | null>(null);
  const evidenzaComposito = new Evidenza();
  let disegnoComposito = $state<SVGSVGElement | null>(null);
  const figuraComposito = $derived(composite ? ruotaComposito(composite) : null);
  let davison = $state<DavisonChart | null>(null);
  const evidenzaDavison = new Evidenza();
  let disegnoDavison = $state<SVGSVGElement | null>(null);
  const figuraDavison = $derived(davison ? ruotaDavison(davison) : null);
  /**
   * Le scelte con cui sono state calcolate le tabelle a schermo: il prompt
   * rilegge quelle, non il modulo, che può essere già cambiato.
   */
  let calcolati = $state<{
    primo: BirthInput;
    secondo: BirthInput;
    residenza: Location | null;
    orbs: DavisonOrbsInput;
    minorAspects: boolean;
  } | null>(null);
  let etichette = $state<string[]>([]);
  let avvertenze = $state<string[]>([]);
  let loading = $state(false);
  let errorMessage = $state<string | null>(null);
  let aperto = $state(true);
  let ultima = 0;

  const canSubmit = $derived(isComplete(primo) && isComplete(secondo));
  const mancanti = $derived([
    ...missingBirthFields(primo).map((campo) => `${campo} (prima nascita)`),
    ...missingBirthFields(secondo).map((campo) => `${campo} (seconda nascita)`),
  ]);

  /**
   * Che cosa resta di questa pagina quando si va in un'altra sezione: ogni
   * variabile di stato, meno i caricamenti in corso, gli errori e i nodi del
   * disegno. Vedi `lib/riposte.svelte.ts`.
   */
  const raccogli = () => ({
    secondo, residenza, minorAspects, orbs, synastry, temi, dentro, composite, davison, calcolati,
    etichette, avvertenze, aperto,
  });

  function riprendi(riposto: ReturnType<typeof raccogli>): void {
    ({
      secondo, residenza, minorAspects, orbs, synastry, temi, dentro, composite, davison,
      calcolati, etichette, avvertenze, aperto,
    } = riposto);
  }

  const memoria = scomparto('relazioni', raccogli);

  onMount(() => {
    void (async () => {
      const riposto = memoria.riposto();
      if (!riposto) return;
      riprendi(riposto);
      // Altrove la prima nascita è cambiata: le figure si rifanno per quella
      // nuova, con le stesse scelte.
      if (!synastry || !calcolati) return;
      const prima = chartParameters(calcolati.primo, { houseSystem: 'placidus', minorAspects: false });
      if (!stessaNascita(primo, prima) && !(await calcola())) {
        synastry = null;
        composite = null;
        davison = null;
        aperto = true;
      }
    })();

    return () => {
      memoria.riponi();
      ultima += 1;
    };
  });

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (await calcola()) aperto = false;
  }

  async function calcola(): Promise<boolean> {
    if (!canSubmit) return false;
    const numero = ++ultima;
    loading = true;
    errorMessage = null;
    try {
      const scelte = {
        primo: $state.snapshot(primo),
        secondo: $state.snapshot(secondo),
        residenza: $state.snapshot(residenza),
        orbs: { ...orbs },
        minorAspects,
      };
      const parametri = relationParameters(primo, secondo, { houseSystem: 'placidus', minorAspects });
      const [s, c, d] = await Promise.all([
        fetchSynastry(parametri, orbs),
        fetchComposite(parametri, residenza),
        fetchDavison(parametri),
      ]);
      if (numero !== ultima) return false;
      synastry = s.synastry;
      temi = s.charts;
      composite = c.composite;
      davison = d.davison;
      calcolati = scelte;
      etichette = s.places.map((p, i) => p?.label ?? (i === 0 ? 'Prima nascita' : 'Seconda nascita'));
      avvertenze = [
        ...avvertenzeColTema(s.synastry.warnings, s.charts[0].warnings),
        ...c.composite.warnings.filter((voce) => !s.synastry.warnings.includes(voce)),
        ...[...d.davison.warnings, ...d.davison.chart.warnings].filter((voce) => !s.synastry.warnings.includes(voce)),
      ];
      return true;
    } catch (cause) {
      if (numero !== ultima) return false;
      errorMessage = cause instanceof RequestError ? cause.message : 'Calcolo non riuscito.';
      synastry = null;
      composite = null;
      davison = null;
      return false;
    } finally {
      if (numero === ultima) loading = false;
    }
  }
</script>

<Meta
  titolo="Relazioni"
  descrizione="Due temi a confronto: la sinastria di Tolomeo e di Davison, il composito dei punti medi di Hand e il tema di relazione di Davison."
/>

<h1 class="nascosto">Relazioni</h1>

<div class="cappello">
  <p>
    Due nascite a confronto, in due scuole tenute separate: Tolomeo guarda i luminari dei due
    temi per segno, e per l'amicizia anche l'Ascendente e la Parte di Fortuna
    (<em>Tetrabiblos</em> IV.5 e IV.7), Davison gli aspetti fra tutti i punti, con orbite
    strette che qui si possono cambiare (<em>Synastry</em>, 1983). Accanto, due figure della coppia:
    il composito dei punti medi di Hand (<em>Planets in Composite</em>, 1975) e il tema di relazione
    di Davison, il cielo del punto medio nel tempo e nel luogo delle due nascite.
  </p>
  <p>
    Il sito non dice se una relazione funzionerà, e non dà punteggi: mostra i rapporti fra i due
    cieli. Come si calcolano <a href="/metodo#composito">il composito</a> e <a href="/metodo#davison">il tema di Davison</a>.
  </p>
</div>

<ModuloPieghevole
  bind:aperto
  etichetta="Due nascite e opzioni"
  chiudibile={synastry !== null}
  onsubmit={submit}
  onnuova={() => void ricomincia('relazioni')}
>
  {#snippet dettagli()}
    <section class="fascia" aria-labelledby="titolo-primo">
      <h2 class="titolo-fascia" id="titolo-primo">Prima nascita (I)</h2>
      <BirthForm bind:value={birthStore.value} />
    </section>

    <section class="fascia" aria-labelledby="titolo-secondo">
      <h2 class="titolo-fascia" id="titolo-secondo">Seconda nascita (II)</h2>
      <BirthForm bind:value={secondo} prefisso="secondo-" />
    </section>

    <section class="fascia" aria-labelledby="titolo-opzioni">
      <h2 class="titolo-fascia" id="titolo-opzioni">Opzioni</h2>
      <div class="opzioni">
        <LocationSearch
          selected={residenza}
          onselect={(location) => (residenza = location)}
          label="Dove vive la coppia (facoltativo, per le case del composito)"
          id="residenza"
        />
        <div class="campo">
          <label for="orbita-maggiori">Orbita dei maggiori</label>
          <input id="orbita-maggiori" type="number" min="0" max="15" step="0.5" placeholder="3" bind:value={orbs.major} />
        </div>
        <div class="campo">
          <label for="orbita-luminari">In più coi luminari</label>
          <input id="orbita-luminari" type="number" min="0" max="15" step="0.5" placeholder="2" bind:value={orbs.luminaryBonus} />
        </div>
        <div class="campo">
          <label for="orbita-minori">Orbita dei minori</label>
          <input id="orbita-minori" type="number" min="0" max="15" step="0.5" placeholder="1.5" bind:value={orbs.minor} />
        </div>
        <div class="casella">
          <label class="interruttore">
            <input type="checkbox" bind:checked={minorAspects} />
            <span>Aspetti minori di Davison</span>
          </label>
        </div>
      </div>
      <p class="nota">
        Davison: «about two or three degrees» ai maggiori, «a degree or two more» coi luminari, un
        grado e mezzo ai minori: un campo vuoto vale questi. Cambiarle è una scelta di chi consulta, e il risultato lo dice.
      </p>
    </section>

    <button
      type="submit"
      class="invia"
      disabled={!canSubmit || loading}
      aria-describedby={mancanti.length > 0 ? 'mancanti-relazioni' : undefined}
    >
      {loading ? 'Calcolo…' : 'Confronta i due temi'}
    </button>
    <CampiMancanti campi={mancanti} id="mancanti-relazioni" />
  {/snippet}
</ModuloPieghevole>

{#if errorMessage}
  <p class="errore" role="alert">{errorMessage}</p>
{/if}

{#if synastry && composite && davison}
  <Risultato titolo={etichette.join(' e ')} meta="I è la prima nascita, II la seconda" {avvertenze}>
    {#if calcolati}
      {@const c = calcolati}
      {@const parametri = () =>
        parametriDellaRelazione(
          c.primo,
          c.secondo,
          { houseSystem: 'placidus', minorAspects: c.minorAspects },
          c.orbs,
          c.residenza,
        )}
      <StrumentiLettura
        relazione={() => fetchTavoleRelazione(parametri())}
        collegamenti={(origine) => collegamentiRelazione(origine, parametri())}
      />
    {/if}
    {#if biRuota}
      <section class="disegno" aria-labelledby="titolo-biruota">
        <h3 class="titolo-sezione" id="titolo-biruota">Davison: la bi-ruota della sinastria</h3>
        <ChartWheel
          chart={biRuota.chart}
          anello={biRuota.anello}
          label={biRuota.label}
          evidenza={evidenzaSinastria}
          bind:elemento={disegnoSinastria}
        />
        <SceltaFra
          bind:valore={dentro}
          etichetta="Il tema al centro"
          voci={[
            { valore: 'primo', testo: 'I al centro' },
            { valore: 'secondo', testo: 'II al centro' },
          ]}
        />
        <LegendaElementi />
        <StrumentiDisegno
          svg={disegnoSinastria}
          evidenza={evidenzaSinastria}
          nome={['sinastria', ...etichette, dentro === 'primo' ? 'I al centro' : 'II al centro']}
        />
        <p class="suggerimento">
          Il disegno è nostro: Davison consiglia di mettere i pianeti dell'altro in un anello esterno
          (p. 159), ma disegna i due temi in due ruote separate. I dati sono suoi:
          al centro gli aspetti fra i due temi con le sue orbite, e i corpi di fuori nelle case di chi
          sta dentro. I luminari di Tolomeo stanno nella loro tabella. Il disegno non porta le
          avvertenze.
        </p>
      </section>
    {/if}
    <SynastryTables {synastry} />
    {#if figuraComposito}
      <section class="disegno" aria-labelledby="titolo-ruota-composito">
        <h3 class="titolo-sezione" id="titolo-ruota-composito">La ruota del composito di Hand</h3>
        <ChartWheel
          chart={figuraComposito.chart}
          punti={figuraComposito.punti}
          orientamento="cuspide"
          label={figuraComposito.label}
          evidenza={evidenzaComposito}
          bind:elemento={disegnoComposito}
        />
        <LegendaElementi />
        <StrumentiDisegno
          svg={disegnoComposito}
          evidenza={evidenzaComposito}
          nome={['composito', ...etichette]}
          stampa={false}
        />
        <p class="suggerimento">
          Come la disegna Hand (Figure 4, p. 18): la cuspide della prima a sinistra, che non è
          l'Ascendente, e l'Ascendente composito come punto, AC. Oltre i 150° i punti medi sono due,
          N il più vicino e F il più lontano, come Hand segna gli Ascendenti a p. 54. Senza la
          residenza non ci sono case. Le cuspidi dal Medio Cielo lontano e le avvertenze stanno nella
          tabella.
        </p>
      </section>
    {/if}
    <CompositeTable {composite} />
    {#if figuraDavison}
      <section class="disegno" aria-labelledby="titolo-ruota-davison">
        <h3 class="titolo-sezione" id="titolo-ruota-davison">La ruota del tema di Davison</h3>
        <ChartWheel
          chart={figuraDavison.chart}
          label={figuraDavison.label}
          evidenza={evidenzaDavison}
          bind:elemento={disegnoDavison}
        />
        <LegendaElementi />
        <StrumentiDisegno
          svg={disegnoDavison}
          evidenza={evidenzaDavison}
          nome={['davison', ...etichette]}
          stampa={false}
        />
        <p class="suggerimento">
          Davison disegna il tema di relazione come una natale (pp. 264 e 290). I passi del metodo e
          le avvertenze stanno nella tabella.
        </p>
      </section>
    {/if}
    <DavisonTable {davison} evidenza={evidenzaDavison} />
  </Risultato>
{/if}

<style>
  .opzioni {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
    gap: 0.75rem 1.25rem;
    align-items: end;
  }

  .opzioni input[type='number'] {
    width: 6rem;
  }

  /* La casella non ha etichetta sopra: scende all'altezza dei campi accanto. */
  .casella {
    padding-bottom: 0.6rem;
  }

  .nota {
    margin: 0.5rem 0 0;
  }

  .disegno {
    max-width: 38rem;
  }
</style>
