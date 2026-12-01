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

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Dalla 0.1.0 alla 0.36.0: `docs/archivio/versioni-fino-alla-0.36.md`.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.37.0 | `partOfFortune.formula` nel tema, e nel testo compatto. Sul sito: l'oraria non resta vuota quando un'avvertenza c'è due volte; ore e finestre dei calendari nel fuso chiesto e non in quello del browser; le avvertenze del tema sotto i transiti e quelle delle ricerche; l'ayanamsa nel calendario del cielo; passaggi e calendario del quadro a schermo; case, ayanamsa ed equazione del tempo nelle righe di testa; niente prompt tropicale sotto un tema siderale; `-0°30'` è a Sud | 49 |
| 0.37.1 | il desktop dice la ragione di un'importazione fallita, cancella i 205 MB scaricati quando è riuscita, e non promette più che senza località si lavori per coordinate; `/privacy` dice che il desktop calcola sul computer | 49 |
| 0.38.0 | `rays` nell'oraria: i raggi dei sette alle dodici cuspidi (p. 208) e alla Parte di Fortuna (p. 145) entro la metà dell'orbita, con lato, scarto e moto; nel JSON, nel testo compatto, sulla pagina e nelle istruzioni di lettura | 60 |
| 0.38.1 | gli antiscia sulla ruota, spenti se non chiesti: un interruttore su oraria, tema e cielo con Lilly, `antiscia` in `/api/chart/wheel` e in `draw_chart_wheel`, `--antiscia` nella CLI; le tabelle larghe scorrono da sole sul telefono | 54, 56 |
| 0.39.0 | le ascensioni lunghe e brevi nell'oraria (p. 92): `ascensions`, gli aspetti in orbita fra i significatori, e `ascension` nei raggi e nella perfezione per aspetto; a sud dell'equatore tace con un avviso, anche nella considerazione di p. 122; nel JSON, nel testo compatto, sulla pagina e nelle istruzioni di lettura | 61 |
| 0.40.0 | le letture dell'oraria sulle ascensioni dicono i controesempi di pp. 390 e 416 e il sestile fuori segno di p. 401; il documento di lettura li nomina | 63 |
| 0.41.0 | il cartiglio della figura di Lilly scrive le separazioni e le applicazioni in orbita anche oltre il segno: tornano 18 cartigli stampati su 28, erano 9 | 63 |
| 0.42.0 | `beyondSign` nell'oraria, gli aspetti fra significatori già in orbita che si compiono oltre il segno (pp. 250, 401, 471), e le condizioni di p. 446 nella collezione; nel JSON, nel testo compatto, sulla pagina e nelle istruzioni di lettura. La pagina richiede di nuovo una risposta conservata da un'altra versione | 63 |
