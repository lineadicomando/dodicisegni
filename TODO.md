# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è l'**80**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 9 dicembre 2026: **0.51.0** (tag `v0.51.0`), su `origin` e **in rete**, anche nel
servizio `motore`. Il deploy lo chiede il proprietario (`CLAUDE.local.md`). `git status -sb` deve dire
`main` allineato a `origin`; altro è lavoro lasciato a metà.

Nessuna voce in corso. Il 9 dicembre si sono chiuse la 78 e la 79: il prompt per un'AI porta gli
indirizzi della pagina, dei dati e dei disegni (anche la ruota dell'oraria, `/api/horary/wheel`), e in
MCP li allega. Gli agenti non scaricano le immagini e propongono gli indirizzi: va bene così.

Le ultime chiuse: 78 (gli indirizzi nei prompt, 0.48.0-0.50.0), 79 (la ruota dell'oraria, 0.51.0), 70
(Davison, 0.47.1), 74 (i quattro angoli di Valente, 0.47.0).

**Da dove si riprende**: nessuna voce aspetta più un libro; tutte cominciano leggendo, sulle immagini, le pagine
che la voce indica (`texts/INDICE.md`). L'ordine: la 75, poi la 76 e la 77; la 72 e la 73 sono piccole
e stanno in mezzo. Il prompt nuovo delle 75-77 porta anche il blocco degli indirizzi (`docs/decisioni.md`,
*Il prompt per un'AI dice da dove vengono i dati*). Poi l'allineamento di dodicicase.

**dodicicase** si allinea in una sessione sua (l'oraria nel suo pannello è la voce 23 del suo
`TODO.md`); il servizio `motore` si ricostruisce a ogni deploy. Non conosce niente dalla 0.41.0
(le versioni in `docs/archivio/versioni-0.42-0.44.md`, `versioni-0.45-0.47.md` e `docs/storia.md`): nell'oraria `rays`,
`ascensions`, `ascension`, `beyondSign`, la `quality` della collezione, il cartiglio della figura,
le ascensioni a sud e oltre i 78°30'; le rotte `/api/returns`, `/api/profections` (con
`directions=true` e i quattro angoli di Valente), `/api/directions`, `/api/placidus`,
`/api/composite`, `/api/synastry`, `/api/davison`, `/api/horary/wheel`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 75. Il prompt per un'AI nelle rivoluzioni | `75-lettura-delle-rivoluzioni.md` | media | media | terza | da fare; prima le pagine di Lilly sul giudizio dell'anno |
| 76. Il prompt per un'AI nelle relazioni | `76-lettura-delle-relazioni.md` | media | media | terza | dopo la 75 |
| 77. Il prompt per un'AI nei transiti | `77-lettura-dei-transiti.md` | bassa | media | terza | dopo la 75; prima si legge l'autore, Hand o Lilly |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | da leggere Pingree, IV.11 e IV.28-29; Eros e Ananke espunti (p. 192) |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | da leggere Bradley, cap. 2 |
