<!--
  La scuola che giudica una rivoluzione nel prompt: Lilly, la predefinita, o
  Morin (Astrologia Gallica, libro XXIII). Scelta dal proprietario l'11
  dicembre 2026 (voce 84). Cambia il prompt e basta: le tavole a schermo
  restano quelle di Lilly.

  Due `radio` sotto due pulsanti, come `SceltaDisegno`: la scelta è esclusiva,
  e il gruppo si scorre con le frecce senza codice.
-->
<script lang="ts">
  import type { ScuolaRivoluzione } from '@dodicisegni/lettura';

  interface Props {
    scuola: ScuolaRivoluzione;
  }

  let { scuola = $bindable() }: Props = $props();

  const id = $props.id();
</script>

<div role="radiogroup" aria-label="Scuola del giudizio" class="scelte">
  <label>
    <input class="nascosto" type="radio" name="{id}-scuola" bind:group={scuola} value="lilly" />
    <span>Lilly (predefinita)</span>
  </label>
  <label>
    <input class="nascosto" type="radio" name="{id}-scuola" bind:group={scuola} value="morin" />
    <span>Morin</span>
  </label>
</div>

<style>
  .scelte {
    display: flex;
    max-width: 22rem;
    margin: 0.75rem 0 0;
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
