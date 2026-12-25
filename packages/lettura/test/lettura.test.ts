import { describe, expect, it } from 'vitest';
import {
  bloccoCollegamenti,
  istruzioniDi,
  letturaDaIncollare,
  letturaOrariaDaIncollare,
  letturaRelazioneDaIncollare,
  letturaRivoluzioneDaIncollare,
  letturaTransitiDaIncollare,
  SISTEMI,
  type Collegamenti,
} from '../src/lettura.js';
import { ORARIA } from '../src/oraria.js';
import { RELAZIONI } from '../src/relazioni.js';
import { RIVOLUZIONI } from '../src/rivoluzioni.js';
import { RIVOLUZIONI_MORIN } from '../src/rivoluzioni-morin.js';
import { TRANSITI } from '../src/transiti.js';
import { collegamentiRelazione, collegamentiRivoluzione, collegamentiTransiti } from '../src/collegamenti.js';

const TEMA = 'TEMA NATALE — 1985-09-20 08:40 (Europe/Rome, UTC+02:00)\n\nCORPI\nSole 27°15\' Ver';

describe('letturaDaIncollare', () => {
  it('mette le istruzioni prima dei dati', () => {
    const testo = letturaDaIncollare(TEMA);
    expect(testo.indexOf(istruzioniDi())).toBeLessThan(testo.indexOf('TEMA NATALE'));
  });

  it('riporta il tema senza toccarlo', () => {
    // Il testo che si incolla deve contenere la tabella come il motore l'ha
    // scritta: riformattarla qui la farebbe divergere da quella che leggono
    // gli agenti MCP, che è la stessa.
    expect(letturaDaIncollare(TEMA)).toContain(TEMA);
  });

  it('vieta il calcolo a memoria e i pronostici', () => {
    const testo = letturaDaIncollare(TEMA);
    expect(testo).toContain('ricalcolarlo e non correggerlo');
    expect(testo).toContain('numeri fortunati');
    expect(testo).toContain('ora ignota');
  });

  it('chiede una lettura e non una procedura', () => {
    // Senza questi, il modello esegue la gerarchia tecnica e la consegna come
    // interpretazione: ne esce un manuale corretto in cui nessuno si riconosce.
    const testo = letturaDaIncollare(TEMA);
    expect(testo).toContain("l'ordine in cui GUARDI");
    expect(testo).toContain('Scrivi da un centro');
  });

  it('chiede una lettura leggibile, non un muro di prosa', () => {
    // La tesi da sola produce un testo che si legge tutto o niente: i titoli
    // danno la scansione, e la glossa non dà per scontato un vocabolario che
    // chi legge non ha.
    const testo = letturaDaIncollare(TEMA);
    expect(testo).toContain('Dividi in sezioni brevi');
    expect(testo).toContain('che cosa governa');
  });

  it('tiene i vincoli fuori dalla lettura', () => {
    // Un modello che ha appena letto una lista di divieti tende ad aprire
    // riassumendola: chi legge si trova davanti le istruzioni che non ha
    // scritto invece del tema che ha chiesto.
    const testo = letturaDaIncollare(TEMA);
    expect(testo).toContain('non entrano nella lettura');
  });

  it('nomina i temi di cui la lettura deve occuparsi', () => {
    const testo = letturaDaIncollare(TEMA);
    for (const tema of [
      'Indole e qualità da sviluppare',
      'Le forze in conflitto',
      'La missione di vita',
      'Le attività verso cui',
      'I legami',
    ]) {
      expect(testo).toContain(tema);
    }
  });

  it('manda le dignità alla tabella invece di farle ricavare', () => {
    // Ricavate dal segno, le sceglieva il modello, e senza dire se con Urano,
    // Nettuno e Plutone o senza: la scuola la decideva lui in silenzio.
    const testo = istruzioniDi('tropicale');
    expect(testo).not.toContain('li ricavi dal segno');
    expect(testo).toContain('sotto DIGNITÀ');
    expect(testo).toContain('due colonne da non fondere');
    expect(testo).toContain('prendili da lì e non dal');
    expect(testo).toContain('pianeti moderni non ne hanno');
  });

  it('dice quali ricezioni la tabella porta e quali no', () => {
    // Senza la riga, il modello aggiungerebbe le ricezioni per triplicità o
    // termine prendendo le tavole a memoria, cioè da una scuola qualunque.
    const testo = istruzioniDi('tropicale').replace(/\s+/g, ' ');
    expect(testo).toContain('ricezioni secondo Lilly');
    expect(testo).toContain('non sono calcolate: non dedurle');
    expect(testo).toContain('solo se la sezione porta la tavola di Lilly');
    expect(testo).toContain('CONDIZIONI (LILLY)');
    expect(testo).toContain('Tolomeo (a richiesta)');
    expect(testo).toContain('non contare punti che lui non dà');
    expect(testo).toContain('Bonatti (a richiesta)');
    expect(testo).toContain('Riferiscile con l\'aspetto, e non dedurne altre dalle tavole');
    expect(testo).toContain('Valente (a richiesta)');
    expect(testo).toContain('non attribuirglieli');
    expect(testo).toContain('non farne un voto sulla persona');
  });

  it("dichiara la provenienza solo quando c'è un indirizzo", () => {
    expect(letturaDaIncollare(TEMA)).not.toContain('Tema calcolato da');
    expect(letturaDaIncollare(TEMA, { repository: '' })).not.toContain('Tema calcolato da');
    expect(
      letturaDaIncollare(TEMA, { repository: 'https://esempio.it/dodicisegni' }),
    ).toContain('https://esempio.it/dodicisegni');
  });
});

/**
 * Il prezzo della duplicazione, come `ruota/test/tipi.test.ts` lo paga per i
 * tipi ridichiarati.
 *
 * I documenti non si compongono da blocchi condivisi, e la ragione è che
 * ciascuno deve restare leggibile per intero da chi lo modifica: un prompt
 * assemblato a runtime non esiste come testo in nessun punto del repository.
 * Il prezzo è che una clausola portante può finire in un documento e non
 * nell'altro, e nessuno se ne accorge finché non esce una lettura sbagliata.
 *
 * Queste prove sono la guardia. Non impongono le stesse parole — la prosa
 * cambia da un sistema all'altro, ed è il motivo per cui sono due documenti —
 * ma pretendono che ogni documento porti i limiti che nessun sistema può
 * lasciar cadere.
 */
