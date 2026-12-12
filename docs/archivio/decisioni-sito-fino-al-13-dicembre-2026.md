# Le decisioni sul sito, la lingua e il progetto, per intero (fino al 13 dicembre 2026)

Il testo completo della sezione *Il sito, la lingua e il progetto* di `docs/decisioni.md`, come
stava alla 0.56.0. In `decisioni.md` resta la forma breve, che basta a riprendere il lavoro; qui le
ragioni e le alternative scartate, da cercare per voce o per parola.

## Il sito, la lingua e il progetto (testo intero)

- **Cloudflare resta davanti al sito e si dichiara; i log non si attivano.**
  Scelte del proprietario, 30 novembre 2026 (voce 59). Cloudflare serve a non
  esporre il server, e `/privacy` dice che vede le richieste in chiaro, dati di
  nascita compresi. I rapporti d'errore NEL restano accesi e si dichiarano
  (prima si era detto di spegnerli): possono portare l'indirizzo coi parametri,
  anche per una risposta 400, e il testo lo dice. Il testo segue il server com'è,
  senza registro degli accessi: chi ne attiva uno cambia prima l'informativa. Il
  proprietario l'ha riletto lo stesso giorno.

- **Le tabelle larghe scorrono da sole, e nessuna colonna si nasconde.** Scelto dal
  proprietario il 30 novembre 2026 (voce 56): in una tabella di dignità ogni colonna è una
  regola della scuola. Solo la distribuzione abbrevia le intestazioni, alla vista. Sopra
  gli 80rem la tabella si mostra intera, anche oltre la colonna: il margine le basta.

- **La prosa del sito si rivede con la skill di scrittura italiana anti
  pattern AI, senza «anima» decorativa.** Chiesto dal proprietario il 30
  ottobre 2026, senza calibrare una voce d'autore: perimetro le pagine
  informative, il README e i testi visibili delle pagine di calcolo; fuori i
  documenti di lettura e le descrizioni MCP, che leggono le AI. Si tolgono le
  negazioni che smentiscono un equivoco che il lettore non ha, le chiuse a
  effetto che ripetono il paragrafo, le ripetizioni; restano le negazioni
  che correggono un equivoco reale («due zodiaci non sono due astronomie»)
  e le frasi che enunciano i principi del sito. Niente prima persona, niente
  aneddoti: la voce è sobria e impersonale («il sito», «il motore»). Fatti,
  fonti, link, ancore, tavole e `<Meta>` non si toccano in una revisione di
  forma. Il lavoro è in `750708f`.

- **La terza modalità è «mutevole», e «mobile» non nomina nessuna
  modalità.** Scelto dal proprietario il 30 ottobre 2026, voce 30. Per il
  greco, il latino, Lilly (p. 88), il sanscrito (*cara*) e la scuola di
  Bezza i «mobili» sono i cardinali, mentre la divulgazione italiana di oggi
  chiama così Gemelli, Vergine, Sagittario e Pesci: la parola diceva le due
  cose anche nel repo. `Modality` è `cardinale | fisso | mutevole`, e il
  Jyotisha usa le stesse parole (*cara* cardinale, *sthira* fisso,
  *dvisvabhāva* mutevole; la nota è in testa a `varga.ts`). «Mutevole» e non
  «comune» perché è la parola che la divulgazione mette accanto a «mobile»;
  il glossario dice i nomi antichi. Le fonti sono in
  `texts/occidentale/modalita-nomi-italiani-2026`.

- **Il glossario è una pagina per famiglia, e le parti indiane di `/metodo`
  sono pagine proprie.** Scelto dal proprietario il 28 ottobre 2026, con la
  voce 8: `/glossario` più `tema`, `tempo` e `jyotisha`; `/metodo/nakshatra`,
  `dasha`, `varga`, `drishti` e `panchanga`. Il glossario dice che cos'è un
  termine e rimanda, `/metodo` dichiara con quale convenzione lo si calcola: il
  taglio è scritto in testa a
  `apps/web/src/routes/(informativa)/glossario/jyotisha/+page.svelte`. Niente
  marcature FAQ, per la ragione scritta sopra `strutturati` in `Meta.svelte`;
  i cappelli delle sezioni restano come sono.

- **Il dominio non entra nel codice.** `Meta.svelte` compone gli indirizzi da
  `page.url.origin`, e in produzione è `ORIGIN` a dirlo: il cambio di dominio è
  configurazione. Da SvelteKit 3 è configurazione della build e non
  dell'avvio, perché `paths.origin` finisce nel server compilato: cambiare
  dominio vuol dire rifare la build, o l'immagine. Scelto il 18 ottobre 2026
  contro l'alternativa degli header del proxy (`PROTOCOL_HEADER`,
  `HOST_HEADER`), che avrebbe lasciato l'immagine indipendente dal dominio ma
  appesa alla configurazione del proxy.

