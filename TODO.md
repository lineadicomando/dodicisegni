# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in
`docs/voci/`, e **si legge solo quella su cui si lavora**. I numeri sono
stabili e non si riusano: il prossimo è il **56**. Come si chiude e si apre
una voce: `docs/lavorare.md`.

Prima di cominciare: `npm test`, `npm run typecheck` e `npm run lint` verdi
(il lint si guarda intero). Gli altri documenti si cercano per parola, non
si leggono interi: l'elenco è in `CLAUDE.md`.

## Dove siamo

Al 30 novembre 2026: versione **0.30.0** (tag `v0.30.0`), pushata su
`origin` e **pubblicata** su https://dodicisegni.it; dopo il tag ci sono
solo commit di documenti e di `compose.yaml`. `git status -sb` deve dire che
`main` è allineato a `origin`, o avanti dei soli commit della sessione; altro
è lavoro lasciato a metà. Push e deploy li chiede il proprietario, e si fanno
come in `CLAUDE.local.md`.

L'ultima sessione (`docs/sessioni.md`, in fondo) non ha toccato il codice: ha
cercato in Lilly rappresentazioni da affiancare alla ruota e aperto le voci
52-55.

**Da dove si riprende**: voce 52, la figura di Lilly: prima le tre scelte da
proporre al proprietario, poi il disegno in `packages/ruota`. In alternativa,
voce 49, riga 1f (il Jyotisha, ultima scuola della prima riga).

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La
versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 49. La revisione di ciò che il 13 novembre non è stato guardato | `49-revisione-resto.md` | media | grande | — | in corso: della riga 1 resta il Jyotisha, poi le righe 2-9 |
| 52. La figura di Lilly nell'oraria | `52-figura-lilly.md` | alta | media | terza | da cominciare |
| 53. La linea del corso nell'oraria | `53-linea-del-corso.md` | media | media | terza | dopo la 52 |
| 54. Gli antiscia sulla ruota | `54-antiscia-ruota.md` | bassa | piccola | terza | dopo la 52 |
| 55. Lo speculum | `55-speculum.md` | bassa | media | terza | da confermare |
