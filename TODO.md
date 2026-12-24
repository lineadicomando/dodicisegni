# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **96**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 24 dicembre 2026: **0.62.0** (tag `v0.62.0`), non ancora pubblicata: in rete c'è la 0.60.0.
Il deploy lo chiede il proprietario (`CLAUDE.local.md`).

In corso la **revisione della 0.59.0**, sotto: chiuse le voci 88-92, si riprende dalla **93**. Che cosa ha
portato ogni versione e dove si rilegge una voce chiusa: `docs/storia.md`.

**Da dove si riprende**: ogni voce comincia leggendo sulle immagini le pagine che indica
(`texts/INDICE.md`); per i prompt prima `docs/decisioni.md`, *I prompt per un'AI*. L'ordine:

1. la **95**, prima del prossimo deploy: è piccola, e decide quali effemeridi si pubblicano;
2. la revisione, voce **93**, un'opera per sessione;
3. l'allineamento di dodicicase, in una sessione sua: che cosa non conosce, in `docs/dodicicase.md`;
4. la **94**, che aspetta una scelta del proprietario, e l'**87**, il secondo tempo di Morin.

## La revisione della 0.59.0: il piano

Fatta il 24 dicembre 2026 sul codice cambiato dal 5 dicembre (`253aa37`, 108 commit): motore, MCP, CLI,
letture, sito e disegni. Nessun difetto grave; prove, tipi e lint verdi. Una riga per sessione; i punti, con
come si riproducono e si correggono, nel file della voce, e **si spuntano lì**.

| Passo | Voce | Che cosa | Versione |
|---|---|---|---|
| 6 | 93 | **controllare** le citazioni sulle fonti, un'opera per sessione, da Placido | seconda, se cambia un testo |

I passi da 1 a 5 (voci 88-92) sono fatti; il 6 vuole più d'una sessione.

**Fuori dalla revisione**: i lettori di schermo; la vedica, congelata. **Alla fine**: in
`docs/archivio/revisione-del-codice.md` che cosa è risultato a posto. Fin qui: nessun `async` nel motore; gli
import di `core`, `ruota/png` e `lettura`; 64 coppie di nascite disegnate senza `NaN`; CLI e MCP uguali su nove
casi; default uguali fra le superfici; `cache-control`, service worker e `robots.txt` sulle rotte nuove.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 93. Le citazioni sulle fonti | `93-citazioni.md` | media | grande | seconda | da fare, un'opera per sessione |
| 95. Le effemeridi senza una revisione fissata | `95-effemeridi-fissate.md` | media | piccola | seconda | da fare |
| 87. Le direzioni di Morin, e il resto del suo giudizio delle rivoluzioni | `87-direzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXII sez. III (il circolo di posizione); prova su Gustavo Adolfo, pp. 660-661 |
| 94. Le direzioni primarie oltre il circolo polare | `94-direzioni-oltre-il-circolo-polare.md` | bassa | piccola | seconda | da scegliere col proprietario |
