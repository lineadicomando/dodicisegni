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

Scelte dal proprietario il 5-6 dicembre 2026 (voci 66-73, per dodicicase), ciascuna con la sua scuola
nominata; pagine e prove nel codice e in `docs/storia.md`.

- **Rivoluzioni** (`rivoluzioni.ts`): tropicali. Solare di Lilly per anno, lunare di Morin dalla
  mezzanotte di un giorno. Il luogo: di nascita (uso comune) se non se ne dà un altro, o dove il nativo
  si trova (Morin), sempre dichiarato. Le aggiunte di Lilly (⊗ di p. 736, case incrociate di p. 737,
  ritorni del cap. CLXXIII come archi senza soglia) solo alla solare; quelle di Morin (il confronto
  del libro XXIII) alla solare e alla lunare, solo chieste per nome e mai insieme a quelle di Lilly
  (voce 84). Senza ora, nessuna casa. La siderale aspetta un autore (73).
- **Profezioni** (`profezioni.ts`): Lilly e Valente accanto. Gli anni sono i ritorni del Sole passati
  (vale anche per Valente, che non lo dice: dichiarato); il mese di Lilly è 1/13 dell'anno fra i due
  ritorni, e il tredicesimo ha il segno del primo; due signori dell'anno da 15° del segno; ⊗ di Lilly
  Asc + ☽ − ☉ sempre (p. 144). In Valente niente lotti finché non se ne leggono le formule (72); gli
  angoli sono quattro (IV.11, p. 175), Discendente e Fondo Cielo i segni opposti ad Ascendente e Medio
  Cielo (il Medio Cielo per grado, come prima); la scelta del punto secondo la domanda (rr. 34-37) non
  si fa: si danno tutti.
  Sul sito stanno sotto la rivoluzione solare.
- **Direzioni** (`direzioni.ts`, `promittori.ts`, `placido.ts`): le primarie di Lilly come lui le
  insegna, Ascendente per ascensioni oblique e Medio Cielo per rette (p. 709); Sole e Luna no (pp.
  651-652). Solo dirette, fino a 90°. Quattro misure del tempo accanto, mai una sola: Tolomeo, Naibod,
  Magini e Placido. Promittori dello speculum, senza latitudine, aspetti tolemaici; i termini al grado
  dopo la fine del precedente (pp. 510, 515, 709), una regola per direzioni e profezioni dirette,
  diversa da quella delle dignità. Obliquità media IAU 1980; date in anni di 365¼ giorni.
  Le secondarie e le progressioni sono di Placido: i cardini del cielo dell'istante (pp. 66-67), non
  l'arco solare dei moderni; una lunazione per anno per le progressioni; le familiarità come archi e
  istanti senza soglia (Placido non dà orbite); l'anno di vita è l'anno tropico. La pagina mostra
  quelle entro un anno, la rotta tutte.
