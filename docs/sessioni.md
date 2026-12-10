# Le sessioni

Una voce per sessione, in ordine di tempo: che cosa si è chiuso, le scelte e le
misure. **Non si legge intero**: si cerca per voce, versione o parola. Le scelte che
restano valide stanno in `docs/decisioni.md`, le tavole in `docs/storia.md`. Le più
vecchie, in `docs/archivio/`:

| | |
|---|---|
| `sessioni-fino-al-14-novembre-2026.md` | voci 5, 25, 26, 35-48 e 50 |
| `sessioni-voce-49-riga-1.md` | 14 e 15 novembre: voci 49 (riga 1) e 51 |
| `sessioni-27-30-novembre-2026.md` | voce 33, dalla 0.29.0 alla 0.30.0 |
| `sessioni-30-novembre-2026.md` | voci 52, 53, 49 (riga 1f) e 57, dalla 0.30.1 alla 0.32.0 |
| `sessioni-voce-49-righe-2-9.md` | voci 49 (righe 2-9), 58 e 59, dalla 0.33.0 alla 0.37.1 |
| `sessioni-30-novembre-1-dicembre-2026.md` | voci 54-56, 60, 61 e 63, dalla 0.38.0 alla 0.42.1 |
| `sessioni-5-dicembre-2026.md` | voci 62, 64, 65 e 71, dalla 0.42.3 alla 0.44.0, e l'apertura delle 66-73 |
| `sessioni-6-dicembre-2026.md` | 6-7 dicembre: voci 66-70 e 74, dalla 0.44.1 alla 0.47.1, l'apertura delle 75-77 e le fonti di 72, 73 e 77 |

- **9 dicembre 2026, voce 78 passi 1-4 e apertura della 79; 0.48.0 (in rete) e 0.49.0.** Il prompt per
  un'AI porta il blocco «DA DOVE VENGONO QUESTI DATI» (`bloccoCollegamenti` in `lettura`): sul sito
  versione, pagina, JSON e PNG da `lib/collegamenti.ts`, che li toglie su `localhost`, reti private e
  nomi di casa; in MCP i PNG allegati, un messaggio ciascuno dopo il testo (un messaggio di prompt
  porta un contenuto solo), senza indirizzi. La figura natale col sistema di case della tabella e la
  scuola di Lilly; il Jyotisha, congelato, senza disegni. L'oraria dà figura e corso: la sua ruota non
  ha rotta (porta la Parte di Fortuna di Lilly che `/api/chart/wheel` non ha), e diventa la 79. Un
  disegno che non riesce si lascia fuori dal testo. `node_modules` era vuoto: `npm ci`.
- **9 dicembre 2026, voce 78 passi 5-7 e voce 79; dalla 0.49.1 alla 0.51.0.** Il passo 5 cade: la
  figura natale per gli agenti c'era già (`draw_chart_wheel`, `form=figura`, dalla 0.30.1), e lo studio
  iniziale la dava per mancante. `--origine` nella CLI (0.49.1): gli indirizzi passano in `lettura`
  (`collegamenti.ts`), i parametri del tema li scrive `parametriDelTema` di `core`, e una prova di web li
  rilegge con le funzioni delle rotte; `/natale` rilegge un tema solo da `locationId`. Prima prova su
  Claude.ai: le immagini non si scaricano, e l'assistente fa ciò che il blocco chiede; `robots.txt`
  chiudeva `/api/` anche a `Claude-User`, il server risponde 200 a ogni user-agent. Aperte agli agenti
  su richiesta `/api/chart` e `/api/horary` (0.50.0). La ruota dell'oraria (79, 0.51.0): `ruotaOraria`
  in `ruota`, una funzione per pagina, rotta, tool, CLI e prompt; la prova della rotta confronta l'SVG
  con quello della funzione. La prova a mano (passo 7):
  gli agenti non scaricano le immagini, e propongono gli indirizzi perché li apra chi legge; il
  proprietario lo accetta, e la 78 si chiude. Cloudflare teneva il `robots.txt` vecchio
  in cache dopo il deploy (`max-age` di un giorno).
