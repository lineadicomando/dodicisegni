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
riassunto del prompt, che perde le condizioni (Lilly e Morin). Quindi:

- il riassunto del prompt si confronta con la pagina condizione per condizione («se», «a meno che», a quale aspetto);
- si rilegge sull'immagine anche il passo già trascritto: in Placido due letture erano sbagliate;
- si cercano nell'OCR gli altri luoghi dove l'autore **usa** la regola, e si rifanno i suoi esempi col motore
  compilato (`packages/core/dist`), in uno script sotto `/tmp`;
- si diffida di una prova con tolleranze larghe: copriva un'ora letta male.

## Due scelte aperte, del proprietario

Chieste il 25 dicembre 2026, senza risposta: si ripropongono all'inizio della sessione.

1. **La ⊗ di Lilly come promittore delle primarie** (consiglio: aggiungerla). Sta nello speculum (p. 509) e ha i suoi
   effetti nel testo: pp. 665 (Ascendente), 687 (Sole), 700 (Luna). Si fa come i Nodi (`LILLY_NODES` in `promittori.ts`,
   commit `ca8a7e4`, che mostra tutte le superfici); vanno riscritti `LILLY_PROMITTORS_RULE` e il prompt, che oggi dicono
   che manca. Da stabilire se entra anche nelle profezioni dirette: i Nodi no.
2. **Il sestile fra gli angoli in Morin** (consiglio: toglierlo). `MORIN_SIGN_RELATIONS` (`rivoluzioni.ts`) lo dà, le leggi
   5-6 nominano solo opposizione, trigono e quadrato. Con lui cambiano `MorinSignRelation` (`types.ts`) e l'avvertenza
   del punto 2 in `rivoluzioni-morin.ts` di `lettura`.

## Le opere, nell'ordine

Fatte (il racconto in `docs/archivio/sessioni-25-dicembre-2026.md` e `docs/sessioni.md`):

- [x] **Placido** 1657 (0.64.0).
- [x] **Lilly** 1647: profezioni e rivoluzioni, pp. 715-741 (0.65.0, 0.66.0); effetti delle direzioni, pp. 652-708
      (0.67.0); calcolo delle direzioni, pp. 509-517 e 765-780 (0.69.0); i promittori, coi Nodi (0.70.0).
- [x] **Morin** 1661, libro XXIII (0.71.0). Non rilette sull'immagine pp. 647, 652-659 e la metà bassa di 670.

Da fare:

- [ ] **Valente** (**si riprende da qui**): le citazioni di `profezioni.ts`, ripetute in `/metodo` e nella rotta
      `/api/profections`. Kroll: II.22 p. 87, III.14 p. 155, IV.11 pp. 174-175. Pingree: IV.11 p. 165, IV.25 p. 192, IV.27
      p. 193, IV.28-29 pp. 194-195. Sono in `trascrizioni.md` delle due edizioni (`texts/occidentale/valente-anthologiae-*`),
      ma IV.27 non ha un titolo suo. Il greco si legge sull'immagine; le foto di Pingree vanno ingrandite (`docs/fonti.md`).
- [ ] **Davison** 1977 e 1983, **Hand** *Composite* 1975, **Tolomeo** IV.5: `sinastria.ts`, `composito.ts`,
      `davison.ts`, `relazioni.ts` di `lettura`.
- [ ] **Hand** *Transit* 1976: `transiti.ts` di `lettura`.
- [ ] **Bradley** 1948: la siderale in `rivoluzioni.ts`.
- [ ] Le copie che stanno altrove: `/metodo`, `tools.ts`, i commenti di `types.ts` e delle rotte.
- [ ] Un campione delle citazioni più vecchie (oraria, dignità): se ne cade una, si allarga.

**Cifra**: la seconda se cambia un `source`, una nota o il testo di un prompt, che sono risposte; nessuna
se cambiano solo i commenti. **Verifica**: per ogni opera, qui, quante citazioni lette e quante corrette;
le trascrizioni nuove in `texts/`.
