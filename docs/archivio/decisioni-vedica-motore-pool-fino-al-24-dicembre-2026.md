# Decisioni su Jyotisha, motore e pool, per esteso

Il testo intero di tre sezioni di `docs/decisioni.md`, che dal 25 dicembre 2026 ne tiene la forma breve.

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
