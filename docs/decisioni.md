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
  cinque gradi, «Not Combust» come stampato); i Nodi entro 5° (voce 93: p. 745 ne conta uno a 4°06').
- **L'ottava vale 2, come a p. 115** (voce 93), anche se a pp. 744-745 Lilly ne conta 4: dove un conto svolto lascia la
  tavola si segue la tavola, e una nota lo dice.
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
- **La frustrazione è solo per corpo, la traslazione segue p. 111** (voce 93, 0.80.0): frustra la congiunzione del
  più pesante con uno più pesante ancora (p. 112), qualunque sia l'incontro frustrato (p. 305); la separazione fra i
  significatori che p. 126 chiede alla traslazione è una nota quando manca, non un requisito.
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
  opposizione (p. 167 dice «a quocunque aspectu», e la nota lo dichiara) né moto retrogrado; nessun punteggio; le
  sentenze di Alcabizio fuori.
- **Tolomeo**: la tavola greca di Robbins (p. 106) com'è stampata, Giove primo nel Leone; niente
  facce, esilio e punteggio; le ricezioni restano quelle comuni.
- **Le orbite sono convenzioni nominate** (voce 18): Greene per tema e cielo, Leo e Lilly in
  alternativa; Hand, 1°, per transiti, passaggi e incontri. Le orbite senza autore sono uscite.

## Le tecniche del tema natale

Scelte del proprietario dal 5 dicembre 2026 (voci 66-73, 81, 84), ciascuna con la sua scuola
nominata. Il testo intero, con le pagine: `docs/archivio/decisioni-tecniche-fino-al-13-dicembre-2026.md`.

- **Rivoluzioni** (`rivoluzioni.ts`). Tropicali: solare di Lilly per anno, lunare di Morin dalla
  mezzanotte di un giorno. Luogo: di nascita se non se ne dà un altro, o dove il nativo si trova
  (Morin), sempre dichiarato. Le aggiunte di Lilly (⊗ p. 736, i signori delle case
  del radix con Giove e la ⊗ nelle case in cui stanno nella rivoluzione, pp. 737 e 783, coi cinque gradi di p. 33
  dalla 0.66.0, ritorni del cap. CLXXIII come archi) solo alla solare; il confronto di Morin (libro XXIII) solo chiesto per nome,
  mai con Lilly (voce 84). Senza ora nessuna casa. Senza sistema chiesto, tema e rivoluzione in
  Regiomontano (0.55.0); il tema natale da solo resta in Placido.
- **Morin** (*Astrologia Gallica*, voce 87, 0.82.0-0.88.0), sempre chiesto per nome e mai mescolato a Lilly. Il testo intero, con le
  pagine: `docs/archivio/decisioni-morin-25-dicembre-2026.md`.
  - *Direzioni* (`direzioni-morin.ts`, `morin-cielo.ts`): da un ritorno del Sole al seguente, con e senza latitudine sempre tutte e due,
    cuspidi di Regiomontano qualunque sistema abbia il tema; fra due pianeti una riga sola. Le revolutive (`revolutive-morin.ts`) solo
    a un istante chiesto e solo dirette. Niente stelle fisse.
  - *La solare in corso* sotto la lunare: il luogo del nativo **si chiede sempre** (scelta del proprietario); senza, un avviso e nessuna figura.
  - *Triplicità* (`triplicita-morin.ts`): la sua tavola (p. 343), sui cinque luoghi di p. 664, e il suo peregrino. Non è una
    `dignitySchool`. Chi prevalga e chi sia il signore **non si calcola**: Morin non dà pesi.
  - *Aspetti ai cinque luoghi* (`aspetti-morin.ts`, voce 97, 0.89.0): quelli che p. 664 chiede, dentro ciascuna figura, in `principalPlaces`. Al Sole
    e alla Luna i completi, agli angoli nell'orbe del solo pianeta (p. 367), i minori entro 2°. Alla Fortuna Morin non dà un orbe: vale la regola degli
    angoli, e la fonte lo dichiara. Restano componenti: nessun conto di chi sia più forte.
  - *Natura e amicizie* (voce 97, solo nel prompt): Sole, Luna e Mercurio benefici per influenza (XIII, p. 295); le coppie di XV.14 (p. 348) per la cosa a cui i due
    sono determinati, mai come tavola fissa, ed è per questo che il motore non le calcola; l'antiscio segue il pianeta (XVI.15, p. 369).
  - *Moto e Sole* (`stato-morin.ts`): un termine di combustione per pianeta; il moto è un numero, mai «veloce»; della Luna solo se
    precede o segue il Sole.
  - *Contatti* (`contacts` in `rivoluzioni.ts`): tutti i completi secondo gli orbi di virtù (p. 367); agli angoli l'orbe del
    pianeta; alle altre cuspidi le sole congiunzioni (p. 434). Gli incompleti non si elencano, e la fonte lo dice.
  - *Minori* (`minors`): semisestile e quinconce, solo entro 2° e a parte, per pianeti, Ascendente e Medio Cielo. Il quintile lo rifiuta
    (p. 353): la stella a cinque punte dei suoi esempi è il quinconce.
  - *Nel prompt soltanto*: il valore degli aspetti, le case (le malattie nella dodicesima, p. 389; viaggi e studi non sono suoi), i
    benefici e i malefici. L'ottava si legge per le ricchezze, perché la morte non si giudica.
- **Rivoluzione siderale** (voce 73, 0.57.1): di Bradley (1948, cap. 2), si chiede con lo zodiaco
  siderale. Solo Fagan/Bradley (`AYANAMSA_NON_VALIDO` per gli altri); Campano senza sistema chiesto
  (p. 21); il luogo come le tropicali; niente aggiunte di Lilly o Morin, `returnSchool`,
  `dignitySchool`, profezioni o prompt. Lo scarto di 6' fra il punto vernale del 1948 e quello di
  Swiss Ephemeris non si corregge: nel ritorno si annulla.
- **Profezioni** (`profezioni.ts`): Lilly e Valente accanto; gli anni sono i ritorni del Sole (anche
  per Valente, dichiarato). Lilly: mese di 1/13 dell'anno; due signori dell'anno (p. 720) e accanto
  l'anno diviso di p. 727 (voce 81); ⊗ Asc + ☽ − ☉ sempre. Valente: Fortuna e Demone con le sue formule,
  Eros e Ananke fuori (espunti da Pingree); mese, giorno e ora di IV.28-29 alla lettera (voce 72),
  che sono di Ermeia; accanto, mai fusi, i mesi e il giorno di Valente stesso e del «re» (V.4), e chi transita nei
  segni vuoti (IV.11 § 31), senza sostituire il signore (0.75.0, il proprietario);
  quattro angoli (IV.11); si danno tutti i punti, la scelta secondo la domanda non si fa. Sul sito
  sotto la rivoluzione solare.
- **Direzioni** (`direzioni.ts`, `promittori.ts`): le primarie di Lilly (Asc per oblique, MC per rette,
  p. 709; Sole e Luna no), solo dirette fino a 90°, quattro misure del tempo accanto (Tolomeo, Naibod,
  Magini, Placido); promittori dello speculum coi corpi dei Nodi (0.70.0) e la ⊗ (0.72.0, il proprietario; non nelle
  profezioni dirette) e senza latitudine, termini al grado dopo la fine del
  precedente; una cuspide si esclude se è l'angolo stesso, non per il numero (0.60.0). Oltre il circolo
  polare si dirigono i cardini della figura come sono, col Medio Cielo anche rovesciato, e un avviso lo dice
  (voce 94, 0.68.0, il proprietario): non il meridiano vero, che nella figura è la quarta, né un rifiuto.
- **Secondarie e progressioni** di Placido (`placido.ts`): i cardini del cielo dell'istante, non l'arco
  solare, e oltre il circolo polare quelli della figura, anche rovesciati (0.60.0); familiarità come archi
  senza soglia. Dalla 0.64.0 (voce 93), come negli esempi di Placido: la figura delle progressioni è il cielo
  dell'istante in cui la Luna arriva al luogo dei 32°30' per mese (p. 62); un luminare si confronta anche col
  proprio luogo natale, il Sole pure nelle secondarie (estensione nostra); il parallelo vale anche da parti
  opposte, distinto da `regions`.
- **Relazioni** (`sinastria.ts`, `composito.ts`, `davison.ts`): scuole mai mescolate, nessun punteggio.
  Tolomeo per segno, sui luminari (IV.5) e sui quattro luoghi dell'amicizia (IV.7, `amicizia.ts`, voce 96: gli
  omonimi fra loro, «i più» almeno tre su quattro, scambio nei due versi, 17° come limite, Fortuna sempre
  Asc + ☽ − ☉; fuori elevazione e tempi, dichiarati); Davison con le sue orbite (3°, +2° coi luminari), cambiabili e
  dichiarate; composito di Hand (Koch di default, latitudine della residenza; il siderale
  si rifiuta, come per Davison: scelto dal proprietario il 24 dicembre 2026); tema di Davison del suo
  *Synastry* (1983, cap. 9) e nessuna variante senza autore.
