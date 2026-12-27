#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import {
  corsoSvg,
  ETICHETTA_RUOTA_ORARIA,
  figuraNatale,
  figuraOraria,
  figuraSvg,
  lineaCorso,
  paletteDi,
  quadroSvg,
  ruotaComposito,
  biRuotaSinastria,
  ruotaDavison,
  ruotaOraria,
  ruotaSvg,
  type Figura,
  type LineaCorso,
  type NomeTema,
  type OpzioniDisegno,
  type Palette,
  type StileQuadro,
  type WheelChart,
} from '@dodicisegni/ruota';
import { corsoPng, figuraPng, quadroPng, ruotaPng } from '@dodicisegni/ruota/png';
import {
  collegamentiNatale,
  collegamentiRelazione,
  collegamentiRivoluzione,
  collegamentiTransiti,
  letturaDaIncollare,
  letturaRelazioneDaIncollare,
  letturaRivoluzioneDaIncollare,
  letturaTransitiDaIncollare,
  origineRaggiungibile,
  SISTEMI,
  type OpzioniLettura,
  type ParametriTransiti,
  type Sistema,
  type TavoleRelazione,
  type TavoleRivoluzione,
} from '@dodicisegni/lettura';
import { AYANAMSAS } from './ayanamsa.js';
import { computeNatalChart } from './chart.js';
import {
  comandiCheLeggono,
  coordinateNegative,
  erroreDiParse,
  opzioneVuota,
  opzioniEstranee,
  type Comando,
} from './cli-opzioni.js';
import { ChartError } from './errors.js';
import {
  formatChartCompact,
  formatDashaCompact,
  formatDrishtiCompact,
  formatElectionCompact,
  formatElectionMomentsCompact,
  formatJyotishaCompact,
  formatNakshatraCompact,
  formatPanchangaCompact,
  formatActiveTransitsCompact,
  formatPassagesCompact,
  formatReturnCompact,
  formatProfectionsCompact,
  formatMorinDirectionsCompact,
  formatPrimaryDirectionsCompact,
  formatPrimaryDirectionsOfYearCompact,
  formatCompositeCompact,
  formatDavisonCompact,
  formatSynastryCompact,
  formatPlacidusSecondaryCompact,
  formatPlacidusProgressionCompact,
  formatHoraryCompact,
  formatSignCourseCompact,
  formatSkyCompact,
  formatSkyEventsCompact,
  formatSkyPassagesCompact,
  formatTransitsCompact,
  formatVargaCompact,
} from './format.js';
import { findElectionHours } from './election.js';
import { ELECTION_MATTERS, findElectionMoments, MAX_ELECTION_MOMENTS_DAYS } from './elezione-ramesey.js';
import { OPZIONI_VEDICHE, vedicaAccesa } from './congelata.js';
import { computePanchanga } from './panchanga.js';
import { computeVimshottari } from './dasha.js';
import { HORA_CONVENTIONS } from './hora.js';
import { computeVarga, VARGAS } from './varga.js';
import { computeJyotisha } from './jyotisha.js';
import { computeDrishti } from './drishti.js';
import { findTransitPassages } from './passages.js';
import { findActiveTransits } from './attivi.js';
import { findSignIngresses, findStations } from './sky-events.js';
import { findSkyPassages } from './sky-passages.js';
import { BODIES, DEFAULT_PASSAGE_BODIES, DIGNITY_SCHOOL_NAMES } from './constants.js';
import { findSignCourse } from './corso.js';
import { MAX_RANGE_DAYS } from './roots.js';
import { computeHoraryLilly } from './oraria-lilly.js';
import { NATAL_ORB_CONVENTIONS } from './orbite.js';
import { computeSky } from './sky.js';
import { computeReturn } from './rivoluzioni.js';
import { computeProfections, profezioniDellaRivoluzione } from './profezioni.js';
import { computePrimaryDirections, primaryDirectionsOfYear } from './direzioni.js';
import { computeMorinDirections } from './direzioni-morin.js';
import { computePlacidusProgression, computePlacidusSecondary } from './placido.js';
import { computeComposite } from './composito.js';
import { computeDavison } from './davison.js';
import { computeSynastry } from './sinastria.js';
import { currentMoment, resolveTime, systemTimezone } from './time.js';
import { computeTransits } from './transits.js';
import { parametriDelTema, parametriDellaCoppia } from './indirizzi.js';
import { VERSION } from './version.js';
import type {
  BirthData,
  LocalClock,
  BodyId,
  HoraryQuestion,
  NatalChart,
  ReturnRequest,
  ReturnSchool,
  ChartOptions,
  DignitySchool,
  ElectionMomentsOptions,
  ElectionOptions,
  NatalOrbConvention,
  HouseSystem,
  PassageOptions,
  PanchangaOptions,
  PassageRange,
  Place,
  SkyMoment,
  SkyEventOptions,
  SkyOptions,
  SkyPassageOptions,
  TransitMoment,
  TransitOptions,
  VargaChart,
  VargaId,
  HoraConvention,
  VimshottariDasha,
  VimshottariOptions,
  ZodiacOptions,
} from './types.js';

/** La vedica è congelata: spenta, le sue opzioni non ci sono nemmeno nell'aiuto. */
const VEDICA = vedicaAccesa();

const USAGE_VEDICA = `\
  --nakshatra           Aggiunge la tabella dei ventisette nakshatra con pada e
                        signore. Richiede --zodiaco siderale: un nakshatra è un
                        tratto di cielo fra stelle fisse
  --dasha               Aggiunge la catena vimshottari: centoventi anni divisi
                        fra i nove graha, a partire dal nakshatra della Luna.
                        Richiede --zodiaco siderale
  --livelli <1|2|3>     Ordini di periodo. Default 2: nove mahadasha con le loro
                        antardasha. Tre sono settecentoventinove righe
  --anno-dasha <nome>   solare (default, 365,25 giorni) oppure savana (360). Le
                        scuole divergono, e su ottant'anni è più di un anno
  --varga <lista>       Carte divisionali, separate da virgola: d1, d2, d3, d4,
                        d7, d9, d10, d12, d16, d20, d24, d27, d30, d40, d45,
                        d60. Ciascuna stampa la regola che l'ha prodotta;
                        d24, d27, d40, d45 e d60, che vogliono l'ora al
                        minuto, anche quanto l'ora può sbagliare prima che
                        cambino segno.
                        Richiede --zodiaco siderale
  --hora <convenzione>  Come leggere il D-2: parashara (default, BPHS 6.5-6: la
                        hora del Sole o della Luna, senza segno), leone-cancro
                        (l'uso corrente, che nessun classico enuncia: la hora
                        del Sole al Leone, della Luna al Cancro), oppure una
                        lettura moderna con un autore: parivritti-dvaya,
                        kashinatha (Rath), suprajarama, uma-shambhu (Rao).
                        Le moderne non entrano in varga buoni e vimshopaka,
                        che contano Parashara. Il quadro del D-2 vuole una
                        convenzione con i segni, cioè non parashara
  --drishti             Gli sguardi fra i graha, contati a segni interi e con un
                        verso: chi guarda chi non è reciproco
  --drishti-nodi <n>    nessuna (default, forma classica) oppure gioviana, che dà
                        a Rahu e Ketu la quinta, la settima e la nona
  --quadro <nord|sud>   Fa scrivere a --svg e --png il quadro vedico invece della
                        ruota. Disegna il varga nominato da --varga, o il D-1 se
                        non ce n'è. Richiede --zodiaco siderale; lo stile del nord
                        vuole anche l'ora, perché le sue caselle sono case
`;

const USAGE_SISTEMA = `\
  --sistema <nome>      Quale lettura: tropicale (default) oppure jyotisha, che
                        porta con sé nakshatra, dasha, navamsa e drishti e vuole
                        --zodiaco siderale
`;

const USAGE_PANCHANGA = `\
Panchanga
  --panchanga           Le cinque parti del calendario indiano (tithi, vara,
                        nakshatra, yoga, karana) di un istante in un luogo.
                        Nessuna nascita, ma --lat e --lon sono obbligatorie: la
                        vara comincia all'alba. Siderale per definizione
  --on --at --tz        L'istante. Se omessi, adesso
  --ayanamsa <nome>     La convenzione siderale. Default lahiri

`;

