<script lang="ts">
  import { Corsa } from '#lib/corsa.js';
  import type {
    AyanamsaId,
    HouseSystem,
    NatalChart,
    OrbConventionInfo,
    TransitChart,
    TransitPassage,
    Zodiac,
  } from '@dodicisegni/core';
  import type { Location } from '@dodicisegni/geo';
  import { onMount } from 'svelte';
  import {
    fetchLocation,
    fetchPassages,
    fetchTavoleTransiti,
    fetchTransits,
    passageParameters,
    RequestError,
    stessaNascita,
    transitParameters,
  } from '#lib/api.js';
  import { birthFromParameters, isComplete, missingBirthFields } from '#lib/birth.js';
  import { houseSystemOrDefault } from '#lib/house-systems.js';
  import { ayanamsaOrDefault, siderale, zodiacOrDefault } from '#lib/zodiacs.js';
  import { Evidenza } from '#lib/evidenza.svelte.js';
  import { birthStore } from '#lib/birth-store.svelte.js';
  import AngleTable from '#lib/components/AngleTable.svelte';
  import BirthForm from '#lib/components/BirthForm.svelte';
  import BodyTable from '#lib/components/BodyTable.svelte';
  import ChartSettings from '#lib/components/ChartSettings.svelte';
  import ChartWheel from '#lib/components/ChartWheel.svelte';
  import CampiMancanti from '#lib/components/CampiMancanti.svelte';
  import LocationSearch from '#lib/components/LocationSearch.svelte';
  import DistributionTable from '#lib/components/DistributionTable.svelte';
  import LegendaElementi from '#lib/components/LegendaElementi.svelte';
  import Meta from '#lib/components/Meta.svelte';
  import ModuloPieghevole from '#lib/components/ModuloPieghevole.svelte';
  import MomentFields from '#lib/components/MomentFields.svelte';
  import PassageTable from '#lib/components/PassageTable.svelte';
  import Risultato from '#lib/components/Risultato.svelte';
  import StrumentiDisegno from '#lib/components/StrumentiDisegno.svelte';
  import StrumentiLettura from '#lib/components/StrumentiLettura.svelte';
  import TransitAspectTable from '#lib/components/TransitAspectTable.svelte';
  import { avvertenzeColTema } from '#lib/avvertenze.js';
  import { collegamentiTransiti } from '#lib/collegamenti.js';
  import type { ParametriTransiti } from '@dodicisegni/lettura';
  import { orologioLetto } from '#lib/orologi.js';
  import { isCompleteMoment, nowMoment, stessoIstante, type MomentInput } from '#lib/moment.js';
  import { scomparto, ricomincia } from '#lib/riposte.svelte.js';

  // La stessa nascita del tema e dell'elezione: si scrive una volta sola.
  const birth = $derived(birthStore.value);
  const inizio = nowMoment();
  let transit = $state(inizio);
  /** L'istante messo dalla pagina e non da chi guarda; `null` se è stato scelto. */
  let proposto: MomentInput | null = { ...inizio };
  /**
   * Il luogo da cui si guarda il transito, che può non esserci.
   *
   * Non è quello di nascita e non lo eredita: chi guarda i propri transiti da
   * dove vive adesso troverebbe compilata una città in cui non è, e il campo
   * vuoto è l'unico modo di non decidere al posto suo.
   */
  let transitLocation = $state<Location | null>(null);
  let houseSystem = $state<HouseSystem>('placidus');
  let minorAspects = $state(false);
  let zodiac = $state<Zodiac>('tropicale');
  let ayanamsa = $state<AyanamsaId>('lahiri');

  /**
   * Le condizioni del tema su cui i transiti si leggono.
   *
   * Lo zodiaco sta qui e non fra le opzioni del transito perché è del tema:
   * i transitanti lo ereditano da lui, che è l'unico modo di non poterlo
   * contraddire.
   */
  const opzioniTema = $derived({ houseSystem, minorAspects, zodiac, ayanamsa });

  let chart = $state<NatalChart | null>(null);
  let transits = $state<TransitChart | null>(null);
  let placeLabel = $state<string | null>(null);
  let transitPlaceLabel = $state<string | null>(null);
  let loading = $state(false);
  let errorMessage = $state<string | null>(null);
  const evidenza = new Evidenza();
  /** Il nodo della ruota, che gli strumenti devono avere in mano per salvarla. */
  let disegno = $state<SVGSVGElement | null>(null);

  /**
   * Se il modulo mostri anche il resto di sé.
   *
   * Aperto all'inizio: senza una nascita non c'è niente da calcolare, e la
   * nascita sta fra i dettagli.
   */
  let aperto = $state(true);

  /** Il calendario è una seconda richiesta: costa, e non tutti lo vogliono. */
  const MESI = 12;
  let passages = $state<TransitPassage[] | null>(null);
  let loadingPassages = $state(false);
  let passagesError = $state<string | null>(null);
  let passagesWarnings = $state<string[]>([]);
  let passagesOrbite = $state<OrbConventionInfo | undefined>(undefined);

  const canSubmit = $derived(isComplete(birth) && isCompleteMoment(transit));
  /* Due moduli in uno: la nascita e l'istante da confrontarle. */
  const mancanti = $derived([
    ...missingBirthFields(birth),
    ...(isCompleteMoment(transit) ? [] : ['il giorno del transito']),
  ]);

  /**
   * Il numero dell'ultima richiesta partita.
   *
   * Le frecce del passo si premono in fretta, e le risposte non tornano
   * nell'ordine in cui sono state chieste: senza confrontare il numero, quella
   * di un istante già superato arriverebbe dopo e si prenderebbe lo schermo.
   */
  let ultima = 0;
  /**
   * I parametri di ciò che è a schermo. Il link si compone da questi e non dal
   * modulo: chi cambia una data senza ricalcolare copierebbe l'indirizzo di
   * un'altra nascita sotto il tema vecchio.
   */
  let mostrati = $state<URLSearchParams | null>(null);

  /**
   * I parametri delle tavole dell'ultimo prompt copiato, per i suoi indirizzi:
   * li fissa la richiesta delle tavole, che sceglie quanti mesi di passaggi
   * portare. Non è stato della pagina, e nessuno lo mostra.
   */
  let parametriDelPrompt: ParametriTransiti | undefined;

  /**
   * A quali condizioni è stato calcolato il quadro che si sta guardando.
   *
   * Sono due istanti e non uno — quello dei transiti e quello della nascita —
   * ed è la sola riga che li tenga insieme: chi sfoglia con le frecce vede
   * cambiare il primo e restare fermo il secondo.
   */
  function condizioni(natale: NatalChart, quadro: TransitChart): string {
    const ora = quadro.time.timeKnown ? ` alle ${quadro.input.time}` : ' (mezzogiorno)';
    const ut = quadro.time.utc.replace('T', ' ').replace('Z', '');
    const nascita = natale.time.timeKnown
      ? ` alle ${natale.input.time} (${orologioLetto(natale.time, natale.input.timezone)})`
      : ' (ora ignota)';
    const caseNatali = natale.houses.length > 0 ? ` · case ${natale.houseSystem}` : '';
    const zodiaco = quadro.ayanamsa ? ` · ${siderale(quadro.ayanamsa)}` : '';
    const da = transitPlaceLabel ? ` · guardato da ${transitPlaceLabel}` : '';
    return (
      `Transiti del ${quadro.input.date}${ora} · ${quadro.input.timezone} · UT ${ut}` +
      ` · su nascita del ${natale.input.date}${nascita}${caseNatali}${zodiaco}` +
      ` · effemeridi ${quadro.ephemerisMode}${da}`
    );
  }

  /**
   * Che cosa resta di questa pagina quando si va in un'altra sezione: ogni
   * variabile di stato, meno i caricamenti in corso, gli errori e i nodi del
   * disegno. Vedi `lib/riposte.svelte.ts`.
   */
  const raccogli = () => ({
    transit, transitLocation, houseSystem, minorAspects, zodiac, ayanamsa, chart, transits,
    placeLabel, transitPlaceLabel, aperto, passages, passagesWarnings, passagesOrbite, mostrati,
    scelto: !proposto || !stessoIstante(transit, proposto),
    query,
  });

  function riprendi(riposto: ReturnType<typeof raccogli>): void {
    ({
      transit, transitLocation, houseSystem, minorAspects, zodiac, ayanamsa, chart, transits,
      placeLabel, transitPlaceLabel, aperto, passages, passagesWarnings, passagesOrbite, mostrati,
    } = riposto);
  }

  const memoria = scomparto('transiti', raccogli);
  /** Falso dopo l'uscita: una risposta in ritardo non tocca più niente. */
  let viva = true;
  /** La query con cui la pagina è arrivata: dice se, tornando, l'indirizzo è lo stesso. */
  let query = '';

  /**
   * Anche questa pagina **legge** il proprio indirizzo ma non lo scrive mai:
   * dentro c'è una data di nascita. Vale la stessa ragione del tema, e il
   * collegamento si compone dal pulsante «copia link».
   */
  onMount(() => {
    query = location.search;
    void (async () => {
      const parametri = new URLSearchParams(location.search);
      const riposto = memoria.riposto();
      const stessa = riposto?.mostrati ? stessaNascita(birth, riposto.mostrati) : false;
      // Un indirizzo coi parametri vince su ciò che si era riposto, salvo che
      // sia lo stesso da cui si era usciti, con la stessa nascita.
      if (
        riposto &&
        (!parametri.get('date') || (riposto.chart && riposto.query === location.search && stessa))
      ) {
        riprendi(riposto);
        // Senza una figura, l'istante proposto e mai toccato è quello di adesso.
        if (chart || riposto.scelto) proposto = null;
        else {
          transit = nowMoment(new Date(), transit.timezone);
          proposto = { ...transit };
        }
        // Altrove la nascita è cambiata: la figura si rifà per quella nuova,
        // con le stesse convenzioni, o sotto il modulo di una persona
        // resterebbe la carta di un'altra.
        if (chart && !stessa && !(await calcola())) {
          chart = null;
          transits = null;
          aperto = true;
        }
        return;
      }
      if (!parametri.get('date')) return;

      const id = Number(parametri.get('locationId'));
      const luogo = Number.isInteger(id) && id > 0 ? await fetchLocation(id) : null;
      if (!luogo || !viva) return;

      birthStore.value = birthFromParameters(parametri, luogo);
      houseSystem = houseSystemOrDefault(parametri.get('houseSystem'));
      minorAspects = parametri.get('minorAspects') === 'true';
      zodiac = zodiacOrDefault(parametri.get('zodiac'));
      ayanamsa = ayanamsaOrDefault(parametri.get('ayanamsa'));

      const luogoTransito = Number(parametri.get('transitLocationId'));
      if (Number.isInteger(luogoTransito) && luogoTransito > 0) {
        transitLocation = await fetchLocation(luogoTransito);
      }

      const transitDate = parametri.get('transitDate');
      if (transitDate) {
        proposto = null;
        transit = {
          date: transitDate,
          time: parametri.get('transitTime') ?? '',
          timezone: parametri.get('transitTimezone') || transitLocation?.timezone || nowMoment().timezone,
        };
      }

      if (await calcola()) aperto = false;
    })();

    return () => {
      memoria.riponi();
      viva = false;
      ultima += 1;
      corsaPassaggi.ferma();
    };
  });

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    // Premere «Calcola» vuol dire «ho finito di impostare»: il modulo si
    // ritira e lascia lo schermo al risultato. Se il calcolo fallisce resta
    // aperto, perché la cosa da correggere sta dentro i dettagli.
    if (await calcola()) aperto = false;
  }

  /**
   * Il passo ricalcola con quello che c'è nel modulo in quel momento, nascita
   * compresa: una freccia è un invio come un altro, e non congela il modulo.
   *
   * Restituisce `true` se il quadro a schermo è quello che questa chiamata ha
   * chiesto — e non quello di una richiesta più recente che l'ha scavalcata.
   */
  async function calcola(): Promise<boolean> {
    if (!viva || !canSubmit) return false;

    const richiesta = ++ultima;
    loading = true;
    errorMessage = null;

    try {
      const parametri = transitParameters(birth, opzioniTema, transit, transitLocation);
      const body = await fetchTransits(parametri);
      if (richiesta !== ultima) return false;
      mostrati = parametri;
      chart = body.chart;
      transits = body.transits;
      placeLabel = body.place?.label ?? null;
      transitPlaceLabel = body.transitPlace?.label ?? null;
      // Il calendario riguardava l'istante precedente: si ricomincia da capo.
      dimenticaPassaggi();
      return true;
    } catch (cause) {
      if (richiesta !== ultima) return false;
      errorMessage =
        cause instanceof RequestError ? cause.message : 'Calcolo dei transiti non riuscito.';
      chart = null;
      transits = null;
      return false;
    } finally {
      if (richiesta === ultima) loading = false;
    }
  }

  /**
   * Scegliere un luogo per il transito sposta anche l'orologio.
   *
   * «Le nove» in un campo accanto al nome di una città sono le nove di lì: se
   * il fuso restasse quello di chi guarda, l'istante calcolato sarebbe un
   * altro, e la differenza — fino a mezzo giro di Ascendente — non si vedrebbe
   * da nessuna parte. Il fuso resta scritto sotto i campi dell'istante, che
   * così lo mostra cambiare.
   */
  function selectTransitLocation(location: Location | null): void {
    transitLocation = location;
    // Tolto il luogo si torna all'orologio di chi guarda, che è il fuso da cui
    // la pagina era partita. Data e ora restano quelle impostate.
    transit = { ...transit, timezone: location?.timezone ?? nowMoment().timezone };
  }

  /** Una ricerca dei passaggi alla volta: vedi `lib/corsa.ts`. */
  const corsaPassaggi = new Corsa();

  /** Via il calendario dell'istante di prima, anche quello ancora in arrivo. */
  function dimenticaPassaggi(): void {
    corsaPassaggi.ferma();
    passages = null;
    passagesError = null;
    loadingPassages = false;
  }

  async function loadPassages(): Promise<void> {
    // Del quadro a schermo e non del modulo, che può essere già cambiato.
    if (!mostrati) return;
    const segnale = corsaPassaggi.parti();
    loadingPassages = true;
    passagesError = null;

    try {
      const body = await fetchPassages(
        passageParameters(mostrati, MESI),
        segnale,
      );
      if (segnale.aborted) return;
      passages = body.passages;
      passagesWarnings = body.warnings;
      passagesOrbite = body.orbConvention;
    } catch (cause) {
      if (segnale.aborted) return;
      passagesError =
        cause instanceof RequestError ? cause.message : 'Ricerca dei passaggi non riuscita.';
    } finally {
      if (!segnale.aborted) loadingPassages = false;
    }
  }
