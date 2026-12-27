<!--
  Le convenzioni con cui il sito calcola, dette a chi legge.

  Non è documentazione per chi tocca il codice — quella sta nei commenti, che
  restano la fonte — ma il rovescio del vincolo che regge tutto il progetto: se
  il motore promette predicati che chiunque può ricalcolare, allora deve dire
  con quale convenzione li ha calcolati, e deve dirlo dove il risultato si
  guarda e non solo dentro un `warnings` che nessuno apre.

  Ogni numero qui dentro sta anche in `packages/core`, ed è il posto in cui
  cambia per primo: `orbite.ts` per le orbite, `constants.ts` per corpi e
  sistemi di case, `ayanamsa.ts` per i sei ayanamsa. Le cinque parti
  dell'astrologia indiana, congelata (`lib/congelata.ts`), hanno ciascuna una pagina qui sotto, con le tavole
  di `nakshatra.ts`, `dasha.ts`, `varga.ts` e `drishti.ts`, che
  `jyotisha.test.ts` guarda come `orbite.test.ts` guarda le orbite. Quando
  quelli cambiano, questa pagina è vecchia. Generarla dai valori vorrebbe dire
  ridurre la prosa a una tabella, che è esattamente la cosa che una pagina come
  questa non deve essere; un test però guarda le due tavole delle orbite,
  cella per cella, e cade se `orbite.ts` cambia (`orbite.test.ts`, qui
  accanto). I sistemi di case e gli ayanamsa nessun test li vede.
-->
<script lang="ts">
  import { VEDICA } from '#lib/congelata.js';
  import Meta from '#lib/components/Meta.svelte';
</script>

<Meta
  titolo="Metodo: case, ayanamsa, orbite e dignità"
  descrizione="Le convenzioni con cui il sito calcola: effemeridi, ayanamsa, case, orbite, Parte di Fortuna, le quattro scuole delle dignità e l'oraria."
/>

<h1>Metodo</h1>
<p class="aggiornamento">
  Con quali convenzioni questo sito calcola, e dove le scuole non vanno
  d'accordo.
</p>

<div class="sintesi">
  <ul>
    <li>Il calcolo è deterministico: stessi dati in ingresso, stesso risultato.</li>
    <li>Dove le scuole divergono, la convenzione usata viaggia accanto al numero.</li>
    <li>Quello che i numeri significhino non lo dice mai nessuna pagina di questo sito.</li>
  </ul>
</div>

<p>
  Un tema natale non è una misura: è una misura <em>più</em> una lunga fila di
  convenzioni. Due programmi che partono dalla stessa nascita danno due carte
  diverse, e quasi mai perché uno dei due sbaglia i conti, ma perché contano
  l'inizio dell'Ariete da due punti diversi, dividono le case con due formule
  diverse, chiamano aspetto due angoli diversi. Questa pagina elenca le scelte
  fatte qui, così che chi trova un risultato diverso altrove possa vedere dove
  le due strade si separano invece di chiedersi chi ha ragione. Che cosa
  vogliano dire i termini, in breve, lo dice il <a href="/glossario">glossario</a>.
</p>

<h2 id="predicati">Che cosa il motore dice e che cosa tace</h2>

<p>
  Il confine è netto: il motore emette
  <strong>predicati verificabili</strong>, cioè affermazioni che chiunque può
  ricalcolare dagli stessi dati di partenza seguendo la convenzione dichiarata
  accanto al risultato. «La Luna è a 12°34' dello Scorpione», «sette corpi su
  dieci cadono in segni d'acqua», «Saturno torna diretto il 15 novembre alle
  03:41 UTC» sono predicati. «Saturno in settima ritarda il matrimonio» non lo
  è, e da questo sito non esce.
</p>

<p>
  Il confine non è l'ampiezza del calcolo ma il significato: un conteggio esteso
  a tutto il tema si può fare, un'inferenza su una vita no. È la stessa riga che
  separa il settore diurno dal carattere di chi è nato di giorno: il motore
  produce il primo e tace sul secondo.
</p>

<h2 id="effemeridi">Le effemeridi</h2>

<p>
  Le posizioni vengono da <a href="https://www.astro.com/swisseph/" target="_blank" rel="noopener">Swiss
  Ephemeris</a>, che è lo standard di fatto anche dei programmi commerciali.
  Quando i suoi file di dati non sono installati il motore ripiega sulle
  effemeridi analitiche di Moshier: il sito resta utilizzabile, le posizioni
  scartano di meno di un secondo d'arco dal Sole a Saturno e di un paio sulla
  Luna, di più sui pianeti lenti e lontano dal presente (irrilevante per un
  tema, dove il grado è già una misura fine), e <strong>Chirone non è più
  calcolabile</strong>, perché richiede il file degli asteroidi. Gli scarti
  non vengono dalla documentazione: sono misurati da un test del motore.
</p>

<p>
  Quale delle due strade sia stata presa finisce fra le avvertenze che
  accompagnano il risultato. È la regola generale del motore:
  <strong>il fallimento è parziale</strong>. Un corpo che non si riesce a
  calcolare produce un avviso e non un errore, e la carta arriva lo stesso con
  tutto il resto.
</p>

<h2 id="zodiaco">Lo zodiaco, e i ventiquattro gradi di differenza</h2>

