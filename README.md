<p align="center">
  <img src="graphics/marchio.svg" alt="dodicisegni" width="246">
</p>

Astrologia oraria, tema natale, transiti, rivoluzioni, profezioni, direzioni e
relazioni fra due temi: motore di calcolo astronomico, API REST e server MCP. In
rete su https://dodicisegni.it.

Il progetto è diviso in un **motore puro** e in **adattatori** che lo espongono
su superfici diverse: un'interfaccia web per le persone, una riga di comando,
un server MCP per gli agenti. Il calcolo è deterministico e **non contiene
interpretazioni**: quelle restano a carico di chi consuma i dati.

## Licenza

**AGPL-3.0-or-later.** Il progetto usa [Swiss Ephemeris](https://www.astro.com/swisseph/),
distribuita da Astrodienst con doppia licenza AGPL / commerciale. Usando la via
AGPL, l'intera applicazione deve essere rilasciata sotto la stessa licenza: chi
utilizza il servizio via rete ha diritto al codice sorgente. Per un uso a
sorgente chiuso serve la licenza commerciale Astrodienst.

I dati delle località vengono da [GeoNames](https://www.geonames.org/), CC BY 4.0.

## Struttura

Monorepo npm workspaces, Node ≥ 22.17, ESM, TypeScript.

| | |
|---|---|
| `packages/core` | motore di calcolo e CLI `dodicisegni`. Nessuna dipendenza da HTTP, framework o MCP |
| `packages/geo` | ricerca località su dataset GeoNames locale (SQLite) |
| `packages/ruota` | i disegni: la ruota (anche bi-ruota dei transiti e della sinastria, ruota di Davison e del composito), il quadro vedico, la figura di Lilly e la linea del corso, SVG e PNG |
| `packages/lettura` | il tema più le istruzioni per leggerlo, in un testo solo: un documento per sistema astrologico o per tecnica |
| `packages/mcp` | server MCP: ventiquattro tool, cinque prompt di lettura e due risorse, trasporto stdio |
| `apps/web` | SvelteKit: interfaccia e API REST, tutti gli endpoint in GET |
| `apps/desktop` | Electron: la web app in una finestra |

## Avvio rapido

```sh
npm install
npm run ephe:download -w @dodicisegni/core   # opzionale, ~2,5 MB
npm run geo:import   -w @dodicisegni/geo     # ricerca località, ~215 MB
npm test
```

Le effemeridi sono facoltative: senza i file `.se1` il motore ripiega su
Moshier (meno di un secondo d'arco dal Sole a Saturno, un paio sulla Luna,
niente Chirone) e lo dichiara in `warnings`.

## Le superfici

**Riga di comando.** Dopo `npm run build`:

```sh
npx dodicisegni --date 1968-03-12 --time 14:30 \
  --lat 40.8518 --lon 14.2681 --tz Europe/Rome
npx dodicisegni --help        # tutte le opzioni
```

**Applicazione web.** Sette sezioni (l'ingresso `/` è l'astrologia oraria, il
tema natale sta su `/natale`) e tre pagine di testo: `/metodo` dice come si
calcola, `/glossario` i termini, `/privacy` che cosa resta sul dispositivo.
Gli endpoint sono ventisei, tutti in GET perché un tema è una funzione pura
dei suoi parametri.
Le sedici rotte di calcolo rispondono in JSON, oppure con `format=compact` nella
tabella di testo che il server MCP dà ai suoi agenti; il testo ha un tetto di
mille righe, il JSON no. Nove rotte disegnano, in SVG o in PNG. Ogni risposta di `/api`, errori e immagini compresi, porta l'intestazione
`X-Dodicisegni-Version` con la versione del motore che l'ha prodotta: chi
conserva un risultato sa da lì se è ancora quello che il motore darebbe.

```sh
npm run dev -w @dodicisegni/web      # http://localhost:5173
npm run build && npm start -w @dodicisegni/web   # http://localhost:3000
```

Si installa come applicazione (manifesto, icone e un service worker che tiene
il guscio sul dispositivo) e senza collegamento si apre e si sfoglia. Non
calcola: il motore sta sul server, e a rete assente l'interfaccia lo dice
invece di far finta. Nessuna notifica, né la richiesta di poterne mandare. Il
service worker si registra solo sulla build, e non dentro Electron: il perché è
in `apps/web/src/routes/+layout.svelte`.

**Server MCP.** Ventiquattro tool su stdio: non è un servizio da avviare, è un processo
che il client lancia. Accanto ai tool c'è il prompt `lettura_del_tema`, che
consegna il tema insieme alle istruzioni per interpretarlo. È un prompt perché
a sceglierlo è chi usa il client, non il modello. Il prompt
`lettura_oraria` fa lo stesso per una domanda, col tema orario di Lilly, e
`lettura_rivoluzione` per la rivoluzione di un anno o di un mese, col tema natale, le
profezioni e le direzioni primarie dell'anno, da giudicare con Lilly (o, chiesto per nome, con
Morin, *Astrologia Gallica* libri XIII, XV-XVIII e XXI-XXIII, la solare e la lunare, con le sue direzioni). Questi tre allegano i disegni degli stessi dati in
PNG: la ruota e, con l'ora, la figura di Lilly del tema e della rivoluzione; la ruota, la
figura e la linea del corso della domanda. `lettura_relazione` porta due nascite: i due temi,
la sinastria di Tolomeo e di Davison, il composito di Hand e il tema di Davison, da leggere
tenendo separate le tre scuole e senza un punteggio di compatibilità; `lettura_transiti` il tema, i
transiti di un istante e i passaggi esatti dei dodici mesi seguenti, da leggere con Hand e con Lilly
citando solo le date della tavola, con la bi-ruota del quadro allegata; `lettura_relazione` allega
la bi-ruota della sinastria, la ruota del composito e quella di Davison. Due risorse,
`riferimento/aspetti` e `riferimento/sistemi-case`, danno gli angoli, le orbite
e i sistemi di case che il motore usa.

```json
{
  "mcpServers": {
    "dodicisegni": {
      "command": "node",
      "args": ["/percorso/dodicisegni/packages/mcp/dist/stdio.js"]
    }
  }
}
```

**Applicazione desktop.** La web app in una finestra Electron, senza duplicare
niente: il processo principale avvia il server già compilato su una porta del
loopback.

```sh
npm run build
npm start -w @dodicisegni/desktop        # sviluppo
npm run dist -w @dodicisegni/desktop     # AppImage in apps/desktop/release/
npm run dist:win -w @dodicisegni/desktop # installer Windows
```

## L'astrologia vedica, congelata

Fino alla 0.31.0 il progetto pubblicava anche l'astrologia indiana (Jyotisha).
Il codice resta nel repository, compilato e provato, ma **non è mantenuto**:
niente funzioni nuove, niente revisione delle fonti, e la revisione fatta è
incompleta. Nessuna superficie la mostra, a meno di accenderla:

```sh
DODICISEGNI_VEDICA=1 npm run build     # il sito la legge alla build
DODICISEGNI_VEDICA=1 npx dodicisegni --help
```

Spenta, `/vedica` e le sue pagine rispondono 404 con una spiegazione,
`/api/jyotish` un 404 con codice `SISTEMA_CONGELATO`; la CLI ne rifiuta le
opzioni e il server MCP non ne registra i tool. Accesa, il sito ha una sezione
e due rotte in più, il server MCP due tool. Lo zodiaco siderale di tema, cielo
e transiti non c'entra, e resta.

## Docker

Un'unica immagine per tutte le superfici; l'orchestrazione sta in
`compose.yaml`.

```sh
docker compose --profile setup run --rm geo-import   # una tantum, ~215 MB
docker compose up -d                                 # localhost:3000
docker compose --profile dev up dev                  # Vite, :5173
docker compose --profile mcp run --rm -T mcp         # server MCP su stdio
```

Dove viva il dataset lo decide `GEONAMES_DATA` in `.env` (l'esempio è in
`.env.example`): un nome è un volume Docker, un percorso che inizi per `.` o `/`
è un bind mount.

## Prima di mettere in rete

Quattro cose che il codice non può indovinare da solo, e che una copia pubblicata
deve sistemare.

**`ORIGIN`.** Senza, `adapter-node` ricava l'indirizzo pubblico dalla
richiesta. L'host è quello che il reverse proxy passa al server, e non è detto
che coincida con quello pubblico; lo schema è sempre `https`. Ogni
`<link rel="canonical">` e ogni `og:url` del sito uscirebbe con l'indirizzo
sbagliato, e un motore di ricerca vedrebbe due siti dove ce n'è uno, senza che
nessun errore lo segnali. Si dichiara una volta, **alla build**: SvelteKit lo
scrive nel server compilato, e all'avvio non lo legge più nessuno.

```sh
ORIGIN=https://esempio.it npm run build
```

Con Docker sta in `.env` e arriva alla build come argomento, quindi dopo
averlo cambiato si rifà l'immagine (`docker compose build`). In sviluppo e
dentro Electron non serve: là l'indirizzo è quello del loopback e il sito non è
indicizzato da nessuno.

**`REPOSITORY_URL`** in `apps/web/src/lib/project.ts` va cambiato con
l'indirizzo del **proprio** sorgente. L'AGPL, articolo 13, obbliga a offrirlo a
chi usa il programma attraverso la rete, e l'obbligo riguarda il codice che sta
girando: puntare al repository di qualcun altro non lo assolve. Lo stesso
indirizzo è il recapito che l'informativa privacy indica.

**`CONTACT_EMAIL`**, l'indirizzo di posta del piè di pagina: di chi gestisce
l'istanza, quindi non sta nel codice. Si scrive nel `.env` della radice e si
legge alla build, sia con `npm run build` sia con Docker. Senza, il piè di
pagina non mostra nessun contatto.

**L'informativa.** `/privacy` descrive l'istanza di https://dodicisegni.it: il
passaggio da Cloudflare, l'ospitalità in Germania, nessun registro degli
accessi, e un registro delle sole richieste non servite dal proxy, con l'IP
abbreviato (l'ultimo ottetto in IPv4, gli ultimi 80 bit in IPv6), il percorso
senza parametri e nessuna intestazione, conservato quattordici giorni. È una
dichiarazione, non una configurazione: su un'altra istanza va riscritta, o
configurato il server di conseguenza, e finché non corrisponde dice il falso.
Gli indirizzi delle pagine portano dati di nascita (`/natale?date=…`): un log
che tenesse i parametri li conserverebbe. L'informativa dichiara anche i rapporti d'errore che
Cloudflare chiede ai browser (*Network Error Logging*) e che possono contenere
l'indirizzo intero: senza Cloudflare, o spegnendoli, quella parte va tolta.

## Sviluppo

```sh
npm test                                  # tutti i workspace
npm run test:watch -w @dodicisegni/core
npm run typecheck
npm run build
```

## L'interpretazione

Il motore non interpreta, ed è un vincolo, non una funzione mancante. Produce
**predicati verificabili**: affermazioni che chiunque può ricalcolare dagli
stessi dati di partenza, seguendo la convenzione che il motore dichiara accanto
al risultato. L'astrologia è fatta di molte tradizioni, e il motore non ne
sceglie una. Dove le scuole divergono (la formula della Parte di Fortuna, che
cosa entri in un conteggio, l'ayanamsa) espone i componenti e nomina la
convenzione, invece di decidere in silenzio e presentarne l'esito come un
fatto. Una regola di una tradizione può
entrare anche quando pesa o assegna, purché porti il nome della scuola e la sua
fonte. Che cosa significhino, quei dati, non lo dice mai.

Sotto il tema calcolato, l'interfaccia offre un pulsante che copia negli appunti
un **prompt già pronto** (il tema in forma di tabella più le istruzioni per
leggerlo) da incollare nell'assistente che si preferisce. Il sito non parla con
nessun modello e non manda niente a nessuno. Il prompt porta anche gli
indirizzi della pagina, dei dati e dei disegni in PNG (la ruota e la figura di
Lilly, o la ruota, la figura e il corso dell'oraria), perché l'agente possa mostrarli o
metterli in un documento; non ci sono quando il sito gira su `localhost` o in
una rete privata, da dove un'AI esterna non li aprirebbe. La riga di comando li
aggiunge con `--lettura --origine <url>`.

Sulle Relazioni il prompt porta la nascita di due persone, gli indirizzi dei dati, una rotta per
tavola (i due temi, la sinastria, il composito, il tema di Davison), e dei tre disegni (la bi-ruota
della sinastria, nostra, la ruota del composito di Hand e quella di Davison); non quello della
pagina, che non rilegge il proprio indirizzo. Le righe accanto al pulsante lo dicono. La riga di comando lo stampa con `--sinastria`, `--composito` o
`--davison` e `--lettura`, che danno lo stesso testo: le tre scuole insieme.

Sui Transiti il prompt porta il tema, il quadro dell'istante e i passaggi esatti dei dodici mesi
seguenti (tre, se con gli aspetti minori i dodici passano le righe che la tavola regge), con gli
indirizzi della pagina, di una rotta dei dati per tavola e della bi-ruota; la riga di comando lo
stampa con `--transits`, `--passages` o `--attivi` e `--lettura`, e gli indirizzi con `--origine`.

Quel prompt è il riferimento unico per la lettura, e vive in
`packages/lettura`, un pacchetto a sé perché non lo vuole solo il sito: la
riga di comando lo stampa e il server MCP lo offre agli agenti.

I documenti sono **uno per sistema astrologico**, non uno parametrizzato. Un
tema vedico ha un altro centro (la Luna e il lagna, non il Sole), altri
domicili, aspetti che non sono orbite e un impianto temporale che in occidente
non ha corrispettivo: le istruzioni tropicali applicate a quei dati non danno
un errore, danno un ibrido plausibile.

Questo sito è uno spazio dedicato alla ricerca interiore e all'arricchimento
personale e in nessun caso sostituisce il parere di professionisti per questioni
mediche, legali, finanziarie o altro.
