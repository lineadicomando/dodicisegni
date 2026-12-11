# Le decisioni sui prompt per un'AI, per intero (fino all'11 dicembre 2026)

Il testo completo della sezione *I prompt per un'AI* di `docs/decisioni.md`, come stava alla 0.54.3.
In `decisioni.md` resta la forma breve, che basta a riprendere il lavoro; qui le pagine e i
ragionamenti, da cercare per voce o per parola.

## I prompt per un'AI (testo intero)

I documenti di `packages/lettura` e ciò che il prompt porta: si legge prima di toccare un prompt (voce 85).

- **I documenti di lettura non rifiutano temi: portano l'avviso del
  footer.** Scelto dal proprietario il 29 novembre 2026 (0.30.0). L'oraria
  rifiutava salute, morte, cause e denaro, e il tema natale e vedico
  vietavano le consulenze mediche, psichiatriche, legali e finanziarie:
  troppo restrittivo. Ora i documenti (`packages/lettura/src/`) ripetono
  la frase del footer, che il sito non sostituisce il parere di
  professionisti per questioni mediche, legali, finanziarie o altro, e
  chiedono di ricordarla in una riga quando la domanda o la lettura toccano
  quei temi; l'oraria le giudica come le altre. Lo dicono anche le
  descrizioni di `compute_horary` e `lettura_oraria`. Restano i divieti di
  diagnosi, di previsioni datate e di numeri fortunati. Il divieto delle
  previsioni datate è superato dalla regola che segue (6 dicembre 2026).

- **Il registro attribuito dell'oraria diventa la regola di ogni lettura che
  giudica.** Scelto dal proprietario il 6 dicembre 2026, aprendo le voci
  75-77 (il prompt per un'AI nelle rivoluzioni, nelle relazioni e nei
  transiti). Le previsioni si giocano su due fronti, tenuti distinti nella
  lettura:
  - **descrittivo**: le dinamiche fra le configurazioni, in linguaggio
    simbolico e mai deterministico, come oggi nel tema natale; per il tempo,
    la formula delle dasha: si nomina quando cambia la stagione, non che
    cosa porterà. Niente «energie»: suggeriscono un meccanismo fisico, e un
    modello lo prende alla lettera;
  - **attribuito**: il giudizio previsionale si dà solo come quello di una
    scuola che il motore calcola, con l'autore e la pagina («secondo Lilly
    questa rivoluzione indica…»), come nell'oraria (voce 17). **Serve un
    autore fuori dal repo**: «secondo l'astrologia moderna» o «tradizionale»
    non è un'attribuzione, e dove il motore non segue un testo il giudizio
    attribuito non c'è.

  Le date si citano solo se la tavola le porta (passaggi esatti, direzioni,
  familiarità, ritorni): il modello non ne calcola. Ogni documento porta
  l'avviso del footer al posto dei divieti; restano quelli di diagnosi, di
  giorni e numeri fortunati e di pronostici sul gioco, che nessuna scuola
  calcolata fonda. Il documento del tema natale non cambia: un tema natale
  non ha date da prevedere. Elezione e Cielo restano senza prompt
  (`docs/esaminato.md`, *Le dipendenze e l'interfaccia*). Un prompt con i
  dati di un'altra persona (le relazioni) ha una riga accanto al pulsante:
  il sito non li trattiene, e chi copia ne fa quello che vuole e ne
  risponde. I transiti si leggono con un autore, non solo descrittivi.

- **Il prompt per un'AI dice da dove vengono i dati.** Scelte del proprietario, 9 dicembre 2026 (voce
  78, 0.48.0-0.51.0). Il blocco «DA DOVE VENGONO QUESTI DATI» (`bloccoCollegamenti`, `lettura`) porta
  versione, pagina, JSON e PNG dei disegni, con l'avvertenza che fa fede la tabella e il divieto di
  descrivere a memoria un'immagine non aperta. Gli indirizzi li compone `collegamenti.ts` di `lettura`
  per il sito e per la CLI (`--origine`): sul sito dall'origine della pagina, tolti `localhost`, le
  reti private e i nomi di casa; la figura natale solo con l'ora, nel tropicale e con la scuola di
  Lilly, col `houseSystem` della tabella; l'oraria solo con l'istante fissato; la pagina solo con
  `locationId`. In MCP le immagini si **allegano** al prompt. La figura natale per gli agenti resta
  `draw_chart_wheel` con `form=figura`, senza un tool a sé. `robots.txt` apre `/api/chart` e
  `/api/horary` ai soli agenti su richiesta (`AGENTI_SU_RICHIESTA` in `seo.ts`). Che gli agenti non
  scarichino le immagini e propongano gli indirizzi va bene così (`docs/esaminato.md`).

