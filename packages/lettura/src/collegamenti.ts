/**
 * Gli indirizzi che accompagnano il prompt per un'AI: la pagina, i dati e i
 * disegni di una richiesta, sull'interfaccia web di dodicisegni.
 *
 * Qui e non in `apps/web` perché li vogliono due superfici, il sito e la riga
 * di comando, e le regole (quando c'è la figura, con quali case, quando
 * l'istante è fissato) divergerebbero in due copie. Si compongono dagli stessi
 * parametri della tabella che il prompt porta: un'immagine di un altro tema
 * accanto alla tabella non darebbe nessun errore.
 *
 * La versione si passa: questo pacchetto non ne ha una da dire che non sia
 * quella di chi lo usa.
 *
 * Le rotte dei disegni prendono gli stessi parametri della rotta dei dati
 * (`/api/chart/wheel`, `/api/chart/figura`, `/api/horary/wheel`,
 * `/api/horary/figura`, `/api/horary/corso`, `/api/transits/wheel`, `/api/synastry/wheel`,
 * `/api/composite/wheel`, `/api/davison/wheel`): non c'è niente da tradurre,
 * solo da aggiungere il formato.
 */

import type { Collegamenti, Immagine, Indirizzo } from './lettura.js';

/**
 * La larghezza dei PNG. Abbastanza per leggere i glifi in un documento
 * stampato, non tanto da pesare su chi li scarica.
 */
export const LARGHEZZA_PNG = 1200;

/**
 * Se un'AI fuori da questa macchina può aprire un indirizzo di quest'origine.
 *
 * No per `localhost` e i suoi nomi, per le reti private e locali (IPv4 e
 * IPv6), per i domini di rete di casa e per un nome senza punto, che si
 * risolve solo dentro una rete: è dove girano il desktop e le copie
 * installate in casa, e un indirizzo che l'AI non apre è peggio di nessuno,
 * perché la manda a cercare. Il resto si dà per raggiungibile: un'origine
 * pubblica che non risponde non si riconosce dal nome.
 *
 * No anche per ciò che non è un'origine: un altro schema, un percorso dopo
 * l'host o una query, che gli indirizzi perderebbero senza dirlo.
 */
