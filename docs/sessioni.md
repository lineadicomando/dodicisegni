# Le sessioni

Una voce per sessione di lavoro, in ordine di tempo: che cosa si è chiuso,
le scelte prese strada facendo e le misure fatte. **Non si legge intero**: si
cerca per numero di voce, per versione o per parola. Le scelte che restano
valide stanno in `docs/decisioni.md`, le tavole delle voci chiuse e delle
versioni in `docs/storia.md`. Le più vecchie in `docs/archivio/`:
`sessioni-fino-al-14-novembre-2026.md` (voci 5, 25, 26, 35–48 e 50),
`sessioni-voce-49-riga-1.md` (14 e 15 novembre, voci 49 e 51),
`sessioni-27-30-novembre-2026.md` (voce 33, dalla 0.29.0 alla 0.30.0) e
`sessioni-30-novembre-2026.md` (voci 52, 53, 49 riga 1f e 57, dalla 0.30.1
alla 0.32.0).

- **30 novembre 2026, voce 49, riga 2.** `corso.ts`, `aspects.ts`, `orbite.ts`
  e `distribution.ts`, con pp. 107-112 di Lilly rilette sulle immagini. Tre
  difetti, tutti in 0.33.0. (1) `applying` provava un passo avanti nel tempo,
  che vicino all'esatto lo scavalcava: su 350 istanti a 3 e 20 minuti prima di
  un aspetto di inizio 2026, 200 davano «separativo». Ora è la derivata. (2) Il
  corso chiesto al minuto di un ingresso (quello che il corso stesso stampa)
  sbagliava l'ingresso o l'uscita in 59 casi su 60: gli istanti sono al minuto,
  e a decidere ora è il segno del corpo. L'aspetto del minuto stesso resta fra
  gli eventi. (3) Nella vuota di Lilly contava anche l'aspetto portato da un
  pianeta più leggero, contro p. 108: un pianeta lento non era vuoto finché la
  Luna gli passava. Il peso decide, come nel resto della scuola
  (`docs/decisioni.md`). Per la Luna non cambia niente. Nello stesso verdetto,
  dalla libreria, entravano i corpi oltre i sette nominati da chi chiama e ne
  uscivano i sette non nominati. Minori, solo dalla libreria: con orbite
  sostituite che si sovrappongono vince l'aspetto più stretto, e `overridden`
  non elenca le chiavi `undefined`. A posto: le due colonne di p. 107, Leo
  p. 47 (sulla trascrizione), la tavola di Greene (sulla copia di
  Astrodienst), la distribuzione (provata anche nel siderale). Le prove nuove
  guardate cadere sul codice di prima. Il fascicolo canonico cambia nel solo
  testo della regola. Aperta la voce 58: gli esempi svolti (pp. 165, 385, 439)
  non stanno tutti con la lettura del motore.