describe('ogni documento di lettura', () => {
  /**
   * Il documento su una riga sola.
   *
   * I documenti sono impaginati a ottanta colonne, e una clausola portante può
   * cadere a cavallo di un ritorno a capo: cercarla alla lettera legherebbe la
   * prova alla larghezza del testo invece che a quello che dice, e un giorno
   * fallirebbe per una riformattazione che non ha tolto niente.
   */
  const scorrevole = (testo: string): string => testo.replace(/\s+/g, ' ');

  /**
   * Tutti i documenti, non solo i sistemi: quelli che non sono un valore di
   * `sistema` (l'oraria, le rivoluzioni) portano gli stessi limiti, e un
   * elenco fatto a mano qui è il punto in cui un documento nuovo si aggiunge.
   */
  const DOCUMENTI: readonly [string, string][] = [
    ...SISTEMI.map((sistema): [string, string] => [sistema, istruzioniDi(sistema)]),
    ['oraria', ORARIA],
    ['rivoluzioni', RIVOLUZIONI],
    ['rivoluzioni di Morin', RIVOLUZIONI_MORIN],
    ['relazioni', RELAZIONI],
    ['transiti', TRANSITI],
  ];

  /** Quelli che leggono una nascita e basta: descrivono, non prevedono. */
  const DESCRITTIVI = DOCUMENTI.filter(([nome]) => (SISTEMI as readonly string[]).includes(nome));

  /**
   * Quelli che giudicano: prevedono, ma solo nel registro attribuito
   * (`docs/decisioni.md`, 6 dicembre 2026).
   */
  const GIUDICANTI = DOCUMENTI.filter(([nome]) => !(SISTEMI as readonly string[]).includes(nome));

  it('i documenti che giudicano sono tutti quelli fuori dai sistemi', () => {
    expect(GIUDICANTI.map(([nome]) => nome)).toEqual(['oraria', 'rivoluzioni', 'rivoluzioni di Morin', 'relazioni', 'transiti']);
  });

  it.each(DOCUMENTI)('%s vieta di ricalcolare i dati', (_, testo) => {
    expect(scorrevole(testo)).toMatch(/ricalcolarlo(,| e) non correggerlo/);
  });

  it.each(DOCUMENTI)('%s vieta di sostituirsi a un professionista', (_, documento) => {
    const testo = scorrevole(documento);
    expect(testo).toMatch(/medic/i);
    expect(testo).toMatch(/legali|legale/i);
    expect(testo).toMatch(/finanziari/i);
    expect(testo).toContain('nessuna sostituzione di chi quel mestiere lo fa');
  });

  it.each(DOCUMENTI)("%s porta l'avviso del footer", (_, testo) => {
    expect(scorrevole(testo)).toContain(
      'in nessun caso sostituisce il parere di professionisti per questioni mediche, legali, finanziarie o altro',
    );
  });

  it.each(DOCUMENTI)('%s tiene ogni affermazione su un dato presente', (_, testo) => {
    expect(scorrevole(testo)).toContain('deve poggiare su un dato presente');
  });

  it.each(DOCUMENTI)("%s dice come rispondere sulla validità dell'astrologia", (_, testo) => {
    // È la domanda che arriva sempre, e un modello lasciato solo la risolve
    // difendendo l'astrologia o liquidandola: entrambe fuori mandato.
    expect(scorrevole(testo)).toContain('non ha fondamento scientifico');
  });

  it.each(DESCRITTIVI)('%s vieta il linguaggio deterministico e le previsioni datate', (_, documento) => {
    const testo = scorrevole(documento);
    expect(testo).toContain('mai deterministico');
    expect(testo).toContain('Niente previsioni datate');
  });

  it.each(GIUDICANTI)('%s giudica solo nel registro attribuito', (_, documento) => {
    const testo = scorrevole(documento);
    expect(testo).toContain('Il registro è attribuito');
    expect(testo).toContain('non tu e non il programma');
  });

  it.each(GIUDICANTI)('%s tiene i divieti che nessuna scuola fonda', (_, documento) => {
    // Diagnosi, giorni e numeri fortunati, gioco: il registro attribuito non li
    // apre, perché nessuna scuola calcolata qui li fonda.
    const testo = scorrevole(documento);
    expect(testo).toMatch(/[Nn]essuna diagnosi/);
    expect(testo).toContain('numeri fortunati');
    expect(testo).toContain('pronostico sul gioco');
  });
});

/**
 * Quello che il documento vedico deve dire e che l'altro non dice.
 *
 * Gli invarianti di sopra girano su entrambi e coprono i limiti condivisi.
 * Qui c'è ciò che è proprio di questo sistema, e che se cadesse produrrebbe
 * una lettura sbagliata invece di una lettura incompleta: un modello lasciato
 * senza queste righe riempie il vuoto con l'astrologia che conosce meglio.
 */
describe('il documento vedico', () => {
  const testo = istruzioniDi('jyotisha').replace(/\s+/g, ' ');

  it('dice che lo zodiaco è siderale e vieta di convertire', () => {
    expect(testo).toContain('SIDERALE');
    expect(testo).toContain('non è un errore da correggere');
    expect(testo).toMatch(/[Nn]on convertire/);
  });

  it('esclude i tre pianeti moderni dalla lettura', () => {
    // Sono nella tabella perché il motore li calcola, e senza questa riga il
    // modello li userebbe: è l'errore più probabile di tutti.
    expect(testo).toContain('lasciali fuori dalla lettura');
    expect(testo).toMatch(/Urano, Nettuno e Plutone non appartengono/);
  });

  it('manda alla tabella per i signori dei segni, che sono la trappola più insidiosa', () => {
    // Un modello che usa le rulership occidentali su un tema vedico produce
    // una lettura interamente sbagliata e perfettamente plausibile. La tavola
    // sta nella sezione DIGNITÀ con la sua fonte, e il documento non la
    // ricopia: due copie divergono, e quella in prosa non ha i versi accanto.
    expect(testo).toContain('DIGNITÀ (PARASHARA)');
    expect(testo).toContain('non da quello che ricordi');
    expect(testo).toContain('Nessun segno è di Urano');
    expect(testo).not.toContain('Ariete e Scorpione a Marte');
  });

  it('dice da dove si legge la forza, invece di chiederla a memoria', () => {
    expect(testo).toContain('uccha');
    expect(testo).toContain('neecha');
    // Nei varga la tabella dà le corrispondenze per segno, e il documento
    // deve dire che non sono la dignità del tema e che il conto dei varga
    // buoni non va ricavato.
    expect(testo).toContain('è un confronto per segno, senza gradi');
    // I nodi hanno le dignità per segno e nessuna neecha: senza la riga il
    // modello la metterebbe nel settimo segno, come per i sette.
    expect(testo.replace(/\s+/g, ' ')).toContain('una neecha dei nodi non la dai tu');
    // Il 6.53: le avastha ci sono, ma quali guastino il testo non lo dice.
    expect(testo).toContain('STATI DEI GRAHA');
    expect(testo.replace(/\s+/g, ' ')).toContain('il conto di Narasimha Rao');
    expect(testo.replace(/\s+/g, ' ')).toContain('ARUDHA DEI GRAHA è di un\'altra scuola');
    // La combustione in gradi di tempo, con la longitudine accanto: due numeri.
    expect(testo.replace(/\s+/g, ' ')).toContain('di\' quale dei due è');
    // Gli arudha dei graha nei varga: un «indeterminato» non va completato.
    expect(testo.replace(/\s+/g, ' ')).toContain('dillo così, e non scegliere tu');
    // Le hora moderne: l'autore si nomina, e i conti del BPHS restano su Parashara.
    expect(testo.replace(/\s+/g, ' ')).toContain('se la usi, nomina l\'autore');
    expect(testo.replace(/\s+/g, ' ')).toContain('quali guastino i varga buoni il testo non lo dice');
    expect(testo).toContain('VARGA BUONI');
    expect(testo.replace(/\s+/g, ' ')).toContain('non rifare il conto con regole tue');
    // I nomi del D-60: senza la riga il modello aggiungerebbe di suo il
    // benefico o il malefico del verso 41, come un dato del tema.
    expect(testo.replace(/\s+/g, ' ')).toContain('Il verso 6.41 li divide in benefici e malefici, e la tabella non lo riporta');
  });

  it('mette al centro la Luna e il lagna, non il Sole', () => {
    expect(testo).toContain('Il centro non è il Sole');
    expect(testo).toContain('Il Sole viene dopo');
  });

  it('vieta di dare un segno alla hora di Parashara', () => {
    // Un modello che ha visto solo carte hora coi segni tradurrebbe «hora del
    // Sole» in Leone senza dirlo, e attribuirebbe al testo una lettura che il
    // testo non fa.
    expect(testo).toContain('HORA (D2)');
    expect(testo).toContain('non tradurlo in Leone o Cancro');
    expect(testo).toContain('è la lettura corrente e non il testo');
  });

  it('spiega in che cosa le drishti non sono aspetti', () => {
    expect(testo).toContain('NON gli aspetti occidentali');
    expect(testo).toContain('non esistono orbite');
    expect(testo).toContain('hanno un verso');
  });

  it('lascia nominare la stagione delle dasha e non ciò che porterà', () => {
    // È il punto in cui il documento regge o cade: la tabella consegna delle
    // date, e senza questo il modello le userebbe per predire.
    expect(testo).toContain('aritmetica, non profezia');
    expect(testo).toContain('Non usarle per predire');
    expect(testo).toContain('quando cambia la stagione e non che cosa porterà');
  });

  it('chiude la porta ai rimedi e alla compatibilità', () => {
    // Sono i due terreni su cui la tradizione scivola, e su cui un sito che
    // offre spunti di riflessione non ha niente da dire.
    expect(testo).toContain('niente pietre da portare');
    expect(testo).toContain('il secondo non ce l\'hai');
  });

  it('chiede di spiegare il vocabolario mentre lo si usa', () => {
    // «Ascendente» un lettore italiano lo conosce, «nakshatra» no: una lettura
    // piena di parole non tradotte non è più autentica, è illeggibile.
    expect(testo).toContain('Il vocabolario spiegalo mentre lo usi');
    expect(testo).toContain('non per fare atmosfera');
  });

  it('fa controllare quale ayanamsa sia stato usato', () => {
    expect(testo).toContain('quale ayanamsa');
    expect(testo).toContain('le scuole non concordano');
  });

  it('non è il documento tropicale con qualche parola cambiata', () => {
    // I due si affiancano, non si estendono: se un giorno qualcuno provasse a
    // comporli da blocchi condivisi, questa prova direbbe che non si può.
    expect(istruzioniDi('jyotisha')).not.toBe(istruzioniDi('tropicale'));
    expect(istruzioniDi('jyotisha')).not.toContain('Sole, Luna e Ascendente sono tre voci');
  });
});

