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
| 96, `96-tolomeo-iv7.md` | `63bfff2` |
| 94, `94-direzioni-oltre-il-circolo-polare.md` | `d9d84bb` |
| 93, `93-citazioni.md` | `49cbb33` |
| 87, `87-direzioni-di-morin.md` | `01249e2` |
| 97, `97-aspetti-ai-luoghi-di-morin.md` | `4a6bc9f` |
| 98, `98-figure-che-restano.md` | `2d93981` |

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Le più vecchie in `docs/archivio/`, un file per arco: `versioni-fino-alla-0.41.md`, `versioni-0.42-0.44.md`,
`versioni-0.45-0.47.md`, `versioni-0.48-0.51.md`, `versioni-0.52-0.54.md`, `versioni-0.54.3-0.57.md`,
`versioni-0.58-0.59.md`, `versioni-0.60-0.63.md`, `versioni-0.64-0.70.md`, `versioni-0.71-0.81.md`,
`versioni-0.82-0.88.md`. Qui restano le 0.89, la 0.90 e la 0.91.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.89.0 | Il confronto di Morin dà gli aspetti dei sette ai cinque luoghi principali delle due figure, coi suoi orbi (XXIII.17, p. 664; XVI, p. 367); il suo prompt dà la natura benefica dei luminari e di Mercurio (XIII, pp. 294-295), le amicizie (XV, p. 348) e la qualità dell'antiscio (XVI, p. 369) | 97 |
| 0.89.1 | Dal 21 dicembre al 6 gennaio nevica dietro la pagina, al posto del cielo stellato; un fiocco nella testata la spegne. Nessuna risposta cambia | — |
| 0.89.2 | Col cielo stellato o la neve accesi, sullo scuro `--testo-tenue` e `--accento` sono un po' più chiari, e il testo resta sopra 4,5:1 anche sulla stella più luminosa. Nessuna risposta cambia | — |
| 0.89.3 | Cambiando sezione e tornando, la figura calcolata e le sue scelte ci sono ancora, in memoria e basta; «Nuova» riparte dai predefiniti. In WebKit tornano visibili i cerchietti «solare» e «lunare» delle rivoluzioni. Nessuna risposta cambia | 98 |
| 0.89.4 | Sotto i 45rem le voci del menù stanno in fila da sinistra a distanza fissa e vanno a capo da sole, invece di distribuirsi da un margine all'altro; l'area da toccare è alta 39 punti. Nessuna risposta cambia | — |
| 0.89.5 | A 320 punti i moduli dei transiti e delle rivoluzioni non fanno più scorrere la pagina di lato, e quello dell'oraria resta nel suo riquadro. Nessuna risposta cambia | — |
| 0.89.6 | Il cielo stellato è quello vero: la fascia dell'eclittica con le dodici costellazioni, le stelle del catalogo, la Via Lattea, le nebulose, e il Sole, la Luna con la sua fase e i pianeti dove sono adesso. Nessuna risposta cambia | — |
| 0.89.7 | Per una faccenda e una nascita con l'ora, le regole delle elezioni di Ramesey (1653) che ogni momento di un arco non osserva, con la pagina: `--faccenda`, `/api/election/moments`, il tool `find_election_moments` e una tabella in `/elezione`. Nessuna risposta cambia | 99 |
| 0.89.8 | Le località intorno a un punto, dalla più vicina, entro cinquanta chilometri: `/api/locations?latitude=…&longitude=…` |
| 0.90.0 | Sotto la linea del corso la nota non dice più «Disegno nostro, non di Lilly»: si chiude con «Elaborazione grafica di dodicisegni.». Cambia il testo dell'SVG e del PNG, nessun calcolo | — |
| 0.91.0 | La convenzione delle orbite predefinita si chiama «Liz Greene» e basta, senza «(predefinita di Astrodienst)»; la fonte resta in `source`. Cambia il nome in `orbConvention.name` e nella riga «Orbite», nessun calcolo | — |
