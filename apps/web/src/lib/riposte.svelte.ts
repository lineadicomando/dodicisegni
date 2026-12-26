/**
 * Le figure che restano cambiando sezione.
 *
 * SvelteKit distrugge la pagina quando si passa a un'altra, e con lei la figura
 * e le scelte con cui era stata calcolata. Qui ogni sezione ha uno scomparto:
 * uscendo vi ripone il proprio stato, tornando lo riprende.
 *
 * Vive **in memoria e basta**, come `birth-store.svelte.ts` e per la stessa
 * ragione: dentro ci sono dati di nascita. Un ricaricamento cancella tutto.
 *
 * Un modulo è condiviso fra tutte le richieste del server, quindi si scrive
 * **solo nel browser**: `riponi` va chiamata nella funzione di pulizia di
 * `onMount`, che sul server non gira, e mai in `onDestroy`, che invece ci gira.
 *
 * Quali campi riporre lo decide la pagina, in `raccogli` e in `riprendi`;
 * `riposte.test.ts` cade se una variabile di stato resta fuori da uno dei due.
 */

import { goto } from '$app/navigation';
import { navigating } from '$app/state';

export type Sezione =
  | 'oraria'
  | 'natale'
  | 'transiti'
  | 'rivoluzioni'
  | 'relazioni'
  | 'elezione'
  | 'cielo';

const scomparti = new Map<Sezione, unknown>();
/** Le sezioni da cui si sta ripartendo: la prossima uscita non ripone niente. */
const daScartare = new Set<Sezione>();

/**
 * Quante volte si è ripartiti da capo. Il guscio ci mette sotto la pagina con
 * un `{#key}`: rimontarla le ridà tutti i valori di partenza, senza un secondo
 * elenco di predefiniti da tenere allineato al primo.
 */
export const giro = $state({ numero: 0 });

export interface Scomparto<T> {
  /** Da chiamare quando la pagina si smonta. */
  riponi: () => void;
  /** Quello che la pagina aveva riposto, se c'è. */
  riposto: () => T | null;
}

export function scomparto<T>(sezione: Sezione, raccogli: () => T): Scomparto<T> {
  return {
    riponi: () => {
      if (daScartare.delete(sezione)) return;
      scomparti.set(sezione, raccogli());
    },
    riposto: () => (scomparti.get(sezione) as T | undefined) ?? null,
  };
}

/**
 * Riparte da capo: modulo aperto e opzioni predefinite. La nascita resta,
 * perché è di tutte le sezioni e non di questa.
 *
 * L'indirizzo si ripulisce prima: coi parametri ancora scritti, la pagina
 * rimontata ricalcolerebbe la figura che si voleva lasciare.
 */
export async function ricomincia(sezione: Sezione): Promise<void> {
  const { pathname } = location;
  await scriviQuery('');
  // Nel frattempo si può essere andati altrove, e là non c'è niente da rifare.
  if (location.pathname !== pathname) return;
  daScartare.add(sezione);
  scomparti.delete(sezione);
  giro.numero += 1;
  scrollTo(0, 0);
}

/** Sostituisce la query della pagina senza navigare. `query` ha il suo `?`, o è vuota. */
async function scriviQuery(query: string): Promise<void> {
  if (location.search === query) return;
  await goto(`${location.pathname}${query}`, { shallow: true, replace: true });
}

/**
 * Rimette nell'indirizzo la query di una figura ripresa, così ricarica e
 * segnalibro restano quelli di ciò che si guarda.
 *
 * La figura si riprende mentre la navigazione è ancora in corso, e un `goto`
 * in quel momento la interromperebbe: si aspetta che finisca.
 */
export async function rimettiQuery(query: string, viva: () => boolean): Promise<void> {
  if (query === '') return;
  await navigating.complete?.catch(() => undefined);
  await new Promise((fatto) => setTimeout(fatto));
  if (viva()) await scriviQuery(query);
}
