# Le sessioni

Una voce per sessione, in ordine di tempo: che cosa si è chiuso, le scelte e le
misure. **Non si legge intero**: si cerca per voce, versione o parola. Le scelte che
restano valide stanno in `docs/decisioni.md`, le tavole in `docs/storia.md`. Le più
vecchie, in `docs/archivio/`:

| | |
|---|---|
| `sessioni-fino-al-14-novembre-2026.md` | voci 5, 25, 26, 35-48 e 50 |
| `sessioni-voce-49-riga-1.md` | 14 e 15 novembre: voci 49 (riga 1) e 51 |
| `sessioni-27-30-novembre-2026.md` | voce 33, dalla 0.29.0 alla 0.30.0 |
| `sessioni-30-novembre-2026.md` | voci 52, 53, 49 (riga 1f) e 57, dalla 0.30.1 alla 0.32.0 |
| `sessioni-voce-49-righe-2-9.md` | voci 49 (righe 2-9), 58 e 59, dalla 0.33.0 alla 0.37.1 |
| `sessioni-30-novembre-1-dicembre-2026.md` | voci 54-56, 60, 61 e 63, dalla 0.38.0 alla 0.42.1 |
| `sessioni-5-dicembre-2026.md` | voci 62, 64, 65 e 71, dalla 0.42.3 alla 0.44.0, e l'apertura delle 66-73 |
| `sessioni-6-dicembre-2026.md` | 6-7 dicembre: voci 66-70 e 74, dalla 0.44.1 alla 0.47.1, l'apertura delle 75-77 e le fonti di 72, 73 e 77 |
| `sessioni-9-10-dicembre-2026.md` | voci 78, 79, 75, 82, 83, 76 e 77, dalla 0.48.0 alla 0.54.2, e l'apertura delle 82-86 |
| `sessioni-11-12-dicembre-2026.md` | voci 84 e 80 (0.54.3), e la 0.55.0 fuori dalle voci |
| `sessioni-13-dicembre-2026.md` | voci 81, 72, 73, 85 e 86, dalla 0.56.0 alla 0.59.0 |

- **24 dicembre 2026, voci 88 e 89; la 0.60.0 (in rete).** `npm audit fix` porta gli avvisi da 18 a 8, e
  a zero senza le dipendenze di sviluppo; resta `tar`, alto, sotto `electron-builder`
  (`docs/esaminato.md`). Dei dieci punti del motore, ognuno ha la prova che prima cadeva (dodici prove nuove
  cadono sul motore vecchio). Le profezioni: Auckland con la solare a Los Angeles, 40 anni su 40 giusti, prima 29. Il
  punto 5 era più largo: a 69,65° Regiomontano e Campano rovesciano in Swiss Ephemeris anche il Medio Cielo (4
  ore su 24), e il meridiano si riconosce ora dal tempo siderale; lo stesso difetto nelle direzioni primarie è
  la voce 94. Il limite delle effemeridi, misurato su Moshier: 28 aprile 3003. Nel fascicolo canonico cambiano
  solo tre tavole di testo, nessun numero.
  Il deploy è passato da `srv-deploy`, perché l'alias SSH mancava (`CLAUDE.local.md`). Dopo, senza
  versione, tolto dalla pagina Rivoluzioni un ripiego per le risposte in cache: ci pensa già `chiedi`.

- **24 dicembre 2026, voce 90; la 0.61.0 (non pubblicata).** I dieci punti di MCP, CLI e letture, e il punto 5
  della 91, che andava insieme. I tre `compute_*` delle relazioni avevano ciascuno una copia dello schema e del
  calcolo dei due temi: ora passano da `COPPIA_SCHEMA` e `dueTemi`, come i disegni, e l'orologio è entrato in un
  punto solo. Misurato su due nascite del 1880 in tempo medio locale: CLI e MCP danno lo stesso testo per
  sinastria, composito e Davison, con e senza minori; Napoli e Roma escono a UTC+00:57:05 e UTC+00:50, non
  +00:49:56 per entrambe. Il messaggio di `--on` e `--at` fuori posto si ricava dalla tavola di
  `cli-opzioni.ts`, così non invecchia. IPv6: si dà per raggiungibile solo 2000::/3. Il fascicolo canonico
  non cambia.

- **24 dicembre 2026, voce 91; la 0.62.0 (non pubblicata).** I nove punti rimasti del sito e dei disegni. Nel
  prompt il difetto era più largo della scuola: anche domanda e indirizzi si rileggevano dopo l'attesa, e ora si
  fermano al clic (coi transiti gli indirizzi vengono dalle tavole stesse). Provato nel browser con `fetch`
  ritardata di 250 ms, Morin scelto dopo 100: istruzioni e tavole di Lilly. Le frecce lunari si mettono in fila,
  perché dove cade il ritorno lo dice la risposta: dal 15 gennaio 2026 due clic avanti danno il 10 marzo, due
  indietro il 15 gennaio; col 10 giugno 2027 scritto a mano, il 17 giugno e il 21 maggio. «MC F»: un contorno
  del colore del fondo e non uno scarto, che avrebbe allontanato la sigla dal suo grado; nell'SVG scaricato
  vuole `paint-order` fra le proprietà di `esporta.ts`. La stessa etichetta con le case di troppo l'aveva anche
  la ruota del tema senza ora. Provati dal vivo `/natale` e `/transiti`: niente da correggere. Il fascicolo
  canonico non cambia.

- **24 dicembre 2026, voce 92; nessuna versione.** La build, l'immagine, il desktop e gli schermi stretti. Tre
  difetti piccoli, corretti: a 360 punti la tabella di Valente allargava `/rivoluzioni` a 424 e quella dei
  significatori usciva dal riquadro (ora in `TabellaLarga`); la prima pagina aperta non entrava nella scorta del
  service worker, e fuori rete era l'unica visitata a non riaprirsi. Uno più largo è la voce 95: le effemeridi
  si prendono da `master`, e Astrodienst le ha ripubblicate a novembre.

- **24 dicembre 2026, voce 95; la 0.63.0 (in rete).** Le righe scambiate erano parità vere: Sole trigono
  Luna mobile e Luna trigono Sole mobile distano 6 su 10¹² di anno. Il fascicolo canonico cambia in dodici file,
  e un confronto senza l'ordine dice che nessun valore è cambiato. L'immagine e questa macchina danno le stesse
  8474 righe, su 78 tavole di sei nascite.

- **25 dicembre 2026, voce 93, Placido; la 0.64.0 (non pubblicata).** Lette sull'immagine pp. 9, 33, 53, 54, 62,
  66, 67, 83, 93, 99, 101 e 102. Le pagine citate erano giuste, la dottrina no in tre punti, scelti dal
  proprietario come Placido. La figura delle progressioni: quattro esempi provati con le effemeridi tornano solo
  col cielo dell'istante in cui la Luna è al suo luogo (p. 101, latitudine della Luna 5°0' sud; 4°58' il calcolo,
  0°54' alla lunazione). I luminari col proprio luogo natale. Il parallelo da parti opposte, che la voce non
  sospettava: l'ha mostrato p. 66, «Sol in Parallelo Declinationis ♄». L'ora di Filippo III era letta male, 14h
  14m 47s per giorno 14, 14h 47m, e la prova lo copriva con tolleranze larghe: con l'ora giusta i cardini secondari
  tornano entro mezzo grado. Nella copia di Placido lo scarto fra PDF e pagina stampata passa da 20 a 30 prima di p. 83.
