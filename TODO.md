# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in `docs/voci/`, e **si
legge solo quella su cui si lavora**. I numeri sono stabili e non si riusano: il prossimo
è l'**85**. Come si chiude e si apre una voce: `docs/lavorare.md`. Prima di cominciare:
`npm test`, `npm run typecheck` e `npm run lint` verdi.

## Dove siamo

Al 10 dicembre 2026: **0.53.0** (tag `v0.53.0`), su `origin` e **in rete**, anche nel servizio
`motore`. Il deploy lo chiede il proprietario (`CLAUDE.local.md`). `git status -sb` deve dire `main`
allineato a `origin`; altro è lavoro lasciato a metà.

Nessuna voce in corso. Le ultime chiuse: 82 (i giorni delle profezioni dirette nel prompt delle
rivoluzioni, 0.53.0), 75 (il prompt delle rivoluzioni, 0.52.0), 78 (gli indirizzi nei prompt,
0.48.0-0.50.0), 79 (la ruota dell'oraria, 0.51.0).

**Da dove si riprende**: ogni voce comincia leggendo sulle immagini le pagine che indica
(`texts/INDICE.md`); per i prompt prima `docs/decisioni.md`, *I prompt per un'AI*. L'ordine:

1. l'**83**, che continua la 82: le significazioni delle direzioni di Lilly (pp. 652-708) e le
   direzioni dell'anno nel prompt delle rivoluzioni;
2. la **76** e la **77**, sul modello della 75 (`RIVOLUZIONI` in `lettura`, le prove comuni a tutti
   i documenti); per la 77 Lilly p. 741 è già trascritta;
3. l'**84** con l'**80** (Morin, libro XXIII: la solare scelta accanto a Lilly, e la lunare), poi
   l'81; la 72 e la 73 sono piccole e stanno in mezzo;
4. l'allineamento di dodicicase.

**dodicicase** si allinea in una sessione sua: che cosa non conosce, dalla 0.41.0, in
`docs/dodicicase.md`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 83. Le significazioni delle direzioni, e le direzioni dell'anno nel prompt | `83-significazioni-delle-direzioni.md` | media | grande | seconda | da leggere Lilly, pp. 652-708 |
| 76. Il prompt per un'AI nelle relazioni | `76-lettura-delle-relazioni.md` | media | media | terza | da fare, sul modello della 75 |
| 77. Il prompt per un'AI nei transiti | `77-lettura-dei-transiti.md` | bassa | media | terza | prima si legge l'autore, Hand o Lilly (p. 741 trascritta) |
| 84. Il giudizio delle rivoluzioni di Morin, accanto a Lilly | `84-rivoluzioni-di-morin.md` | bassa | grande | terza | da leggere Morin, libro XXIII; con la 80 |
| 80. Il giudizio della rivoluzione lunare di Morin | `80-giudizio-della-lunare-di-morin.md` | bassa | media | seconda | da leggere Morin, libro XXIII dopo il cap. IX |
| 81. I due signori dell'anno di p. 727 | `81-due-signori-dell-anno.md` | bassa | piccola | seconda | la regola di p. 727 accanto a quella di p. 720 |
| 72. Le profezioni mensili e diurne di Valente | `72-mensili-di-valente.md` | bassa | piccola | terza | da leggere Pingree, IV.11 e IV.28-29; Eros e Ananke espunti (p. 192) |
| 73. La rivoluzione siderale | `73-rivoluzione-siderale.md` | bassa | piccola | terza | da leggere Bradley, cap. 2 |
