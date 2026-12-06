# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **74**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 6 dicembre 2026: versione **0.46.0** (tag `v0.46.0`), **non ancora pubblicata**: in rete
c'è la 0.44.0. `git status -sb` deve dire che `main` è allineato a `origin`, o avanti dei soli
commit della sessione; altro è lavoro lasciato a metà. Push e deploy li chiede il proprietario
(`CLAUDE.local.md`).

Le ultime chiuse: 68 (direzioni di Lilly, profezioni dirette, Placido: 0.44.3-0.46.0), 67
(profezioni, 0.44.2), 66 (rivoluzioni, 0.44.1). Aperte per dodicicase (la sua voce 10) la 69 e la
70.

**Da dove si riprende**: la 69 aspetta Davison in inglese (la copia da Scribd è una traduzione
automatica in bulgaro); la 70 ha Hand, *Planets in Composite*, in `texts/` da leggere. In attesa di
fonti, a bassa priorità: la 72 (Pingree, che su Scribd forse c'è, e i quattro angoli di Valente)
e la 73 (Bradley, in prestito).

**dodicicase** si allinea al motore in una sessione sua: l'oraria entra nel suo pannello con
la voce 23 del suo `TODO.md`. Il servizio `motore` gira la 0.44.0 (ogni deploy lo
ricostruisce); dodicicase non conosce ancora, nell'oraria, `rays`, `ascensions`, `ascension`,
`beyondSign`, la `quality` della collezione, il cartiglio della figura della 0.41.0 e le
ascensioni a sud della 0.43.0 (con la 0.44.0 `ascensions` manca anche oltre i 78°30'), e
le rivoluzioni della 0.44.1 (`/api/returns`), le profezioni della 0.44.2 (`/api/profections`, con
`directions=true` dalla 0.44.3) e le direzioni primarie della 0.45.0 (`/api/directions`) e Placido della 0.46.0 (`/api/placidus`).

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 69. La sinastria | `69-sinastria.md` | media | grande | terza | da fare |
| 70. I temi compositi | `70-compositi.md` | bassa | media | terza | da fare, dopo la 69 |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | aspetta le pagine di Pingree |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | aspetta un autore |
