# dodicisegni

Calcolo astrologico: un **motore puro** (`packages/core`) e **adattatori** che
lo espongono su superfici diverse. I parametri si leggono nei commenti delle
rotte e nelle descrizioni dei tool MCP, che sono la fonte; `README.md` tiene
descrizione, licenza e messa in rete.

**Per riprendere il lavoro**: `TODO.md` (dove siamo, da dove si riprende, le
voci aperte), poi solo la voce su cui si lavora. Il resto si legge quando
serve, per sezione (`grep -n '^## '`) o cercando per parola, mai intero:

| | |
|---|---|
| `docs/voci/<n>-<nome>.md` | una voce aperta per intero (nessuna, se la cartella non c'è) |
| `docs/vincoli.md` | il perché di ogni vincolo e delle regole della versione |
| `docs/decisioni.md` | le scelte già prese, da non ridiscutere, per ambito |
| `docs/esaminato.md` | cose cercate o controllate e lasciate stare, per ambito |
| `docs/lavorare.md` | gli inciampi noti (una sezione per attività), le superfici da attraversare, come si chiude e si apre una voce |
| `docs/fonti.md` | come si salvano e si leggono le fonti testuali |
| `docs/storia.md` | in quale commit si rilegge una voce chiusa; che cosa ha portato ogni versione |
| `docs/sessioni.md` | il racconto delle ultime sessioni |
| `docs/dodicicase.md` | che cosa la piattaforma dodicicase non conosce ancora del motore |
| `docs/archivio/` | sessioni e versioni più vecchie (l'elenco in `sessioni.md`); le decisioni dell'oraria, dei disegni di Lilly, delle scuole, dei prompt, del sito e delle tecniche del tema per intero; `revisione-del-codice.md`; `vedica.md` |

## Mappa

| | |
|---|---|
| `packages/core` | motore di calcolo e CLI `dodicisegni`. Nessuna dipendenza da HTTP, framework o MCP. Le tecniche del tema un modulo ciascuna: `rivoluzioni`, `profezioni`, `direzioni` (con `promittori`), `placido`, `sinastria`, `composito`, `davison` |
| `packages/geo` | ricerca località su dataset GeoNames locale (SQLite) |
| `packages/ruota` | i disegni, SVG e PNG: la ruota (`wheel`, `svg`; le relazioni in `sinastria`, `davison`, `composito`), il quadro vedico (`quadro`), la figura di Lilly (`figura`) e la linea del corso (`corso`). Non dipende da `core` |
| `packages/lettura` | il tema più le istruzioni per leggerlo: un documento per sistema o per tecnica (l'oraria, le rivoluzioni di Lilly e di Morin, le relazioni, i transiti). Non dipende da `core` |
| `packages/mcp` | server MCP: ventitré tool (venticinque con la vedica accesa), cinque prompt di lettura, due risorse, stdio |
| `apps/web` | SvelteKit: interfaccia + API REST, tutti gli endpoint in GET |
| `apps/desktop` | Electron: avvia il server di `web` compilato, non duplica superfici |

Le sezioni web stanno in `apps/web/src/lib/navigation.ts`: l'ingresso `/` è
l'**astrologia oraria**, il tema natale è su `/natale`. I vecchi indirizzi
(`/?date=…` senza `house`, `/oraria`) rinviano con un 301 da `lib/rinvii.ts`.

Monorepo npm workspaces, Node ≥ 22.17, ESM, TypeScript.

## La vedica è congelata

Dalla 0.32.0 il progetto è occidentale, e prima di tutto Lilly. Il Jyotisha resta, compilato e
provato, dietro `DODICISEGNI_VEDICA=1`, spento di fabbrica (`packages/core/src/congelata.ts`,
`apps/web/src/lib/congelata.ts`). Si tocca solo se non compila o non passa le prove: niente funzioni
nuove, revisioni o domande di dottrina; `congelata.test.ts` (in `core`, `mcp` e `web`) cade se da
spento ne spunta il nome. Per riaccenderla si riprende prima la revisione (`docs/decisioni.md`, *Il
Jyotisha*). Lo zodiaco siderale di tema, cielo e transiti è un'altra cosa, e resta.

## Comandi

```sh
npm test                                   # tutti i workspace (vitest)
npm run typecheck                          # ricompila ruota, lettura, core e geo, poi controlla tutto, prove comprese
npm run lint                               # si guarda intero: vedi docs/lavorare.md
npm run build
npm run dev -w @dodicisegni/web         # http://localhost:5173
npm start -w @dodicisegni/web           # http://localhost:3000, dopo build
npm run dist -w @dodicisegni/desktop    # AppImage in apps/desktop/release, dopo build
```

Un server lanciato in sottofondo si spegne per porta (`fuser -k 5173/tcp`), **mai** con
`pkill -f`, che chiude anche la shell.

`npm run geo:import -w @dodicisegni/geo` scarica **~215 MB**: solo se la ricerca delle località non
funziona. `npm run ephe:download -w @dodicisegni/core` (~2 MB) è opzionale: senza, il motore usa Moshier.

## Vincoli

Le ragioni, per intero, in `docs/vincoli.md`.

- **Licenza AGPL-3.0-or-later** (Swiss Ephemeris): ogni dipendenza nuova deve esserle compatibile.
- **Il motore non interpreta: calcola dottrine nominate.** Ogni dato si ricalcola dagli stessi input
  seguendo la convenzione dichiarata, col suo nome e, se viene da un testo, la fonte con la pagina; il
  significato non lo dice mai. Nessuna scuola è un default taciuto: dove divergono si espongono i
  componenti, mai un totale solo. Una scuola entra intera, non mescolata a un'altra; nessun peso senza
  un autore fuori dal repo; le costanti dalla fonte primaria.
- **Il client importa da `@dodicisegni/core` solo tipi**: un valore trascina effemeridi e modulo
  nativo nel bundle.
- **Niente `async`/`await` nella catena di calcolo** (`chart`, `sky`, `transits`, `passages`,
  `election`, `sky-events`, `panchanga` e ogni modulo che passi da `zodiacContext`, che restituisce una
  copia): l'ayanamsa è stato globale del modulo nativo, e un `await` dà temi sbagliati di ventiquattro
  gradi sotto carico. Le rotte lente girano nel pool di worker (`lib/server/pool.ts`), che regge perché
  lo stato è per thread (`pool.test.ts`): se cadesse, il pool va smontato.
- **Il fallimento è parziale**: un corpo non calcolabile è un avviso, l'ora ignota una carta senza
  case. Gli errori di dominio sono `ChartError` con un `code` mappabile su HTTP.
- **Le tabelle Svelte prendono i dati, non il tema** (`NatalChart`).
- **`packages/ruota` non importa da `core`, nemmeno i tipi**: li ridichiara, e `test/tipi.test.ts`
  verifica che combacino. Il PNG sta in `@dodicisegni/ruota/png`, che lato web si importa solo da
  `lib/server`.
- **`packages/lettura` non prende dipendenze, e non prende `core`**: riceve la tabella già impaginata
  da `format.ts`. Un documento per sistema o per tecnica.
- **Il service worker conserva il guscio, non i calcoli**: `/api` mai in cache, le pagine per percorso
  senza query, che porta dati di nascita (`lib/cache-policy.ts`).
- **Un disegno non sostituisce i dati**: non porta le avvertenze, e le superfici e le descrizioni MCP
  lo dicono.

## La versione

Le regole per intero in `docs/vincoli.md`, *La versione*.

- **Un numero solo**, in ogni `package.json` e nel lockfile: `npm version <numero> --workspaces
  --include-workspace-root --no-git-tag-version --allow-same-version`.
- **Quale cifra**, vince il primo sì: una risposta che c'era cambia (valore, campo, parametro,
  indirizzo spostato, testo di un prompt) → **seconda**; arriva qualcosa che nessun indirizzo dava →
  **terza**; niente di visibile → **nessuna**. Alla prima domanda risponde il fascicolo canonico: un
  file di `packages/core/test/canonico/` che cambia è un sì, e si riscrive con `npx vitest run
  test/canonico.test.ts -u` dentro `packages/core`.
- **Il cambio viaggia col commit che lo guadagna** (l'ultimo, se la funzione è spezzata), con la riga
  in `docs/storia.md` e il tag annotato `v<numero>`, messaggio `dodicisegni <numero> — <oggetto del
  commit>`. Push e deploy solo quando il proprietario li chiede.

## Stile

Commit **in italiano, indicativo presente terza persona**, che dicono cosa fa il codice; nessun
prefisso tipo `feat:`. Esempi: «Trova gli ingressi nei segni e le stazioni», «Espone i transiti su
/api/transits».

Commenti e identificatori di dominio in italiano dove il dominio è italiano (`incontri`, `ingressi`,
i `code` degli errori); il resto in inglese.

I termini dell'astrologia indiana restano in sanscrito, col genere del sanscrito (la dasha); la prima
volta si spiegano in mezza riga.

La terza modalità è **mutevole** in ogni sistema: «mobile» nei testi tradizionali vuol dire
cardinale, e nel repo non nomina nessuna modalità.

## Le fonti testuali: `texts/`

Stanno **fuori dal repo** (in `.gitignore`); le regole in `docs/fonti.md`. Prima di citare si scarica,
nella stessa sessione, con la `FONTE.md` e la riga in `texts/INDICE.md`. **L'OCR non è una lettura**:
il numero che entra nel codice si legge sull'immagine, salvata in `pagine/`, e il passo si trascrive
in `trascrizioni.md`. Dal repo esce solo il valore, l'opera e la pagina.

## Aggiungere una funzione

Attraversa più superfici e ha una procedura sua: la skill `nuova-funzione`. Un disegno nuovo:
`docs/lavorare.md`, *Le superfici di un disegno*.
