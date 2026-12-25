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

## Le versioni

Le regole (un numero solo, le tre domande che dicono quale cifra si muove,
il tag) stanno in `CLAUDE.md`, *La versione*. Se una risposta che c'era è
cambiata lo dice il fascicolo canonico: un file di `test/canonico/` che
cambia muove la seconda cifra.

Le più vecchie in `docs/archivio/`, un file per arco: `versioni-fino-alla-0.41.md`, `versioni-0.42-0.44.md`,
`versioni-0.45-0.47.md`, `versioni-0.48-0.51.md`, `versioni-0.52-0.54.md`, `versioni-0.54.3-0.57.md`,
`versioni-0.58-0.59.md`, `versioni-0.60-0.63.md`, `versioni-0.64-0.70.md`.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.77.0 | Il confronto di Tolomeo per l'amicizia e l'inimicizia (*Tetrabiblos* IV.7) nella sinastria, `friendship`: i quattro luoghi per segno, gli scambi, «tutti o i più», i 17° fra gli Ascendenti, i testimoni; tabella, tool, CLI e prompt | 96 |
| 0.78.0 | Hand (*Planets in Transit*) e Lilly p. 741 riletti nel prompt dei transiti: i facili valgono per sestile e trigono, salvo cinque coppie; le condizioni delle Rule 5 e 6; Giove e Venere sulle cuspidi di tutte le case; il grado di p. 7. La lunare siderale è più tardi di circa due ore, non di un giorno, ogni settant'anni | 93 |
| 0.79.0 | L'oraria riletta a campione: nella collezione sono i significatori a ricevere chi raccoglie (p. 126); le eccezioni di p. 122 nelle considerazioni e nel prompt; dichiarate due letture, sulla frustrazione e sulla traslazione | 93 |
| 0.80.0 | Nell'oraria la frustrazione è solo per congiunzione (Lilly p. 112); la traslazione dice quando i due significatori non si sono separati fra loro, come vuole p. 126 | 93 |
| 0.81.0 | La Parte di Fortuna conta la congiunzione coi Nodi entro 5° (Lilly p. 745); le note dicono dove il conto di pp. 744-745 lascia la tavola; nel prompt dell'oraria la ricezione di p. 176 e le due regole del tempo secondo le case; la nota di Bonatti riporta il «quocunque aspectu» di p. 167 | 93 |
| 0.82.0 | Le direzioni primarie di Morin (*Astrologia Gallica* XXII): quelle della nascita che si compiono nell'anno di una solare, `school=morin` su `/api/directions`, e quelle dentro la rivoluzione a un giorno, `directionsOn` su `/api/returns`; anche da CLI, MCP e pagina delle rivoluzioni. Il prompt della solare di Morin le porta e ammette le date delle tavole | 87 |
| 0.83.0 | La lunare di Morin dice quale solare ha aperto l'anno e, se si dà dove il nativo era allora (`solarLocationId` su `/api/returns`), ne porta la figura (XXIII.9, p. 634); senza, un avviso. Il prompt della lunare la giudica per prima e porta le direzioni dell'anno | 87 |
| 0.76.0 | Tolomeo, Davison e Hand riletti sulle relazioni: il prompt rimette le condizioni (i testimoni secondo come stanno i luminari, p. 399; l'opposizione e i malefici di Davison, pp. 95-97; i segni e i pianeti esterni di Hand, pp. 31-32); le orbite di Davison citate al cap. 7, p. 97, le sue case a pp. 160 e 261, l'anello esterno a p. 159; la nota di Tolomeo dice che IV.7 non è calcolato | 93 |
| 0.75.0 | I tempi di Valente stesso (V.4, Pingree pp. 203-205) accanto a quelli di Ermeia: i passaggi del Sole nell'anno coi luoghi che toccano, il giorno dall'Ascendente, il mese e il giorno del «re»; nei segni vuoti, i pianeti che vi transitano | 93 |
| 0.74.0 | Valente riletto sulle profezioni (IV.11, IV.27-29): le note dicono che nei segni vuoti Valente guarda i pianeti in transito (§ 31), e che in V.4 dà regole sue per il mese e il giorno, diverse da quelle di Ermeia; né gli uni né le altre sono calcolati | 93 |
| 0.73.0 | Il confronto di Morin non dà più il sestile fra gli angoli della rivoluzione e del radix, che le leggi 5-6 (p. 666) non nominano: la riga dice «nessuna relazione nominata», e il prompt lo spiega | 93 |
| 0.72.0 | Le direzioni primarie di Lilly, anche quelle dell'anno di una rivoluzione, arrivano alla Parte di Fortuna (pp. 509, 665), un promittore di specie `fortuna`; le note e il prompt delle rivoluzioni lo dicono | 93 |
| 0.71.0 | Il prompt della rivoluzione di Morin rimette le condizioni delle leggi (1661, XXIII, pp. 607-608, 633, 645-646, 663-671): che cosa manca con una solare debole, trigono e quadrato fra gli Ascendenti che da soli non bastano, il confronto fra case dello stesso numero, il transito senza direzione che fa poco o niente; la fonte dei ritorni dice leggi 5-6, non 5-7 | 93 |
