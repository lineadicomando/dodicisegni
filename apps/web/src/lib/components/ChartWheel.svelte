<script lang="ts">
  import type { TransitChart } from '@dodicisegni/core';
  import type { SVGAttributes } from 'svelte/elements';
  import type { Evidenza } from '#lib/evidenza.svelte.js';
  import {
    ASPECT_COLOR,
    ASSE_ANTISCIA,
    CENTER,
    CONTORNO_SIGLA,
    ELEMENT_COLOR,
    PADDING,
    RAGGIO_ANTISCIA,
    SIGLE_ANGOLO,
    SIGN_ELEMENT,
    SIGN_GLYPH,
    SIZE,
    ZODIAC_ORDER,
    anelloDeiTransiti,
    antisciaDi,
    arcPath,
    etichettaRuota,
    natalPointLongitude,
    natalWheelPoints,
    orientaRuota,
    polar,
    radiiFor,
    spread,
    type AnelloEsterno,
    type NatalPointId,
    type WheelChart,
    type WheelPoint,
  } from '@dodicisegni/ruota';

  interface Props {
    chart: WheelChart;
    /**
     * Transiti da disegnare in un anello esterno. Quando ci sono, le linee
     * al centro sono i loro aspetti al tema e non quelli interni al tema:
     * sovrapporre le due trame renderebbe illeggibili entrambe.
     */
    transits?: TransitChart | null;
    /**
     * Un anello esterno qualsiasi, al posto dei transiti: il secondo tema della
     * bi-ruota della sinastria (`biRuotaSinastria`). Le linee al centro sono i
     * suoi aspetti al tema di dentro.
     */
    anello?: AnelloEsterno | null;
    /**
     * I punti da disegnare al posto dei corpi del tema: quelli del composito
     * (`ruotaComposito`), coi punti medi lontani. Come in `svg.ts`.
     */
    punti?: readonly WheelPoint[] | null;
    /** Su che cosa si orienta la ruota: l'Ascendente, o la cuspide della prima (il composito). */
    orientamento?: 'ascendente' | 'cuspide';
    /**
     * Il corpo isolato: gli aspetti che non lo toccano vengono attenuati.
     *
     * Condiviso con le tabelle. Il disegno non si limita a subirlo: ogni glifo
     * è un bersaglio, e da qui la scelta può partire invece che arrivare
     * soltanto — che è il gesto naturale, e l'unico possibile con un dito.
     */
    evidenza: Evidenza;
    /**
     * Descrizione per chi non vede il disegno. Ha un valore predefinito
     * perché la ruota nasce per il tema, ma il cielo di un istante non è un
     * tema e non va annunciato come tale.
     */
    label?: string;
    /**
     * Il nodo del disegno, per chi lo deve portare via.
     *
     * Lo usa la barra degli strumenti: esportare vuol dire leggere questo SVG
     * e fissarne i valori calcolati, e per farlo bisogna averlo in mano.
     */
    elemento?: SVGSVGElement | null;
    /** Gli antiscia di Lilly, dove la carta ne porta le condizioni. Non coi transiti. */
    antiscia?: boolean;
  }

  let {
    chart,
    transits = null,
    anello = null,
    punti = null,
    orientamento = 'ascendente',
    evidenza,
    label = etichettaRuota(chart),
    elemento = $bindable(null),
    antiscia = false,
  }: Props = $props();

  const highlighted = $derived(evidenza.attivo);

  /**
   * Invio e barra spaziatrice fanno quello che fa il clic.
   *
   * Un `<g>` con `role="button"` non è un `<button>`: il browser non gli dà
   * nessuno dei due tasti, e va scritto. La barra va anche fermata, o la pagina
   * scorrerebbe di uno schermo mentre si sceglie un pianeta.
   */
  function daTastiera(event: KeyboardEvent, id: string): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    evidenza.commuta(id);
  }

  /** Ciò che fa di un corpo un pulsante. Chi non ha aspetti da isolare non lo riceve. */
  function comando(point: WheelPoint): SVGAttributes<SVGGElement> {
    return {
      role: 'button',
      tabindex: 0,
      'aria-pressed': evidenza.fissato === point.id,
      'aria-label': `${point.label}. Isola i suoi aspetti.`,
      onclick: () => evidenza.commuta(point.id),
      onkeydown: (event) => daTastiera(event, point.id),
      onmouseenter: () => evidenza.sorvola(point.id),
      onmouseleave: () => evidenza.sorvola(null),
    };
  }

  /** Ampiezza minima dell'arco di una congiunzione, in gradi. */
  const CONJUNCTION_MIN_SPAN = 5;

  /**
   * Quanto resta acceso un corpo che non è quello scelto.
   *
   * Era 0,3, ed era troppo poco: sul fondo chiaro un glifo attenuato scendeva a
   * 1,8:1 e un transitante a 1,5:1 — scegliere un pianeta non metteva gli altri
   * in secondo piano, li cancellava, e un corpo cancellato non si può più
   * scegliere. A 0,7 tutti restano sopra 3:1.
   *
   * La gerarchia non la fa questo numero: la fanno il colore d'accento, il peso
   * e il cerchio pieno che il corpo scelto si prende, e le linee degli aspetti
   * che non lo toccano — quelle non sono attenuate, non vengono disegnate.
   */
  const ATTENUATO = 0.7;

  /** Chi sta fuori: i transiti, o l'anello dato. */
  const esterno = $derived(anello ?? (transits ? anelloDeiTransiti(transits) : null));

  const R = $derived(radiiFor(esterno !== null));

  /**
   * Longitudine dell'eclittica che va posta a sinistra (ore 9).
   *
   * Con un'ora di nascita nota è l'Ascendente, secondo la convenzione della
   * carta occidentale. Senza ora non esiste un Ascendente: si ripiega su 0°
   * Ariete, e le case non vengono disegnate affatto. Nel composito è la
   * cuspide della prima, che non è l'Ascendente (`orientaRuota`).
   */
  const orientata = $derived(orientaRuota(chart, orientamento));
  const rotation = $derived(orientata.rotation);
  const hasHouses = $derived(orientata.hasHouses);

  function toXY(longitude: number, radius: number): { x: number; y: number } {
    return polar(longitude, radius, rotation);
  }

  const placedBodies = $derived(spread(punti ?? natalWheelPoints(chart), R.separation));
  const placedTransits = $derived(esterno ? spread(esterno.punti, R.outerSeparation) : []);

  const antisciaPosati = $derived(antiscia && !esterno ? antisciaDi(chart) : []);
  /** Isolando un corpo restano i suoi due segni. */
  const antisciaVisti = $derived(antisciaPosati.filter((s) => !highlighted || s.body === highlighted));

  /** Le linee al centro: gli aspetti del tema, o quelli dell'anello esterno a esso. */
  const lines = $derived.by(() => {
    const drawn = esterno
      ? esterno.aspetti
          .filter((a) => !highlighted || a.esterno === highlighted || a.interno === highlighted)
          .map((a) => ({
            aspect: a.aspect,
            orb: a.orb,
            from: esterno.punti.find((punto) => punto.id === a.esterno)?.longitude,
            to: natalPointLongitude(chart, a.interno),
          }))
      : chart.aspects
          .filter((a) => !highlighted || a.from === highlighted || a.to === highlighted)
          .map((a) => ({
            aspect: a.aspect,
            orb: a.orb,
            from: natalPointLongitude(chart, a.from),
            to: natalPointLongitude(chart, a.to),
          }));

    // Un capo mancante — un asse in un tema senza ora — darebbe una linea
    // tirata verso il centro della ruota, che non significa nulla.
    return drawn.filter(
      (line): line is { aspect: typeof line.aspect; orb: number; from: number; to: number } =>
        line.from !== undefined && line.to !== undefined,
    );
  });
