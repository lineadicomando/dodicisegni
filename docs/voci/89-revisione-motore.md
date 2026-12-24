# 89. La revisione della 0.59.0: il motore

**Priorità alta, taglia media. Aperta il 24 dicembre 2026.** Tutti i punti sono riprodotti. Ogni
correzione entra con la prova che prima cadeva.

## Danno un dato sbagliato

- [x] **1. Le profezioni dell'anno prima.** `profezioniDellaRivoluzione` (`profezioni.ts`) aggiunge un
      giorno alla data del ritorno scritta nel fuso del ritorno, e la rilegge a mezzogiorno nel fuso di
      nascita: se il ritorno è molto più a ovest, quel mezzogiorno viene prima.
      *Prova*: nascita 1980-05-10 08:00 ad Auckland, solare a Los Angeles, anni 1990-2029: 11 sbagliati
      su 40 (nel 1990 `yearsCompleted` 9 invece di 10).
      *Correzione*: la data dall'istante del ritorno (`chart.time`) più un giorno, letta nel fuso di
      nascita. La pagina rifà lo stesso conto da sé (`caricaProfezioni` e il prompt in
      `routes/rivoluzioni/+page.svelte`): va corretta **qui insieme**, e il giorno conviene che lo dia
      la risposta di `/api/returns`, o una funzione del client con la stessa prova.
- [x] **2. Il composito siderale.** `caseDalMedioCielo` (`composito.ts`) tratta il Medio Cielo siderale
      come tropicale. *Prova*: `/api/composite` con `zodiac=siderale` e residenza a 45°: le cuspidi
      distano dalle tropicali da 16° a 24° invece che dell'ayanamsa costante.
      *Scelta del proprietario* (24 dicembre 2026): il siderale **si rifiuta** con `ZODIACO_NON_TROPICALE`,
      come fa Davison, con o senza residenza. Da portare anche nel commento di `/api/composite`, nella CLI,
      in `/api/composite/wheel` e in `docs/decisioni.md`, *Le tecniche del tema natale*.
- [x] **3. Il composito oltre il circolo polare.** Stessa funzione: `houses_armc` dà `flag` −1 e le case
      di Porfirio, e la risposta dichiara `koch` o `placidus` senza avviso. *Prova*: residenza a 69,65°,
      −75° e 90°. *Correzione*: l'avvertenza, come `computeHouses`. `error` qui è vuoto: si guarda `flag`.
- [x] **4. La residenza a sud senza segno.** `formatCompositeCompact` (`format.ts`) usa `formatDegrees`,
      che prende il valore assoluto. *Prova*: `--composito --residenza-lat -33.87` stampa «33°52'».
      *Correzione*: N o S ai due valori, la geografica e la geocentrica.
- [x] **5. Placido ai poli.** In `computePlacidusSecondary` l'Ascendente delle familiarità viene da
      `ascendenteDaRAMC`, quello della figura da Swiss Ephemeris, che oltre il circolo polare lo può
      rovesciare. *Prova*: 1970-06-10 a Tromsø, le 24 ore, al 2010-01-01: 28 familiarità su 168 non
      tornano con la figura. *Correzione*: allineare la formula al verso della figura.

## Tacciono, o rispondono male

- [x] **6. Le avvertenze dei due temi.** `formatSynastryCompact`, `formatCompositeCompact` e
      `formatDavisonCompact` non portano quelle natali. *Prova*: una nascita del 1880 a Roma: il tema
      avverte del fuso, `--sinastria` no. *Correzione*: aggiungerle col prefisso I o II, e una riga
      «Case:» nella sinastria, che oggi non nomina il sistema da cui dipendono le case dell'altro.
- [x] **7. Gli anni fuori dalle effemeridi** danno 500 `ERRORE_EFFEMERIDI`: `/api/returns` con `year` 5000
      e 9999 (il 3000 va), la lunare e le profezioni a fine 9999. *Correzione*: cercare il limite vero;
      `DATA_NON_VALIDA` (400), e il limite nel messaggio, che oggi dice «al più 9999».
- [x] **8. Le orbite larghe della sinastria.** `computeSynastry` prende il primo aspetto che ci sta, non
      il più stretto. *Prova*: 15° più 15° ai luminari, 8 aspetti su 152. *Correzione*: il più stretto,
      come `aspectBetween` in `aspects.ts`.
- [x] **9. La decima cuspide saltata.** `computePrimaryDirections` e `lillyDirections` escludono sempre la
      casa 10 dal Medio Cielo e la 1 dall'Ascendente, anche con le case uguali o a segni interi, dove non
      coincidono. *Correzione*: escludere quando la longitudine è la stessa, non per numero.
- [x] **10. Zeri col segno meno**: «-0°00'» nella lunare di Morin, «-0.0 minuti» in Davison (visti
      dall'agente, da riprodurre).

## Trovato facendo

- Il punto 5 era più largo: con Regiomontano e Campano Swiss Ephemeris rovescia anche il Medio Cielo, e
  l'Ascendente della formula sbagliava da 108° a 144°, non di 180°. Il meridiano ora si riconosce dal
  tempo siderale. Lo stesso rovesciamento tocca le direzioni primarie: voce 94.
- Il limite del punto 7 è il 28 aprile 3003 (Moshier), non un anno intero.

**Cifra**: la seconda (0.60.0). Il fascicolo canonico può non muoversi: i casi sono ai bordi, e la
domanda torna a chi fa il commit. **Verifica**: le prove nuove; CLI, MCP e rotte che danno lo stesso.
