# Come si lavora qui

Le cose da sapere prima di toccare il codice, che `CLAUDE.md` non dice:
gli inciampi noti (divisi per ciò che si sta facendo: si legge solo la
sezione che serve), le superfici di una dottrina e come si chiude e si apre
una voce del `TODO.md`. Come si leggono le fonti sta in `docs/fonti.md`.

## Compilare e avviare

- se il typecheck di `apps/web` cade su `config.kit.paths.origin`,
  `node_modules` è indietro rispetto al lockfile e serve un `npm install`.
- `apps/web` e `packages/mcp` vedono `core` e `lettura` compilati, non i
  sorgenti: dopo un export nuovo di `core` serve `npm run build -w
  @dodicisegni/core`, dopo una modifica a un documento di lettura `npm run
  build -w @dodicisegni/lettura`, e il server di sviluppo di Vite va
  riavviato, o risponde 500 dicendo che l'export non c'è.
- l'immagine Docker non si costruisce da questa cartella: le icone generate
  in `apps/web/static/` sono collegamenti verso `~/Progetti-dati`
  (`progetti-dati`), che nel contesto di build non portano da nessuna parte,
  e `build-icons.mjs` cade con `ENOENT`. Si costruisce da un'esportazione
  pulita (`git archive HEAD | tar -x -C <cartella vuota>`), come fa il
  server dal suo clone.
- `ruota` si compila prima di `core` (la CLI disegna): dopo una modifica al
  disegno `npm run build -w @dodicisegni/ruota`, o `core`, `mcp` e le prove
  che importano il pacchetto vedono quello vecchio.
- il server compilato si prova su una porta sua (`PORT=3187 npm start -w
  @dodicisegni/web`), così non si scontra con un server di sviluppo aperto.
- per spegnere il server di sviluppo lanciato in sottofondo si usa la porta
  (`fuser -k 5173/tcp`, o `kill $(lsof -ti tcp:5173)`), **mai** `pkill -f`
  con qualcosa del comando: il comando che lo lancia contiene la stessa
  stringa e chiude anche la shell (è successo ancora il 27 novembre). E prima di
  provare il server compilato (`npm start -w @dodicisegni/web`) va rifatto
  `npm run build`: `apps/web/build` non è nel repo e resta com'era all'ultima
  build, che può essere di settimane prima.

## Le prove e il lint

- **la premessa di una voce si verifica prima di lavorarci**, anche quando
  non è marcata *dedotto*: la 46 dava per necessaria una reimportazione del
  database che non serviva, la 43 riportava un numero che non si riproduceva,
  e la riga dedotta della 47 era invece un difetto vero che ha mosso il
  fascicolo canonico.
- **il lint si guarda intero, e prima di ogni commit**: `npm run lint | tail
  -1` è una riga vuota anche quando ci sono errori. I più frequenti: un
  controllo che i tipi danno per inutile (`no-unnecessary-condition`) su un valore che a runtime può
  arrivare sbagliato, e lì si allarga il tipo della variabile invece di
  togliere il controllo; le asserzioni di tipo superflue nelle prove, che
  `npx eslint --fix` toglie da sé.
- il fascicolo canonico (`packages/core/test/canonico.test.ts`) cade quando
  una risposta del motore cambia, ed è il suo mestiere: se il cambiamento è
  voluto si guarda il diff, si riscrivono i file con `npx vitest run
  test/canonico.test.ts -u` dentro `packages/core`, e la versione muove la
  seconda cifra (`CLAUDE.md`, *La versione*), anche quando a cambiare è solo
  il testo di un'avvertenza o di una fonte. È calcolato con Moshier e senza
  stelle fisse, apposta.
- i test che leggono le stelle fisse vogliono `packages/core/ephe/sefstars.txt`,
  che `npm run ephe:download -w @dodicisegni/core` scarica (133 KB); senza,
  vengono saltati e non falliscono.
