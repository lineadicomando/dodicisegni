# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **74**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 6 dicembre 2026: versione **0.44.1** (tag `v0.44.1`), **non ancora pubblicata**: in rete
c'è la 0.44.0. `git status -sb` deve dire che `main` è allineato a `origin`, o avanti dei soli
commit della sessione; altro è lavoro lasciato a metà. Push e deploy li chiede il proprietario
(`CLAUDE.local.md`).

Le ultime chiuse: 66 (rivoluzioni, 0.44.1), 71 (revisione del codice, 0.44.0). Aperte le voci
**67-70** per dodicicase (la sua voce 10): le tecniche del tema natale, strumenti accanto
all'oraria, che resta in primo piano. Scelte del proprietario prese per tutte; fonti lette
sull'immagine per la 67.

**Da dove si riprende: la 67** (le profezioni, che fanno cominciare l'anno al ritorno del Sole:
`computeReturn` della 66), con la skill `nuova-funzione`. La voce dice regole, pagine e casi di
prova: le fonti non vanno rilette. Poi la 68 (prima la lettura delle direzioni primarie di Lilly
e di Placido), la 69 e la 70 (fonti da cercare). In attesa di fonti, a bassa priorità: la 72 (le
pagine di Pingree da fotografare) e la 73 (un autore per la siderale). Altrimenti:
`docs/esaminato.md`, *L'oraria di Lilly e le altre* e *La revisione del codice*.

**dodicicase** si allinea al motore in una sessione sua: l'oraria entra nel suo pannello con
la voce 23 del suo `TODO.md`. Il servizio `motore` gira la 0.44.0 (ogni deploy lo
ricostruisce); dodicicase non conosce ancora, nell'oraria, `rays`, `ascensions`, `ascension`,
`beyondSign`, la `quality` della collezione, il cartiglio della figura della 0.41.0 e le
ascensioni a sud della 0.43.0 (con la 0.44.0 `ascensions` manca anche oltre i 78°30'), e
le rivoluzioni della 0.44.1 (`/api/returns`).

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 67. Le profezioni | `67-profezioni.md` | media | media | terza | pronta per il codice, dopo la 66 |
| 68. Le direzioni e le progressioni | `68-progressioni.md` | media | grande | terza | da fare; fonti da leggere |
| 69. La sinastria | `69-sinastria.md` | media | grande | terza | da fare |
| 70. I temi compositi | `70-compositi.md` | bassa | media | terza | da fare, dopo la 69 |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | aspetta le pagine di Pingree |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | aspetta un autore |