/**
 * Il documento dell'oraria: l'unico che risponde, e per questo quello che
 * deve dire più chiaramente che non sostituisce il parere di professionisti.
 */
describe("il documento dell'oraria", () => {
  const testo = ORARIA.replace(/\s+/g, ' ');

  it('manda alle righe «Qualità» della perfezione, p. 125', () => {
    expect(testo).toContain('Le righe «Qualità» sotto la perfezione');
    expect(testo).toContain('La riga «Parte di Fortuna» ha il suo conto');
  });

  it('dice che i raggi alle cuspidi stanno accanto all’incontro, non al suo posto', () => {
    expect(testo).toContain('Sotto RAGGI ALLE CUSPIDI');
    expect(testo).toContain('non al suo posto');
  });

  it('dice che cosa è un aspetto oltre il segno, e le condizioni della collezione', () => {
    expect(testo).toContain('Sotto OLTRE IL SEGNO');
    expect(testo).toContain('Non sono perfezioni');
    expect(testo).toContain('«Qualità» di p. 446');
  });

  it('dà le ascensioni come un argomento, e lascia all’aspetto il suo nome', () => {
    expect(testo).toContain('«ascensione lunga» o «breve»');
    expect(testo).toContain("non cambiare il nome dell'aspetto");
  });

  it('non è uno dei sistemi del tema natale', () => {
    expect(SISTEMI).not.toContain('oraria');
  });

  it('vieta di ricalcolare e di aggiungere dati', () => {
    expect(testo).toContain('non ricalcolarlo, non correggerlo');
    expect(testo).toContain('deve poggiare su un dato presente');
  });

  it('chiede il registro attribuito, non affermazioni proprie', () => {
    expect(testo).toContain('Secondo il metodo di Lilly la figura indica');
    expect(testo).toContain('non tu e non il programma');
  });

  it("porta l'avviso del footer invece di un rifiuto", () => {
    expect(testo).toContain('in nessun caso sostituisce il parere di');
    expect(testo).toContain('professionisti per questioni mediche, legali, finanziarie o altro');
    expect(testo).toContain('giudicala come le altre');
    expect(testo).not.toContain('non giudicarla');
  });

  it('lascia al lettore il tempo, come stima e col metodo di Lilly', () => {
    expect(testo).toContain('Il motore non converte i gradi in giorni');
    expect(testo).toContain('non presentarli come tali');
  });

  it("dice come rispondere sulla validità dell'astrologia", () => {
    expect(testo).toContain('non ha fondamento scientifico');
  });

  it('mette la domanda fra le istruzioni e la figura', () => {
    const composto = letturaOrariaDaIncollare('  Otterrò il lavoro? ', 'TEMA ORARIO (LILLY) — casa 10');
    const istruzioni = composto.indexOf('Il registro è attribuito');
    const domanda = composto.indexOf('«Otterrò il lavoro?»');
    const figura = composto.indexOf('TEMA ORARIO (LILLY)');
    expect(istruzioni).toBeGreaterThan(-1);
    expect(domanda).toBeGreaterThan(istruzioni);
    expect(figura).toBeGreaterThan(domanda);
    expect(composto).not.toContain('Tema calcolato da dodicisegni');
  });
});

describe('i collegamenti', () => {
  const COLLEGAMENTI: Collegamenti = {
    versione: '0.47.1',
    pagina: 'https://esempio.it/natale?date=1985-09-20',
    dati: 'https://esempio.it/api/chart?date=1985-09-20',
    immagini: [
      { nome: 'La ruota', url: 'https://esempio.it/api/chart/wheel?date=1985-09-20&format=png' },
      { nome: 'La figura di Lilly', url: 'https://esempio.it/api/chart/figura?date=1985-09-20&format=png' },
    ],
  };
  const scorrevole = (testo: string): string => testo.replace(/\s+/g, ' ');

  it('non compaiono senza un indirizzo', () => {
    // La versione da sola non dice da dove vengano i dati: niente blocco.
    expect(bloccoCollegamenti(undefined)).toBe('');
    expect(bloccoCollegamenti({})).toBe('');
    expect(bloccoCollegamenti({ versione: '0.47.1', immagini: [] })).toBe('');
    expect(letturaDaIncollare(TEMA)).not.toContain('DA DOVE VENGONO');
    expect(letturaOrariaDaIncollare('Tornerà?', TEMA)).not.toContain('DA DOVE VENGONO');
  });

  it('portano ogni indirizzo e la versione', () => {
    const testo = letturaDaIncollare(TEMA, { collegamenti: COLLEGAMENTI });
    expect(testo).toContain('dodicisegni 0.47.1');
    expect(testo).toContain(`La pagina con lo stesso calcolo: ${COLLEGAMENTI.pagina!}`);
    expect(testo).toContain(`in JSON: ${COLLEGAMENTI.dati!}`);
    for (const immagine of COLLEGAMENTI.immagini!) {
      expect(testo).toContain(`- ${immagine.nome}: ${immagine.url!}`);
    }
  });

  it('stanno dopo le istruzioni e prima dei dati', () => {
    const testo = letturaDaIncollare(TEMA, { collegamenti: COLLEGAMENTI, repository: 'https://esempio.it/src' });
    const blocco = testo.indexOf('DA DOVE VENGONO');
    expect(testo.indexOf('Tema calcolato da')).toBeLessThan(blocco);
    expect(blocco).toBeLessThan(testo.indexOf('TEMA NATALE'));

    const oraria = letturaOrariaDaIncollare('Tornerà?', TEMA, { collegamenti: COLLEGAMENTI });
    expect(oraria.indexOf(ORARIA)).toBeLessThan(oraria.indexOf('DA DOVE VENGONO'));
    expect(oraria.indexOf('DA DOVE VENGONO')).toBeLessThan(oraria.indexOf('LA DOMANDA'));
  });

  it('dicono che le immagini non sostituiscono la tabella', () => {
    // Un disegno non porta le avvertenze: un documento fatto di sole
    // immagini le perderebbe senza dirlo.
    const testo = scorrevole(bloccoCollegamenti(COLLEGAMENTI));
    expect(testo).toContain('non ne portano le avvertenze');
    expect(testo).toContain('fa fede la tabella');
  });

  it("vietano di descrivere un'immagine che non si è aperta", () => {
    const testo = scorrevole(bloccoCollegamenti(COLLEGAMENTI));
    expect(testo).toContain("non descrivere l'immagine a memoria");
    expect(testo).toContain('chiedi di allegare il file');
  });

  it("senza indirizzo, l'immagine è allegata e non c'è niente da scaricare", () => {
    const testo = scorrevole(bloccoCollegamenti({ immagini: [{ nome: 'La ruota' }] }));
    expect(testo).toContain('- La ruota: allegata a questo messaggio');
    expect(testo).toContain('non ne portano le avvertenze');
    expect(testo).not.toContain('scaricale');
  });

  it('con più rotte, una riga per tavola', () => {
    const dati = [
      { nome: 'La sinastria', url: 'https://esempio.it/api/synastry?date=1985-09-20' },
      { nome: 'Il composito', url: 'https://esempio.it/api/composite?date=1985-09-20' },
    ];
    const testo = bloccoCollegamenti({ dati });
    expect(testo).toContain('Gli stessi dati, in JSON, una tavola per indirizzo:');
    for (const { nome, url } of dati) expect(testo).toContain(`- ${nome}: ${url}`);
    expect(bloccoCollegamenti({ versione: '0.58.0', dati: [] })).toBe('');
  });

  it("l'avvertenza sulle immagini non c'è senza immagini", () => {
    const testo = bloccoCollegamenti({ pagina: COLLEGAMENTI.pagina! });
    expect(testo).toContain('DA DOVE VENGONO');
    expect(testo).not.toContain('PNG');
    expect(testo).not.toContain('avvertenze');
  });
});

