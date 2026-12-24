# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **94**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 24 dicembre 2026: **0.59.0** (tag `v0.59.0`), pubblicata: il sito la mostra, e `main` è pari a
`origin`. Il deploy lo chiede il proprietario (`CLAUDE.local.md`).

In corso la **revisione della 0.59.0** (voci 88-93), sotto. Le ultime chiuse: 86 (i disegni delle relazioni: la bi-ruota della
sinastria, la ruota di Davison e quella del composito di Hand, e i tre nel prompt, 0.58.1-0.59.0),
85 (gli indirizzi nei prompt dei transiti e delle relazioni, 0.58.0), 73 (la rivoluzione siderale di
Bradley, 0.57.1), 72 (il mese, il giorno e l'ora di Valente e i suoi lotti, 0.57.0), 81 (i due signori dell'anno di p. 727, 0.56.0), 84 e 80
(il giudizio delle rivoluzioni di Morin, 0.54.3), 77 (il prompt dei transiti, 0.54.2); le altre in
`docs/storia.md`. Fuori dalle voci, la 0.55.0: le rivoluzioni partono da Regiomontano.

**Da dove si riprende**: ogni voce comincia leggendo sulle immagini le pagine che indica
(`texts/INDICE.md`); per i prompt prima `docs/decisioni.md`, *I prompt per un'AI*. L'ordine:

1. la revisione, voci **88-93**, nell'ordine del piano;
2. l'allineamento di dodicicase;
3. l'**87**, il secondo tempo di Morin: le sue direzioni, radicali e revolutive, e il resto che il
   documento dichiara mancante.

**dodicicase** si allinea in una sessione sua: che cosa non conosce, dalla 0.41.0, in
`docs/dodicicase.md`.

## La revisione della 0.59.0: il piano

Fatta il 24 dicembre 2026 sul codice cambiato dal 5 dicembre (`253aa37`, 108 commit): motore, MCP, CLI,
letture, sito e disegni. Nessun difetto grave; prove, tipi e lint verdi. Una riga per sessione; i punti, con
come si riproducono e si correggono, nel file della voce, e **si spuntano lì**.

| Passo | Voce | Che cosa | Versione |
|---|---|---|---|
| 1 | 88 | `npm audit fix` (due critici, `vite` e `cross-spawn`); la porta del servizio `dev` | nessuna |
| 2 | 89 | il motore: profezioni dell'anno sbagliato, composito siderale e polare, residenza a sud, Placido ai poli; poi avvertenze perse, anni fuori effemeridi, orbite larghe, decima cuspide | seconda, 0.60.0 |
| 3 | 90 | MCP, CLI e letture: l'orologio nelle relazioni; poi aspetti minori, `--at`, `--png` coi transiti, Morin senza ora, testi vecchi | seconda |
| 4 | 91 | il sito e i disegni: l'informativa e le scuole mescolate nel prompt; poi cache degli errori, frecce, parametri vuoti, etichette, «MC F» | seconda |
| 5 | 92 | **controllare** la build di produzione, il desktop e gli schermi stretti | nessuna, se non esce niente |
| 6 | 93 | **controllare** le citazioni sulle fonti, un'opera per sessione, da Placido | seconda, se cambia un testo |

I passi 1 e 2 possono stare in una sessione; il 6 ne vuole più d'una. **Scelto dal
proprietario** il 24 dicembre: la porta di `dev` solo su `127.0.0.1` (88), il composito siderale si rifiuta
(89, punto 2), nella solare si precisa la frase sui dati in JSON (90, punto 10).

**Fuori dalla revisione**: i lettori di schermo; la vedica, congelata. **Alla fine**: in
`docs/archivio/revisione-del-codice.md` che cosa è risultato a posto. Fin qui: nessun `async` nel motore; gli
import di `core`, `ruota/png` e `lettura`; 64 coppie di nascite disegnate senza `NaN`; CLI e MCP uguali su nove
casi; default uguali fra le superfici; `cache-control`, service worker e `robots.txt` sulle rotte nuove.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 88. Le dipendenze con vulnerabilità note | `88-dipendenze-vulnerabili.md` | alta | piccola | nessuna | da fare |
| 89. La revisione: il motore | `89-revisione-motore.md` | alta | media | seconda | da fare |
| 90. La revisione: MCP, CLI e letture | `90-revisione-mcp-cli-lettura.md` | alta | media | seconda | dopo la 89 |
| 91. La revisione: il sito e i disegni | `91-revisione-web-disegni.md` | alta | media | seconda | da fare |
| 92. Build di produzione, desktop, schermi stretti | `92-build-desktop-schermi.md` | media | media | nessuna | dopo le 88-91 |
| 93. Le citazioni sulle fonti | `93-citazioni.md` | media | grande | seconda | da fare, un'opera per sessione |
| 87. Le direzioni di Morin, e il resto del suo giudizio delle rivoluzioni | `87-direzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXII sez. III (il circolo di posizione); prova su Gustavo Adolfo, pp. 660-661 |
