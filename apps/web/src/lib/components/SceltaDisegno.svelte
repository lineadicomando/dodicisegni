<!--
  La scelta fra la ruota e la figura di Lilly. Sta sotto il disegno e non fra
  le opzioni: non ricalcola niente. Non entra nell'indirizzo, come lo stile del
  quadro in `/vedica`.
-->
<script lang="ts">
  interface Props {
    disegno: 'ruota' | 'figura';
  }

  let { disegno = $bindable() }: Props = $props();

  const id = $props.id();
</script>

<div class="scelta">
  <span id="{id}-titolo">Disegno</span>
  <div role="radiogroup" aria-labelledby="{id}-titolo" class="scelte">
    <label class="interruttore">
      <input type="radio" bind:group={disegno} value="ruota" />
      <span>Ruota</span>
    </label>
    <label class="interruttore">
      <input type="radio" bind:group={disegno} value="figura" />
      <span>Figura di Lilly</span>
    </label>
  </div>
</div>

<style>
  .scelta {
    margin-top: 1rem;
  }

  .scelta > span {
    display: block;
    margin-bottom: 0.35rem;
    color: var(--testo-tenue);
    font-size: 0.78rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .scelte {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.25rem;
  }
</style>
