<!--
  Una tabella che può essere più larga dello schermo: scorre lei, e la pagina
  no. La scelta è in `docs/decisioni.md`, *Il sito*: nessuna colonna si
  nasconde, perché in una tabella di dignità ogni colonna è una regola.

  Il fuoco da tastiera e il nome della regione ci sono **solo quando trabocca**:
  dove la tabella sta nello schermo sarebbero una fermata del tabulatore che non
  serve a niente. Le prime colonne, col nome del corpo, restano ferme.

  Lo scorrimento sta su questo contenitore e non su `<table>`: un `display:
  block` sulla tabella le toglie il ruolo per i lettori di schermo. Le regole
  delle celle ferme stanno in `app.css`, perché le celle sono di chi la usa.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    /** L'`id` del titolo che nomina la tabella. */
    titolo: string;
    /** Quante colonne restano ferme: due dove la prima è il glifo. */
    ferme?: 1 | 2;
    children: Snippet;
  }

  let { titolo, ferme = 1, children }: Props = $props();

  let contenitore = $state<HTMLDivElement>();
  let trabocca = $state(false);
  /** C'è ancora qualcosa da vedere a destra: l'ombra al bordo. */
  let resto = $state(false);
  /** La larghezza della prima colonna, da cui parte la seconda ferma. */
  let prima = $state(0);

  function misura(): void {
    if (!contenitore) return;
    const { scrollWidth, clientWidth, scrollLeft } = contenitore;
    trabocca = getComputedStyle(contenitore).overflowX === 'auto' && scrollWidth > clientWidth;
    resto = trabocca && scrollWidth - clientWidth - scrollLeft > 1;
    prima = contenitore.querySelector('tr')?.cells[0]?.getBoundingClientRect().width ?? 0;
  }

  $effect(() => {
    if (!contenitore) return;
    const osservatore = new ResizeObserver(misura);
    osservatore.observe(contenitore);
    const tabella = contenitore.querySelector('table');
    if (tabella) osservatore.observe(tabella);
    return () => osservatore.disconnect();
  });
</script>

<!-- La soglia degli 80rem può scattare senza che il contenitore cambi misura. -->
<svelte:window onresize={misura} />

<div class="cornice" class:resto>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    bind:this={contenitore}
    class="tabella-larga"
    class:trabocca
    class:due={ferme === 2}
    style:--prima="{prima}px"
    tabindex={trabocca ? 0 : undefined}
    role={trabocca ? 'region' : undefined}
    aria-labelledby={trabocca ? titolo : undefined}
    onscroll={misura}
  >
    {@render children()}
  </div>
</div>

<style>
  .cornice {
    position: relative;
  }

  /* `relative` perché il testo `.nascosto` delle celle è assoluto: senza,
     sfugge allo scorrimento e allarga la pagina lo stesso. */
  .tabella-larga {
    position: relative;
    overflow-x: auto;
  }

  .tabella-larga:focus-visible {
    outline: 2px solid var(--accento);
    outline-offset: 2px;
  }

  .cornice.resto::after {
    content: '';
    position: absolute;
    inset: 0 0 0 auto;
    width: 1.25rem;
    background: linear-gradient(to left, light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.5)), transparent);
    pointer-events: none;
  }

  /* A due colonne su uno schermo largo il margine della pagina basta alla tabella
     più larga (Bonatti, 561 punti in una colonna di 510: finisce a 1239 su 1265),
     e mostrarla intera è meglio che farla scorrere. */
  @media (min-width: 80rem) {
    .tabella-larga {
      overflow: visible;
    }
  }

  @media print {
    .tabella-larga {
      overflow: visible;
    }

    .cornice.resto::after {
      content: none;
    }
  }
</style>
