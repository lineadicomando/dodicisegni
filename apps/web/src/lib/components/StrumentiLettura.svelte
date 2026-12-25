<!--
  Il tema, portato dove qualcuno lo interpreta.

  dodicisegni calcola e non interpreta — è il vincolo su cui il progetto è
  costruito, non una funzione mancante. Questo pulsante non lo aggira: copia i
  dati appena calcolati insieme alle istruzioni per leggerli, e chi li incolla
  sceglie il programma che glieli legge. Il sito non parla con nessun modello,
  non manda niente a nessuno e non ha una chiave da spendere.

  È anche la ragione per cui non c'è una chat qui dentro: una casella di testo
  su questa pagina significherebbe mandare data, ora e luogo di nascita a un
  fornitore che li legge e li tiene, e l'informativa dice che le pagine non
  caricano niente da altri siti.
-->
<script lang="ts">
  import {
    letturaDaIncollare,
    letturaOrariaDaIncollare,
    letturaRelazioneDaIncollare,
    letturaRivoluzioneDaIncollare,
    letturaTransitiDaIncollare,
    type Collegamenti,
    type ScuolaRivoluzione,
    type Sistema,
    type TavoleRelazione,
    type TavoleRivoluzione,
    type TavoleTransiti,
  } from '@dodicisegni/lettura';
  import { RequestError } from '#lib/api.js';
  import { REPOSITORY_URL } from '#lib/project.js';
  import SceltaScuola from './SceltaScuola.svelte';

  interface Props {
    /**
     * Come rileggere questo stesso tema in forma compatta.
     *
     * Una funzione che restituisce il testo, e non i parametri con cui
     * chiederlo: da quale rotta arrivi la tabella non è affare di questo
     * pulsante, che sa solo metterle davanti le istruzioni giuste. Non serve
     * con `rivoluzione`, che porta le sue.
     */
    tavola?: () => Promise<string>;
    /**
     * Le tavole di una rivoluzione: il tema natale, la figura del ritorno, le
     * profezioni e le direzioni dell'anno. Presenti, il prompt usa le istruzioni delle
     * rivoluzioni, che leggono un anno e non una nascita, e per questo non
     * sono un valore di `Sistema`, come l'oraria.
     */
    rivoluzione?: (scuola: ScuolaRivoluzione) => Promise<TavoleRivoluzione>;
    /**
     * Le tavole di una relazione: i due temi, la sinastria, il composito e il
     * tema di Davison. Presenti, il prompt usa le istruzioni delle relazioni,
     * che leggono due nascite e non una. Gli indirizzi sono quelli dei dati,
     * una rotta per tavola, e dei tre disegni: la pagina non ne ha uno che
     * rifaccia il calcolo.
     */
    relazione?: () => Promise<TavoleRelazione>;
    /**
     * Le tavole dei transiti: il tema natale, il quadro dell'istante e i
     * passaggi esatti dei mesi seguenti. Presenti, il prompt usa le istruzioni
     * dei transiti, che leggono un periodo e non una nascita.
     */
    transiti?: () => Promise<TavoleTransiti>;
    /**
     * Quale documento di istruzioni.
     *
     * Va insieme alla tavola e non si sceglie a parte: le istruzioni tropicali
     * su un tema vedico non danno un errore, danno un ibrido plausibile.
     */
    sistema?: Sistema;
    /**
     * La domanda di un tema orario, così come l'ha scritta chi chiede.
     *
     * Presente, il prompt usa le istruzioni dell'oraria invece di quelle di un
     * sistema: leggono una domanda e non una nascita, ed è la ragione per cui
     * non sono un valore di `Sistema`. Vuota, il pulsante aspetta: senza la
     * domanda la figura non si legge.
     */
    domanda?: string;
    /**
     * Gli indirizzi della pagina, dei dati e dei disegni di questa tavola,
     * dall'origine della pagina (`#lib/collegamenti.ts`).
     *
     * Una funzione come `tavola`, e per la stessa ragione: gli indirizzi
     * vengono dai parametri a schermo nel momento della copia. Si chiama al
     * clic, insieme alle tavole; coi transiti dopo che sono arrivate, perché
     * scelgono da sé quanti mesi di passaggi portare. Restituisce `undefined`
     * dove un'AI da fuori non li aprirebbe, e il prompt esce senza.
     */
    collegamenti?: (origine: string, scuola: ScuolaRivoluzione) => Collegamenti | undefined;
    /**
     * Con `rivoluzione`, la scuola che la giudica: Lilly, la predefinita, o
     * Morin. Alle tavole e agli indirizzi arriva come argomento, quella del
     * clic: chi la rileggesse dopo l'attesa mescolerebbe due scuole.
     */
    scuola?: ScuolaRivoluzione;
  }

  let {
    tavola,
    rivoluzione,
    relazione,
    transiti,
    sistema = 'tropicale',
    domanda,
    collegamenti,
    scuola = $bindable('lilly'),
  }: Props = $props();

  const oraria = $derived(domanda !== undefined);
  const manca = $derived(oraria && domanda!.trim() === '');

  /**
   * Che cosa portano in più gli indirizzi, detto prima della copia: dentro ci
   * sono data, ora e luogo, e l'AI che li apre fa una richiesta a questo sito.
   */
  const INDIRIZZI =
    "Il prompt porta anche gli indirizzi di questa pagina e dei disegni in PNG, che un'AI " +
    'può aprire per mostrarli o metterli in un documento. Contengono gli stessi dati di ' +
    'nascita del prompt; su una rete di casa o sul desktop non ci sono, perché da fuori ' +
    'non si aprono.';

  /** Lo stesso, per una rivoluzione: la sua rotta non ha disegni. */
  const INDIRIZZI_RIVOLUZIONE =
    "Il prompt porta anche gli indirizzi di questa pagina e dei dati, che un'AI può aprire. " +
    'Contengono gli stessi dati di nascita del prompt; su una rete di casa o sul desktop non ' +
    'ci sono, perché da fuori non si aprono.';

  /** Lo stesso, per i transiti: il disegno è la bi-ruota. */
  const INDIRIZZI_TRANSITI =
    "Il prompt porta anche gli indirizzi di questa pagina, dei dati e della bi-ruota in PNG, " +
    "che un'AI può aprire per mostrarla o metterla in un documento. Contengono gli stessi dati " +
    'di nascita del prompt; su una rete di casa o sul desktop non ci sono, perché da fuori non ' +
    'si aprono.';

  /** Lo stesso, per le relazioni: i dati e i tre disegni, di due persone. */
  const INDIRIZZI_RELAZIONE =
    "Il prompt porta anche gli indirizzi dei dati e dei tre disegni in PNG, che un'AI può " +
    'aprire: contengono le stesse due nascite. Su una rete di casa o sul desktop non ci sono, perché da fuori non si aprono.';

  /**
   * La riga accanto al pulsante delle relazioni, decisa dal proprietario il 6
   * dicembre 2026: il prompt porta anche la nascita di un altro.
   */
  const DUE_PERSONE =
    'Il prompt porta data, ora e luogo di nascita di due persone. Il sito non li trattiene; ' +
    'chi lo copia ne fa quello che vuole, e ne risponde.';

  /** Quanto resta scritto «copiato», prima che il pulsante torni a offrirsi. */
  const CONFERMA = 2500;

  let copiato = $state(false);
  let inCorso = $state(false);
  let errore = $state<string | null>(null);
  /**
   * Il testo mostrato quando gli appunti si negano.
   *
   * Non è un ripiego teorico: `navigator.clipboard` non esiste fuori da un
   * contesto sicuro, e questa applicazione si installa anche su reti locali in
   * chiaro. Tremila caratteri non stanno in un messaggio d'errore, quindi
   * compaiono in un riquadro da selezionare a mano.
   */
  let ripiego = $state<string | null>(null);
  let orologio: ReturnType<typeof setTimeout> | undefined;

  async function copia(): Promise<void> {
    if (inCorso) return;
    inCorso = true;
    errore = null;
    ripiego = null;

    try {
      // Tutto ciò che può cambiare durante l'attesa si ferma qui: le tavole
      // sono quelle del clic, e il resto del prompt deve esserlo con loro.
      const scelta = scuola;
      const quesito = domanda;
      const documento = sistema;
      const componiIndirizzi = (): Collegamenti | undefined => collegamenti?.(window.location.origin, scelta);
      let indirizzi = transiti ? undefined : componiIndirizzi();
      type Opzioni = { repository: string; collegamenti?: Collegamenti };
      let componi: (opzioni: Opzioni) => string;
      if (transiti) {
        const tavole = await transiti();
        indirizzi = componiIndirizzi();
        componi = (opzioni) => letturaTransitiDaIncollare(tavole, opzioni);
      } else if (relazione) {
        const tavole = await relazione();
        componi = (opzioni) => letturaRelazioneDaIncollare(tavole, opzioni);
      } else if (rivoluzione) {
        const tavole = await rivoluzione(scelta);
        componi = (opzioni) => letturaRivoluzioneDaIncollare(tavole, { ...opzioni, scuola: scelta });
      } else {
        const figura = await tavola!();
        componi = (opzioni) =>
          quesito !== undefined
            ? letturaOrariaDaIncollare(quesito, figura, opzioni)
            : letturaDaIncollare(figura, { sistema: documento, ...opzioni });
      }
      // L'indirizzo del sorgente va passato: il pacchetto non ha modo di sapere
      // da dove sia servita la copia che sta girando, ed è quella che l'AGPL
      // obbliga a offrire.
      const testo = componi({
        repository: REPOSITORY_URL,
        ...(indirizzi ? { collegamenti: indirizzi } : {}),
      });

      try {
        await navigator.clipboard.writeText(testo);
        copiato = true;
        clearTimeout(orologio);
        orologio = setTimeout(() => (copiato = false), CONFERMA);
      } catch {
        ripiego = testo;
      }
    } catch (cause) {
      errore = cause instanceof RequestError ? cause.message : 'Tema non riletto.';
    } finally {
      inCorso = false;
    }
  }
