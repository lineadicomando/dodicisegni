# La revisione del codice: che cosa è risultato a posto

Non va ricontrollato finché il codice lì non cambia. I difetti trovati sono nelle
versioni (0.27.0-0.37.1); ciò che è stato lasciato com'è, o mai provato, resta in
`docs/esaminato.md`.

## La revisione del 13 novembre 2026

**La revisione del 13 novembre 2026: letto e trovato a posto.** Tre letture
dell'intero progetto (motore, `apps/web`, i pacchetti minori col desktop),
con prove eseguite sul server compilato in locale e circa settanta chiamate
ai tool MCP. I difetti sono le voci 35-48; ciò che non era stato letto, la voce 49
(sotto). Questo è ciò che è stato controllato senza trovare
niente, e non va ricontrollato finché il codice lì non cambia:
- *i vincoli di `CLAUDE.md`*: nessun `async`, timer o Promise in
  `packages/core/src`, CLI compresa; nessuna scrittura sul contesto in cache
  (`zodiacContext` copia, i chiamanti copiano `warnings`); nel client solo
  `import type` da `core`; `ruota/png` solo in `lib/server/wheel-response.ts`;
  nessuna tabella Svelte riceve `NatalChart`; `lettura` senza import né
  dipendenze; `ruota/src` senza `core`;
- *SQL e iniezione*: tutto parametrizzato, `%` e `_` del `LIKE`
  neutralizzati, `limit` chiuso a 50; i due `{@html}` (`Meta.svelte`, JSON-LD
  con `<` neutralizzato; `QuadroVedico.svelte`, SVG senza stringhe
  dell'utente); in `ruota` l'unica stringa esterna è `label`, con escape;
  l'HTML reso dal server non contiene niente della query; nell'importazione
  nessun nome di voce degli zip diventa un percorso;
- *service worker e cache*: `/api` escluso, chiave per percorso, il corpo
  conservato senza dati di nascita; `cache-control: private` sulle risposte
  con una nascita e `no-store` su «adesso»;
- *MCP*: nessuna scrittura su stdout fuori dal protocollo; ogni gestore
  restituisce `isError`, nessuna eccezione esce; date, ore e fusi malformati
  danno `ChartError` leggibili;
- *desktop* (eseguito il 30 novembre): server su `127.0.0.1`, `nodeIntegration`,
  `contextIsolation` e `sandbox` ai default sicuri, `window.open` negato,
  `will-navigate` confinato all'origine interna, solo http(s) verso
  `shell.openExternal`, server chiuso su `will-quit`;
- *il motore ai bordi*: anni 0000, 0001 e 9999, 30 febbraio, `23:60`, l'ora
  inesistente compreso il giorno saltato di Apia, il navamsa ai gradi tondi,
  l'arco rovesciato, la terminazione di `bisect`, della sezione aurea e dei
  cicli delle albe, la cache di `initEphemeris` (una voce sola);
- *il disegno*: nessun `NaN` in 288 quadri vedici (nove graha in un segno,
  ogni lagna e stile) né nelle ruote con uno stellium a cavallo di 0°, senza
  case o senza corpi; i tetti alla larghezza del PNG e all'arco
  dell'elezione reggono;
- *`npm audit`*: le due segnalazioni che arrivano in produzione (`hono`)
  riguardano il trasporto HTTP dell'SDK MCP, che qui non si usa.

Lo farebbe riaprire una modifica alla catena di calcolo, al pool, al service
worker o a `main.ts` del desktop.

## La revisione chiusa il 30 novembre 2026 (voce 49)

**A posto, da non rifare finché il codice lì non cambia**: `ruota` (`glyphs.ts`,
`types.ts`, i tre PNG di produzione con tutti i glifi); in produzione nessuna data di
nascita nei log di Caddy e dei container, `/api` fuori dalla cache di Cloudflare, rinvii di
un salto; GeoNames con risposte HTML, vuote o troncate; il desktop (importazione interrotta,
fallita, intera, seconda istanza, server che cade, collegamenti esterni); collegamenti
interni, `id` doppi, esportazione SVG e PNG, ricerca del luogo e ruota da tastiera,
Lighthouse a 100 di accessibilità su oraria, natale e cielo.

## La revisione del 5 dicembre 2026 (voce 71)

Del codice cambiato da `107737f` alla 0.43.0, **a posto**: i raggi e il loro verso, le classi di
ascensione a ±45°, a 70° e vicino allo 0, `beyondSign` e le condizioni di p. 446 (84 figure del 2024
a 45°, −34° e 0°: nessun `NaN`, nessun aspetto oltre il segno compiuto prima dell'uscita); 140 disegni
con antiscia e fondo, da −60° a 70°, senza `NaN` né gruppi aperti; la posa dei glifi su 3000 carte
sintetiche attraverso 0°/360°; `background` validato e senza iniezione; `tipi.test.ts` sui campi
nuovi; i vincoli degli import, `cache-control`, `TabellaLarga`, `SceltaDisegno` e `CONTACT_EMAIL`. I
difetti sono nella 0.44.0.

## La revisione del 24 dicembre 2026, la produzione (voce 92)

Sulla build della 0.62.0, **a posto**: le pagine e i rinvii; 17 risposte di `/api` uguali alla CLI; nel client
nessuna traccia di `sweph`; il pool, 28 richieste lente e 6088 brevi insieme, uguali a quelle da sole (oltre la
coda, 503 `SERVER_OCCUPATO`); l'immagine (286 MB): `swisseph`, sei PNG identici byte per byte a quelli locali,
23 tool, 5 prompt e 2 risorse. In Chrome, Firefox e WebKit: il service worker (niente `/api` né query nelle
chiavi, l'aggiornamento fra due build, fuori rete), le pagine a 360 punti chiare e scure coi risultati, il menù
a cinque larghezze, la console pulita. Il tocco sui pianeti in Chrome e WebKit. Il desktop dall'AppImage
montata: avvio, seconda istanza, chiusura, Rivoluzioni e Relazioni, gli appunti (il prompt porta solo
l'indirizzo del sorgente), il salvataggio di SVG e PNG. Non provato: Windows.

## La revisione della 0.59.0, il resto (chiusa il 25 dicembre 2026, voci 88-96)

**A posto**: nessun `async` nel motore; gli import di `core`, `ruota/png` e `lettura`; 64 coppie di nascite disegnate
senza `NaN`; CLI e MCP uguali su nove casi; i default uguali fra le superfici; `cache-control`, service worker e
`robots.txt` sulle rotte nuove. Fuori dalla revisione: i lettori di schermo e la vedica.

**Le citazioni** (voce 93), rilette sull'immagine opera per opera: Placido, Lilly, Morin XXIII, Valente, Davison, Hand,
Tolomeo, Bradley e Bonatti. Non rilette: Morin pp. 647, 652-659 e la metà bassa di p. 670, confrontate solo con la
trascrizione; delle citazioni anteriori al 5 dicembre, solo il campione (oraria di Lilly e dignità).
