<!--
  La pagina di un indirizzo che non risponde.

  Senza questo file SvelteKit mette la sua: un «404» e un «Not Found» in
  inglese, dentro il menù ma senza `<title>`, così che la scheda del browser e
  la cronologia mostrano l'indirizzo nudo. Qui c'è un titolo, una riga in
  italiano e la strada per tornare dentro il sito.

  Niente `Meta`: la descrizione e il canonico servono a una pagina che si può
  indicizzare, e un canonico qui dichiarerebbe pagina un indirizzo che non
  esiste — per la stessa ragione manca `og:url`. Niente `noindex` nemmeno: lo
  stato 404, che SvelteKit manda comunque, basta già a tenerla fuori dagli
  indici. L'anteprima invece sì: un collegamento sbagliato incollato in una
  chat deve mostrare il sito e un titolo, non un riquadro vuoto.
-->
<script lang="ts">
  import { page } from '$app/state';
  import AnteprimaSociale from '#lib/components/AnteprimaSociale.svelte';
  import { CODICE_CONGELATO } from '#lib/congelata.js';
  import { SECTIONS } from '#lib/navigation.js';
  import { SITE_NAME } from '#lib/project.js';
  import { titoloCompleto } from '#lib/seo.js';

  const nonTrovata = $derived(page.status === 404);
  const congelata = $derived(page.error?.code === CODICE_CONGELATO);
  const titolo = $derived(congelata ? 'Pagina ritirata' : nonTrovata ? 'Pagina non trovata' : 'Errore');
  const completo = $derived(titoloCompleto(titolo));
</script>

<AnteprimaSociale />

<svelte:head>
  <title>{completo}</title>
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:locale" content="it_IT" />
  <meta property="og:title" content={completo} />
  <meta name="twitter:title" content={completo} />
</svelte:head>

<div class="errore">
  <h1>{titolo}</h1>

  {#if congelata}
    <p>
      {page.error?.message} Il calcolo occidentale continua: l'oraria, il tema
      natale, i transiti, l'elezione e il cielo.
    </p>
  {:else if nonTrovata}
    <p>
      A questo indirizzo non c'è nessuna pagina. Se ci sei arrivato da un
      collegamento, può essere stato copiato a metà.
    </p>
  {:else}
    <p>
      La pagina non si è potuta comporre (errore {page.status}). Riprova fra
      poco, o riparti da una delle sezioni.
    </p>
  {/if}

  <ul>
    {#each SECTIONS as section (section.href)}
      <li><a href={section.href}>{section.label}</a></li>
    {/each}
    <li><a href="/metodo">Metodo</a></li>
    <li><a href="/glossario">Glossario</a></li>
  </ul>
</div>

<style>
  /* La misura della colonna di prosa di `(informativa)`, che questa pagina
     non può prendere dal layout: l'errore si mostra dentro il layout della
     radice, qualunque sia l'indirizzo sbagliato. */
  .errore {
    max-width: 42rem;
  }

  h1 {
    font-family: var(--serif);
    font-size: clamp(1.75rem, 4vw, 2.25rem);
    font-weight: 400;
    letter-spacing: -0.01em;
    margin: 0 0 0.8rem;
  }

  ul {
    padding-left: 1.2rem;
  }

  li {
    margin-bottom: 0.4rem;
  }
</style>
