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
- si leggono i rimandi dell'apparato («cf. V 4»): in Valente portavano alla sua dottrina, che mancava;
- si diffida di una prova con tolleranze larghe: copriva un'ora letta male.

## Una scelta aperta, del proprietario

**V.4 di Valente** (Pingree pp. 203-205; `trascrizioni.md`): il motore calcola il mese e il giorno che IV.28-29 cita da
Ermeia, e non quelli che Valente dà in proprio. Consiglio: aggiungerli accanto, non al posto. Il giorno è lo stesso numero
contato dall'Ascendente (§ 12, con un esempio svolto, §§ 18-21, già nelle prove); i mesi sono quelli in cui il Sole
passa nei segni d'arrivo degli anni, nei quadrati e negli opposti (§ 8); il mese e il giorno del «re», §§ 1-3. Con loro
i transiti nei segni vuoti (IV.11 § 31). Cifra: terza, se arrivano come campi nuovi; seconda per le note che cambiano.

## Le opere, nell'ordine

Fatte (il racconto in `docs/archivio/sessioni-25-dicembre-2026.md` e `docs/sessioni.md`):

- [x] **Placido** 1657 (0.64.0).
- [x] **Lilly** 1647: profezioni e rivoluzioni, pp. 715-741 (0.65.0, 0.66.0); effetti delle direzioni, pp. 652-708
      (0.67.0); calcolo delle direzioni, pp. 509-517 e 765-780 (0.69.0); i promittori, coi Nodi (0.70.0) e la ⊗ (0.72.0).
- [x] **Morin** 1661, libro XXIII (0.71.0; via il sestile fra gli angoli, 0.73.0). Non rilette sull'immagine pp. 647, 652-659 e la metà bassa di 670.
- [x] **Valente** (0.74.0): i sette luoghi citati riletti, le pagine tutte giuste; mancavano una condizione (IV.11 § 31) e un
      capitolo intero, V.4, a cui rimanda l'apparato di Pingree.

Da fare:

- [ ] **Davison** (**si riprende da qui**) 1977 e 1983, **Hand** *Composite* 1975, **Tolomeo** IV.5: `sinastria.ts`, `composito.ts`,
      `davison.ts`, `relazioni.ts` di `lettura`.
- [ ] **Hand** *Transit* 1976: `transiti.ts` di `lettura`.
- [ ] **Bradley** 1948: la siderale in `rivoluzioni.ts`.
- [ ] Le copie che stanno altrove: `/metodo`, `tools.ts`, i commenti di `types.ts` e delle rotte.
- [ ] Un campione delle citazioni più vecchie (oraria, dignità): se ne cade una, si allarga.

**Cifra**: la seconda se cambia un `source`, una nota o il testo di un prompt, che sono risposte; nessuna
se cambiano solo i commenti. **Verifica**: per ogni opera, qui, quante citazioni lette e quante corrette;
le trascrizioni nuove in `texts/`.
