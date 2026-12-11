# Le fonti testuali

Come si salvano, si cercano e si leggono le fonti da cui vengono tavole,
gradi e regole del motore. `CLAUDE.md` ne tiene il riassunto; qui c'è tutto.
Si legge prima di cercare o di citare una fonte, o di rileggere una tavola.

## Le regole

Le costanti che vengono da un testo (tavole, gradi, regole) si prendono dalla
fonte primaria con la pagina accanto, e la fonte si tiene in `texts/`, una
cartella **fuori dal repo** (è in `.gitignore`): molte non sono
redistribuibili, e tutte pesano. Serve a rileggere un valore senza rifare la
ricerca che l'ha trovato.

- **Prima di citare, scaricare.** Una fonte che una ricerca trova e che entra
  nel codice, in un test, nel `TODO.md` o in `docs/` va salvata qui nella
  stessa sessione, in `texts/<ambito>/<autore>-<opera>-<curatore>-<anno>/`
  con la sua scheda `FONTE.md`. Quelle che non si possono scaricare stanno in
  `texts/INDICE.md` con lo stato. I nomi fissi dentro la cartella sono qui
  sotto, *Le cartelle*.
- **L'OCR non è una lettura**: il numero che entra nel codice si legge
  sull'immagine, che si salva in `pagine/`, e il passo si trascrive in
  `trascrizioni.md`.
- **`texts/INDICE.md`** ha una riga per fonte (cartella, opera, stato, dove è
  usata) e si aggiorna con la cartella, non dopo.
- Dal repo della fonte esce solo ciò che si cita: il valore, l'opera, la
  pagina. Il testo di una traduzione protetta non si ricopia nei commenti.

## Le cartelle

- **Una cartella per edizione**, in
  `texts/<ambito>/<autore>-<opera>-<curatore>-<anno>/`, con l'ambito fra
  `jyotisha`, `occidentale` e `tecnica` (effemeridi, algoritmi, software).
  Nomi in minuscolo, col trattino, senza accenti. Una ricerca che non è
  un'edizione (più pagine web per una domanda) prende il nome della domanda
  e l'anno, come `occidentale/modalita-nomi-italiani-2026`.
- **Dentro, nomi fissi**: `FONTE.md` (titolo, edizione, URL e identificativo,
  stato dei diritti, la mappa fra pagine stampate e immagini, che cosa è
  stato letto e per quale file o voce), `scansione.pdf`, `ocr.txt`,
  `numeri-pagina.json`, `pagine/pNNN.jpg` col numero **stampato** sulla
  pagina, `trascrizioni.md` per i passi letti a vista, `html/` e `testo/`
  per le pagine web.
- **`texts/in_entrata/`** è dove il proprietario lascia i file da esaminare (per esempio quelli
  scaricati col suo abbonamento a Scribd): quelli usabili si spostano nella cartella della loro
  edizione, con la scheda e la riga nell'indice; lì restano solo quelli da scartare, e lo si dice.
  Una copia va guardata prima di fidarsene: una delle due di Davison era una traduzione automatica,
  l'altra incompleta. La ricerca pubblica di Scribd risponde solo dal browser (da `curl` dà una
  verifica anti-robot); nell'account del proprietario non si entra.
- **Un libro solo in prestito** su archive.org il proprietario lo fotografa a schermate (due pagine
  per schermata) in `in_entrata/`. Si riuniscono in `scansione.pdf` senza perdita, in ordine di ora,
  dopo aver tolto i doppioni (due schermate vicine quasi identiche) e verificato l'ordine sui numeri
  delle testatine letti con l'OCR. La scheda dice la formula fra pagina del PDF e pagina stampata. I
  precedenti sono `occidentale/davison-synastry-1983` e `bradley-solar-lunar-returns-1948`.
- **Una scansione pesante** (centinaia di JPG) diventa un PDF solo: grigi, JPEG qualità 70 alla stessa
  risoluzione, `img2pdf`, poi `ocrmypdf --output-type pdf`. Il greco e il latino vogliono i modelli
  `grc` e `lat` di `tessdata_fast` in una cartella con `TESSDATA_PREFIX`. Nella stessa cartella vanno
  copiate `configs/` e `tessconfigs/` di sistema, altrimenti ocrmypdf cade senza dire perché. Il
  precedente è `valente-anthologiae-pingree-1986` (518 MB diventati 126).
- **Una scansione porta sempre il suo testo**: l'OCR quando c'è, convertito
  in `.txt` quando la fonte è HTML, perché si possa cercare con `grep`.