- **I disegni delle relazioni** (voce 86, 0.58.1-0.59.0). Nessuno dei tre autori disegna una
  bi-ruota: Davison due ruote separate e tabelle (pp. 252-253, 266-267), benché consigli l'anello esterno (p. 159), Hand una ruota sola del
  composito (Figure 4, p. 18), Tolomeo niente. Il proprietario ha scelto la bi-ruota della sinastria
  (nostra, e detta tale: solo i dati di Davison, interaspetti e case dell'altro, il centro a scelta,
  niente Tolomeo), la ruota di Davison come una natale, la ruota del composito come Hand (orientata
  sulla cuspide della prima, sigle solo MC e IC, AC come punto, N e F oltre i 150° **anche per i
  corpi**, una serie di cuspidi), tre tool `draw_*`, i tre disegni nel prompt. Fuori i luminari di
  Tolomeo e le case dell'altro come disegno a sé.

**Le elezioni: Ramesey** (27 dicembre 2026, voce 99). La fonte è *Astrologie Restored* (1653), libro III: è l'autore
inglese che dà le regole faccenda per faccenda, con la stessa dottrina di Lilly. La nascita vuole l'ora, come lui pretende
(p. 122). Il motore dice quali regole un momento non osserva e **non sceglie**: niente voti né classifica, che in Ramesey non
ci sono. Chi sceglie (dodicicase, un agente, chi legge) dichiara la sua regola. Fuori dall'elenco cure, cause, fine di un
rapporto, concepimento, prestiti e gioco.

