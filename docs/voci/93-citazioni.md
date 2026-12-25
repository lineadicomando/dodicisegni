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

## I due dubbi di Placido, per primi

*Tabulae primi mobilis*, canoni XXXIX-XL (pp. 53-54) e l'esempio di pp. 66-67; `familiarita` in `placido.ts`.

- [x] La Luna mobile non si confronta mai con la Luna natale, né il Sole col Sole: il codice salta il
      corpo uguale al significatore anche contro il natale, e la nota non lo dice. Placido lo esclude?
      **No**: lo fa per la Luna (p. 53, canone XXXIX; p. 83) e per il Sole (pp. 99, 101). Aggiunto.
- [x] Nelle progressioni la Luna avanza in longitudine (32°30' al mese) e tiene la latitudine della
      lunazione, sicché i suoi paralleli usano una declinazione di un altro luogo. Che cosa fa Placido
      nell'esempio? Se tace, almeno la nota lo dica.
      **Non tace** (pp. 62, 67, 101, 102): i 32°30' danno il luogo della Luna, e la figura è il cielo
      dell'istante in cui vi arriva, con tutti i pianeti e la latitudine di quel giorno. Corretto.

## Le opere, nell'ordine

- [x] **Placido** 1657 (25 dicembre 2026, 0.64.0). Lette le citazioni di `placido.ts` e della misura del tempo
      (pp. 53, 54, 66, 67) e le loro copie; le pagine sono giuste. Corrette tre dottrine: i due dubbi, e il
      parallelo, che vale anche da parti opposte (p. 9, p. 33, p. 66). Nella prova l'ora di Filippo III è 14h 47m,
      non 14h 14m 47s.
- [ ] **Lilly** 1647, rivoluzioni e profezioni: `lettura/rivoluzioni.ts` (la più lunga, 126 righe con
      pagina), `profezioni.ts`, `rivoluzioni.ts`.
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