const USAGE = `
dodicisegni: calcolo del tema natale da riga di comando

  dodicisegni --date 1968-03-12 --time 14:30 --lat 40.8518 --lon 14.2681 --tz Europe/Rome
  dodicisegni --date 1968-03-12 --time 14:30 --lat 40.8518 --lon 14.2681 --tz Europe/Rome \\
              --transits --on 2026-08-15
  dodicisegni --sky

Un'opzione che il comando non legge si rifiuta.

Opzioni
  --date <YYYY-MM-DD>   Data di nascita locale (obbligatoria)
  --time <HH:mm>        Ora di nascita locale. Se omessa, carta senza case
  --lat <gradi>         Latitudine, positiva a Nord (obbligatoria)
  --lon <gradi>         Longitudine, positiva a Est (obbligatoria)
  --tz <IANA>           Fuso orario, es. Europe/Rome (obbligatorio)
  --orologio <quale>    Su quale orologio è stata letta l'ora di nascita: fuso
                        (default), tempo-medio-locale (il meridiano del luogo,
                        quattro minuti per grado: gli orologi prima dell'ora
                        unica) o tempo-vero-locale (la meridiana: il medio più
                        l'equazione del tempo). Con gli ultimi due --tz non
                        entra nel conto dell'ora di nascita
  --houses <sistema>    placidus (default), koch, segni-interi, equale,
                        regiomontano, campano, porfirio, topocentrico, alcabizio.
                        Con --figura e --rivoluzione il default è regiomontano;
                        con --rivoluzione e --zodiaco siderale, campano
  --minor               Includi anche gli aspetti minori
  --orbite <scuola>     Le orbite degli aspetti del tema e del cielo: greene
                        (default, la predefinita di Astrodienst), leo (How to
                        Judge a Nativity, 1928) oppure lilly (Christian
                        Astrology, 1647: metà dell'orbita di ciascun pianeta,
                        i sette e i cinque aspetti tolemaici). Transiti e passaggi
                        usano sempre quelle di Robert Hand, 1°
  --zodiaco <nome>      tropicale (default) oppure siderale. Fra i due corrono
                        più di ventiquattro gradi: quasi un segno intero
  --ayanamsa <nome>     Con --zodiaco siderale: lahiri (default), true-chitra,
                        krishnamurti, raman, yukteshwar, fagan-bradley
${VEDICA ? USAGE_VEDICA : ''}  --fortuna <formula>   Parte di Fortuna: settore (default, si inverte nei temi
                        notturni) oppure diurna (sempre ASC + Luna − Sole)
  --dignita <scuola>    Aggiunge alla sezione DIGNITÀ la tavola di una scuola:
                        lilly (Christian Astrology, 1647), con triplicità,
                        termini, facce e le ricezioni per tutte e cinque, e la
                        sezione CONDIZIONI (LILLY): ora planetaria, Sole, moto,
                        orientalità, partili, stelle e il conto di p. 115;
                        oppure tolomeo (Tetrabiblos I.17-21, ed. Robbins),
                        con i signori dei triangoli e i termini tolemaici,
                        senza facce, esilio, punteggio né ricezioni sue;
                        oppure bonatti (Decem tractatus, 1491, tratt. II),
                        con esaltazioni col grado e i Nodi, triplicità coi
                        tre signori, termini tolemaici col Leone di Saturno
                        e facce caldee, senza punteggio, e le sue
                        ricezioni, che nascono da un'applicazione;
                        oppure valente (Anthologiae, ed. Kroll), la scuola
                        ellenistica, con esaltazioni col grado, i tre signori
                        dei triangoli in ordine di setta e i termini di
                        Pingree, egizi tranne la Bilancia,
                        senza Nodi, facce, esilio né punteggio.
                        Solo nello zodiaco tropicale, col tema natale o con
                        --sky, in tabella e in --json
  --json                Stampa il JSON completo invece della tabella compatta
  --lettura             Stampa il tema preceduto dalle istruzioni per farlo
                        interpretare: si incolla in un assistente. Per il tema
                        natale, con --rivoluzione, con le relazioni e coi
                        transiti, e non si combina con --json
${VEDICA ? USAGE_SISTEMA : ''}  --repository <url>    Indirizzo del sorgente, per la riga di provenienza in
                        fondo a --lettura. Omesso, la riga non compare
  --origine <url>       Indirizzo di un sito dodicisegni raggiungibile da fuori,
                        es. https://dodicisegni.it: --lettura porta allora la
                        pagina, i dati e i disegni in PNG di questo tema su quel
                        sito, perché un'AI li possa aprire. Non localhost né
                        una rete privata; solo nel tropicale
  --ephe <percorso>     Cartella dei file .se1
  --help                Mostra questo messaggio
  --version             Stampa la versione e finisce

Disegno
  --figura              Fa scrivere a --svg e --png la figura quadrata di Lilly
                        (Christian Astrology, 1647, p. 33) invece della ruota:
                        le cuspidi sulle linee e i pianeti coi loro gradi.
                        Vuole l'ora; calcola con --dignita lilly e, se --houses
                        non dice altro, con le case di Regiomontano
  --antiscia            Segna sulla ruota gli antiscia (pieni) e i contrantiscia
                        (vuoti) dei sette, col loro asse (Lilly, pp. 90-92).
                        Vale per il tema e per --sky, e calcola con --dignita
                        lilly. Il disegno è nostro
  --svg <file>          Salva la ruota come disegno vettoriale
  --png <file>          Salva la ruota come immagine, al doppio del riquadro
  --tema <chiaro|scuro> Colori del disegno. Default chiaro, che è il fondo su
                        cui una carta viene stampata o incollata
  --larghezza <punti>   Larghezza del PNG. Default 1704
                        Il disegno vale anche con --transits, dove diventa una
                        bi-ruota, e con --sky. La tabella si stampa lo stesso:
                        salvare un disegno non è un modo di non vedere i dati

Transiti
  --transits            Calcola i transiti sul tema invece del tema soltanto
  --on <YYYY-MM-DD>     Giorno del transito. Se omesso, adesso
  --at <HH:mm>          Ora del transito. Se omessa, mezzogiorno locale
  --transit-tz <IANA>   Fuso del transito. Se omesso, quello di nascita
  --transit-lat <gradi> Luogo da cui si guarda il transito: facoltativo, non
  --transit-lon <gradi> sposta i corpi né le case natali in cui cadono. Aggiunge
                        assi e case dell'istante, e vuole anche --at

Passaggi
  --passages            Elenca gli istanti in cui i transiti si perfezionano
  --from <YYYY-MM-DD>   Inizio dell'arco. Se omesso, oggi
  --to <YYYY-MM-DD>     Fine dell'arco. Se omessa, un anno dopo l'inizio.
                        Al più tre anni
  --moon                Includi la Luna, esclusa perché ne perfeziona a migliaia
  --attivi              Al posto degli istanti esatti, i transiti in orbita in
                        qualche momento dell'arco: da quando a quando, quanto
                        stretti ai bordi, e le perfezioni che ci cadono dentro.
                        Anche quelli che non si perfezionano mai. Con --from,
                        --to e --moon come sopra
  --lettura             Con --transits, --passages o --attivi: il tema natale e
                        la tavola, preceduti dalle istruzioni per leggerli con
                        Hand (Planets in Transit, 1976) e Lilly (Christian
                        Astrology, p. 741) nel registro attribuito, citando
                        solo le date della tavola. Con --transits porta anche
                        i passaggi dei dodici mesi dal giorno. Con --origine,
                        una rotta dei dati per tavola e, con --transits, la
                        pagina e la bi-ruota in PNG

Cielo
  --sky                 Il cielo di un istante, senza nessun tema natale.
                        Non richiede né data di nascita né luogo
  --on <YYYY-MM-DD>     Giorno. Se omesso, adesso
  --at <HH:mm>          Ora. Se omessa, mezzogiorno locale
  --tz <IANA>           Fuso in cui leggere e scrivere l'istante.
                        Se omesso, quello di sistema
  --lat --lon           Luogo da cui si guarda: facoltativo, serve solo ad
                        assi e case, che vogliono anche l'ora
  --sky --passages      Il calendario degli incontri fra i corpi in cielo,
                        con --from, --to e --moon come sopra
  --sky --events        Ingressi nei segni e stazioni, con --from e --to
  --sky --corso <corpo> Gli eventi di un corpo dall'istante (--on, --at, --tz)
                        fino al cambio di segno: aspetti tolemaici coi sette,
                        stazioni, ingresso, e la Luna vuota moderna e quella di
                        Lilly. Anche in --json

Oraria
  --oraria <casa>       Il tema orario di una domanda secondo Lilly (Christian
                        Astrology, 1647): la casa del quesito, 1-12. Vogliono
                        --lat, --lon e l'ora (--on, --at, --tz; se omessi,
                        adesso). Dà i significatori, la perfezione e i suoi
                        impedimenti con la pagina, i raggi alle cuspidi e alla
                        Parte di Fortuna, le ascensioni lunghe e brevi, le
                        considerazioni prima del giudizio, la figura col conto di Lilly e il corso dei
                        significatori. Non dice se la cosa avverrà. Con --svg
                        e --png ne salva anche la figura quadrata, col cartiglio,
                        i significatori e la casa del quesito evidenziati
  --ruota               Con --oraria, --svg e --png salvano la ruota invece
                        della figura, la stessa del sito, con la Parte di
                        Fortuna di Lilly. La ruota è nostra: Lilly disegna la
                        figura
  --linea               Con --oraria, --svg e --png salvano la linea del corso
                        invece della figura: separazioni, applicazioni, stazioni
                        e cambi di segno dei significatori e della Luna in un
                        ordine solo, coi modi nominati. È un disegno nostro
  --derivata <casa>     Conta --oraria da un'altra casa: il coniuge del
                        fratello è --oraria 7 --derivata 3

Rivoluzioni
  --rivoluzione <tipo>  solare (Lilly, Christian Astrology, 1647, cap. CLXXII)
                        oppure lunare (Morin, Astrologia Gallica, 1661,
                        XXIII.9): la figura dell'istante in cui il Sole o la
                        Luna tornano alla longitudine natale, tropicale, al
                        secondo. Vuole i dati di nascita; con l'ora ha case e
                        assi, e la solare la Parte di Fortuna di Lilly, i
                        signori del radix nelle case della rivoluzione e i
                        pianeti sui luoghi radicali. Anche con --svg, --png e --json.
                        Con --zodiaco siderale, solare e lunare sono di Bradley
                        (Solar and Lunar Returns, 1948, cap. 2): il ritorno alla
                        longitudine siderale, solo con --ayanamsa fagan-bradley
                        (il default qui), le case di Campano (p. 21) e nessuna
                        aggiunta di Lilly o di Morin: niente --scuola né --lettura
  --anno <YYYY>         Con la solare: l'anno del ritorno. Se omesso, il
                        corrente
  --on <YYYY-MM-DD>     Con la lunare: il giorno dalla cui mezzanotte si cerca
                        il primo ritorno. Se omesso, oggi
  --presenza-lat, --presenza-lon, --presenza-tz
                        Il luogo dove il nativo si trova al ritorno (Morin,
                        XXIII.4): tutti e tre. Se omessi, la figura è eretta
                        nel luogo di nascita, e la risposta dice quale dei due
  --scuola <nome>       Con --rivoluzione, la scuola che la giudica: lilly
                        (default) oppure morin (Astrologia Gallica, 1661,
                        libro XXIII). Con morin, alla solare e alla lunare il
                        confronto col radix delle sue leggi (le case delle due
                        figure, gli angoli, i luoghi e gli aspetti radicali
                        nei suoi orbi, semisestile e quinconce entro 2°, i dispositori, la sua Fortuna, i signori dei
                        luoghi principali con la sua triplicità, il moto e la
                        combustione dei sette) e niente di Lilly
  --solare-lat, --solare-lon, --solare-tz
                        Con --rivoluzione lunare e --scuola morin: dove il nativo
                        si trovava al ritorno del Sole che ha aperto l'anno. Dà
                        anche quella solare, con cui Morin giudica la lunare (p.
                        634); senza, un avviso dice la data e che manca
  --direzioni-al <istante>
                        Con --rivoluzione e --scuola morin: YYYY-MM-DD, oppure
                        YYYY-MM-DDTHH:mm, nel fuso del luogo della figura. Dove
                        sono arrivati per direzione l'Ascendente, il Medio Cielo
                        e i sette della rivoluzione, e quali direzioni si
                        compiono quel giorno (libro XXIII, capp. XV-XVI)
  --lettura             Con --rivoluzione: il tema natale, la rivoluzione e, con
                        la solare, le profezioni e (con l'ora di nascita) le
                        direzioni primarie dell'anno, precedute dalle
                        istruzioni per giudicarle con Lilly (Christian
                        Astrology, pp. 652-741) nel registro attribuito; la
                        lunare la descrivono e non la giudicano. Porta le
                        dignità di Lilly: non si combina con un'altra --dignita.
                        Con --scuola morin, il tema e la rivoluzione col
                        confronto di Morin e le sue istruzioni (libro XXIII,
                        pp. 607-671), per la solare e per la lunare, con le
                        sole dignità comuni: non si combina con --dignita.
                        Con --origine, la pagina e i dati della rivoluzione

Profezioni
  --profezioni          Le profezioni annue e mensili di Lilly (Christian
                        Astrology, 1647, capp. CLXVI-CLXVII: un segno per anno
                        dal grado del radix, l'anno dal ritorno del Sole, il
                        mese un tredicesimo dell'anno, il signore dell'anno
                        di p. 720 e l'anno diviso fra due signori di p. 727) e
                        quelle per segni interi di Valente (Anthologiae IV.11,
                        coi mesi e i giorni di IV.28-29 e di V.4), in due
                        sezioni. Vogliono i dati di nascita; l'istante
                        con --on e --at nel fuso di nascita, se omessi adesso
  --dirette             Con --profezioni: le profezioni dirette di Lilly (pp.
                        718-725), i cinque luoghi ilegiaci diretti ai
                        promittori dell'anno, coi giorni dal ritorno del Sole

Sinastria
  --sinastria           Due temi a confronto, in due scuole: Tolomeo
                        (Tetrabiblos IV.5), i luminari per segno, e IV.7,
                        Sole, Luna, Ascendente e Fortuna per l'amicizia; Davison
                        (Synastry, 1983), gli aspetti fra i due temi e i corpi
                        di ciascuno nelle case dell'altro. Vuole la seconda
                        nascita (--partner-*), come --composito
  --orbita-maggiori <gradi>, --orbita-luminari <gradi>, --orbita-minori <gradi>
                        Le orbite di Davison: 3, +2 coi luminari, 1,5 i minori
                        (con --minor). Si cambiano, e la risposta lo dice
  --dentro <primo|secondo>
                        Con --svg o --png, la bi-ruota: il tema scelto al
                        centro con le sue case (default primo), l'altro
                        nell'anello esterno, e gli aspetti di Davison fra i
                        due. Il disegno è nostro: Davison consiglia l'anello
                        esterno (p. 159), ma disegna due ruote separate
  --lettura             Con --sinastria, --composito o --davison, lo stesso
                        testo: i due temi, la sinastria, il composito e il
                        tema di Davison, preceduti dalle istruzioni per
                        leggerli tenendo separate le tre scuole, senza un
                        punteggio di compatibilità. Legge le opzioni di tutti
                        e tre. Con --origine, una rotta dei dati per tavola
                        e i tre disegni (la bi-ruota, il composito, Davison);
                        la pagina no

Composito
  --composito           Il composito dei punti medi di Hand (Planets in
                        Composite, 1975): il punto medio più vicino di ogni
                        coppia, il più lontano accanto oltre i 150°, le case
                        dal Medio Cielo composito. Vuole la seconda nascita
  --partner-date, --partner-time, --partner-lat, --partner-lon, --partner-tz,
  --partner-orologio    La seconda nascita, come la prima: --orologio vale solo
                        per la prima, --partner-orologio per la seconda
  --residenza-lat <gradi>
                        La latitudine di dove la coppia vive: dà le case (Koch
                        se --houses non dice altro). Senza, niente case.
                        Solo nello zodiaco tropicale
                        Con --svg o --png, la ruota del composito come la
                        disegna Hand: orientata sulla cuspide della prima,
                        l'Ascendente composito come punto, N e F i punti medi
                        vicino e lontano oltre i 150°

Tema di Davison
  --davison             Il tema di relazione di Davison (Synastry, 1983, cap.
                        9): la figura del punto medio nel tempo e nel luogo
                        delle due nascite, con l'ora corretta perché il Medio
                        Cielo cada sul punto medio dei due natali. Vuole la
                        seconda nascita (--partner-*); case di Placido se
                        --houses non dice altro. Con --svg o --png, la sua
                        ruota: Davison la disegna come una natale

Direzioni
  --direzioni           Le direzioni primarie di Lilly (Christian Astrology,
                        1647, pp. 509-515 e 708-714): l'Ascendente per
                        ascensioni oblique, il Medio Cielo per ascensioni
                        rette, ai promittori dello speculum, con gli anni
                        nelle misure di Tolomeo, Naibod e Magini e, accanto,
                        in quella di Placido. Vogliono l'ora di nascita; Sole
                        e Luna non si dirigono
  --arco <gradi>        Con --direzioni: fin dove dirigere. Default 90
                        Con --scuola morin, quelle di Morin (Astrologia Gallica,
                        1661, libro XXII) che si compiono nell'anno di --anno,
                        da un ritorno del Sole al seguente: venti significatori
                        (le cuspidi di Regiomontano, i sette, la Fortuna),
                        dirette e converse, con latitudine e senza, con la
                        misura di Naibod. Senza --anno, l'anno corrente
  --secondarie          Le direzioni secondarie di Placido (Tabulae primi
                        mobilis, 1657, canone XXXIX): la figura del giorno
                        dopo la nascita che vale per l'anno di vita, coi suoi
                        cardini, e le familiarità dei luminari e dei cardini
                        coi sette, archi e istanti senza soglia
  --progressioni        Le progressioni di Placido (canone XL): una lunazione
                        per anno e 32°30' di Luna per mese, col cielo
                        dell'istante in cui la Luna vi arriva, e le
                        familiarità dei luminari. Tutte e due con --on e --at
                        nel fuso di nascita; se omessi, adesso

${VEDICA ? USAGE_PANCHANGA : ''}Elezione
  --elezione            Ore planetarie, Ascendente e vuoti di corso della Luna
                        in un luogo. Nessuna nascita, ma --lat e --lon sono
                        obbligatorie: alba e tramonto dipendono dal luogo
  --from --to           L'arco, al massimo 31 giorni. Se omessi, oggi
  --tz <IANA>           Fuso in cui leggere le date e scrivere le ore
  --reggitori <lista>   Solo le ore rette da questi, es. giove,venere
  --senza-vuoti         Scarta le ore che un vuoto di corso attraversa

Elezione di Ramesey
  --faccenda <nome>     Per una faccenda, quali regole di Ramesey (Astrologie
                        Restored, 1653, libro III) ogni momento non osserva,
                        con la pagina. In ordine di tempo: il motore non
                        sceglie. Vuole la nascita, con l'ora. Le faccende:
${aCapo(ELECTION_MATTERS.map((m) => m.id))}
  --presenza-lat, --presenza-lon, --presenza-tz
                        Il luogo dove si comincia, obbligatorio
  --from --to           L'arco, al massimo ${MAX_ELECTION_MOMENTS_DAYS} giorni. Se omessi, oggi
  --dalle --alle        Le ore del giorno da guardare, es. 08:00 e 20:00
  --durata <minuti>     Lascia fuori i tratti più corti
  --casa <2-12>         Con riconciliazione: la casa dell'altra persona
  --pianeta <nome>      Con mestiere: il pianeta che lo significa
`.trimStart();

