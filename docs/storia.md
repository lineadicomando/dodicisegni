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

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Dalla 0.1.0 alla 0.41.0: `docs/archivio/versioni-fino-alla-0.41.md`.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.42.0 | `beyondSign` nell'oraria, gli aspetti fra significatori già in orbita che si compiono oltre il segno (pp. 250, 401, 471), e le condizioni di p. 446 nella collezione; nel JSON, nel testo compatto, sulla pagina e nelle istruzioni di lettura. La pagina richiede di nuovo una risposta conservata da un'altra versione | 63 |
| 0.42.1 | nella pagina i corpi della figura di Lilly si scelgono come nella ruota, con clic, tocco o tastiera; la scelta fra ruota e figura è fatta di due pulsanti centrati sotto il disegno (pubblicati col numero 0.42.0). Nessuna risposta cambia | — |
| 0.42.2 | col cielo stellato acceso, sul fondo chiaro le stelle si vedono anche sotto il guscio: velo all'80% invece del 91%, e `--testo-tenue` e `--accento` un poco più scuri finché il cielo è acceso, perché il testo resti sopra 4,5:1. Nessuna risposta cambia | — |
| 0.42.3 | `background` sulle rotte dei disegni (ruota, bi-ruota, figure di Lilly, corso): `none` toglie il fondo, un esadecimale lo dipinge di quel colore. Senza, nessuna risposta cambia | 64 |
| 0.42.4 | nel piè di pagina l'indirizzo di contatto, da `CONTACT_EMAIL` nel `.env`, letto alla build. Nessuna risposta cambia | — |
| 0.43.0 | nell'oraria le ascensioni lunghe e brevi si calcolano col segno contro la sfera retta (al-Biruni §378, Lilly p. 754): a nord la lista di p. 92, a sud il suo rovescio con un avviso (prima si taceva), all'equatore nessuna classe, oltre i circoli polari tace i segni che non sorgono interi. Cambia anche la lettura delle ascensioni | 65 |
| 0.44.0 | dalla revisione del codice cambiato dalla 0.38: oltre i 78°30' l'oraria non dice più «all'equatore» (testo compatto e pagina) e a sud del circolo polare l'avviso del sud nomina solo i segni con classe; la Parte di Fortuna dei raggi a p. 145 nella descrizione di `compute_horary` e nella lettura; la descrizione di `draw_horary_figure` dice che dopo «ad vac.» gli aspetti non sono in orbita; `dignitySchool=` vuoto con gli antiscia si accetta come assente; nella figura della pagina il corpo scelto tiene il riquadro dopo un ricalcolo | 71 |
| 0.44.1 | le rivoluzioni: la solare di Lilly (cap. CLXXII) e la lunare di Morin (XXIII.9), l'istante del ritorno al secondo e la figura eretta nel luogo di nascita o dove il nativo si trova (Morin, XXIII.4); la solare con la Parte di Fortuna di Lilly (p. 736), il radix nelle case della rivoluzione (p. 737) e gli archi dei sette dai luoghi radicali (cap. CLXXIII). Su `--rivoluzione`, `/api/returns`, `compute_return` e la sezione `/rivoluzioni`; il menù va su due righe sotto i 39rem. Nessuna risposta che c'era cambia | 66 |
| 0.44.2 | le profezioni: Lilly (capp. CLXVI-CLXVII: un segno per anno dal grado del radix, l'anno dal ritorno del Sole, il mese in tredici parti, il signore dell'anno con due signori da 15° del segno, i luoghi ilegiaci) e Valente (IV.11, per segni interi, a chi passa l'anno), accanto e mai fuse. Su `--profezioni`, `/api/profections`, `compute_profections` e, sotto la rivoluzione solare, nella pagina `/rivoluzioni`. Nessuna risposta che c'era cambia | 67 |
| 0.44.3 | le profezioni dirette di Lilly (pp. 718-725), chieste per nome (`directions=true`, `--dirette`, `directions` in `compute_profections`, e nella pagina sotto le profezioni): i cinque luoghi ilegiaci diretti ai promittori dell'anno, coi giorni dal ritorno del Sole. Senza la richiesta nessuna risposta cambia | 68 |
| 0.45.0 | le direzioni primarie di Lilly (pp. 509-515, 651-652, 708-714): l'Ascendente per ascensioni oblique, il Medio Cielo per ascensioni rette, ai promittori dello speculum, con gli anni di Tolomeo, Naibod e Magini; su `--direzioni`, `/api/directions`, `compute_primary_directions` e nella pagina del tema. Cambia una risposta della 0.44.3: nelle profezioni dirette i termini cominciano al grado che segue la fine del precedente, come Lilly li scrive e li calcola | 68 |
| 0.46.0 | Placido (*Tabulae primi mobilis*, 1657): le direzioni secondarie (canone XXXIX, i cardini dell'istante), le progressioni (canone XL, una lunazione per anno e 32°30' di Luna per mese) e la sua misura del tempo, che entra fra gli anni delle direzioni primarie (cambia la risposta di `/api/directions`); familiarità come archi e istanti senza soglia. Su `--secondarie`, `--progressioni`, `/api/placidus`, `compute_placidus` e nella pagina del tema | 68 |
| 0.46.1 | il composito dei punti medi di Hand (*Planets in Composite*, 1975): punto medio più vicino, il più lontano accanto oltre i 150° e per Mercurio e Venere coi Soli quasi opposti, case dal Medio Cielo composito alla latitudine geocentrica della residenza (Koch di default). Su `--composito`, `/api/composite` e `compute_composite`; la pagina verrà con la sinastria. Nessuna risposta che c'era cambia | 70 |
| 0.46.2 | la sinastria in due scuole, Tolomeo (IV.5, i luminari per segno) e Davison (gli aspetti fra i due temi, orbite 3° e 5° coi luminari che chi consulta cambia), e la sezione **Relazioni** con due nascite, sinastria e composito di Hand. Su `--sinastria`, `/api/synastry` e `compute_synastry`. Il menù ha sette voci: sotto i 45rem va su due righe, tre e quattro. Nessuna risposta che c'era cambia | 69 |