- `npm test` con la macchina carica (un `pdftoppm`, una build) fa scadere
  le prove lente oltre i 5 secondi, in `oraria-lilly.test.ts`,
  `server.test.ts` di `mcp` e `rotte-compatte.test.ts`, e in quest'ultimo
  il worker del pool interrotto a metà di una `calc_ut` muore con `FATAL
  ERROR … napi_throw` e SIGABRT. Non è un guasto del pool: si rilancia la
  suite da sola, e passa (15 novembre 2026). Sulla CI di GitHub è successo
  il 27 novembre alla prova della Luna cosignificatrice (5069 ms), che ora
  ha un tetto suo di 20 secondi: una prova lenta che cade sulla CI si
  rilancia (`gh run rerun <id> --failed`) e, se è un tetto, le si dà il suo.
- `vitest` non mostra i `console.log` delle prove che passano: per guardare
  un valore lo si scrive in un file sotto `/tmp`.
- una prova che avvolge l'`expect` in un `try/catch` passa sempre: nel `try`
  va solo la chiamata, e l'asserzione dopo. Una prova nuova si guarda cadere
  almeno una volta senza la correzione.

## Il motore e la CLI

- la vedica è spenta: CLI, server MCP e sito la mostrano solo con
  `DODICISEGNI_VEDICA=1` (il sito alla build, `npm run dev` compreso);
- `computeJyotisha` non è una funzione della sola carta: per l'alba delle
  avastha (`stati.ts`) chiama `initEphemeris` e `lastSunrise` di
  `panchanga.ts`, con `JyotishaOptions.ephemerisPath` se c'è. Resta
  sincrona, e l'alba non usa i flag siderali.
- la CLI vuole le opzioni lunghe per tutto: `--date`, `--time`, `--lat`,
  `--lon`, `--tz`. La tabella compatta del Jyotisha si vede con `--zodiaco
  siderale --lettura --sistema jyotisha` (i varga, con `--varga`, si
  stampano senza `--lettura`), le dignità di una scuola con `--dignita
  <scuola>` e una nascita con l'ora, perché ci sia la setta.

## La pagina nel browser

- `/api/jyotish` si fa memorizzare dal browser per un giorno
  (`private, max-age=86400`): provando la pagina `/vedica` dopo aver
  cambiato il motore, il browser può mostrare la risposta vecchia, e il
  browser di prova di Chrome DevTools la conserva fra una sessione e
  l'altra. Basta cambiare di un minuto l'ora nell'indirizzo. Per la stessa
  ragione i componenti di `/vedica` mettono una guardia sui campi nuovi
  (`{#if jyotisha.arudhas}`) anche dove il tipo li dà per presenti.
- la pagina `/vedica` legge il luogo solo da `locationId`
  (`/vedica?date=1968-03-12&time=14:30&locationId=3172394` è Napoli): con
  `latitude` e `longitude` mostra il modulo vuoto, mentre `/api/jyotish` li
  accetta tutti e due.
- per provare una corsa fra due richieste in un browser si sostituisce
  `window.fetch` dalla console con una versione che ritarda la prima
  chiamata e registra se il suo `signal` risulta annullato: è come sono
  state chiuse le corse della voce 45
  (`docs/archivio/sessioni-fino-al-14-novembre-2026.md`). I campi legati
  con `bind:value` si cambiano assegnando `.value` e lanciando un evento
  `input` con `bubbles: true`.
- il server MCP del browser può riavviarsi fra una chiamata e l'altra, e gli
  id delle pagine cambiano: si riapre la pagina e si rimette l'emulazione.
- un SVG dentro la pagina non dipinge il fondo (`fondo: false`): a finestre
  dispari il suo bordo cade a mezzo punto, e il rettangolo opaco lascia lì
  una colonna semitrasparente, che sullo schermo del proprietario (Wayland)
  era una riga. Che c'entri lo strato a sé di `.ruota` (appesa) è dedotto.
  Le schermate DevTools la nascondono (RGB): si vede nel canale alfa di una
  schermata vera, o come un livello di scarto in quelle della VM
  (`cmdln-vm-test`, non `omitBackground`) a 1227 o 1229 punti.