/** Un elenco di nomi su più righe, sotto la colonna delle spiegazioni. */
function aCapo(nomi: readonly string[]): string {
  const righe: string[] = [];
  for (const nome of nomi) {
    const ultima = righe[righe.length - 1];
    if (ultima !== undefined && ultima.length + nome.length + 2 <= 52) righe[righe.length - 1] = `${ultima}, ${nome}`;
    else righe.push(nome);
  }
  return righe.map((riga) => `${' '.repeat(24)}${riga}`).join(',\n');
}

/**
 * Lo zodiaco richiesto, o `null` se non è valido — nel qual caso il messaggio
 * è già stato scritto e a chi chiama resta solo da uscire con 2.
 *
 * Un valore non riconosciuto viene rifiutato invece che ricondotto al
 * predefinito: un refuso su `--ayanamsa` produrrebbe altrimenti un tema
 * siderale corretto ma di un'altra scuola, che non si distingue a occhio da
 * quello chiesto.
 */
function zodiacoDa(values: {
  zodiaco?: string | undefined;
  ayanamsa?: string | undefined;
}): ZodiacOptions | null {
  const options: ZodiacOptions = {};

  if (values.zodiaco !== undefined) {
    if (values.zodiaco !== 'tropicale' && values.zodiaco !== 'siderale') {
      process.stderr.write(
        'Valore di --zodiaco non riconosciuto: atteso "tropicale" oppure "siderale".\n',
      );
      return null;
    }
    options.zodiac = values.zodiaco;
  }

  if (values.ayanamsa !== undefined) {
    const definition = AYANAMSAS.find((ayanamsa) => ayanamsa.id === values.ayanamsa);
    if (!definition) {
      process.stderr.write(
        `Ayanamsa "${values.ayanamsa}" non riconosciuto. Ammessi: ` +
          `${AYANAMSAS.map((a) => a.id).join(', ')}.\n`,
      );
      return null;
    }
    if (options.zodiac !== 'siderale') {
      // Accettarlo in silenzio sullo zodiaco tropicale vuol dire consegnare un
      // tema in cui l'ayanamsa scelto non compare da nessuna parte.
      process.stderr.write('--ayanamsa richiede --zodiaco siderale.\n');
      return null;
    }
    options.ayanamsa = definition.id;
  }

  return options;
}

/**
 * La catena vimshottari con le opzioni della riga di comando, o `null` se
 * qualcosa non va — nel qual caso il messaggio è già stato scritto.
 */
function catenaDa(
  chart: NatalChart,
  values: { livelli?: string | undefined; 'anno-dasha'?: string | undefined },
): VimshottariDasha | null {
  const options: VimshottariOptions = {};

  const livelli = values.livelli;
  if (livelli !== undefined) {
    if (livelli !== '1' && livelli !== '2' && livelli !== '3') {
      process.stderr.write('--livelli vuole 1, 2 oppure 3.\n');
      return null;
    }
    options.levels = Number(livelli) as 1 | 2 | 3;
  }

  const anno = values['anno-dasha'];
  if (anno !== undefined) {
    if (anno !== 'solare' && anno !== 'savana') {
      process.stderr.write('--anno-dasha vuole "solare" oppure "savana".\n');
      return null;
    }
    options.yearLength = anno;
  }

  return computeVimshottari(chart, options);
}

/** La convenzione della hora chiesta, o `null` se non esiste. */
function horaDa(valore: string | undefined): HoraConvention | undefined | null {
  if (valore === undefined) return undefined;
  if (!HORA_CONVENTIONS.some((convenzione) => convenzione.id === valore)) {
    process.stderr.write(
      `--hora "${valore}" non riconosciuta. Disponibili: ${HORA_CONVENTIONS.map((c) => c.id).join(', ')}.\n`,
    );
    return null;
  }
  return valore as HoraConvention;
}

/** Le carte divisionali chieste, o `null` se una non esiste. */
function vargaDa(chart: NatalChart, lista: string, hora: HoraConvention | undefined): VargaChart[] | null {
  const chiesti = lista
    .split(',')
    .map((voce) => voce.trim().toLowerCase())
    .filter((voce) => voce.length > 0);

  if (chiesti.length === 0) {
    process.stderr.write(`--varga è vuoto: elenca i varga separati da virgola.\n`);
    return null;
  }

  const carte: VargaChart[] = [];
  for (const id of chiesti) {
    if (!VARGAS.some((varga) => varga.id === id)) {
      process.stderr.write(
        `Varga "${id}" non disponibile. Calcolati: ${VARGAS.map((v) => v.id).join(', ')}.\n`,
      );
      return null;
    }
    carte.push(computeVarga(chart, id as VargaId, hora ? { hora } : {}));
  }

  return carte;
}

