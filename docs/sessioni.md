# Le sessioni

Una voce per sessione di lavoro, in ordine di tempo: che cosa si è chiuso,
le scelte prese strada facendo e le misure fatte. **Non si legge intero**: si
cerca per numero di voce, per versione o per parola. Le scelte che restano
valide stanno anche in `docs/decisioni.md`; le tavole delle voci chiuse e
delle versioni in `docs/storia.md`. In `docs/archivio/` le più vecchie:
`sessioni-fino-al-14-novembre-2026.md` (voci 5, 25, 26, 35–48 e 50) e
`sessioni-voce-49-riga-1.md` (14 e 15 novembre, voci 49 e 51).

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
  (`minmax(0, 1fr)`), le tabelle larghe sono la voce 56. A 360 punti le
  voci della figura sono piccole, circa 7 punti.
- **30 novembre 2026, voce 53.** La linea del corso (0.30.2), chiusa. Le
  scelte proposte con una misura su 120 figure di Roma 2026 (Saturno: in
  mediana 89 separazioni, 19 senza la Luna; ogni modo cita uno o due eventi)
  e prese dal proprietario (`docs/decisioni.md`, *L'oraria*). Su 300 figure e
  252 eventi, ogni evento di un modo tocca almeno una linea disegnata.
  `packages/ruota/src/corso.ts` e `corso-svg.ts`; le prove hanno una figura
  per ciascuno dei sette modi, e sono state guardate cadere. Nella pagina le
  stesse righe a parole per chi non vede il disegno. Corretti i conteggi
  scritti a mano che la 52 aveva lasciato indietro (README, `seo.ts`, la skill).
