# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è l'**80**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 9 dicembre 2026: **0.49.0** (tag `v0.49.0`), solo locale; su `origin` e **in rete** c'è la
**0.48.0**, anche nel servizio `motore`. Il deploy lo chiede il proprietario (`CLAUDE.local.md`). `git status -sb` deve dire `main`
allineato a `origin`; altro è lavoro lasciato a metà.

**In corso la 78** (gli indirizzi e le immagini nei prompt): fatti i passi 1-3, il prompt del sito
porta pagina, dati e disegni, provato in rete il 9 dicembre; e il 4, i due prompt MCP allegano i
disegni (0.49.0). Si riprende dal passo 5, il tool della figura natale di Lilly; la 79 (la ruota
dell'oraria) ne è uscita.

Le ultime chiuse: 70 (il tema di Davison, 0.47.1), 74 (i quattro angoli di Valente, 0.47.0), 69
(sinastria e sezione Relazioni, 0.46.2), 68 (direzioni primarie e Placido, 0.44.3-0.46.0). L'ultima
sessione (6-7 dicembre) ha solo procurato fonti: niente codice.

**Da dove si riprende**: nessuna voce aspetta più un libro; tutte cominciano leggendo, sulle immagini,
le pagine che la voce indica (`texts/INDICE.md`). L'ordine: la 75 (Lilly sul giudizio dell'anno), poi
la 76 (cap. 10 di Davison) e la 77 (Hand o Lilly). La 72 (Pingree) e la 73 (Bradley) sono piccole e
si possono fare in mezzo. Poi l'allineamento di dodicicase.

**dodicicase** si allinea in una sessione sua (l'oraria nel suo pannello è la voce 23 del suo
`TODO.md`); il servizio `motore` si ricostruisce a ogni deploy. Non conosce niente dalla 0.41.0:
nell'oraria `rays`, `ascensions`, `ascension`, `beyondSign`, la `quality` della collezione, il cartiglio
della figura, le ascensioni a sud e oltre i 78°30'; le rotte `/api/returns`, `/api/profections` (con
`directions=true` e, dalla 0.47.0, Discendente e Fondo Cielo fra i punti di Valente), `/api/directions`,
`/api/placidus`, `/api/composite`, `/api/synastry`, `/api/davison`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 78. Gli indirizzi e le immagini nei prompt | `78-collegamenti-nei-prompt.md` | media | media | seconda | in corso: fatti 1-3 (0.48.0) e 4 (0.49.0); il prossimo è il 5, il tool della figura natale |
| 79. La ruota dell'oraria come immagine | `79-ruota-dell-oraria.md` | bassa | piccola | terza | da fare: `/api/horary/wheel`, poi nel prompt dell'oraria |
| 75. Il prompt per un'AI nelle rivoluzioni | `75-lettura-delle-rivoluzioni.md` | media | media | terza | da fare; prima le pagine di Lilly sul giudizio dell'anno |
| 76. Il prompt per un'AI nelle relazioni | `76-lettura-delle-relazioni.md` | media | media | terza | dopo la 75 |
| 77. Il prompt per un'AI nei transiti | `77-lettura-dei-transiti.md` | bassa | media | terza | dopo la 75; prima si legge l'autore, Hand o Lilly |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | da leggere Pingree, IV.11 e IV.28-29; Eros e Ananke espunti (p. 192) |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | da leggere Bradley, cap. 2 |