- **Il prompt delle rivoluzioni giudica con Lilly, e la lunare la descrive.** Confermato dal
  proprietario il 9 dicembre 2026 (voce 75, 0.52.0), col divieto di annunciare morti e nominare
  malattie anche attribuite, e con la seconda cifra per `robots.txt` e le descrizioni MCP. Il documento `RIVOLUZIONI` (`lettura`, fuori da `SISTEMI` come l'oraria) porta il
  giudizio di Christian Astrology pp. 719-741 riassunto in italiano con le pagine: il confronto delle
  figure, l'Ascendente della rivoluzione, il radix nelle sue case, il signore dell'anno nelle tre
  figure, il segno della profezione, i luoghi profetti nelle case (capp. CLXIX-CLXXI) e i pianeti sui
  luoghi radicali (cap. CLXXIII). Riassunte e non solo citate: senza, il modello le ricostruirebbe a
  memoria. Ne restano fuori le malattie nominate, le morti, le cinque cose della salute (p. 726) e il
  gioco: i divieti vengono prima del testo. Il prompt porta tre tavole, il tema natale, la
  rivoluzione e, con la solare, le profezioni del giorno dopo il ritorno con le dirette
  (`profezioniDellaRivoluzione` in `core`), **sempre con la scuola di Lilly**, qualunque sia scelta a
  schermo: la forza dei pianeti si legge in CONDIZIONI (LILLY). Le case restano quelle scelte, e il
  documento chiede di dire se non sono regiomontano. La divisione dell'anno fra due signori di p.
  727 non è calcolata, e il documento vieta di ricavarne una data. La lunare: il giudizio di Morin
  (libro XXIII, dopo il cap. IX) non è letto, e il documento la descrive senza attribuirla. Gli
  indirizzi: pagina e JSON, senza disegni (la figura di un ritorno non ha una rotta), solo con
  l'anno o il giorno fissati; `robots.txt` apre anche `/api/returns` agli agenti su richiesta. In
  MCP il prompt `lettura_rivoluzione` allega la ruota e la figura di Lilly della rivoluzione.

- **I giorni delle profezioni dirette si giudicano come le direzioni, fin dove Lilly arriva.** Chiesto
  dal proprietario il 9 dicembre 2026 (voce 82, 0.53.0). Il documento `RIVOLUZIONI` riassume pp.
  719-724: il significatore dice il campo (l'Ascendente vita, salute, animo e viaggi; il Medio Cielo
  onore e uffici), il promittore la causa, coi due giorni che Lilly commenta come modello; il peso
  dipende da una direzione primaria in corso, che il prompt non porta, e i giorni si presentano come
  momenti e non come fatti. Termini, cuspidi e il campo di Sole, Luna e Fortuna restano senza giudizio
  attribuito finché non si leggono le pp. 652-708 (voce 83). Il divieto dei giorni fortunati resta: un
  giorno si descrive come a p. 724, per che cosa è adatto e perché. Le altre scuole delle rivoluzioni
  entrano come scelta accanto a Lilly, che resta la predefinita (voce 84). Il campo di Sole, Luna e
  Fortuna, i termini e le cuspidi hanno il loro giudizio dalla 0.54.0 (voce 83, qui sotto).

- **Le direzioni si giudicano col catalogo intero di Lilly, e la solare porta le direzioni
  dell'anno.** Scelte del proprietario, 10 dicembre 2026 (voce 83, 0.54.0). Il documento
  `RIVOLUZIONI` riassume le regole del giudizio (capp. CLVI-CLVII, pp. 652-656, e p. 708: aspetto,
  significatore da sé e per accidente, promittore e casa del suo grado, forza nel radix, due
  direzioni contrarie nello stesso anno, l'età e la condizione) e **tutto** il catalogo delle pp.
  656-708: i cinque luoghi diretti ai sette (corpo, sestile o trigono, quadrato o opposizione,
  termini), alle cuspidi, ai Nodi e alle stelle fisse. Nodi e stelle ci sono anche se nessuna tavola
  li porta come promittori, e il documento vieta di dire che un luogo ci arriva. Malattie e morti
  restano fuori come nella 75: dove Lilly dà solo quelle, la riga dice che il giudizio qui non c'è.
  Antiscia e lato destro o sinistro: Lilly non ne dice niente in questi capitoli, e il documento lo
  dice. La tavola DIREZIONI PRIMARIE DELL'ANNO (`primaryDirectionsOfYear` in `core`) porta
  Ascendente e Medio Cielo **nelle quattro misure**, Placido compreso ma nominato come non di
  Lilly, e per ogni direzione le misure in cui cade fra un ritorno del Sole e il seguente e quelle in
  cui è l'ultima prima dell'anno, ancora in forza (p. 720). Senza l'ora la tavola non c'è. Sul sito
  la chiede il pulsante a `/api/directions?year=`. Il prompt di una solare passa da 45 a circa 80 KB.

- **Il prompt delle relazioni legge tre scuole separate, e nessuna dà un voto.** Voce 76, 10
  dicembre 2026 (0.54.1). Il documento `RELAZIONI` (`lettura`, fuori da `SISTEMI` come l'oraria e le
  rivoluzioni) riassume con le pagine Tolomeo (IV.5, pp. 397-399), Davison (*Synastry*, 1983: la
  sinastria, pp. 45-56, 89-97 e 159-160; il tema di relazione, pp. 244-245 e l'ordine di pp.
  297-299: prima il tema di relazione, poi i due natali su di lui, poi la sinastria) e i nove passi
  del composito di Hand (pp. 33-37). I cataloghi pianeta per pianeta di Davison e di Hand non sono
  riassunti, e il documento vieta di attribuire loro significati a memoria. Al posto del verdetto,
  le dinamiche descritte e il giudizio attribuito; niente punteggio, percentuale né scala, niente
  consiglio di sposarsi o di lasciarsi, con Davison stesso (pp. 45, 49, 317). Chi è il marito di
  Tolomeo, o la donna di Davison, e il tipo di rapporto, li dice chi scrive (Hand, p. 34: si
  chiede). Le orbite cambiate tolgono il giudizio di Davison; gli aspetti fra tema di relazione e
  natali, i punti medi, le direzioni e i transiti non sono calcolati, e non si deducono. Il prompt
  porta **cinque tavole**: i due temi natali (Hand e Davison partono da loro), la sinastria, il
  composito, il tema di Davison. **Nessun indirizzo**, sul sito e nella CLI: la pagina non ne ha uno
  che rifaccia il calcolo, e i dati di due persone non si moltiplicano in link; per questo
  `robots.txt` resta com'era (gli indirizzi: voce 85). In MCP `lettura_relazione`, senza disegni (il
  composito non ha una ruota), con le case di Placido e Koch e le orbite del libro. La CLI dà lo
  stesso testo da `--sinastria`, `--composito` o `--davison` con `--lettura`. La riga accanto al
  pulsante e l'informativa dicono che il prompt porta la nascita di due persone.

- **Il prompt dei transiti legge con Hand e con Lilly, separati, e cita solo le date della tavola.**
  Voce 77, 10 dicembre 2026 (0.54.2). Il documento `TRANSITI` (`lettura`, fuori da `SISTEMI`)
  riassume con le pagine Hand, *Planets in Transit* (1976): il transito come segno e non causa (pp.
  3-13), le coppie facili e difficili (pp. 11-13), le regole del tempo (Rule 1, 3, 5 e 6, pp.
  23-27), i tripli passaggi e le stazioni (pp. 31-32), le durate dei capitoli (pp. 47, 48, 95, 179);
  accanto, Lilly p. 741, i giorni dei transiti sul radix, descritti per che cosa sono adatti e non
  come fortunati, e solo nei casi che nomina. Il catalogo di Hand non è riassunto, e non si cita a
  memoria; dei Nodi in transito Hand non dice niente. **L'orbita**: la tavola usa il grado che
  Astrodienst attribuisce a Hand, ma nel libro un'orbita non esiste (Rule 2, p. 24): il documento
  dice che le finestre sono un intervallo di calcolo e non la durata di un effetto. La correzione
  per la precessione di Hand (pp. 29-30) non si fa, e il modello non la fa. Il prompt porta il tema
  natale e, dal pulsante, dalla CLI con `--transits` e dal prompt MCP `lettura_transiti`, il quadro
  dell'istante più i passaggi dei dodici mesi (tre, sul sito, se con gli aspetti minori passano le
  mille righe della forma compatta); `--passages` e `--attivi` portano la loro tavola. **Nessun
  indirizzo**, come le relazioni: aprire `/api/transits` agli agenti cambierebbe `robots.txt` e
  muoverebbe la seconda cifra: è la voce 85. Niente pulsante nel siderale: le istruzioni sono
  tropicali. La descrizione di `compute_transits`, che vieta di dire che cosa accadrà e quando,
  resta: vale per il tool, il prompt ha le sue istruzioni.

