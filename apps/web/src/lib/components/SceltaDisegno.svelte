<!--
  La scelta fra la ruota e la figura di Lilly. Sta sotto il disegno e non fra
  le opzioni: non ricalcola niente. Non entra nell'indirizzo, come lo stile del
  quadro in `/vedica`.
-->
<script lang="ts">
  import SceltaFra from './SceltaFra.svelte';

  interface Props {
    disegno: 'ruota' | 'figura';
  }

  let { disegno = $bindable() }: Props = $props();
</script>

<SceltaFra
  bind:valore={disegno}
  etichetta="Disegno"
  voci={[
    { valore: 'ruota', testo: 'Ruota' },
    { valore: 'figura', testo: 'Figura di Lilly' },
  ]}
/>
