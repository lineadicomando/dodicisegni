/**
 * Che cosa il sito dichiara a chi lo indicizza: l'elenco delle pagine.
 *
 * Sta qui e non dentro le rotte per la stessa ragione di `cache-policy.ts`:
 * è la parte che si può provare. Una sitemap si controlla leggendola, e
 * leggendola non ci si accorge mai della sezione che manca — di quella se ne
 * accorge un test che confronta l'elenco con `lib/navigation.ts`.
 */

import { PAGINE_CONGELATE, VEDICA } from '#lib/congelata.js';
import { SECTIONS } from '#lib/navigation.js';
import { SITE_NAME } from '#lib/project.js';

/**
 * Quanti caratteri di titolo un motore di ricerca mostra prima di troncare.
 *
 * È un numero approssimato per forza: il taglio è in pixel — una sessantina
 * di caratteri della larghezza media dell'alfabeto latino — e una parola di
 * sole maiuscole finisce prima. Vale come tetto da non avvicinare, non come
 * misura da riempire.
 */
export const TITOLO_MASSIMO = 60;

/**
 * Quanti caratteri di descrizione un motore di ricerca mostra prima di
 * troncare.
 *
 * Approssimato come `TITOLO_MASSIMO`, e per la stessa ragione: il taglio è in
 * pixel, sui centocinquanta-centosessanta caratteri da scrivania e meno dal
 * telefono. Il numero tondo sta dalla parte bassa apposta. La descrizione non
 * conta per il posizionamento, ma è la riga che decide se un risultato si
 * apre: tagliata a metà, finisce coi puntini proprio sull'elenco dei termini
 * che chi cerca voleva trovarci.
 */
export const DESCRIZIONE_MASSIMA = 150;

/**
 * Il titolo di una pagina: quello della sezione, poi il nome del sito.
 *
 * In quest'ordine e non nell'altro, perché è la prima metà quella che
 * sopravvive al troncamento, e la parola che distingue questa pagina dalle
 * altre sta lì. Il nome del sito in coda serve a chi legge un elenco di
 * risultati e vuole sapere da dove vengono.
 *
 * Sta qui e non dentro `components/Meta.svelte` per la ragione di sempre in
 * questo file: è la parte che si può provare. Un titolo troppo lungo non si
 * vede rileggendo il componente — si vede contando, e a contare è un test.
 */
export function titoloCompleto(titolo: string): string {
  return `${titolo} — ${SITE_NAME}`;
}

/**
 * Le pagine che ha senso indicizzare, in ordine.
 *
 * Le sezioni vengono da `SECTIONS`, che è già dichiarato «un elenco
 * solo»: una sezione nuova entra nella sitemap senza che nessuno se ne ricordi.
 * Le pagine di prosa invece no — non stanno nel menù e non stanno nel
 * manifesto — e sono le uniche che si possano cercare per quello che dicono
 * invece che per quello che calcolano: il metodo con le sue cinque pagine
 * dell'astrologia indiana, il glossario con le sue tre famiglie, e
 * l'informativa. Vanno elencate a mano, e `seo.test.ts` cade se una pagina
 * sotto `routes/(informativa)` resta fuori.
 *
 * Non c'è nient'altro da elencare, e in particolare non ci sono i temi: un
 * tema non è una pagina, è una query su una pagina che c'è già. Elencarne
 * anche uno solo vorrebbe dire mettere una data di nascita in un file fatto
 * apposta perché i motori di ricerca lo leggano.
 */
const PAGINE: readonly string[] = [
  ...SECTIONS.map((section) => section.href),
  '/metodo',
  '/metodo/nakshatra',
  '/metodo/dasha',
  '/metodo/varga',
  '/metodo/drishti',
  '/metodo/panchanga',
  '/glossario',
  '/glossario/tema',
  '/glossario/tempo',
  '/glossario/jyotisha',
  '/privacy',
];

/** Da spenta, la vedica non sta nella sitemap: i suoi indirizzi danno 404. */
export const PAGINE_PUBBLICHE: readonly string[] = PAGINE.filter(
  (pagina) => VEDICA || !PAGINE_CONGELATE.includes(pagina),
);

