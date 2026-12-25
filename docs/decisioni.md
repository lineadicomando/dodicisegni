# Decisioni prese, da non riaprire

Le scelte di dottrina e di progetto fatte dal proprietario, con la data, la
voce che le ha chieste e la ragione. Se una va cambiata, la cambia il
proprietario. Si legge solo la sezione di ciò che si tocca: `grep -n '^## '
docs/decisioni.md` dà le righe. I commenti del codice rimandano qui con
«`docs/decisioni.md`».

## L'oraria

Le letture di dettaglio stanno nel codice (`HORARY_LILLY_READINGS`, `LILLY_CONDITIONS_READINGS`). Qui
la forma breve; pagine, misure e alternative scartate in
`docs/archivio/decisioni-oraria-e-scuole-fino-al-13-dicembre-2026.md`.

- **Scuole a pacchetti, Lilly per prima** (voce 17). Un substrato neutro, il corso di `corso.ts`, e
  sopra le scuole intere e nominate (una nuova è un file accanto a `oraria-lilly.ts`). La casa del
  quesito è un input obbligatorio. Le considerazioni prima del giudizio sono predicati, mai un
  rifiuto. Niente sì o no né gradi in giorni: li fa chi legge, con `ORARIA`. Niente pool.
- **La Luna vuota guarda l'istante** (voce 58): vuota se adesso non applica a nessuno entro le metà
  delle orbite (p. 112, «forthwith»), senza chiedere che sia fuori dall'orbita di chi lascia.
- **Chi applica lo dice il moto reale** (`approaching`); i classificatori di Lilly usano il peso
  (p. 108).
- **La Luna cosignificatrice non proibisce** (p. 124): proibisce solo quando è uno dei due; resta
  traslatrice (p. 182).
- **La Parte di Fortuna segue la tavola di p. 145** (Asc + ☽ − ☉ di giorno e di notte, la casa coi
  cinque gradi, «Not Combust» come stampato).
- **Le condizioni di qualità di p. 125**: case buone quelle con punti positivi a p. 115 (non 6, 8,
  12); la congiunzione nella casa del grado in cui si compie; «have dignity» = non peregrino;
  «well dignified» e «strong» non si calcolano.
- **Il «malevolent Aspect» di p. 125** (voce 51) è il quadrato o l'opposizione di un terzo,
  perfezionato con uno dei due prima del loro aspetto; non la congiunzione con un malefico.
- **I raggi alle cuspidi** (voce 60): entro la metà dell'orbita del pianeta (p. 208), i sette alle
  dodici cuspidi e alla Fortuna, senza congiunzione.
- **Le ascensioni lunghe e brevi** (voci 61, 62, 65): un dato accanto all'aspetto, solo nei casi
  che Lilly nomina; non cambiano perfezioni e impedimenti. Contano i segni dove stanno i due, anche
  fuori segno. La classe è il segno contro la sfera retta (scelta del proprietario): a sud il
  rovescio di p. 92, dichiarato; all'equatore nessuna. Scartati Clavius e il semicerchio.
- **La finestra si chiude al cambio di segno** (voce 63); ciò che applica in orbita e si compie
  nel segno dopo sta in `beyondSign`, non è una perfezione; una stazione lo toglie (p. 111).
- **La collezione porta le condizioni di p. 446** come righe di qualità, nessuna la toglie.

## I disegni di Lilly

- **La figura di Lilly e il suo cartiglio** (voci 52, 63): la separazione più stretta in orbita e
  fino a due applicazioni in orbita, anche oltre il segno; se nessuna, «vac» con le prime due del
  segno (tornano 18 cartigli su 28). Vale anche per il natale con la scuola di Lilly, senza il corso
  della Luna. Significatori e casa evidenziati sono nostri; la scelta del disegno non sta
  nell'indirizzo.
- **La ruota dell'oraria porta la Fortuna delle condizioni** (p. 145; voce 79): una funzione sola,
  `ruotaOraria`, per pagina, rotta, tool, CLI e prompt.
- **La linea del corso** (voce 53) è nostra: scala per eventi comune a tutte le linee, verticale,
  tre separazioni e otto eventi per corpo; perfezioni e impedimenti dello stesso colore.
- **Gli antiscia si disegnano** (voce 54), senza dire quali «cadono su» qualcosa: un predicato
  sarebbe una voce sua, da pp. 90-92 intere. Non nella bi-ruota.

## Le scuole occidentali

- **Le dignità** (voce 19): di default i domicili tradizionali con esaltazione, esilio e caduta, e
  accanto i moderni, mai fusi; triplicità, termini e facce solo nominando una scuola. La riga
  moderna non è una scuola (Leo incoerente fra le edizioni).