function main(argv: string[]): number {
  const { values } = parseArgs({
    args: coordinateNegative(argv),
    options: {
      date: { type: 'string' },
      time: { type: 'string' },
      lat: { type: 'string' },
      lon: { type: 'string' },
      tz: { type: 'string' },
      orologio: { type: 'string' },
      houses: { type: 'string' },
      minor: { type: 'boolean', default: false },
      zodiaco: { type: 'string' },
      ayanamsa: { type: 'string' },
      nakshatra: { type: 'boolean', default: false },
      panchanga: { type: 'boolean', default: false },
      dasha: { type: 'boolean', default: false },
      varga: { type: 'string' },
      drishti: { type: 'boolean', default: false },
      quadro: { type: 'string' },
      'drishti-nodi': { type: 'string' },
      hora: { type: 'string' },
      livelli: { type: 'string' },
      'anno-dasha': { type: 'string' },
      fortuna: { type: 'string' },
      dignita: { type: 'string' },
      orbite: { type: 'string' },
      json: { type: 'boolean', default: false },
      lettura: { type: 'boolean', default: false },
      sistema: { type: 'string' },
      repository: { type: 'string' },
      origine: { type: 'string' },
      ephe: { type: 'string' },
      svg: { type: 'string' },
      png: { type: 'string' },
      figura: { type: 'boolean', default: false },
      antiscia: { type: 'boolean', default: false },
      linea: { type: 'boolean', default: false },
      ruota: { type: 'boolean', default: false },
      tema: { type: 'string' },
      larghezza: { type: 'string' },
      help: { type: 'boolean', default: false },
      version: { type: 'boolean', default: false },
      transits: { type: 'boolean', default: false },
      passages: { type: 'boolean', default: false },
      attivi: { type: 'boolean', default: false },
      sky: { type: 'boolean', default: false },
      events: { type: 'boolean', default: false },
      corso: { type: 'string' },
      oraria: { type: 'string' },
      derivata: { type: 'string' },
      elezione: { type: 'boolean', default: false },
      reggitori: { type: 'string' },
      'senza-vuoti': { type: 'boolean', default: false },
      faccenda: { type: 'string' },
      dalle: { type: 'string' },
      alle: { type: 'string' },
      durata: { type: 'string' },
      casa: { type: 'string' },
      pianeta: { type: 'string' },
      from: { type: 'string' },
      to: { type: 'string' },
      moon: { type: 'boolean', default: false },
      on: { type: 'string' },
      at: { type: 'string' },
      'transit-tz': { type: 'string' },
      'transit-lat': { type: 'string' },
      'transit-lon': { type: 'string' },
      rivoluzione: { type: 'string' },
      profezioni: { type: 'boolean', default: false },
      dirette: { type: 'boolean', default: false },
      direzioni: { type: 'boolean', default: false },
      secondarie: { type: 'boolean', default: false },
      composito: { type: 'boolean', default: false },
      sinastria: { type: 'boolean', default: false },
      davison: { type: 'boolean', default: false },
      'orbita-maggiori': { type: 'string' },
      'orbita-luminari': { type: 'string' },
      'orbita-minori': { type: 'string' },
      'partner-date': { type: 'string' },
      'partner-time': { type: 'string' },
      'partner-lat': { type: 'string' },
      'partner-lon': { type: 'string' },
      'partner-tz': { type: 'string' },
      'partner-orologio': { type: 'string' },
      'residenza-lat': { type: 'string' },
      dentro: { type: 'string' },
      progressioni: { type: 'boolean', default: false },
      arco: { type: 'string' },
      anno: { type: 'string' },
      'presenza-lat': { type: 'string' },
      'presenza-lon': { type: 'string' },
      'presenza-tz': { type: 'string' },
      'solare-lat': { type: 'string' },
      'solare-lon': { type: 'string' },
      'solare-tz': { type: 'string' },
      scuola: { type: 'string' },
      'direzioni-al': { type: 'string' },
    },
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(USAGE);
    return 0;
  }

  if (values.version) {
    process.stdout.write(`dodicisegni ${VERSION}\n`);
    return 0;
  }

  const vuota = opzioneVuota(values);
  if (vuota !== undefined) {
    process.stderr.write(`--${vuota} è vuota.\n`);
    return 2;
  }

  /** Dice quali opzioni il comando non legge; `true` se ce ne sono. */
  const rifiuta = (comando: Comando): boolean => {
    const estranee = opzioniEstranee(values, comando);
    if (estranee !== undefined) process.stderr.write(`${estranee}\n`);
    return estranee !== undefined;
  };

  if (!VEDICA) {
    const chieste: string[] = OPZIONI_VEDICHE.filter((nome) => values[nome] !== undefined && values[nome] !== false);
    if (values.sistema === 'jyotisha') chieste.push('sistema jyotisha');
    if (chieste.length > 0) {
      process.stderr.write(
        `${chieste.map((nome) => `--${nome}`).join(', ')}: l'astrologia vedica è congelata e non è mantenuta.\n` +
          'Il codice resta, e si accende con DODICISEGNI_VEDICA=1.\n',
      );
      return 2;
    }
  }

  // La lettura vale per il tema natale, la rivoluzione, le relazioni e i
  // transiti, che hanno un documento ciascuno. Su un elenco di transiti o su un calendario di ore
  // planetarie le istruzioni non hanno appiglio, e un modello a cui
  // arrivassero lo stesso riempirebbe il vuoto. Gli altri comandi la rifiutano
  // per la tavola di `cli-opzioni.ts`.
  if (values.lettura) {
    if (values.json) {
      process.stderr.write(
        '--lettura e --json chiedono due cose diverse: un testo da far leggere e i dati grezzi.\n',
      );
      return 2;
    }
    const altrove = (['sky', 'events', 'elezione'] as const).filter((key) => values[key]);
    if (altrove.length > 0) {
      process.stderr.write(
        `--lettura vale per una nascita, non con ${altrove
          .map((key) => `--${key}`)
          .join(', ')}.\n`,
      );
      return 2;
    }
    if (values.origine !== undefined) {
      if (values.sistema === 'jyotisha') {
        process.stderr.write(
          '--origine vale per la lettura tropicale: del tema vedico il sito non dà i disegni.\n',
        );
        return 2;
      }
      if (!origineRaggiungibile(values.origine)) {
        process.stderr.write(
          `--origine "${values.origine}": un'AI da fuori non lo aprirebbe. Serve l'indirizzo pubblico di un sito dodicisegni, senza percorso, es. https://dodicisegni.it.\n`,
        );
        return 2;
      }
    }
  } else if (values.repository || values.sistema || values.origine !== undefined) {
    const quale = values.sistema ? '--sistema' : values.repository ? '--repository' : '--origine';
    process.stderr.write(`${quale} richiede --lettura: altrove non compare da nessuna parte.\n`);
    return 2;
  }

  // Le dignità di una scuola stanno nel tema natale e nel cielo, tabella e
  // JSON: transiti, calendari e ore non le portano, e accettarle lì vorrebbe
  // dire ignorarle in silenzio.
  let scuolaDignita: DignitySchool | undefined;
  if (values.dignita !== undefined) {
    const scuole = Object.keys(DIGNITY_SCHOOL_NAMES);
    if (!scuole.includes(values.dignita)) {
      process.stderr.write(
        `Valore di --dignita non riconosciuto: ammessi ${scuole.map((scuola) => `"${scuola}"`).join(', ')}.\n`,
      );
      return 2;
    }
    if (values.zodiaco === 'siderale' || values.sistema === 'jyotisha') {
      process.stderr.write(
        `--dignita ${values.dignita} vale per lo zodiaco tropicale, su cui le sue tavole sono costruite.\n`,
      );
      return 2;
    }
    const altrove = (['transits', 'passages', 'attivi', 'events', 'elezione', 'panchanga'] as const).filter(
      (key) => values[key],
    );
    if (altrove.length > 0) {
      process.stderr.write(
        `--dignita vale per il tema natale e per --sky, non con ${altrove
          .map((key) => `--${key}`)
          .join(', ')}.\n`,
      );
      return 2;
    }
    scuolaDignita = values.dignita as DignitySchool;
  }

  // Il quadro vedico disegna posizioni siderali: su un tema tropicale sarebbe
  // una forma indiana riempita coi gradi di un altro sistema.
  if (values.quadro !== undefined) {
    if (values.quadro !== 'nord' && values.quadro !== 'sud') {
      process.stderr.write('--quadro vuole "nord" oppure "sud".\n');
      return 2;
    }
    if (values.zodiaco !== 'siderale') {
      process.stderr.write('--quadro richiede --zodiaco siderale.\n');
      return 2;
    }
    if (!values.svg && !values.png) {
      process.stderr.write('--quadro dice come disegnare, non dove: aggiungi --svg o --png.\n');
      return 2;
    }
    const altrove = (['transits', 'passages', 'attivi', 'sky', 'events', 'elezione'] as const).filter(
      (key) => values[key],
    );
    if (altrove.length > 0) {
      process.stderr.write(
        `--quadro vale solo per il tema natale, non con ${altrove
          .map((key) => `--${key}`)
          .join(', ')}.\n`,
      );
      return 2;
    }
  }

  // La figura di Lilly è tropicale e di una scuola sola, e ha dodici case.
  if (values.figura) {
    const altrove = (['transits', 'passages', 'attivi', 'sky', 'events', 'elezione'] as const).filter(
      (key) => values[key],
    );
    if (altrove.length > 0) {
      process.stderr.write(
        `--figura vale solo per il tema natale, non con ${altrove.map((key) => `--${key}`).join(', ')}.\n`,
      );
      return 2;
    }
    if (values.zodiaco === 'siderale') {
      process.stderr.write('--figura vale nello zodiaco tropicale: la scuola di Lilly non ne ha un altro.\n');
      return 2;
    }
    if (scuolaDignita !== undefined && scuolaDignita !== 'lilly') {
      process.stderr.write('--figura è di Lilly: non si disegna con --dignita di un\'altra scuola.\n');
      return 2;
    }
    if (!values.svg && !values.png) {
      process.stderr.write('--figura dice come disegnare, non dove: aggiungi --svg o --png.\n');
      return 2;
    }
    if (values.oraria === undefined && !values.time) {
      process.stderr.write("--figura vuole l'ora: senza non ci sono case, e la figura è fatta di case.\n");
      return 2;
    }
    scuolaDignita = 'lilly';
  }

  // Gli antiscia stanno nelle condizioni di Lilly, e si segnano sulla ruota sola.
  if (values.antiscia) {
    if (values.figura) {
      process.stderr.write('--antiscia si disegna sulla ruota, non con --figura.\n');
      return 2;
    }
    if (values.zodiaco === 'siderale') {
      process.stderr.write('--antiscia vale nello zodiaco tropicale: la scuola di Lilly non ne ha un altro.\n');
      return 2;
    }
    if (scuolaDignita !== undefined && scuolaDignita !== 'lilly') {
      process.stderr.write('--antiscia è di Lilly: non si disegna con --dignita di un\'altra scuola.\n');
      return 2;
    }
    if (!values.svg && !values.png) {
      process.stderr.write('--antiscia dice che cosa disegnare, non dove: aggiungi --svg o --png.\n');
      return 2;
    }
    scuolaDignita = 'lilly';
  }

  // Il documento delle rivoluzioni giudica con Lilly, e la forza dei pianeti
  // la prende da CONDIZIONI (LILLY): senza, la chiederebbe a memoria.
  if (values.scuola !== undefined && values.scuola !== 'lilly' && values.scuola !== 'morin') {
    process.stderr.write(`--scuola vuole "lilly" oppure "morin", non "${values.scuola}".\n`);
    return 2;
  }
  if (values.lettura && values.rivoluzione !== undefined && values.zodiaco === 'siderale') {
    process.stderr.write(
      '--lettura con --rivoluzione porta le istruzioni di Lilly o di Morin, che sono tropicali: la rivoluzione ' +
        'siderale di Bradley si calcola, non ha un documento di lettura.\n',
    );
    return 2;
  }
  if (values.lettura && values.rivoluzione !== undefined && values.scuola === 'morin') {
    // Morin pesa con domicilio, esaltazione, esilio e caduta, le dignità
    // comuni; le tavole di una scuola porterebbero termini e facce, che lui
    // non usa (XXIII.17-18, pp. 664-669).
    if (scuolaDignita !== undefined) {
      process.stderr.write(
        '--lettura con --scuola morin porta le sole dignità comuni, quelle che Morin usa: non si combina con --dignita.\n',
      );
      return 2;
    }
  } else if (values.lettura && values.rivoluzione !== undefined) {
    if (scuolaDignita !== undefined && scuolaDignita !== 'lilly') {
      process.stderr.write(
        "--lettura con --rivoluzione giudica con Lilly, e ne porta le dignità: non si combina con --dignita di un'altra scuola.\n",
      );
      return 2;
    }
    scuolaDignita = 'lilly';
  }

  if (values.ruota) {
    if (values.oraria === undefined) {
      process.stderr.write('--ruota vale solo con --oraria: la ruota del tema natale è il disegno predefinito.\n');
      return 2;
    }
    if (values.linea || values.figura) {
      process.stderr.write(`--ruota e ${values.linea ? '--linea' : '--figura'} sono due disegni, e --svg scrive un file solo: chiedine uno.\n`);
      return 2;
    }
    if (!values.svg && !values.png) {
      process.stderr.write('--ruota dice come disegnare, non dove: aggiungi --svg o --png.\n');
      return 2;
    }
  }

  if (values.linea) {
    if (values.oraria === undefined) {
      process.stderr.write('--linea vale solo con --oraria: è il corso dei significatori di una domanda.\n');
      return 2;
    }
    if (values.figura) {
      process.stderr.write('--linea e --figura sono due disegni, e --svg scrive un file solo: chiedine uno.\n');
      return 2;
    }
    if (!values.svg && !values.png) {
      process.stderr.write('--linea dice come disegnare, non dove: aggiungi --svg o --png.\n');
      return 2;
    }
  }

  // Un tema vedico letto con le istruzioni tropicali, o viceversa, non dà un
  // errore: dà un ibrido plausibile, che è peggio. Le due cose vanno insieme.
  if (values.lettura) {
    const sistema = values.sistema ?? 'tropicale';
    if (!SISTEMI.includes(sistema as Sistema)) {
      const ammessi = SISTEMI.filter((s) => VEDICA || s !== 'jyotisha');
      process.stderr.write(`Sistema "${sistema}" non riconosciuto. Ammessi: ${ammessi.join(', ')}.\n`);
      return 2;
    }
    if (sistema === 'jyotisha' && values.zodiaco !== 'siderale') {
      process.stderr.write(
        '--sistema jyotisha richiede --zodiaco siderale: i nakshatra e le dasha sono\n' +
          'tratti di cielo fra stelle fisse, e nel tropicale non esistono.\n',
      );
      return 2;
    }
    if (sistema === 'tropicale' && values.zodiaco === 'siderale') {
      process.stderr.write(
        'Le istruzioni tropicali su un tema siderale darebbero una lettura sbagliata di\n' +
          (VEDICA
            ? 'quasi un segno. Aggiungi --sistema jyotisha, oppure togli --zodiaco siderale.\n'
            : 'quasi un segno. Togli --zodiaco siderale.\n'),
      );
      return 2;
    }
  }

  if (values.tema !== undefined && !values.svg && !values.png) {
    process.stderr.write('--tema dice i colori di un disegno: aggiungi --svg o --png.\n');
    return 2;
  }
  if (values.larghezza !== undefined && !values.png) {
    process.stderr.write("--larghezza è quella dell'immagine: aggiungi --png.\n");
    return 2;
  }

  // Anche l'oraria: è la figura di una domanda, non di una nascita.
  if (values.oraria !== undefined) return rifiuta('--oraria') ? 2 : printHorary(values);
  if (values.derivata !== undefined) {
    process.stderr.write('--derivata vale solo con --oraria.\n');
    return 2;
  }

  // L'elezione, come il cielo, non riguarda nessuna nascita: si risponde prima
  // di chiedere una data di nascita che non servirebbe.
  if (values.elezione) return rifiuta('--elezione') ? 2 : printElection(values);

  if (values.faccenda !== undefined) return rifiuta('--faccenda') ? 2 : printElectionMoments(values);
  const senzaFaccenda = (['dalle', 'alle', 'durata', 'casa', 'pianeta'] as const).filter((key) => values[key]);
  if (senzaFaccenda.length > 0) {
    process.stderr.write(`${senzaFaccenda.map((o) => `--${o}`).join(', ')} richiede --faccenda.\n`);
    return 2;
  }

  // Il panchanga nemmeno: è la qualità di un istante in un luogo.
  if (values.panchanga) return printPanchanga(values);

  // Il cielo si calcola prima di controllare i dati di nascita: è la sola
  // domanda del programma che non ne ha bisogno.
  if (values.sky) {
    if (values.attivi) {
      process.stderr.write('--attivi vuole un tema: senza una nascita non ci sono transiti.\n');
      return 2;
    }
    if (values.transits) {
      process.stderr.write('--sky non si combina con --transits: un transito vuole un tema.\n');
      return 2;
    }
    if (values.passages && values.events) {
      process.stderr.write('--passages e --events sono due elenchi diversi: chiedine uno.\n');
      return 2;
    }
    if (values.corso !== undefined) {
      if (values.passages || values.events) {
        process.stderr.write('--corso è un elenco a sé: non si combina con --passages o --events.\n');
        return 2;
      }
      return rifiuta('--sky --corso') ? 2 : printCourse(values);
    }
    if (values.passages) return rifiuta('--sky --passages') ? 2 : printSkyPassages(values);
    if (values.events) return rifiuta('--sky --events') ? 2 : printSkyEvents(values);
    if (values['transit-tz']) {
      process.stderr.write('Con --sky il fuso si indica con --tz.\n');
      return 2;
    }
    return rifiuta('--sky') ? 2 : printSky(values, scuolaDignita);
  }

  if (values.events) {
    process.stderr.write('--events richiede --sky: ingressi e stazioni non hanno un tema.\n');
    return 2;
  }
  if (values.corso !== undefined) {
    process.stderr.write('--corso richiede --sky: il corso è di un corpo in cielo, non di un tema.\n');
    return 2;
  }

  if (values.passages && values.attivi) {
    process.stderr.write(
      '--passages e --attivi sono due elenchi diversi, quando e che cosa: chiedine uno.\n',
    );
    return 2;
  }

  // Le opzioni del transito hanno un messaggio loro: senza `--transits` chi le
  // ha scritte aspetterebbe un risultato che non arriva.
  const relazioni = (['composito', 'sinastria', 'davison'] as const).filter((key) => values[key]);
  if (relazioni.length > 1) {
    process.stderr.write(`${relazioni.map((r) => `--${r}`).join(' e ')} sono due quadri: chiedine uno.\n`);
    return 2;
  }
  const relazione = relazioni[0];
  if (relazione) {
    const altri = values.transits || values.passages || values.attivi || values.rivoluzione !== undefined ||
      values.profezioni || values.direzioni || values.secondarie || values.progressioni;
    if (altri) {
      process.stderr.write(`--${relazione} è un quadro a sé: non si combina con altri.\n`);
      return 2;
    }
  } else {
    const orfane = ([
      'partner-date',
      'partner-time',
      'partner-lat',
      'partner-lon',
      'partner-tz',
      'partner-orologio',
      'residenza-lat',
      'orbita-maggiori',
      'orbita-luminari',
      'orbita-minori',
    ] as const).filter(
      (key) => values[key],
    );
    if (orfane.length > 0) {
      process.stderr.write(`${orfane.map((o) => `--${o}`).join(', ')} richiede --composito, --sinastria o --davison.\n`);
      return 2;
    }
  }
  const quadriPlacido = (['secondarie', 'progressioni'] as const).filter((key) => values[key]);
  if (quadriPlacido.length > 0) {
    const altri = values.transits || values.passages || values.attivi || values.rivoluzione !== undefined ||
      values.profezioni || values.direzioni || quadriPlacido.length > 1;
    if (altri) {
      process.stderr.write(`--${quadriPlacido[0]} è un quadro a sé: chiedine uno.\n`);
      return 2;
    }
  }
  if (values.direzioni) {
    if (values.transits || values.passages || values.attivi || values.rivoluzione !== undefined || values.profezioni) {
      process.stderr.write('--direzioni è un elenco a sé: non si combina con altri quadri.\n');
      return 2;
    }
    if (values.scuola === 'morin' && values.arco !== undefined) {
      process.stderr.write('--direzioni --scuola morin si chiedono per anno, con --anno: --arco vale con Lilly.\n');
      return 2;
    }
    if (values.scuola !== 'morin' && values.anno !== undefined) {
      process.stderr.write('--anno con --direzioni vuole --scuola morin: quelle di Lilly si chiedono per arco, con --arco.\n');
      return 2;
    }
  } else if (values.arco !== undefined) {
    process.stderr.write('--arco vale con --direzioni.\n');
    return 2;
  }
  if (values.profezioni) {
    if (values.transits || values.passages || values.attivi || values.rivoluzione !== undefined) {
      process.stderr.write(
        '--profezioni è un quadro a sé: non si combina con --transits, --passages, --attivi o --rivoluzione.\n',
      );
      return 2;
    }
  }
  if (values.rivoluzione !== undefined) {
    if (values.transits || values.passages || values.attivi) {
      process.stderr.write('--rivoluzione è una figura a sé: non si combina con --transits, --passages o --attivi.\n');
      return 2;
    }
  } else {
    const orfane = (['anno', 'presenza-lat', 'presenza-lon', 'presenza-tz', 'solare-lat', 'solare-lon', 'solare-tz', 'scuola', 'direzioni-al'] as const).filter(
      (key) => values[key] && !(values.direzioni && (key === 'anno' || key === 'scuola')),
    );
    if (orfane.length > 0) {
      process.stderr.write(`${orfane.map((o) => `--${o}`).join(', ')} richiede --rivoluzione.\n`);
      return 2;
    }
  }
  if (
    !values.transits &&
    !values.passages &&
    !values.attivi &&
    values.rivoluzione === undefined &&
    !values.profezioni &&
    !values.secondarie &&
    !values.progressioni
  ) {
    const orphans = (['on', 'at', 'transit-tz', 'transit-lat', 'transit-lon'] as const).filter(
      (key) => values[key],
    );
    if (orphans.length > 0) {
      for (const orfana of orphans) {
        process.stderr.write(`--${orfana} vale con ${comandiCheLeggono(orfana).join(', ')}.\n`);
      }
      return 2;
    }
  }
  if (
    rifiuta(
      relazione && values.lettura
        ? '--lettura di una relazione'
        : values.sinastria
        ? '--sinastria'
        : values.composito
        ? '--composito'
        : values.davison
        ? '--davison'
        : values.secondarie
        ? '--secondarie'
        : values.progressioni
        ? '--progressioni'
        : values.direzioni
        ? '--direzioni'
        : values.profezioni
        ? '--profezioni'
        : values.rivoluzione !== undefined
          ? '--rivoluzione'
          : values.attivi
          ? '--attivi'
          : values.passages
            ? '--passages'
            : values.transits
              ? '--transits'
              : '',
    )
  ) {
    return 2;
  }

  const missing = (['date', 'lat', 'lon', 'tz'] as const).filter((key) => !values[key]);
  if (missing.length > 0) {
    process.stderr.write(`Parametri mancanti: ${missing.map((m) => `--${m}`).join(', ')}\n\n${USAGE}`);
    return 2;
  }

  const birth: BirthData = {
    date: values.date as string,
    latitude: Number(values.lat),
    longitude: Number(values.lon),
    timezone: values.tz as string,
  };
  if (values.time) birth.time = values.time;
  // Un nome sconosciuto lo rifiuta il motore, dicendo quali esistono.
  if (values.orologio) birth.clock = values.orologio as LocalClock;

  const zodiaco = zodiacoDa(values);
  if (zodiaco === null) return 2;

  const orbite = orbiteDa(values.orbite);
  if (orbite === null) return 2;
  const options: ChartOptions = { minorAspects: values.minor, ...zodiaco };
  // La rivoluzione siderale è di Bradley, che conta solo da Fagan/Bradley.
  if (values.rivoluzione !== undefined && options.zodiac === 'siderale') options.ayanamsa ??= 'fagan-bradley';
  if (orbite) options.orbConvention = orbite;
  if (scuolaDignita) options.dignitySchool = scuolaDignita;
  if (values.houses) options.houseSystem = values.houses as HouseSystem;
  // La siderale di Bradley in Campano (p. 21); la figura di Lilly e le
  // rivoluzioni di Lilly e di Morin in Regiomontano.
  else if (values.rivoluzione !== undefined && options.zodiac === 'siderale') options.houseSystem = 'campano';
  else if (values.figura || values.rivoluzione !== undefined) options.houseSystem = 'regiomontano';
  if (values.ephe) options.ephemerisPath = values.ephe;
  if (values.fortuna) {
    // Un valore non riconosciuto agirebbe come `diurna` in silenzio:
    // meglio rifiutarlo subito.
    if (values.fortuna !== 'settore' && values.fortuna !== 'diurna') {
      process.stderr.write(
        `Valore di --fortuna non riconosciuto: atteso "settore" oppure "diurna".\n`,
      );
      return 2;
    }
    options.partOfFortuneFormula = values.fortuna;
  }

  const chart = computeNatalChart(birth, options);

  if (values.rivoluzione !== undefined) return printReturn(chart, options, values);

  if (relazione) {
    const mancanti = (['partner-date', 'partner-lat', 'partner-lon', 'partner-tz'] as const).filter((key) => !values[key]);
    if (mancanti.length > 0) {
      process.stderr.write(`--${relazione} vuole la seconda nascita: mancano ${mancanti.map((m) => `--${m}`).join(', ')}.\n`);
      return 2;
    }
    const partner: BirthData = {
      date: values['partner-date'] as string,
      latitude: Number(values['partner-lat']),
      longitude: Number(values['partner-lon']),
      timezone: values['partner-tz'] as string,
    };
    if (values['partner-time']) partner.time = values['partner-time'];
    if (values['partner-orologio']) partner.clock = values['partner-orologio'] as LocalClock;
    const secondo = computeNatalChart(partner, options);
    const orbiteDavison = orbiteDiDavison(values);
    if (orbiteDavison === null) return 2;
    const residenza = values['residenza-lat'] === undefined ? undefined : Number(values['residenza-lat']);
    const composito = (): ReturnType<typeof computeComposite> =>
      computeComposite(chart, secondo, {
        ...(residenza !== undefined ? { residence: { latitude: residenza } } : {}),
        ...(values.houses ? { houseSystem: values.houses as HouseSystem } : {}),
        ...(options.orbConvention ? { orbConvention: options.orbConvention } : {}),
        minorAspects: values.minor,
      });
    if (values.lettura) {
      // Le tre scuole insieme, come sulla pagina, da qualunque delle tre si
      // chieda: il documento le legge una accanto all'altra.
      const tavole: TavoleRelazione = {
        primo: formatChartCompact(chart),
        secondo: formatChartCompact(secondo),
        sinastria: formatSynastryCompact(
          chart,
          secondo,
          computeSynastry(chart, secondo, { orbs: orbiteDavison, minorAspects: values.minor }),
        ),
        composito: formatCompositeCompact(chart, secondo, composito()),
        davison: formatDavisonCompact(chart, secondo, computeDavison(chart, secondo, options)),
      };
      const opzioni: Pick<OpzioniLettura, 'repository' | 'collegamenti'> = {};
      if (values.repository) opzioni.repository = values.repository;
      // Una rotta per tavola e i tre disegni, con le stesse opzioni: la pagina
      // non rilegge un indirizzo.
      if (values.origine !== undefined) {
        const coppia = parametriDellaCoppia(birth, partner, options);
        const sinastria = new URLSearchParams(coppia);
        for (const [chiave, nome] of [
          ['major', 'orbMajor'],
          ['luminaryBonus', 'orbLuminaryBonus'],
          ['minor', 'orbMinor'],
        ] as const) {
          const orbita = orbiteDavison[chiave];
          if (orbita !== undefined) sinastria.set(nome, String(orbita));
        }
        const composito = new URLSearchParams(coppia);
        if (residenza !== undefined) composito.set('residenceLatitude', String(residenza));
        const collegamenti = collegamentiRelazione(
          values.origine,
          {
            primo: parametriDelTema(birth, options),
            secondo: parametriDelTema(partner, options),
            sinastria,
            composito,
            davison: coppia,
          },
          VERSION,
        );
        if (collegamenti) opzioni.collegamenti = collegamenti;
      }
      process.stdout.write(letturaRelazioneDaIncollare(tavole, opzioni));
      return 0;
    }
    if (values.davison) {
      const davison = computeDavison(chart, secondo, options);
      const figura = ruotaDavison(davison);
      const scritto = scriviDisegno(figura.chart, values, { label: figura.label });
      if (scritto !== null) return scritto;
      process.stdout.write(
        values.json
          ? `${JSON.stringify({ charts: [chart, secondo], davison }, null, 2)}\n`
          : `${formatDavisonCompact(chart, secondo, davison)}\n`,
      );
      return 0;
    }
    if (values.sinastria) {
      const synastry = computeSynastry(chart, secondo, { orbs: orbiteDavison, minorAspects: values.minor });
      const dentro = values.dentro ?? 'primo';
      if (values.dentro !== undefined && !values.svg && !values.png) {
        process.stderr.write('--dentro sceglie il centro della bi-ruota: aggiungi --svg o --png.\n');
        return 2;
      }
      if (dentro !== 'primo' && dentro !== 'secondo') {
        process.stderr.write(`--dentro vuole primo o secondo, non "${dentro}".\n`);
        return 2;
      }
      const bi = biRuotaSinastria(chart, secondo, synastry, dentro);
      const scritto = scriviDisegno(bi.chart, values, { anello: bi.anello, label: bi.label });
      if (scritto !== null) return scritto;
      process.stdout.write(
        values.json
          ? `${JSON.stringify({ charts: [chart, secondo], synastry }, null, 2)}\n`
          : `${formatSynastryCompact(chart, secondo, synastry)}\n`,
      );
      return 0;
    }
    const composite = composito();
    const figura = ruotaComposito(composite);
    const scritto = scriviDisegno(figura.chart, values, {
      punti: figura.punti,
      orientamento: 'cuspide',
      label: figura.label,
    });
    if (scritto !== null) return scritto;
    process.stdout.write(
      values.json
        ? `${JSON.stringify({ charts: [chart, secondo], composite }, null, 2)}\n`
        : `${formatCompositeCompact(chart, secondo, composite)}\n`,
    );
    return 0;
  }

  if (values.secondarie || values.progressioni) {
    const moment: TransitMoment = momentFrom(values, birth.timezone);
    if (values.secondarie) {
      const sec = computePlacidusSecondary(chart, moment, options);
      process.stdout.write(
        values.json ? `${JSON.stringify({ chart, secondary: sec }, null, 2)}\n` : `${formatPlacidusSecondaryCompact(chart, sec)}\n`,
      );
    } else {
      const prog = computePlacidusProgression(chart, moment, values.ephe ? { ephemerisPath: values.ephe } : {});
      process.stdout.write(
        values.json
          ? `${JSON.stringify({ chart, progression: prog }, null, 2)}\n`
          : `${formatPlacidusProgressionCompact(chart, prog)}\n`,
      );
    }
    return 0;
  }

  if (values.direzioni && values.scuola === 'morin') {
    const anno = values.anno ?? currentMoment(birth.timezone).date.slice(0, 4);
    if (!/^\d{1,4}$/.test(anno)) {
      process.stderr.write(`--anno "${anno}" non è un anno: atteso un numero, es. 2027.\n`);
      return 2;
    }
    const direzioni = computeMorinDirections(chart, Number(anno), values.ephe ? { ephemerisPath: values.ephe } : {});
    process.stdout.write(
      values.json
        ? `${JSON.stringify({ chart, morinDirections: direzioni }, null, 2)}\n`
        : `${formatMorinDirectionsCompact(chart, direzioni)}\n`,
    );
    return 0;
  }

  if (values.direzioni) {
    const arco = values.arco === undefined ? undefined : Number(values.arco);
    if (arco !== undefined && !Number.isFinite(arco)) {
      process.stderr.write(`--arco "${values.arco}" non è un numero di gradi.\n`);
      return 2;
    }
    const direzioni = computePrimaryDirections(chart, {
      ...(arco !== undefined ? { maxArc: arco } : {}),
      ...(values.ephe ? { ephemerisPath: values.ephe } : {}),
    });
    process.stdout.write(
      values.json
        ? `${JSON.stringify({ chart, directions: direzioni }, null, 2)}\n`
        : `${formatPrimaryDirectionsCompact(chart, direzioni)}\n`,
    );
    return 0;
  }

  if (values.profezioni) {
    // L'istante si legge nel fuso di nascita; senza --on, adesso.
    const moment: TransitMoment = momentFrom(values, birth.timezone);
    const profezioni = computeProfections(chart, moment, {
      ...(values.ephe ? { ephemerisPath: values.ephe } : {}),
      directions: values.dirette,
    });
    process.stdout.write(
      values.json
        ? `${JSON.stringify({ chart, profections: profezioni }, null, 2)}\n`
        : `${formatProfectionsCompact(chart, profezioni)}\n`,
    );
    return 0;
  }

  if (values.attivi) {
    const range = passageRange(values, birth.timezone);
    const passageOptions: PassageOptions = { minorAspects: values.minor };
    if (values.ephe) passageOptions.ephemerisPath = values.ephe;
    if (values.moon) passageOptions.bodies = [...DEFAULT_PASSAGE_BODIES, 'luna'];

    const { transits, warnings, orbConvention } = findActiveTransits(chart, range, passageOptions);
    if (values.lettura) {
      const attivi = formatActiveTransitsCompact(chart, transits, range, orbConvention, warnings);
      process.stdout.write(
        letturaTransitiDaIncollare(
          { natale: formatChartCompact(chart), attivi },
          opzioniDeiTransiti(values, { natale: parametriDelTema(birth, options), attivi: parametriDellArco(birth, options, range, values.moon) }),
        ),
      );
      return 0;
    }
    process.stdout.write(
      values.json
        ? `${JSON.stringify({ chart, range, orbConvention, transits, warnings }, null, 2)}\n`
        : `${formatActiveTransitsCompact(chart, transits, range, orbConvention, warnings)}\n`,
    );
    return 0;
  }

  if (values.passages) {
    const range = passageRange(values, birth.timezone);
    const passageOptions: PassageOptions = { minorAspects: values.minor };
    if (values.ephe) passageOptions.ephemerisPath = values.ephe;
    if (values.moon) passageOptions.bodies = [...DEFAULT_PASSAGE_BODIES, 'luna'];

    const { passages, warnings, orbConvention } = findTransitPassages(chart, range, passageOptions);
    if (values.lettura) {
      const passaggi = formatPassagesCompact(chart, passages, range, orbConvention, warnings);
      process.stdout.write(
        letturaTransitiDaIncollare(
          { natale: formatChartCompact(chart), passaggi },
          opzioniDeiTransiti(values, { natale: parametriDelTema(birth, options), passaggi: parametriDellArco(birth, options, range, values.moon) }),
        ),
      );
      return 0;
    }
    process.stdout.write(
      values.json
        ? `${JSON.stringify({ chart, range, orbConvention, passages, warnings }, null, 2)}\n`
        : `${formatPassagesCompact(chart, passages, range, orbConvention, warnings)}\n`,
    );
    return 0;
  }

  if (!values.transits) {
    // Il quadro prende il posto della ruota, non le si aggiunge: `--svg` è un
    // nome di file solo.
    if (values.quadro !== undefined) {
      return scriviQuadro(chart, values.quadro, values);
    }

    const disegno = values.figura ? scriviResa(resaFigura(figuraNatale(chart)), values) : scriviDisegno(chart, values);
    if (disegno !== null) return disegno;

    if (values.lettura) {
      const sistema = (values.sistema ?? 'tropicale') as Sistema;
      const opzioni: OpzioniLettura = { sistema };
      if (values.repository) opzioni.repository = values.repository;
      // Gli indirizzi rifanno sul sito lo stesso tema della tabella: gli
      // stessi parametri, scritti coi nomi che il server legge.
      if (values.origine !== undefined) {
        const collegamenti = collegamentiNatale(values.origine, parametriDelTema(birth, options), VERSION);
        if (collegamenti) opzioni.collegamenti = collegamenti;
      }

      // Il tema che accompagna le istruzioni è quello che le istruzioni
      // descrivono: il vedico porta nakshatra, dasha, navamsa e drishti,
      // perché senza quelli metà del documento parlerebbe di dati assenti.
      const tavola =
        sistema === 'jyotisha'
          ? formatJyotishaCompact(computeJyotisha(chart))
          : formatChartCompact(chart);

      process.stdout.write(`${letturaDaIncollare(tavola, opzioni)}`);
      return 0;
    }

    if (values.json) {
      process.stdout.write(`${JSON.stringify(chart, null, 2)}\n`);
      return 0;
    }

    // I nakshatra dopo il tema e non al posto suo: sono un'altra lettura dello
    // stesso cielo, non un cielo diverso.
    const nakshatra = values.nakshatra ? `\n${formatNakshatraCompact(chart)}\n` : '';

    let dasha = '';
    if (values.dasha) {
      const catena = catenaDa(chart, values);
      if (catena === null) return 2;
      dasha = `\n${formatDashaCompact(catena)}\n`;
    }

    let varga = '';
    const hora = horaDa(values.hora);
    if (hora === null) return 2;
    if (hora && !values.varga?.split(',').some((voce) => voce.trim().toLowerCase() === 'd2')) {
      process.stderr.write('--hora conta solo nel D-2: aggiungi d2 a --varga.\n');
      return 2;
    }
    if (values.varga !== undefined) {
      const carte = vargaDa(chart, values.varga, hora);
      if (carte === null) return 2;
      varga = carte.map((carta) => `\n${formatVargaCompact(carta)}\n`).join('');
    }

    let drishti = '';
    if (values.drishti) {
      const nodi = values['drishti-nodi'] ?? 'nessuna';
      if (nodi !== 'nessuna' && nodi !== 'gioviana') {
        process.stderr.write('--drishti-nodi vuole "nessuna" oppure "gioviana".\n');
        return 2;
      }
      drishti = `\n${formatDrishtiCompact(computeDrishti(chart, { nodes: nodi }))}\n`;
    } else if (values['drishti-nodi']) {
      process.stderr.write('--drishti-nodi richiede --drishti.\n');
      return 2;
    }

    process.stdout.write(
      `${formatChartCompact(chart)}\n${nakshatra}${dasha}${varga}${drishti}`,
    );
    return 0;
  }

  // Mezzo luogo è un errore: una coordinata sola metterebbe chi guarda su un
  // meridiano arbitrario, e le cuspidi che ne uscirebbero sarebbero di nessuno.
  if (Boolean(values['transit-lat']) !== Boolean(values['transit-lon'])) {
    process.stderr.write('--transit-lat e --transit-lon vanno indicate insieme.\n');
    return 2;
  }

  const moment = momentFrom(values, birth.timezone);
  const transitOptions: TransitOptions = { minorAspects: values.minor };
  if (values.ephe) transitOptions.ephemerisPath = values.ephe;
  // Lo stesso sistema delle case natali: chiederne due sarebbe un'opzione in
  // più per un confronto che nessuno fa.
  if (values.houses) transitOptions.houseSystem = values.houses as HouseSystem;
  if (values['transit-lat'] && values['transit-lon']) {
    transitOptions.place = {
      latitude: Number(values['transit-lat']),
      longitude: Number(values['transit-lon']),
    };
  }

  const transits = computeTransits(chart, moment, transitOptions);

  // Con i transiti la ruota diventa una bi-ruota: i transitanti fuori, e al
  // centro i loro aspetti al tema invece di quelli interni al tema.
  const disegno = scriviDisegno(chart, values, {
    transits,
    label: 'Ruota con il tema natale, i corpi in transito e i loro aspetti',
  });
  if (disegno !== null) return disegno;

  if (values.lettura) {
    // Come sulla pagina: il quadro dell'istante e il calendario dei dodici
    // mesi che ne partono, perché il documento cita solo date della tavola.
    const range = passageRange({ from: transits.input.date, 'transit-tz': transits.input.timezone }, birth.timezone);
    const passageOptions: PassageOptions = { minorAspects: values.minor };
    if (values.ephe) passageOptions.ephemerisPath = values.ephe;
    const { passages, warnings, orbConvention } = findTransitPassages(chart, range, passageOptions);
    process.stdout.write(
      letturaTransitiDaIncollare(
        {
          natale: formatChartCompact(chart),
          transiti: formatTransitsCompact(chart, transits),
          passaggi: formatPassagesCompact(chart, passages, range, orbConvention, warnings),
        },
        opzioniDeiTransiti(values, {
          natale: parametriDelTema(birth, options),
          quadro: parametriDelQuadro(birth, options, transits.input, transitOptions.place),
          passaggi: parametriDellArco(birth, options, range, false),
        }),
      ),
    );
    return 0;
  }

  process.stdout.write(
    values.json
      ? `${JSON.stringify({ chart, transits }, null, 2)}\n`
      : `${formatTransitsCompact(chart, transits)}\n`,
  );
  return 0;
}

interface OpzioniDisegnoCli {
  svg?: string | undefined;
  png?: string | undefined;
  tema?: string | undefined;
  larghezza?: string | undefined;
  minor: boolean;
  antiscia?: boolean;
}

/**
 * I colori e la larghezza di un disegno, o `null` dopo aver detto quale valore
 * non va.
 */
function resaDa(values: {
  tema?: string | undefined;
  larghezza?: string | undefined;
}): { palette: Palette; larghezza: number | undefined } | null {
  // Un valore non riconosciuto agirebbe come `chiaro` in silenzio, e chi ha
  // scritto `--tema scura` si ritroverebbe il disegno sbagliato senza saperlo.
  if (values.tema && values.tema !== 'chiaro' && values.tema !== 'scuro') {
    process.stderr.write('Valore di --tema non riconosciuto: atteso "chiaro" oppure "scuro".\n');
    return null;
  }

  let larghezza: number | undefined;
  if (values.larghezza) {
    larghezza = Number(values.larghezza);
    if (!Number.isFinite(larghezza) || larghezza < 100) {
      process.stderr.write('--larghezza vuole un numero di punti, almeno 100.\n');
      return null;
    }
  }

  return { palette: paletteDi(values.tema as NomeTema | undefined), larghezza };
}

/**
 * Salva un disegno dell'oraria o la figura natale, se è stato chiesto. Come
 * `scriviDisegno`.
 */
function scriviResa(
  disegna: {
    svg: (opzioni: { palette: Palette }) => string;
    png: (opzioni: { palette: Palette; larghezza?: number }) => Buffer;
  },
  values: {
    svg?: string | undefined;
    png?: string | undefined;
    tema?: string | undefined;
    larghezza?: string | undefined;
  },
): number | null {
  if (!values.svg && !values.png) return null;
  const resa = resaDa(values);
  if (resa === null) return 2;
  const { palette, larghezza } = resa;

  if (values.svg) {
    writeFileSync(values.svg, disegna.svg({ palette }));
    process.stderr.write(`${values.svg}\n`);
  }
  if (values.png) {
    writeFileSync(values.png, disegna.png({ palette, ...(larghezza ? { larghezza } : {}) }));
    process.stderr.write(`${values.png}\n`);
  }

  return null;
}

/** La figura di Lilly, nei due formati. */
function resaFigura(figura: Figura): Parameters<typeof scriviResa>[0] {
  return { svg: (o) => figuraSvg(figura, o), png: (o) => figuraPng(figura, o) };
}

/** La linea del corso, nei due formati. */
function resaLinea(linea: LineaCorso): Parameters<typeof scriviResa>[0] {
  return { svg: (o) => corsoSvg(linea, o), png: (o) => corsoPng(linea, o) };
}

/**
 * Salva la ruota, se è stata chiesta.
 *
 * Restituisce `null` quando è andato tutto bene — anche quando non c'era
 * niente da salvare — e un codice d'uscita quando un valore non va. Il
 * chiamante stampa comunque la tabella: un disegno si aggiunge ai dati, non
 * li sostituisce.
 */
function scriviDisegno(
  chart: WheelChart,
  values: OpzioniDisegnoCli,
  extra: OpzioniDisegno = {},
): number | null {
  if (!values.svg && !values.png) return null;

  const resa = resaDa(values);
  if (resa === null) return 2;
  const { palette, larghezza } = resa;

  const disegno: OpzioniDisegno = {
    ...extra,
    palette,
    aspettiMinori: values.minor,
    antiscia: values.antiscia ?? false,
  };

  if (values.svg) {
    writeFileSync(values.svg, ruotaSvg(chart, disegno));
    process.stderr.write(`${values.svg}\n`);
  }
  if (values.png) {
    writeFileSync(values.png, ruotaPng(chart, { ...disegno, ...(larghezza ? { larghezza } : {}) }));
    process.stderr.write(`${values.png}\n`);
  }

  return null;
}

/**
 * Scrive il quadro vedico al posto della ruota.
 *
 * Un file, un quadro: se `--varga` ne nomina più d'uno non c'è modo di
 * scegliere, e indovinare sarebbe peggio che chiedere.
 */
function scriviQuadro(
  chart: NatalChart,
  stile: StileQuadro,
  values: OpzioniDisegnoCli & { varga?: string | undefined; hora?: string | undefined },
): number {
  const chiesti = (values.varga ?? 'd1')
    .split(',')
    .map((voce) => voce.trim().toLowerCase())
    .filter((voce) => voce.length > 0);

  if (chiesti.length !== 1) {
    process.stderr.write(
      '--quadro disegna un varga solo, e --svg scrive un file solo: nomina un varga solo,\n' +
        'oppure ometti --varga per la carta rashi.\n',
    );
    return 2;
  }

  const id = chiesti[0] as string;
  if (!VARGAS.some((varga) => varga.id === id)) {
    process.stderr.write(
      `Varga "${id}" non disponibile. Calcolati: ${VARGAS.map((v) => v.id).join(', ')}.\n`,
    );
    return 2;
  }

  const resa = resaDa(values);
  if (resa === null) return 2;
  const { palette, larghezza } = resa;

  const hora = horaDa(values.hora);
  if (hora === null) return 2;
  const varga = computeVarga(chart, id as VargaId, hora ? { hora } : {});
  // Il D-2 di Parashara non ha segni, e un quadro è fatto di segni: non lo si
  // disegna mettendo tutto nel Leone e nel Cancro alle spalle di chi chiede.
  if (varga.kind !== 'segni') {
    process.stderr.write(
      `Il D-2 secondo ${varga.convention.name} non ha segni, e il quadro non ha dove\n` +
        'mettere i graha. Aggiungi --hora leone-cancro per disegnarlo con i segni dei\n' +
        'luminari, oppure togli --quadro per la tabella.\n',
    );
    return 2;
  }
  const disegno = { palette, stile };

  // Lo stile del nord ha le case fisse: senza lagna la geometria si rifiuta,
  // e qui il rifiuto va tradotto in un consiglio invece che in una traccia.
  if (stile === 'nord' && !varga.ascendant) {
    process.stderr.write(
      "Lo stile del nord ha le case fisse, e senza ora di nascita non c'è un lagna da\n" +
        'mettere in prima casa. Usa --quadro sud, dove a essere fissi sono i segni.\n',
    );
    return 2;
  }

  if (values.svg) {
    writeFileSync(values.svg, quadroSvg(varga, disegno));
    process.stderr.write(`${values.svg}\n`);
  }
  if (values.png) {
    writeFileSync(
      values.png,
      quadroPng(varga, { ...disegno, ...(larghezza ? { larghezza } : {}) }),
    );
    process.stderr.write(`${values.png}\n`);
  }

  return 0;
}

/**
 * Stampa il cielo di un istante.
 *
 * Nessun parametro è obbligatorio, ed è il punto: `dodicisegni --sky` risponde
 * subito. Il fuso, se non indicato, è quello della macchina — non sposta il
 * cielo, decide solo come vengono scritte data e ora.
 */
/**
 * La rivoluzione solare di un anno o la lunare che segue un giorno, sul tema
 * già calcolato. Senza `--presenza-*` la figura è eretta nel luogo di nascita,
 * e la risposta lo dice.
 */
function printReturn(
  natal: NatalChart,
  options: ChartOptions,
  values: OpzioniDisegnoCli & {
    rivoluzione?: string | undefined;
    anno?: string | undefined;
    on?: string | undefined;
    'presenza-lat'?: string | undefined;
    'presenza-lon'?: string | undefined;
    'presenza-tz'?: string | undefined;
    'solare-lat'?: string | undefined;
    'solare-lon'?: string | undefined;
    'solare-tz'?: string | undefined;
    scuola?: string | undefined;
    'direzioni-al'?: string | undefined;
    json?: boolean | undefined;
    lettura?: boolean | undefined;
    repository?: string | undefined;
    origine?: string | undefined;
  },
): number {
  const kind = values.rivoluzione;
  if (kind !== 'solare' && kind !== 'lunare') {
    process.stderr.write('--rivoluzione vuole "solare" oppure "lunare".\n');
    return 2;
  }
  if (kind === 'solare' && values.on !== undefined) {
    process.stderr.write("La rivoluzione solare si chiede per anno, con --anno: --on vale per la lunare.\n");
    return 2;
  }
  if (kind === 'lunare' && values.anno !== undefined) {
    process.stderr.write('La rivoluzione lunare si cerca da un giorno, con --on: --anno vale per la solare.\n');
    return 2;
  }

  const presenza = (['presenza-lat', 'presenza-lon', 'presenza-tz'] as const).filter((key) => values[key]);
  let place: ReturnRequest['place'];
  if (presenza.length > 0) {
    if (presenza.length < 3) {
      process.stderr.write(
        '--presenza-lat, --presenza-lon e --presenza-tz vanno insieme: il luogo dove il nativo si trova vuole anche il suo fuso.\n',
      );
      return 2;
    }
    place = {
      latitude: Number(values['presenza-lat']),
      longitude: Number(values['presenza-lon']),
      timezone: values['presenza-tz'] as string,
    };
  }
  const timezone = place?.timezone ?? natal.input.timezone;

  const request: ReturnRequest = { kind };
  if (place) request.place = place;
  const morin = values.scuola === 'morin';
  // Anche `lilly` scritto per esteso: con la siderale il motore lo rifiuta.
  if (values.scuola !== undefined) request.school = values.scuola as ReturnSchool;
  if (kind === 'solare') {
    const anno = values.anno ?? currentMoment(timezone).date.slice(0, 4);
    if (!/^\d{1,4}$/.test(anno)) {
      process.stderr.write(`--anno "${anno}" non è un anno: atteso un numero, es. 2027.\n`);
      return 2;
    }
    request.year = Number(anno);
  } else {
    request.from = values.on ?? currentMoment(timezone).date;
  }

  const solare = (['solare-lat', 'solare-lon', 'solare-tz'] as const).filter((key) => values[key]);
  if (solare.length > 0) {
    if (!morin || kind !== 'lunare' || solare.length < 3) {
      process.stderr.write(
        '--solare-lat, --solare-lon e --solare-tz vanno insieme, con --rivoluzione lunare e --scuola morin.\n',
      );
      return 2;
    }
    request.solarPlace = {
      latitude: Number(values['solare-lat']),
      longitude: Number(values['solare-lon']),
      timezone: values['solare-tz'] as string,
    };
  }

  const istante = values['direzioni-al'];
  if (istante !== undefined) {
    const letto = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?$/.exec(istante);
    if (!morin || !letto) {
      process.stderr.write(
        morin
          ? `--direzioni-al "${istante}" non è un istante: atteso YYYY-MM-DD, oppure YYYY-MM-DDTHH:mm.\n`
          : '--direzioni-al vuole --scuola morin: le direzioni di una rivoluzione sono sue.\n',
      );
      return 2;
    }
    request.directionsAt = { date: letto[1]!, ...(letto[2] ? { time: letto[2] } : {}), timezone };
  }

  const ret = computeReturn(natal, request, options);

  const disegno = scriviDisegno(ret.chart, values);
  if (disegno !== null) return disegno;

  if (values.lettura) {
    // Le tre tavole che il documento chiama: il radix, la rivoluzione e, con
    // la solare, le profezioni dell'anno che apre, come sotto la pagina.
    const opzioni: Pick<OpzioniLettura, 'repository' | 'collegamenti'> = {};
    if (values.repository) opzioni.repository = values.repository;
    if (values.origine !== undefined) {
      const parametri = parametriDelTema(natal.input, options);
      parametri.set('kind', kind);
      if (morin) parametri.set('returnSchool', 'morin');
      if (request.year !== undefined) parametri.set('year', String(request.year));
      if (request.from !== undefined) parametri.set('from', request.from);
      if (request.directionsAt) {
        parametri.set('directionsOn', request.directionsAt.date);
        if (request.directionsAt.time) parametri.set('directionsTime', request.directionsAt.time);
      }
      if (place) {
        parametri.set('returnLatitude', String(place.latitude));
        parametri.set('returnLongitude', String(place.longitude));
        parametri.set('returnTimezone', place.timezone);
      }
      if (request.solarPlace) {
        parametri.set('solarLatitude', String(request.solarPlace.latitude));
        parametri.set('solarLongitude', String(request.solarPlace.longitude));
        parametri.set('solarTimezone', request.solarPlace.timezone);
      }
      const collegamenti = collegamentiRivoluzione(values.origine, parametri, VERSION);
      if (collegamenti) opzioni.collegamenti = collegamenti;
    }
    const tavole: TavoleRivoluzione = {
      natale: formatChartCompact(natal),
      rivoluzione: formatReturnCompact(natal, ret),
    };
    if (kind === 'solare' && !morin) {
      tavole.profezioni = formatProfectionsCompact(
        natal,
        profezioniDellaRivoluzione(natal, ret, options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {}),
      );
      // Le direzioni vogliono l'ora: senza, il documento dice che non ci sono.
      if (natal.angles && natal.houses.length === 12 && request.year !== undefined) {
        tavole.direzioni = formatPrimaryDirectionsOfYearCompact(
          natal,
          primaryDirectionsOfYear(natal, request.year, options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {}),
        );
      }
    }
    // Con la lunare, le direzioni dell'anno della solare in corso.
    const annoDiMorin = morin && ret.morin ? (request.year ?? ret.solarInForce?.year) : undefined;
    if (annoDiMorin !== undefined) {
      tavole.direzioni = formatMorinDirectionsCompact(
        natal,
        computeMorinDirections(natal, annoDiMorin, options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {}),
      );
    }
    process.stdout.write(letturaRivoluzioneDaIncollare(tavole, { ...opzioni, ...(morin ? { scuola: 'morin' as const } : {}) }));
    return 0;
  }

  process.stdout.write(
    values.json ? `${JSON.stringify({ natal, return: ret }, null, 2)}\n` : `${formatReturnCompact(natal, ret)}\n`,
  );
  return 0;
}

function printSky(values: {
  on?: string | undefined;
  at?: string | undefined;
  tz?: string | undefined;
  lat?: string | undefined;
  lon?: string | undefined;
  houses?: string | undefined;
  ephe?: string | undefined;
  zodiaco?: string | undefined;
  ayanamsa?: string | undefined;
  svg?: string | undefined;
  png?: string | undefined;
  tema?: string | undefined;
  larghezza?: string | undefined;
  minor: boolean;
  orbite?: string | undefined;
  json: boolean;
}, dignitySchool?: DignitySchool): number {
  // Mezzo luogo non è un luogo: senza una delle due coordinate assi e case
  // uscirebbero calcolati su un meridiano arbitrario.
  if (Boolean(values.lat) !== Boolean(values.lon)) {
    process.stderr.write('--lat e --lon vanno indicati insieme.\n');
    return 2;
  }

  const moment: SkyMoment = momentFrom(values, values.tz ?? systemTimezone());

  const zodiaco = zodiacoDa(values);
  if (zodiaco === null) return 2;

  const orbite = orbiteDa(values.orbite);
  if (orbite === null) return 2;
  const options: SkyOptions = { minorAspects: values.minor, ...zodiaco };
  if (dignitySchool) options.dignitySchool = dignitySchool;
  if (orbite) options.orbConvention = orbite;
  if (values.houses) options.houseSystem = values.houses as HouseSystem;
  if (values.ephe) options.ephemerisPath = values.ephe;
  if (values.lat && values.lon) {
    options.place = { latitude: Number(values.lat), longitude: Number(values.lon) };
  }

  const sky = computeSky(moment, options);

  // Il cielo non è un tema: senza luogo non ha né assi né case, e va annunciato
  // per quello che è a chi il disegno non lo vede.
  const disegno = scriviDisegno(sky, values, {
    label: 'Ruota del cielo con le posizioni planetarie e i loro aspetti',
  });
  if (disegno !== null) return disegno;

  process.stdout.write(
    values.json ? `${JSON.stringify(sky, null, 2)}\n` : `${formatSkyCompact(sky)}\n`,
  );
  return 0;
}

/**
 * Stampa il tema orario di una domanda secondo Lilly.
 */
function printHorary(values: {
  linea: boolean;
  ruota: boolean;
  oraria?: string | undefined;
  derivata?: string | undefined;
  on?: string | undefined;
  at?: string | undefined;
  tz?: string | undefined;
  lat?: string | undefined;
  lon?: string | undefined;
  ephe?: string | undefined;
  svg?: string | undefined;
  png?: string | undefined;
  tema?: string | undefined;
  larghezza?: string | undefined;
  json: boolean;
}): number {
  if (!values.lat || !values.lon) {
    process.stderr.write("--oraria richiede --lat e --lon: senza il luogo non ci sono case, e nemmeno la casa del quesito.\n");
    return 2;
  }
  const timezone = values.tz ?? systemTimezone();
  const moment = momentFrom(values, timezone);
  const question: HoraryQuestion = { house: Number(values.oraria) };
  if (values.derivata !== undefined) question.derivedFrom = Number(values.derivata);
  const horary = computeHoraryLilly(
    moment,
    { latitude: Number(values.lat), longitude: Number(values.lon) },
    { question, ...(values.ephe ? { ephemerisPath: values.ephe } : {}) },
  );
  const disegno = values.ruota
    ? scriviDisegno(ruotaOraria(horary), { ...values, minor: false }, { label: ETICHETTA_RUOTA_ORARIA })
    : scriviResa(values.linea ? resaLinea(lineaCorso(horary)) : resaFigura(figuraOraria(horary)), values);
  if (disegno !== null) return disegno;
  process.stdout.write(values.json ? `${JSON.stringify(horary, null, 2)}\n` : `${formatHoraryCompact(horary)}\n`);
  return 0;
}

/**
 * Stampa il corso di un corpo fino all'uscita dal segno.
 */
function printCourse(values: {
  corso?: string | undefined;
  on?: string | undefined;
  at?: string | undefined;
  tz?: string | undefined;
  ephe?: string | undefined;
  json: boolean;
}): number {
  const corpo = values.corso ?? '';
  if (!BODIES.some((body) => body.id === corpo)) {
    process.stderr.write(
      `Corpo di --corso non riconosciuto: "${corpo}". Ammessi: ${BODIES.map((body) => body.id).join(', ')}.\n`,
    );
    return 2;
  }
  const timezone = values.tz ?? systemTimezone();
  const { time } = resolveTime(momentFrom(values, timezone));
  const course = findSignCourse(time.julianDayUT, corpo as BodyId, {
    timezone,
    ...(values.ephe ? { ephemerisPath: values.ephe } : {}),
  });
  process.stdout.write(values.json ? `${JSON.stringify(course, null, 2)}\n` : `${formatSignCourseCompact(course)}\n`);
  return 0;
}

/**
 * Stampa il calendario degli incontri in cielo.
 *
 * Le stesse opzioni d'arco dei passaggi natali, senza nessuna nascita: qui i
 * corpi si incontrano fra loro.
 */
function printSkyPassages(values: {
  from?: string | undefined;
  to?: string | undefined;
  tz?: string | undefined;
  ephe?: string | undefined;
  minor: boolean;
  moon: boolean;
  json: boolean;
}): number {
  const timezone = values.tz ?? systemTimezone();
  const range = passageRange({ from: values.from, to: values.to }, timezone);

  const options: SkyPassageOptions = { minorAspects: values.minor };
  if (values.ephe) options.ephemerisPath = values.ephe;
  if (values.moon) options.bodies = [...DEFAULT_PASSAGE_BODIES, 'luna'];

  const { passages, warnings, orbConvention } = findSkyPassages(range, options);
  process.stdout.write(
    values.json
      ? `${JSON.stringify({ range, orbConvention, passages, warnings }, null, 2)}\n`
      : `${formatSkyPassagesCompact(passages, range, orbConvention, warnings)}\n`,
  );
  return 0;
}

/**
 * Le cinque parti del calendario indiano per un istante in un luogo.
 *
 * Il luogo è obbligatorio come nell'elezione, e per la stessa ragione: la vara
 * comincia all'alba, e un'alba vuole un orizzonte.
 */
function printPanchanga(values: {
  on?: string | undefined;
  at?: string | undefined;
  tz?: string | undefined;
  lat?: string | undefined;
  lon?: string | undefined;
  ayanamsa?: string | undefined;
  zodiaco?: string | undefined;
  ephe?: string | undefined;
  json: boolean;
}): number {
  if (!values.lat || !values.lon) {
    process.stderr.write(
      '--panchanga richiede --lat e --lon: la vara comincia con il Sole che sorge,\n' +
        "e senza un orizzonte non c'è un'alba.\n",
    );
    return 2;
  }

  if (values.zodiaco && values.zodiaco !== 'siderale') {
    // Non si ripiega in silenzio: chi ha scritto tropicale ha in mente
    // un'altra cosa, e va detto che quella cosa non esiste.
    process.stderr.write(
      'Il panchanga è siderale per definizione: --zodiaco tropicale non si applica.\n',
    );
    return 2;
  }

  const zodiaco = zodiacoDa({ zodiaco: 'siderale', ...(values.ayanamsa ? { ayanamsa: values.ayanamsa } : {}) });
  if (zodiaco === null) return 2;

  const timezone = values.tz ?? systemTimezone();
  const adesso = currentMoment(timezone);
  const moment: SkyMoment = {
    date: values.on ?? adesso.date,
    timezone,
    ...(values.at ?? (values.on ? undefined : adesso.time)
      ? { time: values.at ?? adesso.time }
      : {}),
  };

  const options: PanchangaOptions = {};
  if (zodiaco.ayanamsa) options.ayanamsa = zodiaco.ayanamsa;
  if (values.ephe) options.ephemerisPath = values.ephe;

  const panchanga = computePanchanga(
    moment,
    { latitude: Number(values.lat), longitude: Number(values.lon) },
    options,
  );

  process.stdout.write(
    values.json
      ? `${JSON.stringify(panchanga, null, 2)}\n`
      : `${formatPanchangaCompact(panchanga)}\n`,
  );
  return 0;
}

/**
 * Stampa ingressi e stazioni dell'arco.
 *
 * Sono gli eventi di un corpo solo: non c'è nessuna coppia, e quindi nemmeno
 * la Luna da escludere per rumore — anche se resta fuori dai predefiniti,
 * dove cambierebbe segno ogni due giorni e mezzo.
 */
function printSkyEvents(values: {
  from?: string | undefined;
  to?: string | undefined;
  tz?: string | undefined;
  ephe?: string | undefined;
  zodiaco?: string | undefined;
  ayanamsa?: string | undefined;
  moon: boolean;
  json: boolean;
}): number {
  const timezone = values.tz ?? systemTimezone();
  const range = passageRange({ from: values.from, to: values.to }, timezone);

  const zodiaco = zodiacoDa(values);
  if (zodiaco === null) return 2;

  const options: SkyEventOptions = { ...zodiaco };
  if (values.ephe) options.ephemerisPath = values.ephe;
  if (values.moon) options.bodies = [...DEFAULT_PASSAGE_BODIES, 'luna'];

  const { ingresses, warnings } = findSignIngresses(range, options);
  const { stations, warnings: more } = findStations(range, options);
  const tutte = [...new Set([...warnings, ...more])];

  process.stdout.write(
    values.json
      ? `${JSON.stringify({ range, ingresses, stations, warnings: tutte }, null, 2)}\n`
      : `${formatSkyEventsCompact(ingresses, stations, range, tutte, options)}\n`,
  );
  return 0;
}

/**
 * Stampa il calendario elettivo di un luogo.
 *
 * È l'unico comando che pretende le coordinate senza alternative: le ore
 * planetarie nascono da alba e tramonto, e quelle senza un punto sulla Terra
 * non esistono. Il fuso serve a leggere le date e a scrivere gli orari, e se
 * manca è quello della macchina.
 */
function printElection(values: {
  from?: string | undefined;
  to?: string | undefined;
  lat?: string | undefined;
  lon?: string | undefined;
  tz?: string | undefined;
  ephe?: string | undefined;
  reggitori?: string | undefined;
  'senza-vuoti': boolean;
  json: boolean;
}): number {
  if (!values.lat || !values.lon) {
    process.stderr.write(
      '--elezione richiede --lat e --lon: le ore planetarie dipendono da alba e tramonto,\n' +
        'che cambiano con il luogo.\n',
    );
    return 2;
  }

  const timezone = values.tz ?? systemTimezone();
  const from = values.from ?? currentMoment(timezone).date;
  const range: PassageRange = { from, to: values.to ?? from, timezone };
  const place: Place = { latitude: Number(values.lat), longitude: Number(values.lon) };

  const options: ElectionOptions = {};
  if (values.ephe) options.ephemerisPath = values.ephe;
  if (values['senza-vuoti']) options.skipMoonVoid = true;
  if (values.reggitori) {
    const rulers = values.reggitori
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id !== '');
    if (rulers.length === 0) {
      process.stderr.write('--reggitori è vuoto: elenca i pianeti separati da virgola.\n');
      return 2;
    }
    options.rulers = rulers as ElectionOptions['rulers'];
  }

  const election = findElectionHours(range, place, options);
  process.stdout.write(
    values.json
      ? `${JSON.stringify(election, null, 2)}\n`
      : `${formatElectionCompact(election)}\n`,
  );
  return 0;
}

