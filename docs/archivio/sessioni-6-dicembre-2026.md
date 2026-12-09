# Le sessioni del 6 e 7 dicembre 2026

Voci 66-70 e 74, dalla 0.44.1 alla 0.47.1, l'apertura delle 75-77 e la ricerca delle fonti per le voci 68-73 (il 6, archiviate
il 6 dicembre 2026); le fonti delle voci 72, 73 e 77 (il 6 e 7, archiviate il 9).

- **6 dicembre 2026, voce 66, 0.44.1.** Le rivoluzioni (`rivoluzioni.ts`): l'istante col metodo di Newton fino al
  millisecondo, la figura da `computeChartAt`, che `computeNatalChart` ora avvolge e che prende un istante già risolto
  (ripassare dall'ora da parete lo spostava nell'ora ripetuta dell'autunno). Misurato sul Mercante: il Sole radicale
  moderno è 6°43' ♎, quello di Origano che Lilly usa 6°37', e il ritorno moderno cade alle 20:39 UT contro le 21:01 di
  Lilly; con il suo istante la figura ha Asc 29°12' ♊ e MC 21°32' ♒ contro 0°32' ♋ e 23° ♒, perché Lilly entra nella
  tavola delle case a 21h 41m di tempo siderale e il calcolo moderno dà 21h 35m 40s. La voce chiedeva «a meno di un
  grado»: le prove tengono due gradi, con la ragione scritta. L'effemeride indipendente è Moshier contro i file del JPL:
  stesso ritorno a meno di un minuto. Il canonico ha due file nuovi e nessuno cambiato. Sezione `/rivoluzioni`, la sesta:
  il menù sta in riga da 617 punti, e la soglia passa a 39rem. `congelata.test.ts` non vedeva la pagina nuova per la
  cache dei moduli di vitest (`docs/lavorare.md`).
- **6 dicembre 2026, voce 67, 0.44.2.** Le profezioni (`profezioni.ts`), Lilly e Valente accanto. Provate coi valori
  stampati del Mercante (riga 0, 24 e 25 anni compiuti, pp. 717-718), coi due signori a 15°00' e non a 14°59', e
  sull'esempio di IV.11 (il 35° anno: oroscopo e ♂ a ♄, ☽ a ♂, ♀ alla ☽). La nota della voce diceva che il tredicesimo
  mese torna al segno dell'anno seguente: contando un segno per mese dal primo, il tredicesimo ha lo stesso segno del
  primo, ed è il primo dell'anno dopo a stare un segno avanti; il codice fa così, e la prova lo dice. I lotti di
  Valente oltre gli angoli e i sette non entrano: le formule non sono lette (aggiunto alla 72). Sul sito, un pulsante
  sotto la rivoluzione solare.
- **6 dicembre 2026, voce 68 (strumenti 1 e 3), 0.44.3 e 0.45.0.** Le profezioni dirette di Lilly, provate sulle tavole
  di pp. 723 e 725; poi le direzioni primarie, lette sull'immagine (pp. 509-511, 515, 651-652, 708-714, trascritte).
  Il ricalcolo delle ascensioni di Lilly ha deciso i termini: 15°0' ♏ dà l'AR 222°31' di p. 515, 20°0' ♑ l'AO 324°5' di
  p. 709, quindi il termine sta al grado dopo la fine del precedente; nelle profezioni dirette della 0.44.3 li avevo
  messi a 19° e 25° per far tornare i giorni di p. 723, e sono passati alla regola di Lilly (il fascicolo canonico
  cambia, da qui la 0.45.0). Misurato: archi del Medio Cielo e dell'Ascendente entro due primi da Lilly, Magini
  moderno 54'26" contro la tavola (54'25"), Naibod sull'esempio di p. 714. Due sviste di Lilly a p. 712 (i minuti della
  riga della tavola presi per il resto) e la Bilancia di p. 510 col termine di Mercurio, che la tavola di p. 104 dà a
  Venere. Le secondarie (strumento 2) aspettano Placido e le scelte del proprietario.
- **6 dicembre 2026, ricerca delle fonti per le voci 68-73, nessuna versione.** Scaricato Placido, *Tabulae primi
  mobilis* (1657, archive.org): per le secondarie i cardini sono quelli del cielo all'istante (pp. 66-67), e le sue
  «progressioni» sono una lunazione per anno. Lette in Kroll le formule dei lotti di Valente: Eros e Ananke sono
  note marginali secondo Riley/Pingree, e la Fortuna di Valente ha una regola notturna sua. Salvate le FAQ di
  Astrodienst su sinastria, compositi e Davison (convenzioni dichiarate da un servizio). Non libere, in prestito su
  archive.org: Hand, Davison, Bradley, Fagan, Pingree; Townley non trovato. Un caricamento non autorizzato di Pingree
  non è stato scaricato. Trovato che la 67 profetta due angoli invece dei quattro di Valente (in voce 72).
