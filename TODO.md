# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **96**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 25 dicembre 2026: **0.65.0** (tag `v0.65.0`). Quale versione è in rete lo dice il piè di pagina di
https://dodicisegni.it; il deploy lo chiede il proprietario (`CLAUDE.local.md`).

In corso la **revisione della 0.59.0**, sotto: chiuse le voci 88-92 e 95, aperta la **93**. Che cosa ha
portato ogni versione e dove si rilegge una voce chiusa: `docs/storia.md`.

**Da dove si riprende**: ogni voce comincia leggendo sulle immagini le pagine che indica
(`texts/INDICE.md`); per i prompt prima `docs/decisioni.md`, *I prompt per un'AI*. L'ordine:

1. la revisione, voce **93**, un'opera per sessione: fatti Placido e, di Lilly, profezioni e
   rivoluzioni; si riprende dagli **effetti delle direzioni** (pp. 652-708). Prima, una **scelta del
   proprietario**: le case di p. 737 (nella voce);
2. l'allineamento di dodicicase, in una sessione sua: che cosa non conosce, in `docs/dodicicase.md`;
3. la **94**, che aspetta una scelta del proprietario, e l'**87**, il secondo tempo di Morin.

## La revisione della 0.59.0: il piano

Fatta il 24 dicembre 2026 sul codice cambiato dal 5 dicembre (`253aa37`, 108 commit): motore, MCP, CLI,
letture, sito e disegni. Nessun difetto grave. Dei sei passi resta l'ultimo, la voce 93: i punti si spuntano
nel suo file.

**Fuori dalla revisione**: i lettori di schermo; la vedica, congelata. **Alla fine**: in
`docs/archivio/revisione-del-codice.md` che cosa è risultato a posto. Fin qui: nessun `async` nel motore; gli
import di `core`, `ruota/png` e `lettura`; 64 coppie di nascite disegnate senza `NaN`; CLI e MCP uguali su nove
casi; default uguali fra le superfici; `cache-control`, service worker e `robots.txt` sulle rotte nuove.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 93. Le citazioni sulle fonti | `93-citazioni.md` | media | grande | seconda | in corso: segue Lilly, pp. 652-708; una scelta aperta su p. 737 |
| 87. Le direzioni di Morin, e il resto del suo giudizio delle rivoluzioni | `87-direzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXII sez. III (il circolo di posizione); prova su Gustavo Adolfo, pp. 660-661 |
| 94. Le direzioni primarie oltre il circolo polare | `94-direzioni-oltre-il-circolo-polare.md` | bassa | piccola | seconda | da scegliere col proprietario |
