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
| `sessioni-9-10-dicembre-2026.md` | voci 78, 79, 75, 82, 83, 76 e 77, dalla 0.48.0 alla 0.54.2, e l'apertura delle 82-86 |
| `sessioni-11-12-dicembre-2026.md` | voci 84 e 80 (0.54.3), e la 0.55.0 fuori dalle voci |
| `sessioni-13-dicembre-2026.md` | voci 81, 72, 73, 85 e 86, dalla 0.56.0 alla 0.59.0 |
| `sessioni-24-dicembre-2026.md` | voci 88-92 e 95, dalla 0.60.0 alla 0.63.0 |
| `sessioni-25-dicembre-2026.md` | voci 93 (Placido e Lilly) e 94, dalla 0.64.0 alla 0.70.0 |
| `sessioni-25-dicembre-2026-seconda-parte.md` | voci 93 (le altre fonti) e 96, dalla 0.71.0 alla 0.81.0 |
| `sessioni-25-dicembre-2026-voce-87.md` | voce 87 (Morin), dalla 0.82.0 alla 0.88.0 |

Da qui in giù le sessioni nuove.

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
