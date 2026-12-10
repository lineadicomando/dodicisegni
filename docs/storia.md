# Storia del lavoro

Due tavole da consultare, non da leggere: in quale commit si rilegge una voce
chiusa, e che cosa ha portato ogni versione. Il racconto delle sessioni (che
cosa si è scelto strada facendo, che cosa si è misurato) sta in
`docs/sessioni.md` (le più vecchie in `docs/archivio/`), e si cerca per
parola o per numero di voce.

## Le voci chiuse

I numeri delle voci del `TODO.md` sono stabili, e una voce chiusa non si
riusa. L'ultima versione del file che le contiene tutte, chiuse comprese, è
`cf5219a`, quando si chiamava ancora `ROADMAP.md`. Le voci chiuse dopo, col
commit in cui si leggono ancora per intero (`git show <commit>:TODO.md`):

Dal 13 novembre 2026 ogni voce ha un file in `docs/voci/`: una voce chiusa da
allora si rilegge con `git show <commit>:docs/voci/<file>`, e la colonna
porta il nome del file.

| Voci | Commit |
|---|---|
| 20 | `3314553` |
| 21 e 22 | `819ce59` |
| 23 | `db332a6` |
| 11 | `e194d45` |
| 13 | `e532f2f` |
| 7 | `955977b` |
| 9 | `8a04cfb` |
| 18 | `2b8937d` |
| 6 | `8aa31a9` |
| 8 | `c4c4820` |
| 24 | `bd489c8` |
| 19 | `91ca295` |
| 27 | `f6026fa` |
| 17 | `cd6d0f2` |
| 29 | `62ae8f6` |
| 25 | `63b0755` |
| 5 | `a2e2207` |
| 26 | `6a4898d` |
| 30 | `66600e5` |
| 35, `35-liste-senza-tetto.md` | `fc3fa36` |
| 38, `38-reggitore-del-giorno.md` | `1fc934e` |
| 39, `39-mcp-elenchi-vuoti.md` | `c41ffbd` |
| 37, `37-ingressi-stazione.md` | `d6a0be7` |
| 36, `36-pool.md` | `8c80e20` |
| 31, `31-versione-nelle-risposte.md` | `bd6f720` |
| 32, `32-testo-compatto.md` | `b7fda5a` |
| 41, `41-oraria-significatore.md` | `118b487` |
| 44, `44-mcp-descrizioni.md` | `0460867` |
| 40, `40-errori-rotte.md` | `2c3b3e4` |
| 42, `42-tempo-medio-locale.md` | `7ec1eb5` |
| 43, `43-mcp-risposte-enormi.md` | `c2a98b2` |
| 47, `47-input-motore.md` | `7a2ac59` |
| 48, `48-contorno.md` | `2aaff7b` |
| 28, `28-seo.md` | `acc68d7` |
| 34, `34-doppia-licenza.md` | `acc68d7` |
| 50, `50-tempo-del-luogo.md` | `73fccb5` |
| 51, `51-oraria-aspetto-malevolo.md` | `a5e8139` |
| 45, `45-interfaccia-corse.md` | `f43c550` |
| 46, `46-ricerca-localita.md` | `cf47502` |
| 33, `33-istanza-interna.md` | `77c3678` |
| 52, `52-figura-lilly.md` | `b837c13` |
| 53, `53-linea-del-corso.md` | `788ca1e` |
| 57, `57-vedica-congelata.md` | `180123a` |
| 58, `58-luna-vuota-lilly.md` | `a554c2e` |
| 59, `59-informativa-produzione.md` | `4ca76ce` |
| 49, `49-revisione-resto.md` | `7f7425b` |
| 55, `55-speculum.md`, non fatta | `c8dff02` |
| 60, `60-raggi-alle-cuspidi.md` | `a9df22c` |
| 56, `56-tabelle-strette.md` | `8f77d98` |
| 54, `54-antiscia-ruota.md` | `f8e40c6` |
| 61, `61-ascensioni-lunghe-e-brevi.md` | `eaff4eb` |
| 63, `63-letture-libro-ii.md` | `8de916e` |
| 64, `64-fondo-della-ruota.md` | `e5d8e17` |
| 62, `62-ascensioni-a-sud.md` | `0f21cf7` |
| 65, `65-ascensioni-a-sud-calcolate.md` | `aafa845` |
| 71, `71-revisione-0-43.md` | `4789aa9` |
| 66, `66-rivoluzioni-solari-e-lunari.md` | `1ce5c16` |
| 67, `67-profezioni.md` | `bf3aab9` |
| 68, `68-progressioni.md` | `587277a` |
| 69, `69-sinastria.md` | `1da17c5` |
| 74, `74-quattro-angoli-di-valente.md` | `8f1f42c` |
| 70, `70-compositi.md` | `86368ec` |
| 79, `79-ruota-dell-oraria.md` | `ba086b2` |
| 78, `78-collegamenti-nei-prompt.md` | `6850827` |
| 75, `75-lettura-delle-rivoluzioni.md` | `62a5ea9` |
| 82, `82-giorni-delle-profezioni-dirette.md` | `75edafe` |
| 83, `83-significazioni-delle-direzioni.md` | `d289543` |
| 76, `76-lettura-delle-relazioni.md` | `3547050` |
| 77, `77-lettura-dei-transiti.md` | `29e5b71` |

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Dalla 0.1.0 alla 0.41.0: `docs/archivio/versioni-fino-alla-0.41.md`; dalla 0.42.0 alla 0.44.3:
`docs/archivio/versioni-0.42-0.44.md`; dalla 0.45.0 alla 0.47.1: `docs/archivio/versioni-0.45-0.47.md`.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.48.0 | il prompt per un'AI del Tema natale e dell'Astrologia oraria porta da dove vengono i dati: la versione, la pagina, la rotta JSON e i disegni in PNG (la ruota e, con l'ora nel tropicale e la scuola di Lilly, la figura col sistema di case della tabella; nell'oraria la figura e il corso, con l'istante fissato), con l'avvertenza che i disegni non portano le avvertenze. Niente indirizzi su `localhost` e nelle reti private. L'informativa lo dice | 78 |
| 0.49.0 | i prompt MCP `lettura_del_tema` e `lettura_oraria` allegano i disegni degli stessi dati in PNG, un messaggio ciascuno dopo il testo: la ruota e, con l'ora, la figura di Lilly del tema (col sistema di case della tabella; il Jyotisha, congelato, resta senza); la figura e la linea del corso dell'oraria. Il testo le nomina «allegata a questo messaggio», con l'avvertenza che non portano le avvertenze. Un disegno che non riesce si lascia fuori, e il testo non lo nomina | 78 |
| 0.49.1 | `--lettura --origine <url>` porta nel prompt della riga di comando gli indirizzi dei dati e dei disegni dello stesso tema su un sito dodicisegni (non localhost né reti private; solo tropicale), scritti da `parametriDelTema`. Gli indirizzi si compongono in `@dodicisegni/lettura`, per il sito e per la riga di comando. Nessuna risposta che c'era cambia | 78 |
| 0.50.0 | `robots.txt` apre agli agenti che aprono un link su richiesta (`Claude-User`, `ChatGPT-User`, `Perplexity-User`) le rotte che il prompt per un'AI porta, `/api/chart` e `/api/horary` coi loro disegni; per gli altri `/api/` resta chiuso. Claude non scaricava le immagini del prompt | 78 |
| 0.51.0 | la ruota del tema orario come immagine: `/api/horary/wheel` (anche con `antiscia=true`), `draw_horary_figure` con `form=ruota` e `--oraria --ruota`, con la Parte di Fortuna di Lilly come sulla pagina (`ruotaOraria`). Il prompt dell'oraria la porta: fra gli indirizzi sul sito, allegata in MCP. Cambia il testo dei due prompt dell'oraria | 79 |
| 0.52.0 | il prompt per un'AI delle Rivoluzioni: il tema natale, la rivoluzione e, con la solare, le profezioni dell'anno (tutte con la scuola di Lilly), sotto le istruzioni `RIVOLUZIONI` di `lettura`, che giudicano la solare con Lilly (Christian Astrology pp. 719-741) nel registro attribuito e descrivono la lunare. Il pulsante su `/rivoluzioni`, `--rivoluzione … --lettura` (con `--origine`) nella CLI, il prompt MCP `lettura_rivoluzione` con la ruota e la figura della rivoluzione allegate. `robots.txt` apre anche `/api/returns` agli agenti su richiesta, e la descrizione di `compute_return` rimanda al prompt: per questo la seconda cifra | 75 |
| 0.53.0 | il prompt per un'AI delle Rivoluzioni dice come Lilly giudica i giorni delle profezioni dirette (Christian Astrology pp. 719-724): si giudicano come le direzioni, il significatore per il campo e il promittore per la causa, coi due giorni che Lilly commenta; il loro peso dipende da una direzione primaria, che le tavole non portano; termini, cuspidi e il campo di Sole, Luna e Fortuna restano senza un giudizio attribuito. Cambia il testo del prompt: la seconda cifra | 82 |
| 0.54.0 | il prompt per un'AI delle Rivoluzioni giudica le direzioni con Lilly (Christian Astrology pp. 652-708): le regole del giudizio, il campo dei cinque luoghi ilegiaci e le significazioni di ciascuno diretto ai pianeti, ai termini, alle cuspidi, ai Nodi e alle stelle fisse, senza malattie né morti. Con la solare e l'ora porta una quarta tavola, le direzioni primarie dell'anno (Ascendente e Medio Cielo, quelle che cadono fra un ritorno e il seguente e l'ultima ancora in forza, nelle quattro misure: `primaryDirectionsOfYear`), sul sito, nella CLI e nel prompt MCP; `/api/directions` la dà con `year`. Cambiano il testo del prompt e la descrizione di `lettura_rivoluzione`: la seconda cifra | 83 |
| 0.54.1 | il prompt per un'AI delle Relazioni: i due temi, la sinastria di Tolomeo e di Davison, il composito di Hand e il tema di Davison sotto le istruzioni `RELAZIONI` di `lettura`, che li leggono tenendo separate le tre scuole, attribuite con le pagine (Tetrabiblos IV.5; Davison, *Synastry*, 1983; Hand, *Planets in Composite*, pp. 33-37), senza verdetto né punteggio. Il pulsante su `/relazioni`, con la riga sulle due persone, `--lettura` con `--sinastria`, `--composito` o `--davison`, il prompt MCP `lettura_relazione`. Nessuna risposta che c'era cambia | 76 |
| 0.54.2 | il prompt per un'AI dei Transiti: il tema natale e i transiti di un istante coi passaggi esatti dei dodici mesi seguenti (tre, se le righe sono troppe), sotto le istruzioni `TRANSITI` di `lettura`, che li leggono con Hand (*Planets in Transit*, 1976, pp. 3-32) e Lilly (Christian Astrology p. 741) separati, nel registro attribuito, citando solo le date della tavola e dicendo che l'orbita di un grado non è di Hand (Rule 2, p. 24). Il pulsante su `/transiti` (non nel siderale), `--lettura` con `--transits`, `--passages` o `--attivi`, il prompt MCP `lettura_transiti`. Nessuna risposta che c'era cambia | 77 |
