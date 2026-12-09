# I vincoli, con le ragioni

`CLAUDE.md` dice le regole in una riga ciascuna; qui c'è il perché, per
intero. Si legge la sezione che riguarda ciò che si tocca, non tutto il file.
Le stesse ragioni stanno spesso anche nei commenti del codice che citano.

## I vincoli

- **Licenza AGPL-3.0-or-later**, imposta da Swiss Ephemeris. Ogni nuova
  dipendenza deve esserle compatibile.
- **Il motore non interpreta: calcola dottrine nominate.** Un dato è
  un'affermazione che chiunque può ricalcolare dagli stessi input seguendo la
  convenzione che il motore dichiara, con il suo nome e, dove viene da un testo,
  la sua fonte: `Distribution` porta `counted` perché chi conta diversamente
  rifaccia la somma, la Parte di Fortuna nomina la formula, il tema porta il
  sistema di case. Che cosa significhi non lo dice mai: la riga sta per esteso
  nel commento a `VoidOfCourse` in `types.ts`. Il confine è il significato, non
  l'ampiezza e non la dottrina: un conteggio su tutto il tema si può fare, e
  così il punteggio delle dignità di Lilly o uno yoga del Parashara, che sono
  regole di una tradizione e si ricalcolano; «Saturno in settima ritarda il
  matrimonio» no.

  L'astrologia non ha un'ortodossia, e il motore non ne sceglie una. Le scuole
  convivono e nessuna è un default taciuto: dove divergono, il risultato dice
  quale ha seguito e ne espone i componenti, mai un totale solo. Una scuola
  entra intera (tavole, regole e pesi insieme) e non a pezzi mescolati con
  un'altra: le triplicità di Doroteo con i punti di Lilly sono un ibrido che
  nessuno ha praticato, cioè una dottrina nostra. Per la stessa ragione non
  entra un peso che non abbia un autore fuori da questo repo, e le costanti si
  prendono dalla fonte primaria, con la pagina accanto, non dai riassunti che
  ne circolano.
- **Il client non importa valori da `@dodicisegni/core`, solo tipi.** Un
  import di valore trascina effemeridi e modulo nativo nel bundle del browser.
- **Niente `async`/`await` nella catena di calcolo**: `chart`, `sky`,
  `transits`, `passages`, `election`, `sky-events`, `panchanga`, e ogni modulo
  nuovo che passi da `zodiacContext`. Swiss Ephemeris tiene lo
  zodiaco siderale in **stato globale del modulo nativo**: `set_sid_mode` vale
  per il processo, non per la chiamata. Oggi è sicuro perché fra l'impostazione
  e l'ultima `calc_ut` l'event loop non gira; il primo `await` lì dentro apre
  una corsa fra richieste concorrenti con ayanamsa diversi, e il risultato non
  è un errore ma un tema sbagliato di ventiquattro gradi. Per la stessa ragione
  `zodiacContext` restituisce una **copia** del contesto invece di scrivere sui
  flag di quello che `initEphemeris` tiene in cache.

  Quello stato è però **per thread**, non per processo: ogni thread carica la
  sua istanza del modulo nativo. È la ragione per cui le quattro rotte che costano
  secondi (passaggi, transiti attivi, calendario del cielo, elezione) girano in un pool di
  worker (`apps/web/src/lib/server/pool.ts`) senza che il vincolo qui sopra
  cambi di una virgola: la catena resta sincrona, solo gira altrove. Il fatto è
  verificato in `pool.test.ts` e non va dato per scontato: se cadesse, il pool
  va smontato, non aggiustato.
- **Il fallimento è parziale**: un corpo non calcolabile produce un avviso, non
  un errore; l'ora ignota produce una carta senza case, non un rifiuto. Gli
  errori di dominio sono `ChartError` con un `code` mappabile su HTTP.
- Le tabelle Svelte prendono **i dati, non il tema**: legarle a `NatalChart`
  le rende inutilizzabili per i transiti.
- **`packages/ruota` non importa da `core`, nemmeno i tipi**: li ridichiara in
  `types.ts`, e `test/tipi.test.ts` verifica che combacino. Solo le prove
  vedono `core`, ed è la ragione per cui sta fra le dipendenze di sviluppo:
  quel test ne importa anche un valore, le altre i soli tipi, per disegnare
  una carta fatta come la fa il motore. Serve a rompere il
  ciclo con la CLI, che vive in `core` e disegna. Il disegno riceve una carta
  già calcolata e non deve poterne calcolare una.
