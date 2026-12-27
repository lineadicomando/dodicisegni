<script lang="ts">
  import type {
    HouseSystem,
    MorinDirections,
    NatalChart,
    NatalOrbConvention,
    Profections,
    ReturnChart,
    ReturnKind,
    Zodiac,
  } from '@dodicisegni/core';
  import type { Location } from '@dodicisegni/geo';
  import type { ScuolaRivoluzione } from '@dodicisegni/lettura';
  import { figuraNatale } from '@dodicisegni/ruota';
  import { onMount } from 'svelte';
  import {
    fetchLocation,
    fetchMorinDirections,
    fetchProfections,
    fetchReturns,
    fetchTavoleRivoluzione,
    morinDirectionParameters,
    parametriDellaLettura,
    profectionParameters,
    RequestError,
    returnParameters,
    stessaNascita,
    type ReturnInput,
  } from '#lib/api.js';
  import { Corsa } from '#lib/corsa.js';
  import { birthFromParameters, isComplete, missingBirthFields } from '#lib/birth.js';
  import { Evidenza } from '#lib/evidenza.svelte.js';
  import { formatSignDegree } from '#lib/format.js';
  import {
    houseSystemOrDefault,
    SISTEMA_DELLE_RIVOLUZIONI,
    SISTEMA_DELLE_RIVOLUZIONI_SIDERALI,
  } from '#lib/house-systems.js';
  import { siderale, zodiacOrDefault } from '#lib/zodiacs.js';
  import { nowMoment, shiftDate } from '#lib/moment.js';
  import { scomparto, ricomincia } from '#lib/riposte.svelte.js';
  import { orbConventionOrDefault } from '#lib/orbite.js';
  import { orologioLetto } from '#lib/orologi.js';
  import { dignitySchoolOrNone, type DignitySchoolChoice } from '#lib/scuole-dignita.js';
  import { avvertenzeColTema } from '#lib/avvertenze.js';
  import { birthStore } from '#lib/birth-store.svelte.js';
  import AngleTable from '#lib/components/AngleTable.svelte';
  import AspectTable from '#lib/components/AspectTable.svelte';
  import BirthForm from '#lib/components/BirthForm.svelte';
  import BodyTable from '#lib/components/BodyTable.svelte';
  import CampiMancanti from '#lib/components/CampiMancanti.svelte';
  import ChartSettings from '#lib/components/ChartSettings.svelte';
  import ChartWheel from '#lib/components/ChartWheel.svelte';
  import DignityTable from '#lib/components/DignityTable.svelte';
  import FiguraLilly from '#lib/components/FiguraLilly.svelte';
  import LegendaElementi from '#lib/components/LegendaElementi.svelte';
  import LillyConditionsTable from '#lib/components/LillyConditionsTable.svelte';
  import LocationSearch from '#lib/components/LocationSearch.svelte';
  import Meta from '#lib/components/Meta.svelte';
  import ModuloPieghevole from '#lib/components/ModuloPieghevole.svelte';
  import ReturnLillyTable from '#lib/components/ReturnLillyTable.svelte';
  import MorinDirectionsTable from '#lib/components/MorinDirectionsTable.svelte';
  import ProfectionsTable from '#lib/components/ProfectionsTable.svelte';
  import DirectionsTable from '#lib/components/DirectionsTable.svelte';
  import Risultato from '#lib/components/Risultato.svelte';
  import SceltaDisegno from '#lib/components/SceltaDisegno.svelte';
  import StrumentiDisegno from '#lib/components/StrumentiDisegno.svelte';
  import StrumentiLettura from '#lib/components/StrumentiLettura.svelte';
  import { collegamentiRivoluzione } from '#lib/collegamenti.js';
  import { SIGN_GLYPH, SIGN_LABEL, signOfLongitude } from '@dodicisegni/ruota';

  // La stessa nascita del tema e dei transiti: si scrive una volta sola.
  const birth = $derived(birthStore.value);

  const oggi = nowMoment();
  let kind = $state<ReturnKind>('solare');
  let year = $state(oggi.date.slice(0, 4));
  let from = $state(oggi.date);
  /**
   * Il luogo dove il nativo si trova al ritorno (Morin), che può non esserci.
   * Vuoto, la figura si erige nel luogo di nascita: non lo eredita, come il
   * luogo dei transiti, perché compilato sembrerebbe una scelta già fatta.
   */
  let returnLocation = $state<Location | null>(null);

  /**
   * Regiomontano, non Placidus come il tema: le due scuole che la pagina
   * giudica, Lilly e Morin (p. 663), domificano così, e il radix va con lo
   * stesso sistema della rivoluzione, che ne confronta le case.
   */
  let houseSystem = $state<HouseSystem>(SISTEMA_DELLE_RIVOLUZIONI);
  let minorAspects = $state(false);
  let dignitySchool = $state<DignitySchoolChoice>('');
  let orbConvention = $state<NatalOrbConvention>('greene');
  /** La scuola del prompt: non tocca le tavole a schermo, che sono quelle di Lilly. */
  let scuolaLettura = $state<ScuolaRivoluzione>('lilly');
  /**
   * Nel siderale la rivoluzione è di Bradley: l'ayanamsa non si sceglie (è
   * Fagan/Bradley, e lo mette la rotta), le case partono da Campano, e non ci
   * sono dignità, lettura né profezioni, che sono tropicali.
   */
  let zodiac = $state<Zodiac>('tropicale');
  const sistemaPredefinito = (z: Zodiac): HouseSystem =>
    z === 'siderale' ? SISTEMA_DELLE_RIVOLUZIONI_SIDERALI : SISTEMA_DELLE_RIVOLUZIONI;
  /** Cambiato lo zodiaco, il sistema segue il suo autore, se nessuno l'aveva toccato. */
  let zodiacPrima: Zodiac = 'tropicale';
  $effect(() => {
    if (zodiac === zodiacPrima) return;
    if (houseSystem === sistemaPredefinito(zodiacPrima)) houseSystem = sistemaPredefinito(zodiac);
    zodiacPrima = zodiac;
  });
  const opzioniTema = $derived({
    houseSystem,
    minorAspects,
    orbConvention,
    ...(zodiac === 'siderale' ? { zodiac } : {}),
    ...(dignitySchool && zodiac === 'tropicale' ? { dignitySchool } : {}),
  });
  const richiesta = $derived<ReturnInput>({ kind, year, from });

  let chart = $state<NatalChart | null>(null);
  let ret = $state<ReturnChart | null>(null);
  /** Il giorno delle profezioni dell'anno, come lo dà la rotta: nel fuso di nascita, non in quello della figura. */
  let giornoProfezioni = $state<string | null>(null);
  let placeLabel = $state<string | null>(null);
  let returnPlaceLabel = $state<string | null>(null);
  let loading = $state(false);
  let errorMessage = $state<string | null>(null);
  const evidenza = new Evidenza();
  let disegno = $state<SVGSVGElement | null>(null);
  let aperto = $state(true);

  let quale = $state<'ruota' | 'figura'>('ruota');
  const conFigura = $derived(ret?.chart.dignities?.lilly !== undefined && ret.chart.houses.length === 12);
  const figura = $derived(ret && conFigura && quale === 'figura' ? figuraNatale(ret.chart) : null);

  const completa = $derived(kind === 'solare' ? /^\d{4}$/.test(year) : /^\d{4}-\d{2}-\d{2}$/.test(from));
  const canSubmit = $derived(isComplete(birth) && completa);
  const mancanti = $derived([
    ...missingBirthFields(birth),
    ...(completa ? [] : [kind === 'solare' ? "l'anno della rivoluzione" : 'il giorno da cui cercarla']),
  ]);

  /** Vedi la pagina dei transiti: le risposte non tornano nell'ordine in cui sono partite. */
  /** Dove il nativo era alla solare in corso: serve al prompt della lunare di Morin. */
  let solarLocation = $state<Location | null>(null);

  let ultima = 0;
  let mostrati = $state<URLSearchParams | null>(null);

  function condizioni(natale: NatalChart, rivoluzione: ReturnChart): string {
    const figura = rivoluzione.chart;
    const ora = figura.time.timeKnown ? ` alle ${figura.input.time}` : ' (istante incerto)';
    const ut = figura.time.utc.replace('T', ' ').replace('Z', '');
    const nascita = natale.time.timeKnown
      ? ` alle ${natale.input.time} (${orologioLetto(natale.time, natale.input.timezone)})`
      : ' (ora ignota)';
    const domificazione = figura.houses.length > 0 ? ` · case ${figura.houseSystem}` : '';
    const zodiaco = figura.ayanamsa ? ` · ${siderale(figura.ayanamsa)}` : '';
    const dove =
      rivoluzione.place.convention === 'presenza'
        ? ` · eretta dove il nativo si trova${returnPlaceLabel ? `, ${returnPlaceLabel}` : ''}`
        : ' · eretta nel luogo di nascita';
    return (
      `Rivoluzione ${rivoluzione.kind} del ${figura.input.date}${ora} · ${figura.input.timezone} · UT ${ut}` +
      ` · su nascita del ${natale.input.date}${nascita}${domificazione}${zodiaco}${dove}` +
      ` · effemeridi ${figura.ephemerisMode}`
    );
  }

  /**
   * Che cosa resta di questa pagina quando si va in un'altra sezione: ogni
   * variabile di stato, meno i caricamenti in corso, gli errori e i nodi del
   * disegno. Vedi `lib/riposte.svelte.ts`.
   */
  const raccogli = () => ({
    kind, year, from, returnLocation, houseSystem, minorAspects, dignitySchool, orbConvention,
    scuolaLettura, zodiac, chart, ret, giornoProfezioni, placeLabel, returnPlaceLabel, aperto,
    quale, solarLocation, mostrati, profezioni, direzioni,
    query,
  });

  function riprendi(riposto: ReturnType<typeof raccogli>): void {
    ({
      kind, year, from, returnLocation, houseSystem, minorAspects, dignitySchool, orbConvention,
      scuolaLettura, zodiac, chart, ret, giornoProfezioni, placeLabel, returnPlaceLabel, aperto,
      quale, solarLocation, mostrati, profezioni, direzioni,
    } = riposto);
  }

  const memoria = scomparto('rivoluzioni', raccogli);
  /** Falso dopo l'uscita: una risposta in ritardo non tocca più niente. */
  let viva = true;
  /** La query con cui la pagina è arrivata: dice se, tornando, l'indirizzo è lo stesso. */
  let query = '';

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
        (!parametri.get('date') || (riposto.ret && riposto.query === location.search && stessa))
      ) {
        riprendi(riposto);
        zodiacPrima = zodiac;
        // Altrove la nascita è cambiata: la figura si rifà per quella nuova,
        // con le stesse convenzioni, o sotto il modulo di una persona
        // resterebbe la carta di un'altra.
        if (chart && !stessa && !(await calcola())) {
          chart = null;
          ret = null;
          aperto = true;
        }
        return;
      }
      if (!parametri.get('date')) return;

      const id = Number(parametri.get('locationId'));
      const luogo = Number.isInteger(id) && id > 0 ? await fetchLocation(id) : null;
      if (!luogo || !viva) return;

      birthStore.value = birthFromParameters(parametri, luogo);
      zodiac = zodiacOrDefault(parametri.get('zodiac'));
      zodiacPrima = zodiac;
      houseSystem = houseSystemOrDefault(parametri.get('houseSystem'), sistemaPredefinito(zodiac));
      minorAspects = parametri.get('minorAspects') === 'true';
      dignitySchool = dignitySchoolOrNone(parametri.get('dignitySchool'));
      orbConvention = orbConventionOrDefault(parametri.get('orbConvention'));
      if (parametri.get('returnSchool') === 'morin') scuolaLettura = 'morin';

      if (parametri.get('kind') === 'lunare') kind = 'lunare';
      year = parametri.get('year') || year;
      from = parametri.get('from') || from;

      const presenza = Number(parametri.get('returnLocationId'));
      if (Number.isInteger(presenza) && presenza > 0) returnLocation = await fetchLocation(presenza);

      const solare = Number(parametri.get('solarLocationId'));
      if (Number.isInteger(solare) && solare > 0) solarLocation = await fetchLocation(solare);

      if (await calcola()) aperto = false;
    })();

    return () => {
      memoria.riponi();
      viva = false;
      ultima += 1;
      corsaProfezioni.ferma();
      corsaDirezioni.ferma();
    };
  });

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (await calcola()) aperto = false;
  }

  async function calcola(): Promise<boolean> {
    if (!viva || !canSubmit) return false;

    const numero = ++ultima;
    loading = true;
    errorMessage = null;

    try {
      const parametri = returnParameters(birth, opzioniTema, richiesta, returnLocation);
      const body = await fetchReturns(parametri);
      if (numero !== ultima) return false;
      mostrati = parametri;
      chart = body.chart;
      ret = body.return;
      giornoProfezioni = body.profectionDate ?? null;
      placeLabel = body.place?.label ?? null;
      returnPlaceLabel = body.returnPlace?.label ?? null;
      dimenticaProfezioni();
      return true;
    } catch (cause) {
      if (numero !== ultima) return false;
      errorMessage =
        cause instanceof RequestError ? cause.message : 'Calcolo della rivoluzione non riuscito.';
      chart = null;
      ret = null;
      giornoProfezioni = null;
      return false;
    } finally {
      if (numero === ultima) loading = false;
    }
  }

  /**
   * Le profezioni dell'anno che la rivoluzione solare a schermo apre: il
   * giorno dopo il ritorno, perché l'anno profezionale di Lilly comincia lì
   * (p. 716) e un giorno basta a starci dentro. Una seconda richiesta, come
   * il calendario dei transiti: non tutti la vogliono.
   */
  let profezioni = $state<Profections | null>(null);
  let loadingProfezioni = $state(false);
  let profezioniError = $state<string | null>(null);
  const corsaProfezioni = new Corsa();

  async function caricaProfezioni(): Promise<void> {
    if (!mostrati || giornoProfezioni === null) return;
    const segnale = corsaProfezioni.parti();
    loadingProfezioni = true;
    profezioniError = null;
    try {
      const body = await fetchProfections(profectionParameters(mostrati, giornoProfezioni), segnale);
      if (segnale.aborted) return;
      profezioni = body.profections;
    } catch (cause) {
      if (segnale.aborted) return;
      profezioniError =
        cause instanceof RequestError ? cause.message : 'Calcolo delle profezioni non riuscito.';
    } finally {
      if (!segnale.aborted) loadingProfezioni = false;
    }
  }

  function dimenticaProfezioni(): void {
    corsaProfezioni.ferma();
    profezioni = null;
    profezioniError = null;
    loadingProfezioni = false;
    corsaDirezioni.ferma();
    direzioni = null;
    direzioniError = null;
    loadingDirezioni = false;
  }

  /** Le direzioni di Morin dell'anno di questa solare: un'altra scuola, un'altra richiesta. */
  let direzioni = $state<MorinDirections | null>(null);
  let loadingDirezioni = $state(false);
  let direzioniError = $state<string | null>(null);
  const corsaDirezioni = new Corsa();

  async function caricaDirezioni(): Promise<void> {
    const anno = mostrati?.get('year');
    if (!mostrati || !anno) return;
    const segnale = corsaDirezioni.parti();
    loadingDirezioni = true;
    direzioniError = null;
    try {
      const body = await fetchMorinDirections(morinDirectionParameters(mostrati, anno), segnale);
      if (segnale.aborted) return;
      direzioni = body.morinDirections;
    } catch (cause) {
      if (segnale.aborted) return;
      direzioniError =
        cause instanceof RequestError ? cause.message : 'Calcolo delle direzioni di Morin non riuscito.';
    } finally {
      if (!segnale.aborted) loadingDirezioni = false;
    }
  }

  /**
   * Il ritorno prima o dopo quello a schermo. La solare cambia anno; la
   * lunare riparte dal giorno dopo il ritorno, o da trenta giorni prima, che
   * è più di un mese siderale e meno di due.
   *
   * Dove cade la lunare lo dice la risposta, e perciò i clic si mettono in
   * fila: due veloci fanno due ritorni, non due volte lo stesso.
   */
  function passo(verso: 1 | -1): void {
    if (!completa) return;
    if (kind === 'solare') {
      year = String(Number(year) + verso);
      void calcola();
    } else {
      passiLunari = passiLunari.then(() => passoLunare(verso));
    }
  }

  let passiLunari: Promise<void> = Promise.resolve();

  async function passoLunare(verso: 1 | -1): Promise<void> {
    if (kind !== 'lunare') return;
    // Un giorno scritto a mano e non ancora calcolato comanda lui: il ritorno
    // seguente è il primo da lì, il precedente quello prima del primo.
    if (ret?.kind !== 'lunare' || from !== mostrati?.get('from')) {
      if (!(await calcola()) || verso === 1) return;
    }
    if (ret?.kind !== 'lunare') return;
    from = shiftDate(ret.chart.input.date, 'day', verso === 1 ? 1 : -30);
    await calcola();
  }
