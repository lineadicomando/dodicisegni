import type { HoraryAscension } from '@dodicisegni/core';

/** L'ascensione di un aspetto, con l'equivalente che Lilly nomina e le pagine. */
export function ascensione({ kind, equivalent, pages }: HoraryAscension): string {
  return `${kind}${equivalent ? `, per Lilly come un ${equivalent}` : ''} (pp. ${pages.join(', ')})`;
}