/** Le regole di Ramesey momento per momento: una nascita, un luogo, una faccenda. */
function printElectionMoments(values: {
  faccenda?: string | undefined;
  date?: string | undefined;
  time?: string | undefined;
  lat?: string | undefined;
  lon?: string | undefined;
  tz?: string | undefined;
  orologio?: string | undefined;
  'presenza-lat'?: string | undefined;
  'presenza-lon'?: string | undefined;
  'presenza-tz'?: string | undefined;
  from?: string | undefined;
  to?: string | undefined;
  dalle?: string | undefined;
  alle?: string | undefined;
  durata?: string | undefined;
  casa?: string | undefined;
  pianeta?: string | undefined;
  ephe?: string | undefined;
  json: boolean;
}): number {
  const mancanti = (['date', 'time', 'lat', 'lon', 'tz', 'presenza-lat', 'presenza-lon', 'presenza-tz'] as const).filter(
    (key) => !values[key],
  );
  if (mancanti.length > 0) {
    process.stderr.write(
      `--faccenda vuole la nascita con l'ora e il luogo dove si comincia: mancano ${mancanti.map((m) => `--${m}`).join(', ')}.\n`,
    );
    return 2;
  }
  const birth: BirthData = {
    date: values.date as string,
    time: values.time,
    latitude: Number(values.lat),
    longitude: Number(values.lon),
    timezone: values.tz as string,
  };
  if (values.orologio) birth.clock = values.orologio as LocalClock;

  const timezone = values['presenza-tz'] as string;
  const from = values.from ?? currentMoment(timezone).date;
  const options: ElectionMomentsOptions = { matter: values.faccenda as ElectionMomentsOptions['matter'] };
  if (values.dalle) options.fromTime = values.dalle;
  if (values.alle) options.toTime = values.alle;
  if (values.durata) options.minMinutes = Number(values.durata);
  if (values.casa) options.house = Number(values.casa);
  if (values.pianeta) options.planet = values.pianeta as BodyId;
  if (values.ephe) options.ephemerisPath = values.ephe;

  const election = findElectionMoments(
    birth,
    { from, to: values.to ?? from, timezone },
    { latitude: Number(values['presenza-lat']), longitude: Number(values['presenza-lon']) },
    options,
  );
  process.stdout.write(values.json ? `${JSON.stringify(election, null, 2)}\n` : `${formatElectionMomentsCompact(election)}\n`);
  return 0;
}

