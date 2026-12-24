/**
 * Un parametro vuoto (`year=`, `inner=`) vale assente, su tutte le rotte.
 *
 * Un modulo manda `""` per i campi lasciati in bianco: chi non ha scritto
 * niente non ha sbagliato niente. È la regola degli argomenti dei prompt MCP
 * (`facoltativo` in `prompts.ts`), e sta in un punto solo perché scritta rotta
 * per rotta ne aveva già prodotte due: `maxArc=` valeva assente, `year=` dava
 * 400. Un parametro obbligatorio vuoto è quindi mancante, e lo dice la rotta.
 */
export function togliVuoti(parameters: URLSearchParams): void {
  for (const [nome, valore] of [...parameters]) {
    if (valore.trim() === '') parameters.delete(nome, valore);
  }
}
