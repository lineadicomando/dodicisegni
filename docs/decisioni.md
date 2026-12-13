# Decisioni prese, da non riaprire

Le scelte di dottrina e di progetto fatte dal proprietario, con la data, la
voce che le ha chieste e la ragione. Se una va cambiata, la cambia il
proprietario. Si legge solo la sezione di ciò che si tocca: `grep -n '^## '
docs/decisioni.md` dà le righe. I commenti del codice rimandano qui con
«`docs/decisioni.md`».

## L'oraria

Le letture di dettaglio stanno nel codice (`HORARY_LILLY_READINGS`, `LILLY_CONDITIONS_READINGS`); qui ciò che il
proprietario ha scelto e che cosa lo farebbe riaprire.

- **Scuole a pacchetti, e Lilly per prima** (18 e 27 ottobre 2026, voce 17). Un substrato neutro, il corso di
  `corso.ts`, con sopra le scuole, ciascuna intera e nominata: una scuola nuova è un file accanto a
  `oraria-lilly.ts`. La casa del quesito è un input obbligatorio, anche derivata. Le considerazioni prima del
  giudizio sono predicati, mai un rifiuto. Non entrano il sì o il no né la conversione dei gradi in giorni: li
  fa chi legge, e `ORARIA` dice come li faceva Lilly. Quel documento ha un registro attribuito e non è un valore
  di `SISTEMI`. Niente pool dei worker: una domanda costa due decimi di secondo.

- **La Luna vuota guarda l'istante** (30 novembre 2026, voce 58, 0.34.0). Di p. 112 vale «forthwith»: è vuota la
  Luna che adesso non applica a nessuno entro le metà delle orbite, anche se più avanti nel segno lo farà, come
  a p. 439-440. Tornano p. 385 e le dodici figure col cartiglio della voce 63; a p. 399 il verdetto è vuota e Lilly non lo scrive; p. 165
  non torna con nessuna lettura. Non si chiede che sia fuori dall'orbita di chi lascia («totally seperated», p. 110): a
  p. 439 la vuota non ci sarebbe mai. Sulla Luna del 2026 è vuota il 17,1% del tempo (la moderna 24,5%).

- **Nel corso, chi applica lo dice il moto reale** (30 ottobre 2026, voce 17): ogni incontro porta
  `approaching`, chi si avvicina un quarto d'ora prima dell'esatto. Il corso resta neutro; i classificatori di
  Lilly, e dalla 0.33.0 la vuota, usano il peso (p. 108).

- **La Luna cosignificatrice non proibisce** (30 ottobre 2026, voce 17). Su 720 figure di Roma del 2026 faceva
  643 proibizioni su 830. Lilly la dà come cosignificatrice di chi chiede (p. 124): il suo incontro col
  significatore del quesito è la parte del querente. Proibisce solo quando è lei uno dei due; resta
  traslatrice, come a p. 182.

- **La Parte di Fortuna segue la tavola di p. 145** (30 ottobre 2026, voce 17). È quella di p. 144 (Ascendente +
  Luna − Sole, di giorno e di notte); la casa con la regola dei cinque gradi e la riga «Not Combust» come
  stampate, anche dove l'esempio di p. 180 non le segue.

- **Le condizioni di qualità di p. 125** (30 ottobre 2026, voce 17). Case «good», «proper», «friendly»: quelle con
  punti positivi a p. 115 (non 6, 8, 12). La congiunzione si giudica nella casa del grado in cui si compie.
  «Have dignity» del quadrato è «non peregrino»; «well dignified» e «strong» non si calcolano.

- **Il «malevolent Aspect» di p. 125 è il quadrato o l'opposizione di un terzo** (14 novembre 2026, voce 51), perfezionato
  con uno dei due prima del loro aspetto; la Luna cosignificatrice non lo porta (pp. 220, 385-387). È un tipo di aspetto
  (pp. 102, 106, 260), non l'aspetto di un malefico. Fuori: la congiunzione con Saturno o Marte e l'aspetto solo
  in orbita; il pianeta che impedisce di pp. 184-186 è un'altra dottrina. La riaprirebbe una figura del libro II
  giudicata diversamente: lette tutte, non c'è.