/**
 * L'arco su cui cercare i passaggi.
 *
 * Senza `--from` si parte da oggi, che è la domanda che si fa quasi sempre;
 * senza `--to` si arriva a un anno dopo, perché è la durata entro cui un
 * pianeta lento completa il suo andirivieni su uno stesso punto.
 */
function passageRange(
  values: { from?: string | undefined; to?: string | undefined; 'transit-tz'?: string | undefined },
  birthTimezone: string,
): PassageRange {
  const timezone = values['transit-tz'] ?? birthTimezone;
  const from = values.from ?? currentMoment(timezone).date;
  const to = values.to ?? addYear(from);

  // Lo stesso tetto del sito e del server MCP: il motore non lo impone, e
  // senza di questo trent'anni di cielo tenevano fermo il terminale.
  const giorni = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;
  if (giorni > MAX_RANGE_DAYS) {
    throw new ChartError(
      'INTERVALLO_NON_VALIDO',
      `Arco di ${Math.round(giorni)} giorni: il massimo è ${MAX_RANGE_DAYS}, cioè tre anni. ` +
        "Chiedi periodi più brevi, uno dopo l'altro.",
    );
  }

  return { from, to, timezone };
}

/**
 * La convenzione delle orbite chiesta: `undefined` se non chiesta, `null` se
 * sconosciuta, dopo averlo detto. Il motore la rifiuterebbe comunque, ma più
 * tardi e senza dire quali esistono.
 */
