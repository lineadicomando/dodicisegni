<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import {
    ASTRI,
    DERIVA,
    TAVOLOZZE,
    aJ2000,
    arco,
    aspettoDi,
    avvolgi,
    luce,
    mercatore,
    mezzanotte,
    proietta,
    quanteStelle,
    rumore,
    scalaDi,
    scarto,
    seminaStelle,
    sorteggio,
    tinta,
    viaLattea,
    type Colore,
    type Punto,
    type Stella,
    type Tavolozza,
    type Vista,
  } from '#lib/cielo.js';
  import type { Cielo } from '#lib/cielo.svelte.js';
  import {
    COLOR_SCHEME_ATTRIBUTE,
    readColorScheme,
    resolveColorScheme,
    type ColorScheme,
  } from '#lib/color-scheme.js';

  /**
   * Il fondale: un `canvas` fisso dietro tutta la pagina, che il pulsante
   * della stella nella testata accende e spegne. Che cosa ci sta sopra, e
   * quanto è vero, lo dice `lib/cielo.ts`.
   *
   * Il catalogo e i pianeti si caricano alla prima accensione: chi non preme il
   * pulsante non scarica le stelle. I pianeti li dà `/api/sky` senza parametri,
   * cioè adesso e senza un luogo; se la rotta non risponde restano le stelle.
   *
   * Un `canvas` e non un SVG animato: le stelle sono qualche centinaio e
   * cambiano trasparenza a ogni fotogramma, e altrettanti nodi del documento da
   * ritoccare sessanta volte al secondo costerebbero molto più che ridisegnare
   * dei cerchi. Del disegno, qui, c'è solo il pennello — la geometria sta in
   * `lib/cielo.ts`, dove si può provare senza un browser.
   */
  interface Props {
    cielo: Cielo;
  }

  let { cielo }: Props = $props();

  let tela = $state<HTMLCanvasElement | null>(null);
  let larghezza = $state(0);
  let altezza = $state(0);
  let scelta = $state<ColorScheme>('auto');
  let sistemaScuro = $state(false);
  /** Chi ha chiesto meno movimento: il cielo c'è, ma sta fermo. */
  let immobile = $state(false);

  const aspetto = $derived(resolveColorScheme(scelta, sistemaScuro));

  /** Un seme fisso: la polvere e le nubi non cambiano fra un'accensione e l'altra. */
  const SEME = 1647;
  /** Metà altezza del panorama della Via Lattea, in gradi stirati. */
  const MEZZO = 60;
  /** Pixel per grado del panorama: è una nebbia, e si ingrandisce. */
  const GRANA = 2;

  type Fissa = Pick<Stella, 'raggio' | 'luce' | 'fase' | 'ritmo'> & { lon: number; y: number };
  /** Una figura: la longitudine della prima stella e gli scarti delle altre da lei. */
  interface Figura {
    nome: string;
    lon: number;
    punti: { gradi: number; y: number; raggio: number }[];
    linee: (readonly [number, number])[];
    /** Dove va il nome: a metà della figura, sotto la sua stella più bassa. */
    piede: { gradi: number; y: number };
  }
  interface Nebulosa {
    lon: number;
    y: number;
    gradi: number;
  }
  interface Astro {
    id: string;
    nome: string;
    lon: number;
    y: number;
  }

  let volta = $state.raw<{ stelle: Fissa[]; figure: Figura[]; nebulose: Nebulosa[] } | null>(null);
  let astri = $state.raw<Astro[]>([]);

  let polvere: Stella[] = [];
  /** Le misure su cui poggia il cielo: sotto una soglia non si rifà. */
  let misure = { larghezza: 0, altezza: 0 };
  /** Resta fuori dall'effetto: cambiando aspetto il cielo prosegue da dov'era. */
  let tempo = 0;
  const partenza = mezzanotte(new Date());

  async function apriVolta(): Promise<void> {
    const { CATALOGO, FIGURE, NEBULOSE } = await import('#lib/stelle.js');
    const caso = sorteggio(SEME);
    const stelle: Fissa[] = [];
    for (let i = 0; i < CATALOGO.length; i += 3) {
      stelle.push({
        lon: CATALOGO[i]!,
        y: mercatore(CATALOGO[i + 1]!),
        ...aspettoDi(CATALOGO[i + 2]!),
        fase: caso() * Math.PI * 2,
        ritmo: 0.35 + caso() * 0.75,
      });
    }

    const figure = FIGURE.map(({ nome, linee }): Figura => {
      const indici = [...new Set(linee.flat())];
      const lon = stelle[indici[0]!]!.lon;
      const punti = indici.map((indice) => {
        const stella = stelle[indice]!;
        return { gradi: scarto(stella.lon, lon), y: stella.y, raggio: stella.raggio };
      });
      const gradi = punti.map((punto) => punto.gradi);
      return {
        nome,
        lon,
        punti,
        linee: linee.flatMap((linea) =>
          linea.slice(1).map((a, i) => [indici.indexOf(linea[i]!), indici.indexOf(a)] as const),
        ),
        piede: {
          gradi: (Math.min(...gradi) + Math.max(...gradi)) / 2,
          y: Math.min(...punti.map((punto) => punto.y)),
        },
      };
    });

    const nebulose = NEBULOSE.map(({ lon, lat, gradi }) => ({ lon, y: mercatore(lat), gradi }));
    volta = { stelle, figure, nebulose };
  }

  async function chiamaAstri(): Promise<void> {
    const { fetchSky } = await import('#lib/api.js');
    const { sky } = await fetchSky(new URLSearchParams());
    const adesso = new Date();
    astri = sky.bodies
      .filter(({ id }) => id in ASTRI)
      .map(({ id, name, longitude, latitude }) => ({
        id,
        nome: name,
        lon: aJ2000(longitude, adesso),
        y: mercatore(latitude),
      }));
  }

  $effect(() => {
    if (!cielo.acceso) return;
    // È un ornamento: se qualcosa non arriva si dipinge il resto, in silenzio.
    if (!untrack(() => volta)) void apriVolta().catch(() => undefined);
    void chiamaAstri().catch(() => undefined);
  });

  onMount(() => {
    scelta = readColorScheme();

    const notte = window.matchMedia('(prefers-color-scheme: dark)');
    const quiete = window.matchMedia('(prefers-reduced-motion: reduce)');
    sistemaScuro = notte.matches;
    immobile = quiete.matches;

    const seguiNotte = () => (sistemaScuro = notte.matches);
    const seguiQuiete = () => (immobile = quiete.matches);
    notte.addEventListener('change', seguiNotte);
    quiete.addEventListener('change', seguiQuiete);

    // Il pulsante scrive sull'attributo di `<html>`, non qui: è da lì che si
    // viene a sapere che la luce è cambiata.
    const osservatore = new MutationObserver(() => (scelta = readColorScheme()));
    osservatore.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [COLOR_SCHEME_ATTRIBUTE],
    });

    return () => {
      notte.removeEventListener('change', seguiNotte);
      quiete.removeEventListener('change', seguiQuiete);
      osservatore.disconnect();
    };
  });

  /**
   * Prende le misure, se sono cambiate abbastanza da meritarlo.
   *
   * La soglia esiste per i telefoni: la barra dell'indirizzo che si ritira
   * mentre si scorre cambia l'altezza della finestra di qualche decina di
   * pixel, e senza soglia il cielo cambierebbe scala a ogni scorrimento.
   */
  function misura(): void {
    const cambiata =
      Math.abs(misure.larghezza - larghezza) > 48 || Math.abs(misure.altezza - altezza) > 96;
    if (!cambiata && polvere.length > 0) return;
    polvere = seminaStelle(quanteStelle(larghezza, altezza), sorteggio(SEME));
    misure = { larghezza, altezza };
  }

  /** La Via Lattea di tutto il giro, dipinta una volta sola e poi fatta scorrere. */
  function panorama(tavolozza: Tavolozza): HTMLCanvasElement {
    const nebbia = document.createElement('canvas');
    nebbia.width = 360 * GRANA;
    nebbia.height = 2 * MEZZO * GRANA;
    const ctx = nebbia.getContext('2d');
    if (!ctx) return nebbia;
    const immagine = ctx.createImageData(nebbia.width, nebbia.height);
    const nubi = rumore(sorteggio(SEME));
    for (let j = 0; j < nebbia.height; j += 1) {
      const stirata = MEZZO - j / GRANA;
      // L'inversa di `mercatore`.
      const lat = (Math.atan(Math.sinh((stirata * Math.PI) / 180)) * 180) / Math.PI;
      for (let i = 0; i < nebbia.width; i += 1) {
        const quanta = viaLattea(360 - i / GRANA, lat, nubi) * tavolozza.via * tavolozza.intensita;
        immagine.data.set([...tavolozza.nebbia, Math.round(quanta * 255)], (j * nebbia.width + i) * 4);
      }
    }
    ctx.putImageData(immagine, 0, 0);
    return nebbia;
  }

  /**
   * A strisce, perché ognuna scenda di quanto l'eclittica s'incurva là. Larghe
   * un numero intero di pixel: con un bordo a metà si vedrebbero le giunture.
   */
  function stendi(ctx: CanvasRenderingContext2D, nebbia: HTMLCanvasElement, vista: Vista): void {
    const passo = 12;
    const alta = 2 * MEZZO * vista.scala;
    const larga = (passo / vista.scala) * GRANA;
    for (let x = 0; x < vista.larghezza; x += passo) {
      const lon = vista.centro + (vista.larghezza / 2 - x) / vista.scala;
      const da = avvolgi(360 - lon, 0, 360) * GRANA;
      const y = vista.altezza / 2 + arco(x + passo / 2, vista) - alta / 2;
      ctx.drawImage(nebbia, da, 0, larga, nebbia.height, x, y, passo, alta);
      // La striscia a cavallo del giro: quel che manca lo dà l'altro capo.
      if (da + larga > nebbia.width) {
        const oltre = nebbia.width - da;
        ctx.drawImage(nebbia, 0, 0, larga, nebbia.height, x + (oltre / larga) * passo, y, passo, alta);
      }
    }
  }

  function disco(ctx: CanvasRenderingContext2D, { x, y }: Punto, raggio: number): void {
    ctx.beginPath();
    ctx.arc(x, y, raggio, 0, Math.PI * 2);
    ctx.fill();
  }

  function alone(
    ctx: CanvasRenderingContext2D,
    { x, y }: Punto,
    raggio: number,
    colore: Colore,
    alfa: number,
  ): void {
    const sfuma = ctx.createRadialGradient(x, y, 0, x, y, raggio);
    sfuma.addColorStop(0, tinta(colore, alfa));
    // Una caduta ripida e senza gradino: con due soli colori si vede il disco.
    for (const t of [0.15, 0.3, 0.5, 0.75, 1]) {
      sfuma.addColorStop(t, tinta(colore, alfa * (1 - t) ** 3));
    }
    ctx.fillStyle = sfuma;
    disco(ctx, { x, y }, raggio);
  }

  /**
   * La Luna con la sua fase: crescente è illuminata a destra, dove sta il Sole.
   * Sulla carta l'inchiostro è l'ombra, e si riempie la parte opposta.
   */
  function luna(
    ctx: CanvasRenderingContext2D,
    { x, y }: Punto,
    raggio: number,
    colore: Colore,
    elongazione: number,
    forza: number,
  ): void {
    ctx.fillStyle = tinta(colore, 0.16 * forza);
    disco(ctx, { x, y }, raggio);
    const angolo = avvolgi(elongazione + (aspetto === 'light' ? 180 : 0), 0, 360);
    const taglio = Math.cos((angolo * Math.PI) / 180);
    ctx.save();
    ctx.translate(x, y);
    if (angolo > 180) ctx.scale(-1, 1);
    ctx.fillStyle = tinta(colore, 0.95 * forza);
    ctx.beginPath();
    ctx.arc(0, 0, raggio, -Math.PI / 2, Math.PI / 2);
    ctx.ellipse(0, 0, Math.abs(taglio) * raggio, raggio, 0, Math.PI / 2, -Math.PI / 2, taglio > 0);
    ctx.fill();
    ctx.restore();
  }

  function dipingi(
    ctx: CanvasRenderingContext2D,
    tavolozza: Tavolozza,
    nebbia: HTMLCanvasElement,
    carattere: string,
  ): void {
    const forza = tavolozza.intensita;
    const vista: Vista = {
      larghezza,
      altezza,
      centro: partenza + tempo * DERIVA,
      scala: scalaDi(misure.larghezza, misure.altezza),
    };
    const { scala } = vista;
    const dentro = ({ x, y }: Punto, margine: number): boolean =>
      x > -margine && x < larghezza + margine && y > -margine && y < altezza + margine;

    const sfumatura = ctx.createLinearGradient(0, 0, 0, altezza);
    sfumatura.addColorStop(0, tinta(tavolozza.cieloAlto, 1));
    sfumatura.addColorStop(1, tinta(tavolozza.cieloBasso, 1));
    ctx.fillStyle = sfumatura;
    // Un punto oltre il bordo, per le densità frazionarie: vedi `Neve.svelte`.
    ctx.fillRect(0, 0, larghezza + 1, altezza + 1);

    stendi(ctx, nebbia, vista);

    // La polvere scorre con le stelle, alla stessa velocità, e si ripete ogni
    // schermo: è troppo minuta perché si riconosca.
    const scorso = tempo * DERIVA * scala;
    for (const grano of polvere) {
      const x = avvolgi(grano.x * larghezza + scorso, 0, larghezza);
      const y = avvolgi(grano.y * altezza + arco(x, vista), 0, altezza);
      ctx.fillStyle = tinta(tavolozza.stella, luce(grano, tempo) * forza);
      disco(ctx, { x, y }, grano.raggio);
    }

    // L'eclittica, la strada che il Sole, la Luna e i pianeti non lasciano mai.
    ctx.lineWidth = 1;
    ctx.strokeStyle = tinta(tavolozza.linea, tavolozza.trama * 0.55 * forza);
    ctx.setLineDash([2, 7]);
    ctx.lineDashOffset = -scorso;
    ctx.beginPath();
    for (let x = -24; x <= larghezza + 24; x += 24) ctx.lineTo(x, altezza / 2 + arco(x, vista));
    ctx.stroke();
    ctx.setLineDash([]);

    if (volta) {
      for (const { lon, y, gradi } of volta.nebulose) {
        const punto = proietta(vista, scarto(lon, vista.centro), y);
        const raggio = gradi * scala;
        if (dentro(punto, raggio)) alone(ctx, punto, raggio, tavolozza.nebbia, 0.6 * forza);
      }

      for (const stella of volta.stelle) {
        const punto = proietta(vista, scarto(stella.lon, vista.centro), stella.y);
        if (!dentro(punto, 20)) continue;
        const ora = luce(stella, tempo) * forza;
        if (stella.raggio > 1.7) {
          alone(ctx, punto, stella.raggio * 7, tavolozza.nebbia, 0.6 * ora);
        }
        ctx.fillStyle = tinta(tavolozza.stella, ora);
        disco(ctx, punto, stella.raggio);
      }
    }

    ctx.font = `11px ${carattere}`;
    ctx.textBaseline = 'middle';

    for (const figura of volta?.figure ?? []) {
      const base = scarto(figura.lon, vista.centro);
      const punti = figura.punti.map((punto) => proietta(vista, base + punto.gradi, punto.y));
      if (!punti.some((punto) => dentro(punto, 60))) continue;

      ctx.strokeStyle = tinta(tavolozza.linea, tavolozza.trama * forza);
      ctx.beginPath();
      for (const [da, a] of figura.linee) {
        const [uno, altro] = [punti[da]!, punti[a]!];
        const lunga = Math.hypot(altro.x - uno.x, altro.y - uno.y);
        // La linea si ferma prima della stella, come sugli atlanti.
        const [prima, dopo] = [figura.punti[da]!.raggio + 3, figura.punti[a]!.raggio + 3];
        if (lunga <= prima + dopo) continue;
        const [vx, vy] = [(altro.x - uno.x) / lunga, (altro.y - uno.y) / lunga];
        ctx.moveTo(uno.x + vx * prima, uno.y + vy * prima);
        ctx.lineTo(altro.x - vx * dopo, altro.y - vy * dopo);
      }
      ctx.stroke();

      ctx.fillStyle = tinta(tavolozza.figura, 0.85 * forza);
      for (const [i, punto] of punti.entries()) disco(ctx, punto, figura.punti[i]!.raggio);

      const piede = proietta(vista, base + figura.piede.gradi, figura.piede.y);
      ctx.textAlign = 'center';
      ctx.fillStyle = tinta(tavolozza.figura, 0.6 * forza);
      ctx.fillText(figura.nome, piede.x, piede.y + 22);
    }

    const sole = astri.find(({ id }) => id === 'sole');
    ctx.textAlign = 'left';
    for (const { id, nome, lon, y } of astri) {
      const { raggio, [aspetto]: colore } = ASTRI[id]!;
      const punto = proietta(vista, scarto(lon, vista.centro), y);
      if (!dentro(punto, 90)) continue;

      alone(ctx, punto, raggio * (id === 'sole' ? 6 : 4), colore, 0.6 * forza);
      if (id === 'luna' && sole) luna(ctx, punto, raggio, colore, lon - sole.lon, forza);
      else {
        ctx.fillStyle = tinta(colore, 0.95 * forza);
        disco(ctx, punto, raggio);
      }
      if (id === 'saturno') {
        ctx.strokeStyle = tinta(colore, 0.8 * forza);
        ctx.beginPath();
        ctx.ellipse(punto.x, punto.y, raggio * 2.1, raggio * 0.7, -0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = tinta(colore, 0.75 * forza);
      ctx.fillText(nome, punto.x + raggio + 7, punto.y);
    }
  }

  $effect(() => {
    // Le dipendenze si dichiarano leggendole: aspetto, misure e quiete devono
    // far ricominciare l'effetto, perché ognuna cambia quel che si vede.
    const acceso = cielo.acceso;
    const tavolozza = TAVOLOZZE[aspetto];
    const fermo = immobile;
    if (!tela || !acceso || larghezza === 0 || altezza === 0) return;

    const ctx = tela.getContext('2d');
    if (!ctx) return;

    // Oltre il doppio non si vede la differenza e si dipingono quattro volte i
    // pixel: su uno schermo a densità tripla è tutto costo e niente resa.
    const densita = Math.min(2, window.devicePixelRatio || 1);
    tela.width = Math.round(larghezza * densita);
    tela.height = Math.round(altezza * densita);
    ctx.setTransform(densita, 0, 0, densita, 0, 0);

    misura();
    const nebbia = panorama(tavolozza);
    const carattere = getComputedStyle(document.body).fontFamily;

    if (fermo) {
      // Fermo, il cielo si ridipinge solo quando arrivano le stelle o i pianeti.
      void [volta, astri];
      dipingi(ctx, tavolozza, nebbia, carattere);
      return;
    }

    let precedente: number | null = null;
    let richiesta = 0;

    // Il tempo si accumula a passi invece di venire dall'orologio: in una
    // scheda in secondo piano `requestAnimationFrame` non viene chiamato, e
    // tornando si ripartirebbe con un salto di minuti. Il tetto sul passo lo
    // impedisce, e nel frattempo la scheda nascosta non dipinge nulla — che è
    // l'unica gestione della batteria di cui questo effetto abbia bisogno.
    const passo = (ora: number) => {
      const delta = precedente === null ? 0 : Math.min(0.05, (ora - precedente) / 1000);
      precedente = ora;
      tempo += delta;
      dipingi(ctx, tavolozza, nebbia, carattere);
      richiesta = requestAnimationFrame(passo);
    };

    richiesta = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(richiesta);
  });
</script>

<svelte:window
  bind:innerWidth={larghezza}
  bind:innerHeight={altezza}
  onkeydown={(evento) => {
    if (evento.key === 'Escape' && cielo.acceso) cielo.spegni();
  }}
/>

<!-- Il disegno non porta informazione e non va letto: `aria-hidden`. Che sia
     comparso però va detto — ci si arriva anche col solo tasto Invio sul
     pulsante — e con lui il modo di mandarlo via. -->
<canvas class="cielo" class:acceso={cielo.acceso} bind:this={tela} aria-hidden="true"></canvas>

<p class="nascosto" aria-live="polite">
  {#if cielo.acceso}
    Cielo stellato acceso sullo sfondo. Premi Esc per spegnerlo.
  {/if}
</p>

<style>
  /*
   * Dietro tutto e fuori dalla portata del dito: il guscio si prende sopra un
   * livello suo, in `+layout.svelte`.
   *
   * `position: fixed` e non `absolute` perché il cielo non scorre con la
   * pagina: le stelle si muovono per conto loro, e vederle scivolare via
   * mentre si scende in una tabella di aspetti sarebbe un movimento di troppo.
   */
  .cielo {
    position: fixed;
    inset: 0;
    z-index: 0;
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
    opacity: 0;
    /* Spento resta fuori dal disegno del browser; l'attesa sulla visibilità è
       lunga quanto la dissolvenza, se no sparirebbe di colpo a metà. */
    visibility: hidden;
    transition:
      opacity 900ms ease,
      visibility 0s linear 900ms;
  }

  .cielo.acceso {
    opacity: 1;
    visibility: visible;
    transition:
      opacity 900ms ease,
      visibility 0s linear 0s;
  }

  /* Chi ha chiesto meno movimento non vuole nemmeno una comparsa in
     dissolvenza: il cielo c'è o non c'è. */
  @media (prefers-reduced-motion: reduce) {
    .cielo {
      transition: none;
    }
  }

  /* Su carta non c'è nessun giro di pulsante da fare, e un fondo pieno di
     stelle è inchiostro speso per niente. */
  @media print {
    .cielo {
      display: none;
    }
  }
</style>