- **I raggi alle cuspidi: entro la metà dell'orbita del pianeta, p. 208** (30 novembre 2026, voce 60, 0.38.0). P. 208 ha due
  gradi, l'aspetto al segno e «more properly to the degree ascending, within the moyity of his owne Orbs»: si
  espone il secondo, per i sette, alle dodici cuspidi e alla Fortuna (p. 145), senza la congiunzione. Dei
  diciotto raggi nominati in nove figure quattordici sono entro la metà; i quattro fuori (pp. 162, 393, 400,
  436) cadono nel segno. Su otto figure la metà tiene 13 nominati su 17 e 26 taciuti, il segno 17 e 93. Il
  partile non è richiesto (p. 455). Tavole: `git show a9df22c:docs/voci/60-raggi-alle-cuspidi.md`.

- **Le ascensioni lunghe e brevi: un dato accanto all'aspetto** (voce 61, 0.39.0; a ogni latitudine con le voci
  62 e 65, 0.43.0). Solo i casi che Lilly nomina (□ e ✶ nei lunghi, □ nei brevi) coi due segni della stessa classe, nei raggi
  alle cuspidi, fra i significatori in orbita, nella perfezione per aspetto e nella considerazione di p. 122. Non
  cambiano aspetto, perfezioni e impedimenti: pp. 187, 390, 402, 416 e 473 li contano al contrario. Contano i segni
  in cui i due stanno, anche fuori segno (p. 401; una correzione che lo toglieva è caduta, 0.40.0); i raggi fuori
  segno restano segnati (voce 63: 76 su 987, senza esempi in Lilly). **La classe** (scelta del proprietario, 5
  dicembre 2026): il segno contro la sfera retta, breve se sorge con meno tempi, lungo se con più (al-Biruni §378,
  Lilly p. 754 «a △ in the Æquator»; geometria di Tolomeo, *Almagesto* II.7). A nord è la lista di p. 92, a sud il
  rovescio, che nessun testo scrive e l'avviso dice; all'equatore nessuna classe, oltre i circoli polari nessuna per
  i segni che non sorgono interi. Scartati Clavius (il segno contro i suoi 30°, p. 466: sotto i 10° stacca ♊, ♑, ♍,
  ♎) e il semicerchio (Sacrobosco p. 473, Clavius p. 474), che coincide col primo ma non è di Lilly. Tavole e fonti:
  `git show eaff4eb:docs/voci/61-ascensioni-lunghe-e-brevi.md`, `git show 0f21cf7:docs/voci/62-ascensioni-a-sud.md`.

- **La finestra resta al cambio di segno, e ciò che è già in orbita oltre si elenca a parte** (1° dicembre 2026,
  voce 63, 0.42.0). Lilly non ha una regola generale: chiudono pp. 112,
  141, 233 e 446, aprono pp. 250, 401-402 e 471. `beyondSign` porta gli aspetti fra significatori, la Luna
  compresa, che applicano in orbita all'istante e si compiono mentre il più leggero attraversa il segno dopo; non
  sono perfezioni, e ciò che sta in mezzo non si guarda. Una stazione del più leggero lo toglie (p. 111). Su
  240 domande di Roma del 2026: 31, di cui 25 della Luna. La tavola dei luoghi: `git show
  8de916e:docs/voci/63-letture-libro-ii.md`.

- **La collezione porta le condizioni di p. 446, e nessuna la toglie** (stessa voce). Chi raccoglie non sia
  retrogrado, combusto o cadente all'istante, e non esca dal segno prima: sono righe di qualità accanto alla
  definizione di p. 126. Il passo è della decima casa, e l'estensione alle altre è dichiarata; la Luna
  «joyned» che aggiunge non si calcola.

## I disegni di Lilly

