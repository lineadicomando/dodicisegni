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
import { RELAZIONI } from './relazioni.js';
import { RIVOLUZIONI } from './rivoluzioni.js';
import { RIVOLUZIONI_MORIN } from './rivoluzioni-morin.js';
import { TRANSITI } from './transiti.js';

// Un documento per sistema (qui sotto) o per tecnica: l'oraria legge una
// domanda, le rivoluzioni un anno, le relazioni due nascite e i transiti un
// periodo, e per questo non sono valori di `Sistema`, ma hanno ciascuna la sua
// funzione di composizione in fondo al file.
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

/** Una parte dei dati: il suo nome, e la rotta che la dà in JSON. */
export interface Indirizzo {
  /** Come la si chiama nel testo, es. «La sinastria». */
  nome: string;
  url: string;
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
  /**
   * La rotta che dà gli stessi dati, in JSON; oppure una rotta per tavola,
   * quando le tavole del prompt vengono da rotte diverse (le relazioni, i
   * transiti). Un indirizzo solo col suo nome quando non dà tutte le tavole:
   * «gli stessi dati» sarebbe falso.
   */
  dati?: string | Indirizzo | readonly Indirizzo[];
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
  const unico =
    typeof dati === 'string'
      ? { nome: 'Gli stessi dati', url: dati }
      : dati !== undefined && 'url' in dati
        ? dati
        : undefined;
  const parti = dati === undefined || typeof dati === 'string' || 'url' in dati ? [] : dati;
  if (!pagina && !unico?.url && parti.length === 0 && immagini.length === 0) return '';

