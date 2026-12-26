# Come si lavora qui

Le cose da sapere prima di toccare il codice, che `CLAUDE.md` non dice:
gli inciampi noti (divisi per ciò che si sta facendo: si legge solo la
sezione che serve), le superfici di una dottrina e come si chiude e si apre
una voce del `TODO.md`. Come si leggono le fonti sta in `docs/fonti.md`.

## Compilare e avviare

- se il typecheck di `apps/web` cade su `config.kit.paths.origin`,
  `node_modules` è indietro rispetto al lockfile e serve un `npm install`. Se
  `node_modules` è vuoto (è successo il 9 dicembre), `npm ci` e poi la build di
  `ruota`, `lettura`, `core` e `geo`, che `mcp` e `web` leggono compilati.
- `npx vitest run` si lancia dentro il pacchetto (`packages/mcp`…): dalla radice
  non trova le dipendenze del workspace e cade prima di cominciare.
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
- TypeScript 6 non include più da sé i tipi di `node_modules/@types`: un pacchetto senza `types`
  non vede `URL` né `URLSearchParams`. `lettura` li prende da `lib: ["ES2023", "DOM"]`, che non è
  una dipendenza da Node (9 dicembre 2026).
- `ruota` si compila prima di `core` (la CLI disegna): dopo una modifica al
  disegno `npm run build -w @dodicisegni/ruota`, o `core`, `mcp` e le prove
  che importano il pacchetto vedono quello vecchio.
- il server compilato si prova su una porta sua (`PORT=3187 npm start -w
  @dodicisegni/web`), così non si scontra con un server di sviluppo aperto.
- prima di provare il server compilato va rifatto `npm run build`: `apps/web/build` non è nel repo e
  resta com'era all'ultima build.
- **un server in sottofondo**: prima si guarda se la porta è libera (`fuser 3187/tcp`), e se è occupata ci si
  ferma e se ne prende un'altra; poi si tiene il suo pid (`node … & S=$!`) e si spegne quello (`kill $S`). Mai `pkill -f`, e
  `fuser -k` solo su una porta che si è aperta da sé: il 25 dicembre uno script ha trovato occupata la 3100, è andato avanti lo stesso
  e ha chiuso il processo di qualcun altro.

## Le prove e il lint

- **Tutti i controlli, a parti parallele** (un paio di minuti): prima `npm run typecheck`, da solo, che ricompila i
  pacchetti e rigenera i tipi di `svelte-kit`; poi `core` (`npx vitest run --maxWorkers=4` nel pacchetto), dopo qualche
  secondo `ruota` (`--maxWorkers=3`: due `vitest` partiti insieme si pestano `node_modules/.vitest-cache`), e intanto
  `npx eslint packages`; poi `lettura`, `geo`, `mcp` e `npx eslint apps`; per ultimo `web`, da solo. Tutto insieme no: su
  dodici thread scadono i tempi di `web`. Il lint insieme al typecheck o a `web` dà falsi
  `no-unnecessary-type-assertion`. `mcp` legge `core` e `lettura` compilati: dopo una modifica la build viene prima.
- **dopo `npm version` o un cambio di ramo il typecheck viene prima del lint**, anche se si è toccato solo un testo: senza, `npx
  eslint apps` dà dieci falsi `no-unnecessary-type-assertion`. L'uscita di una prova caduta si legge prima di rilanciarla, o il log va perso.
- **la lettura di prova di un prompt**: con `core` e `lettura` compilati, uno script sotto `/tmp` compone il documento
  (`letturaRivoluzioneDaIncollare` e simili, coi `format…Compact`) e un agente senza contesto lo legge, scrive la lettura e poi la critica: ogni dato
  da quale riga viene, che cosa ha supplito a memoria, quali frasi si contraddicono. Le prove dicono che una frase c'è, non che si
  capisce: nella voce 87 ogni lettura ha trovato un difetto vero.
