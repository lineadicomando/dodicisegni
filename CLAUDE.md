# dodicisegni

Calcolo astrologico: un **motore puro** (`packages/core`) e **adattatori** che
lo espongono su superfici diverse. Il `README.md` tiene descrizione, licenza e
comandi; qui c'è ciò che serve prima di toccare qualsiasi cosa. Non c'è una
documentazione estesa: i parametri si leggono nei commenti delle rotte e nelle
descrizioni dei tool MCP, che sono la fonte.

**Per riprendere il lavoro**: `TODO.md` (dove siamo, da dove si riprende, le
voci aperte). Il resto si legge quando serve, cercando per parola:

| | |
|---|---|
| `docs/voci/<n>-<nome>.md` | una voce aperta per intero; si legge solo quella su cui si lavora |
| `docs/vincoli.md` | il perché di ogni vincolo e delle regole della versione |
| `docs/decisioni.md` | le scelte già prese, da non ridiscutere, divise per ambito |
| `docs/esaminato.md` | cose cercate o controllate e lasciate stare, divise per ambito |
| `docs/lavorare.md` | gli inciampi noti (una sezione per attività), come si chiude e si apre una voce |
| `docs/fonti.md` | come si salvano e si leggono le fonti testuali |
| `docs/storia.md` | in quale commit si rilegge una voce chiusa; che cosa ha portato ogni versione |
| `docs/sessioni.md` | il racconto delle sessioni, da cercare per numero di voce; le più vecchie in `docs/archivio/` (di ogni documento diviso, `grep -n '^## '` e poi la sola sezione) |

## Mappa

| | |
|---|---|
| `packages/core` | motore di calcolo e CLI `dodicisegni`. Nessuna dipendenza da HTTP, framework o MCP |
| `packages/geo` | ricerca località su dataset GeoNames locale (SQLite) |
| `packages/ruota` | il disegno: la ruota e il quadro vedico, SVG e PNG. Non dipende da `core` |
| `packages/lettura` | il tema più le istruzioni per leggerlo: un documento per sistema, più l'oraria. Non dipende da `core` |
| `packages/mcp` | server MCP: quattordici tool, due prompt di lettura, due risorse, stdio |
| `apps/web` | SvelteKit: interfaccia + API REST, tutti gli endpoint in GET |
| `apps/desktop` | Electron: avvia il server di `web` compilato, non duplica superfici |

Le sezioni web stanno in `apps/web/src/lib/navigation.ts`: l'ingresso `/` è
l'**astrologia oraria**, il tema natale è su `/natale`. I vecchi indirizzi
(`/?date=…` senza `house`, `/oraria`) rinviano con un 301 da
`lib/rinvii.ts`.

Monorepo npm workspaces, Node ≥ 22.17, ESM, TypeScript.

## Comandi

```sh
npm test                                   # tutti i workspace (vitest)
npm run typecheck                          # ricompila ruota, lettura, core e geo, poi controlla il resto
npm run lint                               # si guarda intero: vedi docs/lavorare.md
npm run build
npm run dev -w @dodicisegni/web         # http://localhost:5173
npm start -w @dodicisegni/web           # http://localhost:3000, dopo build
npm run dist -w @dodicisegni/desktop    # AppImage in apps/desktop/release, dopo build
```

`npm run geo:import -w @dodicisegni/geo` scarica **~215 MB**: solo se la
ricerca delle località non funziona. `npm run ephe:download -w
@dodicisegni/core` (~2 MB) è opzionale: senza, il motore usa Moshier.

## Vincoli

Le ragioni, per intero, in `docs/vincoli.md`.

- **Licenza AGPL-3.0-or-later** (Swiss Ephemeris): ogni dipendenza nuova deve
  esserle compatibile.
- **Il motore non interpreta: calcola dottrine nominate.** Ogni dato si
  ricalcola dagli stessi input seguendo la convenzione dichiarata, col suo
  nome e, se viene da un testo, la fonte con la pagina. Il significato non lo
  dice mai (la riga per esteso è nel commento a `VoidOfCourse` in
  `types.ts`). Nessuna scuola è un default taciuto: dove divergono si
  espongono i componenti, mai un totale solo. Una scuola entra intera, non
  mescolata a un'altra; nessun peso senza un autore fuori dal repo; le
  costanti dalla fonte primaria.
- **Il client importa da `@dodicisegni/core` solo tipi**: un valore trascina
  effemeridi e modulo nativo nel bundle.