- **La figura di Lilly e il suo cartiglio.** Scelto dal proprietario il 30
  novembre 2026, con la voce 52 (0.30.1), e la regola del corso della Luna il 1° dicembre, con la
  63 (0.41.0). Lilly non la scrive; la lettura, misurata su 28 cartigli, è: la separazione più
  stretta **in orbita** e **fino a due applicazioni in orbita**, anche se cadono nel segno prima o
  dopo (pp. 401, 415, 417, 442, 468, 471); se nessuna è in orbita «vac», con le prime due del segno.
  Tornano interi 18 cartigli (due con l'ora della Luna stampata); la regola di prima, nel segno, ne dava 9
  e, guardando solo le applicazioni, 13 contro 21. Non tornano: pp. 219 e 240 (una in più), 421 (Lilly ne
  scrive tre), 452, e il «vac» di 286, 392, 399, 455, 470, 473. Senza il tetto di due le applicazioni
  tornano ancora in 21, con più aggiunte. Che un aspetto sia in orbita lo dice `chart.aspects`, senza
  una seconda tavola (`cartiglioLuna` in `packages/ruota/src/figura.ts`).
  La Parte di Fortuna arriva alla sola ruota della pagina, dalle condizioni:
  nessuna risposta cambia. La figura vale anche per il tema natale con la
  scuola di Lilly, dove il cartiglio non ha il corso della Luna (pp. 500 e
  742). La scelta del disegno non sta nell'indirizzo, come lo stile del
  quadro vedico. Significatori e casa del quesito evidenziati sono nostri.

- **La ruota dell'oraria porta la Parte di Fortuna di Lilly.** Dal 9 dicembre 2026, voce 79 (0.51.0):
  la ruota è nostra (il modo di Lilly è la figura), ma la sua Parte di Fortuna è quella delle condizioni
  (p. 145), non quella della carta. Una funzione sola, `ruotaOraria` in `packages/ruota`, per la pagina,
  `/api/horary/wheel`, `draw_horary_figure` (`form=ruota`), `--oraria --ruota` e i prompt.

- **La linea del corso.** Scelto dal proprietario il 30 novembre 2026, con
  la voce 53 (0.30.2). Scala per eventi, comune a tutte le linee, perché i
  modi dipendono dall'ordine fra corpi diversi: un tempo proporzionale
  schiaccia la Luna (1-2 giorni) contro Saturno (fino a 530), e una scala
  per riga non lascia confrontare le righe. In verticale, per stare a 360
  punti con le date. Per corpo tre separazioni, otto eventi futuri e il
  cambio di segno, senza gli incontri con la Luna sulle linee degli altri;
  gli eventi dei modi sempre, e il disegno dice quanti ne restano fuori. In
  `packages/ruota`, con rotta, tool e CLI. È nostra e non di Lilly: perfezioni
  e impedimenti hanno lo stesso colore.

- **Gli antiscia si disegnano, e il disegno non dice quali «cadono su» qualcosa.** Scelto
  dal proprietario il 30 novembre 2026 (voce 54). «Same degree» ha tre luoghi (pp. 90, 164,
  186), ma p. 187 ne usa uno «neer», che col motore sono 3°00' e non ha soglia nel testo; e
  p. 90 conta anche chi «casteth any Aspect» all'antiscion, p. 92 gli dà una natura: un
  predicato sul solo grado sarebbe mezza dottrina. Su 400 istanti del 2026 lo stesso grado
  capita in 120 figure, entro 1° in 223. Un predicato sarebbe una voce sua, da pp. 90-92
  intere. Nella bi-ruota non ci sono: lì ci sono i transiti.

## Le scuole occidentali

- **Le dignità occidentali: due colonne di default, le scuole a richiesta,
  e la riga moderna non è una scuola.** Il default, scelto il 18 ottobre
  2026 con la voce 19, sono i domicili tradizionali con esaltazione, esilio
  e caduta, la parte comune alle scuole antiche, e accanto i domicili
  moderni, mai fusi; triplicità, termini e facce solo nominando una scuola,
  intera. Il 30 ottobre 2026 il proprietario ha deciso che la riga
  «moderna» non diventa una scuola: Alan Leo, l'unico autore letto, non è
  coerente fra le edizioni (vedi `docs/esaminato.md`), e i domicili moderni restano
  la seconda colonna, com'erano. Nel Jyotisha il riferimento è Parashara;
  dove il BPHS lascia un buco o un autore moderno conta altrimenti entra
  Narasimha Rao, nominato e accanto.

- **La scuola di Valente si chiama `valente` e porta i termini di Pingree.**
  Scelto dal proprietario il 30 ottobre 2026, con la voce 19 e poi con la
  26. Un autore, come le altre scuole, e non «ellenistica»: Doroteo resta
  fuori finché non c'è un suo testo libero. I termini erano gli egizi di
  Robbins p. 96, perché in Kroll Ariete e Scorpione non si leggono; letta
  l'edizione critica di Pingree (1986, pp. 13-18, nella copia locale delle
  fonti), sono quelli che stampa lei: gli egizi in undici segni, con Ariete
  e Scorpione sanati dalla copia di Rhosus, e nella Bilancia i numeri di
  Valente (♄6 ☿5 ♃8 ♀7 ♂4), senza note in apparato.

