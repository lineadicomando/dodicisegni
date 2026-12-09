# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è l'**80**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 9 dicembre 2026: **0.51.0** (tag `v0.51.0`), su `origin` e **in rete**, anche nel
servizio `motore`. Il deploy lo chiede il proprietario (`CLAUDE.local.md`). `git status -sb` deve dire
`main` allineato a `origin`; altro è lavoro lasciato a metà.

**In corso la 78** (gli indirizzi e le immagini nei prompt): fatti i passi 1-4 e 6. Il prompt del sito
porta pagina, dati e disegni (0.48.0, provato in rete), i due prompt MCP allegano i PNG (0.49.0), la CLI
porta gli indirizzi con `--origine` (0.49.1). Il 5 cade: la figura natale per gli agenti c'è già,
`draw_chart_wheel` con `form=figura`. Il **passo 7**: Claude.ai non scaricava le immagini, e il
`robots.txt` chiudeva `/api/` anche agli agenti su richiesta; aperto per loro nella 0.50.0. Si riprende
rifacendo la prova su Claude.ai, ChatGPT e Claude Code, e si chiude la voce. Il 9 dicembre, dopo il deploy,
Cloudflare serviva ancora il `robots.txt` vecchio dalla sua cache (`max-age` di un giorno): la prova vale
solo quando `curl -s https://dodicisegni.it/robots.txt` mostra il gruppo `Claude-User`.

Le ultime chiuse: 79 (la ruota dell'oraria, 0.51.0), 70 (Davison, 0.47.1), 74 (i quattro angoli di Valente, 0.47.0), 69 (sinastria,
0.46.2), 68 (direzioni primarie e Placido, 0.44.3-0.46.0).

**Dopo la 78**: nessuna voce aspetta più un libro; tutte cominciano leggendo, sulle immagini, le pagine
che la voce indica (`texts/INDICE.md`). L'ordine: la 75, poi la 76 e la 77; la 72 e la 73 sono piccole
e stanno in mezzo. Poi l'allineamento di dodicicase.

**dodicicase** si allinea in una sessione sua (l'oraria nel suo pannello è la voce 23 del suo
`TODO.md`); il servizio `motore` si ricostruisce a ogni deploy. Non conosce niente dalla 0.41.0
(le versioni in `docs/archivio/versioni-0.42-0.44.md` e `docs/storia.md`): nell'oraria `rays`,
`ascensions`, `ascension`, `beyondSign`, la `quality` della collezione, il cartiglio della figura,
le ascensioni a sud e oltre i 78°30'; le rotte `/api/returns`, `/api/profections` (con
`directions=true` e i quattro angoli di Valente), `/api/directions`, `/api/placidus`,
`/api/composite`, `/api/synastry`, `/api/davison`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 78. Gli indirizzi e le immagini nei prompt | `78-collegamenti-nei-prompt.md` | media | media | seconda | in corso: fatti 1-4 e 6 (0.48.0-0.49.1), il 5 cade; il 7 ha portato `robots.txt` (0.50.0), da riprovare in rete |
| 75. Il prompt per un'AI nelle rivoluzioni | `75-lettura-delle-rivoluzioni.md` | media | media | terza | da fare; prima le pagine di Lilly sul giudizio dell'anno |
| 76. Il prompt per un'AI nelle relazioni | `76-lettura-delle-relazioni.md` | media | media | terza | dopo la 75 |
| 77. Il prompt per un'AI nei transiti | `77-lettura-dei-transiti.md` | bassa | media | terza | dopo la 75; prima si legge l'autore, Hand o Lilly |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | da leggere Pingree, IV.11 e IV.28-29; Eros e Ananke espunti (p. 192) |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | da leggere Bradley, cap. 2 |
