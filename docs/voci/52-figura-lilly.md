# 52. La figura di Lilly nell'oraria

**Priorità alta, taglia media.** Chiesta dal proprietario il 30 novembre
2026. Aggiungere all'oraria, **accanto** alla ruota e con un selettore, la
figura come la stampa Lilly. Che cos'altro c'è nel libro e che cosa si è
lasciato: `docs/esaminato.md`, *Le rappresentazioni grafiche*.

**Perché**: la ruota non mostra i gradi delle cuspidi e dei pianeti, la
Parte di Fortuna, l'ora planetaria, il corso della Luna, né quali pianeti
sono i significatori.

## La fonte

*Christian Astrology*, pagine in `texts/…/lilly-christian-astrology-1647/pagine/`,
passi in `trascrizioni.md`:

- **p. 33**, lo schema vuoto con le case numerate sulle linee: un quadrato,
  un quadrato interno di metà lato, e da ogni suo vertice tre linee: una al
  vertice esterno, due ai punti medi dei due lati esterni vicini. Dodici
  spazi, la prima casa a sinistra, in senso antiorario. La cuspide **è la
  linea** («upon which line you must ever place the Signe and degree»), e il
  quadrato interno è per giorno, anno e ora.
- **p. 35**, lo stesso riempito (6 gennaio 1646): segno, grado e primo sulle
  linee; i pianeti col grado nello spazio, vicino alla loro cuspide, con ℞;
  i Nodi. Nel centro «☽ a ☌ ♂ / ad ☌ ☉ / et □ ♄».
- **Il cartiglio**: p. 177 («16 July 1634, 11ʰ 0' A M, Dns: diei ☿, Hor:
  astr: ☉, ☽ a ☌ ☿ ad ☌ ♀»), p. 385 («☽ a vac: ad ☍ ☉»), p. 399 («☽ a ✶ ♂
  a ☌ ♃ / ad ☌ ♀ et ✶ ☿»), p. 437 («☽ a △ ♂ / ad ☍ ☿»), p. 439 («Die ♃,
  Hor. ☿, ☽ a ☍ ♀ / ad vac / ad □ ♂ et ♃»). Non tutte portano il signore
  del giorno e dell'ora; le separazioni e le applicazioni sono una o due.

## I dati, che ci sono già (`HoraryLilly`)

- cuspidi e corpi: `chart.houses`, `chart.bodies`; i trans-saturniani ci
  sono e nella figura di Lilly **non vanno** (i sette, i Nodi, la Fortuna);
- casa di un pianeta: p. 33 ha la regola dei cinque gradi, già in
  `lillyHouse` (`body.house` di `conditions.bodies`). In Lilly il pianeta
  entro cinque gradi dalla cuspide seguente si scrive ancora nello spazio
  precedente: il disegno segue la longitudine, la regola riguarda la virtù;
- Fortuna: `chart.dignities.lilly.conditions.partOfFortune` (longitudine e
  segno);
- giorno e ora: `conditions.hour.dayRuler` e `.ruler`;
- corso della Luna: `courses` con `body: 'luna'`: `lastPerfected` /
  `separations`, `events`, `voids` (quella di scuola `lilly`);
- significatori e casa del quesito: `significators`,
  `question.effectiveHouse`. Evidenziarli è **nostro, non di Lilly**: si
  dichiara.

## Le scelte da fare (proporre, poi `docs/decisioni.md`)

1. Quante separazioni e applicazioni nel cartiglio, e che cosa vuol dire
   «vac» prima o dopo. Lilly non lo scrive: la lettura va dichiarata.
2. La Parte di Fortuna sulla **ruota** dell'oraria, che oggi manca:
   `WheelChart` la legge da `chart.partOfFortune`, e nella `SkyChart`
   dell'oraria il campo non c'è (nemmeno `BodyTable` la riceve). Farla
   arrivare alla sola ruota della pagina o aggiungere il campo alla risposta
   (muove la seconda cifra e il fascicolo `oraria.json`).
3. Se la scelta del disegno stia nell'indirizzo, e se la figura valga anche
   per il tema natale con la scuola di Lilly (proposta: no, per ora).

## Come

- Geometria e SVG in `packages/ruota` (`figura.ts`, `figura-svg.ts`), senza
  importare da `core`: tipi ridichiarati in `types.ts`, e il caso in
  `test/tipi.test.ts`. Da `quadro.ts` si riusa ciò che fa entrare il testo
  in un poligono (`centroInscritto`, `distanzaDalBordo`, `corpoCheEntra`,
  `ritaglia`), non le celle: il quadro del nord ha un'altra geometria e va
  a segni interi. Le poste a capo con uno stellium in una casa (p. 177, la
  nona) sono il caso difficile.
- Superfici, con la skill `nuova-funzione`: pagina `/` (componente gemello
  di `QuadroVedico.svelte`, con `Evidenza`, `StrumentiDisegno` e l'etichetta
  accessibile), una rotta `api/horary/figura` come `api/jyotish/quadro`
  (PNG da `lib/server/wheel-response.ts`), un tool MCP `draw_horary_figure`
  con la sua avvertenza che il disegno non porta le avvertenze, `--svg` e
  `--png` con `--oraria` nella CLI. Oggi **nessuna** rotta o tool disegna
  l'oraria. I conteggi («tredici tool», gli endpoint) stanno in `README.md`
  e `CLAUDE.md`.
- Commit: disegno e CLI, poi superfici.

**Versione**: terza cifra (seconda, se la scelta 2 cambia una risposta).

**Verifica**: le figure di pp. 35 e 177 ricostruite coi dati stampati, cella
per cella (cuspidi, pianeti, cartiglio); il corso della Luna di pp. 177, 385
e 437 contro `computeHoraryLilly` (date giuliane, vedi `docs/esaminato.md`,
*Le figure del libro II*); nessun testo fuori dal suo spazio su molte figure
(come le prove a tappeto di `quadro`); la pagina a 360 punti e nei due temi.