Le fonti citate stanno in copia locale in `texts/`, fuori dal repo: la
cartella, le schede `FONTE.md` e l'elenco `texts/INDICE.md` si mantengono come
dicono *Le regole* qui sopra. In una sessione nuova `texts/` può non
esserci, se il clone è un altro: le schede dicono da dove riscaricare ogni
fonte. Alcune non si riscaricano: le schermate di un prestito di archive.org (Davison, Bradley)
stanno solo nel PDF che le riunisce. L'ed. Pingree di Valente intera viene da una scansione caricata su
archive.org da un privato (`VettiusValens`); la copia in prestito (`vettiivalentisan0000vett`) è
riservata a chi ha una disabilità visiva.

## Come si legge una fonte

**Come si è lavorato su una dottrina, e conviene continuare.** Ogni regola
si legge sull'immagine della pagina (`pdftoppm`, vedi le schede `FONTE.md`;
l'OCR serve solo a orientarsi, e sul gotico e sul greco non basta nemmeno a
quello: `tesseract -l ita` a 150-250 dpi trova almeno le parole), si
trascrive in `trascrizioni.md` e si prova contro una tavola o un esempio
svolto della fonte, ricopiati nel test. Dove il testo lascia due strade si
cerca chi le percorre, con un nome e un testo; se l'alternativa non ha un
autore resta fuori e lo si scrive; se ce l'ha, la scelta si fa fare al
proprietario prima del codice, e finisce in `docs/decisioni.md`. Ogni risultato porta
la sua fonte in un campo `source` o `rule`.

### Rileggere una tavola

Come si è fatta la revisione di Lilly (voce 49), e funziona per le altre:

- le immagini le legge lo strumento che apre i file, non la shell; una
  tavola fitta va ritagliata e ingrandita prima (`magick pagina.jpg -crop
  LxA+X+Y +repage -resize 180% ritaglio.jpg`), o i glifi non si distinguono;
- per trovare una frase in una pagina senza aprirla intera: `tesseract
  pagina.jpg - -l eng tsv`, la colonna 8 è l'altezza della parola, e si
  ritaglia una fascia attorno; più fasce si impilano con `magick … -append`
  e si leggono in un'immagine sola;
- per trovare in un libro i luoghi di una parola si cerca nell'`ocr.txt`
  (in Lilly la s lunga è una `f`: `Afpeft`, `abfciffion`), poi si rende la
  pagina dal PDF (`pdftoppm -f N -l N -r 200 -jpeg -singlefile`) e la si
  legge; la mappa fra pagina stampata e pagina del PDF è nella `FONTE.md`;
- una regola si cerca anche con le parole che la misurano, non solo col nome della cosa: quella
  dei raggi alle cuspidi (p. 208) non dice «cusp» ma «degree ascending» e «moyity». Le
  varianti dell'OCR di Lilly: `Culp`, `Cufp` per *cusp*, `call`, `calling` per *cast*,
  `moyity`; si cerca in `ocr.txt` e nel testo di `pdftotext -layout scansione.pdf`, che ne dà
  di più. Una pagina si legge intera: un ritaglio perde il capo o la fine della riga;
- una figura di Lilly si ricalcola col motore compilato
  (`packages/core/dist/index.js`, `computeHoraryLilly` e `findSignCourse`)
  in uno script sotto `/tmp`: le conversioni di data e ora sono in
  `docs/esaminato.md`, *Le figure del libro II*; un'ora «19.26 P.M.» è
  astronomica, contata dal mezzogiorno;
- le pagine lette si salvano in `pagine/`, i passi in `trascrizioni.md`, e
  `FONTE.md` e `texts/INDICE.md` si aggiornano nella stessa sessione;
- una trascrizione che dice «coincide con…» o una lettura fatta sull'HTML
  (LacusCurtius) non è una lettura dell'immagine: nelle revisioni di
  Tolomeo e di Valente erano proprio quelle le parti da rifare;
- una scansione locale troppo piccola (Morin) si sostituisce con l'immagine di archive.org,
  `archive.org/download/<id>/page/nN_w2000.jpg`, salvata in `pagine/` col numero stampato, che si
  controlla sull'intestazione (la copia di Morin salta la p. 664, e la mappa cambia da lì); le
  pagine a due colonne si tagliano con un margine (`-crop 62%x100%+0+0`, e `-gravity NorthEast`
  per la destra), o la colonna perde l'inizio delle righe;
- le foto di Pingree (Valente) sono doppie pagine a bassa risoluzione:
  `magick foto.png -crop 50%x100% +repage -resize 170% metà-%d.png`, o ϛ̄
  (6) e ζ (7) non si distinguono.