<p>
  I due zodiaci non sono due astronomie: sono due convenzioni su dove cominci
  l'Ariete. Quello <strong>tropicale</strong>, usato dall'astrologia
  occidentale, lo fa cominciare al punto vernale (l'equinozio di primavera),
  che per via della precessione degli equinozi arretra di circa un grado ogni
  settantadue anni. Quello <strong>siderale</strong>, usato dall'astrologia
  indiana, lo àncora alle stelle fisse.
</p>

<p>
  Lo scarto fra i due si chiama <em>ayanamsa</em> e oggi vale poco più di
  ventiquattro gradi: quasi un segno intero. Vuol dire che la stessa persona ha
  quasi sempre due Soli diversi a seconda della convenzione, e che chi si è
  visto dire due segni solari diversi non è stato ingannato da nessuno dei due.
</p>

<p>
  Non esiste un ayanamsa giusto: dipende da quale stella si prende come chiodo
  e a quale longitudine la si fissa. Fra Lahiri (l'ufficiale del governo
  indiano, e il predefinito qui) e Raman corre più di un grado e mezzo,
  abbastanza da portare un corpo vicino al confine da un segno all'altro. Il sito ne espone sei: <strong>Lahiri</strong>,
  <strong>Chitrapaksha vero</strong>, <strong>Krishnamurti</strong>,
  <strong>Raman</strong>, <strong>Yukteshwar</strong> e
  <strong>Fagan/Bradley</strong>. Il valore in gradi viaggia col risultato, non
  solo il nome.
</p>

<h2 id="case">I sistemi di case</h2>

<p>
  Nove, e la scelta cambia la carta più di quanto si creda: uno stesso pianeta
  può stare in decima con Placido e in nona a segni interi. Sono
  <strong>Placido</strong> (il predefinito, e il più diffuso in Occidente),
  <strong>Koch</strong>, <strong>segni interi</strong>, <strong>equale</strong>,
  <strong>Regiomontano</strong>, <strong>Campano</strong>,
  <strong>Porfirio</strong>, <strong>topocentrico</strong> e
  <strong>Alcabizio</strong>.
</p>

<p>
  Placido e Koch <strong>non sono definiti alle latitudini polari</strong>: oltre
  il circolo polare certe cuspidi non esistono. In quel caso Swiss Ephemeris
  ripiega da sé su Porfirio, e il sito lo riporta fra le avvertenze invece di
  tacerlo, perché è un'altra carta e non la stessa carta con un dettaglio in
  meno.
</p>

<p>
  Il sistema di case usato viaggia col tema. Il sistema Gauquelin, che
  divide il cielo in trentasei settori invece che in dodici, non è supportato:
  produce un errore esplicito, non dodici cuspidi arbitrarie.
</p>

<h2 id="ora-ignota">Quando l'ora di nascita non si sa</h2>

<p>
  Il sito calcola lo stesso, e non chiede di inventare un'ora. Quello che cade è
  tutto e solo ciò che dipende dalla rotazione della Terra: niente Ascendente,
  niente Medio Cielo, nessuna casa, nessuna Parte di Fortuna (che si costruisce
  sull'Ascendente) e nessun settore diurno o notturno. Restano le posizioni nei
  segni e gli aspetti fra i corpi.
</p>

<p>
  La Luna resta il dato più fragile: percorre circa tredici gradi al giorno,
  quindi su una nascita a ora ignota il suo grado è incerto di mezzo segno. È
  una carta più povera, non una carta approssimata.
</p>

<h2 id="tempo-medio">Prima dei fusi orari</h2>

<p>
  L'ora di nascita si converte con le regole storiche del fuso: l'ora legale di
  guerra, i cambi di legge, l'anno in cui un paese ha adottato l'ora unica.
  Prima di quell'anno ogni città teneva l'ora del proprio meridiano, e il
  registro dei fusi ne conserva una sola per paese: quella della città che dà
  il nome al fuso. Per una nascita del 1850 a Lecce o a Torino il sito legge
  l'ora come tempo medio di Roma, che dal meridiano di Lecce dista ventitré
  minuti e da quello di Torino diciannove.
</p>

<p>
  Il sito non corregge, e lo dichiara con un'avvertenza accanto al tema. Lo
  stesso scarto è infatti anche l'ora che un paese si è dato per legge quando
  ha esteso a tutti il tempo della capitale, e da un atto non si ricava quale
  orologio guardasse chi l'ha scritto.
</p>

<p>
  Chi lo sa lo dice: sotto l'ora di nascita, «Ora di un orologio locale» fa
  leggere l'ora sul meridiano del luogo invece che sul fuso. Il
  <strong>tempo medio locale</strong> conta quattro minuti per ogni grado di
  longitudine da Greenwich, ed è l'ora degli orologi pubblici di allora. Il
  <strong>tempo vero locale</strong> è quello della meridiana, dove il
  mezzogiorno è il passaggio del Sole: si scosta dal medio dell'equazione del
  tempo, fino a sedici minuti ai primi di novembre e a quattordici a metà
  febbraio, e il tema la riporta accanto all'ora. Il sito non sceglie fra i
  tre orologi: lo fa chi ha l'atto davanti.
</p>

<h2 id="corpi">I corpi</h2>

<p>
  Di serie: i dieci fra luminari e pianeti (Sole, Luna, Mercurio, Venere,
  Marte, Giove, Saturno, Urano, Nettuno, Plutone), più l'asse dei Nodi lunari.
  <strong>Lilith</strong> e <strong>Chirone</strong> il motore li calcola, ma il
  tema di questo sito non li porta: si seguono nominandoli nel calendario del
  cielo dell'interfaccia REST.
</p>

<p>
  Due precisazioni che altrove restano implicite. Il <strong>Nodo Nord è il nodo
  medio</strong>, non quello vero: sono due punti che distano fino a un grado e
  mezzo, e i programmi si dividono su quale usare. Il Nodo Sud non è calcolato
  ma derivato, perché sta per definizione all'opposizione esatta del Nord; per la
  stessa ragione non compare fra i corpi in transito, dove ogni sua riga sarebbe
  una riga già presente letta al contrario, e non gli si assegna nessun aspetto
  col Nord. <strong>Lilith è l'apogeo lunare medio</strong>, la cosiddetta Luna
  Nera; anche qui la variante vera esiste ed è un altro punto.
</p>

{#if VEDICA}
  <p>
    Nell'astrologia indiana i corpi si chiamano <em>graha</em>; quando sono
    retrogradi si marcano con <code>℞</code>.
  </p>
{/if}

<h2 id="aspetti">Gli aspetti e le orbite</h2>

<p>
  Un aspetto è una distanza angolare fra due punti, ammessa entro una tolleranza
  che si chiama orbita. Le orbite sono la convenzione su cui i programmi
  divergono di più, perché non discendono da niente: si scelgono. Il sito non
  ne sceglie una sua. Usa tavole che hanno un autore e una fonte, e ogni tema,
  ogni cielo e ogni elenco di transiti dice sotto gli aspetti con quale li ha
  trovati.
</p>

<table>
  <thead>
    <tr>
      <th>Aspetto</th>
      <th>Angolo</th>
      <th>Greene</th>
      <th>Leo</th>
      <th>Hand, transiti</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Congiunzione</td><td>0°</td><td>10°</td><td>8°</td><td>1°</td></tr>
    <tr><td>Opposizione</td><td>180°</td><td>10°</td><td>8°</td><td>1°</td></tr>
    <tr><td>Trigono</td><td>120°</td><td>10°</td><td>8°</td><td>1°</td></tr>
    <tr><td>Quadrato</td><td>90°</td><td>10°</td><td>8°</td><td>1°</td></tr>
    <tr><td>Sestile</td><td>60°</td><td>6°</td><td>7°</td><td>1°</td></tr>
    <tr><td>Semisestile</td><td>30°</td><td>3°</td><td>2°</td><td>1°</td></tr>
    <tr><td>Quinconce</td><td>150°</td><td>3°</td><td>2°</td><td>1°</td></tr>
    <tr><td>Semiquadrato</td><td>45°</td><td>3°</td><td>4°</td><td>1°</td></tr>
    <tr><td>Sesquiquadrato</td><td>135°</td><td>3°</td><td>4°</td><td>1°</td></tr>
    <tr><td>Quintile</td><td>72°</td><td>2°</td><td>—</td><td>1°</td></tr>
    <tr><td>Biquintile</td><td>144°</td><td>2°</td><td>—</td><td>1°</td></tr>
  </tbody>
</table>

<p>
  <strong>Greene</strong> è la predefinita del tema e del cielo: è la tavola che
  Astrodienst usa sul suo sito e che dichiara di Liz Greene, e quindi quella che
  più persone si sono viste davanti. È uguale per tutti i pianeti, Chirone
  compreso. I nodi, Lilith, gli assi e la Parte di Fortuna sono punti senza
  orbita propria: con un pianeta vale metà della sua, fra loro nessun aspetto.
  <strong>Leo</strong> è quella di <em>How to Judge a Nativity</em> (1928, p.
  47): 8° fra pianeti, che diventano 10° con un luminare e 12° fra Sole e Luna,
  ma solo per congiunzione e opposizione. Il quintile in Leo non c'è, e con le
  sue orbite il sito non lo calcola: una scuola si prende intera.
</p>

<p>
  La terza è di <strong>William Lilly</strong>, <em>Christian Astrology</em>
  (1647), e non entra nella tavola come quarta colonna perché funziona in un
  altro modo: l'orbita non è dell'aspetto ma <strong>del pianeta</strong>
  (p. 107), e due pianeti sono in aspetto entro la metà dell'orbita dell'uno
  più la metà di quella dell'altro (p. 110). Sole e Luna, per esempio, entro
  8°30' più 6°15', cioè 14°45', per qualunque dei cinque aspetti che Lilly
  tratta; i minori non li considera. Lilly stampa due colonne e dice sua la
  prima, che è quella usata qui. Urano, Nettuno, Plutone, Chirone, i nodi e gli
  assi non stanno nella sua tavola, e con queste orbite non fanno aspetti.
</p>

<table>
  <thead>
    <tr>
      <th>Pianeta</th>
      <th>Orbita di Lilly</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Sole</td><td>17°</td></tr>
    <tr><td>Luna</td><td>12°30'</td></tr>
    <tr><td>Mercurio</td><td>7°</td></tr>
    <tr><td>Venere</td><td>8°</td></tr>
    <tr><td>Marte</td><td>7°30'</td></tr>
    <tr><td>Giove</td><td>12°</td></tr>
    <tr><td>Saturno</td><td>10°</td></tr>
  </tbody>
</table>

<p>
  Gli aspetti minori (semisestile, quinconce, semiquadrato, sesquiquadrato, e
  con Greene quintile e biquintile) <strong>sono esclusi finché non si
  chiedono</strong>: la tabella predefinita porta i cinque maggiori.
</p>

<p>
  Le orbite dei transiti sono molto più strette perché con le orbite natali
  un transito di Saturno resterebbe «in aspetto» per mesi di fila, e il
  quadro del momento diventerebbe un elenco di contatti permanenti che non
  distingue il giorno in cui l'aspetto si perfeziona da quello prima e da quello
  dopo. Sono quelle di <strong>Robert Hand</strong>, un grado per ogni transito,
  come Astrodienst le dichiara per le sue previsioni; valgono anche per le
  finestre dei passaggi e per gli incontri fra i corpi in cielo, che Hand non
  nomina. È l'unica tavola dei transiti con un autore che si sia trovata.
</p>

<p>
  Ogni aspetto porta anche la direzione (<strong>applicativo</strong> se la
  distanza si sta stringendo, <strong>separativo</strong> se si sta aprendo),
  ricavata dal moto di entrambi i punti e non dal solo più veloce.
</p>

<h2 id="fortuna">La Parte di Fortuna</h2>

<p>
  Proietta sull'Ascendente la distanza fra Sole e Luna. È il caso da manuale di
  convenzione divergente: nella tradizione ellenistica e medievale la formula
  <strong>si inverte nei temi notturni</strong>, mentre parte dei programmi
  moderni usa sempre la forma diurna. Su un tema notturno le due danno risultati
  che possono distare oltre cento gradi, e cadere quindi in segni diversi.
</p>

<p>
  Qui il predefinito è la formula che tiene conto del settore, cioè quella che
  si inverte di notte. L'altra resta disponibile, e serve soprattutto a
  riprodurre il risultato di un altro programma quando lo si sta confrontando.
  Si chiede dall'interfaccia REST, dalla riga di comando o dal server MCP. La
  formula usata è dichiarata accanto al punto.
</p>

<p>
  Un tema è diurno quando il Sole sta sopra l'orizzonte, notturno quando sta
  sotto. Da che parte stia non si decide dal numero di casa del Sole ma
  geometricamente, dall'arco fra Discendente e Ascendente: nei segni interi la
  settima casa non comincia al Discendente, e «casa maggiore o uguale a sette»
  darebbe la risposta sbagliata.
</p>

<h2 id="distribuzione">La distribuzione fra elementi e modalità</h2>

<p>
  Che l'Ariete sia di fuoco non è interpretazione ma classificazione, e i
  quattro gruppi di segni sono gli stessi in ogni scuola: Tolomeo li chiama
  triangoli e li distingue per i venti, Bonatti e Lilly per gli elementi.
  Il punto delicato è <strong>decidere che cosa contare</strong>. Includere
  gli assi? La Parte di Fortuna? I Nodi? Le scuole non concordano, e un
  totale solo nasconderebbe la scelta dentro un numero.
</p>

<p>
  Qui la decisione non si prende. I dieci fra luminari e pianeti fanno un gruppo,
  e ciò che sta oltre (Nodi, Lilith, Chirone, assi, Parte di Fortuna) viene
  contato a parte invece che escluso. Ogni gruppo porta con sé
  <strong>l'elenco di ciò che ha contato</strong>, così che chi conta
  diversamente possa rifare la somma senza rifare il tema.
</p>

{#if VEDICA}
  <h2 id="jyotisha">L'astrologia indiana</h2>

  <p>
    I termini restano in sanscrito, qui come nel resto del sito: <em>nakshatra</em>,
    <em>dasha</em>, <em>varga</em>, <em>drishti</em>, <em>tithi</em>. Tradurli
    produrrebbe parole che nessun libro usa e che non si possono cercare da
    nessuna parte, e «dimore lunari» per i nakshatra è una perifrasi, non un nome.
    Tutto quello che segue vale <strong>nello zodiaco siderale</strong>.
  </p>

  <p>
    Ciascuna delle cinque parti ha una pagina sua, con le tavole e un esempio da
    rifare a mano:
  </p>

  <ul>
    <li id="nakshatra">
      <a href="/metodo/nakshatra"><strong>I nakshatra</strong></a>: lo zodiaco in
      ventisette parti da 13°20', ciascuna divisa in quattro pada, e il graha che
      regge ognuna.
    </li>
    <li id="dasha">
      <a href="/metodo/dasha"><strong>Le dasha vimshottari</strong></a>: il ciclo
      di centoventi anni diviso fra i nove graha, il saldo alla nascita e le
      suddivisioni; l'unico calcolo in cui un secondo d'arco vale ore.
    </li>
    <li id="varga">
      <a href="/metodo/varga"><strong>I varga</strong></a>: le carte
      divisionali. Il sito calcola le sedici del testo, e la regola di ciascuna
      viaggia col risultato.
    </li>
    <li id="drishti">
      <a href="/metodo/drishti"><strong>Le drishti</strong></a>: gli sguardi dei
      graha, a segni interi e in un verso solo.
    </li>
    <li id="panchanga">
      <a href="/metodo/panchanga"><strong>Il panchanga</strong></a>: tithi, vara,
      nakshatra, yoga e karana, da due longitudini e un'alba.
    </li>
  </ul>
{/if}

<h2 id="rivoluzioni">Le rivoluzioni</h2>

<p>
  La rivoluzione solare è la figura dell'istante in cui il Sole torna alla longitudine
  che aveva alla nascita: Lilly, <em>Christian Astrology</em> (1647), cap. CLXXII. Il
  sito trova quell'istante al secondo, con le stesse effemeridi del tema, e ci erige
  una figura completa. La lunare, il ritorno della Luna, non è di Lilly ma di Morin
  (<em>Astrologia Gallica</em>, 1661, XXIII.9), e si conta in longitudine, senza la
  latitudine della Luna natale, come dice lui.
</p>

<ul>
  <li>
    <strong>Il luogo ha due convenzioni.</strong> L'uso comune, e l'esempio di Lilly,
    erigono la figura nel luogo di nascita; Morin dove il nativo si trova al ritorno.
    L'istante è lo stesso, cambiano assi e case. Il sito non sceglie: senza un luogo
    del ritorno usa quello di nascita, e il risultato dice quale dei due.
  </li>
  <li>
    <strong>Due Parti di Fortuna.</strong> Quella della figura, coi luminari della
    rivoluzione, e quella di Lilly (p. 736): Ascendente della rivoluzione più Luna
    radicale meno Sole radicale.
  </li>
  <li>
    <strong>Senza orbite.</strong> Lilly dice che cosa significa un pianeta della
    rivoluzione sul luogo radicale di un altro (cap. CLXXIII), ma non da quanto lontano
    valga: il sito dà gli archi, e la soglia resta a chi legge.
  </li>
  <li>
    <strong>La siderale è di Bradley.</strong> Lilly e Morin lavorano sull'anno tropico, e
    Morin non corregge per la precessione (XXIII.5, p. 602). Nello zodiaco siderale le due
    rivoluzioni sono quelle di Donald Bradley, <em>Solar and Lunar Returns</em> (1948, cap. 2):
    il Sole o la Luna tornano alla longitudine radicale contata dal punto vernale siderale,
    con Spica a 29° della Vergine (p. 18), cioè con l'ayanamsa Fagan/Bradley e nessun altro.
    È un altro istante, più tardi della tropicale: ogni settant'anni di età, di circa un giorno
    la solare e di circa due ore la lunare.
    Le case partono da Campano, che Bradley preferisce senza farne un obbligo (p. 21); il
    luogo segue le stesse due convenzioni, e Bradley erige i ritorni di Freud a Londra, dove
    viveva, senza farne una regola (pp. 24, 26). Non ci sono le aggiunte di Lilly né quelle
    di Morin, né le profezioni: sono tropicali. Provata sui ritorni di Freud del 1939: la
    solare quattro minuti dopo quella di Bradley, la lunare allo stesso minuto, perché il
    punto vernale di Swiss Ephemeris non è più quello del 1948, ma nel ritorno conta solo la
    precessione fra le due date.
  </li>
</ul>

<p>
  Senza ora di nascita il Sole radicale è quello di mezzogiorno, e il ritorno può
  cadere dodici ore prima o dopo: la figura ha i corpi e nessuna casa.
</p>

<p id="profezioni">
  Sotto la rivoluzione solare ci sono le <strong>profezioni</strong> dell'anno che
  apre, in due scuole tenute separate. Per Lilly (capp. CLXVI-CLXVII) ogni luogo del
  tema tiene grado e minuto e avanza di un segno l'anno; l'anno comincia proprio al
  ritorno del Sole (p. 716), il mese è un tredicesimo dell'anno solare, e il signore
  dell'anno è quello del segno che sorge nella figura profezionale: due, quando sorge
  la metà del segno (p. 720), che qui vuol dire da 15° in su. Accanto c'è l'altra
  regola di Lilly, che non si accorda con questa: due signori quasi sempre, e l'anno
  diviso fra loro secondo i gradi che mancano alla fine del segno (p. 727), con le
  date. Nessuna delle due è scelta per l'altra. Per Valente
  (<em>Anthologiae</em> IV.11) si conta per segni interi, dai pianeti, dai quattro
  angoli (p. 175) e dai lotti della Fortuna e del Demone, con le sue formule, e l'anno
  passa ai pianeti del segno d'arrivo o, se è vuoto, al suo signore; accanto si
  dicono i pianeti che nel segno vuoto transitano, che per Valente ricevono (p. 165). Eros e Ananke, che
  IV.11 nomina, restano fuori: nell'edizione di Pingree le loro formule sono espunte.
  Lilly stesso avverte che le profezioni da sole valgono poco (p. 719).
</p>

<p id="mese-di-valente">
  Valente dà anche il <strong>mese, il giorno e l'ora</strong> (IV.28-29, letti
  nell'edizione di Pingree, pp. 194-195), citando la scuola di Ermeia. Il mese: tanti
  segni quanti ce ne sono dal Sole di transito al Sole natale, di notte dalla Luna di
  transito alla Luna natale, contati dal segno dell'anno. Il testo dice proprio così, e
  il sito lo prende alla lettera: il segno del mese arretra mentre il luminare avanza, e
  con la Luna cambia ogni due o tre giorni. Il giorno: gli anni compiuti per cinque, più
  i giorni dal compleanno e gli intercalari, tolte le dozzine, contati dal segno del
  mese; sono i giorni passati dalla nascita, e il sito li conta a giorni di
  ventiquattr'ore dall'istante di nascita. Le ore, a due a due dall'ora natale, dal
  segno del giorno. Il segno della sizigia prenatale e l'inizio del mese dall'età della
  Luna, che il capitolo aggiunge, non si calcolano.
</p>

<p id="tempi-di-valente">
  A parte stanno i <strong>tempi di Valente stesso</strong> (V.4, Pingree pp. 203-205), che
  non si accordano con quelli di Ermeia. Per esperienza sua operano i mesi in cui il Sole
  passa nei segni a cui arrivano gli anni, nei loro quadrati e negli opposti: il sito dà i
  passaggi dell'anno con le date e i luoghi che toccano, e dove stanno Marte, Venere, Mercurio
  e la Luna. Il giorno ha lo stesso numero, ma si conta dall'Ascendente e non dal segno del
  mese: rifà l'esempio che Valente svolge a p. 205. Accanto, il mese e il giorno che Valente
  riferisce dal «re»: dal Sole di transito alla Luna natale e dalla Luna di transito al Sole
  natale, contati dall'Ascendente.
</p>

<h2 id="direzioni">Le direzioni primarie</h2>

<p>
  Sotto il tema natale, a richiesta, ci sono le direzioni primarie di Lilly. Lilly stesso
  ne insegna poco: per il metodo intero manda ad Argoli e agli altri autori (pp. 651-652),
  e dà solo quello che attribuisce a Tolomeo, l'Ascendente diretto per ascensioni oblique
  del luogo di nascita e il Medio Cielo per ascensioni rette (p. 709). Il sito fa questo e
  basta: Sole e Luna, che vorrebbero il circolo di posizione di Regiomontano, non si
  dirigono. I promittori sono quelli del suo speculum (pp. 509-515), coi corpi dei Nodi e la Parte di Fortuna, e senza latitudine; mancano
  gli aspetti di Keplero e le stelle fisse, che Lilly ha
  (pp. 511-514, 765-780). I termini cominciano al grado che Lilly scrive: Venere nello Scorpione a 15°, dopo il
  termine di Giove che finisce a 14. Oltre il circolo polare, che Lilly non tratta, si
  dirigono i cardini della figura come sono, e un avviso dice quando il suo Medio Cielo è
  l'opposto di quello che culmina.
</p>

<p>
  L'arco si fa anni in tre modi, e Lilly li riferisce tutti: un grado per anno, come
  Tolomeo; il moto del Sole del giorno di nascita, come Magini; 59'8" per anno, come
  Naibod, che è la misura che Lilly preferisce quando ha tempo (p. 712). Il sito li dà
  tutti e tre. Un errore di pochi minuti sull'ora di nascita sposta le direzioni di anni:
  lo dice Lilly stesso, ed è per questo che la sua rettificazione viene prima (p. 652).
</p>

<p>
  Sotto la rivoluzione solare, a richiesta, ci sono quelle di Morin (<em>Astrologia
  Gallica</em>, 1661, libro XXII), che sono un'altra scuola e non si mescolano: venti
  significatori, cioè le dodici cuspidi di Regiomontano, i sette pianeti e la Parte di
  Fortuna (p. 537), ciascuno al suo circolo di posizione (pp. 546-548), dirette e converse
  (p. 543). Gli aspetti di un pianeta non stanno sull'eclittica ma sul circolo che il pianeta
  percorre (libro XVI, pp. 358-359), e perciò ogni direzione si dà con la latitudine e senza:
  Morin guarda sempre tutte e due, e si fida di più della prima (p. 549). La misura è quella
  di Naibod. Si danno solo quelle che si compiono fra un ritorno del Sole e il seguente,
  perché per lui una direzione conta se la rivoluzione di quell'anno concorda. Mancano le
  stelle fisse, che ammette (p. 558).
</p>

<h2 id="placido">Placido: la misura del tempo, le secondarie, le progressioni</h2>

<p>
  Accanto a Lilly c'è Placido de Titi, <em>Tabulae primi mobilis</em> (Padova 1657), in tre
  cose sue. Per le direzioni primarie, una quarta misura del tempo: l'arco si aggiunge
  all'ascensione retta del Sole di nascita, e i giorni che il Sole impiega ad arrivarci
  sono gli anni (p. 66 degli esempi). Poi la <strong>direzione secondaria</strong> (canone
  XXXIX): il cielo di un giorno dopo la nascita vale per un anno di vita, e i cardini sono
  quelli di quell'istante, nel luogo di nascita; fanno un giro in un anno, ed è per questo
  che non somigliano alle secondarie dei programmi moderni, che li muovono di un grado
  l'anno. Infine le sue <strong>progressioni</strong> (canone XL): una lunazione per anno, e
  32°30' di Luna per mese; la figura è il cielo dell'istante in cui la Luna arriva a quel luogo
  (p. 62 degli esempi).
</p>

<p>
  Placido guarda le «familiarità» dei luminari e dei cardini, per aspetto e per parallelo
  di declinazione, anche fra un luminare e il suo proprio luogo di nascita (pp. 53, 83, 99, 101).
  Il parallelo è la stessa distanza dall'equatore, dalla stessa parte o da parti opposte (tesi 50,
  p. 9). Placido non dà orbite. Il sito dà l'arco che manca all'esatto e il giorno della
  vita in cui si compie, senza soglia; nella pagina mostra quelle che cadono entro un anno.
</p>

<h2 id="relazioni">La sinastria</h2>

<p>
  La sezione Relazioni mette a confronto due nascite in due scuole. Tolomeo (<em>Tetrabiblos</em>
  IV.5) guarda i luminari: Sole con Sole, Luna con Luna, e in scambio il Sole dell'uno con la Luna
  dell'altro, per segno; armonici il trigono e il sestile, disarmonici il quadrato e
  l'opposizione, e i segni disgiunti. Tolomeo parla di marito e moglie: il sito dice primo e
  secondo, e chi è chi lo sa chi legge. Davison (<em>Synastry</em>, 1983, p. 97) guarda gli aspetti fra
  tutti i punti dei due temi, con orbite strette, «two or three degrees» ai maggiori e uno o due
  in più coi luminari: il sito parte da 3° e 5° e lascia cambiarle, dicendo quando si esce dal
  suo testo. Nessun punteggio di compatibilità: non ha un autore.
</p>

<p>
  Per qualunque altro rapporto Tolomeo ha un secondo confronto, sull'amicizia e l'inimicizia (IV.7, ed.
  Robbins, pp. 413-417): Sole, Luna, Ascendente e Parte di Fortuna dei due temi, ciascuno col suo omonimo, per
  segno. Contano tutti o i più, che su quattro luoghi sono almeno tre: negli stessi segni o scambiati da
  una parte, disgiunti od opposti dall'altra. Lo scambio vale nei due versi, e i circa 17° fra gli
  Ascendenti si leggono come un limite, come fanno Robbins, Ashmand e Bouché-Leclercq. La Parte di
  Fortuna è quella di Tolomeo (III.10, p. 275), uguale di giorno e di notte: in un tema notturno non è
  quella della pagina del tema natale. L'elevazione di un tema sull'altro, che Robbins dice oscura, e i
  tempi non sono calcolati.
</p>

<p>
  La bi-ruota della sinastria è un disegno nostro: Davison consiglia di mettere i pianeti dell'altro
  in un anello esterno (p. 159), ma disegna i due temi in due ruote separate (pp. 252-253) e mette i contatti in tabelle. I dati sono suoi: al centro un tema con le
  sue case, fuori i corpi, l'Ascendente e il Medio Cielo dell'altro, che cadono nelle case di chi
  sta dentro, come i suoi pianeti nelle case dell'altro (cap. 8), e fra i due le linee degli
  aspetti con le sue orbite. Chi sta al centro si sceglie, perché Davison legge le case nei due
  versi. I luminari di Tolomeo non ci sono: sono un'altra scuola.
</p>

<h2 id="composito">Il composito</h2>

<p>
  Nella stessa sezione c'è il composito dei punti medi come lo calcola Robert Hand, <em>Planets in Composite</em> (1975). Di ogni coppia
  di punti uguali si prende il punto medio dell'arco più corto; quando i due distano più di
  150° conta anche l'altro, opposto, e il sito lo dà accanto (p. 12). Le case non vengono dai
  punti medi: il Medio Cielo composito è la cuspide della decima, e le altre si erigono alla
  latitudine di dove la coppia vive (p. 15), con le case di Koch dei suoi esempi se non si
  chiede altro. Hand non dà orbite.
</p>

<p>
  La sua ruota è disegnata come la disegna Hand (Figure 4, p. 18): una ruota sola, con le cuspidi
  dal Medio Cielo più vicino, orientata sulla cuspide della prima e non sull'Ascendente, che nel
  composito sono due cose diverse. Per questo le sigle sono solo MC e IC, e l'Ascendente composito
  è un punto, AC. Quando gli Ascendenti natali distano più di 150° Hand ne disegna due, segnati N
  e F (p. 54); il sito fa lo stesso per ogni corpo che ha anche il punto medio lontano.
</p>

<h2 id="davison">Il tema di Davison</h2>

<p>
  Accanto al composito c'è il tema di relazione di Ronald Davison, <em>Synastry</em> (1983),
  cap. 9: non punti medi, ma il cielo di un istante e di un luogo. L'istante è il punto medio
  fra le due nascite (p. 246); il luogo è la media aritmetica delle due latitudini e delle due
  longitudini, che per Davison è «purely symbolic» e può cadere in mezzo a un oceano (p. 247).
  Poi l'ora si sposta di quel poco che basta perché il Medio Cielo cada sul punto medio dei due
  Medi Cieli natali, quello dei due opposti più vicino al Medio Cielo dell'istante medio
  (p. 247). Il sito mostra ogni passo: il luogo, l'istante medio, il Medio Cielo voluto e di
  quanti minuti l'ora si è spostata. Le case sono di Placido, come le sue, e senza un'ora di
  nascita non ce ne sono. Il calcolo rifà le figure del libro per i Windsor (p. 264) e per
  Manson e Parent (p. 290) al minuto d'ora. La sua ruota è quella del tema natale, perché Davison
  la disegna così: è una figura vera, non una costruzione di punti medi.
</p>

<h2 id="elezione">L'elezione: le ore planetarie</h2>

<p>
  Qui l'istante non si riceve, si cerca. Il calcolo dice di che cosa è fatto il
  tempo in un certo luogo, e tre cose lo rendono diverso dal resto del sito.
</p>

<ul>
  <li>
    <strong>Dipende dal luogo più di ogni altro calcolo.</strong> Alba e tramonto
    muovono tutto: a parità di istante, un'ora planetaria di Palermo non è quella
    di Oslo.
  </li>
  <li>
    <strong>Le ore non durano un'ora.</strong> Il giorno si divide comunque in
    dodici parti (lunghe d'estate, corte d'inverno) e la notte per differenza.
  </li>
  <li>
    <strong>Il giorno comincia all'alba</strong>: il reggitore di lunedì entra
    in carica quando il Sole sorge, non quando scatta la data.
  </li>
</ul>

<p>
  La successione dei reggitori segue l'ordine caldeo, cioè i sette pianeti
  classici dal cielo più alto al più basso, da Saturno alla Luna, come li
  elenca Lilly nel capitolo sulle ore planetarie. Ventiquattro ore avanzano di tre
  posizioni nella catena, e da questo scarto nasce l'ordine dei giorni della
  settimana: non è quello dei pianeti, e sopravvive intatto nei nomi italiani
  dei giorni.
</p>

<p>
  Accanto alle ore compare il <strong>vuoto di corso</strong> della Luna: il
  tratto in cui non perfeziona più alcun aspetto maggiore prima di lasciare il
  segno, e che dura da pochi minuti a due giorni e mezzo. È il criterio moderno;
  quello di Lilly, che guarda l'istante, è detto <a href="#lilly">qui sotto</a>. Il sito
  dice quando comincia e quando finisce. Che la tradizione sconsigli di
  cominciare qualcosa mentre è in corso è interpretazione, e sta a chi legge.
</p>

<p>
  Nessuna di queste pagine dice quale ora sia propizia. Il risultato è un
  calendario, non una classifica, ed è una scelta di fondo: una graduatoria
  sarebbe un giudizio travestito da numero.
</p>

<h3 id="ramesey">Le regole di Ramesey per una faccenda</h3>

<p>
  Con una nascita di cui si conosce l'ora, la stessa pagina guarda le elezioni
  di William Ramesey, <cite>Astrologie Restored</cite> (1653), libro III: per
  un trasloco, un viaggio, un accordo e altre quattordici faccende, quali delle
  sue regole ogni tratto del giorno non osserva, con la pagina. Senza l'ora di
  nascita Ramesey non elegge (p. 122), e il calcolo non parte.
</p>

<ul>
  <li>
    <strong>La faccenda</strong>: il signore della sua casa, il pianeta che la
    significa per natura (p. 123) e ciò che chiede il suo capitolo.
  </li>
  <li>
    <strong>La Luna</strong>: i dieci modi in cui è impedita (p. 127).
  </li>
  <li>
    <strong>Il momento in generale</strong>: il signore dell'Ascendente e
    quello della quarta casa, Saturno e Marte fuori dagli angoli, Giove o
    Venere in un angolo (pp. 123-128).
  </li>
  <li>
    <strong>La nascita</strong>: il pianeta e il segno della casa della faccenda
    nel tema di nascita (p. 123).
  </li>
</ul>

<p>
  Un pianeta «fortificato» è qui un pianeta senza gli impedimenti di p. 125:
  esilio o caduta, moto retrogrado, combustione, i raggi del Sole, gli aspetti
  ostili di Sole, Saturno e Marte. Le case sono del Regiomontano, gli orbi quelli
  del libro II. Si guarda ogni dieci minuti. La rivoluzione dell'anno del mondo,
  che Ramesey vorrebbe accanto a ogni elezione, non si calcola.
</p>

<p>
  I tratti restano in ordine di tempo. Ramesey sa che un momento che le
  osservi tutte quasi non esiste, e chiede di osservarne «as many of them as you
  can» (p. 125); quali pesino di più per una certa faccenda lo decide chi legge.
</p>

<h2 id="dignita">Le dignità e le quattro scuole</h2>

<p>
  Senza chiedere niente, il tema tropicale porta due colonne affiancate e mai
  fuse: i domicili tradizionali, con esilio, esaltazione e caduta, che sono la
  parte su cui Tolomeo, Firmico e Lilly concordano; e i domicili moderni, con
  Urano, Nettuno e Plutone, che non hanno un autore unico. Triplicità, termini
  e facce non compaiono finché non si nomina una scuola, perché lì le scuole
  divergono davvero. Le scuole sono quattro (Lilly, Tolomeo, Bonatti e Valente)
  e ciascuna entra intera, con le sue tavole e senza pezzi delle altre. La
  pagina <a href="/cielo">Cielo</a>, che non ha una nascita, non porta dignità
  finché non se ne nomina una; nominata, porta le stesse tavole del tema. Nello
  zodiaco siderale le dignità occidentali non ci sono, e chiederle è un errore:
  le tavole sono scritte per i segni tropicali.
</p>

<p id="dignita-lilly">
  <strong>Le dignità di Lilly.</strong> Nominando Lilly, <em>Christian
  Astrology</em> (Londra 1647), entra la sua tavola di p. 104 intera: le
  esaltazioni col grado e quelle dei nodi, le triplicità di giorno e di notte
  con Marte signore dell'acqua, i suoi termini e le facce. Le ricezioni sono
  quelle di p. 112, per qualunque delle cinque dignità. Con Lilly, e solo con
  lui, viene anche il conto delle fortezze, più sotto.
</p>

<p id="tolomeo">
  <strong>Le dignità di Tolomeo.</strong> Al posto di Lilly si può nominare
  Tolomeo, <em>Tetrabiblos</em> I.17-21, nell'edizione di Robbins (Loeb, 1940).
  Entra quello che Tolomeo dà: i domicili, le esaltazioni per segno senza
  gradi, i signori dei quattro triangoli, con chi li governa di giorno e di
  notte e nell'acqua Marte con Venere o la Luna, e i suoi termini. Non entra
  quello che non ha: le facce di dieci gradi, l'esilio, un punteggio. Nemmeno
  la ricezione, che è una definizione di Lilly: contarla sui termini di
  Tolomeo farebbe una dottrina che nessuno dei due ha scritto, e con Tolomeo le
  ricezioni restano per domicilio ed esaltazione. I termini sono quelli della
  tavola greca di Robbins, letta sulla scansione, che dà a ogni pianeta la
  stessa somma di gradi dei termini egizi, come Tolomeo dice che deve essere.
  Non sono i termini che Lilly chiama «secondo Tolomeo»: differiscono in sette
  segni, quasi tutti per varianti dei manoscritti che la parafrasi di Proclo
  riporta. Nel Leone la tavola mette primo Giove, mentre il testo assegna il
  segno a Saturno: il sito segue la tavola, e lo dice.
</p>

<p id="bonatti">
  <strong>Le dignità di Bonatti.</strong> La terza scuola è quella medievale,
  nel <em>Decem tractatus astronomiae</em> di Guido Bonatti, letto
  nell'edizione di Augusta del 1491 (secondo trattato, fogli 14v-21r). Bonatti
  nomina cinque dignità (domicilio, esaltazione, termine, triplicità e faccia)
  e il sito le porta tutte come le stampa: le esaltazioni col grado, nodi
  compresi, che dice di Albumasar e Alcabizio; l'esilio e la caduta; le
  triplicità coi tre signori, uno di giorno, uno di notte e un partecipe che
  lo è sempre, e nell'acqua Venere di giorno e Marte di notte, che non è né
  Tolomeo né Lilly; le facce caldee. I termini sono quelli che Bonatti dice di
  Tolomeo, e coincidono con la tavola greca di Robbins in undici segni: nel
  Leone Bonatti comincia da Saturno e chiude con Giove, e lo spiega, come fa
  il testo di Tolomeo e non la sua tavola. Un punteggio delle dignità Bonatti
  non lo dà: i numeri che si trovano nel suo trattato delle rivoluzioni
  servono a scegliere il signore dell'anno, e non sono il 5-4-3-2-1 che gli
  si attribuisce. La sua ricezione nasce da un'applicazione, e il sito la
  calcola come la definisce lui: il pianeta più leggero, con meno gradi nel
  suo segno, si applica al più pesante per corpo, sestile, quadrato o
  trigono, entro sei gradi; e il più pesante lo riceve se sta nel suo
  domicilio, nella sua esaltazione o in due sue dignità minori insieme, mai
  in una sola. Bonatti dà anche un'orbita a ogni pianeta, ma la soglia che
  scrive nella definizione è quella dei sei gradi, e il sito usa quella.
</p>

<p id="valente">
  <strong>Le dignità di Valente.</strong> La scuola ellenistica entra con
  Vettio Valente, <em>Anthologiae</em>, nell'edizione di Kroll (1908), letta
  sulla scansione. Valente dà i gradi delle esaltazioni, gli stessi che poi
  ripetono Firmico, Bonatti e Lilly, con la caduta al grado opposto e senza i
  nodi; e i tre signori di ogni triangolo ordinati per setta: chi presiede,
  il secondo e il terzo, che coopera in tutte e due. I termini Valente li
  scrive segno per segno, e il sito li prende dall'edizione critica di
  Pingree (1986): sono gli egizi, quelli che Tolomeo riferisce, tranne la
  Bilancia, dove Valente ha numeri suoi. Nell'edizione di Kroll l'Ariete
  aveva due numeri persi e lo Scorpione sommava 31 gradi; Pingree li sana con
  un'altra copia del testo. Facce, esilio e un punteggio in Valente non si sono
  trovati, e non ci sono. Nemmeno una ricezione fra due
  pianeti: quello che lui chiama il «ricevitore» è il signore del segno in
  cui un pianeta si trova. Le ricezioni restano quindi quelle comuni, per
  domicilio ed esaltazione.
</p>

<h2 id="lilly">La scuola di Lilly: fortezze, Luna vuota, astrologia oraria</h2>

<p>
  William Lilly, <em>Christian Astrology</em> (Londra 1647), è l'unico testo
  della tradizione occidentale che il sito segua per intero, con le sue tavole,
  le sue soglie e i suoi pesi, e ogni regola porta la pagina del libro. La
  ragione è pratica: il metodo vi è svolto su esempi abbastanza minuti da
  poterli ricalcolare, e il test del motore lo fa. Le pagine si leggono sulla
  scansione della prima edizione, che è di pubblico dominio, non sulle
  trascrizioni che circolano in rete.
</p>

<p>
  <strong>Il conto delle fortezze.</strong> A p. 115 Lilly stampa una tavola che
  assegna punti a ogni condizione di un pianeta: le dignità, la casa (con la
  regola dei cinque gradi di p. 33), la distanza dal Sole (cazimi, combusto
  entro 8°30', sotto i raggi entro 17°), il moto rispetto al suo moto medio,
  l'essere orientale o occidentale, l'assedio fra Saturno e Marte, la vicinanza
  a Regolo, Spica e Algol. Il sito dà i punti uno per uno, le fortezze, le
  debilità e la differenza, come Lilly li somma negli esempi di pp. 177-181 e 744-745.
  Non dice la seconda metà della sua frase, che il pianeta «is therefore
  unfortunate». Dove un esempio svolto non segue la sua stessa tavola, il sito
  segue la tavola, e lo dice. La Parte di Fortuna ha una tavola sua, a p.
  145: i segni in cui è forte o debole, gli aspetti con Giove, Venere, Saturno
  e Marte (qui entro la metà dell'orbita del pianeta, perché la Parte una sua
  non ce l'ha), i Nodi (entro 5°: Lilly non dà un'orbita, ma a p. 745 ne conta uno a 4°06'), le case, le stelle, la combustione. È la Parte di p. 144,
  Ascendente più Luna meno Sole di giorno e di notte, come Lilly la prende
  «with whom all Practicioners at this day consent».
</p>

<p>
  <strong>La Luna vuota di corso, due volte.</strong> Il criterio moderno, quello
  del calendario elettivo, la vuole vuota dall'ultimo aspetto esatto al cambio
  di segno. Quello di Lilly (p. 112, «nor doth forthwith… apply to any other») guarda
  l'istante: la Luna è vuota se adesso non applica a nessun pianeta entro le metà
  delle orbite di p. 107, anche se più avanti nel segno lo farà, come nella
  figura di p. 439; e un aspetto già in orbita vale anche quando si perfeziona
  nel segno dopo, come a p. 385. Gli esempi di Lilly non sono tutti concordi: a p.
  165 chiama vuota una Luna che applica a Saturno, a p. 399 non la nota. Dei due applica sempre il più leggero; il più pesante solo da
  retrogrado (p. 108), e per questo un pianeta lento non smette di essere vuoto
  perché la Luna gli passa. Le due definizioni danno tratti diversi. Il calendario elettivo usa
  la moderna; il corso di un pianeta fino al cambio di segno, che sta sotto il
  tema orario, le porta tutte e due col loro nome invece di sceglierne una.
</p>

<p>
  <strong>Il tema orario.</strong> L'astrologia oraria legge una domanda, non
  una nascita: la figura è eretta per l'istante e il luogo in cui la domanda è
  posta, col sistema di case Regiomontano, come le figure del secondo libro.
  La casa della cosa domandata è un dato che si fornisce, anche derivata (la
  seconda dalla settima, per esempio): il sito non la ricava dalla domanda.
  Il calcolo dice chi sono i significatori (pp. 123-124) e come la figura porta
  al loro incontro secondo le definizioni di Lilly: per aspetto, per
  traslazione o per collezione di luce (pp. 125-126), o come lo impedisce, per
  proibizione, frustrazione o refranazione (pp. 110-113). La frustrazione è solo per
  corpo: il più pesante dei due si congiunge prima a un altro più pesante ancora (p. 112). Per la
  traslazione p. 126 vuole anche i due significatori separati da una congiunzione, un sestile o un
  trigono fra loro, e p. 111 no: il calcolo la riporta, e dice quando quella condizione manca. La Luna, che Lilly dà
  come cosignificatrice di chi chiede (p. 124), non conta come proibitore
  quando è tale: il suo incontro col significatore della cosa chiesta è la
  parte di chi chiede, non un terzo che si mette in mezzo. Per la congiunzione
  e per l'aspetto il calcolo riporta anche le condizioni che p. 125 mette a
  ciascun modo: la casa in cui la congiunzione si compie, se i significatori
  applicano da case buone (quelle a cui la tavola delle fortezze di p. 115 dà
  punti positivi: tutte tranne la sesta, l'ottava e la dodicesima), se prima
  di un sestile o di un trigono un altro pianeta porta a uno dei due un
  quadrato o un'opposizione (il «malevolent Aspect» di p. 125, che per Lilly è
  un tipo di aspetto e non l'aspetto di un malefico; la Luna cosignificatrice
  non conta), se nel quadrato hanno dignità, e nell'opposizione la mutua ricezione per domicilio
  e la Luna. «Ben dignificato» e «forte» non hanno una soglia nel testo, e
  restano non calcolati con i dati accanto. Per la collezione riporta se chi
  raccoglie è retrogrado, combusto, cadente o esce dal segno prima (p. 446).
  Perfezioni e impedimenti si cercano fino al cambio di segno del
  significatore più leggero; a parte stanno gli aspetti fra i significatori
  già in orbita che si compiono nel segno dopo, come quelli su cui Lilly decide
  a pp. 401-402 e 471. Le considerazioni prima del
  giudizio di pp. 121-123 sono riportate come fatti, mai come un
  rifiuto di calcolare. Il sì o il no, e quando, restano a chi legge. La
  pagina <a href="/">Astrologia oraria</a> fa scegliere la casa da un elenco delle
  dodici con le significazioni che Lilly dà a ciascuna (libro I, cap. VII, pp.
  50-56), nelle sue voci e nel suo ordine: la quinta ha le taverne e gli
  ambasciatori, la terza le lettere e i vicini, e chi ha una domanda di oggi
  cerca la voce che le somiglia.
</p>

<h2 id="rifare-i-conti">Rifare i conti</h2>

<p>
  Tutto quello che l'interfaccia mostra è disponibile anche altrove, con gli
  stessi parametri: un'<strong>interfaccia REST</strong> sotto
  <code>/api</code>, in cui ogni endpoint è una richiesta <code>GET</code>
  perché un tema è una funzione pura dei suoi argomenti; una <strong>riga di
  comando</strong>; e un <strong>server MCP</strong> per chi lavora con un
  assistente. I parametri sono documentati nei commenti delle rotte e nelle
  descrizioni dei tool, che restano la fonte.
</p>

<p>
  Il codice è pubblico e la licenza è AGPL-3.0-or-later: chiunque può leggere
  come ciascuno di questi numeri viene fuori, e correggerlo se è sbagliato. È il
  senso di questa pagina: non chiedere fiducia, ma dire dove guardare.
</p>

<h2 id="versione">La versione</h2>

<p>
  Il sito, l'interfaccia REST, la riga di comando e il server MCP hanno un
  numero di versione solo, quello che si legge in fondo a ogni pagina. Finché
  comincia per zero il progetto è un'<strong>alpha</strong>: da una versione
  all'altra un parametro può cambiare nome, un indirizzo spostarsi, una
  risposta dell'API cambiare forma, e un tema calcolato con le stesse
  impostazioni dare un risultato diverso, perché una tavola è stata riletta
  sulla fonte o una convenzione è cambiata.
</p>

<p>
  Il numero serve a dire <em>quando</em> è successo. Cresce la cifra di
  mezzo quando una domanda che aveva già una risposta ne riceve un'altra: un
  valore diverso, un campo che compare o sparisce. Cresce l'ultima quando
  arriva qualcosa che prima non c'era, e le risposte di prima restano quelle.
  Un lavoro che non cambia niente di ciò che si legge (un commento, un test,
  una fonte riletta senza conseguenze) non lo muove. Ogni versione ha la sua
  etichetta nel repository, <code>v</code> seguito dal numero.
</p>
