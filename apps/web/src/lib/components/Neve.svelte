<script lang="ts">
  import { onMount } from 'svelte';
  import type { Neve } from '#lib/cielo.svelte.js';
  import { COLOR_SCHEME_ATTRIBUTE } from '#lib/color-scheme.js';
  import { cadi, nuovoFiocco, quantiFiocchi, type Fiocco } from '#lib/neve.js';

  /**
   * La neve dietro la pagina, al posto del cielo stellato, nei giorni di
   * `lib/stagione.ts`. Si monta solo mentre cade.
   *
   * Ha le maniere di `CieloStellato.svelte`: ferma per chi ha chiesto meno
   * movimento, assente dalla carta, e nella scheda nascosta non dipinge, perché
   * `requestAnimationFrame` là non viene chiamato. Non annuncia di esserci: si
   * accende da sola, e lo stato lo dice il pulsante.
   */
  interface Props {
    neve: Neve;
  }

  let { neve }: Props = $props();

  let tela = $state<HTMLCanvasElement | null>(null);

  onMount(() => {
    const superficie = tela;
    const ctx = superficie?.getContext('2d');
    if (!superficie || !ctx) return;

    const quiete = window.matchMedia('(prefers-reduced-motion: reduce)');
    const notte = window.matchMedia('(prefers-color-scheme: dark)');

    const fiocchi: Fiocco[] = [];
    let larghezza = 0;
    let altezza = 0;
    let richiesta = 0;
    let precedente: number | null = null;

    const dipingi = (): void => {
      // Un punto oltre il bordo: a densità frazionaria l'ultima riga di pixel
      // esce dalla finestra a metà, e cancellata a metà accumula i fiocchi.
      ctx.clearRect(0, 0, larghezza + 1, altezza + 1);
      for (const fiocco of fiocchi) {
        ctx.globalAlpha = fiocco.luce;
        ctx.beginPath();
        ctx.arc(
          fiocco.x * larghezza + Math.sin(fiocco.fase) * fiocco.onda,
          fiocco.y * altezza,
          fiocco.raggio,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    };

    // Il colore si legge da `color` e non da `--neve`: una proprietà
    // personalizzata torna com'è scritta, `light-dark()` compreso, che il
    // `canvas` non sa risolvere. Si rilegge a ogni fotogramma e al `load`: se
    // lo script parte prima che arrivi il foglio di stile, il colore letto allora
    // è il nero di partenza.
    const colora = (): void => {
      ctx.fillStyle = getComputedStyle(superficie).color;
      dipingi();
    };

    const misura = (): void => {
      const densita = Math.min(2, window.devicePixelRatio || 1);
      larghezza = window.innerWidth;
      altezza = window.innerHeight;
      superficie.width = Math.round(larghezza * densita);
      superficie.height = Math.round(altezza * densita);
      ctx.setTransform(densita, 0, 0, densita, 0, 0);

      // Chi sta già cadendo resta dov'è: un telefono ridimensiona la finestra
      // ogni volta che la barra dell'indirizzo si ritira.
      const quanti = quantiFiocchi(larghezza, altezza);
      while (fiocchi.length < quanti) fiocchi.push(nuovoFiocco(Math.random));
      fiocchi.length = quanti;
      // Cambiare misura azzera il contesto, colore compreso.
      colora();
    };

    // Il tetto sul passo evita il salto al ritorno da una scheda nascosta.
    const passo = (ora: number): void => {
      const delta = precedente === null ? 0 : Math.min(0.05, (ora - precedente) / 1000);
      precedente = ora;
      for (const fiocco of fiocchi) cadi(fiocco, delta, altezza, Math.random);
      colora();
      richiesta = requestAnimationFrame(passo);
    };

    const riparti = (): void => {
      cancelAnimationFrame(richiesta);
      precedente = null;
      if (!quiete.matches) richiesta = requestAnimationFrame(passo);
    };

    const osservatore = new MutationObserver(colora);
    osservatore.observe(document.documentElement, { attributeFilter: [COLOR_SCHEME_ATTRIBUTE] });
    notte.addEventListener('change', colora);
    quiete.addEventListener('change', riparti);
    window.addEventListener('resize', misura);
    window.addEventListener('load', colora);

    misura();
    riparti();

    return () => {
      cancelAnimationFrame(richiesta);
      osservatore.disconnect();
      notte.removeEventListener('change', colora);
      quiete.removeEventListener('change', riparti);
      window.removeEventListener('resize', misura);
      window.removeEventListener('load', colora);
    };
  });
</script>

<!-- Un Esc già speso, per esempio a chiudere l'elenco delle località, non
     spegne anche la neve. -->
<svelte:window
  onkeydown={(evento) => {
    if (evento.key === 'Escape' && !evento.defaultPrevented) neve.spegni();
  }}
/>

<canvas bind:this={tela} aria-hidden="true"></canvas>

<style>
  /* Dove sta il cielo stellato, e per le stesse ragioni. */
  canvas {
    position: fixed;
    inset: 0;
    z-index: 0;
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
    color: var(--neve);
  }

  @media print {
    canvas {
      display: none;
    }
  }
</style>