- il menù dell'interfaccia va su due righe da tre sotto i 38rem
  (`routes/+layout.svelte`): la soglia è misurata sulla larghezza delle sei
  voci più i pulsanti, e una voce rinominata o aggiunta la sposta. Si prova
  a 360, 560 e 610 punti, con la voce attiva nella prima riga.

## Le superfici di una dottrina

Il Jyotisha è congelato (`docs/decisioni.md`). Se si riprende, le superfici sono cinque: la tabella compatta (`format.ts`), la
pagina `/vedica` (un componente per sezione), la descrizione di
`compute_jyotisha_chart` (`packages/mcp/src/tools.ts`), il documento di
lettura (`packages/lettura/src/jyotisha.ts`, con le prove in
`lettura.test.ts`) e, quando è una convenzione, `/metodo/varga` o un'altra
sottopagina di `/metodo`. Quest'ultima nessun test la confronta con la prosa,
ed è quella che si dimentica. Chi aggiunge un varga o una convenzione della
hora trova l'elenco dei testi da toccare nei commenti sopra `VARGAS`
(`varga.ts`) e `HORA_CONVENTIONS` (`hora.ts`).

Nelle scuole occidentali le superfici sono quelle del tema tropicale e del
cielo, che porta la scuola anche senza nascita (`/api/sky`, `compute_sky`,
la pagina Cielo): l'elenco completo, con quello che nessun test controlla,
sta nel commento in testa a `packages/core/src/dignita-tema.ts`.

## Le superfici di un disegno

Dove è passata la figura di Lilly (voce 52), nell'ordine:

- `packages/ruota/src/<nome>.ts` (contenuto e geometria) e `<nome>-svg.ts`;
  `index.ts` e `png.ts`; i tipi strutturali che un risultato di `core`
  soddisfa, col caso in `test/tipi.test.ts`. Niente costanti di dottrina:
  si leggono dal risultato (l'orbita è `chart.aspects`);
- le prove: i dati stampati della fonte, una prova a tappeto a seme fisso
  che nessun testo esca dal suo spazio (le larghezze sono stimate per
  eccesso su DejaVu Sans), un PNG vero;
- la CLI (`scriviResa` in `cli.ts`), la rotta (`wheel-response.ts`, e
  `computeHoraryFrom` per l'oraria), il tool `draw_*` con la frase sulle
  avvertenze e la sua larghezza nella prova delle larghezze;
- la pagina: un componente con `{@html}`, `PALETTE_PAGINA`, `fondo: false`
  (*La pagina nel browser*), i `data-corpo`
  per `Evidenza` e `StrumentiDisegno`, provato a 360 punti nei due temi e
  con «Scarica SVG» (nel file non devono restare `var()`);
- i conteggi scritti a mano: `grep -rniE 'tredici tool|quindici'` su
  `*.md`, `seo.ts` e la skill `nuova-funzione`.

## Chiudere e aprire una voce

Chiudere: togliere la riga dal `TODO.md`, `git rm` del suo file in
`docs/voci/`, e segnare

- in `docs/storia.md` una riga nella tavola delle voci chiuse, col commit
  **prima** della chiusura (quello in cui il file si legge ancora: una voce
  aperta e chiusa nella stessa sessione vuole quindi due commit) e, se la
  versione si muove, la riga nella tavola delle versioni;
- in `docs/sessioni.md` che cosa si è scelto e misurato;
- in `docs/decisioni.md`, nella sezione del suo ambito, le scelte che
  restano valide;
- nel `TODO.md`, *Dove siamo* (dopo un deploy, che la versione è pubblicata).

Quando `docs/sessioni.md` o la tavola delle versioni si allungano, il vecchio
passa in `docs/archivio/`, e l'elenco in testa al file lo dice. Nei documenti
niente numeri di riga del codice: scadono, il nome del simbolo no.

Aprire: il contrario, col numero dopo l'ultimo (il `TODO.md` dice quale), e
un file in `docs/voci/<numero>-<nome>.md` che dica priorità, come
riprodurre, quale cifra muove e come si verifica.
