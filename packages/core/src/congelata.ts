/**
 * L'interruttore dell'astrologia vedica, congelata dalla 0.32.0.
 *
 * Il codice resta nel repo, compilato e provato, ma nessuna superficie lo
 * mostra finché `DODICISEGNI_VEDICA` non vale `1` (`docs/decisioni.md`,
 * *Il Jyotisha*). Qui lo leggono la CLI e il server MCP, all'avvio; il sito lo
 * legge alla build, in `apps/web/vite.config.ts`, con la stessa regola.
 *
 * Il motore non lo guarda: chi chiama `computeJyotisha` da codice lo riceve.
 */

/** Vale `true` solo con `DODICISEGNI_VEDICA=1`: ogni altro valore è spento. */
export function vedicaAccesa(env: Readonly<Record<string, string | undefined>> = process.env): boolean {
  return env['DODICISEGNI_VEDICA'] === '1';
}

/** Le opzioni della CLI che appartengono alla vedica. */
export const OPZIONI_VEDICHE = [
  'nakshatra',
  'dasha',
  'livelli',
  'anno-dasha',
  'varga',
  'hora',
  'drishti',
  'drishti-nodi',
  'quadro',
  'panchanga',
] as const;