/**
 * Il documento delle rivoluzioni: giudica la solare con Lilly e descrive la
 * lunare, e le date le prende solo dalla tavola.
 */
describe('il documento delle rivoluzioni', () => {
  const testo = RIVOLUZIONI.replace(/\s+/g, ' ');

  it('non è uno dei sistemi del tema natale', () => {
    expect(SISTEMI).not.toContain('rivoluzioni');
  });

  it('cita le date solo dalla tavola', () => {
    expect(testo).toContain('Le date si citano solo se la tavola le porta');
    expect(testo).toContain('non convertire gradi in giorni');
    // I due signori di p. 727 hanno ora la loro riga, con le date (voce 81).
    expect(testo).toContain("la riga «Signori dell'anno diviso» dà i due periodi con le date");
    expect(testo).toContain('dille entrambe, senza sceglierne una');
  });

  it('giudica i giorni delle profezioni dirette come Lilly, e solo fin dove arriva lui', () => {
    // Senza queste regole il modello dice da sé che il significato degli
    // incontri non c'è, e poi lo inventa (voce 82).
    expect(testo).toContain('«si giudicano come le direzioni» (p. 720)');
    expect(testo).toContain('«perché Saturno è signore della seconda»');
    expect(testo).toContain('non dà un significato agli antiscia e ai contrantiscia');
    expect(testo).toContain('«non sono di molta validità, o fanno poco»');
    expect(testo).toContain('e non come un giorno fortunato');
  });

  it('giudica le direzioni con le regole e le significazioni di Lilly (voce 83)', () => {
    // Senza, il campo del Sole, della Luna e della Fortuna e il senso di termini
    // e cuspidi il modello li prende a memoria, da un autore qualunque.
    expect(testo).toContain('SIGNIFICAZIONI DELLE DIREZIONI (LILLY, IN SINTESI)');
    for (const luogo of [
      "L'Ascendente (capp. CLVIII-CLIX, pp. 656-668)",
      'Il Medio Cielo (cap. CLX, pp. 668-677)',
      'Il Sole (cap. CLXII, pp. 679-689)',
      'La Luna (cap. CLXIIII, pp. 691-703)',
      'La Parte di Fortuna (cap. CLXV, pp. 703-708)',
    ]) {
      expect(testo).toContain(luogo);
    }
    // La forza (cap. CLVII) e le due direzioni contrarie nello stesso anno.
    expect(testo).toContain('«solo un\'ombra», e niente di fatto');
    expect(testo).toContain('vale quella con cui concordano la figura profezionale o la rivoluzione');
    expect(testo).toContain('«quoad capax» (p. 694)');
    // L'opposizione del Sole a Venere e a Mercurio vuole ottanta o cent'anni di vita (pp. 684 e 686).
    expect(testo).toContain("l'opposizione del Sole a Venere per Lilly non può darsi");
    const disteso = testo.replace(/\s+/g, ' ');
    expect(disteso).toContain("se non si vivono ottant'anni, e si intende il quadrato (p. 684)");
    expect(disteso).toContain("quasi cent'anni (p. 686)");
    // Le condizioni che Lilly mette, rilette sull'immagine (voce 93).
    expect(disteso).toContain('debiti se cade nella seconda (p. 665)');
    expect(disteso).toContain("sotto l'opposizione erano avventati e brevi (p. 674)");
    expect(disteso).toContain('nella figura profezionale ascenda il segno della settima');
    expect(disteso).toContain('se il più forte è il significatore');
    // Le stelle fisse ci sono, ma le tavole non le portano; Nodi e Parte di Fortuna solo nelle primarie.
    expect(disteso).toContain('quindi non dire che un luogo ci arriva');
    expect(disteso).toContain("I Nodi e la Parte di Fortuna stanno fra le direzioni primarie dell'Ascendente e del Medio Cielo");
  });

  it('lascia fuori dalle significazioni delle direzioni le morti e le malattie', () => {
    const direzioni = testo.slice(testo.indexOf("L'Ascendente (capp. CLVIII-CLIX"), testo.indexOf('COME LEGGERE UNA RIVOLUZIONE LUNARE'));
    expect(direzioni.length).toBeGreaterThan(1000);
    expect(direzioni).toContain('Lilly dà un giudizio che qui non c\'è');
    for (const parola of [/mort[ei]\b/i, /febbr/i, /malatti/i, /veleno/i, /uccis/i]) {
      expect(direzioni).not.toMatch(parola);
    }
  });

  it('attribuisce a Lilly con la pagina, e non gli attribuisce altro', () => {
    expect(testo).toContain('Secondo Lilly questa rivoluzione indica');
    expect(testo).toContain('non attribuirlo a Lilly');
    for (const pagina of ['p. 736', 'p. 737', 'p. 726', 'pp. 729-730', 'pp. 731-732', 'pp. 732-733', 'pp. 738-741', 'p. 719', 'p. 724', 'p. 652', 'pp. 654-655', 'p. 708']) {
      expect(testo).toContain(pagina);
    }
  });

  it('conta le case dei luoghi profetti come i capitoli di Lilly', () => {
    expect(testo).toContain('Il segno del Medio Cielo o del Sole nel radix cade');
    expect(testo).toContain('Il segno della Parte di Fortuna o della seconda nel radix cade');
    expect(testo).toContain('p. 815');
    expect(testo).not.toContain('Medio Cielo o il Sole profetti arrivano');
  });

  it('legge i significatori del radix dove stanno nella rivoluzione (pp. 737 e 783)', () => {
    expect(testo).toContain('Le righe «Signore della N del radix»');
    expect(testo).toContain('p. 783');
    expect(testo).not.toContain('radicale nella casa N della rivoluzione');
  });

  it('lega i segni cattivi di p. 719 a una direzione infelice, non all\'anno', () => {
    expect(testo).toContain('Se è in corso una direzione infelice');
    expect(testo).not.toContain("Per lui l'anno è cattivo se");
  });

  it('manda alle sezioni della tavola invece di farle ricavare', () => {
    expect(testo).toContain('FORTUNA DI LILLY');
    expect(testo).toContain('IL RADIX NELLA RIVOLUZIONE');
    expect(testo).toContain('I PIANETI SUI LUOGHI RADICALI');
    expect(testo).toContain('CONDIZIONI (LILLY)');
    expect(testo).toContain("Lilly non dà un'orbita");
  });

  it('lascia la lunare descrittiva, senza un giudizio attribuito', () => {
    // Il giudizio di Morin non è letto: senza questa riga il modello lo
    // ricostruirebbe a memoria, o applicherebbe Lilly a un mese.
    expect(testo).toContain('COME LEGGERE UNA RIVOLUZIONE LUNARE');
    expect(testo).toContain('Non attribuire il giudizio né a Morin né a Lilly');
    expect(testo).toContain('mai deterministico');
  });

  it('non annuncia morti né malattie, nemmeno attribuite', () => {
    expect(testo).toContain('Non annunciare la morte di nessuno');
    expect(testo).toContain('non nominare malattie');
    expect(testo).toContain('lasciale fuori, sono una diagnosi');
  });

  it('tiene Valente separato da Lilly', () => {
    expect(testo).toContain('non mescolarla a Lilly');
  });

  it("porta le direzioni dell'anno e dice come pesano i giorni (voce 83)", () => {
    expect(testo).toContain("DIREZIONI PRIMARIE DELL'ANNO");
    expect(testo).toContain('ed è massima all\'inizio e cala poco a poco (p. 720)');
    expect(testo).toContain('Placido non è di Lilly');
    expect(testo).toContain('non sceglierne una tu');
    expect(testo).toContain('i giorni delle direzioni dell\'anno nelle loro misure');
    expect(testo).not.toContain('le direzioni primarie non ci sono');
    expect(testo).not.toContain('Le direzioni primarie non sono in queste tavole');
  });

  it('mette le direzioni dell\'anno dopo le profezioni', () => {
    const composto = letturaRivoluzioneDaIncollare({
      natale: 'TEMA NATALE',
      rivoluzione: 'RIVOLUZIONE SOLARE',
      profezioni: 'PROFEZIONI —',
      direzioni: "DIREZIONI PRIMARIE DELL'ANNO (LILLY) —",
    });
    expect(composto.indexOf("DIREZIONI PRIMARIE DELL'ANNO (LILLY) —")).toBeGreaterThan(composto.indexOf('PROFEZIONI —'));
    expect(composto.endsWith("DIREZIONI PRIMARIE DELL'ANNO (LILLY) —\n")).toBe(true);
  });

  it('mette il tema natale prima della rivoluzione, e le profezioni in fondo', () => {
    const composto = letturaRivoluzioneDaIncollare({
      natale: 'TEMA NATALE — 1985-09-20',
      rivoluzione: 'RIVOLUZIONE SOLARE — 2026-09-20',
      profezioni: 'PROFEZIONI — 2026-09-21',
    });
    const istruzioni = composto.indexOf('Il registro è attribuito');
    const natale = composto.indexOf('TEMA NATALE');
    const rivoluzione = composto.indexOf('RIVOLUZIONE SOLARE —');
    const profezioni = composto.indexOf('PROFEZIONI —');
    expect(istruzioni).toBeGreaterThan(-1);
    expect(natale).toBeGreaterThan(istruzioni);
    expect(rivoluzione).toBeGreaterThan(natale);
    expect(profezioni).toBeGreaterThan(rivoluzione);
    expect(composto).not.toContain('Tavole calcolate da dodicisegni');
  });

  it('senza profezioni, la lunare, non lascia un vuoto', () => {
    const composto = letturaRivoluzioneDaIncollare({ natale: 'TEMA NATALE', rivoluzione: 'RIVOLUZIONE LUNARE' });
    expect(composto.endsWith('RIVOLUZIONE LUNARE\n')).toBe(true);
  });

  it('porta la provenienza e i collegamenti fra le istruzioni e le tavole', () => {
    const composto = letturaRivoluzioneDaIncollare(
      { natale: 'TEMA NATALE', rivoluzione: 'RIVOLUZIONE SOLARE' },
      { repository: 'https://esempio.it/src', collegamenti: { dati: 'https://esempio.it/api/returns?kind=solare' } },
    );
    expect(composto.indexOf(RIVOLUZIONI)).toBeLessThan(composto.indexOf('Tavole calcolate da'));
    expect(composto.indexOf('DA DOVE VENGONO')).toBeLessThan(composto.indexOf('TEMA NATALE'));
  });
});