- **`valente`** porta i termini dell'edizione di Pingree (1986, pp. 13-18); Doroteo fuori finché non
  c'è un suo testo libero.
- **Bonatti**: le sue ricezioni (pp. 167-168) da un'applicazione del cap. 4 entro sei gradi, senza
  opposizione né moto retrogrado; nessun punteggio; le sentenze di Alcabizio fuori.
- **Tolomeo**: la tavola greca di Robbins (p. 106) com'è stampata, Giove primo nel Leone; niente
  facce, esilio e punteggio; le ricezioni restano quelle comuni.
- **Le orbite sono convenzioni nominate** (voce 18): Greene per tema e cielo, Leo e Lilly in
  alternativa; Hand, 1°, per transiti, passaggi e incontri. Le orbite senza autore sono uscite.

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
  precedente; una cuspide si esclude se è l'angolo stesso, non per il numero (0.60.0). **Secondarie e progressioni** di Placido (`placido.ts`): i cardini del cielo dell'istante,
  non l'arco solare, e oltre il circolo polare quelli della figura, anche rovesciati (0.60.0); familiarità come archi senza soglia. Dal
  25 dicembre 2026 (voce 93, 0.64.0), come negli esempi di Placido: la figura delle progressioni è il cielo
  dell'istante in cui la Luna arriva al luogo dei 32°30' per mese (p. 62); un luminare si confronta anche col
  proprio luogo natale, il Sole pure nelle secondarie; il parallelo vale anche da parti opposte, e si distingue (`regions`).
- **Relazioni** (`sinastria.ts`, `composito.ts`, `davison.ts`): scuole mai mescolate, nessun punteggio.
  Tolomeo per segno sui luminari; Davison con le sue orbite (3°, +2° coi luminari), cambiabili e
  dichiarate; composito di Hand (Koch di default, latitudine della residenza; il siderale
  si rifiuta, come per Davison: scelto dal proprietario il 24 dicembre 2026); tema di Davison del suo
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

- **Le effemeridi si prendono da un commit fissato, con l'impronta.** 0.63.0, 24 dicembre 2026 (voce 95):
  Astrodienst le ripubblica con lo stesso nome, e da `master` due macchine davano istanti diversi. Aggiornarle è
  una scelta: si cambiano `COMMIT` e le impronte in `download-ephe.mjs`, e muove la seconda cifra anche se il
  fascicolo canonico, che gira con Moshier, non lo vede. Il successore, `swisseph3`, porta file `.se3`, che la
  libreria di oggi non legge.
- **Gli scarti si ordinano con `confrontaScarti`** (`math.ts`), non con una sottrazione: sotto il milionesimo
  sono pari, e resta l'ordine in cui sono stati trovati.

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

- **Negli argomenti dei prompt il vuoto vale assente** (0.61.0): i client mandano `""` per i campi lasciati
  bianchi. La regola sta in un punto, `facoltativo` in `prompts.ts`; un valore sbagliato resta un errore.
- **Anche su `/api` il vuoto vale assente** (0.62.0), per ogni rotta: lo toglie l'hook (`togliVuoti` in
  `lib/server/vuoti.ts`) prima che la rotta legga. Una prova che chiama la `GET` direttamente non ci passa. Di
  un parametro ripetuto vale il primo.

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
  0.59.0), senza pagina. Rivoluzioni: pagina e JSON, che con la solare di Lilly si dice senza profezioni né direzioni
  (0.61.0, il proprietario: si precisa la frase, nessuna rotta in più), nessun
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
- **L'ora ignota** (voce 90, 0.61.0): ogni documento dice in LIMITI che cosa manca senza l'ora di nascita e
  che non si supplisce; quelli delle rivoluzioni nominano anche i punti che non si fanno e quelli che restano.
- **Relazioni** (voce 76, 0.54.1): Tolomeo IV.5, Davison (*Synastry*, pp. 297-299) e Hand (pp.
  33-37) separati; cataloghi non riassunti e vietati a memoria; niente punteggio né consiglio; i ruoli
  li dice chi scrive; con le orbite cambiate il giudizio di Davison non c'è. Cinque tavole.
- **Transiti** (voce 77, 0.54.2): Hand (*Planets in Transit*, pp. 3-32) e Lilly p. 741 separati;
  catalogo di Hand non riassunto; l'orbita della tavola non è di Hand e le finestre non sono durate;
  la precessione di pp. 29-30 non si corregge. Tema, quadro e passaggi di dodici mesi (tre sul sito
  oltre le mille righe); niente pulsante nel siderale.
