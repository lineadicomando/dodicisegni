<script lang="ts">
  import { VEDICA } from '#lib/congelata.js';
  import Meta from '#lib/components/Meta.svelte';
  import { REPOSITORY_URL } from '#lib/project.js';

  /**
   * Data dell'ultima revisione del testo. Va aggiornata **a mano** insieme al
   * contenuto: ricavarla dal momento della compilazione la farebbe cambiare
   * a ogni ricostruzione, e un'informativa che si dice aggiornata senza
   * esserlo dice il falso proprio sul punto in cui deve essere credibile.
   */
  const AGGIORNAMENTO = '26 dicembre 2026';

  /**
   * Giorni di conservazione del log degli errori del server.
   *
   * È una dichiarazione, non una configurazione: va resa vera sul server che
   * sta davanti all'applicazione, con la rotazione, l'IP abbreviato e
   * l'indirizzo senza parametri. Lo stesso vale per Cloudflare e per
   * l'ospitalità, che sono dell'istanza pubblica. Vedi «Prima di mettere in rete» nel README.
   */
  const RITENZIONE_LOG = 14;
</script>

<Meta
  titolo="Privacy e cookie"
  descrizione="Informativa privacy e cookie: il sito non usa cookie, non profila e non conserva i dati di nascita inseriti."
/>

<h1>Privacy e cookie</h1>
<p class="aggiornamento">Ultimo aggiornamento: {AGGIORNAMENTO}</p>

<div class="sintesi">
  <ul>
    <li>Nessun cookie, di nessun tipo. Nessun banner da chiudere.</li>
    <li>Nessuno strumento che ti riconosca fra una visita e l'altra.</li>
    <li>Nessun account, nessuna registrazione, nessuna newsletter.</li>
    <li>Nessuna profilazione e nessuna finalità di marketing.</li>
    <li>Nessuna statistica, nessuna pubblicità, nessun contenuto caricato da altri siti.</li>
    <li>I dati di nascita inseriti non vengono conservati: servono al calcolo e finiscono lì.</li>
    <li>Le richieste passano da <a href="#cloudflare">Cloudflare</a>, che le riceve in chiaro per inoltrarle al server.</li>
    <li>Se una richiesta fallisce, alcuni browser ne mandano un <a href="#rapporti">rapporto</a> a Cloudflare.</li>
  </ul>
</div>

<p>
  Quattro cose vanno spiegate per esteso, e lo sono qui sotto: il log degli errori
  del server, il fatto che i dati inseriti passino per l'indirizzo della
  richiesta, chi altro quelle richieste le vede passare, e i rapporti che il
  browser manda quando una richiesta fallisce.
</p>

<h2>Titolare del trattamento</h2>

