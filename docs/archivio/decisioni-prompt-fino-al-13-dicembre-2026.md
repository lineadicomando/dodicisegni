# Le decisioni sui prompt per un'AI, per intero (fino al 13 dicembre 2026)

Il testo completo della sezione *I prompt per un'AI* di `docs/decisioni.md`, come stava alla 0.58.0.
In `decisioni.md` resta la forma breve, che basta a riprendere il lavoro; qui i dettagli, da cercare
per voce o per parola. Le scelte più vecchie, con pagine e ragioni:
`decisioni-prompt-fino-all-11-dicembre-2026.md`.

## I prompt per un'AI (testo intero)

- **Nessun tema rifiutato: l'avviso del footer** (29 novembre 2026, 0.30.0). Ogni documento ripete
  che il sito non sostituisce il parere di professionisti per questioni mediche, legali, finanziarie
  o altro, e chiede di ricordarlo in una riga quando la lettura le tocca. Restano vietati diagnosi,
  giorni e numeri fortunati, pronostici sul gioco; dalla 0.52.0 morti e malattie nominate non si
  annunciano nemmeno attribuite.

- **Due registri** (6 dicembre 2026, voci 75-77). *Descrittivo*: le dinamiche in linguaggio
  simbolico, mai deterministico, niente «energie» (il tema natale, che non ha date da prevedere).
  *Attribuito*: il giudizio solo come quello di una scuola che il motore calcola, con autore e pagina
  («secondo Lilly…»); serve un autore fuori dal repo, «l'astrologia tradizionale» non lo è. Le date
  si citano solo se la tavola le porta. Elezione e Cielo senza prompt (`docs/esaminato.md`). Un
  prompt con i dati di un'altra persona ha una riga accanto al pulsante.

- **Da dove vengono i dati** (voce 78, 0.48.0-0.51.0). Il blocco «DA DOVE VENGONO QUESTI DATI»
  (`bloccoCollegamenti`) porta versione, pagina, JSON e PNG, con l'avvertenza che fa fede la tabella.
  Gli indirizzi li compone `collegamenti.ts` di `lettura` (sito e `--origine` della CLI): tolti
  `localhost`, le reti private e i nomi di casa; la figura natale solo con l'ora, tropicale e Lilly;
  l'oraria solo con l'istante fissato; la pagina solo con `locationId`. In MCP le immagini si
  allegano. `robots.txt` apre `/api/chart`, `/api/horary`, `/api/returns`, `/api/transits`,
  `/api/synastry`, `/api/composite` e `/api/davison` ai soli agenti su richiesta
  (`AGENTI_SU_RICHIESTA` in `seo.ts`): aprirne un'altra muove la seconda cifra. Che un agente
  proponga gli indirizzi invece di scaricarli va bene (il proprietario, 10 dicembre 2026).

