import { describe, expect, it } from 'vitest';
import {
  bloccoCollegamenti,
  istruzioniDi,
  letturaDaIncollare,
  letturaOrariaDaIncollare,
  SISTEMI,
  type Collegamenti,
} from '../src/lettura.js';
import { ORARIA } from '../src/oraria.js';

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
  const scorrevole = (sistema: (typeof SISTEMI)[number]): string =>
    istruzioniDi(sistema).replace(/\s+/g, ' ');

  it.each([...SISTEMI])('%s vieta di ricalcolare i dati', (sistema) => {
    expect(scorrevole(sistema)).toContain('ricalcolarlo e non correggerlo');
  });

  it.each([...SISTEMI])('%s vieta di sostituirsi a un professionista', (sistema) => {
    const testo = scorrevole(sistema);
    expect(testo).toMatch(/medic/i);
    expect(testo).toMatch(/legali|legale/i);
    expect(testo).toMatch(/finanziari/i);
    expect(testo).toContain('nessuna sostituzione di chi quel mestiere lo fa');
  });

  it.each([...SISTEMI])("%s porta l'avviso del footer", (sistema) => {
    expect(scorrevole(sistema)).toContain(
      'in nessun caso sostituisce il parere di professionisti per questioni mediche, legali, finanziarie o altro',
    );
  });

  it.each([...SISTEMI])('%s vieta il linguaggio deterministico', (sistema) => {
    const testo = scorrevole(sistema);
    expect(testo).toContain('mai deterministico');
    expect(testo).toContain('Niente previsioni datate');
  });

  it.each([...SISTEMI])('%s tiene ogni affermazione su un dato presente', (sistema) => {
    expect(scorrevole(sistema)).toContain('deve poggiare su un dato presente');
  });

  it.each([...SISTEMI])("%s dice come rispondere sulla validità dell'astrologia", (sistema) => {
    // È la domanda che arriva sempre, e un modello lasciato solo la risolve
    // difendendo l'astrologia o liquidandola: entrambe fuori mandato.
    expect(scorrevole(sistema)).toContain('non ha fondamento scientifico');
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

  it("l'avvertenza sulle immagini non c'è senza immagini", () => {
    const testo = bloccoCollegamenti({ pagina: COLLEGAMENTI.pagina! });
    expect(testo).toContain('DA DOVE VENGONO');
    expect(testo).not.toContain('PNG');
    expect(testo).not.toContain('avvertenze');
  });
});
