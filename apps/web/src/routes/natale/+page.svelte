<script lang="ts">
  import { orologioLetto } from '#lib/orologi.js';
  import type {
    AyanamsaId,
    HouseSystem,
    NatalChart,
    NatalOrbConvention,
    PlacidusProgression,
    PlacidusSecondary,
    PrimaryDirections,
    Zodiac,
  } from '@dodicisegni/core';
  import { figuraNatale } from '@dodicisegni/ruota';
  import { onMount } from 'svelte';
  import {
    chartParameters,
    directionParameters,
    fetchChart,
    fetchChartCompact,
    fetchDirections,
    fetchPlacidusProgression,
    fetchPlacidusSecondary,
    placidusParameters,
    fetchLocation,
    RequestError,
    stessaNascita,
  } from '#lib/api.js';
  import { Corsa } from '#lib/corsa.js';
  import PrimaryDirectionsTable from '#lib/components/PrimaryDirectionsTable.svelte';
  import PlacidusTable from '#lib/components/PlacidusTable.svelte';
  import { nowMoment } from '#lib/moment.js';
  import { scomparto, ricomincia } from '#lib/riposte.svelte.js';
  import { birthFromParameters, isComplete, missingBirthFields } from '#lib/birth.js';
  import { Evidenza } from '#lib/evidenza.svelte.js';
  import { houseSystemOrDefault } from '#lib/house-systems.js';
  import { orbConventionOrDefault } from '#lib/orbite.js';
  import { dignitySchoolOrNone, type DignitySchoolChoice } from '#lib/scuole-dignita.js';
  import { ayanamsaOrDefault, siderale, zodiacOrDefault } from '#lib/zodiacs.js';
  import { birthStore } from '#lib/birth-store.svelte.js';
  import AngleTable from '#lib/components/AngleTable.svelte';
  import AspectTable from '#lib/components/AspectTable.svelte';
  import BirthForm from '#lib/components/BirthForm.svelte';
  import BodyTable from '#lib/components/BodyTable.svelte';
  import ChartSettings from '#lib/components/ChartSettings.svelte';
  import ChartWheel from '#lib/components/ChartWheel.svelte';
  import CampiMancanti from '#lib/components/CampiMancanti.svelte';
  import LillyConditionsTable from '#lib/components/LillyConditionsTable.svelte';
  import DignityTable from '#lib/components/DignityTable.svelte';
  import FiguraLilly from '#lib/components/FiguraLilly.svelte';
  import DistributionTable from '#lib/components/DistributionTable.svelte';
  import LegendaElementi from '#lib/components/LegendaElementi.svelte';
  import Meta from '#lib/components/Meta.svelte';
  import ModuloPieghevole from '#lib/components/ModuloPieghevole.svelte';
  import Risultato from '#lib/components/Risultato.svelte';
  import SceltaAntiscia from '#lib/components/SceltaAntiscia.svelte';
  import SceltaDisegno from '#lib/components/SceltaDisegno.svelte';
  import StrumentiLettura from '#lib/components/StrumentiLettura.svelte';
  import { collegamentiNatale } from '#lib/collegamenti.js';
  import StrumentiDisegno from '#lib/components/StrumentiDisegno.svelte';

  // La nascita non è di questa pagina: chi la scrive qui la ritrova nei
  // transiti e nell'elezione, e viceversa.
  const birth = $derived(birthStore.value);
  let houseSystem = $state<HouseSystem>('placidus');
  let minorAspects = $state(false);
  let zodiac = $state<Zodiac>('tropicale');
  let ayanamsa = $state<AyanamsaId>('lahiri');
  let dignitySchool = $state<DignitySchoolChoice>('');
  let orbConvention = $state<NatalOrbConvention>('greene');

  /**
   * Le condizioni con cui questa pagina chiede il tema.
   *
   * Servono in tre posti — il calcolo, il collegamento da copiare, il prompt
   * di lettura — e devono essere le stesse in tutti e tre: un indirizzo
   * condiviso che ricalcolasse un tema diverso da quello a schermo sarebbe il
   * peggiore dei difetti, perché non si vede.
   */
  const opzioniTema = $derived({
    houseSystem,
    minorAspects,
    zodiac,
    ayanamsa,
    orbConvention,
    // Solo nel tropicale: nel siderale la rotta rifiuterebbe la scuola, e il
    // menù lì non compare.
    ...(dignitySchool && zodiac === 'tropicale' ? { dignitySchool } : {}),
  });

  let chart = $state<NatalChart | null>(null);
  let placeLabel = $state<string | null>(null);
  let loading = $state(false);
  let errorMessage = $state<string | null>(null);
  const evidenza = new Evidenza();
  /** Il nodo della ruota, che gli strumenti devono avere in mano per salvarla. */
  let disegno = $state<SVGSVGElement | null>(null);

  /**
   * Il disegno scelto. La figura si offre solo con la scuola di Lilly e con le
   * case: cambiando scuola si torna alla ruota da sé, senza perdere la scelta.
   */
  let quale = $state<'ruota' | 'figura'>('ruota');
  let antiscia = $state(false);
  const conFigura = $derived(chart?.dignities?.lilly !== undefined && chart.houses.length === 12);
  const figura = $derived(chart && conFigura && quale === 'figura' ? figuraNatale(chart) : null);

  /**
   * Se il modulo mostri anche il resto di sé.
   *
   * Aperto all'inizio: senza una nascita non c'è niente da calcolare, e la
   * nascita sta fra i dettagli.
   */
  let aperto = $state(true);

  const canSubmit = $derived(isComplete(birth));
  const mancanti = $derived(missingBirthFields(birth));

  /**
   * Il numero dell'ultima richiesta partita.
   *
   * Il sistema di case si cambia dalla striscia guardando il tema, e due
   * scelte ravvicinate non tornano nell'ordine in cui sono state chieste:
   * senza confrontare il numero, quella già superata arriverebbe dopo e si
   * prenderebbe lo schermo.
   */
  let ultima = 0;
  /**
   * I parametri di ciò che è a schermo. Link e lettura si compongono da questi
   * e non dal modulo: chi cambia una data senza ricalcolare copierebbe
   * l'indirizzo, o il prompt, di un'altra nascita sotto il tema vecchio.
   */
  let mostrati = $state<URLSearchParams | null>(null);

  /** `true` se il tema a schermo è quello che questa chiamata ha chiesto. */
  async function calcola(): Promise<boolean> {
    if (!viva || !canSubmit) return false;

    const richiesta = ++ultima;
    loading = true;
    errorMessage = null;

    try {
      const parametri = chartParameters(birth, opzioniTema);
      const body = await fetchChart(parametri);
      if (richiesta !== ultima) return false;
      mostrati = parametri;
      chart = body.chart;
      dimenticaDirezioni();
      placeLabel = body.place?.label ?? null;
      return true;
    } catch (cause) {
      if (richiesta !== ultima) return false;
      errorMessage = cause instanceof RequestError ? cause.message : 'Calcolo non riuscito.';
      chart = null;
      return false;
    } finally {
      if (richiesta === ultima) loading = false;
    }
  }

  /**
   * Le direzioni primarie di Lilly del tema a schermo: una seconda richiesta,
   * come il calendario dei transiti, perché non tutti la vogliono. Solo nel
   * tropicale e con l'ora, che dà gli angoli da dirigere.
   */
  const ARCO_DIREZIONI = 90;
  let direzioni = $state<PrimaryDirections | null>(null);
  let loadingDirezioni = $state(false);
  let direzioniError = $state<string | null>(null);
  const corsaDirezioni = new Corsa();

  function dimenticaDirezioni(): void {
    corsaDirezioni.ferma();
    direzioni = null;
    direzioniError = null;
    loadingDirezioni = false;
    corsaPlacido.ferma();
    placido = null;
    placidoError = null;
    loadingPlacido = false;
  }

  /** Le secondarie e le progressioni di Placido al giorno di oggi: un'altra richiesta a parte. */
  let placido = $state<{ secondary: PlacidusSecondary; progression: PlacidusProgression } | null>(null);
  let loadingPlacido = $state(false);
  let placidoError = $state<string | null>(null);
  const corsaPlacido = new Corsa();

  async function caricaPlacido(): Promise<void> {
    if (!mostrati) return;
    const segnale = corsaPlacido.parti();
    loadingPlacido = true;
    placidoError = null;
    const oggi = nowMoment().date;
    try {
      const [s, p] = await Promise.all([
        fetchPlacidusSecondary(placidusParameters(mostrati, 'secondary', oggi), segnale),
        fetchPlacidusProgression(placidusParameters(mostrati, 'progression', oggi), segnale),
      ]);
      if (segnale.aborted) return;
      placido = { secondary: s.secondary, progression: p.progression };
    } catch (cause) {
      if (segnale.aborted) return;
      placidoError = cause instanceof RequestError ? cause.message : 'Calcolo di Placido non riuscito.';
    } finally {
      if (!segnale.aborted) loadingPlacido = false;
    }
  }

  async function caricaDirezioni(): Promise<void> {
    if (!mostrati) return;
    const segnale = corsaDirezioni.parti();
    loadingDirezioni = true;
    direzioniError = null;
    try {
      const body = await fetchDirections(directionParameters(mostrati, ARCO_DIREZIONI), segnale);
      if (segnale.aborted) return;
      direzioni = body.directions;
    } catch (cause) {
      if (segnale.aborted) return;
      direzioniError = cause instanceof RequestError ? cause.message : 'Calcolo delle direzioni non riuscito.';
    } finally {
      if (!segnale.aborted) loadingDirezioni = false;
    }
  }

  /**
   * A quali condizioni è stato calcolato quello che si sta guardando.
   *
   * Sta qui e non nel markup perché è una riga sola composta di sette pezzi,
   * metà dei quali condizionati: nel template diventava un intreccio di
   * interpolazioni in cui non si vedeva più dove finiva un dato e cominciava
   * la punteggiatura.
   */
  function condizioni(carta: NatalChart): string {
    const ora = carta.time.timeKnown ? ` · ${carta.input.time}` : ' · ora ignota';
    const ut = carta.time.utc.replace('T', ' ').replace('Z', '');
    const settore = carta.sect ? ` · carta ${carta.sect}` : '';
    // Lo zodiaco solo quando non è quello atteso. Qui, a differenza della
    // tabella compatta, la riga sta sotto gli occhi di chi guarda i gradi e
    // non di chi la incolla altrove: scrivere «tropicale» su ogni tema
    // sarebbe una parola in più su nove temi su dieci.
    const zodiaco = carta.ayanamsa
      ? ` · ${siderale(carta.ayanamsa)}`
      : '';
    const domificazione = carta.houses.length > 0 ? ` · case ${carta.houseSystem}` : '';
    return (
      `${carta.input.date}${ora} · ${orologioLetto(carta.time, carta.input.timezone)} · UT ${ut}` +
      ` · TSL ${carta.siderealTime.formatted}${settore}${domificazione}${zodiaco}` +
      ` · effemeridi ${carta.ephemerisMode}`
    );
  }

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    // Premere «Calcola» vuol dire «ho finito di impostare»: il modulo si
    // ritira e lascia lo schermo al tema. Se il calcolo fallisce resta aperto,
    // perché la cosa da correggere sta dentro i dettagli.
    if (await calcola()) aperto = false;
  }

  /**
   * Che cosa resta di questa pagina quando si va in un'altra sezione: ogni
   * variabile di stato, meno i caricamenti in corso, gli errori e i nodi del
   * disegno. Vedi `lib/riposte.svelte.ts`.
   */
  const raccogli = () => ({
    houseSystem, minorAspects, zodiac, ayanamsa, dignitySchool, orbConvention, chart, placeLabel,
    quale, antiscia, aperto, mostrati, direzioni, placido,
    query,
  });

  function riprendi(riposto: ReturnType<typeof raccogli>): void {
    ({
      houseSystem, minorAspects, zodiac, ayanamsa, dignitySchool, orbConvention, chart, placeLabel,
      quale, antiscia, aperto, mostrati, direzioni, placido,
    } = riposto);
  }

  const memoria = scomparto('natale', raccogli);
  /** Falso dopo l'uscita: una risposta in ritardo non tocca più niente. */
  let viva = true;
  /** La query con cui la pagina è arrivata: dice se, tornando, l'indirizzo è lo stesso. */
  let query = '';

  /**
   * Questa pagina **legge** il proprio indirizzo ma non lo scrive mai.
   *
   * Dentro c'è una data di nascita, che finisce nella cronologia di chi apre il
   * collegamento e nei registri dei server che attraversa: è un dato che si
   * manda in giro solo di proposito, ed è per questo che l'indirizzo si compone
   * dal pulsante «copia link» e non a ogni calcolo. Chi quel collegamento lo
   * riceve, però, deve trovarci un tema — e per questo la lettura c'è.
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
        // Altrove la nascita è cambiata: la figura si rifà per quella nuova,
        // con le stesse convenzioni, o sotto il modulo di una persona
        // resterebbe la carta di un'altra.
        if (chart && !stessa && !(await calcola())) {
          chart = null;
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
      dignitySchool = dignitySchoolOrNone(parametri.get('dignitySchool'));
      orbConvention = orbConventionOrDefault(parametri.get('orbConvention'));

      if (await calcola()) aperto = false;
    })();

    return () => {
      memoria.riponi();
      viva = false;
      ultima += 1;
      corsaDirezioni.ferma();
      corsaPlacido.ferma();
    };
  });
</script>

<Meta
  titolo="Tema natale"
  descrizione="Posizioni planetarie, case e aspetti di un tema di nascita, calcolati con le effemeridi Swiss Ephemeris."
/>

<!-- Il titolo lo dice già il menù, che segna la sezione in cui ci si trova.
     Resta però scritto: chi naviga per intestazioni deve poter partire da una. -->
<h1 class="nascosto">Tema natale</h1>

<!-- Che cosa questa sezione fa, per chi ci arriva senza saperlo — da una
     ricerca, da un collegamento condiviso. Due righe e non un paragrafo: sotto
     c'è il modulo, che è quello che la gente è venuta a compilare.

     Il collegamento al metodo non è di cortesia: è l'unica cosa in questa
     pagina che spieghi perché la stessa nascita dia carte diverse altrove, ed
     è la domanda che chi confronta due programmi si fa per prima. -->
<div class="cappello">
  <p>
    Il tema natale è la mappa del cielo di un istante e di un luogo precisi:
    dove stavano il Sole, la Luna e i pianeti alla nascita, in quali case
    cadono e che aspetti formano fra loro. Servono data, ora e luogo.
  </p>
  <p>
    Senza l'ora di nascita si calcola lo stesso: restano i segni e gli aspetti,
    cadono le case e gli assi, Ascendente e Medio Cielo compresi. Il sistema con
    cui dividerle si sceglie fra nove:
    <a href="/metodo#case">come si dividono le case</a>.
  </p>
</div>

<!-- Un tema di nascita non si sfoglia nel tempo: la data è quella, e la striscia
     non ha nessun istante da offrire. Ha però l'asse lungo cui questa pagina si
     rilegge davvero — la domificazione — e quello sì che si cambia guardando le
     cuspidi, non prima di averle viste. Aperto invece non serve a niente, ed è
     per questo che la striscia arriva al modulo solo quando è chiuso: le stesse
     opzioni stanno già fra i campi, e mostrarle due volte sarebbe chiedere due
     volte la stessa cosa. -->
{#snippet opzioni()}
  <ChartSettings
    id="case-striscia"
    bind:houseSystem
    bind:minorAspects
    bind:zodiac
    bind:ayanamsa
    bind:dignitySchool
    bind:orbConvention
    housesDisabled={birth.timeUnknown}
    onchange={calcola}
    compact
  />
{/snippet}

<ModuloPieghevole
  bind:aperto
  etichetta="Nascita"
  chiudibile={chart !== null}
  onsubmit={submit}
  onnuova={() => void ricomincia('natale')}
  striscia={aperto ? undefined : opzioni}
>
  {#snippet dettagli()}
    <!-- Le convenzioni in una fascia sotto la nascita, non nella sua griglia:
         lì facevano una colonna lunga accanto a tre campi corti. -->
    <BirthForm bind:value={birthStore.value} />

    <div class="fascia">
      <ChartSettings
        bind:houseSystem
        bind:minorAspects
        bind:zodiac
        bind:ayanamsa
        bind:dignitySchool
        bind:orbConvention
        housesDisabled={birth.timeUnknown}
      />
    </div>

    <button
      type="submit"
      class="invia"
      disabled={!canSubmit || loading}
      aria-describedby={mancanti.length > 0 ? 'mancanti-tema' : undefined}
    >
      {loading ? 'Calcolo…' : 'Calcola il tema'}
    </button>
    <CampiMancanti campi={mancanti} id="mancanti-tema" />
  {/snippet}
</ModuloPieghevole>

{#if errorMessage}
  <p class="errore" role="alert">{errorMessage}</p>
{/if}

{#if chart}
  <Risultato
    titolo={placeLabel ?? 'Tema natale'}
    meta={condizioni(chart)}
    avvertenze={chart.warnings}
  >
    <div class="griglia">
      <div class="ruota">
        {#if figura}
          <FiguraLilly
            {figura}
            titolo="Figura del tema natale, come la stampa Lilly"
            {evidenza}
            bind:elemento={disegno}
          />
        {:else}
          <ChartWheel {chart} {evidenza} {antiscia} bind:elemento={disegno} />
        {/if}
        {#if conFigura}
          <SceltaDisegno bind:disegno={quale} />
        {/if}
        {#if chart.dignities?.lilly && !figura}
          <SceltaAntiscia bind:accesi={antiscia} />
        {/if}
        <LegendaElementi />
        <StrumentiDisegno
          svg={disegno}
          {evidenza}
          nome={['tema', placeLabel, chart.input.date]}
          link={() => mostrati ?? chartParameters(birth, opzioniTema)}
        />
        {#if figura}
          <p class="suggerimento istruzione">
            La figura di <em>Christian Astrology</em>, p. 33: la cuspide è la linea, e i
            pianeti stanno nella casa della loro longitudine. Le case sono quelle del
            sistema scelto; Lilly usa Regiomontano. Scegli un corpo, qui o nelle tabelle,
            per evidenziarlo.
          </p>
        {:else if chart.aspects.length > 0}
          <p class="suggerimento istruzione">
            Scegli un corpo, qui o nelle tabelle, per isolarne gli aspetti. Resta
            scelto finché non lo scegli di nuovo.
          </p>
        {/if}
      </div>

      <div class="tabelle">
        <!-- In cima alla colonna dei dati, non in fondo alla pagina: dopo gli
             aspetti lo troverebbe solo chi ha scorso tutto. Qui e non sotto la
             ruota perché quella è appesa, e un elemento appeso non viene spinto
             da ciò che lo segue — se lo porta sotto, sovrapponendocisi. -->
        <!-- Non nel siderale: le istruzioni sono tropicali, e sotto un altro
             zodiaco darebbero una lettura sbagliata di quasi un segno. La riga
             di comando rifiuta la stessa coppia. -->
        {#if chart.zodiac === 'siderale'}
          <p class="suggerimento">
            Il prompt per un'AI c'è solo nello zodiaco tropicale, per cui le sue
            istruzioni sono scritte.
          </p>
        {:else}
          <StrumentiLettura
            tavola={() => fetchChartCompact(mostrati ?? chartParameters(birth, opzioniTema))}
            collegamenti={(origine) => collegamentiNatale(origine, mostrati ?? chartParameters(birth, opzioniTema))}
          />
        {/if}

        <BodyTable bodies={chart.bodies} partOfFortune={chart.partOfFortune} {evidenza} />

        {#if chart.angles}
          <AngleTable angles={chart.angles} houses={chart.houses} />
        {/if}

        <!-- La guardia non è pedanteria: `/api/chart` si fa memorizzare per un
             giorno, e una risposta in cache può venire da una versione
             dell'applicazione precedente a questo campo. Senza, chi ha usato il
             sito ieri troverebbe oggi una pagina bianca invece di un tema — che
             è il contrario del fallimento parziale che il progetto si è dato. -->
        {#if chart.distribution}
          <DistributionTable distribution={chart.distribution} />
        {/if}

        <AspectTable aspects={chart.aspects} {evidenza} orbite={chart.orbConvention} />

        <!-- Con la stessa guardia della distribuzione, e una ragione in più:
             nel tema siderale le dignità occidentali non ci sono. -->
        {#if chart.dignities}
          <DignityTable
            dignities={chart.dignities}
            houses={chart.houses}
            sect={chart.sect}
            {evidenza}
          />
        {/if}
        {#if chart.dignities?.lilly}
          <LillyConditionsTable conditions={chart.dignities.lilly.conditions} {evidenza} />
        {/if}
      </div>
    </div>

    {#if chart.zodiac === 'tropicale' && chart.angles}
      <section class="direzioni">
        {#if direzioni}
          <PrimaryDirectionsTable directions={direzioni} />
        {:else}
          <button type="button" class="secondario" onclick={caricaDirezioni} disabled={loadingDirezioni}>
            {loadingDirezioni ? 'Calcolo…' : 'Le direzioni primarie di Lilly'}
          </button>
        {/if}
        {#if direzioniError}
          <p class="errore" role="alert">{direzioniError}</p>
        {/if}
      </section>
    {/if}

    {#if chart.zodiac === 'tropicale'}
      <section class="direzioni">
        {#if placido}
          <PlacidusTable
            familiarities={placido.secondary.familiarities}
            titolo="Direzioni secondarie di Placido, entro un anno da oggi"
            id="titolo-secondarie"
          />
          <PlacidusTable
            familiarities={placido.progression.familiarities}
            titolo="Progressioni di Placido, entro un anno da oggi"
            id="titolo-progressioni"
          />
          <p class="suggerimento">{placido.secondary.source}. {placido.progression.source}. {placido.secondary.note}</p>
        {:else}
          <button type="button" class="secondario" onclick={caricaPlacido} disabled={loadingPlacido}>
            {loadingPlacido ? 'Calcolo…' : 'Le secondarie e le progressioni di Placido'}
          </button>
        {/if}
        {#if placidoError}
          <p class="errore" role="alert">{placidoError}</p>
        {/if}
      </section>
    {/if}
  </Risultato>
{/if}

<style>
  .direzioni {
    display: block;
    margin-top: 2.5rem;
    padding-top: 1.75rem;
    border-top: 1px solid var(--linea);
  }
</style>
