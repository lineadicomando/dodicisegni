# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in
`docs/voci/`, e **si legge solo quella su cui si lavora**. I numeri sono
stabili e non si riusano: il prossimo è il **52**. Come si chiude e si apre
una voce: `docs/lavorare.md`.

Prima di cominciare: `npm test`, `npm run typecheck` e `npm run lint` verdi
(il lint si guarda intero). Gli altri documenti si cercano per parola,
non si leggono interi: l'elenco è in `CLAUDE.md`.

## Dove siamo

Al 27 novembre 2026: versione **0.29.1** (tag `v0.29.1`, commit `6262fd8`),
pushata su `origin` e **pubblicata** su https://dodicisegni.it; la CI è
verde. `git status -sb` deve dire che `main` è allineato a `origin`, o avanti
dei soli commit della sessione; altro è lavoro lasciato a metà. Push e
deploy li chiede il proprietario, e si fanno come in `CLAUDE.local.md`.

Fuori dalle voci, il 27 novembre: l'ingresso del sito è diventato l'oraria
(`/`), il tema natale è su `/natale`, e l'anteprima sociale (Open Graph) è
su ogni pagina, errore compreso (0.29.0 e 0.29.1, `docs/sessioni.md`).

**Da dove si riprende**: voce 49, riga 1f, il Jyotisha, l'ultima scuola
della prima riga: i sei file sono nello *Stato* della voce.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La
versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 49. La revisione di ciò che il 13 novembre non è stato guardato | `49-revisione-resto.md` | media | grande | — | in corso: della riga 1 resta il Jyotisha, poi le righe 2-9 |
| 33. Un servizio `motore` senza porte in `compose.yaml`, per la rete interna | `33-istanza-interna.md` | alta | piccola | — | riaperta il 29 novembre: servizio in `compose.yaml` fatto e provato in locale, manca il server |
