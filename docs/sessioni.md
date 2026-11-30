# Le sessioni

Una voce per sessione di lavoro, in ordine di tempo: che cosa si è chiuso,
le scelte prese strada facendo e le misure fatte. **Non si legge intero**: si
cerca per numero di voce, per versione o per parola. Le scelte che restano
valide stanno in `docs/decisioni.md`, le tavole delle voci chiuse e delle
versioni in `docs/storia.md`. Le più vecchie in `docs/archivio/`:
`sessioni-fino-al-14-novembre-2026.md` (voci 5, 25, 26, 35–48 e 50),
`sessioni-voce-49-riga-1.md` (14 e 15 novembre, voci 49 e 51) e
`sessioni-27-30-novembre-2026.md` (voce 33, dalla 0.29.0 alla 0.30.0).

- **30 novembre 2026, voce 52.** La figura di Lilly (0.30.1), chiusa. Le tre
  scelte proposte coi dati e prese dal proprietario (`docs/decisioni.md`,
  *L'oraria*). Il disegno in `packages/ruota` (`figura.ts`,
  `figura-svg.ts`): i dodici spazi sono triangoli uguali, il corpo delle
  voci è uno per tutta la figura e la posta si cerca su una griglia con una
  formula chiusa. Il segno intercettato si scrive nello spazio (p. 736); i
  Nodi non portano il ℞. Prove: pp. 35 e 177 cella per cella coi dati
  stampati, i dieci cartigli, centoventi figure a seme fisso con uno
  stellium ogni cinque (corpo minimo oltre 10 su 800). Salvate in `texts/` le
  pp. 736 e 742. Guardate nel browser a 360 punti, nei due temi. A 360 la
  pagina traboccava già prima, con la ruota: corretta la colonna
  (`minmax(0, 1fr)`), le tabelle larghe sono la voce 56.
- **30 novembre 2026, voce 53.** La linea del corso (0.30.2), chiusa. Le
  scelte proposte con una misura su 120 figure di Roma 2026 (Saturno: in
  mediana 89 separazioni, 19 senza la Luna; ogni modo cita uno o due eventi)
  e prese dal proprietario (`docs/decisioni.md`, *L'oraria*). Su 300 figure e
  252 eventi, ogni evento di un modo tocca almeno una linea disegnata.
  `packages/ruota/src/corso.ts` e `corso-svg.ts`; le prove hanno una figura
  per ciascuno dei sette modi, e sono state guardate cadere. Nella pagina le
  stesse righe a parole per chi non vede il disegno. Corretti i conteggi
  scritti a mano che la 52 aveva lasciato indietro (README, `seo.ts`, la skill).
  Pubblicata.
- **30 novembre 2026, 0.30.3.** Segnalata dal proprietario: una riga verticale
  a destra del disegno. Nella sua schermata la colonna ha alfa 131 = 0,515 ×
  255, la frazione del bordo destro (612,515): il rettangolo di fondo
  dell'SVG. Sulla VM, a 1229 punti, la stessa colonna nella figura (oraria e
  natale) e nel quadro vedico nei due stili, mai con la ruota; dopo, nessuna
  su 48 schermate (Chrome, Firefox). La riga visibile sul suo schermo non si è
  riprodotta altrove: conferma sua.
  Pubblicata.
- **30 novembre 2026, documenti.** Due revisioni chieste dal proprietario,
  dopo la 0.30.2 e la 0.30.3: controllati contro il codice percorsi, nomi,
  commit, tag e conteggi; archiviate le versioni fino alla 0.28.0 e le
  sessioni dal 27 al 30 novembre; `CLAUDE.md` accorciato.
- **30 novembre 2026, voce 49, riga 1f.** Il Jyotisha, e con lui la prima
  riga: riletti sulle immagini i sei file. A posto senza modifiche
  `dignita-parashara.ts` (3.49-54, 4.6-24, 47.34-41) e `maitri.ts`
  (3.55-58, con la tavola di p. 40); a posto tavole e pesi di `vimshopaka.ts`,
  `varga-buoni.ts`, `arudha-graha.ts`. Tre difetti, tutti in 0.31.0: (1) in
  46.163 «chi dà più anni» si contava in avanti anche dall'Acquario, dove
  46.156 e l'esempio di p. 556 contano all'indietro; (2) i nomi del conto di
  Rao erano quelli di Parashara, e tre a p. 64 sono altri; (3) nella regola
  (2) di §15.5.2 contava solo il co-signore più forte, e l'esercizio 26 (p.
  206, mai letta) dice che contano tutti e due. Misura su 300 nascite di Roma:
  cambia un pada in 18 carte, 20 arudha di graha su 2700 nella rashi e 263 su
  37800 nei varga; gli indeterminati passano da 26 a 22. Prove nuove: gli
  esercizi 13, 25 e 26 di Rao, gli anni della tavola di p. 556, la carta dei
  dodici pada di p. 295 (tornano nove). Dichiarate nei commenti: 46.164 prima
  di 161-163, i signori dei kendra di 4.6-24, le letture della regola (2) di
  Rao, 7.11-16 fuori dal vimshopaka. Il commento di quest'ultimo chiamava a
  prova l'esempio di p. 99, che non ha varga esaltati. Su `/metodo/varga` gli
  otto segni di Santhanam sono al più sette. Non toccato: il quarto pada di
  p. 295, contato dal solo Saturno, contro la scelta del 28 ottobre 2026
  (`docs/decisioni.md`). Con la suite intera sono
  cadute una prova di `ruota` (prima di cominciare: il messaggio non è stato
  letto) e, alla fine, una di `server.test.ts` di `mcp` per i 5 secondi; i
  due workspace, rilanciati da soli, passano.
- **30 novembre 2026, voce 57.** L'astrologia vedica si congela (0.32.0),
  aperta e chiusa. La ragione e le regole in `docs/decisioni.md`, *Il
  Jyotisha*. Prima, pubblicata la 0.31.0. Sul sito l'interruttore è una
  costante della build (`define` di Vite), perché serve anche al client; le
  pagine si chiudono con un `load` universale, le rotte in `hooks.server.ts`.
  Il nome del `define` si legge con `typeof`, e la dichiarazione sta nel
  modulo: il service worker lo raggiunge con un `tsconfig` suo. La prova del
  sito spento rende l'HTML di ogni pagina pubblica e ci cerca i nomi; con
  quelle della CLI e del server MCP è stata guardata cadere. Provato sul
  server compilato nei due stati: da spento nessun nome, sette pagine e due
  rotte a 404; da acceso com'era. Il fascicolo canonico non cambia.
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