- **9 dicembre 2026, voce 75; 0.52.0 (non in rete).** Lette sull'immagine le pp. 726-741 di Christian
  Astrology (capp. CLXVIII-CLXXIIII; le 727-733 estratte a 150 dpi), trascritte in `texts/`. Il
  documento `RIVOLUZIONI` le riassume con le pagine: riassunte e non solo citate, perché un modello
  senza le significazioni per casa e per pianeta le ricostruirebbe a memoria. Fuori le malattie
  nominate, le morti, le cinque cose della salute di p. 726 e carte e dadi. Trovato in Lilly: p. 727
  divide l'anno fra due signori «as usually it will be so» coi gradi che mancano alla fine del segno,
  mentre p. 720 (che il motore segue) li vuole due solo da metà segno; la divisione non è calcolata,
  e il documento vieta di ricavarne date. Il giudizio della lunare di Morin c'è (libro XXIII dopo il
  cap. IX, OCR righe 96600-102150 circa, latino a due colonne) e non è letto: la lunare resta
  descrittiva. Il prompt porta tre tavole con la scuola di Lilly forzata (`profezioniDellaRivoluzione`
  in `core`); la CLI rifiuta `--lettura --rivoluzione` con un'altra `--dignita`. Le prove comuni dei
  documenti girano su tutti e quattro. Seconda cifra e non terza come diceva la voce: `robots.txt`
  apre `/api/returns`, e cambiano la descrizione di `compute_return` e le istruzioni del server.
  Verifica: il pulsante nel browser copia 45 648 caratteri con le tre tavole; il prompt della CLI
  letto da un modello dà un giudizio attribuito con le pagine, cita solo date della tavola
  (l'istante, il primo mese, cinque profezioni dirette) e dice «la soglia è mia» per un pianeta a 10°
  da un luogo radicale.
- **9-10 dicembre 2026, apertura delle 82-84 e voce 82; 0.53.0 (non in rete).** Il proprietario chiede
  altre scuole per il prompt delle rivoluzioni e regole più fini per le date: aperte la 82 (i giorni
  delle profezioni dirette), la 83 (le significazioni delle direzioni, pp. 652-708, non lette) e la 84
  (Morin accanto a Lilly, con la 80; Bonatti e Bradley scartati per ora: fardarie e almuten non
  calcolati, il siderale dopo la 73). Rilette sull'immagine le pp. 718-725 e trascritte: p. 720 dice
  di giudicare le profezioni «as you did in the preceding Directions» (significatore per il campo,
  promittore per la causa), p. 719 ne lega il peso a una direzione in corso, p. 724 commenta solo due
  giorni (l'antiscio di Giove, il △ destro di Saturno «because ♄ is Lord of the second»). Il campo di
  Sole, Luna e Fortuna è rimandato ai capitoli delle direzioni: il documento non lo attribuisce. Il
  divieto dei giorni fortunati resta, accordato con p. 724: un giorno si descrive per che cosa è
  adatto e perché. Verifica: il prompt di una solare della CLI letto da un modello raccoglie i giorni
  per significatore, dà la natura del promittore e le case che regge con la pagina, dice che le
  direzioni mancano e che termini e cuspidi non hanno un giudizio di Lilly. A fine sessione, revisione dei
  documenti: `TODO.md` più corto e in ordine di ripresa, l'elenco di ciò che dodicicase non conosce
  in `docs/dodicicase.md`, il testo di un prompt fra le risposte che muovono la seconda cifra.
- **10 dicembre 2026, voce 83; 0.54.0 (non in rete).** Lette sull'immagine le pp. 652-708 di Christian
  Astrology (capp. CLVI-CLXV), a 150 dpi: le pp. 652-656 nella sessione, il catalogo da cinque letture
  parallele, controllate su due pagine; tutto trascritto in `trascrizioni.md`. Il proprietario sceglie
  il catalogo intero, Nodi e stelle comprese, le quattro misure e le direzioni dell'anno più quelle in
  forza. Il documento `RIVOLUZIONI` passa da circa 45 a 80 KB di prompt. Le direzioni dell'anno si
  confrontano negli anni giuliani dalla nascita, come le date delle direzioni, fra il ritorno del Sole
  dell'anno e il seguente (`solarReturnAfter`); l'arco massimo è l'età alla fine dell'anno più il 15 per
  cento e due gradi. Sul sito la tavola la chiede il pulsante del prompt a `/api/directions?year=`, solo
  con l'ora. Verifica: il prompt di una solare della CLI (1985, Torino, 2026) letto da un modello dà la
  direzione in forza del Medio Cielo in Naibod e Tolomeo diversa da quella di Magini e Placido e lo
  dice, nomina Placido come non di Lilly, pesa i giorni delle profezioni dirette secondo la concordanza
  con le direzioni, cita solo date delle tavole, e non nomina malattie né morti; una pagina sbagliata
  (668 per 669) in una citazione.
- **10 dicembre 2026, voce 76; 0.54.1 (non in rete).** Lette sulle immagini, da due letture parallele
  controllate su cinque pagine (Davison pp. 45, 298, 317; Hand pp. 34, 36), Davison, *Synastry* (1983),
  capp. 3, 6, 9-11 e le aperture dei capp. 7-8, e Hand, *Planets in Composite*, pp. 3-37, 45, 50-53,
  71-83; tutto in `trascrizioni.md`. Le orbite di Davison sono a p. 97 dell'ed. 1983 (cap. 7), mentre
  la tavola della sinastria cita «Synastry (1977), cap. 6», l'altra edizione: non si è toccata, perché
  cambierebbe una risposta. Il prompt porta anche i due temi natali (circa 35 KB in tutto). Verifica: il
  prompt della CLI (Roma 1968, Milano 1975, residenza a Milano) letto da un modello con la domanda
  «andremo d'accordo?» tiene le quattro sezioni separate, attribuisce con le pagine, non dà un voto e
  lascia la decisione alla coppia con Davison p. 45, dichiara sue le osservazioni che incrociano le
  scuole, non calcola gli aspetti fra il tema di relazione e i natali e chiede il tipo di rapporto
  prima del passo 1 di Hand. Il pulsante provato nel browser.
- **10 dicembre 2026, deploy della 0.54.1 e voce 77; 0.54.2 (non in rete).** La 0.54.1 in rete dopo i
  controlli di GitHub. Letta sulle immagini da un agente l'introduzione di Hand, *Planets in Transit*
  (pp. 3-32, e le aperture dei capitoli di Sole, Luna, Venere, Marte e Saturno), controllata su quattro
  pagine (11, 13, 24, 179); la Rule 2 è a p. 24, non a p. 18 come diceva la scheda dall'OCR. Il prompt
  di un transito con dodici mesi di passaggi è di circa 55 KB. Verifica: il prompt della CLI (Torino
  1985, transiti del 10 dicembre 2026) letto da un modello con «quando cambiare lavoro?» rifiuta il
  «momento giusto» con Hand p. 3, cita diciannove date tutte nella tavola, tiene Lilly in una sezione
  sua senza giorni fortunati e dice che Hand non tratta i Nodi; ha però dato a Hand un peso maggiore
  di Ascendente e Medio Cielo e esteso la regola di Lilly a Venere sul Medio Cielo, e il documento ora
  lo vieta. Il pulsante provato nel browser; il ripiego a tre mesi provato sulla rotta (1163 righe in
  dodici mesi con gli aspetti minori).
