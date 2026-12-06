import { VEDICA } from '#lib/congelata.js';

/**
 * Le sezioni dell'applicazione, in ordine di comparsa nella navigazione.
 *
 * Un elenco solo, invece di collegamenti scritti a mano nel guscio: una
 * sezione nuova — i transiti — è una riga qui, e la voce attiva si ricava dal
 * percorso senza che ogni pagina debba dichiararsi.
 */
export interface Section {
  href: string;
  label: string;
}

/** L'elenco, con la vedica in coda solo se è accesa (`lib/congelata.ts`). */
export const sezioni = (vedica: boolean): readonly Section[] => [
  { href: '/', label: 'Astrologia oraria' },
  { href: '/natale', label: 'Tema natale' },
  { href: '/transiti', label: 'Transiti' },
  { href: '/rivoluzioni', label: 'Rivoluzioni' },
  { href: '/relazioni', label: 'Relazioni' },
  { href: '/elezione', label: 'Elezione' },
  { href: '/cielo', label: 'Cielo' },
  ...(vedica ? [{ href: '/vedica', label: 'Vedica' }] : []),
];

export const SECTIONS: readonly Section[] = sezioni(VEDICA);

/**
 * `/` combacia solo con sé stessa: con un confronto per prefisso resterebbe
 * evidenziata su ogni pagina del sito, informativa compresa.
 */
export function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