- **la premessa di una voce si verifica prima di lavorarci**, anche quando
  non è marcata *dedotto*: la 46 dava per necessaria una reimportazione del
  database che non serviva, la 43 riportava un numero che non si riproduceva,
  e la riga dedotta della 47 era invece un difetto vero che ha mosso il
  fascicolo canonico.
- **il lint si guarda intero, e prima di ogni commit**: `npm run lint | tail -1` è una riga vuota anche quando ci sono
  errori. I più frequenti: `no-unnecessary-condition` su un valore che a runtime può arrivare sbagliato (si allarga il
  tipo della variabile, non si toglie il controllo) e le asserzioni superflue nelle prove, che `npx eslint --fix` toglie.
  Ma non il `GET(event as never)` delle prove delle rotte: il lint lo dà per superfluo solo coi tipi di `.svelte-kit`
  vecchi, e senza svelte-check cade.
- il fascicolo canonico (`packages/core/test/canonico.test.ts`) cade quando
  una risposta del motore cambia, ed è il suo mestiere: se il cambiamento è
  voluto si guarda il diff, si riscrivono i file con `npx vitest run
  test/canonico.test.ts -u` dentro `packages/core`, e la versione muove la
  seconda cifra (`CLAUDE.md`, *La versione*), anche quando a cambiare è solo
  il testo di un'avvertenza o di una fonte. È calcolato con Moshier e senza
  stelle fisse, apposta. Dal 30 novembre copre anche le ricerche su un arco
  (`ricerche.json`) e il testo compatto (`compatto.txt`).
- i test che leggono le stelle fisse vogliono `packages/core/ephe/sefstars.txt`,
  che `npm run ephe:download -w @dodicisegni/core` scarica (133 KB); senza,
  vengono saltati e non falliscono. Lo stesso comando si rilancia prima di impacchettare il desktop, che
  porta con sé le effemeridi di questa macchina: se l'impronta è giusta non scarica niente.
- **le prove lente e la macchina carica** (un `pdftoppm`, una build, altri agenti): `core`,
  `ruota` e `mcp` hanno un `vitest.config.js` con 20 secondi di default (voce 71), perché
  un'oraria costa un paio di secondi e quattro volte tanto sotto carico; le più lunghe hanno
  il tetto loro. `apps/web` resta ai 5 secondi, e in `rotte-compatte.test.ts` il worker del
  pool interrotto a metà di una `calc_ut` muore con `FATAL ERROR … napi_throw` e SIGABRT:
  non è un guasto del pool, si rilancia la suite a macchina libera e passa. Un fallimento
  per tempo si riconosce dai millisecondi poco sopra il tetto; sulla CI si rilancia
  (`gh run rerun <id> --failed`) e, se è un tetto, la prova prende il suo.
- una pagina nuova sotto `apps/web/src/routes` non la vede `congelata.test.ts` finché resta la
  cache dei moduli di vitest (`node_modules/.vitest-cache`, nella radice): l'`import.meta.glob`
  delle pagine vi resta com'era, e la prova dice che manca una pagina della sitemap. Si sposta
  la cartella e si rilancia (6 dicembre 2026, `/rivoluzioni`).
- `vitest` non mostra i `console.log` delle prove che passano: per guardare
  un valore lo si scrive in un file sotto `/tmp`.
- le prove passano dal controllo dei tipi (`tsconfig.test.json` in `core`, `mcp`,
  `geo` e `lettura`, come già in `ruota`): un caso costruito a mano senza un campo
  obbligatorio non compila.
- che cosa una prova afferma si misura guastando il codice: un operatore scambiato,
  un numero più uno, un `warnings.push` tolto, poi `vitest related` sul file. Un
  guasto che passa è una prova che manca, o codice equivalente. Si fa su una copia
  (`node_modules` a collegamenti), e con la macchina libera: su sei processi un
  guasto di `core` costa una quindicina di secondi. Ciò che ne è uscito sta nei due
  `guasti.test.ts`.
- una prova che avvolge l'`expect` in un `try/catch` passa sempre: nel `try`
  va solo la chiamata, e l'asserzione dopo. Una prova nuova si guarda cadere
  almeno una volta senza la correzione.