export function origineRaggiungibile(origine: string): boolean {
  let url: URL;
  try {
    url = new URL(origine);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  if (url.href !== `${url.origin}/`) return false;

  // Il punto finale è la radice del DNS: `localhost.` è `localhost`.
  const host = url.hostname.toLowerCase().replace(/\.$/, '');

  if (host.startsWith('[')) return ipv6Pubblico(host.slice(1, -1));

  const ottetti = host.split('.');
  if (ottetti.length === 4 && ottetti.every((o) => /^\d{1,3}$/.test(o))) {
    return ipv4Pubblico(ottetti.map(Number));
  }

  if (!host.includes('.')) return false;
  return !['.localhost', '.local', '.lan', '.home', '.internal', '.home.arpa'].some((dominio) =>
    host.endsWith(dominio),
  );
}

function ipv4Pubblico([a, b]: number[]): boolean {
  if (a === undefined || b === undefined) return false;
  if (a === 0 || a === 10 || a === 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  // Lo spazio condiviso degli operatori, e delle reti private virtuali.
  if (a === 100 && b >= 64 && b <= 127) return false;
  return true;
}

function ipv6Pubblico(indirizzo: string): boolean {
  // Un IPv4 dentro un IPv6, che l'URL scrive in esadecimale.
  const mappato = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(indirizzo);
  if (mappato) {
    const alto = parseInt(mappato[1]!, 16);
    return ipv4Pubblico([alto >> 8, alto & 0xff]);
  }
  // Fuori di qui si arriva solo agli indirizzi globali, 2000::/3: restano
  // fuori `::1`, le locali uniche, quelle di collegamento e `::7f00:1`, che è
  // 127.0.0.1 nella vecchia forma compatibile.
  return /^[23][0-9a-f]{3}:/.test(indirizzo);
}

/** Un indirizzo assoluto, coi parametri e quelli in più. */
function indirizzo(
  origine: string,
  percorso: string,
  parametri: URLSearchParams,
  extra: Record<string, string> = {},
): string {
  const tutti = new URLSearchParams(parametri);
  for (const [chiave, valore] of Object.entries(extra)) tutti.set(chiave, valore);
  return new URL(`${percorso}?${tutti}`, origine).href;
}

const PNG = { format: 'png', width: String(LARGHEZZA_PNG) };

/**
 * Gli indirizzi di un tema natale, o `undefined` se da fuori non si aprono.
 *
 * La figura di Lilly c'è alle condizioni della sua rotta: l'ora, perché è
 * fatta di case; lo zodiaco tropicale; la scuola di Lilly o nessuna. E col
 * sistema di case della tabella scritto per intero: senza, la figura è in
 * Regiomontano, il tema in Placido, e le cuspidi del disegno non sarebbero
 * quelle dei dati.
 */
export function collegamentiNatale(
  origine: string,
  parametri: URLSearchParams,
  versione: string,
): Collegamenti | undefined {
  if (!origineRaggiungibile(origine)) return undefined;

  const immagini: Immagine[] = [
    { nome: 'La ruota', url: indirizzo(origine, '/api/chart/wheel', parametri, PNG) },
  ];

  const scuola = parametri.get('dignitySchool');
  const conFigura =
    parametri.has('time') &&
    parametri.get('zodiac') !== 'siderale' &&
    (scuola === null || scuola === 'lilly');
  if (conFigura) {
    immagini.push({
      nome: 'La figura di Lilly',
      url: indirizzo(origine, '/api/chart/figura', parametri, {
        houseSystem: parametri.get('houseSystem') ?? 'placidus',
        ...PNG,
      }),
    });
  }

  // La pagina rilegge un tema solo da un luogo di GeoNames (`locationId`), e
  // senza la formula della Parte di Fortuna: con le sole coordinate, come le
  // scrive la riga di comando, si aprirebbe vuota. Le rotte le accettano.
  const conPagina = parametri.has('locationId') && !parametri.has('partOfFortuneFormula');

  return {
    versione,
    ...(conPagina ? { pagina: indirizzo(origine, '/natale', parametri) } : {}),
    dati: indirizzo(origine, '/api/chart', parametri),
    immagini,
  };
}

/**
 * Gli indirizzi di una figura oraria, o `undefined` se da fuori non si
 * aprono o se non fissano l'istante.
 *
 * Senza `date` e `time` la rotta erige la figura di adesso: un indirizzo
 * aperto domani ne darebbe un'altra, sotto la tabella di oggi.
 *
 * La ruota, la figura di Lilly e la linea del corso, nell'ordine della pagina.
 */
export function collegamentiOrari(
  origine: string,
  parametri: URLSearchParams,
  versione: string,
): Collegamenti | undefined {
  if (!origineRaggiungibile(origine)) return undefined;
  if (!parametri.get('date') || !parametri.get('time')) return undefined;

  return {
    versione,
    pagina: indirizzo(origine, '/', parametri),
    dati: indirizzo(origine, '/api/horary', parametri),
    immagini: [
      { nome: 'La ruota', url: indirizzo(origine, '/api/horary/wheel', parametri, PNG) },
      { nome: 'La figura di Lilly', url: indirizzo(origine, '/api/horary/figura', parametri, PNG) },
      { nome: 'La linea del corso', url: indirizzo(origine, '/api/horary/corso', parametri, PNG) },
    ],
  };
}

/**
 * Gli indirizzi di una rivoluzione, o `undefined` se da fuori non si aprono o
 * se non fissano il ritorno.
 *
 * La pagina e i dati, senza disegni: la figura di un ritorno non ha una rotta
 * che la disegni. Senza `year` (la solare) o `from` (la lunare) la rotta
 * calcola il ritorno di oggi: un indirizzo aperto l'anno prossimo ne darebbe un
 * altro, sotto la tabella di questo. La pagina, come per il tema, solo da un
 * luogo di GeoNames.
 *
 * Con la solare di Lilly il prompt porta anche le profezioni e le direzioni,
 * che questa rotta non dà: l'indirizzo dice che cosa ci si trova.
 */
export function collegamentiRivoluzione(
  origine: string,
  parametri: URLSearchParams,
  versione: string,
): Collegamenti | undefined {
  if (!origineRaggiungibile(origine)) return undefined;
  const fissato = parametri.get('kind') === 'lunare' ? parametri.get('from') : parametri.get('year');
  if (!fissato) return undefined;

  const conPagina = parametri.has('locationId') && !parametri.has('partOfFortuneFormula');
  const dati = indirizzo(origine, '/api/returns', parametri);
  const morin = parametri.get('returnSchool') === 'morin';
  // Con Morin la solare porta anche le sue direzioni, che senza l'ora non ci sono.
  const oltre =
    parametri.get('kind') !== 'solare'
      ? null
      : morin
        ? parametri.get('time') && 'le direzioni della nascita'
        : 'le profezioni e le direzioni';
  return {
    versione,
    ...(conPagina ? { pagina: indirizzo(origine, '/rivoluzioni', parametri) } : {}),
    dati: oltre ? { nome: `Il tema natale e la rivoluzione, senza ${oltre}`, url: dati } : dati,
  };
}

/**
 * I parametri delle tavole di un prompt dei transiti, scritti come li leggono
 * le rotte: il tema sempre, e del periodo quelle che il prompt porta.
 */
export interface ParametriTransiti {
  /** Il tema natale, per `/api/chart`. */
  natale: URLSearchParams;
  /** Il quadro di un istante, per `/api/transits` e la sua bi-ruota. */
  quadro?: URLSearchParams;
  /** I passaggi esatti di un arco (`from`, `to`), per `/api/transits/passages`. */
  passaggi?: URLSearchParams;
  /** I transiti attivi di un arco (`from`, `to`), per `/api/transits/active`. */
  attivi?: URLSearchParams;
}

/**
 * Gli indirizzi di un prompt dei transiti, o `undefined` se da fuori non si
 * aprono o se non fissano il tempo.
 *
 * Una rotta per tavola, nell'ordine del prompt. Senza `transitDate` il quadro
 * è quello di adesso, e senza `from` l'arco parte da oggi: un indirizzo aperto
 * domani darebbe altri transiti sotto la tabella di oggi. La bi-ruota c'è col
 * quadro, che è ciò che disegna; la pagina, col quadro e un luogo di GeoNames,
 * perché `/transiti` rilegge solo quello.
 */
export function collegamentiTransiti(
  origine: string,
  parametri: ParametriTransiti,
  versione: string,
): Collegamenti | undefined {
  if (!origineRaggiungibile(origine)) return undefined;
  const { natale, quadro, passaggi, attivi } = parametri;
  if (quadro && !quadro.get('transitDate')) return undefined;
  if ([passaggi, attivi].some((arco) => arco && !arco.get('from'))) return undefined;

  const dati: Indirizzo[] = [{ nome: 'Il tema natale', url: indirizzo(origine, '/api/chart', natale) }];
  if (quadro) dati.push({ nome: "I transiti dell'istante", url: indirizzo(origine, '/api/transits', quadro) });
  if (passaggi) {
    dati.push({ nome: 'I passaggi esatti', url: indirizzo(origine, '/api/transits/passages', passaggi) });
  }
  if (attivi) dati.push({ nome: 'I transiti attivi', url: indirizzo(origine, '/api/transits/active', attivi) });

  const conPagina = quadro !== undefined && quadro.has('locationId');
  return {
    versione,
    ...(conPagina ? { pagina: indirizzo(origine, '/transiti', quadro) } : {}),
    dati,
    ...(quadro
      ? { immagini: [{ nome: 'La bi-ruota', url: indirizzo(origine, '/api/transits/wheel', quadro, PNG) }] }
      : {}),
  };
}

/**
 * I parametri delle cinque tavole di un prompt delle relazioni, scritti come
 * li leggono le rotte: la seconda nascita coi nomi `partner…`.
 */
export interface ParametriRelazione {
  /** Il tema della prima nascita, per `/api/chart`. */
  primo: URLSearchParams;
  /** Il tema della seconda nascita, per `/api/chart`. */
  secondo: URLSearchParams;
  /** Per `/api/synastry`, con le orbite di Davison. */
  sinastria: URLSearchParams;
  /** Per `/api/composite`, con la residenza se c'è. */
  composito: URLSearchParams;
  /** Per `/api/davison`. */
  davison: URLSearchParams;
}

/**
 * I nomi dei tre disegni di una relazione, gli stessi negli indirizzi e nelle
 * immagini allegate dal server MCP. La bi-ruota dice di chi è il disegno:
 * Davison disegna due ruote separate, e un modello gliela attribuirebbe.
 */
export const IMMAGINI_RELAZIONE = {
  sinastria: 'La bi-ruota della sinastria, I al centro (un disegno di dodicisegni, non di Davison)',
  composito: 'La ruota del composito, come la disegna Hand',
  davison: 'La ruota del tema di Davison',
} as const;

/**
 * Gli indirizzi di un prompt delle relazioni, o `undefined` se da fuori non
 * si aprono.
 *
 * Una rotta per tavola, e i tre disegni (voce 86): la bi-ruota della sinastria
 * coi parametri della sinastria, il primo tema al centro, che è un disegno
 * nostro e il nome lo dice; la ruota del composito coi suoi, residenza
 * compresa; la ruota di Davison coi suoi. La pagina no: `/relazioni` non
 * rilegge il proprio indirizzo. Le due nascite sono fissate per costruzione:
 * non c'è un «adesso» da fissare.
 */
export function collegamentiRelazione(
  origine: string,
  parametri: ParametriRelazione,
  versione: string,
): Collegamenti | undefined {
  if (!origineRaggiungibile(origine)) return undefined;
  return {
    versione,
    dati: [
      { nome: 'Il tema della prima nascita (I)', url: indirizzo(origine, '/api/chart', parametri.primo) },
      { nome: 'Il tema della seconda nascita (II)', url: indirizzo(origine, '/api/chart', parametri.secondo) },
      { nome: 'La sinastria', url: indirizzo(origine, '/api/synastry', parametri.sinastria) },
      { nome: 'Il composito', url: indirizzo(origine, '/api/composite', parametri.composito) },
      { nome: 'Il tema di Davison', url: indirizzo(origine, '/api/davison', parametri.davison) },
    ],
    immagini: [
      {
        nome: IMMAGINI_RELAZIONE.sinastria,
        url: indirizzo(origine, '/api/synastry/wheel', parametri.sinastria, PNG),
      },
      { nome: IMMAGINI_RELAZIONE.composito, url: indirizzo(origine, '/api/composite/wheel', parametri.composito, PNG) },
      { nome: IMMAGINI_RELAZIONE.davison, url: indirizzo(origine, '/api/davison/wheel', parametri.davison, PNG) },
    ],
  };
}
