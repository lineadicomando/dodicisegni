<!--
  La figura quadrata di Lilly dentro la pagina: il disegno che si scarica, come
  `QuadroVedico.svelte`, coi colori della pagina al posto di quelli scritti.
  L'evidenza tocca i `data-corpo` invece di rifare l'SVG, e gli stessi nodi
  diventano pulsanti: un corpo si sceglie di qui come dalla ruota. I pulsanti si
  aggiungono al nodo già in pagina, così il file non li porta.
-->
<script lang="ts">
  import { BODY_LABEL, SIGN_LABEL, figuraSvg, type Figura, type VoceFigura } from '@dodicisegni/ruota';
  import { piuVicino, TOLLERANZA } from '#lib/bersaglio.js';
  import type { Evidenza } from '#lib/evidenza.svelte.js';
  import { PALETTE_PAGINA } from '#lib/palette-pagina.js';

  interface Props {
    figura: Figura;
    /** Di che carta è la figura: finisce nella descrizione per chi non la vede. */
    titolo: string;
    evidenza: Evidenza;
    /** Il nodo SVG, per `StrumentiDisegno`. */
    elemento?: SVGSVGElement | null;
  }

  let { figura, titolo, evidenza, elemento = $bindable(null) }: Props = $props();

  let contenitore = $state<HTMLDivElement | null>(null);

  const svg = $derived(figuraSvg(figura, { palette: PALETTE_PAGINA, fondo: false, label: titolo }));

  // Il nodo cambia a ogni ridisegno: si rilega dopo che l'HTML è entrato.
  $effect(() => {
    void svg;
    elemento = contenitore?.querySelector('svg') ?? null;
    return () => (elemento = null);
  });

  const NOMI: Readonly<Partial<Record<string, string>>> = { ...BODY_LABEL, fortuna: 'Parte di Fortuna' };

  /** Il corpo a parole, per chi sente il pulsante e per chi ci si ferma sopra. */
  function etichetta({ id, gradi, sign, retrograde }: VoceFigura): string {
    return `${NOMI[id] ?? id} ${gradi} ${SIGN_LABEL[sign]}${retrograde ? ', retrogrado' : ''}`;
  }

  interface Pulsante {
    id: string;
    testo: SVGTextElement;
    fondo: SVGRectElement;
    titolo: SVGTitleElement;
  }

  const SVG = 'http://www.w3.org/2000/svg';
  // Stato, perché l'effetto delle classi si rifaccia coi pulsanti: una figura
  // nuova può dare lo stesso SVG, e allora `svg` non cambia ma i fondi sì.
  let pulsanti = $state.raw<Pulsante[]>([]);

  /** Veste da pulsante le voci del disegno appena inserito. */
  function vesti(disegno: SVGSVGElement): Pulsante[] {
    // Un'immagine non ha pulsanti dentro: per chi non la vede diventa un gruppo.
    disegno.setAttribute('role', 'group');
    const voci = new Map(figura.case.flatMap((casa) => casa.voci.map((voce) => [voce.id as string, voce])));
    const testi = [...disegno.querySelectorAll<SVGTextElement>('[data-corpo]')];

    const vestiti = testi.flatMap((testo) => {
      const voce = voci.get(testo.dataset['corpo'] ?? '');
      if (!voce) return [];
      const { x, y, width, height } = testo.getBBox();
      // `data-bersaglio`: chi esporta lo toglie (`lib/esporta.ts`).
      const fondo = document.createElementNS(SVG, 'rect');
      for (const [nome, valore] of Object.entries({
        'data-bersaglio': '',
        x: x - 4,
        y,
        width: width + 8,
        height,
        rx: 5,
        fill: 'transparent',
      })) {
        fondo.setAttribute(nome, String(valore));
      }
      const detto = etichetta(voce);
      testo.setAttribute('role', 'button');
      testo.setAttribute('tabindex', '0');
      testo.setAttribute('aria-label', `${detto}. Evidenzia nelle tabelle.`);
      const titolo = document.createElementNS(SVG, 'title');
      titolo.textContent = detto;
      testo.append(titolo);
      return [{ id: voce.id, testo, fondo, titolo }];
    });
    // Tutti sotto la prima voce, o il fondo di una coprirebbe quella di sopra.
    testi[0]?.before(...vestiti.map(({ fondo }) => fondo));
    return vestiti;
  }

  function sotto(event: MouseEvent, tolleranza: number): string | null {
    const riquadri = pulsanti.map(({ testo }) => testo.getBoundingClientRect());
    const i = piuVicino(event.clientX, event.clientY, riquadri, tolleranza);
    return i === null ? null : (pulsanti[i]?.id ?? null);
  }

  $effect(() => {
    void svg;
    const disegno = contenitore?.querySelector('svg');
    if (!disegno) return;
    // Si legge `vestiti`, non lo stato: l'effetto non dipende da ciò che scrive.
    const vestiti = vesti(disegno);
    pulsanti = vestiti;
    const ascolto = new AbortController();
    const { signal } = ascolto;

    disegno.addEventListener(
      'click',
      (event) => {
        const dito = window.matchMedia('(pointer: coarse)').matches;
        const id = sotto(event, dito ? TOLLERANZA.dito : TOLLERANZA.puntatore);
        if (id) evidenza.commuta(id);
      },
      { signal },
    );
    // Solo col mouse: un tocco lascerebbe acceso il sorvolo, che non finisce.
    disegno.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        const id = sotto(event, TOLLERANZA.puntatore);
        disegno.classList.toggle('sopra', id !== null);
        evidenza.sorvola(id);
      },
      { signal },
    );
    disegno.addEventListener('pointerleave', () => evidenza.sorvola(null), { signal });
    for (const { id, testo, fondo } of vestiti) {
      testo.addEventListener(
        'keydown',
        (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          // La barra, se non fermata, scorre la pagina.
          event.preventDefault();
          evidenza.commuta(id);
        },
        { signal },
      );
      testo.addEventListener(
        'focus',
        () => fondo.classList.toggle('fuoco', testo.matches(':focus-visible')),
        { signal },
      );
      testo.addEventListener('blur', () => fondo.classList.remove('fuoco'), { signal });
    }

    return () => {
      ascolto.abort();
      // Una figura nuova può dare lo stesso disegno, che allora resta in pagina.
      for (const { fondo, titolo } of vestiti) {
        fondo.remove();
        titolo.remove();
      }
      pulsanti = [];
      // Il disegno che se ne va non riceve più il `pointerleave`.
      evidenza.sorvola(null);
    };
  });

  $effect(() => {
    const { attivo, fissato } = evidenza;
    // Un trans-saturniano scelto nelle tabelle qui non c'è: non attenua nessuno.
    const presente = pulsanti.some(({ id }) => id === attivo);
    for (const { id, testo, fondo } of pulsanti) {
      testo.classList.toggle('acceso', id === attivo);
      testo.classList.toggle('attenuato', presente && id !== attivo);
      testo.setAttribute('aria-pressed', String(id === fissato));
      fondo.classList.toggle('scelto', id === fissato);
    }
  });
</script>

<div class="figura" bind:this={contenitore}>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- è il nostro SVG, non input -->
  {@html svg}
</div>

<style>
  .figura :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }

  .figura :global(svg.sopra) {
    cursor: pointer;
  }

  /* Senza il peso: il neretto allarga la voce oltre il suo fondo. */
  .figura :global([data-corpo].acceso) {
    fill: var(--accento);
  }

  /* A 0,7, come nella ruota, i segni di terra e d'aria scendevano sotto 3:1. */
  .figura :global([data-corpo].attenuato) {
    opacity: 0.8;
  }

  .figura :global([data-corpo]:focus) {
    outline: none;
  }

  /* Il contorno, e non il solo colore: un significatore l'accento ce l'ha già. */
  .figura :global(rect.scelto) {
    fill: var(--accento-tenue);
    stroke: var(--accento);
    stroke-width: 1.5;
  }

  .figura :global(rect.fuoco) {
    fill: var(--accento-tenue);
    stroke: var(--accento);
    stroke-width: 3;
  }
</style>
