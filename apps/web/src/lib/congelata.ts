/**
 * L'astrologia vedica, congelata dalla 0.32.0: il codice resta, le pagine no.
 *
 * Un interruttore solo, letto alla build (`vite.config.ts`). Da spento i suoi
 * indirizzi rispondono 404 (le pagine con una spiegazione, in
 * `routes/+error.svelte`), e menù, sitemap, manifesto e testi non la nominano:
 * lo controlla `congelata.test.ts`.
 */

/**
 * Scritto alla build da `vite.config.ts`. Dichiarato qui, e non in `app.d.ts`,
 * perché questo modulo lo raggiunge anche il service worker, che si controlla
 * con un `tsconfig` suo.
 */
declare const __DODICISEGNI_VEDICA__: boolean | undefined;

/** Accesa solo con `DODICISEGNI_VEDICA=1` alla build; dove nessuno lo scrive, spenta. */
export const VEDICA: boolean = typeof __DODICISEGNI_VEDICA__ !== 'undefined' && __DODICISEGNI_VEDICA__ === true;

/** Il codice d'errore dei suoi indirizzi, per le pagine e per `/api`. */
export const CODICE_CONGELATO = 'SISTEMA_CONGELATO';

export const MESSAGGIO_CONGELATO =
  "L'astrologia vedica non è più pubblicata su questo sito: il codice è congelato e non è mantenuto.";

/** Le pagine che da spento non ci sono. */
export const PAGINE_CONGELATE: readonly string[] = [
  '/vedica',
  '/metodo/nakshatra',
  '/metodo/dasha',
  '/metodo/varga',
  '/metodo/drishti',
  '/metodo/panchanga',
  '/glossario/jyotisha',
];

/** Le rotte di `/api` che da spento non ci sono: questa e ciò che le sta sotto. */
export function apiCongelata(pathname: string): boolean {
  return pathname === '/api/jyotish' || pathname.startsWith('/api/jyotish/');
}