function orbiteDa(valore: string | undefined): NatalOrbConvention | undefined | null {
  if (valore === undefined) return undefined;
  const ammesse = NATAL_ORB_CONVENTIONS.map((convenzione) => convenzione.id);
  if (!(ammesse as string[]).includes(valore)) {
    process.stderr.write(`Valore di --orbite non riconosciuto: ammessi ${ammesse.join(', ')}.\n`);
    return null;
  }
  return valore as NatalOrbConvention;
}

/** Un anno dopo, alla stessa data: il 29 febbraio diventa il 1° marzo. */
function addYear(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(next.getTime())) {
    throw new ChartError('DATA_NON_VALIDA', `Data "${date}" non valida: atteso il formato YYYY-MM-DD.`);
  }
  next.setUTCFullYear(next.getUTCFullYear() + 1);
  return next.toISOString().slice(0, 10);
}

/**
 * L'istante di cui si vuole il cielo, che sia in rapporto a un tema o no.
 *
 * Senza `--on` vale adesso, ora compresa: chi non indica un giorno vuole il
 * cielo di questo momento. Con un giorno ma senza `--at` decide il motore,
 * che ripiega su mezzogiorno e lo dichiara fra le avvertenze.
 */
function momentFrom(
  values: { on?: string | undefined; at?: string | undefined; 'transit-tz'?: string | undefined },
  fallbackTimezone: string,
): TransitMoment {
  const timezone = values['transit-tz'] ?? fallbackTimezone;

  if (!values.on) {
    const now = currentMoment(timezone);
    return values.at ? { ...now, time: values.at } : now;
  }

  const moment: TransitMoment = { date: values.on, timezone };
  if (values.at) moment.time = values.at;
  return moment;
}

