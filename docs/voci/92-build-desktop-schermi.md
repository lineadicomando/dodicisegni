# 92. Controllare la build di produzione, il desktop e gli schermi stretti

**Priorità media, taglia media. Aperta il 24 dicembre 2026**: la revisione della 0.59.0 ha provato solo
il server di sviluppo. La 88 ha poi aggiornato `vite` a 8.4 e `rolldown` a 1.6, e del server compilato
ha provato solo quattro pagine, i loro script e qualche rotta. Dopo le voci 90 e 91, così si guarda ciò che si pubblica. È un controllo: un difetto
piccolo si corregge qui, uno grande apre una voce.

## La build di produzione

- [ ] `npm run build` e `npm start -w @dodicisegni/web`: tutte le pagine di `navigation.ts` e le
      informative, le rotte nuove (`returns`, `profections`, `directions`, `placidus`, `synastry`,
      `composite`, `davison` e i `/wheel`), le risposte uguali a quelle della CLI.
- [ ] L'immagine Docker, `target: runtime`: `ephemerisMode` `swisseph`, i PNG **coi glifi** (senza font
      escono di sole linee, e nessun errore lo dice), il server MCP che elenca 23 tool.
- [ ] Il service worker in un browser vero: il guscio in cache, nessuna risposta di `/api` e nessuna query
      nelle chiavi; l'aggiornamento da una build all'altra; fuori rete.
- [ ] Il pool sotto carico: richieste lente e brevi insieme, stesse risposte che da sole.
- [ ] Nel client compilato nessuna traccia di `sweph` né delle effemeridi; console senza errori.

## Il desktop

Il metodo, senza toccare schermo e profilo veri: `docs/lavorare.md`, *Il desktop e il server*.

- [ ] Avvio, seconda istanza, chiusura; le sezioni nuove Rivoluzioni e Relazioni.
- [ ] I mai provati (`docs/esaminato.md`, *La revisione del codice*): gli appunti, col prompt per un'AI, il
      dialogo di salvataggio di SVG e PNG, l'AppImage montata.
- [ ] Il prompt dal desktop **non** porta indirizzi, come la pagina dice.
- [ ] Windows resta fuori, se non c'è una macchina: si scrive, non si dà per provato.

## Gli schermi stretti

Il metodo, con gli `iframe` e le soglie del menù: `docs/lavorare.md`, *La pagina nel browser*.

- [ ] A 360 punti, chiaro e scuro, **coi risultati a schermo**: `/`, `/natale` (primarie, secondarie,
      progressioni), `/rivoluzioni` (solare coi due confronti e le profezioni; lunare; siderale),
      `/relazioni` (tre sezioni), `/transiti`, `/cielo`, `/elezione`, `/metodo`, `/privacy`. Nessuno
      scorrimento di lato della pagina, tabelle larghe in `TabellaLarga`.
- [ ] Il menù a 360, 560, 700, 710 e 730 punti.
- [ ] Le ruote a 360 punti: sigle e glifi leggibili, tocco sui pianeti. Già noto: la sigla MC esterna della
      bi-ruota può toccare il glifo vicino.
- [ ] Chrome, Firefox e WebKit nella VM (`cmdln-vm-test`).

**Cifra**: nessuna, se non esce niente. **Verifica**: ogni riga spuntata con che cosa si è guardato; ciò
che è a posto va in `docs/archivio/revisione-del-codice.md`.