- **Il PNG sta in `@dodicisegni/ruota/png`**, punto d'ingresso separato:
  porta un modulo nativo, e nel browser non deve arrivare. Lato web si importa
  solo da `lib/server`.
- **`packages/lettura` non prende dipendenze, e soprattutto non prende `core`.**
  Riceve il tema come stringa già impaginata da `format.ts`. Il pulsante che lo
  copia negli appunti gira nel browser: un import di `core` da qui trascinerebbe
  le effemeridi nel bundle per la via traversa che il vincolo sul client
  chiudeva dalla porta principale. I documenti di lettura sono uno per sistema
  astrologico o per tecnica (l'oraria, le rivoluzioni), non uno parametrizzato; vedi
  `src/lettura.ts`.
- **Il service worker conserva il guscio, non i calcoli.** `/api` non entra
  mai nella sua cache, e le pagine ci entrano indicizzate per **percorso**,
  senza query. Le due regole stanno in `apps/web/src/lib/cache-policy.ts` e non
  nel worker apposta per poterle provare. La ragione è una sola e vale per
  entrambe: gli indirizzi di questa applicazione portano data, ora e luogo di
  nascita (`/natale?date=…&locationId=…` è una URL vera), e una cache che
  l'applicazione governa, con un nome suo e senza scadenza, sarebbe un elenco
  dei temi guardati che resta sul dispositivo. Senza rete si apre
  l'interfaccia; il calcolo no, e `lib/api.ts` lo dice già.
- **Un disegno non sostituisce i dati**: non porta le avvertenze del calcolo.
  Le superfici lo dicono a chi le usa, e le descrizioni MCP pure.

## La versione

- **Il repository ha un numero solo**, nel campo `version` di ogni
  `package.json` e del lockfile; `apps/web/src/lib/version.test.ts` fallisce
  se uno resta indietro. Il footer (`lib/version.ts`), il server MCP
  (`packages/mcp/src/version.ts`) e `--version` della CLI
  (`packages/core/src/version.ts`) lo **leggono** dal proprio manifesto: non
  si ricopia da nessuna parte. Si cambia dappertutto in un colpo:
  `npm version <numero> --workspaces --include-workspace-root
  --no-git-tag-version --allow-same-version`.
- **Quale cifra si muove lo decide la risposta, non la quantità di lavoro.**
  Tre domande, in quest'ordine, e vince il primo sì:
  1. una domanda che aveva già una risposta ne riceve un'altra (un valore
     diverso, un campo che compare o sparisce, un parametro rinominato, un
     indirizzo spostato, il testo di un prompt per un'AI che cambia: dalla
     0.51.0)? Si muove la **seconda** cifra;
  2. arriva qualcosa che prima nessun indirizzo dava (una sezione, un
     endpoint, un'opzione, una scuola nuova chiesta per nome)? La **terza**;
  3. non arriva niente (commenti, test, `TODO.md`, `docs/`, `texts/`)?
     **Niente**.

  **Alla prima domanda risponde la macchina**: il fascicolo canonico,
  `packages/core/test/canonico.test.ts`, scrive in `test/canonico/` le
  risposte intere del motore su input fissi, con Moshier: istanti, ricerche su un
  arco e il testo compatto. Un file che cambia
  è un sì; nessun file cambiato, un no, qualunque altra cosa sia cambiata.
  Quando il cambiamento è voluto si riscrivono con `npx vitest run
  test/canonico.test.ts -u` (dentro `packages/core`), e il diff entra nel
  commit che muove la versione. Il fascicolo vede solo le risposte che dà:
  una tavola cambiata in un grado dove nessun suo corpo cade non lo muove, e
  lì la domanda torna a chi fa il commit.

  La prima cifra è lo stato e non una misura: passa da 0 a 1 quando finisce
  l'alpha, e `ALPHA` in `lib/version.ts` smette di dirlo da sé. Finché è
  zero, `/metodo#versione` dice a chi legge che cosa può cambiare.
- **Il cambio viaggia col commit che lo guadagna**; se una funzione è
  spezzata in più commit (calcolo, poi superfici), con l'ultimo. Su quel
  commit va il tag annotato `v<numero>`, col messaggio
  `dodicisegni <numero> — <oggetto del commit>`. Il tag ripete il numero, non
  lo definisce, e non fa partire niente; va su col push, e il push si fa solo
  quando il proprietario lo chiede.