- **Relazioni** (`sinastria.ts`, `composito.ts`, sezione `/relazioni`): due scuole di sinastria e un
  composito, mai mescolati. Tolomeo per segno sulle quattro coppie di luminari (l'«exchange» letto con
  Robbins), senza presumere il marito; Davison con le sue orbite, predefinite 3°, +2° coi luminari,
  1°30' ai suoi minori, che chi consulta cambia e la risposta dichiara; nessun punteggio di
  compatibilità. Il composito è di Hand, con la sua preferenza su Mercurio e Venere e le case alla
  latitudine geocentrica della residenza (Koch di default). Il tema di Davison (`davison.ts`) è quello del
  suo *Synastry* (1983, cap. 9) e basta: istante medio, coordinate in media aritmetica, ora corretta sul
  punto medio dei Medi Cieli natali (il più vicino al Medio Cielo dell'istante medio), Placido, ora in
  tempo medio locale; con un'ora ignota niente correzione né case. Le altre varianti dichiarate da
  Astrodienst (senza correzione, punto medio sferico, luogo di riferimento) non hanno un autore e non
  entrano. La prova sta sulle ruote del libro, non sull'«1.44 a.m. L.M.T.» di p. 248, che è l'ora prima
  della correzione.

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

- **Cloudflare resta davanti al sito e si dichiara; i log non si attivano.**
  Scelte del proprietario, 30 novembre 2026 (voce 59). Cloudflare serve a non
  esporre il server, e `/privacy` dice che vede le richieste in chiaro, dati di
  nascita compresi. I rapporti d'errore NEL restano accesi e si dichiarano
  (prima si era detto di spegnerli): possono portare l'indirizzo coi parametri,
  anche per una risposta 400, e il testo lo dice. Il testo segue il server com'è,
  senza registro degli accessi: chi ne attiva uno cambia prima l'informativa. Il
  proprietario l'ha riletto lo stesso giorno.

- **Le tabelle larghe scorrono da sole, e nessuna colonna si nasconde.** Scelto dal
  proprietario il 30 novembre 2026 (voce 56): in una tabella di dignità ogni colonna è una
  regola della scuola. Solo la distribuzione abbrevia le intestazioni, alla vista. Sopra
  gli 80rem la tabella si mostra intera, anche oltre la colonna: il margine le basta.

- **La prosa del sito si rivede con la skill di scrittura italiana anti
  pattern AI, senza «anima» decorativa.** Chiesto dal proprietario il 30
  ottobre 2026, senza calibrare una voce d'autore: perimetro le pagine
  informative, il README e i testi visibili delle pagine di calcolo; fuori i
  documenti di lettura e le descrizioni MCP, che leggono le AI. Si tolgono le
  negazioni che smentiscono un equivoco che il lettore non ha, le chiuse a
  effetto che ripetono il paragrafo, le ripetizioni; restano le negazioni
  che correggono un equivoco reale («due zodiaci non sono due astronomie»)
  e le frasi che enunciano i principi del sito. Niente prima persona, niente
  aneddoti: la voce è sobria e impersonale («il sito», «il motore»). Fatti,
  fonti, link, ancore, tavole e `<Meta>` non si toccano in una revisione di
  forma. Il lavoro è in `750708f`.

- **La terza modalità è «mutevole», e «mobile» non nomina nessuna
  modalità.** Scelto dal proprietario il 30 ottobre 2026, voce 30. Per il
  greco, il latino, Lilly (p. 88), il sanscrito (*cara*) e la scuola di
  Bezza i «mobili» sono i cardinali, mentre la divulgazione italiana di oggi
  chiama così Gemelli, Vergine, Sagittario e Pesci: la parola diceva le due
  cose anche nel repo. `Modality` è `cardinale | fisso | mutevole`, e il
  Jyotisha usa le stesse parole (*cara* cardinale, *sthira* fisso,
  *dvisvabhāva* mutevole; la nota è in testa a `varga.ts`). «Mutevole» e non
  «comune» perché è la parola che la divulgazione mette accanto a «mobile»;
  il glossario dice i nomi antichi. Le fonti sono in
  `texts/occidentale/modalita-nomi-italiani-2026`.

- **Il glossario è una pagina per famiglia, e le parti indiane di `/metodo`
  sono pagine proprie.** Scelto dal proprietario il 28 ottobre 2026, con la
  voce 8: `/glossario` più `tema`, `tempo` e `jyotisha`; `/metodo/nakshatra`,
  `dasha`, `varga`, `drishti` e `panchanga`. Il glossario dice che cos'è un
  termine e rimanda, `/metodo` dichiara con quale convenzione lo si calcola: il
  taglio è scritto in testa a
  `apps/web/src/routes/(informativa)/glossario/jyotisha/+page.svelte`. Niente
  marcature FAQ, per la ragione scritta sopra `strutturati` in `Meta.svelte`;
  i cappelli delle sezioni restano come sono.

- **Il dominio non entra nel codice.** `Meta.svelte` compone gli indirizzi da
  `page.url.origin`, e in produzione è `ORIGIN` a dirlo: il cambio di dominio è
  configurazione. Da SvelteKit 3 è configurazione della build e non
  dell'avvio, perché `paths.origin` finisce nel server compilato: cambiare
  dominio vuol dire rifare la build, o l'immagine. Scelto il 18 ottobre 2026
  contro l'alternativa degli header del proxy (`PROTOCOL_HEADER`,
  `HOST_HEADER`), che avrebbe lasciato l'immagine indipendente dal dominio ma
  appesa alla configurazione del proxy.

- **Il dominio principale è `https://dodicisegni.it`, senza `www`.** Scelto
  dal proprietario il 30 ottobre 2026, con la voce 28. Coincide col nome del
  sito (`SITE_NAME`), quello che Google mostra accanto all'indirizzo; una parola
  chiave nel dominio non pesa sul posizionamento, e `12segni` resta il nome
  breve e il dominio di servizio (la riga qui sotto). Senza `www` perché è
  più corto e il sito non ha cookie da separare. `www.dodicisegni.it`,
  `12segni.it` e `www.12segni.it` reindirizzano lì, con percorso e query,
  così chi sente «dodici segni» e scrive `12segni` arriva lo stesso.

