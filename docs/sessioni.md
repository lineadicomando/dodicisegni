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
| `sessioni-30-novembre-1-dicembre-2026.md` | voci 54-56, 60, 61 e 63, dalla 0.38.0 alla 0.42.0 |

- **1 dicembre 2026, pubblicata la 0.42.0** e verificata (12segni.it rinvia a dodicisegni.it); col sito si è
  ricostruito il servizio `motore` di dodicicase. Revisione dei documenti: sessioni e versioni archiviate, accorciata
  la sezione dell'oraria in `decisioni.md`, aggiunte a `lavorare.md` le superfici di un campo dell'oraria.
- **1 dicembre 2026, 0.42.1**, fuori dalle voci: due pulsanti al posto dei radio fra ruota e figura, e i corpi della
  figura selezionabili. La figura non isola aspetti perché Lilly non vi tira linee. Il tocco sceglie la voce più
  vicina (`lib/bersaglio.ts`): a 360 punti le voci sono alte 9. Attenuati a 0,8 e non a 0,7, che sul fondo chiaro
  scendeva a 2,77:1. Uscita senza numero la prima parte: un cambiamento della sola pagina muove la terza cifra.
- **5 dicembre 2026, 0.42.3, voce 64**: il fondo dei disegni scelto da chi li chiede, per dodicicase
  (`background=none` o un esadecimale). La figura, il corso e il quadro avevano già `fondo` per la pagina;
  la ruota lo prende adesso, e il colore passa dalla palette (`disegnoDi` in `lib/server/wheel.ts`). Il
  quadro vedico lo rifiuta. La voce assegnava la seconda cifra, ma un parametro nuovo che non cambia
  nessuna risposta muove la terza.
- **5 dicembre 2026, 0.42.4**, fuori dalle voci: l'indirizzo di contatto nel piè di pagina, da `CONTACT_EMAIL` nel
  `.env`. Provato con la build: senza la variabile nessun `mailto:`, con un valore sbagliato la build si ferma.
- **5 dicembre 2026, pubblicate la 0.42.3 e la 0.42.4**, con `CONTACT_EMAIL` aggiunto al `.env` del server. Cloudflare
  offusca l'indirizzo nell'HTML (`/cdn-cgi/l/email-protection`) e il suo script lo ricompone: nel browser il link è
  `mailto:` giusto, chi non ha JavaScript legge «[email protected]».
- **5 dicembre 2026, voce 62**, nessuna versione: letti sull'immagine Sacrobosco e Clavius (pp. 467, 473-474),
  *Almagesto* II.6-7 e due passi di Abu Ma'shar. Le ascensioni lunghe e brevi hanno tre criteri con un autore (contro
  la sfera retta, contro i 30° del segno, per semicerchio); tutti si rovesciano a sud per geometria, nessun testo
  trovato lo scrive. La voce resta aperta.
- **5 dicembre 2026, chiusa la voce 62**: il proprietario sceglie per le ascensioni a sud il segno contro la sfera
  retta (al-Biruni §378, Lilly p. 754). Gli altri testi da leggere (Bonatti, Manilius, Gemino, Thorndike) lasciati:
  difficilmente nominano il sud, e il criterio è una quantità che si calcola a ogni latitudine, come le case. Aperta la
  65 per applicarlo.
- **5 dicembre 2026, 0.43.0, voce 65**: `classiDiAscensione` sostituisce la lista fissa di p. 92. A nord la lista è la
  stessa a ogni latitudine fino al circolo polare (provato a 0,2°, 6°, 23,5°, 51,5° e 66°): il criterio non ha
  l'eccezione di Clavius sotto i 10°. Oltre il circolo polare tacciono i segni che non sorgono interi (a 70° restano
  Ariete, Vergine, Bilancia e Pesci). Il fascicolo canonico cambia solo nel testo della lettura.
