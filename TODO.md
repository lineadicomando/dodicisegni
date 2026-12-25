# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **97**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 25 dicembre 2026: **0.76.0** (tag `v0.76.0`). Quale versione è in rete lo dice il piè di pagina di
https://dodicisegni.it; il deploy lo chiede il proprietario (`CLAUDE.local.md`). Che cosa ha portato ogni versione e
dove si rilegge una voce chiusa: `docs/storia.md`.

**Da dove si riprende**, nell'ordine:

1. la **93**, ultimo passo della revisione della 0.59.0 (24 dicembre 2026), un'opera per sessione. Segue
   **Hand, *Planets in Transit***;
2. l'allineamento di dodicicase, in una sessione sua: `docs/dodicicase.md`;
3. l'**87**, il secondo tempo di Morin, o la **96**, se il proprietario la vuole.

Ogni voce comincia leggendo sulle immagini le pagine che indica (`texts/INDICE.md`); per i prompt prima
`docs/decisioni.md`, *I prompt per un'AI*. Chiusa la 93, in `docs/archivio/revisione-del-codice.md` si scrive che cosa la
revisione ha trovato a posto: nessun `async` nel motore; gli import di `core`, `ruota/png` e `lettura`; 64 coppie di nascite
disegnate senza `NaN`; CLI e MCP uguali su nove casi; default uguali fra le superfici; `cache-control`, service worker e
`robots.txt` sulle rotte nuove. Fuori dalla revisione: i lettori di schermo e la vedica.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 93. Le citazioni sulle fonti | `93-citazioni.md` | media | grande | seconda | in corso: segue Hand, *Planets in Transit* |
| 87. Le direzioni di Morin, e il resto del suo giudizio delle rivoluzioni | `87-direzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXII sez. III (il circolo di posizione); prova su Gustavo Adolfo, pp. 660-661 |
| 96. Il confronto di Tolomeo per l'amicizia e l'inimicizia (IV.7) | `96-tolomeo-iv7.md` | bassa | media | seconda | aspetta il sì del proprietario |
