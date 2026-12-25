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
| 84, `84-rivoluzioni-di-morin.md`, e 80, `80-giudizio-della-lunare-di-morin.md` | `a2f0cab` |
| 81, `81-due-signori-dell-anno.md` | `0aab892` |
| 72, `72-mensili-di-valente.md` | `02e63b1` |
| 73, `73-rivoluzione-siderale.md` | `8c3f32f` |
| 85, `85-indirizzi-in-tutti-i-prompt.md` | `e851ccb` |
| 86, `86-disegni-delle-relazioni.md` | `ad77be7` |
| 88, `88-dipendenze-vulnerabili.md` | `7559ddb` |
| 89, `89-revisione-motore.md` | `1cce63c` |
| 90, `90-revisione-mcp-cli-lettura.md` | `5eeb9e2` |
| 91, `91-revisione-web-disegni.md` | `55252d0` |
| 92, `92-build-desktop-schermi.md` | `986862a` |
| 95, `95-effemeridi-fissate.md` | `5a1f43f` |

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Le più vecchie in `docs/archivio/`, un file per arco: `versioni-fino-alla-0.41.md`, `versioni-0.42-0.44.md`,
`versioni-0.45-0.47.md`, `versioni-0.48-0.51.md`, `versioni-0.52-0.54.md`, `versioni-0.54.3-0.57.md`,
`versioni-0.58-0.59.md`.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.64.0 | Placido riletto sulle sue pagine. La figura delle progressioni è il cielo dell'istante in cui la Luna arriva al suo luogo (`figure`), non la lunazione con la sola Luna spostata: cambiano le posizioni e le familiarità. Sole e Luna si confrontano anche col proprio luogo natale; il parallelo di declinazione vale anche da parti opposte dell'equatore, e `regions` dice quale | 93 (aperta) |
| 0.63.0 | le effemeridi fissate. `ephe:download` prende i file da un commit di `aloistr/swisseph` e ne controlla l'impronta: un file con un'altra impronta si riscarica, tutti e quattro sono obbligatori, e uno scarico caduto si ritenta. Coi file del 21 novembre 2026 le posizioni si spostano al più di 0,009″ (Chirone 0,03″), e qualche istante di un minuto. Le righe a pari scarto (i due Nodi, le familiarità reciproche di Placido) restano nell'ordine in cui si trovano, e non lo decide più l'ultima cifra | 95 |
| 0.62.0 | la revisione del sito e dei disegni. Su `/api` un parametro vuoto vale assente, su tutte le rotte: `year=`, `from=`, `returnSchool=`, `directions=`, `inner=` davano 400. Le descrizioni delle ruote non nominano le case che non ci sono; le sigle AC e MC fra i corpi hanno un contorno, e «MC F» si legge sulla cuspide della quarta. Un errore di `/api/placidus` non resta più un giorno in cache. Nel sito: il prompt tiene scuola, domanda e indirizzi del clic; le frecce della rivoluzione lunare contano ogni clic e partono dal giorno scritto a mano; un'orbita svuotata vale la predefinita; la tabella di Davison illumina la sua ruota; nel composito si isolano solo i punti con aspetti; l'informativa dice che gli indirizzi delle relazioni portano anche i tre disegni | 91 |
| 0.61.0 | la revisione di MCP, CLI e letture. Nelle relazioni ogni nascita ha il suo orologio: `clock` e `partner_clock` nei sei tool e in `lettura_relazione`, `--partner-orologio` nella CLI. `minor_aspects` in `compute_composite` e `compute_davison`. `--at` senza `--on` vale per profezioni, secondarie e progressioni; `--transits --lettura` scrive anche il disegno. `returnSchool=lilly` e `--scuola lilly` con la rivoluzione siderale si rifiutano (`ZODIACO_NON_TROPICALE`). I prompt delle rivoluzioni dicono che cosa manca senza l'ora di nascita, e quello solare di Lilly che il JSON non ha le profezioni né le direzioni; negli argomenti dei prompt MCP il vuoto vale assente; `--origine` rifiuta un percorso, altri schemi e i nomi di casa col punto finale | 90 |
| 0.60.0 | la revisione del motore. Le profezioni dell'anno di una rivoluzione eretta molto più a ovest erano quelle dell'anno prima: il giorno si legge nel fuso di nascita (`giornoDelleProfezioni`, `profectionDate` su `/api/returns`). Il composito rifiuta il siderale (`ZODIACO_NON_TROPICALE`) e oltre il circolo polare avverte del ripiego su Porfirio e delle case rovesciate; le secondarie di Placido vi seguono i cardini della figura. Le direzioni incontrano la decima cuspide dove non è il Medio Cielo (case uguali, segni interi); la sinastria con orbite larghe prende l'aspetto più stretto; oltre il 28 aprile 3003 le rivoluzioni, le profezioni e le direzioni dell'anno danno `DATA_NON_VALIDA`, non un 500. Nelle tavole di testo delle relazioni le avvertenze dei due temi, i sistemi di case e l'emisfero della residenza; niente «-0°00'» | 89 |
