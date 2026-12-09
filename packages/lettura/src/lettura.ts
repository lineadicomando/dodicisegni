/**
 * Il tema pronto da consegnare a chi lo interpreta.
 *
 * dodicisegni calcola e non interpreta: il significato è di chi consuma.
 * Questo pacchetto non tocca quella divisione, la rende praticabile — mette
 * insieme i dati già calcolati e le istruzioni per leggerli, e lascia
 * l'interpretazione fuori di qui, in un programma che sceglie chi legge.
 *
 * Sta fuori sia da `core` sia da `apps/web` per la stessa ragione di
 * `@dodicisegni/ruota`: **non è né calcolo né interfaccia**, ed è voluto da
 * tutte le superfici — la pagina che lo copia negli appunti, la riga di comando
 * che lo stampa, il server MCP che lo offre come prompt.
 *
 * Da `core` non dipende affatto, e qui costa meno che al disegno: riceve il
 * tema **già impaginato**, cioè una stringa, e non ha modo di calcolarne uno.
 * A produrla è `format.ts` di `core`, ed è la stessa tabella che leggono gli
 * agenti — riformattarla qui la farebbe divergere da quella.
 */

import { JYOTISHA } from './jyotisha.js';
import { ORARIA } from './oraria.js';
import { TROPICALE } from './tropicale.js';

/**
 * Il sistema astrologico in cui il tema è scritto, che decide quale documento
 * di istruzioni lo accompagni.
 *
 * Due, e **non si estendono: si affiancano**. Un tema vedico ha un altro centro
 * — la Luna e il lagna, non il Sole — altri domicili, aspetti che non sono
 * orbite e un impianto temporale che in occidente non ha corrispettivo. Le
 * istruzioni tropicali applicate a quei dati non danno un errore, danno un
 * ibrido plausibile, che è peggio.
 */
export type Sistema = 'tropicale' | 'jyotisha';

const DOCUMENTI: Readonly<Record<Sistema, string>> = {
  tropicale: TROPICALE,
  jyotisha: JYOTISHA,
};

/**
 * I sistemi ammessi, ricavati dai documenti che esistono davvero.
 *
 * Serve a chi deve rifiutare un parametro sconosciuto invece di ricondurlo al
 * predefinito, e alla prova che ogni documento — non solo il primo — porti i
 * divieti che deve portare.
 */
export const SISTEMI: readonly Sistema[] = Object.keys(DOCUMENTI) as Sistema[];

/** Il documento di istruzioni di un sistema, senza nessun tema attaccato. */
export function istruzioniDi(sistema: Sistema = 'tropicale'): string {
  return DOCUMENTI[sistema];
}

export interface OpzioniLettura {
  /** Quale documento di istruzioni. Default: `tropicale`. */
  sistema?: Sistema;
  /**
   * URL pubblico del sorgente, per la riga di provenienza.
   *
   * Senza default apposta: questo pacchetto non può sapere da dove sia servita
   * la copia che sta girando, e l'AGPL obbliga a offrire **quel** sorgente, non
   * quello di chi ha scritto il programma. Omesso, la riga non compare — un
   * indirizzo promesso e non dato è peggio del silenzio.
   */
  repository?: string;
  /**
   * Da dove vengono i dati, per chi li vuole riaprire o disegnare.
   *
   * Anche questo senza default, e per una ragione in più del repository: gli
   * indirizzi portano data, ora e luogo, e solo chi li ha calcolati sa se
   * sono raggiungibili da fuori. Omesso, o senza nessun indirizzo, il blocco
   * non compare.
   */
  collegamenti?: Collegamenti;
}

/** Un'immagine dei dati: il suo nome, e dove scaricarla. */
export interface Immagine {
  /** Come la si chiama nel testo, es. «La ruota». */
  nome: string;
  /**
   * L'indirizzo del PNG. Omesso, l'immagine è allegata al messaggio stesso,
   * come fa il server MCP, che non ha un indirizzo da dare.
   */
  url?: string;
}

/**
 * Gli indirizzi della richiesta che ha prodotto la tabella.
 *
 * Indirizzi e non immagini incorporate: questo pacchetto produce testo, e
 * un testo da incollare non porta un file. Se l'agente che lo riceve li apra
 * davvero dipende da lui, ed è per questo che il blocco dice anche che cosa
 * fare quando non può.
 */
