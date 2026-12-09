# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è l'**85**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 9 dicembre 2026: **0.52.0** (tag `v0.52.0`), su `origin` e **in rete**, anche nel servizio
`motore`. Il deploy lo chiede il proprietario (`CLAUDE.local.md`). `git status -sb` deve dire `main`
allineato a `origin`; altro è lavoro lasciato a metà. Subito dopo il deploy Cloudflare serviva ancora
il `robots.txt` vecchio, senza `/api/returns`: la cache dura un giorno, come per la 0.50.0.

Nessuna voce in corso. Il 9 dicembre si sono chiuse la 75 (il prompt per un'AI delle Rivoluzioni, che
giudica la solare con Lilly, pp. 719-741, e descrive la lunare) e la 82 (**0.53.0**, non in rete: il
prompt dice come Lilly giudica i giorni delle profezioni dirette, pp. 719-724). Sono aperte l'80 (il
giudizio della lunare di Morin), l'81 (i due signori dell'anno di p. 727), l'83 (le significazioni
delle direzioni, pp. 652-708, e le direzioni dell'anno nel prompt) e l'84 (la scuola di Morin per le
rivoluzioni, scelta accanto a Lilly, insieme alla 80).

Le ultime chiuse: 82 (i giorni delle profezioni dirette, 0.53.0), 75 (il prompt delle rivoluzioni,
0.52.0), 78 (gli indirizzi nei prompt, 0.48.0-0.50.0), 79 (la ruota dell'oraria, 0.51.0).

**Da dove si riprende**: nessuna voce aspetta più un libro; tutte cominciano leggendo, sulle immagini, le pagine
che la voce indica (`texts/INDICE.md`). L'ordine: l'83, che continua la 82 sul prompt delle rivoluzioni; poi la 76 e la 77, sul modello della 75 (`RIVOLUZIONI` in
`lettura`, le prove comuni su tutti i documenti); prima si legge `docs/decisioni.md`, *I prompt per
un'AI* (registro, avviso, blocco degli indirizzi). La 72 e la 73 sono piccole e stanno in mezzo. Per
la 77 Lilly ha già una pagina sui transiti, p. 741, trascritta. Poi l'allineamento di dodicicase.

**dodicicase** si allinea in una sessione sua (l'oraria nel suo pannello è la voce 23 del suo
`TODO.md`); il servizio `motore` si ricostruisce a ogni deploy. Non conosce niente dalla 0.41.0
(le versioni in `docs/archivio/versioni-0.42-0.44.md`, `versioni-0.45-0.47.md` e `docs/storia.md`): nell'oraria `rays`,
`ascensions`, `ascension`, `beyondSign`, la `quality` della collezione, il cartiglio della figura,
le ascensioni a sud e oltre i 78°30'; le rotte `/api/returns`, `/api/profections` (con
`directions=true` e i quattro angoli di Valente), `/api/directions`, `/api/placidus`,
`/api/composite`, `/api/synastry`, `/api/davison`, `/api/horary/wheel`; il prompt MCP
`lettura_rivoluzione`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 83. Le significazioni delle direzioni, e le direzioni dell'anno nel prompt | `83-significazioni-delle-direzioni.md` | media | grande | seconda | da leggere Lilly, pp. 652-708 |
| 84. Il giudizio delle rivoluzioni di Morin, accanto a Lilly | `84-rivoluzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXIII; con la 80 |
| 76. Il prompt per un'AI nelle relazioni | `76-lettura-delle-relazioni.md` | media | media | terza | da fare, sul modello della 75 |
| 77. Il prompt per un'AI nei transiti | `77-lettura-dei-transiti.md` | bassa | media | terza | prima si legge l'autore, Hand o Lilly (p. 741 trascritta) |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | da leggere Pingree, IV.11 e IV.28-29; Eros e Ananke espunti (p. 192) |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | da leggere Bradley, cap. 2 |
| 80. Il giudizio della rivoluzione lunare di Morin | `80-giudizio-della-lunare-di-morin.md` | bassa | media | seconda | da leggere Morin, libro XXIII dopo il cap. IX |
| 81. I due signori dell'anno di p. 727 | `81-due-signori-dell-anno.md` | bassa | piccola | seconda | la regola di p. 727 accanto a quella di p. 720 |
