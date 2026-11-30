/**
 * Le avvertenze di un quadro di transiti, e dopo quelle del tema su cui si
 * leggono: un'ora di nascita ambigua sposta assi e case, e chi guarda i
 * transiti il tema non ce l'ha davanti. È la stessa regola della tabella
 * compatta (`packages/core/src/format.ts`).
 */
export function avvertenzeColTema(avvertenze: readonly string[], delTema: readonly string[]): string[] {
  return [
    ...avvertenze,
    ...delTema.filter((voce) => !avvertenze.includes(voce)).map((voce) => `Tema natale: ${voce}`),
  ];
}
