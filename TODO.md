# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **78**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 6 dicembre 2026: versione **0.46.2** (tag `v0.46.2`), pubblicata su https://dodicisegni.it
(anche il servizio `motore`). `git status -sb` deve dire che `main` è
allineato a `origin`, o avanti dei soli commit della sessione; altro è lavoro lasciato a metà. Push e
deploy li chiede il proprietario (`CLAUDE.local.md`).

Le ultime chiuse: 69 (sinastria e sezione Relazioni, 0.46.2), 68 (direzioni primarie, profezioni
dirette, Placido: 0.44.3-0.46.0), 67 (profezioni, 0.44.2), 66 (rivoluzioni, 0.44.1).

**Da dove si riprende**: la 74, un difetto delle profezioni di Valente (due angoli invece di quattro),
che non aspetta fonti. Poi il prompt per un'AI fuori dal natale e dall'oraria: la 75 (rivoluzioni,
chiede le pagine di Lilly sul giudizio dell'anno), la 76 (relazioni), la 77 (transiti, con un autore da
leggere: Hand o Lilly). Le altre aspettano libri: la 70 il *Synastry* intero di Davison per il suo tema
(in prestito su archive.org, `synastry00rona`), la 72 Pingree, la 73 Bradley. Poi l'allineamento di
dodicicase.

**dodicicase** si allinea in una sessione sua (l'oraria nel suo pannello è la voce 23 del suo
`TODO.md`). Il servizio `motore` è ricostruito a ogni deploy. Dodicicase non conosce niente dalla
0.41.0: nell'oraria `rays`, `ascensions`, `ascension`, `beyondSign`, la `quality` della collezione, il
cartiglio della figura, le ascensioni a sud e oltre i 78°30'; e le rotte nuove `/api/returns`,
`/api/profections` (con `directions=true`), `/api/directions`, `/api/placidus`, `/api/composite`,
`/api/synastry`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 74. I quattro angoli nelle profezioni di Valente | `74-quattro-angoli-di-valente.md` | media | piccola | seconda | da fare, nessuna fonte da cercare |
| 75. Il prompt per un'AI nelle rivoluzioni | `75-lettura-delle-rivoluzioni.md` | media | media | terza | da fare; prima le pagine di Lilly sul giudizio dell'anno |
| 76. Il prompt per un'AI nelle relazioni | `76-lettura-delle-relazioni.md` | media | media | terza | dopo la 75 |
| 77. Il prompt per un'AI nei transiti | `77-lettura-dei-transiti.md` | bassa | media | terza | dopo la 75; prima si legge l'autore (Hand o Lilly) |
| 70. Il tema di Davison | `70-compositi.md` | bassa | piccola | terza | il composito di Hand è fatto (0.46.1); aspetta il libro intero di Davison |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | aspetta le pagine di Pingree e le formule dei lotti |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | aspetta Bradley (in prestito) |