## Il Jyotisha

Questa e le due sezioni seguenti in forma breve; ragioni e misure in
`docs/archivio/decisioni-vedica-motore-pool-fino-al-24-dicembre-2026.md`.

- **Congelata** dal 30 novembre 2026 (voce 57): il proprietario non ha elementi per deciderne le dottrine.
  Regole e interruttore in `CLAUDE.md`; la 0.31.0 è l'ultima che la pubblica. Se intralcia il lavoro su
  Lilly si toglie, e resta il tag. *Per riaccenderla* si riprende la revisione: letti contro le fonti
  `dignita-parashara.ts`, `maitri.ts`, `vimshopaka.ts`, `varga-buoni.ts`, `arudha.ts`, `arudha-graha.ts`; gli
  altri no; aperto il quarto pada di Santhanam, vol. I, p. 295. Le scelte di dottrina: `docs/archivio/vedica.md`.

## Il motore e le risposte

- **La CLI rifiuta le opzioni che un comando non legge** (0.36.0, `cli-opzioni.ts`): ignorate, davano la
  risposta a un'altra domanda.
- **Le avvertenze del tema stanno sotto i transiti**, ovunque, precedute da «Tema natale:»
  (`natalWarnings` nel JSON MCP; 0.35.0).
- **I transiti attivi non hanno interfaccia web né punteggio** (voce 7): servono agli agenti e alla CLI, e un
  indice d'intensità sarebbe un peso senza autore.
- **Prima dell'ora unica l'ora non si corregge col meridiano: si dichiara** (voce 42). Il motore avverte e
  lascia l'ora com'è; il tempo del luogo, medio o vero, si chiede per nome con `clock` (voce 50).
- **Un elenco troppo lungo si rifiuta, non si tronca, e solo dove lo legge un agente** (voce 43): oltre
  `MAX_READABLE_ROWS` (mille, numero nostro) MCP e testo compatto danno `RISPOSTA_TROPPO_LUNGA`; il JSON
  delle rotte non ha tetto.
- **Le effemeridi si prendono da un commit fissato, con l'impronta** (0.63.0, voce 95): da `master` due
  macchine davano istanti diversi. Aggiornarle (`COMMIT` e impronte in `download-ephe.mjs`) muove la seconda
  cifra, anche se il fascicolo canonico, con Moshier, non lo vede. `swisseph3` porta file `.se3`, che la
  libreria di oggi non legge.
- **Gli scarti si ordinano con `confrontaScarti`** (`math.ts`), non con una sottrazione: sotto il milionesimo
  sono pari, e resta l'ordine in cui sono stati trovati.

## Il pool e il server MCP

- **Il server MCP non ha un pool**: è un processo per client, su stdio.
- **I thread del pool web sono uno meno dei nuclei, al più quattro** (`OPERAI`, `pool.ts`), per la memoria:
  ciascuno carica motore ed effemeridi. Si riguarda solo con una concorrenza vera sul sito.
- **Un thread non si termina mai a metà di un calcolo**: `worker.terminate()` dentro `calc_ut` fa cadere
  l'intero processo. Chi se ne va esce dalla coda (`request.signal`); l'incarico già partito finisce e si butta.
- **La coda tiene al più quattro incarichi per thread** (`CODA_MASSIMA`, numero nostro); oltre, 503
  `SERVER_OCCUPATO` subito.
- **Negli argomenti dei prompt il vuoto vale assente** (0.61.0, `facoltativo` in `prompts.ts`); un valore
  sbagliato resta un errore.