- **30 novembre 2026, voce 58.** La Luna vuota di Lilly guarda l'istante
  (0.34.0), aperta e chiusa. La scelta, proposta con gli esempi e la misura, è
  del proprietario (`docs/decisioni.md`, *L'oraria*). Resta `applyingAtExit`,
  che non entra più nel verdetto: lo usa il cartiglio, che non cambia.
  Provata sulle undici figure datate di Lilly, sulla riga di comando e sulla
  pagina Oraria nel browser. Prima, pubblicata la 0.33.0.
- **30 novembre 2026, documenti.** Revisione chiesta dal proprietario dopo la
  0.34.0. Ciò che serve solo alla vedica è in `docs/archivio/vedica.md`;
  archiviate le versioni fino alla 0.32.0 e le sessioni fino alla voce 57;
  accorciati `CLAUDE.md`, `TODO.md` e la voce 49.
- **30 novembre 2026, voce 49, riga 3.** `format.ts` per intero (le tabelle
  vediche, congelate, no), confrontato campo per campo con `types.ts` e coi
  chiamanti (rotte, tool MCP, CLI). I difetti, riprodotti e corretti nella
  0.35.0: (1) passaggi e incontri senza righe perdevano le avvertenze, anche
  quella che il corpo non era calcolabile; (2) i transiti, i passaggi e gli
  attivi tacevano le avvertenze del tema (una nascita alle 2:30 del 29 settembre
  1985, ambigua di un'ora, non ne dava nessuna), e il JSON MCP di passaggi e
  attivi non le aveva: ora `natalWarnings`; (3) l'elezione senza ore taceva i
  vuoti, e col filtro diceva «nessuna ora calcolabile» (23 giorni su 324 del
  2026 con le sole ore della Luna); (4) `find_sky_events` con `include` scriveva
  «nessuna in questo arco» per l'elenco non chiesto; (5) gli ingressi siderali
  non si distinguevano dai tropicali; (6) lo scarto `UTC+00:60` per 288 centesimi
  di grado di longitudine su 36.001, e i secondi dei tempi medi persi; (7) le
  ore del corso senza fuso, e oltre il cambio dell'ora legale ambigue; (8) il
  nome grezzo (`nodo-nord`) di un transitante che manca nel tema; (9) senza
  l'ora «Case: placidus», e senza il luogo un «senza l'ora» falso nelle scuole.
  L'ingresso fra gli eventi di un modo dell'oraria dice il segno. La descrizione
  di `compute_natal_chart` prometteva «gli stessi dati» del JSON: latitudine,
  distanza, velocità, Vertex e i punti contati nella distribuzione stanno solo
  lì, e ora lo dice. Lasciati: `separations` del corso (la tabella dà l'ultima)
  e, nel JSON di `find_sky_events`, la lista vuota dell'elenco non chiesto, che
  chi ha scritto `include` sa leggere. Le 15 prove di `format.test.ts` sui
  difetti guardate cadere sul codice di prima; il fascicolo canonico non cambia,
  e la cifra è la seconda perché cambia `format=compact`.
- **30 novembre 2026, voce 49, riga 6.** `glyphs.ts` e `types.ts` di `ruota`:
  nessun difetto. Confrontati col motore nomi, segni, elementi, modalità e
  aspetti maggiori; `signOfLongitude` uguale a `signOf` su 200.000 longitudini e
  ai confini; colori uguali in `app.css` e nelle palette, e sopra 4,5:1;
  `tipi.test.ts` fa cadere il typecheck con un corpo o un aspetto in più. Quei
  confronti ora sono prove (`tipi.test.ts`, e `palette.test.ts` in `web`,
  guardata cadere). `⚺`, `⚻` e `⚼` mancano in DejaVu Sans: nessun disegno li
  usa, e il commento, che diceva il contrario, lo dice. I tre disegni PNG di
  produzione guardati interi: ruota, figura e corso hanno tutti i glifi.
- **30 novembre 2026, voce 49, riga 9.** Letture sul server (`agent.cmdln.it`,
  solo conteggi nei log) e richieste con una data di prova, 1901-02-03: non
  compare nei log di Caddy né in quelli dei tre container, e in nessuna riga di
  dodicisegni c'è `date=`. Ma l'informativa non corrisponde al server: voce 59.
  Dietro Cloudflare: le risposte di `/api` non si conservano (`DYNAMIC`),
  `cache-control` e le intestazioni arrivano intatti, i rinvii sono un salto
  solo. Un difetto: Cloudflare tiene `/service-worker.js` quattro ore, e tre
  quarti d'ora dopo il rilascio dava quello della build prima, che precarica 20
  file non più attuali, cinque già 404: non si installa. Ora l'indirizzo porta
  la build (`+layout.svelte`), provato in Chrome sul server compilato: si
  installa, e la registrazione è una sola. GeoNames, da un server locale e con
  la cache a parte: pagina HTML, risposta vuota o troncata al posto di un
  `.txt` si rifiutano e in cache non resta niente, una cache guasta si
  riscarica, e l'importazione intera dà le righe del database in uso (235.073
  località, 1.217.417 nomi). Un difetto minore: una pagina HTML al posto di uno
  zip entrava in cache, e l'errore arrivava dopo aver scaricato i 190 MB
  successivi; ora si guarda subito. Nessuna versione.
- **30 novembre 2026, voce 59.** Aperta e chiusa (0.35.1). Le scelte sono del
  proprietario (`docs/decisioni.md`, *Il sito*). `/privacy` e il README riscritti
  sulla configurazione attiva: 576 righe del registro degli errori di tutto il
  server, coi soli campi dichiarati e nessun indirizzo coi parametri. Le
  affermazioni su Cloudflare dalle sue pagine, lette quel giorno: accordo sul
  trattamento 6.4 del 3 aprile 2026, informativa del 4 novembre 2025, Trust Hub
  per l'inclusione dell'accordo nel contratto self-service. Non controllati: la
  certificazione sul sito del Data Privacy Framework (il testo dice «dichiara») e
  se i rapporti NEL portino i parametri.
- **30 novembre 2026, dopo la voce 59.** Il proprietario tiene i rapporti
  d'errore NEL: dichiarati in `/privacy` (0.35.2). Dalla specifica del W3C
  (bozza del 2 novembre 2026): l'indirizzo perde percorso e parametri solo nelle
  fasi `dns` e `connection`, le risposte 4xx e 5xx contano come fallimenti, e
  senza `failure_fraction` si mandano tutti. Non provato in un browser.
- **30 novembre 2026, voce 49, riga 4.** `cli.ts`, `index.ts` e i commenti di
  `types.ts` (non le parti vediche). Corretti nella 0.36.0, riprodotti prima:
  (1) le opzioni che un comando non legge si ignoravano: `--sky` e `--oraria`
  con `--date` e `--time` davano l'adesso, l'oraria taceva `--houses` e
  `--zodiaco`, `--passages --svg` finiva bene senza il file. Ora una tavola
  (`cli-opzioni.ts`) dice che cosa legge ciascuno, e il resto si rifiuta; le
  opzioni vediche hanno i controlli di prima. (2) `--lon -74` era un errore:
  nessun luogo a Ovest o a Sud senza `=`. (3) `--time ""` dava un tema senza
  ora, `--lat " "` l'equatore. (4) Una traccia invece di un messaggio per
  l'opzione sconosciuta, la data storta di `--from`, il file che non si scrive e
  `| head`. La CLI non aveva prove sue: `cli.test.ts`. In `types.ts` tre commenti
  falsi (l'altitudine, l'orbita dei transiti attivi, la durata della Luna vuota)
  e uno incompleto (`LillyScoreRow`). La durata era falsa anche su `/metodo`: su
  1497 vuoti dei giorni 1-28 di ogni mese, 2020-2029, 49 passano il giorno e
  mezzo, il più lungo 3606 minuti. In `index.ts` mancava `LillyFortuneConditions`.
  Molti export non li usa nessun pacchetto: sono la libreria, e restano. Lasciato:
  un tetto a `--larghezza`, che è la macchina di chi la chiede.
- **30 novembre 2026, voce 49, riga 5.** Le tabelle Svelte non vediche, le cinque
  pagine, `ChartWheel`, `ChartSettings`, `BirthForm`, `MomentFields`,
  `LocationSearch`, `esporta.ts`, `cielo.ts`, `+error.svelte`, `/metodo` e
  `/privacy`, poi in Chrome sul server compilato. Corretti nella 0.37.0:
  (1) l'oraria restava **vuota** quando un'avvertenza compariva due volte
  (un'ora ambigua o inesistente, i tempi medi, Moshier: `horary.warnings`
  contiene già quelle della figura, e la chiave dell'elenco è il testo);
  (2) le ore di passaggi, incontri, ingressi e Luna vuota passavano dal fuso del
  browser: la Luna vuota di Tokyo, vista da Roma, usciva otto ore prima accanto
  a ore planetarie di Tokyo; (3) i transiti e il confronto dell'elezione
  tacevano le avvertenze del tema, passaggi e calendario le proprie; (4) il
  calendario siderale ignorava l'ayanamsa scelto; (5) passaggi e calendario si
  componevano dal modulo e non dal quadro a schermo, e una ricerca in volo
  finiva sotto il quadro dopo; lo stesso per il prompt dell'oraria e gli
  indirizzi; (6) «adesso» con un luogo del transito riportava il fuso del
  browser; (7) `-0°30'` diventava positivo, e una longitudine passava per
  latitudine; (8) il prompt tropicale si copiava sotto un tema siderale, che la
  CLI rifiuta; (9) il filtro dell'elezione senza ore dava la colpa ai poli;
  (10) promesse di `/metodo` non mantenute: la formula della Fortuna accanto al
  punto (non era nemmeno nel JSON: `PartOfFortune.formula`), l'equazione del
  tempo accanto all'ora, le orbite sotto ogni elenco, il sistema di case col
  tema; e due frasi corrette (Lilith e Chirone «su richiesta», la Luna di Lilly
  «più stretta»). Provati a mano i resti delle voci 45 (link, lettura, corse dei
  passaggi e del calendario), 50 (l'interruttore dell'orologio) e 51 (la riga
  `nessun-aspetto-malevolo`). Lighthouse dà 100 di accessibilità su oraria,
  natale e cielo; le intestazioni vuote delle colonne dei glifi ora hanno un
  nome. Nessun collegamento interno rotto, nessun `id` doppio nelle pagine rese
  dal server, SVG e PNG esportati validi, ricerca del luogo e ruota da tastiera.
  Lasciati: gli aspetti minori non entrano nel calendario del cielo; nel testo
  compatto dell'oraria l'avvertenza della figura si legge due volte.
- **30 novembre 2026, voce 49, riga 7.** Il desktop eseguito: il pacchetto
  costruito in una cartella a parte (`electron-builder --linux dir
  -c.directories.output=…`), l'`app.asar` sostituito dalla stessa app con davanti
  un modulo che risponde ai dialoghi e ne registra i testi, su uno schermo
  virtuale (`weston --backend=headless`, `--ozone-platform=wayland
  --no-sandbox`), con `XDG_CONFIG_HOME` suo e GeoNames da un server locale lento,
  rotto o buono. Regge: la correzione del 14 novembre (chiusa la finestra durante
  l'importazione il messaggio è quello giusto, il processo muore e non resta un
  database a metà), l'importazione intera e il secondo avvio, «Continua senza»,
  «Esci», il server che cade, la seconda istanza, i collegamenti esterni
  (`window.open`, navigazione, `file:`), niente service worker né Node nella
  pagina, effemeridi e PNG nel pacchetto. Corretti nella 0.37.1: il dialogo
  prometteva le località «per coordinate», che i moduli non accettano senza una
  località (resta solo il Cielo); l'errore non diceva perché (`HTTP 500…`);
  restavano per sempre i 205 MB della cache; la finestra chiusa prima di comparire
  dava `Object has been destroyed` (non raggiungibile da chi usa l'app). `/privacy`
  dentro il desktop parlava di Cloudflare. Non provati: gli appunti (senza fuoco
  il browser li nega), il dialogo di salvataggio di un disegno, l'AppImage montata,
  Windows. Inciampo: `dodicisegni --version` sul pacchetto apre l'applicazione, sul
  profilo vero.
- **30 novembre 2026, voce 49, riga 8, e la voce è chiusa.** Le prove stesse. Lette
  quelle di tema, cielo, transiti, passaggi, attivi, elezione, pool, rotte e
  fascicolo; per il resto si è misurato: 491 guasti a caso (290 nel motore
  occidentale, 48 nei disegni, 19 nelle località, 134 nel sito), in copie. Le
  prove ne vedevano 355. Dei 136 rimasti quasi tutti sono equivalenti (un `<=` dove
  l'uguale non capita, un margine), irraggiungibili (il modulo nativo che fallisce)
  o gusto del disegno; una quarantina erano buchi, e hanno una prova che è stata
  vista cadere sul suo guasto (`guasti.test.ts` in `core` e in `web`, e nelle prove
  di `geo` e `ruota`). I più seri: le tavole delle orbite non erano lette valore per
  valore; le coordinate corrette in un collegamento condiviso, lo zodiaco
  dell'indirizzo e gli errori dell'API non li provava niente; «rispetta il limite e
  lo mantiene entro il massimo» non guardava né il limite né il massimo; nessuna
  prova diceva che l'avvertenza della Fortuna, o quella polare del cielo, ci fosse;
  Bonatti poteva ricevere per esilio; nei disegni, sigle degli assi e numeri delle
  case potevano stare altrove. Inoltre: le prove di `core`, `mcp`, `geo` e `lettura`
  non passavano dal controllo dei tipi (25 errori, uno dei quali un evento senza
  `approaching`); il fascicolo canonico non copriva le ricerche su un arco né il
  testo compatto, e la regola della versione si appoggia a lui: due file nuovi,
  `ricerche.json` e `compatto.txt`; la prova delle orbite dei transiti ammetteva 4°
  dove Hand ne dà uno. Le tavole di `/metodo` ora si confrontano col motore
  (`metodo.test.ts`). Nessun difetto nel codice, nessuna versione. Non guastati:
  `mcp`, `lettura`, `cli.ts`, i componenti Svelte, la vedica.
- **30 novembre 2026, voci 54, 55 e 56.** Le scelte, argomentate nei file delle voci e
  confermate dal proprietario: gli antiscia solo disegnati, le tabelle larghe che
  scorrono da sole, lo speculum chiuso senza farlo (`docs/esaminato.md`). Aperta la 60, la
  ricerca sugli aspetti alle cuspidi. Misurati: il «neer» di p. 187 (3°00') e le tabelle a
  360 punti. L'allineamento di dodicicase è passato nel suo `TODO.md` (voce 20).