- **Le rivoluzioni si giudicano anche con Morin, scelto per nome, e Lilly resta il predefinito.**
  Voci 84 e 80, 11 dicembre 2026 (0.54.3). Letto sull'immagine il libro XXIII di *Astrologia
  Gallica*, capp. VI-XX (pp. 605-672), più XXII.3.6 (pp. 558-559) per la Fortuna. Morin non usa
  profezioni né termini e facce; ammette un signore della rivoluzione senza pesi numerici; il cuore è
  il confronto delle case delle due figure (legge 10, p. 667); il tempo lo danno le direzioni, del
  radix e «revolutive» (cap. XV). Scelta del proprietario: **in due tempi**. Ora il motore dà, con
  `school: 'morin'` (`returnSchool=morin`, `--scuola morin`, `school` del prompt MCP), il confronto
  che le leggi chiedono e niente di Lilly: la Fortuna di Morin (Asc + ☽ − ☉ della rivoluzione, senza
  inversione: la ⊗ di Lilly p. 736 è quella di Origano, che Morin rifiuta a p. 607), gli angoli con la
  relazione per segno, i sette nelle case delle due figure, il luogo o aspetto radicale più vicino fra
  i cinque tolemaici come arco senza orbe, i dispositori per domicilio, le cuspidi incrociate. Il
  documento `RIVOLUZIONI_MORIN` giudica solare e lunare con le leggi, nel registro attribuito, con le
  sole dignità comuni, e vieta le date. **Non calcolati, e dichiarati nel documento**: le direzioni di
  Morin, il signore della rivoluzione, i governatori della triplicità di Morin, velocità, orientalità e
  combustione, la solare in corso sotto la lunare; sono la voce 87. Il prompt di Lilly resta identico
  byte per byte, e la sua lunare descrittiva; la figura di Lilly non si allega a quello di Morin.