- **Anche su `/api` il vuoto vale assente** (0.62.0), per ogni rotta: lo toglie l'hook (`togliVuoti` in
  `lib/server/vuoti.ts`), e una prova che chiama la `GET` direttamente non ci passa. Di un parametro ripetuto
  vale il primo.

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
- **Il menù è una fila da sinistra a distanza fissa, che va a capo da sola** (0.89.4). Scartati: distribuito da un margine all'altro,
  centrato, a colonne, una riga che scorre (nasconde sezioni), il pulsante che lo piega come in shipan: qui gli `h1` delle sezioni sono
  nascosti, e la voce sottolineata dice dove si è. Il pulsante si riapre con nove o dieci sezioni, e porta il nome di quella aperta.
- **La neve cade dal 21 dicembre al 6 gennaio, e comincia accesa** (0.89.1): `lib/stagione.ts`, sul fuso di Roma per tutti, date nel codice e
  non nell'ambiente. Neve e cielo stellato non stanno insieme; niente si salva nel browser, quindi un ricaricamento la riaccende.
- **Il cielo stellato è vero in tutto ciò che ha un nome** (0.89.6): stelle, dodici figure e nebulose dal catalogo della Swiss Ephemeris
  (`lib/stelle.ts`, scritto da `apps/web/scripts/build-stelle.mjs` e versionato), i pianeti da `/api/sky` senza parametri. Inventate solo la
  polvere, le nubi e la velocità. Sono le costellazioni e non i segni: un pianeta può stare in quella prima del suo segno, e non si
  corregge. Ofiuco c'è con le sue stelle ma senza figura né nome. Prima, fino alla 0.89.5, era un ornamento senza astronomia.
- **Le figure restano cambiando sezione, in memoria e basta** (voce 98): `lib/riposte.svelte.ts`, uno scomparto per sezione, mai
  `sessionStorage` né l'indirizzo, perché ci sono dati di nascita. Se altrove la nascita è cambiata la figura si rifà per quella
  nuova con le stesse convenzioni; il Cielo mai toccato torna ad adesso, quello scelto resta; la domanda dell'oraria resta. Un
  indirizzo coi parametri vince, salvo che sia quello da cui si era usciti. «Nuova» riparte dai predefiniti e lascia la nascita, che è
  di tutte le sezioni. Una sezione aperta per la prima volta non calcola da sé, anche con la nascita già scritta.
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
  non regiomontano. Stelle come promittori non calcolate, e niente date da loro. La lunare è
  descrittiva. In MCP ruota e figura di Lilly allegate. Le case delle profezioni (voce 93, 0.65.0): Ascendente
  e Luna nelle case del radix (cap. CLXIX, p. 815); Medio Cielo, Sole, ⊗ e segno della seconda alla lettera,
  il segno radicale nella figura della profezione (capp. CLXX-CLXXI, «shall come to ascend»).
- **Rivoluzioni con Morin, scelto per nome** (voci 84 e 80, 0.54.3), libro XXIII: il confronto delle
  due figure e niente di Lilly (né profezioni, né termini, né la sua ⊗, né la figura allegata);
  fra gli angoli solo le relazioni che le leggi 3 e 5-6 nominano, il sestile no (0.73.0, il proprietario);
  `RIVOLUZIONI_MORIN` giudica solare e lunare. Dalla 0.82.0 la solare porta le direzioni di Morin dell'anno, e il
  documento ammette solo le date scritte nelle tavole; dalla 0.83.0 anche la lunare, con la solare in corso. Il resto dichiarato mancante è la voce 87.
- **L'ora ignota** (voce 90, 0.61.0): ogni documento dice in LIMITI che cosa manca senza l'ora di nascita e
  che non si supplisce; quelli delle rivoluzioni nominano anche i punti che non si fanno e quelli che restano.
- **Relazioni** (voce 76, 0.54.1): Tolomeo IV.5, Davison (*Synastry*, pp. 297-299) e Hand (pp.
  33-37) separati; cataloghi non riassunti e vietati a memoria; niente punteggio né consiglio; i ruoli
  li dice chi scrive; con le orbite cambiate il giudizio di Davison non c'è. Cinque tavole.
- **Transiti** (voce 77, 0.54.2): Hand (*Planets in Transit*, pp. 3-32) e Lilly p. 741 separati;
  catalogo di Hand non riassunto; l'orbita della tavola non è una regola di Hand (il grado di p. 7 è la soglia di un
  calendario) e le finestre non sono durate; la precessione di p. 30 non si corregge. Tema, quadro e passaggi di dodici mesi (tre sul sito
  oltre le mille righe); niente pulsante nel siderale.