- **Gli indirizzi in ogni prompt** (voce 85, 13 dicembre 2026, 0.58.0). Dove le tavole vengono da
  rotte diverse, `Collegamenti.dati` è un elenco nominato, una rotta per tavola. **Transiti**: tema,
  quadro, passaggi o attivi, con `transitDate` e `from` sempre scritti (senza, l'indirizzo dà
  «adesso»; la CLI li fissa dall'istante calcolato); la pagina col quadro e `locationId`, la bi-ruota
  col quadro; sul sito i passaggi sono quelli dei mesi arrivati (dodici o tre), per questo gli
  indirizzi si compongono dopo le tavole. **Relazioni**, scelta del proprietario: solo i dati, cinque
  rotte, né pagina (`/relazioni` non rilegge il proprio indirizzo) né disegni; una riga accanto al
  pulsante si aggiunge a quella delle due persone, che resta com'era. **Rivoluzioni**, scelta del
  proprietario: restano pagina e JSON senza disegni; una rotta della figura del ritorno sarebbe una
  funzione nuova, da aprire come voce sua.

- **Le rivoluzioni con Lilly, il predefinito** (voci 75, 82, 83; 0.52.0-0.54.0). `RIVOLUZIONI`
  riassume in italiano, con le pagine, Christian Astrology pp. 652-741: il confronto delle figure,
  l'Ascendente, il radix nelle case, il signore dell'anno, le profezioni e i giorni delle dirette
  (giudicati come le direzioni, p. 720), le regole del giudizio delle direzioni e il catalogo intero
  dei cinque luoghi ilegiaci. Riassunte e non citate: senza, il modello le ricostruisce a memoria.
  Le tavole, **sempre con la scuola di Lilly** (la forza in CONDIZIONI (LILLY)): il tema, la
  rivoluzione, con la solare le profezioni del giorno dopo il ritorno (`profezioniDellaRivoluzione`)
  e, con l'ora, le direzioni dell'anno (`primaryDirectionsOfYear`, le quattro misure, Placido
  nominato come non di Lilly). Le case restano quelle scelte, e il documento chiede di dire se non
  sono regiomontano. Non calcolati, e il documento vieta di ricavarne date: Nodi e stelle come promittori; i due
  signori di p. 727 hanno la loro riga dalla 0.56.0 (voce 81). La lunare con Lilly è descrittiva. In MCP
  `lettura_rivoluzione` allega ruota e figura di Lilly. Una solare pesa circa 80 KB.

- **Le rivoluzioni con Morin, scelto per nome** (voci 84 e 80, 11 dicembre 2026, 0.54.3). Letto il
  libro XXIII di *Astrologia Gallica*, capp. VI-XX, e XXII.3.6 per la Fortuna. Morin non usa
  profezioni né termini e facce, rifiuta la ⊗ di Lilly (è quella di Origano, p. 607), ammette un
  signore della rivoluzione senza pesi; il cuore è il confronto delle case delle due figure (legge
  10, p. 667), il tempo lo danno le direzioni. Scelta del proprietario: **in due tempi**. Con
  `school: 'morin'` (`returnSchool=morin`, `--scuola morin`, `school` del prompt MCP) il motore dà il
  confronto e niente di Lilly: la Fortuna di Morin (Asc + ☽ − ☉ della rivoluzione, senza
  inversione), gli angoli con la relazione per segno, i sette nelle case delle due figure, il luogo
  o aspetto radicale più vicino fra i cinque tolemaici come arco senza orbe, i dispositori per
  domicilio, le cuspidi incrociate. `RIVOLUZIONI_MORIN` giudica solare e lunare con le leggi, con le
  sole dignità comuni, e vieta le date. Non calcolati e dichiarati: le direzioni di Morin, il signore
  della rivoluzione, la sua triplicità, velocità, orientalità e combustione, la solare sotto la
  lunare, le significazioni delle case (voce 87). Il prompt di Lilly resta identico; a quello di
  Morin non si allega la figura di Lilly.

- **Le relazioni: tre scuole separate, nessun voto** (voce 76, 0.54.1). `RELAZIONI` riassume
  Tolomeo (IV.5), Davison (*Synastry*, 1983; l'ordine di pp. 297-299: tema di relazione, i due
  natali su di lui, la sinastria) e i nove passi del composito di Hand (pp. 33-37). I cataloghi
  pianeta per pianeta non sono riassunti, e il documento vieta di citarli a memoria. Niente
  punteggio, percentuale, scala né consiglio di sposarsi o lasciarsi; chi è il marito, la donna o il
  tipo di rapporto lo dice chi scrive; con le orbite cambiate il giudizio di Davison non c'è. Cinque
  tavole (i due temi, sinastria, composito, Davison), coi loro cinque indirizzi dalla 0.58.0. In MCP
  `lettura_relazione`, senza disegni; nella CLI `--lettura` con `--sinastria`, `--composito` o
  `--davison`.

- **I transiti: Hand e Lilly separati, solo le date della tavola** (voce 77, 0.54.2). `TRANSITI`
  riassume Hand, *Planets in Transit* (1976), pp. 3-32 e le durate dei capitoli, e Lilly p. 741 (i
  giorni dei transiti sul radix, per che cosa sono adatti). Il catalogo di Hand non è riassunto. Il
  grado d'orbita della tavola non è di Hand (Rule 2, p. 24): le finestre sono un intervallo di
  calcolo, non la durata di un effetto; la correzione per la precessione (pp. 29-30) non si fa. Il
  prompt porta il tema, il quadro dell'istante e i passaggi di dodici mesi (tre sul sito, oltre le
  mille righe); `--passages` e `--attivi` la loro tavola. Gli indirizzi dalla 0.58.0, e in MCP la
  bi-ruota allegata; niente pulsante nel siderale.