</script>

<Meta
  titolo="Transiti"
  descrizione="Con un tema di nascita: quali pianeti lo stanno toccando in un dato momento, e con quale aspetto."
/>

<!-- Il titolo lo dice già il menù, che segna la sezione in cui ci si trova.
     Resta però scritto: chi naviga per intestazioni deve poter partire da una. -->
<h1 class="nascosto">Transiti</h1>

<div class="cappello">
  <p>
    I transiti mettono il cielo di un momento a confronto con un tema di
    nascita: quali pianeti stanno toccando adesso i punti della carta, e con
    quale aspetto.
  </p>
  <p>
    Accanto al quadro c'è il calendario dei passaggi, con l'ora esatta in cui
    ogni aspetto si perfeziona. Le orbite qui sono più strette che nel tema
    natale:
    <a href="/metodo#aspetti">perché i transiti vogliono orbite strette</a>.
  </p>
</div>

<ModuloPieghevole
  bind:aperto
  etichetta="Nascita e opzioni"
  chiudibile={chart !== null && transits !== null}
  onsubmit={submit}
  onnuova={() => void ricomincia('transiti')}
>
  {#snippet striscia()}
    <MomentFields
      bind:value={transit}
      what="del transito"
      id="transito"
      onstep={calcola}
      onadesso={() => (proposto = { ...transit })}
      compact={!aperto}
    />
  {/snippet}

  {#snippet dettagli()}
    <!-- Il luogo del transito sta col momento, che è la striscia qui sopra:
         è del transito, non della nascita. Prima stava in fondo, separato da
         giorno e ora da tutti i campi della nascita. -->
    <div class="luogo-transito">
      <LocationSearch
        selected={transitLocation}
        onselect={selectTransitLocation}
        label="Luogo del transito (facoltativo)"
        id="luogo-transito"
      />

      <p class="nota">
        {#if transitLocation === null}
          Senza, i transiti cadono nelle case di nascita. Con, si aggiungono
          Ascendente, Medio Cielo e case dell'istante visti da lì.
        {:else}
          L'ora del transito si legge adesso sull'orologio di {transitLocation.name}.
          Le case natali non cambiano: quelle dell'istante si affiancano.
        {/if}
      </p>
    </div>

    <section class="fascia" aria-labelledby="titolo-nascita">
      <h2 class="titolo-fascia" id="titolo-nascita">Nascita</h2>
      <BirthForm bind:value={birthStore.value} />
    </section>

    <div class="fascia">
      <ChartSettings
        bind:houseSystem
        bind:minorAspects
        bind:zodiac
        bind:ayanamsa
        housesDisabled={birth.timeUnknown}
      />
    </div>

    <button
      type="submit"
      class="invia"
      disabled={!canSubmit || loading}
      aria-describedby={mancanti.length > 0 ? 'mancanti-transiti' : undefined}
    >
      {loading ? 'Calcolo…' : 'Calcola i transiti'}
    </button>
    <CampiMancanti campi={mancanti} id="mancanti-transiti" />
  {/snippet}
</ModuloPieghevole>

{#if errorMessage}
  <p class="errore" role="alert">{errorMessage}</p>
{/if}

{#if chart && transits}
  <Risultato
    titolo={placeLabel ?? 'Transiti'}
    meta={condizioni(chart, transits)}
    avvertenze={avvertenzeColTema(transits.warnings, chart.warnings)}
  >
    <div class="griglia">
      <div class="ruota">
        <ChartWheel {chart} {transits} {evidenza} bind:elemento={disegno} />
        <LegendaElementi />
        <StrumentiDisegno
          svg={disegno}
          {evidenza}
          nome={['transiti', placeLabel, transits.input.date]}
          link={() => mostrati ?? transitParameters(birth, opzioniTema, transit, transitLocation)}
        />
      </div>

      <div class="tabelle">
        <!-- Le istruzioni sono tropicali, come Hand e Lilly: su un quadro siderale
             darebbero una lettura sbagliata di quasi un segno. -->
        {#if mostrati && !transits.ayanamsa}
          {@const p = mostrati}
          <StrumentiLettura
            transiti={async () => {
              const { tavole, parametri } = await fetchTavoleTransiti(p);
              parametriDelPrompt = parametri;
              return tavole;
            }}
            collegamenti={(origine) => parametriDelPrompt && collegamentiTransiti(origine, parametriDelPrompt)}
          />
        {/if}
        <TransitAspectTable aspects={transits.aspects} {evidenza} orbite={transits.orbConvention} />

        <BodyTable
          bodies={transits.transiting}
          title="In transito"
          houseTitle="Casa natale"
          {evidenza}
        />

        {#if transits.angles}
          <AngleTable
            angles={transits.angles}
            houses={transits.houses}
            title="Assi e cuspidi dell'istante"
          />
        {/if}

        <BodyTable
          bodies={chart.bodies}
          partOfFortune={chart.partOfFortune}
          title="Tema di nascita"
          {evidenza}
        />

        <!-- Del tema e non dei transitanti: la distribuzione di un istante è
             la stessa per chiunque lo guardi, e in una pagina che confronta un
             cielo con una nascita quella che dice qualcosa è la seconda. Chi
             vuole l'altra la trova sotto Cielo. -->
        <!-- La guardia non è pedanteria: `/api/chart` si fa memorizzare per un
             giorno, e una risposta in cache può venire da una versione
             dell'applicazione precedente a questo campo. Senza, chi ha usato il
             sito ieri troverebbe oggi una pagina bianca invece di un tema — che
             è il contrario del fallimento parziale che il progetto si è dato. -->
        {#if chart.distribution}
          <DistributionTable distribution={chart.distribution} title="Distribuzione della nascita" />
        {/if}
      </div>
    </div>

    <section class="passaggi">
      {#if passages}
        <PassageTable {passages} title="Passaggi esatti nei dodici mesi" orbite={passagesOrbite} />
        {#each passagesWarnings.filter((voce) => !transits?.warnings.includes(voce)) as voce, i (i)}
          <p class="suggerimento">{voce}</p>
        {/each}
        <p class="suggerimento">
          Il momento in cui ogni aspetto diventa esatto, e la finestra in cui resta
          entro l'orbita. Un pianeta lento che retrograda torna sullo stesso punto
          due o tre volte: sono lo stesso periodo, non fatti distinti. La Luna è
          esclusa: da sola perfezionerebbe qualche migliaio di aspetti all'anno.
        </p>
      {:else}
        <button type="button" class="secondario" onclick={loadPassages} disabled={loadingPassages}>
          {loadingPassages ? 'Cerco…' : `Quando diventano esatti? Cerca i prossimi ${MESI} mesi`}
        </button>
      {/if}

      {#if passagesError}
        <p class="errore" role="alert">{passagesError}</p>
      {/if}
    </section>
  </Risultato>
{/if}

<style>
  /* Il luogo del transito non appartiene alla nascita: una riga lo separa dal
     modulo che sta sopra, perché scritti di seguito sembrerebbero lo stesso posto. */
  /* Il luogo e la sua nota in riga: il campo ha la larghezza di un campo,
     non di tutto il modulo, e la nota usa lo spazio accanto. */
  .luogo-transito {
    display: grid;
    /* Mai più larga del riquadro: 18rem fissi, a 320 punti, facevano scorrere la
       pagina di lato. */
    grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));
    gap: 0.5rem 1.25rem;
    align-items: end;
  }

  .luogo-transito .nota {
    margin: 0;
    padding-bottom: 0.15rem;
  }

  .passaggi {
    display: block;
    margin-top: 2.5rem;
    padding-top: 1.75rem;
    border-top: 1px solid var(--linea);
  }
</style>