- **La scuola di Bonatti ha le sue ricezioni, entro sei gradi, e non ha
  punteggio.** Scelto dal proprietario il 30 ottobre 2026, con la voce 19 e
  poi con la 26. La ricezione nasce da un'applicazione e chiede domicilio,
  esaltazione o due dignità minori (PDF pp. 167-168). L'applicazione è
  quella della definizione del cap. 4 (p. 158): il più leggero, nell'ordine
  delle sfere, con meno gradi nel suo segno del più pesante, per corpo,
  sestile, quadrato o trigono, e **sei gradi o meno**; non le orbite di p.
  159 («orbes amborum», di lettura incerta), e **non l'opposizione**, che il
  passo non nomina. Un fatto di posizione: il moto retrogrado non conta, e
  `corso.ts` non serve (`bonattiReceptionsOf` in `dignita-bonatti.ts`). Il
  5-4-5-3 del signore dell'anno non diventa un punteggio delle dignità. Il
  resto non era una scelta: le tavole sono quelle stampate, e nel Leone la
  tavola e il testo di Bonatti concordano. Le due sentenze di Alcabizio che
  Bonatti riferisce senza respingerle (p. 168: basta una dignità qualunque;
  il pianeta nella sua dignità dà forza a chi gli si congiunge) non entrano:
  sono di Alcabizio, e mescolarle farebbe un ibrido. Lo dice il commento a
  `bonattiReceptionsOf` (revisione del 15 novembre 2026).

- **La scuola di Tolomeo segue la tavola greca di Robbins com'è stampata.**
  Scelto dal proprietario il 29 ottobre 2026, con la voce 19. I termini
  sono quelli di p. 106 (cod. Vat. gr. 1453), non le seconde lezioni di
  Proclo né i termini di Lilly; nel Leone Giove primo, come la tavola,
  anche se il testo di p. 105 dà il segno a Saturno: correggerla col testo
  sarebbe una lezione nostra, e la riga della fonte lo dice. La scuola porta
  domicili, esaltazioni per segno, triangoli e termini; niente facce, esilio
  e punteggio. Le ricezioni restano quelle comuni: la definizione è di
  Lilly, e contarla sulle tavole di Tolomeo mescolerebbe le scuole.

- **Le orbite degli aspetti sono convenzioni nominate.** Greene (la
  predefinita di Astrodienst) per il tema e il cielo, con Leo (1928) e Lilly
  (1647, le *moieties*, dalla voce 17) in alternativa; Hand, 1°, per
  transiti, passaggi e incontri in cielo, l'unica
  tavola dei transiti con un autore. Deciso il 27 ottobre 2026 con la voce
  18, scegliendo come predefinita la più diffusa. Le orbite senza autore che
  c'erano prima (8/7/5 con +2° ai luminari; 2/1,5/1 nei transiti) sono
  uscite: erano un ibrido di Leo e Astrolog.

## Le tecniche del tema natale

Scelte del proprietario dal 5 dicembre 2026 (voci 66-73, 81, 84), ciascuna con la sua scuola
nominata. Il testo intero, con le pagine: `docs/archivio/decisioni-tecniche-fino-al-13-dicembre-2026.md`.

- **Rivoluzioni** (`rivoluzioni.ts`). Tropicali: solare di Lilly per anno, lunare di Morin dalla
  mezzanotte di un giorno. Luogo: di nascita se non se ne dà un altro, o dove il nativo si trova
  (Morin), sempre dichiarato. Le aggiunte di Lilly (⊗ p. 736, case incrociate p. 737, ritorni del
  cap. CLXXIII come archi) solo alla solare; il confronto di Morin (libro XXIII) solo chiesto per nome,
  mai con Lilly (voce 84). Senza ora nessuna casa. Senza sistema chiesto, tema e rivoluzione in
  Regiomontano (0.55.0); il tema natale da solo resta in Placido.
