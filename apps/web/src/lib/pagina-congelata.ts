import { error } from '@sveltejs/kit';
import { CODICE_CONGELATO, MESSAGGIO_CONGELATO, VEDICA } from '#lib/congelata.js';

/**
 * Il `load` delle pagine della vedica: da spento, un 404 che spiega.
 *
 * Universale e non del server, perché valga anche per una navigazione dentro
 * l'applicazione, e senza aggiungere richieste. Non legge i parametri: la
 * regola di `cache-policy.ts` (una pagina per percorso) resta vera.
 */
export function load(): void {
  if (!VEDICA) error(404, MESSAGGIO_CONGELATO, { code: CODICE_CONGELATO });
}
