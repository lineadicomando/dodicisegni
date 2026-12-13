# Le decisioni sull'oraria, i disegni di Lilly e le scuole occidentali, per intero (fino al 13 dicembre 2026)

Il testo completo di tre sezioni di `docs/decisioni.md` come stavano alla 0.59.0. In `decisioni.md`
resta la forma breve, che basta a riprendere il lavoro; qui le pagine, le misure e le alternative
scartate, da cercare per voce o per parola.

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
