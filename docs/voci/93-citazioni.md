# 93. Controllare le citazioni sulle fonti

**Priorità media, taglia grande (più sessioni, un'opera alla volta). Aperta il 24 dicembre 2026.** La
revisione della 0.59.0 non ha verificato pagine, citazioni né dottrina.

**Ambito**: le citazioni con pagina scritte dal 5 dicembre (voci 66-86), circa 600 righe nei file cambiati da
`253aa37`. Si ritrovano con
`grep -nE '\bpp?\. ?[0-9]'` sui file di `git diff --name-only 253aa37..HEAD -- 'packages/*/src' apps/web/src`.
Le più vecchie, un campione alla fine.

**Come**: le regole in `docs/fonti.md`. Si legge l'**immagine**, non l'OCR; per ogni citazione: la pagina
è quella, le parole fra virgolette sono quelle, il testo sostiene ciò che il codice fa o il prompt
afferma. Prima si guarda `trascrizioni.md` dell'opera: un passo già trascritto dall'immagine si confronta
con quello. Un errore di pagina si corregge subito; uno di dottrina si porta al proprietario. La stessa
frase sta spesso in più posti (`core`, `lettura`, `tools.ts`, `/metodo`): si corregge dappertutto.

**Che cosa hanno insegnato le prime tre**: le pagine sono quasi sempre giuste; sbagliano la dottrina (Placido) e il
riassunto del prompt, che perde le condizioni (Lilly, Morin, e poi Tolomeo, Davison e Hand). Quindi:

- il riassunto del prompt si confronta con la pagina condizione per condizione («se», «a meno che», a quale aspetto);
- si rilegge sull'immagine anche il passo già trascritto: in Placido due letture erano sbagliate;
- si cercano nell'OCR gli altri luoghi dove l'autore **usa** la regola, e si rifanno i suoi esempi col motore
  compilato (`packages/core/dist`), in uno script sotto `/tmp`;
- si leggono i rimandi dell'apparato («cf. V 4»): in Valente portavano alla sua dottrina, che mancava;
- si diffida di una prova con tolleranze larghe: copriva un'ora letta male.

## Le opere, nell'ordine

Fatte (il racconto in `docs/archivio/sessioni-25-dicembre-2026.md` e `docs/sessioni.md`):

- [x] **Placido** 1657 (0.64.0).
- [x] **Lilly** 1647: profezioni e rivoluzioni, pp. 715-741 (0.65.0, 0.66.0); effetti delle direzioni, pp. 652-708
      (0.67.0); calcolo delle direzioni, pp. 509-517 e 765-780 (0.69.0); i promittori, coi Nodi (0.70.0) e la ⊗ (0.72.0).
- [x] **Morin** 1661, libro XXIII (0.71.0; via il sestile fra gli angoli, 0.73.0). Non rilette sull'immagine pp. 647, 652-659 e la metà bassa di 670.
- [x] **Valente** (0.74.0): i sette luoghi citati riletti, le pagine tutte giuste; mancavano una condizione (IV.11 § 31) e un
      capitolo intero, V.4, a cui rimanda l'apparato di Pingree: ora è calcolato (0.75.0).

- [x] **Davison** 1983, **Hand** *Composite* 1975, **Tolomeo** IV.5 (0.76.0): `sinastria.ts`, `composito.ts`, `davison.ts`,
      `relazioni.ts`. Corrette tre collocazioni (le orbite sono nel cap. 7, p. 97; Placido a pp. 160 e 261), due citazioni
      alterate nei commenti e nove passi del prompt; `composito.ts` era giusto. Il confronto di Tolomeo IV.7 è venuto con la voce 96.

- [x] **Hand** *Transit* 1976 e **Lilly** p. 741 (0.78.0): `transiti.ts` di `lettura`, 26 pagine rilette; le pagine giuste salvo
      una (la precessione, p. 30), una decina di passi corretti, due rovesciati (i facili; Lilly sulle altre case).
- [x] **Bradley** 1948 (0.78.0): pp. 18-21 e 24-27, tutte giuste; sbagliata una frase nostra, il ritardo della lunare.

Da fare:

- [x] Le copie altrove (0.79.0): `/metodo`, `tools.ts`, `types.ts`, `cli.ts` e le rotte ripetono le pagine già rilette opera
      per opera; confrontate col codice, non di nuovo con le immagini.
- [x] Il **campione** delle più vecchie (0.79.0): Lilly pp. 33, 104, 107, 110-115, 122-126, 145 e 446 riletti sull'immagine. Tavole,
      soglie e pagine tutte giuste; ne sono caduti i testi: la collezione rovesciata, le eccezioni di p. 122 perse, due
      letture non dichiarate. Quindi si allarga.
- [x] Il **campione allargato**, Lilly (0.81.0): pp. 90-92, 108, 121, 141, 144, 176-181, 208, 233, 250, 401-402 e 471 rilette,
      più 110, 130, 175, 267, 410 e 742-745. Pagine e parole giuste; il Saturno di p. 178 non provava la nota sul retrogrado
      lento (la prova p. 744); il secondo conto svolto, pp. 744-745, non era mai stato confrontato col motore.
- [x] Il campione allargato, le dignità (0.81.0): Tolomeo pp. 79-91, 96 e 103-107, Bonatti ff. 17v, 19v, 20r e PDF pp. 158, 159,
      167 e 168, Valente (Kroll) pp. 55-56, 80, 126 e 140. Tavole e citazioni giuste; corretta l'estensione di I.18 (pp. 83-87, in
      un commento), e la nota di Bonatti dice ora che p. 167 ammette la ricezione «a quocunque aspectu». I termini di
      Valente in Pingree non sono stati riletti: lo erano già, tutti, il 15 novembre 2026.
- [x] Le due scelte del proprietario (0.80.0): la frustrazione solo per corpo (p. 112; pp. 305 e 373 dicono che l'incontro
      frustrato può essere anche un aspetto); la traslazione resta, e dice se manca la separazione di p. 126.

**Cifra**: la seconda se cambia un `source`, una nota o il testo di un prompt, che sono risposte; nessuna
se cambiano solo i commenti. **Verifica**: per ogni opera, qui, quante citazioni lette e quante corrette;
le trascrizioni nuove in `texts/`.