- **Rivoluzione siderale** (voce 73, 0.57.1): di Bradley (1948, cap. 2), si chiede con lo zodiaco
  siderale. Solo Fagan/Bradley (`AYANAMSA_NON_VALIDO` per gli altri); Campano senza sistema chiesto
  (p. 21); il luogo come le tropicali; niente aggiunte di Lilly o Morin, `returnSchool`,
  `dignitySchool`, profezioni o prompt. Lo scarto di 6' fra il punto vernale del 1948 e quello di
  Swiss Ephemeris non si corregge: nel ritorno si annulla.
- **Profezioni** (`profezioni.ts`): Lilly e Valente accanto; gli anni sono i ritorni del Sole (anche
  per Valente, dichiarato). Lilly: mese di 1/13 dell'anno; due signori dell'anno (p. 720) e accanto
  l'anno diviso di p. 727 (voce 81); ⊗ Asc + ☽ − ☉ sempre. Valente: Fortuna e Demone con le sue formule,
  Eros e Ananke fuori (espunti da Pingree); mese, giorno e ora di IV.28-29 alla lettera (voce 72);
  quattro angoli (IV.11); si danno tutti i punti, la scelta secondo la domanda non si fa. Sul sito
  sotto la rivoluzione solare.
- **Direzioni** (`direzioni.ts`, `promittori.ts`): le primarie di Lilly (Asc per oblique, MC per rette,
  p. 709; Sole e Luna no), solo dirette fino a 90°, quattro misure del tempo accanto (Tolomeo, Naibod,
  Magini, Placido); promittori dello speculum senza latitudine, termini al grado dopo la fine del
  precedente. **Secondarie e progressioni** di Placido (`placido.ts`): i cardini del cielo dell'istante,
  non l'arco solare; familiarità come archi senza soglia.
- **Relazioni** (`sinastria.ts`, `composito.ts`, `davison.ts`): scuole mai mescolate, nessun punteggio.
  Tolomeo per segno sui luminari; Davison con le sue orbite (3°, +2° coi luminari), cambiabili e
  dichiarate; composito di Hand (Koch di default, latitudine della residenza); tema di Davison del suo
  *Synastry* (1983, cap. 9) e nessuna variante senza autore.
- **I disegni delle relazioni** (voce 86, 0.58.1-0.59.0). Nessuno dei tre autori disegna una
  bi-ruota: Davison due ruote separate e tabelle (pp. 252-253, 266-267), Hand una ruota sola del
  composito (Figure 4, p. 18), Tolomeo niente. Il proprietario ha scelto la bi-ruota della sinastria
  (nostra, e detta tale: solo i dati di Davison, interaspetti e case dell'altro, il centro a scelta,
  niente Tolomeo), la ruota di Davison come una natale, la ruota del composito come Hand (orientata
  sulla cuspide della prima, sigle solo MC e IC, AC come punto, N e F oltre i 150° **anche per i
  corpi**, una serie di cuspidi), tre tool `draw_*`, i tre disegni nel prompt. Fuori i luminari di
  Tolomeo e le case dell'altro come disegno a sé.

## Il Jyotisha

- **L'astrologia vedica è congelata.** Scelto dal proprietario il 30 novembre
  2026, voce 57: non ha elementi per decidere sulle sue dottrine né per
  giudicare i difetti che si trovano, e le scelte le fa lui; il progetto si
  concentra sull'occidentale, e su Lilly. Contro la cancellazione (riprenderla
  da un tag dopo un anno costa più che tenerla compilata) e contro il lasciarla
  pubblicata con una dicitura. La 0.31.0 è l'ultima che la pubblica.
  *L'interruttore*: `DODICISEGNI_VEDICA=1`, uno solo; il sito lo legge alla
  build, CLI e server MCP all'avvio; il motore non lo guarda. *Le regole*:
  niente funzioni nuove né revisioni; si tocca solo se non compila o non
  passa le prove; le funzioni nuove non ci passano; non si chiedono al
  proprietario scelte di dottrina. *Per riaccenderla* prima si riprende la
  revisione da dove è ferma: letti contro le fonti `dignita-parashara.ts`,
  `maitri.ts`, `vimshopaka.ts`, `varga-buoni.ts`, `arudha.ts` e
  `arudha-graha.ts` (voce 49, riga 1f); non letti, o solo per l'aritmetica,
  `jyotisha.ts`, `dasha.ts`, `nakshatra.ts`, `stati.ts`, `varga.ts`,
  `hora.ts`, `drishti.ts`, `panchanga.ts` e `quadro-svg.ts`; aperto il quarto
  pada di Santhanam, vol. I, p. 295. *Se intralcia* il lavoro su Lilly si
  toglie, e resta il tag. Le scelte di dottrina fatte prima, le indagini e gli inciampi stanno in
  `docs/archivio/vedica.md`, e valgono per quando si riprende.

