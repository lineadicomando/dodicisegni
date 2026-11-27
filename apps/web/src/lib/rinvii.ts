/**
 * Gli indirizzi che la pagina d'ingresso ha lasciato, e dove stanno adesso.
 *
 * Fino alla 0.28 l'ingresso del sito era il tema natale, e l'oraria stava su
 * `/oraria`. Ora l'ingresso è l'oraria e il tema natale sta su `/natale`. I
 * collegamenti vecchi però girano: il pulsante «Copia link» del tema natale ha
 * composto per mesi indirizzi come `/?date=…&locationId=…`, e chi ne riceve uno
 * deve trovarci ancora il tema, non un modulo dell'oraria vuoto.
 *
 * Le due pagine si distinguono dai parametri: un'oraria completa porta sempre
 * `house`, un tema natale mai. Un `/?date=…` senza `house` è quindi un tema
 * natale vecchio. Un indirizzo d'oraria senza `house` non lo compone nessuno:
 * la pagina lo scrive solo a figura calcolata, e senza casa non si calcola.
 *
 * Sta qui e non dentro l'hook per poterlo provare senza un server.
 */
export function rinvio(url: URL): string | null {
  if (url.pathname === '/oraria' || url.pathname === '/oraria/') return `/${url.search}`;
  if (url.pathname === '/' && url.searchParams.has('date') && !url.searchParams.has('house')) {
    return `/natale${url.search}`;
  }
  return null;
}
