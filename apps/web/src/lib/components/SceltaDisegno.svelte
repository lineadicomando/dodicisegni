<!--
  La scelta fra la ruota e la figura di Lilly. Sta sotto il disegno e non fra
  le opzioni: non ricalcola niente. Non entra nell'indirizzo, come lo stile del
  quadro in `/vedica`.

  Si vedono due pulsanti affiancati, ma sotto restano due `radio`: la scelta è
  esclusiva, e il gruppo si annuncia e si scorre con le frecce senza codice. Il
  `name` comune serve a questo: senza, ciascuno è un gruppo a sé.
-->
<script lang="ts">
  interface Props {
    disegno: 'ruota' | 'figura';
  }

  let { disegno = $bindable() }: Props = $props();

  const id = $props.id();
</script>

<div role="radiogroup" aria-label="Disegno" class="scelte">
  <label>
    <input class="nascosto" type="radio" name="{id}-disegno" bind:group={disegno} value="ruota" />
    <span>Ruota</span>
  </label>
  <label>
    <input class="nascosto" type="radio" name="{id}-disegno" bind:group={disegno} value="figura" />
    <span>Figura di Lilly</span>
  </label>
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
