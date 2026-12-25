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

**Che cosa ha insegnato Placido**: le pagine erano giuste, gli sbagli stavano nella dottrina e in una
trascrizione. Conviene quindi:

- rileggere sull'immagine anche il passo già in `trascrizioni.md`: due letture erano sbagliate;
- cercare nell'OCR gli altri luoghi dell'opera dove l'autore **usa** la regola, e non fermarsi a dove la enuncia;
- rifare i conti degli esempi col motore compilato (`packages/core/dist`), in uno script sotto `/tmp`;
- diffidare di una prova con tolleranze larghe: copriva un'ora letta male;
- confrontare il riassunto del prompt con la pagina, condizione per condizione («se», «a meno che», a quale
  aspetto): è lì che le direzioni di Lilly avevano perso qualcosa.

## Le opere, nell'ordine

- [x] **Placido** 1657 (0.64.0): una dozzina di citazioni lette, nessuna pagina da correggere; tre dottrine
      corrette (`docs/decisioni.md`, *Le tecniche del tema natale*).
- [x] **Lilly**, profezioni, rivoluzioni e ritorni, pp. 715-741 (0.65.0): lette tutte; nessuna pagina
      sbagliata, quattro passi del prompt corretti. Letti anche i giudizi del Mercante (pp. 783, 784, 815,
      822, 824), dove Lilly usa le regole. Nella 0.66.0 la
      tavola di p. 737: i signori delle case del radix dove stanno nella rivoluzione, non i luoghi natali.
- [x] **Lilly** 1647, effetti delle direzioni (pp. 652-708), punti 8 e 9 e SIGNIFICAZIONI DELLE DIREZIONI di
      `lettura/rivoluzioni.ts` (0.67.0): lette tutte le pagine; una pagina da correggere (Saturno, pp. 653-654) e
      una ventina di riassunti, quasi tutti condizioni di Lilly perse. Le trascrizioni erano giuste: lo
      sbaglio stava fra la trascrizione e il prompt.
- [x] **Lilly**, direzioni: `direzioni.ts`, `promittori.ts` (0.69.0): nessuna pagina da correggere, una ragione
      sì (i Nodi). Le tavole del Mercante a pp. 517 e 765-770 tornano entro 2'. Resta la scelta qui sotto.
- [x] I promittori che Lilly ha e il motore no, scelti dal proprietario (0.70.0): entrano i corpi dei Nodi, nelle
      sole direzioni primarie; fuori gli aspetti di Keplero, la latitudine e le stelle fisse.
- [ ] **Da confermare, il proprietario**: la ⊗ come promittore. Alla scelta era stata data per senza effetti nel testo,
      ed è falso: pp. 665 (Ascendente), 687 (Sole), 700 (Luna), oltre allo speculum di p. 509.
- [x] **Morin** 1661, libro XXIII (0.71.0): `rivoluzioni.ts`, `lettura/rivoluzioni-morin.ts`. Lette sull'immagine pp.
      558-559, 600, 602, 607-609, 616, 633, 634, 636, 644-646, 651 e 663-671 (di 670 la metà superiore); pp. 647 e
      652-659 solo nella trascrizione. Due rimandi da correggere (leggi 5-6 e non 5-7; il mese a p. 633 e non 636) e
      una dozzina di riassunti con condizioni perse.
- [ ] **Da scegliere, il proprietario**: il sestile fra gli angoli in `MORIN_SIGN_RELATIONS`. Le leggi 5-6 nominano
      opposizione, trigono e quadrato, non il sestile. Oggi il motore lo dà e il prompt avverte.
- [ ] **Valente** (**si riprende da qui**), Kroll e Pingree (IV.11, IV.25-29, III.14, II.22): `profezioni.ts`. Il greco sull'immagine.
- [ ] **Davison** 1977 e 1983, **Hand** *Composite* 1975, **Tolomeo** IV.5: `sinastria.ts`, `composito.ts`,
      `davison.ts`, `lettura/relazioni.ts`.
- [ ] **Hand** *Transit* 1976: `lettura/transiti.ts`.
- [ ] **Bradley** 1948: la siderale in `rivoluzioni.ts`.
- [ ] Le copie che stanno altrove: `/metodo`, `tools.ts`, i commenti di `types.ts` e delle rotte.
- [ ] Un campione delle citazioni più vecchie (oraria, dignità): se ne cade una, si allarga.

**Cifra**: la seconda se cambia un `source`, una nota o il testo di un prompt, che sono risposte; nessuna
se cambiano solo i commenti. **Verifica**: per ogni opera, qui, quante citazioni lette e quante corrette;
le trascrizioni nuove in `texts/`.