export interface Collegamenti {
  /** La versione di dodicisegni che ha calcolato la tabella. */
  versione?: string;
  /** La pagina che rifà lo stesso calcolo. */
  pagina?: string;
  /** La rotta che dà gli stessi dati, in JSON. */
  dati?: string;
  /** I disegni degli stessi dati. */
  immagini?: readonly Immagine[];
}

/**
 * Il blocco dei collegamenti, o niente.
 *
 * Fra la provenienza e la tabella: dopo le istruzioni, perché dice che cosa
 * fare delle immagini, e prima dei dati, perché ne è la fonte.
 *
 * L'avvertenza sulle immagini c'è sempre quando c'è un'immagine: un disegno
 * non porta le avvertenze del calcolo, e un agente che lo mettesse in un
 * documento al posto della tabella le perderebbe senza saperlo. E un agente
 * che non può scaricarle non deve descriverle: le inventerebbe.
 */
export function bloccoCollegamenti(collegamenti: Collegamenti | undefined): string {
  if (!collegamenti) return '';
  const { versione, pagina, dati } = collegamenti;
  const immagini = collegamenti.immagini ?? [];
  if (!pagina && !dati && immagini.length === 0) return '';

  const righe = ['DA DOVE VENGONO QUESTI DATI'];
  if (versione) righe.push(`Calcolati da dodicisegni ${versione}.`);
  if (pagina) righe.push(`La pagina con lo stesso calcolo: ${pagina}`);
  if (dati) righe.push(`Gli stessi dati, in JSON: ${dati}`);

  if (immagini.length > 0) {
    righe.push('', 'Le immagini, in PNG:');
    for (const immagine of immagini) {
      righe.push(`- ${immagine.nome}: ${immagine.url ?? 'allegata a questo messaggio'}`);
    }
    righe.push(
      '',
      'Le immagini mostrano le posizioni della tabella qui sotto, ma non ne portano le ' +
        'avvertenze: per i dati fa fede la tabella, e un documento che riporta le immagini ' +
        'riporta anche quella.',
    );
    if (immagini.some((immagine) => immagine.url)) {
      righe.push(
        'Se chi scrive vuole vederle, o metterle in un documento, scaricale da questi ' +
          "indirizzi. Se non puoi aprire un indirizzo, non descrivere l'immagine a memoria: " +
          "dai l'indirizzo, oppure chiedi di allegare il file. Gli indirizzi ricalcolano con " +
          'la versione in rete quando li apri: se una posizione non coincide, fa fede la tabella.',
      );
    }
  }

  return `\n\n${righe.join('\n')}`;
}

/**
 * Le istruzioni e il tema, in quest'ordine.
 *
 * L'ordine non è indifferente: chi legge incontra prima che cosa farne e poi i
 * dati, e un modello che trovasse la tabella per prima comincerebbe a
 * interpretarla mentre ancora non sa che cosa non deve fare.
 *
 * In fondo, la provenienza. Questo testo è fatto per essere portato altrove, e
 * altrove nessuno sa da dove vengano i numeri: la riga dice quale programma li
 * ha calcolati.
 */
export function letturaDaIncollare(tema: string, opzioni: OpzioniLettura = {}): string {
  const istruzioni = istruzioniDi(opzioni.sistema);
  const provenienza = opzioni.repository
    ? `\n\nTema calcolato da dodicisegni, con le effemeridi Swiss Ephemeris: ${opzioni.repository}`
    : '';

  return `${istruzioni}${provenienza}${bloccoCollegamenti(opzioni.collegamenti)}\n\n${tema}\n`;
}

/**
 * Le istruzioni dell'oraria, la domanda e la figura, in quest'ordine.
 *
 * La domanda sta fra le istruzioni e la figura perché senza non si legge
 * niente: la stessa figura risponde a «otterrò il lavoro?» e a «tornerà?»
 * con significatori diversi, e chi legge deve sapere quale delle due gli è
 * stata posta. Sta fra virgolette, così com'è stata scritta.
 */
export function letturaOrariaDaIncollare(
  domanda: string,
  figura: string,
  opzioni: Pick<OpzioniLettura, 'repository' | 'collegamenti'> = {},
): string {
  const provenienza = opzioni.repository
    ? `\n\nTema calcolato da dodicisegni, con le effemeridi Swiss Ephemeris: ${opzioni.repository}`
    : '';
  const collegamenti = bloccoCollegamenti(opzioni.collegamenti);
  return `${ORARIA}${provenienza}${collegamenti}\n\nLA DOMANDA\n«${domanda.trim()}»\n\n${figura}\n`;
}
