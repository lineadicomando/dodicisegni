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

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Dalla 0.1.0 alla 0.41.0: `docs/archivio/versioni-fino-alla-0.41.md`; dalla 0.42.0 alla 0.44.3:
`docs/archivio/versioni-0.42-0.44.md`; dalla 0.45.0 alla 0.47.1: `docs/archivio/versioni-0.45-0.47.md`; dalla 0.48.0 alla 0.51.0:
`docs/archivio/versioni-0.48-0.51.md`; dalla 0.52.0 alla 0.54.2: `docs/archivio/versioni-0.52-0.54.md`.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.54.3 | il giudizio delle rivoluzioni di Morin accanto a quello di Lilly, chiesto per nome: con `school: 'morin'` (`returnSchool=morin` su `/api/returns`, `--scuola morin`, `school` del prompt MCP `lettura_rivoluzione`) la solare e la lunare portano il confronto col radix del libro XXIII di *Astrologia Gallica* (la Fortuna di Morin, gli angoli, i sette nelle case delle due figure, i luoghi o aspetti radicali più vicini, i dispositori, le cuspidi incrociate) e niente di Lilly; il documento `RIVOLUZIONI_MORIN` di `lettura` le giudica con le leggi dei capp. VI-XX, nel registro attribuito, senza date. Su `/rivoluzioni` la scelta «Lilly (predefinita)» / «Morin» accanto a «Copia il prompt». Il prompt di Lilly e ogni risposta che c'era restano identici | 84, 80 |
| 0.55.0 | le rivoluzioni partono da Regiomontano, il sistema di Lilly e di Morin (p. 663), non da Placidus: senza `houseSystem` (`house_system` di `compute_return` e del prompt `lettura_rivoluzione`, `--houses` con `--rivoluzione`) il tema e la rivoluzione di `/api/returns` sono domificati con `regiomontano`, e così il selettore di `/rivoluzioni` e il suo indirizzo senza sistema. Chiesto `placidus`, le risposte di prima | — |
| 0.56.0 | le profezioni di Lilly portano, accanto al signore dell'anno di p. 720, l'anno diviso fra due signori di p. 727: `lordOfYear.division` di `/api/profections` e `compute_profections`, coi periodi (il signore del segno dell'Ascendente profetto per i gradi che mancano alla fine del segno, a 365 g 5 h 49 m per 30°, poi quello del segno seguente fino al ritorno del Sole) e le date; la riga «Signori dell'anno diviso» nella tavola, quindi nel prompt delle rivoluzioni, che ora la cita invece di vietarne le date; la riga sulla pagina `/rivoluzioni` | 81 |
| 0.57.0 | le profezioni di Valente contano anche dai lotti della Fortuna e del Demone, con le formule di Valente (III.14, II.22; Eros e Ananke no, espunti da Pingree), e portano il mese, il giorno e l'ora di IV.28-29 (ed. Pingree, pp. 194-195): `valens.subdivisions` e `monthSign`, `daySign`, `hourSign` di ogni punto in `/api/profections` e `compute_profections`, le colonne nella tavola e sulla pagina `/rivoluzioni`, un paragrafo in `/metodo`; cambiano la fonte e la nota di Valente, e il prompt delle rivoluzioni nomina lotti e mese | 72 |
| 0.57.1 | la rivoluzione siderale di Bradley (*Solar and Lunar Returns*, 1948, cap. 2), solare e lunare: con `zodiac=siderale` su `/api/returns` (prima un `ZODIACO_NON_TROPICALE`), `zodiac` di `compute_return` e `--zodiaco siderale` con `--rivoluzione`, il ritorno alla longitudine siderale in Fagan/Bradley, l'unico ayanamsa ammesso, e in Campano senza un sistema chiesto; senza le aggiunte di Lilly e di Morin. Il menù dello zodiaco sulla pagina `/rivoluzioni`, il paragrafo in `/metodo`. Un file nuovo nel fascicolo canonico, `rivoluzioni-siderali` | 73 |
| 0.58.0 | gli indirizzi nel prompt dei transiti e delle relazioni: il blocco «DA DOVE VENGONO QUESTI DATI» con una rotta dei dati per tavola (`Collegamenti.dati` può essere un elenco nominato, `collegamentiTransiti` e `collegamentiRelazione` in `lettura`); per i transiti anche la pagina `/transiti` e la bi-ruota in PNG, per le relazioni solo i dati. Sul sito accanto al pulsante, nella CLI con `--origine` (prima rifiutata) su `--transits`, `--passages`, `--attivi` e le relazioni; in MCP `lettura_transiti` allega la bi-ruota. `robots.txt` apre agli agenti su richiesta `/api/transits`, `/api/synastry`, `/api/composite` e `/api/davison`; l'informativa lo dice | 85 |
| 0.58.1 | la bi-ruota della sinastria, disegno nostro coi dati di Davison: un tema al centro con le sue case, l'altro fuori coi corpi, AC e MC, le linee dei suoi interaspetti. `/api/synastry/wheel` (`inner=primo\|secondo`), il tool `draw_synastry_wheel`, `--sinastria --svg/--png --dentro`, il disegno su `/relazioni` con la scelta del centro, il paragrafo in `/metodo`. In `ruota` l'anello esterno diventa generico (`AnelloEsterno`, `anelloDeiTransiti`, `biRuotaSinastria`); i transiti disegnano come prima | 86 |
| 0.58.2 | la ruota del tema di relazione di Davison, disegnata come una natale come fa lui (pp. 264, 290): `/api/davison/wheel`, il tool `draw_davison_wheel`, `--davison --svg/--png`, il disegno su `/relazioni` sopra la sua tabella, la frase in `/metodo`; `ruotaDavison` in `ruota` | 86 |
| 0.58.3 | la ruota del composito come la disegna Hand (Figure 4, p. 18; p. 54): orientata sulla cuspide della prima, sigle solo MC e IC, l'Ascendente composito come punto AC, N e F i punti medi vicino e lontano oltre i 150° anche per i corpi, niente retrogradi. `/api/composite/wheel`, il tool `draw_composite_wheel`, `--composito --svg/--png`, il disegno su `/relazioni`, il paragrafo in `/metodo`. In `ruota` `ruotaComposito`, le opzioni `punti` e `orientamento`, `orientaRuota` e l'`apice` dei punti | 86 |
| 0.59.0 | i tre disegni delle relazioni nel prompt: `collegamentiRelazione` aggiunge la bi-ruota della sinastria (I al centro, detta di dodicisegni e non di Davison), la ruota del composito e quella di Davison, coi parametri delle loro tavole (`IMMAGINI_RELAZIONE` in `lettura`); sul sito accanto al pulsante, nella CLI con `--origine`, in MCP `lettura_relazione` li allega e la sua descrizione lo dice. Le istruzioni del server nominano i tre `draw_*` | 86 |