## Il motore e la CLI

- la vedica è spenta: CLI, server MCP e sito la mostrano solo con
  `DODICISEGNI_VEDICA=1` (il sito alla build, `npm run dev` compreso);
- la CLI vuole le opzioni lunghe per tutto: `--date`, `--time`, `--lat`,
  `--lon`, `--tz`. Le dignità di una scuola si vedono con `--dignita
  <scuola>` e una nascita con l'ora, perché ci sia la setta. Con `--oraria` l'istante
  è `--on` e `--at`: `--date` e `--time` li rifiuta.
- le rotte `/api` vogliono `latitude`, `longitude` e `timezone` per esteso (o
  `locationId`), e il JSON è avvolto: `{ horary: … }`, `{ sky: … }`.
- un'opzione nuova della CLI va anche nella tavola di `cli-opzioni.ts`, o il comando la
  rifiuta; `cli.test.ts` la prova.
- gli istanti che le ricerche danno (`exact`) sono al minuto: un confronto con
  un istante chiesto non sa rispondere dentro quel minuto, e va deciso con la
  posizione del corpo (`INCERTEZZA` in `corso.ts`).
- il verso di un aspetto si prende dalla derivata e non da un passo avanti nel
  tempo, che vicino all'esatto lo scavalca (`isApplying`).

## La pagina nel browser

- la pagina Oraria (`/`) legge il luogo solo da `locationId`: con `latitude` e
  `longitude` mostra il modulo vuoto, mentre la rotta li accetta tutti e due.
- per provare una corsa fra due richieste in un browser si sostituisce
  `window.fetch` dalla console con una versione che ritarda la prima
  chiamata e registra se il suo `signal` risulta annullato: è come sono
  state chiuse le corse della voce 45
  (`docs/archivio/sessioni-fino-al-14-novembre-2026.md`). I campi legati
  con `bind:value` si cambiano assegnando `.value` e lanciando un evento
  `input` con `bubbles: true`.
- un istante locale del motore si scrive con `formatLocalInstant`, `formatLocalDay` o
  `formatWindow` (`lib/format.ts`), mai con `Date`, che lo converte nel fuso del browser.
- un elenco con la frase come chiave (`{#each x as frase (frase)}`) lascia la pagina vuota
  se una frase c'è due volte: si rende unico prima, come in `Risultato.svelte`.
- una richiesta si compone dai parametri di ciò che è a schermo (`mostrati`), fermati prima
  dell'`await`; una ricerca lunga si ferma (`Corsa.ferma`) quando il quadro cambia.
- dopo una build, in `localhost` risponde il service worker di prima: si toglie la
  registrazione e si svuotano le cache, poi si ricarica.
- una risposta di `/api` con la data resta un giorno nella cache del browser, anche dopo un rilascio: il client
  la richiede se l'intestazione della versione non è la sua (`chiedi` in `lib/api.ts`); chi chiama `fetch` da sé no.
- il server MCP del browser può riavviarsi fra una chiamata e l'altra, e gli
  id delle pagine cambiano: si riapre la pagina e si rimette l'emulazione.
- una variabile `$state` nuova in una delle sette sezioni va in `raccogli` e in `riprendi`, o la figura torna con
  un'opzione sbagliata nel modulo: `riposte.test.ts` cade e dice quale. Una che non è `$state` la prova non la vede.
- la query di una pagina si legge da `window.location.search`: dopo un `goto` con `shallow` (oraria, cielo, elezione)
  `page.url` resta quello di prima. Un `goto` lanciato mentre si monta la pagina interrompe la navigazione: `rimettiQuery` aspetta.
- per ritardare le risposte con `page.route` di Playwright il contesto vuole `serviceWorkers: 'block'`: in WebKit
  il service worker le chiede da sé, e il ritardo non c'è.