  const righe = ['DA DOVE VENGONO QUESTI DATI'];
  if (versione) righe.push(`Calcolati da dodicisegni ${versione}.`);
  if (pagina) righe.push(`La pagina con lo stesso calcolo: ${pagina}`);
  if (unico?.url) righe.push(`${unico.nome}, in JSON: ${unico.url}`);
  if (parti.length > 0) {
    righe.push('Gli stessi dati, in JSON, una tavola per indirizzo:');
    for (const parte of parti) righe.push(`- ${parte.nome}: ${parte.url}`);
  }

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

/** La scuola che giudica una rivoluzione: Lilly, il default, o Morin. */
export type ScuolaRivoluzione = 'lilly' | 'morin';

/** Le tavole di una rivoluzione, già impaginate da `format.ts` di `core`. */
export interface TavoleRivoluzione {
  /** Il tema natale: la rivoluzione si giudica sul radix (Lilly, p. 736). */
  natale: string;
  /** La figura del ritorno, solare o lunare. */
  rivoluzione: string;
  /**
   * Le profezioni dell'anno che la solare apre. Facoltative: la lunare non ne
   * ha, e senza il documento non trova il signore dell'anno, ma lo dice.
   */
  profezioni?: string;
  /**
   * Le direzioni primarie dell'anno, della scuola che giudica: con Lilly di
   * Ascendente e Medio Cielo, con Morin quelle del libro XXII. Con la
   * lunare solo Morin, per la solare in corso; sempre con l'ora di nascita.
   */
  direzioni?: string;
}

/**
 * Le istruzioni delle rivoluzioni e le tavole: il tema natale, la
 * rivoluzione, le profezioni, le direzioni dell'anno.
 *
 * Il tema natale viene prima perché il documento lo chiama radix e lo usa per
 * primo: Lilly giudica la rivoluzione confrontandola con la nascita (p. 736),
 * e il signore dell'anno nelle tre figure (p. 728). Le profezioni in fondo,
 * come sotto la rivoluzione nella pagina.
 */
export function letturaRivoluzioneDaIncollare(
  tavole: TavoleRivoluzione,
  opzioni: Pick<OpzioniLettura, 'repository' | 'collegamenti'> & {
    /**
     * La scuola che giudica: Lilly, il default, oppure Morin (Astrologia
     * Gallica, libro XXIII), che vuole la rivoluzione calcolata col suo
     * confronto, le sue direzioni, e niente profezioni né direzioni di Lilly.
     */
    scuola?: ScuolaRivoluzione;
  } = {},
): string {
  const provenienza = opzioni.repository
    ? `\n\nTavole calcolate da dodicisegni, con le effemeridi Swiss Ephemeris: ${opzioni.repository}`
    : '';
  const collegamenti = bloccoCollegamenti(opzioni.collegamenti);
  const profezioni = tavole.profezioni ? `\n\n${tavole.profezioni}` : '';
  const direzioni = tavole.direzioni ? `\n\n${tavole.direzioni}` : '';
  if (opzioni.scuola === 'morin') {
    if (tavole.profezioni !== undefined || (tavole.direzioni !== undefined && !tavole.direzioni.includes('(MORIN)'))) {
      throw new Error('Morin non usa le profezioni né le direzioni di Lilly: il prompt di Morin non le porta.');
    }
    return `${RIVOLUZIONI_MORIN}${provenienza}${collegamenti}\n\n${tavole.natale}\n\n${tavole.rivoluzione}${direzioni}\n`;
  }
  return `${RIVOLUZIONI}${provenienza}${collegamenti}\n\n${tavole.natale}\n\n${tavole.rivoluzione}${profezioni}${direzioni}\n`;
}

/**
 * Le tavole di una relazione, già impaginate da `format.ts` di `core`: le
 * stesse che la pagina `/relazioni` mostra, più i due temi natali.
 */
export interface TavoleRelazione {
  /** Il tema natale della prima nascita (I). */
  primo: string;
  /** Il tema natale della seconda nascita (II). */
  secondo: string;
  /** La sinastria: Tolomeo e Davison, in due sezioni. */
  sinastria: string;
  /** Il composito dei punti medi di Hand. */
  composito: string;
  /** Il tema di relazione di Davison. */
  davison: string;
}

/**
 * Le istruzioni delle relazioni e le tavole: i due temi, la sinastria, il
 * composito e il tema di Davison.
 *
 * I due temi vengono prima perché la sinastria si legge su di loro: le sue
 * righe dicono quale punto di uno tocca quale punto dell'altro, e senza le
 * nascite intere chi legge non sa che cosa quel punto significhi per
 * ciascuno. Poi le tre scuole, nell'ordine della pagina.
 */
export function letturaRelazioneDaIncollare(
  tavole: TavoleRelazione,
  opzioni: Pick<OpzioniLettura, 'repository' | 'collegamenti'> = {},
): string {
  const provenienza = opzioni.repository
    ? `\n\nTavole calcolate da dodicisegni, con le effemeridi Swiss Ephemeris: ${opzioni.repository}`
    : '';
  const collegamenti = bloccoCollegamenti(opzioni.collegamenti);
  return (
    `${RELAZIONI}${provenienza}${collegamenti}\n\nPRIMA NASCITA (I)\n${tavole.primo}\n\nSECONDA NASCITA (II)\n${tavole.secondo}` +
    `\n\n${tavole.sinastria}\n\n${tavole.composito}\n\n${tavole.davison}\n`
  );
}

/**
 * Le tavole dei transiti, già impaginate da `format.ts` di `core`: il tema
 * natale e almeno una delle tre viste del periodo.
 */
export interface TavoleTransiti {
  /**
   * Il tema natale. La tavola dei transiti nomina solo i punti natali colpiti:
   * senza la nascita intera chi legge non sa che cosa significhino, e lo
   * inventa.
   */
  natale: string;
  /** Il quadro di un istante: i corpi in transito e i loro aspetti al tema. */
  transiti?: string;
  /** Gli istanti esatti di un arco di tempo, con le finestre. */
  passaggi?: string;
  /** I transiti in orbita in un arco di tempo, anche quelli che non si perfezionano. */
  attivi?: string;
}

/**
 * Le istruzioni dei transiti e le tavole: il tema natale, poi il quadro
 * dell'istante, i passaggi esatti e i transiti attivi, quelli che ci sono.
 */
export function letturaTransitiDaIncollare(
  tavole: TavoleTransiti,
  opzioni: Pick<OpzioniLettura, 'repository' | 'collegamenti'> = {},
): string {
  const provenienza = opzioni.repository
    ? `\n\nTavole calcolate da dodicisegni, con le effemeridi Swiss Ephemeris: ${opzioni.repository}`
    : '';
  const periodo = [tavole.transiti, tavole.passaggi, tavole.attivi]
    .filter((tavola): tavola is string => tavola !== undefined)
    .map((tavola) => `\n\n${tavola}`)
    .join('');
  const collegamenti = bloccoCollegamenti(opzioni.collegamenti);
  return `${TRANSITI}${provenienza}${collegamenti}\n\n${tavole.natale}${periodo}\n`;
}