- **6 dicembre 2026, voce 68 chiusa, 0.46.0.** Placido: misura del tempo, direzioni secondarie, progressioni
  (`placido.ts`). Provati su Filippo III, l'esempio III: la misura dà 42,86 anni all'arco di 42°14' (Placido «diebus
  43»), il Sole secondario 15°38' ♊ (15°40'), l'istante entro mezz'ora del suo, l'avanzare del Medio Cielo entro un
  grado (il Medio Cielo natale moderno non è il suo: 7°35' ♐ contro 14°30'), la lunazione del 43° anno il 15 ottobre
  1581 con la Luna a 21° ♑ e i 24° tolti alla Luna a 42 anni e 11 mesi. Il proprietario ha scaricato da Scribd Hand,
  *Planets in Composite*, e Davison, *Synastry*: il secondo è una traduzione automatica in bulgaro, non una fonte.
- **6 dicembre 2026, voci 70 (in parte) e 69, 0.46.1 e 0.46.2.** Il composito di Hand rifà al primo l'esempio di pp.
  14-17 (cuspide I 17°27' ♋ con Koch alla latitudine geocentrica 41°36'). Davison in inglese arrivato da Scribd, ma
  incompleto: le orbite sì (cap. 6), il «Relationship Horoscope» no. Il proprietario sceglie 3° ai maggiori e affida
  il supplemento dei luminari a chi consulta, con +2° predefinito. Tolomeo IV.5 letto: la sinastria tolemaica è per
  segno, sui luminari. La sezione Relazioni porta il menù a sette voci: la griglia a tre colonne lasciava la settima
  sola, quella a dodici colonne fa due righe di tre e quattro senza voci a capo da 340 a 720 punti; in riga si sta da
  710. `BirthForm` prende un prefisso degli id per stare due volte nella stessa pagina.
- **6 dicembre 2026, apertura delle voci 75-77, nessuna versione.** Dopo la 0.46.2, `abd9c91` allinea la casella
  degli aspetti minori in Relazioni. Il prompt per un'AI (`StrumentiLettura`) c'era solo in oraria, natale
  (tropicale) e vedica; le tavole compatte e `format=compact` ci sono già per tutte le sezioni, e manca solo il
  documento di istruzioni. Il proprietario rende regola il registro attribuito dell'oraria, superando il divieto
  delle previsioni datate (`docs/decisioni.md`, *Il sito, la lingua e il progetto*): voci 75 (rivoluzioni),
  76 (relazioni, con una riga sui dati della seconda persona) e 77 (transiti, con un autore). Elezione e Cielo
  restano senza prompt (`docs/esaminato.md`).
- **6 dicembre 2026, voce 74, 0.47.0.** Letta sull'immagine la p. 175 di Kroll (IV.11, rr. 11-14: «τὰ δ'
  κέντρα χρηματίζειν καὶ ἀπολύειν ἀπ' αὐτῶν τοὺς ἐνιαυτούς») e trascritta. `valensProfection` aggiunge
  Discendente e Fondo Cielo, i segni opposti ad Ascendente e Medio Cielo; senza ora di nascita mancano tutti e
  quattro. Nell'esempio di IV.11 il Discendente nei Pesci va nel Capricorno, a Venere. Il canonico
  `profezioni` cambia: seconda cifra. Le rr. 34-37 (dall'oroscopo per la vita, dal Sole per la gloria) non
  entrano: il motore dà tutti i punti.

- **6 dicembre 2026, voce 70, 0.47.1.** Il *Synastry* intero (Aurora Press 1983) è in
  `texts/occidentale/davison-synastry-1983`, riunito dalle schermate del prestito di archive.org; passi e
  ruote in `trascrizioni.md`. Il metodo del cap. 9 è la variante «corretta sul MC». Il libro dà l'istante
  medio dei Windsor (1h 43½m L.M.T., p. 248) e disegna la ruota per l'ora corretta (4.27 G.M.T., p. 264); il
  suo MC voluto viene dai MC delle sue ruote natali, dieci primi più avanti dei nostri. Le prove li
  iniettano e rifanno le ruote dei Windsor e di Manson e Parent (p. 290) entro un minuto d'ora e un primo
  d'Ascendente. Nessun canonico cambia: terza cifra. Tool MCP venti, endpoint ventidue.
- **6-7 dicembre 2026, le fonti delle voci 72, 73 e 77; nessuna versione.** Entrano in `texts/`
  Bradley, *Solar and Lunar Returns* (1948, non 1950: dalle schermate di un prestito), Hand, *Planets in
  Transit* (la scansione di archive.org, da Scribd), Riley 2022 e **Pingree intero**. La copia in
  prestito di Pingree è riservata a chi ha una disabilità visiva; quella usata è la scansione caricata
  su archive.org da un privato (`VettiusValens`), ridotta da 518 a 126 MB con l'OCR greco (la ricetta
  è in `docs/fonti.md`). Letto sull'immagine: Pingree espunge le formule di Eros e Ananke (IV.25, p.
  192), e il mese e il giorno sono citati dalla scuola di Ermeia, non da Ermete. Scartati Fagan 1959
  e alcuni appunti anonimi.