- un SVG dentro la pagina non dipinge il fondo (`fondo: false`): a finestre dispari il
  rettangolo opaco lasciava al bordo una colonna semitrasparente, che sullo schermo del
  proprietario (Wayland) era una riga. Non si vede più; le schermate DevTools la nascondono,
  si vede nel canale alfa di una schermata vera o nella VM (`cmdln-vm-test`).
- il menù dell'interfaccia sotto i 45rem ha la riga per sé, e le voci vanno a capo da sole: una riga da 606 punti di finestra, due sui telefoni
  (`routes/+layout.svelte`): la soglia è misurata sulla larghezza delle sette
  voci più i pulsanti, e una voce rinominata o aggiunta la sposta. Si prova
  a 360, 560, 700, 710 e 730 punti, guardando che nessuna voce vada a capo dentro di sé
  e che i pulsanti non scendano sotto il menù. Nei giorni della neve i pulsanti sono tre: si prova anche a 320 e 721.
- una tabella dei risultati nuova, se a 360 punti supera i 320, si avvolge in `TabellaLarga`;
  la griglia che la contiene vuole `minmax(0, 1fr)`, perché `1fr` si allarga con lei, e un
  testo `.nascosto` in una cella vuole un antenato `position: relative`, o allarga la pagina.
- la larghezza di più pagine a 360 punti si misura in una volta con degli `iframe` sulla
  stessa origine (`documentElement.scrollWidth`): le intestazioni del sito lo permettono. I
  calendari e le ricerche lunghe compaiono solo dopo il loro pulsante: si preme e si rimisura.

## Il desktop e il server

- il pacchetto **non** si lancia con `--version`: apre l'applicazione, sul profilo vero.
- si prova senza toccare schermo e profilo: `npx electron-builder --linux dir
  -c.directories.output=/tmp/…`, l'`app.asar` sostituito da una cartella `app/` con
  `dist`, `preload.cjs`, `splash.html` e un modulo che risponde ai dialoghi e poi importa
  `dist/main.js`; `weston --backend=headless`, `--ozone-platform=wayland --no-sandbox`,
  `XDG_CONFIG_HOME` a parte, `GEONAMES_BASE_URL` su un server locale.
- in alternativa a `weston`, l'AppImage intera nella VM (`cmdln-vm-test`), con `GEONAMES_DB_PATH` e
  `--remote-debugging-port`: i file passano da `vmt ssh 'cat > …' < file`. Playwright intercetta i download: il
  dialogo di salvataggio si prova col CDP grezzo e `xdotool`. La VM vuole 6 GiB: niente build né container
  insieme, o il kernel la chiude (24 dicembre 2026).