- **Niente `async`/`await` nella catena di calcolo** (`chart`, `sky`,
  `transits`, `passages`, `election`, `sky-events`, `panchanga` e ogni modulo
  che passi da `zodiacContext`): l'ayanamsa è stato globale del modulo
  nativo, e un `await` dà temi sbagliati di ventiquattro gradi sotto carico.
  `zodiacContext` restituisce una copia. Le rotte lente girano nel pool di
  worker (`apps/web/src/lib/server/pool.ts`), che regge perché lo stato è per
  thread (`pool.test.ts`): se cadesse, il pool va smontato.
- **Il fallimento è parziale**: un corpo non calcolabile è un avviso, l'ora
  ignota una carta senza case. Gli errori di dominio sono `ChartError` con un
  `code` mappabile su HTTP.
- **Le tabelle Svelte prendono i dati, non il tema** (`NatalChart`), o non
  servono ai transiti.
- **`packages/ruota` non importa da `core`, nemmeno i tipi**: li ridichiara,
  e `test/tipi.test.ts` verifica che combacino. Il PNG sta in
  `@dodicisegni/ruota/png`, che lato web si importa solo da `lib/server`.
- **`packages/lettura` non prende dipendenze, e non prende `core`**: riceve
  la tabella già impaginata da `format.ts`. Un documento per sistema, non uno
  parametrizzato.
- **Il service worker conserva il guscio, non i calcoli**: `/api` mai in
  cache, le pagine indicizzate per percorso senza query (gli indirizzi
  portano dati di nascita, `/natale?date=…&locationId=…`). Le regole in
  `apps/web/src/lib/cache-policy.ts`.
- **Un disegno non sostituisce i dati**: non porta le avvertenze, e le
  superfici e le descrizioni MCP lo dicono.

## La versione

Le regole per intero in `docs/vincoli.md`, *La versione*.

- **Un numero solo**, nel `version` di ogni `package.json` e del lockfile
  (`apps/web/src/lib/version.test.ts` lo controlla); footer, MCP e CLI lo
  leggono dal manifesto. Si cambia con `npm version <numero> --workspaces
  --include-workspace-root --no-git-tag-version --allow-same-version`.
- **Quale cifra**, vince il primo sì: una risposta che c'era cambia (valore,
  campo, parametro, indirizzo spostato) → **seconda**; arriva qualcosa che
  nessun indirizzo dava → **terza**; niente di visibile (commenti, test,
  `docs/`) → **nessuna**. Alla prima domanda risponde il fascicolo canonico
  (`packages/core/test/canonico.test.ts`, con Moshier): un file di
  `test/canonico/` che cambia è un sì, e si riscrive con `npx vitest run
  test/canonico.test.ts -u` dentro `packages/core`. Cambia la prima cifra
  solo a fine alpha (`ALPHA` in `lib/version.ts`).
- **Il cambio viaggia col commit che lo guadagna** (l'ultimo, se la funzione
  è spezzata), con la riga in `docs/storia.md` e il tag annotato
  `v<numero>`, messaggio `dodicisegni <numero> — <oggetto del commit>`. Push
  e deploy solo quando il proprietario li chiede (`CLAUDE.local.md`).

## Stile

Commit **in italiano, indicativo presente terza persona**, che dicono cosa fa
il codice; nessun prefisso tipo `feat:`. Esempi: «Trova gli ingressi nei
segni e le stazioni», «Espone i transiti su /api/transits».

Commenti e identificatori di dominio in italiano dove il dominio è italiano
(`incontri`, `ingressi`, i `code` degli errori); il resto in inglese.

I termini dell'astrologia indiana **restano in sanscrito**: `nakshatra`,
`tithi`, `karana`, `yoga`, `dasha`, `varga`, `drishti`, `pada`; la prima
volta che compaiono in un commento si spiegano in mezza riga. Il genere segue
il sanscrito: la dasha, la mahadasha, le antardasha.

La terza modalità è **mutevole** in ogni sistema: «mobile» nei testi
tradizionali vuol dire cardinale, e nel repo non nomina nessuna modalità.

## Le fonti testuali: `texts/`

Le costanti che vengono da un testo si prendono dalla fonte primaria con la
pagina accanto. Le fonti stanno in `texts/`, **fuori dal repo** (in
`.gitignore`). Come si salvano e si leggono: `docs/fonti.md`.

- **Prima di citare, scaricare**: una fonte che entra nel codice, nei test o
  in `docs/` si salva nella stessa sessione, con la sua `FONTE.md`, e la sua
  riga in `texts/INDICE.md`.
- **L'OCR non è una lettura**: il numero che entra nel codice si legge
  sull'immagine, salvata in `pagine/`, e il passo si trascrive in
  `trascrizioni.md`.
- Dal repo esce solo ciò che si cita: il valore, l'opera, la pagina. Il testo
  di una traduzione protetta non si ricopia nei commenti.

## Aggiungere una funzione

Attraversa più superfici e ha una procedura sua: la skill `nuova-funzione`.
