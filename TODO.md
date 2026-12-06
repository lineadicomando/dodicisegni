# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è il **74**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 6 dicembre 2026: versione **0.46.2** (tag `v0.46.2`), **non ancora pubblicata**: in rete
c'è la 0.44.0. `git status -sb` deve dire che `main` è allineato a `origin`, o avanti dei soli
commit della sessione; altro è lavoro lasciato a metà. Push e deploy li chiede il proprietario
(`CLAUDE.local.md`).

Le ultime chiuse: 69 (sinastria e sezione Relazioni, 0.46.2), 68 (direzioni, profezioni dirette,
Placido: 0.44.3-0.46.0), 67 (profezioni, 0.44.2), 66 (rivoluzioni, 0.44.1). Aperta per dodicicase la
70, di cui resta il tema di Davison (il composito di Hand è fatto, 0.46.1).

**Da dove si riprende**: la 70 aspetta il libro intero di Davison (la copia da Scribd si ferma prima
del «Relationship Horoscope»; in prestito su archive.org, `synastry00rona`). In attesa di fonti, a bassa
priorità: la 72 (Pingree, e i quattro angoli di Valente, che cambiano una risposta) e la 73 (Bradley,
in prestito). Poi l'allineamento di dodicicase.

**dodicicase** si allinea al motore in una sessione sua: l'oraria entra nel suo pannello con
la voce 23 del suo `TODO.md`. Il servizio `motore` gira la 0.44.0 (ogni deploy lo
ricostruisce); dodicicase non conosce ancora, nell'oraria, `rays`, `ascensions`, `ascension`,
`beyondSign`, la `quality` della collezione, il cartiglio della figura della 0.41.0 e le
ascensioni a sud della 0.43.0 (con la 0.44.0 `ascensions` manca anche oltre i 78°30'), e
le rivoluzioni della 0.44.1 (`/api/returns`), le profezioni della 0.44.2 (`/api/profections`, con
`directions=true` dalla 0.44.3) e le direzioni primarie della 0.45.0 (`/api/directions`), Placido della 0.46.0 (`/api/placidus`), il composito della 0.46.1 (`/api/composite`) e la sinastria
della 0.46.2 (`/api/synastry`).

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 70. I temi compositi | `70-compositi.md` | bassa | piccola | terza | composito di Hand fatto (0.46.1); resta Davison, aspetta il libro intero |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | aspetta le pagine di Pingree |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | aspetta un autore |