</script>

<section class="lettura">
  <h3>Prompt per un'AI</h3>

  {#if transiti}
    <p>
      Copia un <strong>prompt già pronto</strong> (il tema natale, i transiti di questo
      istante e i passaggi esatti dei mesi seguenti, più le istruzioni per leggerli) da
      incollare in ChatGPT, Claude o un altro assistente. Le istruzioni chiedono di citare
      solo le date che le tavole portano. Questa pagina non parla con nessuna AI: il prompt
      finisce negli appunti, e dove vada poi lo decidi tu.
    </p>
    {#if collegamenti}
      <p>{INDIRIZZI_TRANSITI}</p>
    {/if}
  {:else if relazione}
    <p>
      Copia un <strong>prompt già pronto</strong> (i due temi, la sinastria di Tolomeo e
      di Davison, il composito di Hand e il tema di Davison, più le istruzioni per
      leggerli tenendo separate le tre scuole) da incollare in ChatGPT, Claude o un
      altro assistente. Le istruzioni non chiedono un verdetto né un punteggio di
      compatibilità. Questa pagina non parla con nessuna AI: il prompt finisce negli
      appunti, e dove vada poi lo decidi tu.
    </p>
    <p>{DUE_PERSONE}</p>
    {#if collegamenti}
      <p>{INDIRIZZI_RELAZIONE}</p>
    {/if}
  {:else if rivoluzione}
    {#if scuola === 'morin'}
      <p>
        Copia un <strong>prompt già pronto</strong> (il tema natale e questa rivoluzione,
        col confronto fra le due figure che vogliono le leggi di Morin e, con la solare e
        l'ora di nascita, le sue direzioni primarie dell'anno, più le istruzioni
        per giudicarla col suo metodo, Astrologia Gallica, libro XXIII) da incollare in
        ChatGPT, Claude o un altro assistente. Vale per la solare e per la lunare; le
        istruzioni chiedono di citare solo le date che le tavole portano.
        Questa pagina non parla con nessuna AI: il prompt finisce negli appunti, e dove
        vada poi lo decidi tu.
      </p>
    {:else}
      <p>
        Copia un <strong>prompt già pronto</strong> (il tema natale, questa rivoluzione
        e, con la solare, le profezioni e le direzioni primarie dell'anno, più le istruzioni per giudicarle col
        metodo di Lilly) da incollare in ChatGPT, Claude o un altro assistente. Le tavole
        del prompt portano le dignità di Lilly, qualunque scuola sia scelta qui; la
        rivoluzione lunare le istruzioni la descrivono e non la giudicano. Questa pagina
        non parla con nessuna AI: il prompt finisce negli appunti, e dove vada poi lo
        decidi tu.
      </p>
    {/if}
    {#if collegamenti}
      <p>{INDIRIZZI_RIVOLUZIONE}</p>
    {/if}
    <SceltaScuola bind:scuola />
  {:else if oraria}
    <p>
      Copia un <strong>prompt già pronto</strong> (la tua domanda, questa figura e
      le istruzioni per giudicarla col metodo di Lilly) da incollare in ChatGPT,
      Claude o un altro assistente. Sulle questioni mediche, legali e finanziarie le
      istruzioni chiedono di ricordare che la lettura non sostituisce il parere di
      professionisti. Questa pagina non parla con
      nessuna AI: il prompt finisce negli appunti, e dove vada poi lo decidi tu.
    </p>
    {#if collegamenti}
      <p>{INDIRIZZI}</p>
    {/if}
  {:else}
    <p>
      Copia un <strong>prompt già pronto</strong> (questo tema più le istruzioni
      per interpretarlo) da incollare in ChatGPT, Claude o un altro assistente:
      la lettura la scrive lui, sulle posizioni calcolate qui. Questa pagina non
      parla con nessuna AI: il prompt finisce negli appunti, e dove vada poi lo
      decidi tu.
    </p>
    {#if collegamenti}
      <p>{INDIRIZZI}</p>
    {/if}
  {/if}

  <div class="strumenti">
    <button type="button" class="strumento" onclick={copia} disabled={inCorso || manca} aria-live="polite">
      {#if inCorso}Preparo…{:else if copiato}Copiato{:else}Copia il prompt{/if}
    </button>
  </div>

  {#if manca}
    <p class="suggerimento">Scrivi la domanda nel modulo: senza, la figura non si legge.</p>
  {/if}

  {#if errore}
    <p class="errore" role="alert">{errore}</p>
  {/if}

  {#if ripiego}
    <p class="suggerimento">
      Gli appunti non si sono lasciati scrivere: succede fuori da una connessione
      cifrata. Il testo è qui: selezionalo e copialo a mano.
    </p>
    <textarea readonly rows="8" aria-label="Il tema e le istruzioni, da copiare">{ripiego}</textarea>
  {/if}
</section>

<style>
  /* Apre la colonna dei dati, e per questo si tiene bassa di voce: è
     un'offerta, non il motivo per cui si è arrivati qui, e sotto ha le tabelle
     che sono la sostanza. La riga sotto la stacca dalla prima di loro — a
     distanziarle basterebbe lo spazio della colonna, ma senza un segno il
     blocco si legge come l'intestazione dei corpi. */
  .lettura {
    padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--linea);
  }

  h3 {
    margin: 0 0 0.4rem;
    font-size: 0.95rem;
    font-weight: 600;
  }

  p {
    margin: 0;
    max-width: 62ch;
    color: var(--testo-tenue);
    font-size: 0.85rem;
    line-height: 1.55;
  }

  p + p {
    margin-top: 0.6rem;
  }

  .strumenti {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }

  /* Lo stesso peso dei comandi della ruota: si fanno trovare, non notare. */
  .strumento {
    padding: 0.3rem 0.7rem;
    background: none;
    color: var(--testo-tenue);
    border: 1px solid var(--linea);
    border-radius: var(--raggio);
    cursor: pointer;
    font-size: 0.78rem;
  }

  .strumento:hover:not(:disabled) {
    color: var(--accento);
    border-color: var(--linea-forte);
  }

  .strumento:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  textarea {
    width: 100%;
    margin-top: 0.5rem;
    padding: 0.5rem;
    background: var(--sfondo);
    color: var(--testo);
    border: 1px solid var(--linea);
    border-radius: var(--raggio);
    font-family: ui-monospace, monospace;
    font-size: 0.75rem;
  }

  /* Come per gli strumenti della ruota: la regola sta qui e non nel foglio di
     stampa globale, perché lo stile ristretto al componente è più specifico. */
  @media print {
    .lettura {
      display: none;
    }
  }
</style>
