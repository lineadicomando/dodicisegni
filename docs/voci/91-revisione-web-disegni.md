# 91. La revisione della 0.59.0: il sito e i disegni

**Priorità alta per i punti 1 e 2, media o bassa il resto; taglia media. Aperta il 24 dicembre 2026.**
Riprodotti da un agente; (✓) dove il controllo è stato ripetuto. Le profezioni dell'anno sbagliato
sono già corrette, pagina compresa (0.60.0).

- [ ] **1. L'informativa** (✓): in `/privacy` il prompt delle relazioni ha «gli indirizzi dei soli dati»;
      dalla 0.59.0 porta anche tre PNG, con le due nascite. Correggere la frase, `INDIRIZZI_RELAZIONE` e il
      commento di `relazione` in `StrumentiLettura.svelte`, e la data `AGGIORNAMENTO`.
- [ ] **2. Le scuole mescolate nel prompt** (✓ nel sorgente): `copia()` di `StrumentiLettura.svelte` chiede
      le tavole con la scuola del clic e rilegge `scuola` dopo l'`await`. *Prova*: `fetch` ritardata di
      400 ms, dopo 100 ms si sceglie Morin: istruzioni di Morin, tavole di Lilly. *Correzione*: fermare la
      scuola prima dell'`await` e passarla a tavole, documento e collegamenti.
- [ ] **3. La cache degli errori** (✓): `/api/placidus` chiama `setHeaders` prima del calcolo, e un 400 esce
      con `max-age=86400`. Spostarlo dopo, nei due rami.
- [ ] **4. La pagina Rivoluzioni**: due clic veloci su «Il ritorno seguente» (lunare) avanzano di uno, e
      una data scritta a mano si perde con le frecce. `passo()` parte dal ritorno a schermo.
- [x] **5. `returnSchool=lilly` con `zodiac=siderale`**: rifiutato con `ZODIACO_NON_TROPICALE`, insieme alla
      CLI (0.61.0, voce 90).
- [ ] **6. I parametri vuoti**: `year=`, `from=`, `returnSchool=`, `directions=`, `inner=` danno 400;
      `maxArc=`, `orbMajor=`, `houseSystem=` valgono assenti. Una regola sola: il vuoto è assente, come
      negli argomenti dei prompt MCP (`facoltativo` in `prompts.ts`).
- [ ] **7. La pagina Relazioni**: un campo orbita svuotato manda `orbMajor=null`, e le tabelle spariscono
      con un messaggio tecnico; `DavisonTable` ha un'`Evidenza` sua, e non illumina la ruota.
- [ ] **8. La ruota del composito** (`ChartWheel.svelte`): l'Ascendente e i punti lontani dicono «Isola i
      suoi aspetti» e non ne hanno.
- [ ] **9. Le etichette dei disegni** (`ruota`, `composito.ts` e `sinastria.ts`): nominano le case anche
      quando non ci sono (senza residenza, senza ora). Comporle da `houses.length`.
- [ ] **10. «MC F»** nella ruota del composito cade sempre sulla linea dell'IC. *Prova*: 1944-06-19 12:00 e
      1919-08-14 21:00, residenza a 45°. Un fondo sotto la sigla, o uno scarto.

Non coperti dalla revisione, da provare qui: `/natale` e `/transiti` dal vivo (letto solo il diff) e i
parametri ripetuti nelle rotte (`date=…&date=…`).

**Cifra**: la seconda (i punti 6 e 9 cambiano risposte). **Verifica**: le prove delle rotte e di
`ruota`; i punti 2, 4, 7 e 8 nel browser; il punto 10 guardando il PNG.