</script>

<Meta
  titolo="Rivoluzioni"
  descrizione="La rivoluzione solare di un anno e la lunare di un mese: la figura dell'istante in cui il Sole o la Luna tornano al loro luogo di nascita."
/>

<h1 class="nascosto">Rivoluzioni</h1>

<div class="cappello">
  <p>
    La rivoluzione è la figura dell'istante in cui il Sole torna al grado e al minuto che
    aveva alla nascita: una all'anno, intorno al compleanno. La lunare è quella del ritorno
    della Luna, una al mese. Servono data, ora e luogo di nascita.
  </p>
  <p>
    La solare è di Lilly, <em>Christian Astrology</em> (1647); la lunare di Morin,
    <em>Astrologia Gallica</em> (1661). La figura si erige nel luogo di nascita, oppure dove
    il nativo si trova al ritorno, come vuole Morin: si sceglie qui sotto. Nello zodiaco
    siderale le due rivoluzioni sono di Bradley, <em>Solar and Lunar Returns</em> (1948).
    <a href="/metodo#rivoluzioni">Come si calcolano</a>.
  </p>
</div>

{#snippet scelta(compatta: boolean)}
  <div class="scelta-ritorno" class:compatta>
    <fieldset class="senza-cornice tipo">
      <legend class:nascosto={compatta}>Rivoluzione</legend>
      <label><input type="radio" name="tipo-{compatta ? 'striscia' : 'modulo'}" bind:group={kind} value="solare" /> solare</label>
      <label><input type="radio" name="tipo-{compatta ? 'striscia' : 'modulo'}" bind:group={kind} value="lunare" /> lunare</label>
    </fieldset>

    <div class="campo">
      {#if kind === 'solare'}
        <label for="anno-{compatta}" class:nascosto={compatta}>Anno</label>
        <input id="anno-{compatta}" type="number" min="1" max="3003" step="1" bind:value={year} inputmode="numeric" />
      {:else}
        <label for="da-{compatta}" class:nascosto={compatta}>Il primo ritorno dal</label>
        <input id="da-{compatta}" type="date" bind:value={from} />
      {/if}
    </div>

    <div class="passo">
      <button type="button" class="freccia" aria-label="Il ritorno precedente" onclick={() => passo(-1)}>‹</button>
      <button type="button" class="freccia" aria-label="Il ritorno seguente" onclick={() => passo(1)}>›</button>
    </div>
  </div>
{/snippet}

<ModuloPieghevole
  bind:aperto
  etichetta="Nascita e opzioni"
  chiudibile={chart !== null && ret !== null}
  onsubmit={submit}
  onnuova={() => void ricomincia('rivoluzioni')}
>
  {#snippet striscia()}
    {@render scelta(!aperto)}
  {/snippet}

  {#snippet dettagli()}
    <div class="luogo-ritorno">
      <LocationSearch
        selected={returnLocation}
        onselect={(location) => (returnLocation = location)}
        label="Dove si trova il nativo al ritorno (facoltativo)"
        id="luogo-ritorno"
      />
      <p class="nota">
        {#if returnLocation === null}
          Senza, la figura si erige nel luogo di nascita. L'istante non cambia: cambiano assi
          e case.
        {:else}
          La figura si erige a {returnLocation.name}, come vuole Morin, e l'ora si legge
          sul suo orologio.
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
        bind:dignitySchool
        bind:orbConvention
        bind:zodiac
        housesDisabled={birth.timeUnknown}
      />
      {#if zodiac === 'siderale'}
        <p class="suggerimento">
          La rivoluzione siderale di Bradley conta dal punto vernale di Fagan/Bradley, e da
          nessun altro ayanamsa; le case partono da Campano, il suo sistema. Non ha le aggiunte
          di Lilly né di Morin, né le profezioni, che sono tropicali.
        </p>
      {/if}
    </div>

    <button
      type="submit"
      class="invia"
      disabled={!canSubmit || loading}
      aria-describedby={mancanti.length > 0 ? 'mancanti-rivoluzione' : undefined}
    >
      {loading ? 'Calcolo…' : 'Calcola la rivoluzione'}
    </button>
    <CampiMancanti campi={mancanti} id="mancanti-rivoluzione" />
  {/snippet}
</ModuloPieghevole>

{#if errorMessage}
  <p class="errore" role="alert">{errorMessage}</p>
{/if}

{#if chart && ret}
  {@const figuraRitorno = ret.chart}
  <Risultato
    titolo={`Rivoluzione ${ret.kind}${placeLabel ? ` · ${placeLabel}` : ''}`}
    meta={condizioni(chart, ret)}
    avvertenze={avvertenzeColTema([...ret.warnings, ...figuraRitorno.warnings], chart.warnings)}
  >
    <p class="ritorno">
      {ret.kind === 'solare' ? 'Il Sole' : 'La Luna'} torna a
      {formatSignDegree(ret.natalLongitude % 30)}
      <span class="glifo-piccolo">{SIGN_GLYPH[signOfLongitude(ret.natalLongitude)]}</span>
      {SIGN_LABEL[signOfLongitude(ret.natalLongitude)]}.
    </p>
    <p class="suggerimento fonti">{ret.source}. Luogo: {ret.place.source}.</p>

    <div class="griglia">
      <div class="ruota">
        {#if figura}
          <FiguraLilly {figura} titolo="Figura della rivoluzione, come la stampa Lilly" {evidenza} bind:elemento={disegno} />
        {:else}
          <ChartWheel
            chart={figuraRitorno}
            label="Ruota della rivoluzione con le posizioni planetarie e i loro aspetti"
            {evidenza}
            bind:elemento={disegno}
          />
        {/if}
        {#if conFigura}
          <SceltaDisegno bind:disegno={quale} />
        {/if}
        <LegendaElementi />
        <StrumentiDisegno
          svg={disegno}
          {evidenza}
          nome={['rivoluzione', ret.kind, placeLabel, figuraRitorno.input.date]}
          link={() => mostrati ?? returnParameters(birth, opzioniTema, richiesta, returnLocation)}
        />
      </div>

      <div class="tabelle">
        <!-- Le istruzioni sono di Lilly e di Morin, tropicali: la siderale di
             Bradley non ha un documento di lettura. -->
        {#if mostrati && !figuraRitorno.ayanamsa}
          {@const p = mostrati}
          {@const giorno = giornoProfezioni}
          <!-- Morin giudica la lunare con la solare in corso, eretta dove il
               nativo si trovava allora: il luogo si chiede, non si suppone. -->
          {#if ret.kind === 'lunare' && scuolaLettura === 'morin' && chart.angles}
            <div class="luogo-solare">
              <LocationSearch
                selected={solarLocation}
                onselect={(location) => (solarLocation = location)}
                label="Per il prompt di Morin: dov'era il nativo all'ultimo ritorno del Sole, intorno al compleanno"
                id="luogo-solare"
              />
              <p class="nota">
                Morin giudica la lunare insieme alla solare in corso. Senza questo luogo il prompt non la porta,
                e lo dice.
              </p>
            </div>
          {/if}
          <StrumentiLettura
            bind:scuola={scuolaLettura}
            rivoluzione={(scuola) => fetchTavoleRivoluzione(p, giorno, scuola, solarLocation)}
            collegamenti={(origine, scuola) => collegamentiRivoluzione(origine, parametriDellaLettura(p, scuola, solarLocation))}
          />
        {/if}

        <BodyTable
          bodies={figuraRitorno.bodies}
          partOfFortune={figuraRitorno.partOfFortune}
          title="Corpi della rivoluzione"
          {evidenza}
        />

        {#if figuraRitorno.angles}
          <AngleTable angles={figuraRitorno.angles} houses={figuraRitorno.houses} />
        {/if}

        <ReturnLillyTable
          fortune={ret.lillyPartOfFortune}
          overlay={ret.houseOverlay}
          returns={ret.planetReturns}
          {evidenza}
        />

        <AspectTable aspects={figuraRitorno.aspects} {evidenza} orbite={figuraRitorno.orbConvention} />

        {#if figuraRitorno.dignities}
          <DignityTable
            dignities={figuraRitorno.dignities}
            houses={figuraRitorno.houses}
            sect={figuraRitorno.sect}
            {evidenza}
          />
        {/if}
        {#if figuraRitorno.dignities?.lilly}
          <LillyConditionsTable conditions={figuraRitorno.dignities.lilly.conditions} {evidenza} />
        {/if}
      </div>
    </div>

    {#if ret.kind === 'solare' && !figuraRitorno.ayanamsa}
      <section class="profezioni">
        {#if profezioni}
          <ProfectionsTable profections={profezioni} />
          {#if profezioni.lilly.directions}
            <DirectionsTable directions={profezioni.lilly.directions} points={profezioni.lilly.points} />
          {/if}
          {#each profezioni.warnings as voce, i (i)}
            <p class="suggerimento">{voce}</p>
          {/each}
        {:else}
          <button type="button" class="secondario" onclick={caricaProfezioni} disabled={loadingProfezioni}>
            {loadingProfezioni ? 'Calcolo…' : "Le profezioni dell'anno che questa rivoluzione apre"}
          </button>
        {/if}
        {#if profezioniError}
          <p class="errore" role="alert">{profezioniError}</p>
        {/if}
      </section>
      {#if chart.angles}
        <section class="profezioni">
          {#if direzioni}
            <MorinDirectionsTable directions={direzioni} />
          {:else}
            <button type="button" class="secondario" onclick={caricaDirezioni} disabled={loadingDirezioni}>
              {loadingDirezioni ? 'Calcolo…' : "Le direzioni primarie di Morin che si compiono nell'anno"}
            </button>
          {/if}
          {#if direzioniError}
            <p class="errore" role="alert">{direzioniError}</p>
          {/if}
        </section>
      {/if}
    {/if}
  </Risultato>
{/if}

<style>
  .luogo-ritorno {
    display: grid;
    /* Mai più larga del riquadro: 18rem fissi, a 320 punti, facevano scorrere la
       pagina di lato. */
    grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));
    gap: 0.5rem 1.25rem;
    align-items: end;
  }

  .luogo-solare {
    margin-bottom: 1rem;
  }

  .luogo-ritorno .nota {
    margin: 0;
    padding-bottom: 0.15rem;
  }

  .scelta-ritorno {
    display: flex;
    flex-wrap: wrap;
    gap: 1.25rem;
    align-items: flex-end;
    flex: 1 1 auto;
    min-width: 0;
  }

  .tipo {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
  }

  .tipo legend {
    float: left;
    margin-right: 0.5rem;
  }

  .tipo label {
    display: inline-flex;
    gap: 0.3rem;
    align-items: center;
    font-weight: normal;
  }

  /* Fuori dal 100% dei campi: in WebKit i due cerchietti diventavano larghi zero. */
  .tipo input {
    flex: none;
    width: auto;
  }

  .campo input[type='number'] {
    width: 6rem;
  }

  .passo {
    display: flex;
    gap: 0.35rem;
  }

  .freccia {
    min-width: 2.5rem;
    min-height: 2.4rem;
    padding: 0 0.6rem;
    background: none;
    color: var(--accento);
    border: 1px solid var(--linea-forte);
    border-radius: var(--raggio);
    cursor: pointer;
  }

  .ritorno {
    margin: 0 0 0.25rem;
  }

  .profezioni {
    display: block;
    margin-top: 2.5rem;
    padding-top: 1.75rem;
    border-top: 1px solid var(--linea);
  }

  .fonti {
    margin: 0 0 1.5rem;
  }
</style>
