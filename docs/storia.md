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

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Dalla 0.1.0 alla 0.28.0: `docs/archivio/versioni-fino-alla-0.28.md`.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.29.0 | l'oraria è la pagina d'ingresso e il tema natale passa su `/natale`; `/?date=…` senza `house` e `/oraria` rinviano (301) agli indirizzi nuovi. Slogan e descrizione del sito aprono con l'oraria | — |
| 0.29.1 | la pagina d'ingresso e la sua voce nel menù si chiamano «Astrologia oraria»; `twitter:image` e `og:image:type` su ogni pagina, e l'anteprima sociale anche sulla pagina d'errore; il menù va su due righe sotto i 38rem invece dei 34 | — |
| 0.29.2 | l'informativa (`/privacy`) dichiara l'IP abbreviato, il solo user agent fra le intestazioni, il log degli errori, il conteggio delle richieste per percorso e per giorno e quattordici giorni di conservazione invece di sette; l'oraria e la vedica fra le pagine che scrivono o no i dati nell'indirizzo | — |
| 0.29.3 | il menù mette Elezione dopo Transiti, poi Cielo e Vedica; lo stesso ordine nella pagina d'errore, nelle scorciatoie del manifesto e nella sitemap | — |
| 0.30.0 | il documento dell'oraria (prompt `lettura_oraria`, prompt da copiare della pagina) non rifiuta più le domande su salute, morte, cause e denaro: le giudica con l'avviso del footer, che la lettura non sostituisce il parere di professionisti; lo stesso nelle descrizioni di `compute_horary` e `lettura_oraria`. I documenti del tema natale e vedico portano lo stesso avviso al posto del divieto di consulenze mediche, psichiatriche, legali o finanziarie | — |
| 0.30.1 | la figura quadrata di Lilly: accanto alla ruota nell'oraria e, con la scuola di Lilly, nel tema natale; rotte `/api/horary/figura` e `/api/chart/figura`, tool `draw_horary_figure`, `form=figura` in `draw_chart_wheel`, `--figura` e `--oraria` con `--svg`/`--png` nella CLI. La Parte di Fortuna di Lilly sulla ruota dell'oraria. Nessuna risposta cambia. Su una colonna il disegno non esce più dallo schermo con le tabelle larghe | 52 |
| 0.30.2 | la linea del corso di una domanda oraria: nella pagina, in `/api/horary/corso`, col tool `draw_horary_course` e con `--oraria --linea` nella CLI. Nessuna risposta cambia | 53 |
| 0.30.3 | la figura di Lilly, il quadro vedico e la linea del corso dentro la pagina non dipingono il fondo: a larghezze dispari lasciavano una riga verticale sul bordo destro. I file scaricati e le rotte lo tengono | — |
| 0.31.0 | tre correzioni nel Jyotisha: il pada dell'Acquario quando decide «chi dà più anni» (46.163, all'indietro); i nomi di Narasimha Rao nel suo conto dei varga buoni (Airavata, Nagapurusha, Indrasana); gli arudha dei graha contano lo sguardo di tutti e due i co-signori nella regola 2 | 49 |
| 0.32.0 | l'astrologia vedica è congelata: senza `DODICISEGNI_VEDICA=1` spariscono `/vedica`, le pagine indiane di metodo e glossario, `/api/jyotish`, due tool MCP, la lettura vedica e le opzioni della CLI. Il codice resta; nessun calcolo cambia | 57 |
| 0.33.0 | un aspetto resta applicativo fino all'esatto (prima diventava separativo nell'ultima mezz'ora); il corso chiesto al minuto di un ingresso sta nel segno in cui il corpo è, e l'aspetto di quel minuto non si perde; la vuota di Lilly conta solo l'applicazione del corpo (p. 108), e guarda i sette e solo loro | 49 |
| 0.34.0 | la Luna vuota di Lilly guarda l'istante (p. 112, «forthwith», come a p. 439): cambiano il verdetto `lilly` del corso e la considerazione `luna-vuota` dell'oraria; nuovo campo `applyingNow` | 58 |
