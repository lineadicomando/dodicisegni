<!--
  Una scelta fra due o tre modi di vedere lo stesso disegno: la ruota o la
  figura di Lilly, il primo o il secondo tema al centro della bi-ruota. Sta sotto
  il disegno e non fra le opzioni: non ricalcola niente, e non entra
  nell'indirizzo.

  Si vedono pulsanti affiancati, ma sotto restano dei `radio`: la scelta è
  esclusiva, e il gruppo si annuncia e si scorre con le frecce senza codice. Il
  `name` comune serve a questo: senza, ciascuno è un gruppo a sé.
-->
<script lang="ts" generics="T extends string">
  interface Props {
    valore: T;
    /** Che cosa si sceglie, per chi non vede i pulsanti. */
    etichetta: string;
    voci: readonly { valore: T; testo: string }[];
  }

  let { valore = $bindable(), etichetta, voci }: Props = $props();

  const id = $props.id();
</script>

<div role="radiogroup" aria-label={etichetta} class="scelte">
  {#each voci as voce (voce.valore)}
    <label>
      <input class="nascosto" type="radio" name="{id}-scelta" bind:group={valore} value={voce.valore} />
      <span>{voce.testo}</span>
    </label>
  {/each}
</div>

<style>
  .scelte {
    display: flex;
    max-width: 22rem;
    margin: 1rem auto 0;
    gap: 0.25rem;
    padding: 0.25rem;
    background: var(--superficie);
    border: 1px solid var(--linea-forte);
    border-radius: var(--raggio);
  }

  /* `relative` tiene il `radio` nascosto dentro il suo pulsante: fuori dal
     flusso, altrimenti, allargherebbe la pagina. */
  label {
    position: relative;
    display: flex;
    flex: 1 1 0;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    margin: 0;
    padding: 0.4rem 0.75rem;
    border-radius: calc(var(--raggio) - 0.2rem);
    font-size: 0.95rem;
    font-weight: 500;
    letter-spacing: normal;
    text-align: center;
    text-transform: none;
    cursor: pointer;
  }

  label:hover {
    background: var(--accento-tenue);
    color: var(--testo);
  }

  label:has(:checked) {
    background: var(--accento);
    color: var(--su-accento);
  }

  label:has(:focus-visible) {
    outline: 2px solid var(--accento);
    outline-offset: 2px;
  }

  /* Coi colori forzati lo sfondo sparisce, e con lui quale dei due è scelto. */
  @media (forced-colors: active) {
    label:has(:checked) {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
</style>