## Il motore e le risposte

- **La CLI rifiuta le opzioni che un comando non legge.** 0.36.0, 30 novembre 2026: ignorate
  davano la risposta a un'altra domanda (`--oraria 7 --date …` era la figura di adesso). La
  tavola è in `cli-opzioni.ts`.
- **Le avvertenze del tema stanno sotto i transiti**, ovunque, precedute da «Tema natale:»
  (`natalWarnings` nel JSON MCP): chi legge i transiti il tema non ce l'ha davanti. 0.35.0.

- **I transiti attivi non hanno un'interfaccia web, né un punteggio.**
  `find_active_transits`, `/api/transits/active` e `--attivi` servono agli
  agenti e alla riga di comando: la pagina e la tabella Svelte no. E nessun
  indice di intensità del periodo, che sarebbe un peso senza autore: si
  espongono i componenti (bordi, orbita ai bordi, perfezioni, avvicinamento
  massimo). Deciso con la voce 7.

- **Prima dell'ora unica l'ora non si corregge col meridiano del luogo: si
  dichiara.** Scelta del proprietario, 14 novembre 2026 (voce 42). Lo stesso
  scarto del database dei fusi è il tempo locale della città di riferimento
  oppure l'ora legale di un paese che ha adottato il tempo della capitale, e
  il runtime non dice quale; e un atto non dice quale orologio guardasse chi
  l'ha scritto. Il motore avverte e lascia l'ora com'è; chi vuole il tempo
  del luogo lo chiede per nome, con `clock` (voce 50, chiusa lo stesso
  giorno): tempo medio o tempo vero, accanto al fuso e non al suo posto.

