# TODO

L'indice del lavoro aperto: una riga per voce, la voce intera in
`docs/voci/`, e **si legge solo quella su cui si lavora**. I numeri sono
stabili e non si riusano: il prossimo è il **60**. Come si chiude e si apre
una voce: `docs/lavorare.md`.

Prima di cominciare: `npm test`, `npm run typecheck` e `npm run lint` verdi
(il lint si guarda intero). Gli altri documenti si cercano per parola, non
si leggono interi: l'elenco è in `CLAUDE.md`.

## Dove siamo

Al 30 novembre 2026: versione **0.35.1** (tag `v0.35.1`), da pubblicare; su
https://dodicisegni.it c'è la 0.34.0. `git status -sb` deve dire che `main` è allineato a
`origin`, o avanti dei soli commit della sessione; altro è lavoro lasciato a
metà. Push e deploy li chiede il proprietario (`CLAUDE.local.md`).

L'ultima sessione (`docs/sessioni.md`) ha chiuso le righe 1, 2, 3, 6 e 9 della voce
49, le voci 57 (la vedica è congelata), 58 (la Luna vuota di Lilly) e 59
(l'informativa).

**Da dove si riprende**: voce 49, riga 4. In alternativa le voci piccole 54
(gli antiscia: prima la scelta su che cosa vuol dire «cade su») e 56.

**In attesa del proprietario**:
- che spenga *Network Error Logging* nel pannello di Cloudflare: fatto, `curl -sI
  https://dodicisegni.it/` non ha più `nel` (o ha `max_age` 0);
- se la riga sul bordo dei disegni (0.30.3) si veda ancora sul suo schermo,
  l'unico dove si vedeva; se sì, `docs/lavorare.md`, *La pagina nel browser*;
- se correggere dodicicase (`~/Progetti/it-dodicicase`), dove
  `src/routes/(sito)/servizi` promette ancora il tema Jyotisha, e lo nominano
  `src/routes/(sito)/metodo` e la skill `motore-dodicisegni`.

## Le voci

*Cifra*: quale cifra della versione muove la voce (`CLAUDE.md`, *La
versione*).

| Voce | File in `docs/voci/` | Priorità | Taglia | Cifra | Stato |
|---|---|---|---|---|---|
| 49. La revisione di ciò che il 13 novembre non è stato guardato | `49-revisione-resto.md` | media | grande | — | in corso: chiuse le righe 1-3, 6 e 9, restano 4, 5, 7 e 8 |
| 54. Gli antiscia sulla ruota | `54-antiscia-ruota.md` | bassa | piccola | terza | da cominciare |
| 55. Lo speculum | `55-speculum.md` | bassa | media | terza | da confermare |
| 56. Le tabelle larghe sul telefono | `56-tabelle-strette.md` | bassa | piccola | — | da cominciare |