describe('il documento delle rivoluzioni di Morin (voci 84 e 80)', () => {
  const testo = RIVOLUZIONI_MORIN.replace(/\s+/g, ' ');

  it('giudica nel nome di Morin, con le pagine del libro XXIII', () => {
    expect(testo).toContain('«Secondo Morin questa rivoluzione…»');
    expect(testo).toContain('Non mescolare Lilly né altri autori');
    expect(testo).toContain('«arcanum revolutionum præ cæteris maximum»');
    expect(testo).toContain('la legge 10 (p. 667)');
    expect(testo).toContain('«per se nequit effectum producere, quem genituræ figura non præsignificaverit»');
  });

  it('non porta niente di Lilly: né profezioni, né la sua Fortuna, né CONDIZIONI', () => {
    expect(testo).not.toMatch(/profezion/i);
    expect(testo).not.toContain('CONDIZIONI (LILLY)');
    expect(testo).not.toMatch(/Christian Astrology/);
    // La Fortuna di Lilly è quella di Origano, che Morin rifiuta (p. 607).
    expect(testo).toContain('Morin rifiuta quella che si fa con la Luna e il Sole del radix (p. 607)');
  });

  it('spiega le sue direzioni, e ammette solo le date delle tavole (voce 87)', () => {
    expect(testo).toContain('DIREZIONI PRIMARIE (MORIN)');
    expect(testo).toContain('LE DIREZIONI DELLA RIVOLUZIONE');
    expect(testo).toContain('Se una delle due tavole manca, dillo e non supplirla');
    expect(testo).toContain('Le sole date che puoi dare sono quelle scritte nelle tavole');
    expect(testo).toContain('la sua data dice l\'anno, non il giorno');
    expect(testo).toContain('non sono due conferme');
  });

  it('non calcola il signore della rivoluzione, e lo dice', () => {
    expect(testo).toContain('«Planeta potentior in figura revolutionis»');
    expect(testo).toContain('Il motore il signore della rivoluzione non lo calcola, perché Morin non dà pesi');
  });

  it('dà gli orbi e la combustione di Morin, e non gli fa dire che un combusto è annullato (voce 87, XVI e XVIII)', () => {
    expect(testo).toContain('Sole 18°, Venere 13°, Luna 12°, Giove e Mercurio 8°, Saturno 7°, Marte');
    expect(testo.match(/IL MOTO E IL SOLE/g)).toHaveLength(2);
    expect(testo).toContain('pianeta combusto è annullato');
    expect(testo).toContain('«veloce» Morin non lo misura');
    expect(testo).not.toContain('la soglia è tua');
    expect(testo).not.toContain('non stimarl');
    // Dalla lettura di prova: che cosa non si supplisce.
    expect(testo).toContain('l\'essere libero dai raggi fra le condizioni di uno stato buono (p. 668)');
    expect(testo).toContain('tu non chiamarla orientale né occidentale');
    expect(testo).toContain('La tavola elenca solo i completi');
    expect(testo).not.toContain('la tavola non lo dice');
  });

  it('dà il valore degli aspetti e dei due minori, e vieta il quintile (voce 87, XVI.4 e 10)', () => {
    expect(testo).toContain('di tutti, il quinconce. La congiunzione da sé è indifferente');
    expect(testo).toContain('non agiscono per orbe ma solo entro 2°');
    expect(testo).toContain('Se ha quintile, biquintile,');
    expect(testo).toContain("l'aspetto è il pianeta del radix");
    expect(testo).toContain('uguali a ogni ritorno, e non una novità del periodo');
    expect(testo).not.toContain('non c\'è che valore dia loro');
  });

  it('dà le case e la natura dei pianeti di Morin, con le malattie nella dodicesima (voce 87, XVII e XXI)', () => {
    expect(testo).toContain('LE CASE E LA NATURA DEI PIANETI');
    expect(testo).toContain('la dodicesima le malattie, il carcere');
    expect(testo).toContain('Morin lo dice un errore (p. 389)');
    expect(testo).toContain('benefici Giove e Venere, malefici Saturno e Marte');
    expect(testo).toContain('valgono i LIMITI in fondo');
    expect(testo).toContain('il resto di quella casa in questa lettura non si giudica');
  });

  it('spiega gli aspetti ai cinque luoghi, e che cosa vi si conta due volte (voce 97, XXIII.17 e XVI.14)', () => {
    expect(testo).toContain('gli «aspetti» che il luogo riceve dai pianeti della stessa figura');
    expect(testo).toContain('per la quale però Morin un orbe non lo dice');
    expect(testo).toContain("L'aspetto della Luna alla Fortuna ripete quello del Sole all'Ascendente");
    expect(testo).toContain('se l\'arco supera i 12° della Luna resta scritto solo quello del Sole');
    expect(testo).not.toContain('al giudizio mancano');
  });

  it('dà la natura dei luminari e di Mercurio, le amicizie e gli antisci (voce 97, XIII, XV.14 e XVI.15)', () => {
    expect(testo).toContain('Anche il Sole, la Luna e Mercurio per Morin sono benefici per influenza (libro XIII, p. 295)');
    expect(testo).not.toContain('non attribuirglielo');
    expect(testo).toContain('Amici e nemici (libro XV, p. 348)');
    expect(testo).toContain('Una coppia che qui non c\'è non dirla né amica né nemica');
    expect(testo).toContain('segue sempre la qualità del pianeta');
    expect(testo).toContain("Concorda la direzione di quel pianeta, o un'altra di significato simile o congruo (p. 668)");
  });

  it('rimanda alla triplicità di Morin, e vieta quelle che rifiuta (voce 87, XV.6-9)', () => {
    expect(testo.match(/I LUOGHI PRINCIPALI E I LORO SIGNORI/g)).toHaveLength(4);
    expect(testo).toContain('perciò non assegnarne altre a memoria');
    expect(testo).toContain('L\'ordine «di giorno, di notte, partecipe» non è una graduatoria');
    expect(testo).toContain('quale regola vinca quando si contraddicono Morin non lo dice');
    expect(testo).not.toContain('qui non è calcolata');
    // Dalla lettura di prova: il signore del mese non è quello della Luna.
    expect(testo).toContain('Il «Dominus mensis» è il signore di tutta la rivoluzione lunare (legge 24, p. 669)');
  });

  it('giudica la lunare sotto la solare e il radix, attribuita a Morin', () => {
    expect(testo).toContain('LA RIVOLUZIONE LUNARE');
    expect(testo).toContain('(cap. IX, p. 634)');
    expect(testo).toContain('«Dominus mensis»');
    expect(testo).toContain('LA SOLARE IN CORSO dice quale solare ha aperto l\'anno');
    expect(testo).toContain('chiedi a chi legge dove si trovava in quel giorno');
  });

  it('tiene le condizioni delle leggi, rilette sull\'immagine (voce 93)', () => {
    // Legge 4: a mancare è l'effetto debole con la solare debole, non ogni effetto con una solare debole.
    expect(testo).toContain('promette con forza può compiersi anche con una solare debole');
    // Legge 6: il trigono è bene e il quadrato male, ma non bastano.
    expect(testo).toContain('In trigono è bene per le cose della prima casa, in quadrato male; ma non basta');
    // Legge 13: la casa è quella con lo stesso numero nella rivoluzione.
    expect(testo).toContain('La casa è quella con lo stesso numero nelle due figure');
    // Legge 18: senza direzione, «aut nihil, aut parum efficit».
    expect(testo).toContain('senza direzione è poco o niente (legge 18)');
    // Il luogo radicale viene prima del pianeta mosso (p. 608).
    expect(testo).toContain('quel luogo viene prima, ed è più efficace');
    expect(testo).toContain('meno confusione e più verità (cap. XI, p. 645)');
  });

  it('non annuncia morti, nemmeno quelle che Morin giudica negli esempi', () => {
    expect(testo).toContain('Non annunciare la morte di nessuno, nemmeno attribuita a Morin');
    expect(testo).toContain('non nominare malattie');
  });

  it('si compone con il tema e la rivoluzione, e rifiuta le tavole di Lilly', () => {
    const composto = letturaRivoluzioneDaIncollare(
      { natale: 'TEMA NATALE — 1985-09-20', rivoluzione: 'RIVOLUZIONE LUNARE — 2026-12-11' },
      { scuola: 'morin' },
    );
    expect(composto.startsWith(RIVOLUZIONI_MORIN)).toBe(true);
    expect(composto.indexOf('TEMA NATALE —')).toBeLessThan(composto.indexOf('RIVOLUZIONE LUNARE —'));
    expect(composto.endsWith('RIVOLUZIONE LUNARE — 2026-12-11\n')).toBe(true);
    expect(() =>
      letturaRivoluzioneDaIncollare({ natale: 'T', rivoluzione: 'R', profezioni: 'P' }, { scuola: 'morin' }),
    ).toThrow(/profezioni/);
    expect(() =>
      letturaRivoluzioneDaIncollare(
        { natale: 'T', rivoluzione: 'R', direzioni: "DIREZIONI PRIMARIE DELL'ANNO (LILLY)" },
        { scuola: 'morin' },
      ),
    ).toThrow(/direzioni di Lilly/);
    expect(
      letturaRivoluzioneDaIncollare(
        { natale: 'T', rivoluzione: 'R', direzioni: 'DIREZIONI PRIMARIE (MORIN) — 2026' },
        { scuola: 'morin' },
      ).endsWith('\n\nR\n\nDIREZIONI PRIMARIE (MORIN) — 2026\n'),
    ).toBe(true);
  });

  it('lascia il prompt di Lilly identico quando la scuola non è detta', () => {
    const tavole = { natale: 'TEMA NATALE', rivoluzione: 'RIVOLUZIONE SOLARE' };
    expect(letturaRivoluzioneDaIncollare(tavole, { scuola: 'lilly' })).toBe(letturaRivoluzioneDaIncollare(tavole));
    expect(letturaRivoluzioneDaIncollare(tavole).startsWith(RIVOLUZIONI)).toBe(true);
  });
});

