<!--
  L'immagine delle anteprime: la stessa per tutto il sito, il sigillo di
  `static/og.png`, che `scripts/build-icons.mjs` rasterizza dal favicon.

  Sta in un componente suo perché la dichiarano in due: `Meta`, su ogni pagina
  che si può indicizzare, e la pagina d'errore, che `Meta` non lo usa ma un
  collegamento sbagliato incollato in una chat lo riceve comunque. Così
  l'immagine, le sue misure e la sua descrizione si scrivono una volta.
-->
<script lang="ts">
  import { page } from '$app/state';
  import { SITE_NAME } from '#lib/project.js';

  /**
   * L'anteprima, in indirizzo assoluto: un `/og.png` qui non lo risolve
   * nessuno, perché chi legge questi tag non è il browser che ha caricato la
   * pagina ma un server che ne ha ricevuto solo l'HTML. È la ragione per cui
   * `ORIGIN` va dichiarato in produzione — vedi il README.
   */
  const immagine = $derived(`${page.url.origin}/og.png`);
  const descrizione = `Il sigillo di ${SITE_NAME}: una stella a dodici punte dentro due cerchi`;
</script>

<svelte:head>
  <meta property="og:image" content={immagine} />
  <meta property="og:image:type" content="image/png" />
  <!-- Le misure dichiarate risparmiano a chi compone l'anteprima di scaricare
       l'immagine per sapere quanto è grande: senza, alcune piattaforme la
       trattano come piccola e ripiegano sul riquadro stretto. -->
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={descrizione} />

  <!-- Il riquadro grande: con `summary` la stessa immagine finirebbe in un
       quadratino di lato fisso, ritagliata al centro. L'immagine si dichiara
       anche qui, benché in sua mancanza valga `og:image`: è la stessa, e
       scriverla costa una riga invece di contare su un ripiego. -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={immagine} />
  <meta name="twitter:image:alt" content={descrizione} />
</svelte:head>
