# Esaminato, e lasciato stare

Cose cercate, lette o misurate e lasciate fuori, con il perché: servono a
non rifare la stessa indagine. Ciascuna dice che cosa la farebbe riaprire.
Si legge solo la sezione di ciò che si tocca (`grep -n '^## '`).

## L'oraria di Lilly e le altre

**Le scuole d'oraria che verranno, non pianificate.** Note dalla voce 17.
Ciascuna sarebbe un classificatore sul corso di `corso.ts` e un pacchetto di
tavole come quelli di `dignita-*.ts`. La linea araba e medievale
(Māshā'allāh, Sahl ibn Bishr, Bonatti): il trattato delle interrogazioni di
Bonatti non è ancora stato cercato nella scansione di
`texts/occidentale/bonatti-decem-tractatus-1491`, e le sue sei negazioni
della perfezione (refranazione, evasione, proibizione, abscissione,
contrarietà, ritorno della luce) non coincidono coi nomi di Lilly; le
traduzioni inglesi moderne (Dykes) sono protette. Il prashna del Jyotisha:
il *Prasna Marga* e soprattutto la Krishnamurti Paddhati, in cui un numero
da 1 a 249 fissa il grado dell'Ascendente e i sotto-signori vengono dalle
proporzioni vimshottari già in `nakshatra.ts` e `dasha.ts`; i diritti sui
libri di Krishnamurti sono da verificare.

**Le figure del libro II di Lilly che il motore non riproduce.** Esaminate il
30 ottobre 2026 con la voce 17, chiusa (le prove in `oraria-lilly.test.ts`,
le trascrizioni nella copia locale della fonte). La figura di p. 238 (1635)
è incoerente in sé: case per circa le 12:30, pianeti per quasi un giorno
dopo. A p. 220 il motore vede una proibizione del Sole che Lilly legge a
favore. A p. 241 la Luna di Lilly è in quinta per la regola dei cinque gradi
e quella del motore in quarta per sei primi, e il testo dà «♃ Lord of the
Houre» contro la figura. Nessuna delle tre chiede un cambio del motore; la
seconda, se un giorno si volesse, è una lettura da decidere. Per leggerne
altre: le date di Lilly sono giuliane (+10 giorni nel Seicento); «hora
meridiana» è il mezzogiorno vero, da convertire in tempo medio con
l'equazione del tempo (nel novembre 1645, le 11:45); nel PDF locale la
pagina stampata N è la PDF N + 34 almeno fino a p. 289, salvo la numerazione
disordinata di pp. 182-185; le figure si trovano
con miniature delle pagine, perché l'OCR non le legge. Sono state cercate e
lette tutte le figure fra le pagine PDF 200 e 330 (stampate 166-296); il
libro II continua oltre, e lì non sono state cercate.

**Le tavole di Lilly, rilette il 14 novembre 2026 (voce 49).** Le tavole di
pp. 104, 115 e 145, i moti medi di pp. 57-80 e le soglie di pp. 113 e 122
sono state confrontate una per una con l'immagine della pagina e combaciano
con `dignita-lilly.ts`, `condizioni-lilly.ts` e `oraria-lilly.ts`; il
dettaglio è in
`docs/archivio/sessioni-voce-49-riga-1.md`. Non vanno ricontrollate finché quei file
non cambiano. La frustrazione estesa a ogni aspetto e la ricezione mutua
mista che non conta sono letture dichiarate, non sviste: le farebbe riaprire
un luogo del libro II in cui Lilly le applica diversamente.

**Le rappresentazioni grafiche in *Christian Astrology*.** Cercate il 30
novembre 2026 su tutte le 894 pagine del PDF, a miniatura, guardando poi da
vicino quelle che le voci 52-55 citano: la figura quadrata col cartiglio (52,
chiusa) e il corso (53, chiusa), gli antiscia (54) e lo speculum (55).
Lasciate: le cornici tonde, stellate e ornate (pp. 177, 196, 385, 399, 437,
439: stesso contenuto della quadrata); la conta delle testimonianze pro e
contro (p. 241: pesarle è già giudicare); la tavola per i giorni critici
della malattia (p. 294); le due colonne di fortezze e debolezze
(pp. 178-180: il dato c'è già in `LillyConditionsTable.svelte`). Lilly non
traccia linee d'aspetto in nessuna delle figure guardate da vicino. Figure
viste a miniatura oltre quelle già lette, in pagine del PDF (la stampata è
N − 34 dove si è controllato): 419, 423, 424, 426, 429, 431, 433, 435, 449,
451, 453, 455, 470, 471, 473, 476, 486, 489, 501, 502, 504, 505, 507 (libro
II); 534, 770, 776 (libro III). Se una dottrina nuova le chiede, si parte da
qui.

## Le scuole occidentali

**Esilio e ricezione in Valente.** Cercati il 30 ottobre 2026 (voce 26)
nell'indice II di Kroll, lettere δ, ε e υ, e riletti i luoghi. ὑποδοχεύς
(«ricevitore», pp. 103 e 105) è in II.31 il signore del segno in cui sta un
luminare, sinonimo di οἰκοδεσπότης, come annota Kroll a p. 102: il
dispositore, non una ricezione fra due pianeti. ἐναντίαι μοῖραι (p. 70, 16)
sono gradi «contrari», non il segno opposto al domicilio. Nessun lemma per
l'esilio. Le ricezioni di `valente` restano quelle comuni, come dice
`VALENS_RECEPTION_SOURCE`, e la scuola non ha esilio, come dice la sua riga
`source`. Le trascrizioni in `texts/occidentale/valente-anthologiae-kroll-1908`.

**Alan Leo come scuola delle dignità.** Letto il 30 ottobre 2026 (voce 19),
in `texts/occidentale/leo-how-to-judge-a-nativity-1928/trascrizioni.md`.
Nella 4ª ed. di *How to Judge a Nativity* (p. 27, testo del 1903) i domicili
sono i tradizionali e Urano e Nettuno non ne hanno («for the present they
may be taken as substitutes for the Sun and Moon»); nel 1912 (*The Art of
Synthesis*, p. 117) li dà ad Acquario e Pesci. La colonna «Strong» di p. 27
(Mercurio nel Cancro, il Sole nello Scorpione…) non ha una regola scritta, e
«Weak» è l'esilio. I decani per triplicità (pp. 92-99) sono uno strumento
per leggere l'Ascendente, coi signori tradizionali e aggiunte moderne non
sistematiche («Saturn or Uranus»), non una dignità. Una scuola «leo»
dovrebbe scegliere fra le sue edizioni: è una dottrina nostra.

**I punti 5-4-3-2-1 «medievali».** I siti li attribuiscono alla tradizione
medievale senza un testo. In Bonatti non ci sono: i capitoli delle dignità
non danno punti, e il solo conto (trattato delle rivoluzioni, PDF p. 484) è
domicilio 5, esaltazione 4, termine 5, triplicità 3, per scegliere il
signore dell'anno. Da cercare in al-Qabīṣī o Ibn Ezra, se mai servisse.

## Il Jyotisha

**Due verifiche sulla hora, senza esito.** Dalla voce 5, chiusa il 30
ottobre 2026. *La Kashinatha su Leone e Cancro*: il motore segue Rao
(2003), «Leo and Cancer form a pair», e manda la hora del Sole al Leone e
quella della Luna al Cancro anche lì; PyJHora manda tutto il Leone al Leone
e tutto il Cancro al Cancro (`planet_hora_dict_for_odd_even_signs`). La
carta 1 di Rao (p. 4 del PDF, trascritta) non distingue le due letture, e
che cosa faccia Jagannatha Hora non si trova in rete (cercato il 30 ottobre
2026); servirebbe il programma, che gira su Windows. Se Rao stesso, in un
testo successivo, la desse come PyJHora, cambiano la riga `source` della
Kashinatha in `hora.ts` e il test della coppia in `varga.test.ts`. *La
parivritti alternata*, che PyJHora chiama «Somanatha» (dispari dall'Ariete in
avanti, pari dai Pesci all'indietro): cercata lo stesso giorno, compare come
voce di menù anche in Deva Guru («D2 Somanath», accanto a un «D2
Samasaptaka»; `texts/tecnica/deva-guru-varga-2026`), dove «Somanath» è il
nome di una famiglia di varga (D-2, D-3, D-9), ma nessuno ne scrive la regola
con un nome. Entra solo con un autore.

**Le relazioni dei nodi e la debolezza del 6.53, nel Jyotisha.** Ferme
senza fonte (voce 19). Santhanam (vol. I, p. 41) dà le relazioni di Rahu e
Ketu secondo altri testi, non secondo 3.55; *durbalāḥ* di 6.53 non ha una
soglia nel verso. Entrano se una fonte con un nome le dà.

**Una seconda fonte per l'esaltazione dei nodi nel Jyotisha.** Chiusa col
BPHS stesso, 47.34-36. Santhanam in nota a 3.50 rimanda alla sua traduzione
dello *Horasara*, p. 20, non trovata su archive.org; l'altra, Subrahmanya
Sastri (1949), è in `texts/jyotisha/horasara-subrahmanya-sastri-1949`,
protetta, e per i nodi non è stata letta.

**Gli esempi di Santhanam che non seguono i versi.** Letti il 30 novembre
2026 (voce 49), e lasciati stare: nella carta dei pada (vol. I, p. 295) il
nono e il decimo restano nel settimo dal bhava, contro 29.4; nella tavola
della chara dasha (vol. II, p. 556) il Capricorno ha 5 anni dove il conto ne
dà 2, e lo Scorpione 6, cioè Marte, mentre Ketu, che la carta stampa nel
Leone e non opposto a Rahu, ne darebbe 9. Gli altri nove segni della tavola
tornano, e l'Acquario pure.

## Il motore e le case

**Le fonti per le cuspidi che sembrano indipendenti e non lo sono.** Da non
ricontrollare: **astro.com** e le sue tavole delle case in PDF, **AstroSeek**,
**Cafe Astrology**, **AstroLibrary**, e ogni libreria costruita su `pyswisseph`
o `sweph` (Kerykeion, flatlib, immanuel). Sono tutte lo stesso motore visto da
fuori. Le cuspidi sono ancorate in `houses.test.ts` a RadixPro e ad Astrolog
compilato senza Swiss Ephemeris, e il commento in testa al test dice perché.

Se un giorno servisse un secondo ancoraggio, la strada c'è ed è di pubblico
dominio: **Dalton, *The Spherical Basis of Astrology* (1911, settima edizione,
che incorpora le Raphael's Tables of Houses)**, su archive.org come
`sphericalbasisof00dalt`, senza restrizioni, cuspidi Placido al primo d'arco per
le latitudini da 22 a 60. L'OCR delle tabelle è illeggibile ma le pagine si
leggono a vista. Le tavole di Koch (le sue *Häusertabellen* del 1971 e il *Koch
Book of Tables* di Michelsen) ci sono, ma in prestito, non scaricabili.

## Le dipendenze e l'interfaccia

**`sprintf-js` sotto `electron-builder`.** Fino a ottobre 2026 `npm audit`
lo dava moderato in tutte le versioni, con `roarr`, `global-agent`,
`@electron/get` e la catena di `app-builder-lib`, senza un rimedio vero; il
30 ottobre 2026 non lo segnala più, anche se la catena è ancora installata.
Girava solo quando si costruisce l'AppImage, e nell'AppImage non entra.

**`deepmerge` sotto SvelteKit.** Resta dalla voce 29, chiusa il 30 ottobre
2026, quando gli avvisi di `npm audit` erano nove: `electron` è passato alla
43.8.4 (fissata esatta in `apps/desktop/package.json`, e l'AppImage
ricostruita parte), `zod` alla 4 (l'SDK MCP 1.32.1 accetta `^3.25 || ^4.0`;
lo schema di `tools/list` ha perso `additionalProperties: false`, che zod 3
dichiarava senza applicarlo, e gli interi hanno preso i limiti dei numeri
sicuri; per il resto è identico), e `npm audit fix` ha aggiornato
`body-parser`, `@hono/node-server`, `fast-uri`, SvelteKit (3.1.1) e
adapter-node (6.0.1) dentro i manifesti. Restano quattro avvisi bassi su
`deepmerge`, sotto `@sveltejs/vite-plugin-svelte`, `kit` e `adapter-node`:
il «fix» che `npm audit` propone è una versione 0.0.x di SvelteKit, cioè un
ritorno indietro di anni. Non si segue; si aspetta un aggiornamento di
`vite-plugin-svelte`, e `npm audit` dice quando.

**L'avviso di Chrome sui campi di modulo senza `id` né `name`.** Compare in
console come *issue*, «A form field element should have an id or name
attribute». Contati il 30 ottobre 2026: le due caselle di
`BirthForm.svelte`, una di `ChartSettings.svelte`, le caselle dei varga in
`JyotishaSettings.svelte` (una per varga), l'area di testo di
`StrumentiLettura.svelte`, una casella in `elezione`, due pulsanti di scelta
in `vedica` e la casella della casa derivata in `oraria`. `MomentFields` e
`LocationSearch` un `id` ce l'hanno.
Non è accessibilità: stanno dentro un `<label>`, o hanno un `aria-label`
(l'area di testo di `StrumentiLettura.svelte`), che è ciò che li nomina.
Riguarda l'autocompilazione del browser, che senza `name` non sa che
cosa proporre, e il progetto in parte la spegne già (`autocomplete="off"` in
`BirthForm.svelte` e in `LocationSearch.svelte`). Prima di
aggiungere `name` per zittire l'avviso va ricordato che un browser che ricorda
date e luoghi di nascita costruisce lo stesso archivio che il service worker si
rifiuta di costruire (`lib/cache-policy.ts`).

## La revisione del 13 novembre 2026

**La revisione del 13 novembre 2026: letto e trovato a posto.** Tre letture
dell'intero progetto (motore, `apps/web`, i pacchetti minori col desktop),
con prove eseguite sul server compilato in locale e circa settanta chiamate
ai tool MCP. I difetti sono le voci 35–48 del `TODO.md`; ciò che non è stato
letto è la voce 49. Questo è ciò che è stato controllato senza trovare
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
- *desktop* (letto, non eseguito): server su `127.0.0.1`, `nodeIntegration`,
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