describe("le rivoluzioni senza l'ora di nascita", () => {
  it.each([
    ['Lilly', undefined, ['IL RADIX NELLA RIVOLUZIONE', "il signore dell'anno", 'le direzioni primarie']],
    ['Morin', 'morin' as const, ['CONFRONTO DI MORIN e le direzioni mancano', 'i punti 2, 5, 7, 9 e 10']],
  ])('%s: il documento dice che cosa manca, e di non supplirlo', (_nome, scuola, manca) => {
    const testo = letturaRivoluzioneDaIncollare({ natale: 'N', rivoluzione: 'R' }, scuola ? { scuola } : {});
    const limiti = testo.slice(testo.indexOf('\nLIMITI\n')).replace(/\s+/g, ' ');
    expect(limiti).toContain('«ora ignota»');
    expect(limiti).toContain('non supplirli');
    expect(limiti).toContain('AVVERTENZE');
    for (const voce of manca) expect(limiti).toContain(voce);
  });
});

describe('i collegamenti di una rivoluzione', () => {
  const base = 'date=1985-09-20&time=08%3A40&locationId=3173435&houseSystem=placidus&minorAspects=false';

  it('danno la pagina e i dati, senza disegni', () => {
    const collegamenti = collegamentiRivoluzione(
      'https://esempio.it',
      new URLSearchParams(`${base}&kind=solare&year=2026`),
      '0.51.1',
    );
    expect(collegamenti?.pagina).toBe(`https://esempio.it/rivoluzioni?${base}&kind=solare&year=2026`);
    const url = `https://esempio.it/api/returns?${base}&kind=solare&year=2026`;
    expect(collegamenti?.dati).toMatchObject({ url });
    expect(collegamenti?.immagini).toBeUndefined();
    // La rotta non dà le profezioni né le direzioni che il prompt porta, e il testo lo dice.
    expect(bloccoCollegamenti(collegamenti)).toContain(
      `Il tema natale e la rivoluzione, senza le profezioni e le direzioni, in JSON: ${url}`,
    );
  });

  it('con Morin dicono che la rotta non dà le direzioni della nascita', () => {
    for (const quale of ['kind=solare&year=2026', 'kind=lunare&from=2026-12-01']) {
      const parametri = new URLSearchParams(`${base}&${quale}&returnSchool=morin`);
      expect(bloccoCollegamenti(collegamentiRivoluzione('https://esempio.it', parametri, 'x')), quale).toContain(
        'Il tema natale e la rivoluzione, senza le direzioni della nascita, in JSON',
      );
    }
  });

  it('dicono «gli stessi dati» dove la rotta li dà tutti: con la lunare', () => {
    for (const quale of ['kind=lunare&from=2026-12-01']) {
      const url = `https://esempio.it/api/returns?${base}&${quale}`;
      const collegamenti = collegamentiRivoluzione('https://esempio.it', new URLSearchParams(`${base}&${quale}`), 'x');
      expect(bloccoCollegamenti(collegamenti), quale).toContain(`Gli stessi dati, in JSON: ${url}`);
    }
  });

  it('vogliono il ritorno fissato: un anno per la solare, un giorno per la lunare', () => {
    expect(collegamentiRivoluzione('https://esempio.it', new URLSearchParams(`${base}&kind=solare`), 'x')).toBeUndefined();
    expect(
      collegamentiRivoluzione('https://esempio.it', new URLSearchParams(`${base}&kind=lunare&year=2026`), 'x'),
    ).toBeUndefined();
    expect(
      collegamentiRivoluzione('https://esempio.it', new URLSearchParams(`${base}&kind=lunare&from=2026-12-01`), 'x')?.dati,
    ).toContain('from=2026-12-01');
  });

  it('non ci sono da una rete di casa', () => {
    expect(
      collegamentiRivoluzione('http://localhost:5173', new URLSearchParams(`${base}&kind=solare&year=2026`), 'x'),
    ).toBeUndefined();
  });
});