- **Il dominio principale è `https://dodicisegni.it`, senza `www`.** Scelto
  dal proprietario il 30 ottobre 2026, con la voce 28. Coincide col nome del
  sito (`SITE_NAME`), quello che Google mostra accanto all'indirizzo; una parola
  chiave nel dominio non pesa sul posizionamento, e `12segni` resta il nome
  breve e il dominio di servizio (la riga qui sotto). Senza `www` perché è
  più corto e il sito non ha cookie da separare. `www.dodicisegni.it`,
  `12segni.it` e `www.12segni.it` reindirizzano lì, con percorso e query,
  così chi sente «dodici segni» e scrive `12segni` arriva lo stesso.

- **`12segni` non è un secondo marchio.** È il dominio di servizio e il nome
  breve sotto l'icona, dove sette caratteri sono il tetto. Nella prosa il nome
  è uno solo.

- **L'ingresso del sito è l'astrologia oraria.** Scelto dal proprietario il
  27 novembre 2026 (0.29.0). `/` è l'oraria, prima voce del menù col nome
  «Astrologia oraria» (minuscola come «Tema natale»); il tema natale è su
  `/natale`. I collegamenti vecchi non si rompono: `lib/rinvii.ts`, chiamato
  da `hooks.server.ts`, manda con un 301 `/?date=…` senza `house` (un tema
  natale condiviso col «Copia link») a `/natale`, e `/oraria` a `/`. Le due
  pagine si distinguono da `house`, che un'oraria completa porta sempre e un
  tema natale mai. Slogan e descrizione del sito (`lib/project.ts`) aprono
  con l'oraria; nello slogan «vedica» e non «Jyotisha», perché lo capisce
  chi non è del mestiere. Ogni sezione, ingresso compreso, si intitola col
  suo nome: `SITE_TAGLINE` non è più un titolo, solo lo `slogan` dei dati
  strutturati.

- **L'anteprima sociale è il sigillo, uguale per tutte le pagine.** Scelto dal
  proprietario il 27 novembre 2026 (0.29.1), fra il sigillo senza scritte di
  oggi (`static/og.png`) e il marchio intero con ☉ ☽ e il nome, che avrebbe
  chiesto glifi e testo convertiti in tracciati (la build Docker non ha
  font, `scripts/build-icons.mjs`). I tag stanno in
  `components/AnteprimaSociale.svelte`, usato da `Meta` e dalla pagina
  d'errore; quest'ultima senza `og:url` né canonico.

- **Il linter ha regole e nessun formattatore.** ESLint con typescript-eslint
  e eslint-plugin-svelte, regole scelte una per una e nessun preset acceso in
  blocco (`eslint.config.js` dice perché ciascuna). Un formattatore
  rifluirebbe la prosa dei commenti, che è mandata a capo a mano. Deciso il
  27 ottobre 2026, con la voce 9.

- **Il contatto del piè di pagina sta nel `.env`, non nel codice.** Chiesto dal proprietario il
  5 dicembre 2026 (0.42.4): `CONTACT_EMAIL`, letto alla build da `vite.config.ts`, dall'ambiente
  o dal `.env` della radice, lo stesso di docker compose, che lo passa come argomento della
  build. È di chi gestisce l'istanza, come `REPOSITORY_URL`: senza, il piè di pagina non ne
  scrive nessuno, e un valore che non è un indirizzo ferma la build. Sul server va nel `.env`
  di `/srv/dodicisegni`, accanto a `ORIGIN`.

- **Il fondo di un disegno lo può scegliere chi lo mostra.** Voce 64 (0.42.3), chiesta dal
  proprietario per dodicicase il 5 dicembre 2026. `background=none` toglie il rettangolo,
  `background=<esadecimale>` lo dipinge di quel colore; senza, resta quello del tema. Vale
  per la ruota, la bi-ruota, le due figure di Lilly e il corso, e non per il quadro vedico,
  che è congelato e lo rifiuta (`FONDO_NON_VALIDO`). Cambia solo il fondo, coi tasselli che
  staccano un segno dalle linee: i colori dei glifi restano quelli del tema. Un colore
  lontano dal tema si accetta, e la rotta dice che può spegnere i glifi; un controllo del
  contrasto deciderebbe per chi mostra il disegno. Senza fondo, i tasselli restano del
  colore `sfondo` del tema. La CLI e i tool MCP non hanno il parametro: un agente e un file
  salvato non hanno una pagina sotto.

- **`ruota` e `lettura` restano AGPL, come tutto il repo.** Scelta del
  proprietario, 14 novembre 2026 (voce 34). La doppia licenza serviva a
  dodicicase, allora fermo. Se si riapre la questione, la condizione che la rendeva
  possibile va ricontrollata: un solo autore su quei pacchetti
  (`git shortlog -sne HEAD -- packages/ruota packages/lettura`).