- **Un elenco troppo lungo si rifiuta, non si tronca, e solo dove lo legge un
  agente.** Scelta del proprietario, 14 novembre 2026 (voce 43). Oltre
  `MAX_READABLE_ROWS` righe i tool MCP e il testo compatto delle rotte
  rispondono `RISPOSTA_TROPPO_LUNGA` con il modo di restringere: un elenco
  tagliato si legge come intero. Il JSON delle rotte non ha tetto, perché lo
  legge un programma (l'interfaccia, chi chiama in rete) e toglierglielo
  cambierebbe una risposta che oggi usa senza danno. Il numero, mille, è
  nostro: tiene la risposta sotto i centomila caratteri.

## Il pool e il server MCP

- **Il server MCP non ha un pool, e non gli serve**: è un processo per client,
  sul trasporto stdio, e non c'è nessun'altra richiesta da tenere in attesa.

- **I thread del pool web sono al massimo quattro, e la quinta richiesta
  pesante aspetta.** Sono uno meno dei nuclei, fino a quattro
  (`OPERAI`, `apps/web/src/lib/server/pool.ts`). Le due ragioni stanno nel
  commento lì sopra: uno meno dei nuclei perché il lavoro è tutto CPU e un
  nucleo resta al filo principale, che serve le richieste leggere; il tetto
  di quattro per la memoria, perché ogni thread carica la sua copia del
  motore e delle effemeridi. Va
  riguardato solo se la concorrenza sul sito pubblico diventa seria, e non da
  dentro il motore.

- **Un thread del pool non si termina mai a metà di un calcolo.**
  `worker.terminate()` mentre il thread è dentro `calc_ut` fa cadere l'intero
  processo con `FATAL ERROR: Error::ThrowAsJavaScriptException napi_throw`,
  dal modulo `sweph`: come scadenza o come annullamento è escluso. Chi se ne
  va mentre aspetta **in coda** ne esce (`request.signal`, primo argomento di
  `nelPool`); l'incarico già affidato a un thread finisce, e il risultato si
  butta. Per questo dopo una raffica di richieste abbandonate chi arriva
  aspetta ancora i lavori già in volo, al più uno per thread: misurato il 13
  novembre 2026, cinque secondi invece di ventiquattro.

- **La coda del pool tiene al più quattro incarichi per thread**
  (`CODA_MASSIMA`), e oltre si risponde 503 `SERVER_OCCUPATO` subito. Il
  numero è nostro e non viene da una misura del traffico: con i due secondi
  scarsi del lavoro più lungo, l'ultimo della coda aspetta una decina di
  secondi. Si riguarda con la concorrenza vera del sito.

## Il sito, la lingua e il progetto

Le ragioni e le alternative scartate: `docs/archivio/decisioni-sito-fino-al-13-dicembre-2026.md`.

- **Cloudflare davanti al sito, dichiarato; nessun log d'accesso** (voce 59). `/privacy` dice che
  Cloudflare vede le richieste in chiaro e che i rapporti NEL possono portare l'indirizzo coi
  parametri. Chi attiva un registro degli accessi cambia prima l'informativa.
- **Le tabelle larghe scorrono, nessuna colonna si nasconde** (voce 56): ogni colonna è una regola
  della scuola. Sopra gli 80rem la tabella si mostra intera.
- **La prosa del sito si rivede con la skill anti pattern AI**: pagine informative, README e testi
  visibili delle pagine di calcolo; fuori i documenti di lettura e le descrizioni MCP. Voce sobria e
  impersonale, niente prima persona; fatti, fonti, ancore e `<Meta>` non si toccano in una
  revisione di forma.
- **La terza modalità è «mutevole»** (voce 30): `Modality` è `cardinale | fisso | mutevole`, anche
  nel Jyotisha; «mobile» nei testi antichi vuol dire cardinale.
- **Il glossario è una pagina per famiglia** (`/glossario`, `tema`, `tempo`, `jyotisha`), e le
  parti indiane di `/metodo` sono pagine proprie (voce 8). Il glossario dice che cos'è un termine,
  `/metodo` con quale convenzione lo si calcola. Niente marcature FAQ.
- **Il dominio non entra nel codice**: lo dà `ORIGIN`, alla build (SvelteKit 3), e cambiarlo vuol
  dire rifare l'immagine. Il principale è `https://dodicisegni.it` senza `www` (voce 28); `www.` e
  `12segni.it` rinviano lì con percorso e query. `12segni` è il dominio di servizio e il nome breve
  sotto l'icona, non un secondo marchio.
- **L'ingresso è l'astrologia oraria** (0.29.0): `/` è l'oraria, il tema natale su `/natale`; i
  vecchi indirizzi rinviano con un 301 da `lib/rinvii.ts`, e le due pagine si distinguono da
  `house`. Ogni sezione si intitola col suo nome.
- **L'anteprima sociale è il sigillo** (`static/og.png`), uguale per tutte le pagine
  (`AnteprimaSociale.svelte`); la pagina d'errore senza `og:url` né canonico.
- **Il linter ha regole scelte una per una e nessun formattatore** (voce 9), che rifluirebbe i
  commenti mandati a capo a mano.
- **Il contatto del piè di pagina sta nel `.env`** (`CONTACT_EMAIL`, letto alla build, 0.42.4):
  senza, il piè di pagina non ne scrive; sul server accanto a `ORIGIN`.
- **Il fondo di un disegno lo sceglie chi lo mostra** (voce 64, 0.42.3): `background=none` o un
  esadecimale, per ruota, bi-ruota, figure di Lilly e corso; non per il quadro vedico
  (`FONDO_NON_VALIDO`), non nella CLI né in MCP. Cambia solo il fondo, e nessun controllo di
  contrasto.
- **`ruota` e `lettura` restano AGPL** (voce 34). Per riaprire la doppia licenza si ricontrolla
  che l'autore sia uno solo (`git shortlog -sne HEAD -- packages/ruota packages/lettura`).

## I prompt per un'AI

I documenti di `packages/lettura` e ciò che il prompt porta: si legge prima di toccare un prompt (voce
87). Il testo intero, con pagine e ragioni: `docs/archivio/decisioni-prompt-fino-al-13-dicembre-2026.md`
(e, per le scelte più vecchie, `decisioni-prompt-fino-all-11-dicembre-2026.md`).

- **Nessun tema rifiutato** (0.30.0): ogni documento ricorda che il sito non sostituisce medici,
  avvocati o consulenti, in una riga quando la lettura tocca quei temi. Vietati diagnosi, giorni e
  numeri fortunati, gioco; dalla 0.52.0 morti e malattie nominate, nemmeno attribuite.
- **Due registri** (voci 75-77). *Descrittivo* per il tema natale: simbolico, mai deterministico,
  niente «energie». *Attribuito* per il resto: solo il giudizio di una scuola che il motore calcola,
  con autore e pagina; «l'astrologia tradizionale» non è un autore. Le date solo dalla tavola.
  Elezione e Cielo senza prompt. I dati di un'altra persona: una riga accanto al pulsante.
- **Da dove vengono i dati** (voci 78 e 85, 0.48.0-0.58.0). `bloccoCollegamenti` porta versione,
  pagina, JSON e PNG, e dice che fa fede la tabella; `collegamenti.ts` di `lettura` compone gli
  indirizzi per il sito e per `--origine` della CLI, mai verso `localhost`, reti private o nomi di
  casa, e solo col tempo fissato (istante dell'oraria, anno o giorno della rivoluzione,
  `transitDate` e `from` dei transiti). La pagina solo dove la rilegge (`locationId`). Con più rotte,
  `dati` è un elenco nominato. Transiti: pagina, quattro rotte, bi-ruota. Relazioni: le cinque rotte
  dei dati e i tre disegni (bi-ruota della sinastria con I al centro, composito, Davison; voce 86,
  0.59.0), senza pagina. Rivoluzioni: pagina e JSON, nessun
  disegno finché una voce sua non dia una rotta al ritorno. In MCP le immagini si allegano.
  `robots.txt` apre le rotte di `ROTTE_DEL_PROMPT` (`seo.ts`) ai soli agenti su richiesta: aprirne
  un'altra muove la seconda cifra. Che un agente dia gli indirizzi a chi legge invece di aprirli va
  bene (il proprietario).
- **Rivoluzioni con Lilly, il predefinito** (voci 75, 81-83). `RIVOLUZIONI` riassume Christian
  Astrology pp. 652-741 con le pagine, cataloghi compresi (senza, il modello ricostruisce a memoria).
  Tavole sempre con la scuola di Lilly: tema, rivoluzione, con la solare le profezioni del giorno
  dopo il ritorno e, con l'ora, le direzioni dell'anno (quattro misure). Case quelle scelte, dette se
  non regiomontano. Nodi e stelle come promittori non calcolati, e niente date da loro. La lunare è
  descrittiva. In MCP ruota e figura di Lilly allegate.
- **Rivoluzioni con Morin, scelto per nome** (voci 84 e 80, 0.54.3), libro XXIII: il confronto delle
  due figure e niente di Lilly (né profezioni, né termini, né la sua ⊗, né la figura allegata);
  `RIVOLUZIONI_MORIN` giudica solare e lunare e vieta le date. Le direzioni di Morin e il resto
  dichiarato mancante sono la voce 87.
- **Relazioni** (voce 76, 0.54.1): Tolomeo IV.5, Davison (*Synastry*, pp. 297-299) e Hand (pp.
  33-37) separati; cataloghi non riassunti e vietati a memoria; niente punteggio né consiglio; i ruoli
  li dice chi scrive; con le orbite cambiate il giudizio di Davison non c'è. Cinque tavole.
- **Transiti** (voce 77, 0.54.2): Hand (*Planets in Transit*, pp. 3-32) e Lilly p. 741 separati;
  catalogo di Hand non riassunto; l'orbita della tavola non è di Hand e le finestre non sono durate;
  la precessione di pp. 29-30 non si corregge. Tema, quadro e passaggi di dodici mesi (tre sul sito
  oltre le mille righe); niente pulsante nel siderale.