describe('il documento delle relazioni', () => {
  const testo = RELAZIONI.replace(/\s+/g, ' ');

  it('non è uno dei sistemi del tema natale', () => {
    expect(SISTEMI).not.toContain('relazioni');
  });

  it('tiene separate le tre scuole, ciascuna col suo autore e le sue pagine', () => {
    expect(testo).toContain('LE TRE SCUOLE STANNO SEPARATE');
    expect(testo).toContain('non fondere le tre in un giudizio solo');
    for (const sezione of ['TOLOMEO', 'DAVISON: LA SINASTRIA', 'DAVISON: IL TEMA DI RELAZIONE', 'HAND: IL COMPOSITO']) {
      expect(RELAZIONI).toContain(`\n\n${sezione}\n\n`);
    }
    expect(testo).toContain('IV.5, pp. 397-399');
    expect(testo).toContain('I suoi nove passi (pp. 33-37)');
    expect(testo).toContain("L'ordine che Davison segue nel suo esempio guidato (pp. 297-299)");
  });

  it('non dà un punteggio di compatibilità né un verdetto', () => {
    // La decisione delle Relazioni: il motore non ne calcola, e nessuno dei tre
    // autori ne dà uno (Davison, pp. 45, 49, 317).
    expect(testo).toContain('non dare un punteggio, una percentuale, un voto o una scala di compatibilità');
    expect(testo).toContain('lasciando sempre la decisione finale alla coppia (p. 317)');
    expect(testo).toContain('non consigliare a nessuno di sposarsi, di restare o di lasciarsi');
  });

  it('non attribuisce agli autori i cataloghi che non riassume', () => {
    expect(testo).toContain('in cataloghi che qui non sono riassunti: non citarli a memoria');
  });

  it('tiene le condizioni degli autori, e non solo le conclusioni (voce 93)', () => {
    // Tolomeo, p. 399: il testimone vale secondo come stanno i luminari fra loro.
    expect(testo).toContain('Coi luminari in disarmonia, i benefici non lasciano che si sciolga del tutto');
    // Davison, pp. 95-97.
    expect(testo).toContain('quando l\'aspetto è fra loro, possono portare tensione');
    expect(testo).toContain('non stia in quadrato ai due capi (p. 96)');
    // Hand, pp. 31-32 e 34-35.
    expect(testo).toContain("di non avere un'opinione ferma sul loro uso (p. 31)");
    expect(testo).toContain('(Saturno, Urano, Nettuno e Plutone)');
    expect(testo).toContain("per l'amicizia l'undicesima e la quinta (pp. 34-35)");
  });

  it("porta l'amicizia di Tolomeo con le sue condizioni, e dice che cosa manca (voce 96)", () => {
    expect(testo).toContain("L'AMICIZIA E L'INIMICIZIA (per segno): Tetrabiblos IV.7, pp. 413-417");
    expect(testo).toContain('quando sono almeno tre su quattro: se non lo dicono, quella regola non scatta');
    expect(testo).toContain('non è quella scritta nel tema natale');
    expect(testo).toContain('(pp. 417-421) non sono calcolati: non dedurli');
    expect(testo).toContain("non dire a nessuno che l'altro gli è nemico");
  });

  it('dice che le orbite cambiate non sono più di Davison', () => {
    expect(testo).toContain('se non dice «dentro Davison», chi consulta le ha cambiate');
    expect(testo).toContain('non sono suoi');
  });

  it('non presume chi è il marito, né il tipo di rapporto', () => {
    expect(testo).toContain('chi è chi lo dice chi scrive');
    expect(testo).toContain('chiediglielo invece di presumere un rapporto d\'amore');
    expect(testo).toContain("Non dedurre l'orientamento affettivo, il genere o il tipo di rapporto");
  });

  it('vieta i contatti e le date che nessuna tavola porta', () => {
    expect(testo).toContain('un aspetto che nessuna tavola porta non è un dato');
    expect(testo).toContain('Non dire quando qualcosa accadrà');
  });

  it('mette le istruzioni, poi i due temi, poi le tre scuole', () => {
    const composto = letturaRelazioneDaIncollare(
      { primo: 'TEMA A', secondo: 'TEMA B', sinastria: 'SINASTRIA X', composito: 'COMPOSITO Y', davison: 'DAVISON Z' },
      { repository: 'https://esempio.it/src' },
    );
    const indici = ['Il registro è attribuito', 'https://esempio.it/src', 'PRIMA NASCITA (I)\nTEMA A', 'SECONDA NASCITA (II)\nTEMA B', 'SINASTRIA X', 'COMPOSITO Y', 'DAVISON Z'].map(
      (voce) => composto.indexOf(voce),
    );
    expect(indici.every((indice) => indice > -1)).toBe(true);
    expect([...indici].sort((a, b) => a - b)).toEqual(indici);
  });
});

