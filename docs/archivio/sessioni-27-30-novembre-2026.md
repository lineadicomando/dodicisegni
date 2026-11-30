# Le sessioni, dal 27 al 30 novembre 2026

Archivio di `docs/sessioni.md`: dalla 0.29.0 alla 0.30.0 (l'ingresso del
sito, la voce 33, i documenti di lettura) e la ricerca delle
rappresentazioni di Lilly che ha aperto le voci 52-55. Si cerca per parola.

- **27 novembre 2026.** Nessuna voce: lavoro chiesto dal proprietario.
  0.29.0: l'oraria diventa l'ingresso (`/`) e il tema natale passa su
  `/natale`, coi rinvii 301 dei vecchi indirizzi in `lib/rinvii.ts`
  (`docs/decisioni.md`); slogan e descrizione aprono con l'oraria. La prima
  CI è caduta per un tetto: la prova della Luna cosignificatrice a 5069 ms
  su 5000, rilanciata e passata, poi con un tetto suo di 20 secondi
  (`cc7f8f7`). 0.29.1: «Astrologia oraria» come titolo e voce del menù; i
  tag dell'anteprima in `AnteprimaSociale.svelte` con `twitter:image` e
  `og:image:type`, anche sulla pagina d'errore. Provato il menù nel browser:
  con la voce più lunga, fra 34 e 38rem i pulsanti scendevano sotto il
  menù, e la soglia è passata a 38rem; corretti due difetti che c'erano già
  (sul telefono la sottolineatura della prima riga copriva la voce sotto, e
  nella seconda era larga quanto la colonna). Pubblicate tutte e due.
  Poi riordinati i documenti per leggere meno a ogni ripresa: le ragioni dei
  vincoli e della versione passano da `CLAUDE.md` a `docs/vincoli.md`, e le
  fonti da `CLAUDE.md` e `docs/lavorare.md` a `docs/fonti.md`; `CLAUDE.md`
  tiene le regole e l'elenco dei documenti.
- **29 novembre 2026, voce 33.** Riaperta dal proprietario con la ripresa
  di dodicicase, e chiusa. In `compose.yaml` il servizio `motore`: stessa
  immagine, volume delle località in sola lettura, nessuna porta, profilo
  `motore` perché `docker compose up` in locale non lo avvii. Sul server
  l'override gli toglie il profilo (`profiles: !reset []`), perché il
  deploy lancia `up` senza profili, e gli dà IP fisso e alias
  `dodicisegni-motore.local` sulla rete interna; nessun vhost. Avviato con
  `docker compose up -d motore`, senza ricostruire né fermare `web`:
  l'immagine non cambia, perché `compose.yaml` e i `.md` sono in
  `.dockerignore`. Controllato che l'applicazione non registri le
  richieste: nel log va solo lo stack di un errore imprevisto
  (`lib/server/errors.ts`), senza l'indirizzo. Verificato in locale (200
  dalla rete compose, porta chiusa dall'host) e sul server (200 con
  `X-Dodicisegni-Version` da un container della rete interna, nessuna
  data nel log; la prova di contratto di dodicicase passa contro questa
  istanza). Un inciampo, in `docs/lavorare.md`: da questa cartella
  l'immagine non si costruisce, perché le icone generate sono collegamenti
  verso `~/Progetti-dati`. Nessuna versione.
- **29 novembre 2026, senza voce.** Lavoro chiesto dal proprietario, tutto
  pubblicato. 0.29.2: l'informativa (`/privacy`) dichiara l'IP abbreviato,
  il log degli errori e il conteggio per percorso (`7193c56`). 0.29.3: nel
  menù Elezione dopo Transiti, poi Cielo e Vedica (`bc363db`). 0.30.0: i
  documenti di lettura non rifiutano più temi e portano l'avviso del footer
  (`50bdd84`, scelta in `docs/decisioni.md`, *Il sito*): l'oraria giudica
  anche salute, morte, cause e denaro ricordando che non sostituisce il
  parere di professionisti, e il tema natale e vedico hanno lo stesso avviso
  al posto del divieto di consulenze; cambiate di conseguenza le
  descrizioni di `compute_horary` e `lettura_oraria` e il testo della
  sezione «Prompt per un'AI». Poi riordinati i documenti: `decisioni.md`
  diviso in sezioni per ambito, le sessioni fino al 14 novembre in
  `docs/archivio/`, `TODO.md` riallineato.
- **30 novembre 2026, senza codice.** Il proprietario ha chiesto se in Lilly
  ci siano rappresentazioni grafiche che rendano più chiara la lettura della
  ruota. Sfogliato il libro intero a miniature; l'esito e l'elenco delle
  figure sono in `docs/esaminato.md` (*Le rappresentazioni grafiche*), il
  lavoro nelle voci 52-55, rimandate a un'altra sessione. Lette e salvate in
  `texts/` le pp. 35, 91, 92, 164, 187, 399, 437, 439, 500 e 509-511. Riordinati i documenti per leggere meno:
  `esaminato.md` e `lavorare.md` divisi in sezioni, le sessioni del 14 e 15
  novembre in archivio. Controllati contro il codice i file, i nomi e i
  conteggi citati.