// Chi legge può smettere prima della fine (`| head`): non è un errore.
if (process.stdout.listenerCount('error') === 0) {
  process.stdout.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code !== 'EPIPE') throw error;
    process.exit();
  });
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  const parse = erroreDiParse(error);
  if (parse !== undefined) {
    process.stderr.write(`${parse} Le opzioni: --help.\n`);
    process.exitCode = 2;
  } else if (error instanceof ChartError) {
    process.stderr.write(`Errore [${error.code}]: ${error.message}\n`);
    process.exitCode = 1;
  } else if (error instanceof Error && 'syscall' in error && 'path' in error) {
    // Un file che non si può scrivere: il percorso è nel messaggio.
    process.stderr.write(`Errore: il disegno non si può scrivere (${error.message}).\n`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}

/**
 * Le orbite di Davison scritte da chi consulta, o `null` se una non è un
 * numero (il messaggio è già scritto). Quelle omesse restano le sue.
 */
function orbiteDiDavison(values: Readonly<Record<string, string | boolean | undefined>>): Record<string, number> | null {
  const orbite: Record<string, number> = {};
  for (const [chiave, nome] of [
    ['major', 'orbita-maggiori'],
    ['luminaryBonus', 'orbita-luminari'],
    ['minor', 'orbita-minori'],
  ] as const) {
    const grezzo = values[nome];
    if (typeof grezzo !== 'string') continue;
    const numero = Number(grezzo);
    if (!Number.isFinite(numero)) {
      process.stderr.write(`--${nome} "${grezzo}" non è un numero di gradi.\n`);
      return null;
    }
    orbite[chiave] = numero;
  }
  return orbite;
}

/** La riga di provenienza e gli indirizzi del prompt dei transiti, se chiesti. */
function opzioniDeiTransiti(
  values: { repository?: string | undefined; origine?: string | undefined },
  parametri: ParametriTransiti,
): Pick<OpzioniLettura, 'repository' | 'collegamenti'> {
  const opzioni: Pick<OpzioniLettura, 'repository' | 'collegamenti'> = {};
  if (values.repository) opzioni.repository = values.repository;
  if (values.origine !== undefined) {
    const collegamenti = collegamentiTransiti(values.origine, parametri, VERSION);
    if (collegamenti) opzioni.collegamenti = collegamenti;
  }
  return opzioni;
}

/**
 * Il quadro dei transiti come lo legge `/api/transits`, con l'istante
 * calcolato scritto per intero: senza `--on` è adesso, e un indirizzo senza
 * data darebbe domani un altro quadro.
 */
function parametriDelQuadro(
  birth: BirthData,
  options: ChartOptions,
  istante: TransitMoment,
  luogo: TransitOptions['place'],
): URLSearchParams {
  const parametri = parametriDelTema(birth, options);
  parametri.set('transitDate', istante.date);
  if (istante.time) parametri.set('transitTime', istante.time);
  parametri.set('transitTimezone', istante.timezone);
  if (luogo) {
    parametri.set('transitLatitude', String(luogo.latitude));
    parametri.set('transitLongitude', String(luogo.longitude));
  }
  return parametri;
}

/** Un arco di passaggi o di transiti attivi, come lo leggono le loro rotte. */
function parametriDellArco(
  birth: BirthData,
  options: ChartOptions,
  range: PassageRange,
  luna: boolean | undefined,
): URLSearchParams {
  const parametri = parametriDelTema(birth, options);
  parametri.set('from', range.from);
  parametri.set('to', range.to);
  parametri.set('transitTimezone', range.timezone);
  if (luna) parametri.set('moon', 'true');
  return parametri;
}
