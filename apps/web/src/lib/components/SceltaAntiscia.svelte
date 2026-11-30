<!--
  L'interruttore degli antiscia sotto la ruota. Come la scelta del disegno: non
  ricalcola niente e non entra nell'indirizzo.
-->
<script lang="ts">
  interface Props {
    accesi: boolean;
  }

  let { accesi = $bindable() }: Props = $props();
</script>

<div class="scelta">
  <label class="interruttore">
    <input type="checkbox" bind:checked={accesi} />
    <span>Antiscia</span>
  </label>
  {#if accesi}
    <p class="suggerimento">
      Lilly, pp. 90-92: pieno l'antiscion, vuoto il contrantiscion, tratteggiato l'asse da 0° Cancro
      a 0° Capricorno. Il disegno è nostro, e non dice quali cadono su qualcosa.
    </p>
  {/if}
</div>

<style>
  .scelta {
    margin-top: 1rem;
  }
</style>