- **`12segni` non è un secondo marchio.** È il dominio di servizio e il nome
  breve sotto l'icona, dove sette caratteri sono il tetto. Nella prosa il nome
  è uno solo.

- **L'ingresso del sito è l'astrologia oraria.** Scelto dal proprietario il
  27 novembre 2026 (0.29.0). `/` è l'oraria, prima voce del menù col nome
  «Astrologia oraria» (minuscola come «Tema natale»); il tema natale è su
  `/natale`. I collegamenti vecchi non si rompono: `lib/rinvii.ts`, chiamato
  da `hooks.server.ts`, manda con un 301 `/?date=…` senza `house` (un tema
  natale condiviso col «Copia link») a `/natale`, e `/oraria` a `/`. Le due
  pagine si distinguono da `house`, che un'oraria completa porta sempre e un
  tema natale mai. Slogan e descrizione del sito (`lib/project.ts`) aprono
  con l'oraria; nello slogan «vedica» e non «Jyotisha», perché lo capisce
  chi non è del mestiere. Ogni sezione, ingresso compreso, si intitola col
  suo nome: `SITE_TAGLINE` non è più un titolo, solo lo `slogan` dei dati
  strutturati.

- **L'anteprima sociale è il sigillo, uguale per tutte le pagine.** Scelto dal
  proprietario il 27 novembre 2026 (0.29.1), fra il sigillo senza scritte di
  oggi (`static/og.png`) e il marchio intero con ☉ ☽ e il nome, che avrebbe
  chiesto glifi e testo convertiti in tracciati (la build Docker non ha
  font, `scripts/build-icons.mjs`). I tag stanno in
  `components/AnteprimaSociale.svelte`, usato da `Meta` e dalla pagina
  d'errore; quest'ultima senza `og:url` né canonico.

- **Il linter ha regole e nessun formattatore.** ESLint con typescript-eslint
  e eslint-plugin-svelte, regole scelte una per una e nessun preset acceso in
  blocco (`eslint.config.js` dice perché ciascuna). Un formattatore
  rifluirebbe la prosa dei commenti, che è mandata a capo a mano. Deciso il
  27 ottobre 2026, con la voce 9.

- **Il contatto del piè di pagina sta nel `.env`, non nel codice.** Chiesto dal proprietario il
  5 dicembre 2026 (0.42.4): `CONTACT_EMAIL`, letto alla build da `vite.config.ts`, dall'ambiente
  o dal `.env` della radice, lo stesso di docker compose, che lo passa come argomento della
  build. È di chi gestisce l'istanza, come `REPOSITORY_URL`: senza, il piè di pagina non ne
  scrive nessuno, e un valore che non è un indirizzo ferma la build. Sul server va nel `.env`
  di `/srv/dodicisegni`, accanto a `ORIGIN`.

- **Il fondo di un disegno lo può scegliere chi lo mostra.** Voce 64 (0.42.3), chiesta dal
  proprietario per dodicicase il 5 dicembre 2026. `background=none` toglie il rettangolo,
  `background=<esadecimale>` lo dipinge di quel colore; senza, resta quello del tema. Vale
  per la ruota, la bi-ruota, le due figure di Lilly e il corso, e non per il quadro vedico,
  che è congelato e lo rifiuta (`FONDO_NON_VALIDO`). Cambia solo il fondo, coi tasselli che
  staccano un segno dalle linee: i colori dei glifi restano quelli del tema. Un colore
  lontano dal tema si accetta, e la rotta dice che può spegnere i glifi; un controllo del
  contrasto deciderebbe per chi mostra il disegno. Senza fondo, i tasselli restano del
  colore `sfondo` del tema. La CLI e i tool MCP non hanno il parametro: un agente e un file
  salvato non hanno una pagina sotto.

- **`ruota` e `lettura` restano AGPL, come tutto il repo.** Scelta del
  proprietario, 14 novembre 2026 (voce 34). La doppia licenza serviva a
  dodicicase, allora fermo. Se si riapre la questione, la condizione che la rendeva
  possibile va ricontrollata: un solo autore su quei pacchetti
  (`git shortlog -sne HEAD -- packages/ruota packages/lettura`).

## I prompt per un'AI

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
