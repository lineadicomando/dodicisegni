# 95. Le effemeridi prese da `master`, senza una revisione fissata

**Priorità media, taglia piccola. Aperta il 24 dicembre 2026**, trovata facendo la voce 92.

`packages/core/scripts/download-ephe.mjs` scarica i `.se1` dal ramo `master` di `aloistr/swisseph`, e non ne
controlla l'impronta. Astrodienst li ha ripubblicati il 21 novembre 2026 (`bab4682`): un'immagine costruita oggi
ha `sepl_18`, `seas_18` e `sefstars.txt` diversi da quelli di questa macchina (luglio e ottobre), e nessuno lo
dice. Lo scarto misurato, 5847 istanti dal 1800 al 2399: al più 0,009″ sui pianeti, 0,03″ su Chirone, niente
sulla Luna. Basta a spostare di un minuto un istante di un'oraria e a scambiare di posto righe a pari scarto (i
due Nodi). Il fascicolo canonico gira con Moshier e non lo vede.

**Riprodurre**: scaricare con `SE_EPHE_PATH=<cartella vuota>`, poi confrontare `--sky`, `--zodiaco siderale` e
`--oraria 10 --on 2026-12-24 --at 10:00 --lat 41.9 --lon 12.5 --tz Europe/Rome` (congiunzione a Mercurio del 19
aprile 2027: 15:03 coi file nuovi, 15:04 coi vecchi).

- [ ] Fissare il commit nell'indirizzo e l'impronta di ogni file; un file già presente con un'altra impronta si
      riscarica, invece di «già presente, salto».
- [ ] `seas_18.se1` e `sefstars.txt` sono `required: false`: se cadono solo loro, l'immagine si costruisce senza
      Chirone o senza le stelle, e la build non si ferma. Nell'immagine devono essere obbligatori. Il 24 dicembre
      tre scarichi su quattro sono caduti per la rete: valutare un secondo tentativo.
- [ ] Le righe a pari scarto: un secondo criterio d'ordine, perché non lo decida l'ultima cifra.

**Cifra**: seconda, se cambia l'ordine delle righe o un valore. **Verifica**: l'immagine e questa macchina danno
gli stessi testi, coi casi della CLI contro `format=compact`.