/** I cinque caratteri che in XML non si possono scrivere così come sono. */
function xml(testo: string): string {
  return testo
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * La sitemap: gli indirizzi assoluti di `PAGINE_PUBBLICHE`, e nient'altro.
 *
 * **Niente `lastmod`.** L'unica data che il programma potrebbe metterci è
 * quella della compilazione, e cambierebbe a ogni ricostruzione anche quando
 * il testo della pagina è identico a prima: una data di modifica che non
 * corrisponde a nessuna modifica. È la stessa bugia che `AGGIORNAMENTO`
 * nell'informativa si rifiuta di dire ricavandosi da sé, e un motore che se ne
 * accorge smette di credere al campo su tutto il sito. Meglio non dichiararlo.
 *
 * Niente `changefreq` e niente `priority` per una ragione più semplice: Google
 * ha dichiarato di ignorarli, e gli altri li trattano al più come un
 * suggerimento. Sono due campi che si compilano per abitudine.
 *
 * L'origine arriva dalla richiesta e non da una costante: la stessa build gira
 * su localhost, dentro Electron e sul dominio pubblico, e la sitemap vuole
 * indirizzi assoluti. Chi pubblica dichiara `ORIGIN` — vedi il README.
 */
export function sitemapXml(origin: string): string {
  const righe = PAGINE_PUBBLICHE.map(
    (percorso) => `  <url><loc>${xml(new URL(percorso, origin).href)}</loc></url>`,
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...righe,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * `robots.txt`: una sola porta chiusa, e l'indirizzo della sitemap.
 *
 * **`/api` fuori.** Sono venticinque endpoint, ventisette con la vedica accesa, dati e disegni: non hanno niente
 * da fare in un indice, e un crawler che li segue spende su di essi i passaggi
 * che avrebbe dato alle pagine. Non è una misura di riservatezza — quelle
 * chiamate portano data, ora e luogo di nascita, ma `robots.txt` è un file
 * pubblico e non nasconde niente a nessuno: chi rispetta questo file non
 * indovina gli indirizzi, e chi non lo rispetta non è tenuto fuori da una
 * riga di testo. Quello che tiene i dati di nascita fuori dall'indice è il
 * canonico senza parametri in `components/Meta.svelte`, e fuori dal disco è
 * `cache-policy.ts`.
 *
 * Tutto il resto passa, e non serve dirlo: l'assenza di una regola è già un
 * permesso, e un `Allow: /` scritto sotto un `Disallow` più stretto è il modo
 * classico di bloccarsi il sito per sbaglio.
 *
 * **Gli agenti che aprono un link per una persona** (`AGENTI_SU_RICHIESTA`)
 * hanno un gruppo loro. Non indicizzano: aprono l'indirizzo che qualcuno ha
 * dato loro, e il prompt per un'AI ne porta (`@dodicisegni/lettura`,
 * `collegamenti.ts`): i dati del tema e dell'oraria e i loro disegni in PNG,
 * i dati di una rivoluzione, i transiti con la bi-ruota, i passaggi e gli
 * attivi, la sinastria, il composito e il tema di Davison (voce 85).
 * Col solo gruppo `*` Claude non li apriva (prova del 9 dicembre 2026, voce
 * 78). Per loro si aprono quelle rotte e le loro sottorotte, nient'altro;
 * il `Disallow` va ripetuto, perché chi ha un gruppo suo ignora quello `*`, e
 * vince la regola più lunga (RFC 9309, 2.2.2). I crawler che indicizzano,
 * anche degli stessi fornitori (`ClaudeBot`, `GPTBot`), restano nel gruppo `*`.
 */
export const AGENTI_SU_RICHIESTA = ['Claude-User', 'ChatGPT-User', 'Perplexity-User'] as const;

/** Le rotte che il prompt per un'AI porta, aperte agli agenti su richiesta. */
export const ROTTE_DEL_PROMPT = [
  '/api/chart',
  '/api/horary',
  '/api/returns',
  '/api/transits',
  '/api/synastry',
  '/api/composite',
  '/api/davison',
] as const;

export function robotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Disallow: /api/',
    '',
    ...AGENTI_SU_RICHIESTA.map((agente) => `User-agent: ${agente}`),
    ...ROTTE_DEL_PROMPT.map((rotta) => `Allow: ${rotta}`),
    'Disallow: /api/',
    '',
    `Sitemap: ${new URL('/sitemap.xml', origin).href}`,
    '',
  ].join('\n');
}