describe('il documento dei transiti', () => {
  const testo = TRANSITI.replace(/\s+/g, ' ');

  it('non è uno dei sistemi del tema natale', () => {
    expect(SISTEMI).not.toContain('transiti');
  });

  it('cita le date solo dalla tavola', () => {
    expect(testo).toContain('Le date si citano solo se la tavola le porta');
    expect(testo).toContain('non convertire gradi in giorni');
    expect(testo).toContain('non calcolarlo');
  });

  it('tiene separati i due autori, con le pagine', () => {
    expect(testo).toContain('Gli autori sono due, e restano separati');
    expect(RELAZIONI).not.toBe(TRANSITI);
    for (const sezione of ["HAND: CHE COS'È UN TRANSITO", 'HAND: FACILI E DIFFICILI', 'HAND: IL TEMPO', "LILLY: I TRANSITI DELL'ANNO"]) {
      expect(TRANSITI).toContain(`\n\n${sezione}\n\n`);
    }
    expect(testo).toContain('(cap. CLXXIIII, p. 741)');
  });

  it("dice che l'orbita della tavola non è di Hand", () => {
    // Rule 2, p. 24: a rigore un'orbita non esiste; il grado del motore viene
    // da Astrodienst.
    expect(testo).toContain("a rigore un'orbita non esiste (Rule 2, p. 24)");
    expect(testo).toContain('non la durata di un effetto');
    // Il solo grado del libro è la soglia di un calendario in vendita (p. 7).
    expect(testo).toContain('Un grado compare solo a p. 7');
  });

  it('tiene le condizioni di Hand sui facili e sulle eccezioni ai lenti', () => {
    // Pp. 12-13: l'elenco dei facili vale per sestili e trigoni, salvo le
    // cinque coppie segnate «all transits».
    expect(testo).toContain('Per qualunque aspetto: Sole-Venere, Sole-Giove, Luna-Venere, Luna-Giove, Venere-Giove.');
    expect(testo).toContain('Solo per sestile e trigono: Sole-Luna, Sole-Mercurio, Venere-Marte, Marte-Giove');
    // P. 27: aspetti fra loro (Rule 5), lo stesso aspetto minore (Rule 6).
    expect(testo).toContain('in aspetto fra loro e insieme toccano un pianeta natale (Rule 5, p. 27)');
    expect(testo).toContain('con lo stesso aspetto minore');
  });

  it('estende Giove e Venere a tutte le cuspidi, come Lilly', () => {
    // P. 741: «and so doe in all the rest of the houses».
    expect(testo).toContain('per tutte le altre case, ciascuna con le sue cose');
    expect(testo).toContain('per due o tre giorni');
    expect(testo).not.toContain('nella sua regola non c');
  });

  it('non attribuisce a Hand il catalogo che non riassume', () => {
    expect(testo).toContain('quel catalogo qui non è riassunto. Non citarlo a memoria');
    expect(testo).toContain('Hand non tratta i Nodi in transito');
  });

  it('descrive i giorni di Lilly senza farne giorni fortunati', () => {
    expect(testo).toContain('Non come un giorno fortunato o sfortunato');
    expect(testo).toContain('Oltre questi casi non estendere');
  });

  it('mette le istruzioni, poi il tema, poi le tavole del periodo', () => {
    const composto = letturaTransitiDaIncollare(
      { natale: 'TEMA X', transiti: 'QUADRO Y', passaggi: 'PASSAGGI Z' },
      { repository: 'https://esempio.it/src' },
    );
    const indici = ['Il registro è attribuito', 'https://esempio.it/src', '\n\nTEMA X', '\n\nQUADRO Y', '\n\nPASSAGGI Z'].map((voce) =>
      composto.indexOf(voce),
    );
    expect(indici.every((indice) => indice > -1)).toBe(true);
    expect([...indici].sort((a, b) => a - b)).toEqual(indici);
    expect(letturaTransitiDaIncollare({ natale: 'TEMA X', attivi: 'ATTIVI W' })).toContain('TEMA X\n\nATTIVI W\n');
  });

  it('porta gli indirizzi fra la provenienza e il tema (voce 85)', () => {
    const base = 'date=1985-09-20&time=08:40&latitude=45&longitude=7&timezone=Europe/Rome';
    const collegamenti = collegamentiTransiti(
      'https://esempio.it',
      {
        natale: new URLSearchParams(base),
        quadro: new URLSearchParams(`${base}&transitDate=2026-12-13&locationId=1`),
      },
      '0.58.0',
    )!;
    const composto = letturaTransitiDaIncollare(
      { natale: 'TEMA X', transiti: 'QUADRO Y' },
      { repository: 'https://esempio.it/src', collegamenti },
    );
    const indici = ['https://esempio.it/src', 'DA DOVE VENGONO', 'https://esempio.it/transiti?', '- La bi-ruota: ', '\n\nTEMA X'].map(
      (voce) => composto.indexOf(voce),
    );
    expect(indici.every((indice) => indice > -1)).toBe(true);
    expect([...indici].sort((a, b) => a - b)).toEqual(indici);
  });
});

describe('i collegamenti di una relazione', () => {
  it('stanno fra la provenienza e i due temi, una rotta per tavola', () => {
    const p = (q: string): URLSearchParams => new URLSearchParams(q);
    const collegamenti = collegamentiRelazione(
      'https://esempio.it',
      { primo: p('date=1'), secondo: p('date=2'), sinastria: p('s=1'), composito: p('c=1'), davison: p('d=1') },
      '0.58.0',
    )!;
    const composto = letturaRelazioneDaIncollare(
      { primo: 'TEMA A', secondo: 'TEMA B', sinastria: 'S', composito: 'C', davison: 'D' },
      { repository: 'https://esempio.it/src', collegamenti },
    );
    const indici = [
      'https://esempio.it/src',
      'DA DOVE VENGONO',
      '- Il tema della prima nascita (I): https://esempio.it/api/chart?date=1',
      '- Il tema di Davison: https://esempio.it/api/davison?d=1',
      '- La bi-ruota della sinastria, I al centro (un disegno di dodicisegni, non di Davison): https://esempio.it/api/synastry/wheel?s=1&format=png&width=1200',
      '- La ruota del composito, come la disegna Hand: https://esempio.it/api/composite/wheel?c=1&format=png',
      '- La ruota del tema di Davison: https://esempio.it/api/davison/wheel?d=1&format=png',
      'PRIMA NASCITA (I)\nTEMA A',
    ].map((voce) => composto.indexOf(voce));
    expect(indici.every((indice) => indice > -1)).toBe(true);
    expect([...indici].sort((a, b) => a - b)).toEqual(indici);
    expect(composto).not.toContain('La pagina con lo stesso calcolo');
    expect(composto).toContain('per i dati fa fede la tabella');
  });
});
