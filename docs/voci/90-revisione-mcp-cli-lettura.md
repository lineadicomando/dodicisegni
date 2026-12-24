# 90. La revisione della 0.59.0: MCP, riga di comando e istruzioni di lettura

**Priorità alta per il punto 1, media il resto; taglia media. Aperta il 24 dicembre 2026.** Trovati da
un agente; riprodotti una seconda volta i punti segnati (✓), gli altri si riproducono prima di
correggere. Dopo la 89, che tocca `format.ts`.

- [ ] **1. L'orologio di nascita nelle relazioni** (✓ mancano i parametri). `compute_synastry`,
      `compute_composite`, `compute_davison` e i tre `draw_*` non hanno `clock` né `partner_clock`: se
      arrivano sono accettati e ignorati. `lettura_relazione` ha solo `clock`, che vale per la prima
      nascita senza dirlo. La CLI non ha `--partner-orologio`, e l'aiuto dice «La seconda nascita, come
      la prima». Il web ha già `partnerClock`. *Prova*: 1880, `tempo-medio-locale`: `UTC+00:49:56`
      invece di `UTC+00:57:04`. *Correzione*: i due parametri in `COPPIA_SCHEMA` e nel prompt, l'opzione
      nella CLI.
- [ ] **2. Gli aspetti minori**: `draw_composite_wheel` e `draw_davison_wheel` hanno `minor_aspects` e
      chiedono «gli STESSI parametri» dei `compute_*`, che non l'hanno. Aggiungerlo ai due `compute_*`.
- [ ] **3. `--at` senza `--on`** (✓ profezioni): ignorato da `--profezioni`, `--secondarie` e
      `--progressioni`; MCP e web tengono l'ora. *Prova*: `--profezioni --at 03:00` risponde con l'ora di
      adesso. *Correzione*: `momentFrom`, come `--transits`.
- [ ] **4. `--transits --lettura --png`** (✓): esce con 0 e non scrive il file; `--larghezza` e `--tema`
      sbagliati non sono rifiutati. Il ramo `lettura` di `main` torna prima di `scriviDisegno`.
- [ ] **5. Morin senza ora di nascita** (✓): `RIVOLUZIONI_MORIN` rimanda a IL CONFRONTO DI MORIN, che senza
      ora non c'è, e non lo prevede. Lo stesso, in piccolo, in `RIVOLUZIONI`: la Fortuna di Lilly, il
      radix nella rivoluzione e il signore dell'anno. *Correzione*: la clausola dell'ora ignota che
      transiti e relazioni hanno già. Prima leggere `docs/decisioni.md`, *I prompt per un'AI*.
- [ ] **6. `--scuola lilly` con `--zodiaco siderale`**: accettata e ignorata, mentre `morin` è rifiutata.
      Va con lo stesso difetto della rotta (91, punto 5).
- [ ] **7. `origineRaggiungibile`** (`collegamenti.ts`): passano `https://localhost.`,
      `http://foo.local.`, `https://[::7f00:1]`, `ftp://…`; un percorso dopo l'host si perde senza
      avviso.
- [ ] **8. Gli argomenti vuoti dei prompt MCP**: `from: ""` con la solare è un errore, `location_id: ""` è
      assente. Una regola sola: il vuoto è assente (come la 91, punto 6).
- [ ] **9. Testi vecchi**: la descrizione di `lettura_oraria` non nomina la ruota; il commento di
      `prompts.ts` «il composito non ha una ruota»; «--on richiede --transits oppure --sky» nella CLI;
      l'aiuto di `--direzioni` elenca tre misure su quattro.
- [ ] **10. La frase sui dati in JSON**: «Gli stessi dati, in JSON» della solare di Lilly dà solo
      `/api/returns`, senza le profezioni e le direzioni che il prompt porta. *Scelta
      del proprietario* (24 dicembre 2026): **si precisa la frase**, dicendo che l'indirizzo dà la figura e la
      rivoluzione; nessuna rotta in più, `robots.txt` resta com'è.

**Cifra**: la seconda, perché cambiano i testi dei prompt e l'ora di alcune risposte. **Verifica**: le
prove in `mcp`, `lettura` e `cli.test.ts`; CLI e MCP uguali sugli stessi dati; il prompt di Morin senza
ora letto per intero.