<p>
  Il trattamento è svolto nell'ambito del progetto <strong>dodicisegni</strong>,
  software libero distribuito sotto licenza AGPL-3.0. Per qualsiasi richiesta
  relativa ai dati personali, compreso l'esercizio dei diritti descritti più
  avanti, il recapito è
  {#if REPOSITORY_URL}
    <a href={REPOSITORY_URL} target="_blank" rel="noopener">il repository pubblico del progetto</a>.
  {:else}
    il repository pubblico del progetto.
  {/if}
</p>

<p>
  Questa informativa descrive il sito pubblico del progetto. Il codice è libero e
  chiunque può metterne in rete una propria copia: chi lo fa diventa titolare
  del trattamento per la propria istanza, e le condizioni qui descritte non lo
  vincolano.
</p>

<h2>I dati che inserisci nel modulo</h2>

<p>
  Per calcolare un tema servono data, ora e luogo di nascita. Non ti viene
  chiesto un nome, né un indirizzo di posta, né alcun altro elemento che
  colleghi quei valori a una persona.
</p>

<p>
  Il calcolo avviene <strong>in memoria</strong>, alla richiesta: il risultato
  viene restituito e dimenticato. Non esiste alcun archivio dei temi calcolati,
  nessuna cronologia, nessun salvataggio su disco. Anche la ricerca della
  località interroga una copia del dataset GeoNames che sta sul server.
</p>

<p>
  C'è una cosa, però, che si vede a occhio nudo:
  <strong>i valori inseriti compaiono nell'indirizzo</strong> della richiesta
  (<code>/api/chart?date=…&amp;time=…</code>). La scelta è voluta, e rende un
  tema riproducibile. Ha due conseguenze: quell'indirizzo resta nella
  cronologia del tuo browser, e arriva al server passando da
  <a href="#cloudflare">Cloudflare</a>. Nei log del server, invece, i valori non
  restano: il solo che riguardi le richieste ne registra il percorso
  <em>senza</em> i parametri, proprio per non conservarli.
</p>

<p>
  Diverso è l'indirizzo <strong>della pagina</strong>, quello che leggi nella
  barra del browser, e qui il sito distingue:
</p>

<ul>
  <li>
    Sull'<strong>Astrologia oraria</strong> l'indirizzo si aggiorna dopo il
    calcolo con l'istante, il luogo e la casa del quesito, così che la figura
    si possa ritrovare. La domanda che hai scritto <em>non</em> ci finisce, ma
    la casa ne dice l'argomento (la settima, per esempio, riguarda il partner
    o un avversario): tienine conto prima di mandare quell'indirizzo a
    qualcuno.
  </li>
  <li>
    Su <strong>Cielo</strong> ed <strong>Elezione</strong> l'indirizzo si
    aggiorna da sé con quello che stai guardando (giorno, ora, fuso, luogo,
    opzioni), così che la pagina si possa ricaricare, mettere fra i segnalibri
    e mandare a qualcuno. Sono un istante e una città: non dicono niente di te.
    Sull'Elezione il tema di nascita facoltativo <em>non</em> ci finisce.
  </li>
  <li>
    Su <strong>Tema natale</strong>{#if VEDICA}, <strong>Transiti</strong> e
    <strong>Vedica</strong>{:else} e <strong>Transiti</strong>{/if} l'indirizzo
    resta pulito, perché lì i dati sono una data e un luogo di nascita. Se vuoi
    condividere un tema c'è il pulsante <em>Copia link</em>, che compone
    l'indirizzo solo in quel momento: da lì in poi quel collegamento porta con
    sé la nascita, e finirà nella cronologia di chi lo apre e nei registri dei
    server che attraversa. È una decisione tua, non un comportamento
    predefinito.
  </li>
</ul>

<p>
  Lo stesso vale per il pulsante <em>Copia il prompt</em>, sul Tema natale,
  sull'Astrologia oraria, sulle Rivoluzioni, sui Transiti e sulle Relazioni. Il testo che
  copia contiene già data, ora e luogo, e in più gli indirizzi di quella pagina, dei dati
  e dei disegni in PNG, quelli che ci sono, perché
  l'AI a cui lo dai possa mostrarli o metterli in un documento. Il sito non lo manda a
  nessuno. Se però l'AI apre quegli indirizzi, è il suo fornitore a chiedere i
  disegni a questo sito: la richiesta passa da
  <a href="#cloudflare">Cloudflare</a> come le tue, e nei log ne resta solo il
  percorso. Quando il sito gira sul tuo computer o in una rete di casa, gli
  indirizzi non ci sono, perché da fuori non si aprirebbero.
</p>

<p>
  Sulle Relazioni il prompt porta la nascita di due persone, e i suoi indirizzi, quelli dei
  dati e dei tre disegni, le portano tutte e due. Il sito non le trattiene; chi copia il prompt ne fa
  quello che vuole, e ne risponde.
</p>

<h2>Il log degli errori del server</h2>

<p>
  Il server <strong>non tiene un registro degli accessi</strong>: le richieste
  che ricevono la loro risposta non vengono scritte da nessuna parte, e le visite
  non si contano.
</p>

<p>
  Il <em>reverse proxy</em> davanti all'applicazione registra soltanto le
  richieste che non è riuscito a servire, per esempio perché l'applicazione non
  rispondeva o la connessione si è interrotta. Di ciascuna scrive:
</p>

<ul>
  <li>
    l'indirizzo IP da cui arriva la connessione, <strong>abbreviato</strong>:
    l'ultimo dei quattro numeri di un indirizzo IPv4 e gli ultimi cinque gruppi
    di un IPv6 non vengono scritti. Di norma è un indirizzo di Cloudflare e non
    il tuo;
  </li>
  <li>data, ora e durata;</li>
  <li>
    il nome del sito, il metodo, il protocollo e il percorso richiesto, senza i
    parametri;
  </li>
  <li>l'errore.</li>
</ul>

<p>
  Nessuna intestazione della richiesta, e quindi nemmeno il tipo di browser.
  L'applicazione, per conto suo, annota i propri guasti imprevisti: il messaggio
  d'errore e il punto del programma in cui sono avvenuti, senza l'indirizzo della richiesta e senza
  quello di chi l'ha fatta.
</p>

<p>
  <strong>Finalità:</strong> far funzionare il servizio e diagnosticare i guasti.
  <strong>Base giuridica:</strong> il legittimo interesse del titolare
  (art. 6, par. 1, lett. f del Regolamento UE 2016/679).
  <strong>Conservazione:</strong> {RITENZIONE_LOG} giorni, dopo i quali il
  registro del proxy viene cancellato per rotazione automatica; le annotazioni
  dell'applicazione spariscono a ogni suo aggiornamento. Non vengono incrociati
  con altro e non vengono comunicati a nessuno.
</p>

<h2 id="cookie">Cookie</h2>

<p>
  <strong>Il sito non installa cookie.</strong> Non tecnici, non analitici, non
  di terze parti. Non usa nessuna tecnologia per riconoscerti fra una visita e
  l'altra: non ti viene assegnato nessun identificativo, e niente di quello che
  resta sul tuo dispositivo dice chi sei.
</p>

<p>Quattro cose il browser le conserva, e sarebbe scorretto tacerle.</p>

<ul>
  <li>
    Passando da una pagina all'altra il sistema di navigazione registra nella
    <em>sessionStorage</em> la posizione dello scorrimento, alla voce
    <code>sveltekit:scroll</code>, per riportarti dove eri se torni indietro.
    Sono due numeri per pagina (nessun identificativo, nessun dato che ti
    riguardi) e spariscono chiudendo la scheda.
  </li>
  <li>
    Se scegli l'aspetto della pagina con il pulsante in alto, quella scelta
    (la parola <code>light</code> o <code>dark</code>, nient'altro) resta nella
    <em>localStorage</em> alla voce <code>dodicisegni:color-scheme</code>,
    così ricaricando il sito lo ritrovi come lo avevi lasciato. Finché non
    tocchi il pulsante non viene scritto nulla, e riportandolo su «automatico»
    la voce viene cancellata.
  </li>
  <li>
    Il sito si può <strong>installare</strong> come applicazione, e per potersi
    aprire anche senza collegamento ne tiene una copia sul dispositivo, nel
    <em>Cache Storage</em> alla voce <code>dodicisegni-</code> seguita dal numero
    della versione. Dentro ci sono le pagine, i programmi, gli stili e le
    icone. <strong>Le risposte del calcolo
    non ci finiscono mai</strong>, e gli indirizzi delle pagine ci vengono
    scritti <strong>senza i parametri</strong>, cioè senza la data, l'ora e il
    luogo che portano con sé, per non farne un elenco dei temi che hai
    guardato. Disinstallando l'applicazione, o cancellando i dati del sito
    dalle impostazioni del browser, sparisce tutto.
  </li>
  <li>
    I browser che li prevedono ricordano, per <strong>sette giorni</strong>
    dall'ultima visita al massimo, l'istruzione di mandare a Cloudflare i
    <a href="#rapporti">rapporti d'errore</a>. È la stessa per tutti e non
    contiene niente di te; sparisce cancellando i dati di navigazione.
  </li>
</ul>

<p>
  Installata, l'applicazione fa esattamente quello che fa nel browser, e nulla
  di più: <strong>non manda notifiche e non ti chiede il permesso di
  mandartene</strong>, non lavora in sottofondo e non accede a nessun sensore.
  Senza collegamento si apre e si sfoglia, ma non calcola: i calcoli li fa il
  server, e senza rete il sito te lo dice invece di far finta.
</p>

<p>
  I primi tre non richiedono il tuo consenso: sono strettamente necessari a far
  funzionare la navigazione e non permettono di riconoscerti. Nemmeno il quarto
  permette di riconoscerti: serve a sapere quando il sito non risponde. Non c'è
  nessun banner.
</p>

<p>
  I dati di nascita, le opzioni del modulo, le figure calcolate e la domanda
  dell'Astrologia oraria <strong>il sito non li scrive sul dispositivo</strong>.
  Passando da una sezione all'altra li ritrovi, per non doverli ridigitare né
  ricalcolare: la nascita è la stessa in tutte le sezioni, e di ogni sezione
  resta l'ultima figura. Stanno nella memoria della scheda aperta, non in un
  archivio e non sul disco, e chiunque usi quella scheda dopo di te li vede.
  Spariscono ricaricando il sito o chiudendo la scheda. Il pulsante
  <em>Nuova</em> toglie la figura di quella sezione e lascia la nascita. Su
  Astrologia oraria, Cielo ed Elezione, ricaricando, la figura si ricalcola
  dall'indirizzo.
</p>

<h2>Nessuna profilazione, nessun marketing</h2>

<p>
  Non viene costruito nessun profilo di comportamento o di interessi, non
  esiste nessun processo decisionale automatizzato che ti riguardi, e i dati
  non vengono usati per finalità commerciali, pubblicitarie o promozionali,
  né ceduti o venduti a terzi per quelle finalità. Del resto
  mancherebbe la materia: il server non tiene traccia delle visite.
</p>

<h2>Chi altro è coinvolto</h2>

<p>
  Le pagine non caricano niente da altri siti: nessuno strumento di statistica,
  nessuna rete pubblicitaria, nessun servizio di mappe, nessun carattere
  tipografico esterno. Usano i caratteri già presenti sul tuo sistema e i simboli
  astrologici dello standard Unicode. Anche i dati su cui il sito lavora, le
  effemeridi <em>Swiss Ephemeris</em> e il dataset delle località
  <em>GeoNames</em>, sono copiati sul server: durante un calcolo non parte
  nessuna chiamata verso altri. I collegamenti in fondo alla pagina sono
  collegamenti normali, e contattano quei siti solo se decidi di aprirli.
</p>

<p>Due fornitori, però, stanno fra te e il calcolo.</p>

<h3 id="cloudflare">Cloudflare</h3>

<p>
  Il sito è dietro la rete di <strong>Cloudflare, Inc.</strong> (101 Townsend
  St, San Francisco, CA 94107, Stati Uniti), che riceve ogni richiesta e la
  inoltra al server. Serve a non esporre l'indirizzo del server e a difenderlo
  dagli abusi. Per farlo Cloudflare
  <strong>decifra il traffico e lo cifra di nuovo</strong>: vede quindi il tuo
  indirizzo IP, il tipo di browser e gli indirizzi richiesti per intero,
  <strong>compresi la data, l'ora e il luogo di nascita</strong> che portano
  con sé. Conserva una copia dei file uguali per tutti, come
  programmi, stili e icone, e <strong>non delle pagine né delle risposte del
  calcolo</strong>.
</p>

<p>
  Cloudflare tratta questi dati come responsabile del trattamento, secondo il
  suo
  <a href="https://www.cloudflare.com/cloudflare-customer-dpa/" target="_blank" rel="noopener">accordo sul trattamento dei dati</a>,
  che fa parte del contratto di servizio. Quali dati raccolga dal traffico e per
  quanto tempo li tenga lo dice la sua
  <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">informativa</a>.
  <strong>Base giuridica:</strong> il legittimo interesse del titolare alla
  sicurezza del servizio (art. 6, par. 1, lett. f del Regolamento UE 2016/679).
</p>

<h3 id="rapporti">I rapporti d'errore</h3>

<p>
  Con ogni risposta Cloudflare chiede al browser di segnalargli le richieste
  fallite (<em>Network Error Logging</em>). I browser che lo prevedono, e non
  tutti lo fanno, mandano allora un rapporto
  <strong>direttamente a Cloudflare</strong>, all'indirizzo
  <code>a.nel.cloudflare.com</code>. Succede quando il sito non si raggiunge, e
  anche quando risponde con un errore, per esempio a un calcolo con un dato
  sbagliato o a una pagina che non esiste. Delle richieste riuscite non parte
  niente.
</p>

<p>
  Il rapporto contiene l'indirizzo richiesto, il metodo, il tipo d'errore, i
  tempi, e la pagina del sito da cui la richiesta partiva. Se il sito è stato
  raggiunto, l'indirizzo è intero: <strong>ci possono quindi essere la data,
  l'ora e il luogo di nascita</strong>. Se non si è trovato o non si è aperta
  la connessione, ne resta il solo nome del sito. Come ogni richiesta, arriva
  dal tuo indirizzo IP: Cloudflare dichiara di usarlo per ricavarne operatore,
  paese e area, di tenerlo in memoria solo per la durata della richiesta, di
  non registrarlo e di non conservare dati personali (<a
    href="https://developers.cloudflare.com/network-error-logging/"
    target="_blank"
    rel="noopener">la sua documentazione</a>).
</p>

<p>
  <strong>Finalità:</strong> accorgersi dei guasti che il server non può vedere,
  perché le richieste non gli arrivano.
  <strong>Base giuridica:</strong> il legittimo interesse del titolare al
  funzionamento del servizio (art. 6, par. 1, lett. f del Regolamento UE
  2016/679).
</p>

<h3>L'ospitalità</h3>

<p>
  Il server è una macchina virtuale di Oracle Cloud, nella regione di
  Francoforte (Germania).
</p>

<h2>Trasferimenti fuori dallo Spazio economico europeo</h2>

<p>
  Il server è in Germania. Cloudflare invece è una società statunitense con una
  rete in tutto il mondo: i dati che passano da lei possono essere trattati
  fuori dallo Spazio economico europeo, Stati Uniti compresi. Cloudflare dichiara
  di trasferirli in base alla propria certificazione al <em>Data Privacy
  Framework</em> fra Unione europea e Stati Uniti e, se questa venisse meno,
  alle clausole contrattuali tipo della Commissione europea, che il suo accordo
  sul trattamento dei dati già contiene.
</p>

<h2>Interfaccia programmatica e server MCP</h2>

<p>
  Le stesse regole valgono per gli endpoint sotto <code>/api</code>,
  utilizzabili direttamente, e per il server MCP con
  cui il calcolo viene esposto agli agenti conversazionali: nessuna
  autenticazione, nessuna conservazione delle richieste, lo stesso log degli
  errori, lo stesso passaggio da Cloudflare; i rapporti d'errore li mandano solo i
  browser. Il server MCP, quando gira sul tuo
  computer, calcola lì: non manda richieste al sito e non passa da Cloudflare.
</p>

<h2>L'applicazione desktop</h2>

<p>
  Il pacchetto per il computer contiene lo stesso sito e il suo server, e
  <strong>calcola sulla tua macchina</strong>: niente di quello che scrivi ne
  esce, e ciò che qui si dice di Cloudflare, dell'ospitalità e dei log non lo
  riguarda. L'unica cosa che scarica è il dataset delle località, da GeoNames, al
  primo avvio e solo se lo accetti: GeoNames vede allora il tuo indirizzo IP.
</p>

<h2>I tuoi diritti</h2>

<p>
  Il Regolamento UE 2016/679 riconosce il diritto di accedere ai propri dati,
  rettificarli, cancellarli, limitarne il trattamento o opporvisi, e riceverli
  in forma portabile (artt. 15–22).
</p>

<p>
  Nella pratica, sui dati di nascita questi diritti sono già soddisfatti dal
  fatto che il server non li conserva: non c'è un archivio da consultare o da
  ripulire. Restano esercitabili, scrivendo al recapito indicato sopra, sul log
  degli errori per il tempo in cui esiste e sui dati trattati da Cloudflare per
  conto del sito. Nel log, però, l'indirizzo è abbreviato e di norma non è il
  tuo: ritrovare le righe che ti riguardano può non essere possibile.
</p>

<p>
  Hai inoltre diritto di proporre reclamo al
  <a href="https://www.garanteprivacy.it/" target="_blank" rel="noopener">Garante per la protezione dei dati personali</a>.
</p>

<h2>Modifiche</h2>

<p>
  Se questa informativa cambierà, cambierà con essa la data in cima alla
  pagina. La cronologia delle revisioni è pubblica, come tutto il resto del
  codice.
</p>
