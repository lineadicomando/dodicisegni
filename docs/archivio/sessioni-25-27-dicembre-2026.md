# Sessioni dal 25 al 27 dicembre 2026

Voci 97 e 98, e i ritocchi del sito fuori dalle voci, dalla 0.89.0 alla 0.89.5. Spostate da `docs/sessioni.md` il 27 dicembre.

- **25 dicembre 2026, voce 97, gli aspetti ai cinque luoghi di Morin; la 0.89.0.** La voce 87 li aveva lasciati fuori, con le domande delle sue letture di
  prova. L'orbe agli angoli era già nella pagina letta (p. 367: «idemque censendum de aspectibus»). Quattro domande avevano risposta in libri che la 87 non aveva
  aperto: XIII, dove nessun pianeta è indifferente e i luminari e Mercurio sono benefici, che il prompt vietava di dire; XV.14, le amicizie; XVI.15, l'antiscio; e la
  legge 18 stessa. Una lettura di prova della solare ha usato aspetti e amicizie con le pagine giuste, e ha corretto il prompt: la Luna alla Fortuna ripete il Sole
  all'Ascendente solo entro i 12° del suo orbe, e nella solare gli aspetti del Sole agli angoli stanno in due tavole. Le domande nuove sono in `docs/esaminato.md`.
- **26 dicembre 2026, la neve dietro la pagina; la 0.89.1, fuori dalle voci.** Chiesta dal proprietario sul modello di shipan (`87d4737`, `fb77968`, `db810be`).
  Il colore è il suo, ma sullo scuro l'opacità si ferma a 0,5: a 0,75 l'accento, sotto il velo, scendeva a 4,08:1. Il terzo pulsante fa andare a capo la barra
  sotto i 730 punti utili, e a 320 finiva sul marchio: nei giorni della neve il posto esce dagli spazi, e la soglia dei 45rem resta. A densità 1,25
  l'ultima riga della tela, cancellata a metà, accumulava i fiocchi fino a farli opachi: si cancella un punto oltre il bordo. Senza foglio di stile
  (provato togliendolo) i fiocchi nascono neri: il colore si rilegge a ogni fotogramma. Visto e lasciato: le stelle più luminose del cielo
  stellato, sullo scuro, portano l'accento a circa 3,7:1 sotto il velo (calcolato), mentre il commento di `+layout.svelte` dice che regge sempre.
- **26 dicembre 2026, il testo sopra le stelle nel tema scuro; la 0.89.2, fuori dalle voci.** Il difetto lasciato dalla 0.89.1: tenue a 4,13:1 e accento a 3,68:1
  sopra una stella a piena luce. Schiariti i due colori, come sul chiaro si erano scuriti, invece di infittire il velo (al 93% il cielo sotto il testo quasi
  sparisce) o di abbassare le stelle (si spegnerebbe anche nei margini). `lib/contrasto.test.ts` ricalcola i due aspetti dai file.
- **26 dicembre 2026, voce 98, le figure che restano cambiando pagina; la 0.89.3.** Il proprietario ha preso le quattro proposte. Ogni sezione ripone il suo
  stato quando si smonta e lo riprende quando si rimonta; «Nuova» rimonta la pagina con un `{#key}`, così i predefiniti non si scrivono due volte. Il rischio
  indicato dalla voce, un campo dimenticato, lo guarda una prova che legge le sette pagine come testo. Provato su Chromium, Firefox e WebKit nella VM (testo, campi,
  disegni e indirizzo uguali prima e dopo, dal menù e con Indietro, senza richieste) e in Electron col server compilato, non nel pacchetto. Corretti strada facendo:
  una risposta del Cielo arrivata dopo l'uscita scriveva la sua query sulla pagina in cui si era andati; a 360 punti i pulsanti della striscia
  coprivano i controlli; in WebKit i cerchietti «solare» e «lunare» erano larghi zero, anche sul sito in rete. La voce non prevedeva una cifra; il proprietario ha
  scelto la terza, come per la neve e il contrasto. La parte su dodicicase della voce non è stata aperta altrove: si rilegge nel suo file.
- **26 dicembre 2026, il menù in fila sotto i 45rem; la 0.89.4.** Il proprietario lo vedeva sparpagliato su una finestra di 670 punti: la griglia da tre e
  quattro voci si distribuiva da un margine all'altro. Provate sulla pagina e scartate: centrato (le righe cominciano in punti diversi), quattro colonne
  allineate (non entrano a 390), una riga che scorre (nasconde sezioni). Il pulsante che piega l'elenco, come in shipan, no: là ogni pagina ha il titolo
  visibile, qui gli `h1` delle sezioni sono nascosti e la voce sottolineata dice dove si è; risparmierebbe una riga. Appena sotto i 606 punti «Cielo» resta sola
  sulla seconda riga, e si è lasciata. Visto e non toccato: a 320 punti la pagina dei transiti sborda di 13 (corretto nella 0.89.5).
- **27 dicembre 2026, i moduli stretti a 320 punti; la 0.89.5.** Lo sbordo dei transiti non veniva dal campo della località ma dalla griglia che lo contiene,
  `minmax(18rem, 1fr)`: 288 punti di minimo in un riquadro che ne ha 230. Lo stesso nelle rivoluzioni, dove anche «solare / lunare» non andava a capo; nell'oraria
  le etichette di giorno e ora uscivano dal riquadro. Fino a 378 punti di finestra il campo invadeva già il margine, senza che la pagina scorresse. 320 punti sono
  anche una finestra da 1280 ingrandita al 400% (WCAG 1.4.10). Guardate le sette sezioni col modulo aperto, senza risultati; la tabella di Cielo supera il
  margine di 15 punti e non fa scorrere la pagina: lasciata.