</script>

<svg
  bind:this={elemento}
  viewBox="{-PADDING} {-PADDING} {SIZE + PADDING * 2} {SIZE + PADDING * 2}"
  class="wheel"
  role="img"
  aria-label={anello
    ? label
    : transits
    ? 'Ruota con il tema natale, i corpi in transito e i loro aspetti'
    : antisciaPosati.length > 0
      ? `${label}, antiscia e contrantiscia`
      : label}
>
  <!-- Settori dei segni, colorati per elemento -->
  {#each ZODIAC_ORDER as sign, index (sign)}
    {@const start = index * 30}
    {@const mid = toXY(start + 15, (R.zodiacOuter + R.zodiacInner) / 2)}
    {@const [c0, c1, c2, c3] = [
      toXY(start, R.zodiacInner),
      toXY(start, R.zodiacOuter),
      toXY(start + 30, R.zodiacOuter),
      toXY(start + 30, R.zodiacInner),
    ]}
    <path
      d="M {c0.x} {c0.y}
         L {c1.x} {c1.y}
         A {R.zodiacOuter} {R.zodiacOuter} 0 0 0 {c2.x} {c2.y}
         L {c3.x} {c3.y}
         A {R.zodiacInner} {R.zodiacInner} 0 0 1 {c0.x} {c0.y} Z"
      style:fill={ELEMENT_COLOR[SIGN_ELEMENT[sign]]}
      fill-opacity="0.12"
      stroke="var(--quadrante)"
      stroke-width="1.25"
    />
    <text
      x={mid.x}
      y={mid.y}
      class="glifo-segno"
      style:fill={ELEMENT_COLOR[SIGN_ELEMENT[sign]]}
      text-anchor="middle"
      dominant-baseline="central">{SIGN_GLYPH[sign]}</text
    >
  {/each}

  <!-- Tacche di grado: ogni 5°, più marcate ogni 10°.

       Lo spessore è 1,25 e non 1 perché il riquadro di vista è largo 852 unità
       e il disegno si posa su cinquecento pixel scarsi: a spessore 1 la tacca
       esce sotto il pixel, e l'antialiasing le toglie il poco contrasto che le
       resta. È la stessa ragione per cui le tacche vogliono `--quadrante` e non
       `--linea`: il colore da solo non bastava. -->
  {#each Array.from({ length: 72 }, (_, i) => i * 5) as degree (degree)}
    {@const outer = toXY(degree, R.zodiacInner)}
    {@const inner = toXY(degree, R.zodiacInner - (degree % 10 === 0 ? 12 : 6))}
    <line
      x1={outer.x}
      y1={outer.y}
      x2={inner.x}
      y2={inner.y}
      stroke="var(--quadrante)"
      stroke-width="1.25"
    />
  {/each}

  <!-- Chiusura dell'anello dei transiti, che lo separa dalle case -->
  {#if R.outerBodies !== undefined}
    <circle
      cx={CENTER}
      cy={CENTER}
      r={R.houseSpanOuter}
      fill="none"
      stroke="var(--quadrante)"
      stroke-width="1.25"
    />
  {/if}

  <circle
    cx={CENTER}
    cy={CENTER}
    r={R.houses}
    fill="none"
    stroke="var(--quadrante)"
    stroke-width="1.25"
  />
  <circle
    cx={CENTER}
    cy={CENTER}
    r={R.aspects}
    fill="none"
    stroke="var(--quadrante)"
    stroke-width="1.25"
  />

  {#if hasHouses}
    <!-- Cuspidi delle case -->
    {#each chart.houses as house (house.number)}
      {@const isAngular =
        house.number === 1 || house.number === 4 || house.number === 7 || house.number === 10}
      {@const outer = toXY(house.longitude, R.houseSpanOuter)}
      {@const inner = toXY(house.longitude, R.aspects)}
      {@const next = chart.houses[house.number % 12]!}
      {@const span = (next.longitude - house.longitude + 360) % 360}
      {@const label = toXY(house.longitude + span / 2, R.houseNumbers)}
      <line
        x1={outer.x}
        y1={outer.y}
        x2={inner.x}
        y2={inner.y}
        stroke={isAngular ? 'var(--accento)' : 'var(--quadrante-forte)'}
        stroke-width={isAngular ? 2.5 : 1.5}
      />
      <text
        x={label.x}
        y={label.y}
        class="numero-casa"
        text-anchor="middle"
        dominant-baseline="central">{house.number}</text
      >
    {/each}

    <!-- Etichette degli assi -->
    {#each orientata.assi as [label, longitude] (label)}
      {@const position = toXY(longitude, R.zodiacOuter + 14)}
      <text
        x={position.x}
        y={position.y}
        class="etichetta-asse"
        text-anchor="middle"
        dominant-baseline="central">{label}</text
      >
    {/each}
  {/if}

  <!-- Antiscia: pieno il segno dell'antiscion, vuoto quello del contrantiscion -->
  {#if antisciaPosati.length > 0}
    {@const [a, b] = [toXY(ASSE_ANTISCIA[0], R.zodiacInner), toXY(ASSE_ANTISCIA[1], R.zodiacInner)]}
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke="var(--quadrante-forte)"
      stroke-width="1.5"
      stroke-dasharray="7 6"
    />
  {/if}
  {#each antisciaVisti as segno (`${segno.body}-${segno.kind}`)}
    {@const punto = toXY(segno.longitude, R.zodiacInner)}
    {@const capo = toXY(segno.display, RAGGIO_ANTISCIA + 9)}
    {@const glifo = toXY(segno.display, RAGGIO_ANTISCIA)}
    <g data-antiscia={segno.kind}>
      <title>{segno.label}</title>
      <line
        x1={punto.x}
        y1={punto.y}
        x2={capo.x}
        y2={capo.y}
        stroke="var(--testo-tenue)"
        stroke-width="1"
      />
      <circle
        cx={punto.x}
        cy={punto.y}
        r="4.5"
        fill={segno.kind === 'antiscion' ? 'var(--testo-tenue)' : 'var(--sfondo)'}
        stroke="var(--testo-tenue)"
        stroke-width="1.5"
      />
      <text
        x={glifo.x}
        y={glifo.y}
        class="glifo-antiscion"
        text-anchor="middle"
        dominant-baseline="central">{segno.glyph}</text
      >
    </g>
  {/each}

  <!-- Aspetti: corda fra i due punti, arco quando sono congiunti -->
  <g class="aspetti">
    {#each lines as line, index (index)}
      {@const spessore = line.orb < 2 ? 1.8 : 1}
      <!-- L'orbita si legge dalla trasparenza: stretta è netta, larga è
           sfumata. Il pavimento è 0,7 e la cima è piena.

           A 0,4 la gradazione c'era ma le linee larghe non si vedevano: sul
           fondo chiaro stavano fra 1,57:1 e 1,81:1, dove a un oggetto grafico
           ne servono 3. Il pavimento non si può abbassare tornando a scurire i
           colori, perché è il pavimento a decidere quanto colore arriva a
           terra: i due valori vanno scelti insieme, e stanno scritti insieme —
           qui il numero, in `app.css` i colori che a questo numero reggono. -->
      {@const opacita = Math.max(0.7, 1 - line.orb / 14)}
      {#if line.aspect === 'congiunzione'}
        <!-- Una corda fra due longitudini quasi uguali è invisibile: l'arco
             la rende visibile e ne mostra l'ampiezza. -->
        <path
          d={arcPath(line.from, line.to, R.aspects, rotation, CONJUNCTION_MIN_SPAN)}
          fill="none"
          style:stroke={ASPECT_COLOR[line.aspect]}
          stroke-width={spessore + 1.2}
          stroke-opacity={opacita}
          stroke-linecap="round"
        />
      {:else}
        {@const from = toXY(line.from, R.aspects)}
        {@const to = toXY(line.to, R.aspects)}
        <line
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          style:stroke={ASPECT_COLOR[line.aspect]}
          stroke-width={spessore}
          stroke-opacity={opacita}
        />
      {/if}
    {/each}
  </g>

  <!-- Corpi in transito, nell'anello esterno -->
  {#if R.outerBodies !== undefined}
    {#each placedTransits as { point, display } (point.id)}
      {@const glyph = toXY(display, R.outerBodies)}
      {@const tickOuter = toXY(point.longitude, R.zodiacInner)}
      {@const tickInner = toXY(point.longitude, R.outerBodies + 16)}
      {@const dimmed = highlighted !== null && highlighted !== point.id}
      <g
        class="corpo transito"
        class:scelto={evidenza.fissato === point.id}
        opacity={dimmed ? ATTENUATO : 1}
        role="button"
        tabindex="0"
        aria-pressed={evidenza.fissato === point.id}
        aria-label="{point.label}. Isola i suoi aspetti."
        onclick={() => evidenza.commuta(point.id)}
        onkeydown={(event) => daTastiera(event, point.id)}
        onmouseenter={() => evidenza.sorvola(point.id)}
        onmouseleave={() => evidenza.sorvola(null)}
      >
        <!-- Il bersaglio del dito, invisibile: i glifi sono alti una ventina di
             pixel sullo schermo, molto sotto i quarantaquattro che un tocco
             vuole per non mancare il segno.

             `data-bersaglio` lo dichiara tale a chi esporta, che lo toglie: in
             un file non c'è nessun dito, e `transparent` non sopravvive al
             viaggio — vedi `lib/esporta.ts`. -->
        <circle cx={glyph.x} cy={glyph.y} r="26" fill="transparent" data-bersaglio />
        <line
          x1={tickOuter.x}
          y1={tickOuter.y}
          x2={tickInner.x}
          y2={tickInner.y}
          stroke="var(--accento)"
          stroke-width="1"
        />
        <text
          x={glyph.x}
          y={glyph.y}
          class="glifo-corpo glifo-transito"
          class:glifo-sigla={SIGLE_ANGOLO.has(point.id)}
          text-anchor="middle"
          dominant-baseline="central"
        >
          {point.glyph}{#if point.retrograde}<tspan class="retrogrado" dy="-7">℞</tspan>{/if}
          <title>{point.label}</title>
        </text>
      </g>
    {/each}
  {/if}

  <!-- Corpi del tema -->
  {#each placedBodies as { point, display } (point.id)}
    {@const glyph = toXY(display, R.bodies)}
    {@const tickOuter = toXY(point.longitude, R.houses)}
    {@const tickInner = toXY(point.longitude, R.bodies + 16)}
    <!-- Isolabile è un punto a cui una linea si può attaccare: nel composito
         l'Ascendente e i punti medi lontani non hanno aspetti. -->
    {@const isolabile = natalPointLongitude(chart, point.id as NatalPointId) !== undefined}
    {@const dimmed = highlighted !== null && highlighted !== point.id}
    <g
      class="corpo"
      class:attenuato={dimmed}
      class:scelto={evidenza.fissato === point.id}
      opacity={dimmed ? ATTENUATO : 1}
      class:fermo={!isolabile}
      {...isolabile ? comando(point) : { role: 'img', 'aria-label': point.label }}
    >
      <!-- Il bersaglio del dito: vedi il gemello nell'anello dei transiti. -->
      {#if isolabile}
        <circle cx={glyph.x} cy={glyph.y} r="26" fill="transparent" data-bersaglio />
      {/if}
      <!-- Trattino alla longitudine reale: il glifo può essere stato spostato.
           È l'unica cosa che dica dov'è davvero il corpo, e va vista. -->
      <line
        x1={tickOuter.x}
        y1={tickOuter.y}
        x2={tickInner.x}
        y2={tickInner.y}
        stroke="var(--quadrante-forte)"
        stroke-width="1.5"
      />
      <!-- Il ℞ è un apice del glifo e non un segno a sé.

           Stava su un anello suo, qualche pixel più in dentro: in uno stellium
           i marchi di tre pianeti vicini si accavallavano fra loro e con i
           trattini delle longitudini, e nessuno diceva più di chi fosse.
           Attaccato al glifo non può appartenere a nessun altro. -->
      <text
        x={glyph.x}
        y={glyph.y}
        class="glifo-corpo"
        class:glifo-punto={point.id === 'fortuna'}
        class:glifo-sigla={SIGLE_ANGOLO.has(point.id)}
        style:stroke-width={SIGLE_ANGOLO.has(point.id) ? CONTORNO_SIGLA : undefined}
        text-anchor="middle"
        dominant-baseline="central"
      >
        {point.glyph}{#if point.retrograde}<tspan class="retrogrado" dy="-7">℞</tspan>{:else if point.apice}<tspan
            class="retrogrado"
            dy="-7">{point.apice}</tspan
          >{/if}
        <title>{point.label}</title>
      </text>
    </g>
  {/each}
</svg>

<style>
  .wheel {
    width: 100%;
    height: auto;
    max-width: 44rem;
    font-family: system-ui, sans-serif;
    /* Ereditata da tutti i glifi: raddoppia il selettore U+FE0E che le mappe
       già portano, per i font che quello lo ignorano. Vedi `@dodicisegni/ruota`. */
    font-variant-emoji: text;
  }

  .glifo-segno {
    font-size: 30px;
  }

  .glifo-corpo {
    font-size: 27px;
    fill: var(--testo);
  }

  /* I transitanti portano il colore dell'accento, lo stesso degli assi: sono
     l'elemento mobile della carta, e vanno distinti a colpo d'occhio dai
     corpi di nascita anche quando i glifi sono gli stessi. */
  .glifo-transito {
    font-size: 24px;
    fill: var(--accento);
  }

  /*
   * Il glifo della Parte di Fortuna è ⊗ (U+2297), un operatore matematico:
   * i font di sistema lo disegnano molto più grande dei simboli astrologici
   * (U+2600–U+26FF) a parità di font-size. Va rimpicciolito per pareggiarlo.
   */
  .glifo-punto {
    font-size: 21px;
  }

  /* AC e MC del tema di fuori, nella bi-ruota della sinastria: due lettere, che
     alla misura di un glifo coprirebbero i vicini. Come `siglaAngolo` in `svg.ts`. */
  .glifo-transito.glifo-sigla,
  .glifo-corpo.glifo-sigla {
    font-size: 16px;
  }

  /* Fra i corpi la sigla può cadere su una cuspide: vedi `SIGLE_ANGOLO` in `ruota`. */
  .glifo-corpo.glifo-sigla:not(.glifo-transito) {
    stroke: var(--sfondo);
    stroke-linejoin: round;
    paint-order: stroke;
  }

  .retrogrado {
    font-size: 13px;
    fill: var(--testo-tenue);
  }

  .glifo-antiscion {
    font-size: 15px;
    fill: var(--testo-tenue);
  }

  /* Su uno schermo stretto la ruota scende sotto i trecento punti, e i glifi
     con lei: a dieci pixel non si distingue più ♃ da ♄, e il ℞ sparisce del
     tutto. Due rimedi insieme, perché nessuno dei due da solo basta.

     Il primo: il disegno esce dai margini del guscio e si prende la larghezza
     della finestra. Non con `100vw`, che conta anche la barra di scorrimento e
     lascerebbe la pagina scorrevole di lato, ma recuperando esattamente il
     padding che il guscio ha — che è noto, e sta scritto qui accanto. */
  @media (max-width: 30rem) {
    .wheel {
      width: calc(100% + 2.5rem);
      max-width: none;
      margin-inline: -1.25rem;
    }

    /* Il secondo: i glifi crescono più della ruota. Il disegno è lo stesso a
       ogni misura — è un SVG — ma la leggibilità no, e su un quadrante piccolo
       vale più un glifo grande di uno spazio vuoto attorno. */
    .glifo-segno {
      font-size: 38px;
    }

    .glifo-corpo {
      font-size: 36px;
    }

    .glifo-transito {
      font-size: 32px;
    }

    .glifo-punto {
      font-size: 28px;
    }

    .glifo-transito.glifo-sigla,
    .glifo-corpo.glifo-sigla {
      font-size: 21px;
    }

    .retrogrado,
    .glifo-antiscion {
      font-size: 18px;
    }

    .numero-casa,
    .etichetta-asse {
      font-size: 19px;
    }
  }

  .numero-casa {
    font-size: 15px;
    fill: var(--testo-tenue);
  }

  .etichetta-asse {
    font-size: 15px;
    font-weight: 600;
    fill: var(--accento);
    letter-spacing: 0.04em;
  }

  .corpo {
    transition: opacity 0.15s ease;
    cursor: pointer;
  }

  .corpo.fermo {
    cursor: default;
  }

  /* Il fuoco della tastiera si vede attorno al glifo e non attorno al gruppo,
     che comprende anche il trattino e arriverebbe fino all'anello dei segni. */
  .corpo:focus-visible {
    outline: none;
  }

  .corpo:focus-visible circle {
    fill: var(--accento-tenue);
    stroke: var(--accento);
    stroke-width: 2;
  }

  /* Scelto, il glifo resta acceso anche quando il puntatore è altrove: è la
     differenza fra l'aver guardato e l'aver deciso. */
  .corpo.scelto .glifo-corpo {
    fill: var(--accento);
    font-weight: 600;
  }

  .corpo.scelto circle {
    fill: var(--accento-tenue);
  }
</style>
