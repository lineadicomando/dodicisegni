# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è l'**88**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 13 dicembre 2026: **0.57.0** (tag `v0.57.0`), solo locale: né su `origin` né in rete, dove
resta la **0.56.0**, anche nel servizio `motore`. Push e deploy li chiede il proprietario
(`CLAUDE.local.md`); fino ad allora `git status -sb` dice `main` avanti a `origin`, e altro è lavoro
lasciato a metà. Col prossimo deploy arriva anche il paragrafo delle profezioni in `/metodo` con la
regola di p. 727, che è già su `origin`.

Nessuna voce in corso. Le ultime chiuse: 72 (il mese, il giorno e l'ora di Valente e i suoi lotti,
0.57.0), 81 (i due signori dell'anno di p. 727, 0.56.0), 84 e 80
(il giudizio delle rivoluzioni di Morin, 0.54.3), 77 (il prompt dei transiti, 0.54.2); le altre in
`docs/storia.md`. Fuori dalle voci, la 0.55.0: le rivoluzioni partono da Regiomontano.

**Da dove si riprende**: ogni voce comincia leggendo sulle immagini le pagine che indica
(`texts/INDICE.md`); per i prompt prima `docs/decisioni.md`, *I prompt per un'AI*. L'ordine:

1. la **73**, piccola;
2. l'allineamento di dodicicase;
3. l'**85**, gli indirizzi nei prompt che non li hanno;
4. l'**86**, da valutare: i disegni delle relazioni;
5. l'**87**, il secondo tempo di Morin: le sue direzioni, radicali e revolutive, e il resto che il
   documento dichiara mancante.

**dodicicase** si allinea in una sessione sua: che cosa non conosce, dalla 0.41.0, in
`docs/dodicicase.md`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | da leggere Bradley, cap. 2 |
| 85. Gli indirizzi in tutti i prompt | `85-indirizzi-in-tutti-i-prompt.md` | bassa | media | seconda | da fare: transiti e relazioni, poi i disegni delle rivoluzioni; gli agenti li danno a chi legge, e va bene |
| 86. I disegni delle relazioni | `86-disegni-delle-relazioni.md` | bassa | da valutare | terza | da valutare: carte relazionali in uso comune (bi-ruota della sinastria, composito, Davison) o grafici rielaborati dai tradizionali |
| 87. Le direzioni di Morin, e il resto del suo giudizio delle rivoluzioni | `87-direzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXII sez. III (il circolo di posizione); prova su Gustavo Adolfo, pp. 660-661 |