- un deploy ricostruisce anche il servizio `motore` (l'istanza interna per dodicicase),
  con la stessa immagine: la versione che gira la dice l'header `x-dodicisegni-version`.
- Cloudflare tiene per ore i file senza impronta (`/service-worker.js`): per questo la
  registrazione porta la build nell'indirizzo. `robots.txt` e `sitemap.xml` li tiene fino a un
  giorno (`max-age=86400`): dopo un deploy che li cambia, `curl` dice se arriva il nuovo, e se no
  si svuota la cache di quell'indirizzo dal pannello (9 dicembre 2026).
- l'informativa descrive la configurazione vera del server: se cambia il proxy, i log o
  Cloudflare si cambia anche `/privacy`.

## Le superfici di una dottrina

Nelle scuole occidentali le superfici sono quelle del tema tropicale e del
cielo, che porta la scuola anche senza nascita (`/api/sky`, `compute_sky`,
la pagina Cielo): l'elenco completo, con quello che nessun test controlla,
sta nel commento in testa a `packages/core/src/dignita-tema.ts`.

Una tecnica del tema (rivoluzioni, profezioni, direzioni, relazioni) ha anche un paragrafo in
`/metodo` (`routes/(informativa)/metodo/+page.svelte`, per ancora): se la regola cambia o se ne
aggiunge una accanto, lo si riscrive. La voce 81 l'aveva dimenticato (13 dicembre 2026).

### Un campo nuovo dell'oraria

Dove sono passati `rays`, `ascensions` e `beyondSign` (voci 60, 61, 63), nell'ordine:

- `core`: il tipo e il campo di `HoraryLilly` (`types.ts`), l'export in `index.ts`, il calcolo in `oraria-lilly.ts`
  con una voce in `HORARY_LILLY_READINGS` e le pagine in `HORARY_LILLY_SOURCE`, `formatHoraryCompact`, le prove sulle
  figure di Lilly, il fascicolo canonico. È lungo: si legge per simbolo;
- `web`: una tabella `Horary…Table.svelte` messa in `routes/+page.svelte`, il commento di `api/horary/+server.ts`,
  `metodo/+page.svelte`;
- `mcp`: la descrizione di `compute_horary` e la sua riga in `server.test.ts`; `lettura`: `oraria.ts` e
  `lettura.test.ts`.

Una regola si misura prima su un campione (240 domande di Roma del 2026, con uno script che importa
`packages/core/dist/index.js`) e contro i luoghi della fonte; un luogo che la contraddice la ferma.

## Le superfici di un disegno

Dove è passata la figura di Lilly (voce 52), nell'ordine:

- `packages/ruota/src/<nome>.ts` (contenuto e geometria) e `<nome>-svg.ts`;
  `index.ts` e `png.ts`; i tipi strutturali che un risultato di `core`
  soddisfa, col caso in `test/tipi.test.ts`. Niente costanti di dottrina:
  si leggono dal risultato (l'orbita è `chart.aspects`);
- le prove: i dati stampati della fonte, una prova a tappeto a seme fisso
  che nessun testo esca dal suo spazio (le larghezze sono stimate per
  eccesso su DejaVu Sans), un PNG vero;
- la CLI (`scriviResa` o `scriviDisegno` in `cli.ts`), la rotta (`wheel-response.ts`, e
  `computeHoraryFrom` per l'oraria), il tool `draw_*` con la frase sulle
  avvertenze e la sua larghezza nella prova delle larghezze;
- la pagina: un componente con `{@html}`, `PALETTE_PAGINA`, `fondo: false`
  (*La pagina nel browser*), i `data-corpo`
  per `Evidenza` e `StrumentiDisegno`, provato a 360 punti nei due temi e
  con «Scarica SVG» (nel file non devono restare `var()`);
- il prompt, se il disegno è di dati che un prompt porta: l'immagine in
  `collegamenti.ts` di `lettura` (con la prova che l'indirizzo risponde in
  `apps/web/src/lib/collegamenti.test.ts`), allegata nel prompt MCP, e la rotta
  in `ROTTE_DEL_PROMPT` di `seo.ts` se non c'è già (seconda cifra);
- i conteggi scritti a mano: `grep -rniE '[a-z]+ tool|endpoint sono|rotte di calcolo|tutte e [a-z]+ quelle|[a-z]+ sezioni'`
  su `README.md`, `CLAUDE.md`, `seo.ts`, `lib/server/formato.ts` e la skill `nuova-funzione`.

Uno strato sulla ruota (gli antiscia, voce 54) sta in `wheel.ts` (posizioni), `svg.ts` (file) e
`ChartWheel.svelte` (pagina), che condividono solo le posizioni; l'interruttore è un componente
a parte, e la CLI passa da `scriviDisegno` e da `cli-opzioni.ts`.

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
- nel `TODO.md`, *Dove siamo*. Che una versione è pubblicata non si annota: lo dice il piè di pagina del sito.

Quando `docs/sessioni.md` o la tavola delle versioni si allungano, il vecchio
passa in `docs/archivio/`, e l'elenco in testa al file lo dice. Nei documenti
niente numeri di riga del codice: scadono, il nome del simbolo no.

Aprire: il contrario, col numero dopo l'ultimo (il `TODO.md` dice quale), e
un file in `docs/voci/<numero>-<nome>.md` (la cartella sparisce quando è vuota) che dica priorità, come
riprodurre, quale cifra muove e come si verifica.
