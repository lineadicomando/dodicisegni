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
- diffidare di una prova con tolleranze larghe: copriva un'ora letta male.

## Le opere, nell'ordine

- [x] **Placido** 1657 (0.64.0): una dozzina di citazioni lette, nessuna pagina da correggere; tre dottrine
      corrette (`docs/decisioni.md`, *Le tecniche del tema natale*).
- [x] **Lilly**, profezioni, rivoluzioni e ritorni, pp. 715-741 (0.65.0): lette tutte; nessuna pagina
      sbagliata, quattro passi del prompt corretti. Letti anche i giudizi del Mercante (pp. 783, 784, 815,
      822, 824), dove Lilly usa le regole. **Resta aperta una scelta del proprietario**, chiesta il 25
      dicembre 2026 e non ancora risposta:
      `houseOverlay` («Il radix nella rivoluzione») mette i luoghi **natali** nelle case della rivoluzione,
      ma p. 737 dice le case in cui i significatori del radix stanno «at the time of the Revolution», e
      p. 783 lo conferma: «♄ Lord of the ascendant in the radix, now in the sixt» è il ♄ della rivoluzione
      del 1644 (18°12' ♈, sulla cuspide della sesta: quinta senza i cinque gradi); quello natale cade in settima. Proposta: per ogni casa
      del radix il suo signore e la casa in cui sta nella rivoluzione, con Giove e la ⊗ di Lilly, al posto
      dei luoghi natali. Tocca `rivoluzioni.ts`, `types.ts`, `format.ts`, `ReturnLillyTable.svelte`, la
      pagina `/rivoluzioni`, `tools.ts`, il punto 3 del prompt, il fascicolo canonico (seconda cifra).
- [ ] **Lilly** 1647, effetti delle direzioni (pp. 652-708): `lettura/rivoluzioni.ts`, punti 8 e 9 e
      SIGNIFICAZIONI DELLE DIREZIONI. **Si riprende da qui.** Tutto in
      `texts/occidentale/lilly-christian-astrology-1647/`: le trascrizioni ci sono già
      (`grep -n '^## '`: capp. sulle direzioni pp. 652-708, profezioni 715-725, giudizio dell'anno 726-741,
      rivoluzioni 734-741), le immagini in `pagine/`.
- [ ] **Lilly**, direzioni: `direzioni.ts`, `promittori.ts`.
- [ ] **Morin** 1661, libro XXIII: `rivoluzioni.ts`, `lettura/rivoluzioni-morin.ts`. Serve anche alla 87.
- [ ] **Valente**, Kroll e Pingree (IV.11, IV.25-29, III.14, II.22): `profezioni.ts`. Il greco sull'immagine.
- [ ] **Davison** 1977 e 1983, **Hand** *Composite* 1975, **Tolomeo** IV.5: `sinastria.ts`, `composito.ts`,
      `davison.ts`, `lettura/relazioni.ts`.
- [ ] **Hand** *Transit* 1976: `lettura/transiti.ts`.
- [ ] **Bradley** 1948: la siderale in `rivoluzioni.ts`.
- [ ] Le copie che stanno altrove: `/metodo`, `tools.ts`, i commenti di `types.ts` e delle rotte.
- [ ] Un campione delle citazioni più vecchie (oraria, dignità): se ne cade una, si allarga.

**Cifra**: la seconda se cambia un `source`, una nota o il testo di un prompt, che sono risposte; nessuna
se cambiano solo i commenti. **Verifica**: per ogni opera, qui, quante citazioni lette e quante corrette;
le trascrizioni nuove in `texts/`.
