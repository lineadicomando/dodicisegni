# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è l'**88**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 13 dicembre 2026: **0.58.0** (tag `v0.58.0`), **solo in locale**: non ancora su `origin` né in
rete, dove gira la 0.57.1, anche nel servizio `motore`. Push e deploy li chiede il proprietario
(`CLAUDE.local.md`); dopo il deploy si prova a mano il prompt di `/transiti` e di `/relazioni`.
`git status -sb` deve dire `main` avanti di due commit su `origin`; altro è lavoro lasciato a metà.

Nessuna voce in corso. Le ultime chiuse: 85 (gli indirizzi nei prompt dei transiti e delle
relazioni, 0.58.0), 73 (la rivoluzione siderale di Bradley, 0.57.1), 72 (il mese, il giorno e l'ora di Valente e i suoi lotti,
0.57.0), 81 (i due signori dell'anno di p. 727, 0.56.0), 84 e 80
(il giudizio delle rivoluzioni di Morin, 0.54.3), 77 (il prompt dei transiti, 0.54.2); le altre in
`docs/storia.md`. Fuori dalle voci, la 0.55.0: le rivoluzioni partono da Regiomontano.

**Da dove si riprende**: ogni voce comincia leggendo sulle immagini le pagine che indica
(`texts/INDICE.md`); per i prompt prima `docs/decisioni.md`, *I prompt per un'AI*. L'ordine:

1. l'allineamento di dodicicase;
2. l'**86**, i disegni delle relazioni: prima **uno studio da fare e da valutare**, senza codice, che
   finisce in una proposta al proprietario. Lo studio:
   - **le fonti**: se e come disegnano Davison (*Synastry*, la bi-ruota e il tema di relazione), Hand
     (*Planets in Composite*, la ruota del composito) e Tolomeo (IV.5), lette sulle immagini; un
     disegno che nessun autore fa si dice nostro, come la figura di Lilly;
   - **ciascun candidato** (bi-ruota della sinastria, ruota di Davison, ruota del composito, i
     luminari di Tolomeo, i corpi nelle case dell'altro): la scuola e la pagina che lo reggono, che
     cosa di `ruota` si riusa e che cosa va disegnato da capo, quali superfici attraversa (*Le
     superfici di un disegno*), la cifra;
   - **la valutazione**: che cosa aggiunge alle tabelle e al prompt, dove rischia di fondere le tre
     scuole o di tradire il composito; un ordine proposto, e che cosa lasciare fuori.
   Il proprietario sceglie sulla proposta; solo dopo si apre il lavoro;
3. l'**87**, il secondo tempo di Morin: le sue direzioni, radicali e revolutive, e il resto che il
   documento dichiara mancante.

**dodicicase** si allinea in una sessione sua: che cosa non conosce, dalla 0.41.0, in
`docs/dodicicase.md`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 86. I disegni delle relazioni | `86-disegni-delle-relazioni.md` | bassa | da valutare | terza | studio da fare e da valutare (fonti, candidati, proposta al proprietario), poi il lavoro scelto: carte relazionali in uso comune (bi-ruota della sinastria, composito, Davison) o grafici rielaborati dai tradizionali |
| 87. Le direzioni di Morin, e il resto del suo giudizio delle rivoluzioni | `87-direzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXII sez. III (il circolo di posizione); prova su Gustavo Adolfo, pp. 660-661 |
