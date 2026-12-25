/**
 * Se il cielo è acceso.
 *
 * Vive **in memoria e basta**, come la nascita in `birth-store.svelte.ts`: niente
 * `localStorage`. Non è pigrizia — l'informativa privacy dichiara una per una
 * le chiavi che il sito lascia sul dispositivo, e ricordarsi di un ornamento
 * vorrebbe dire aggiungerne una e andare a scriverlo là. Un ricaricamento lo
 * spegne, e riaccenderlo costa un clic sul pulsante che sta lì apposta.
 *
 * Lo stato sta qui e non nel pulsante perché a premerlo è la testata mentre a
 * dipingere è il guscio: sono due componenti diversi, e nessuno dei due
 * contiene l'altro.
 */

export class Cielo {
  #acceso = $state(false);

  get acceso(): boolean {
    return this.#acceso;
  }

  /** Il pulsante della stella: lo stesso gesto in andata e in ritorno. */
  commuta(): void {
    this.#acceso = !this.#acceso;
    if (this.#acceso) neve.spegni();
  }

  /** La via d'uscita che non passa dal pulsante: l'Esc, e il cambio di pagina. */
  spegni(): void {
    this.#acceso = false;
  }
}

/**
 * Se la neve è stata lasciata accesa, che è come comincia.
 *
 * Che *cada* lo decidono questo e la stagione insieme (`lib/stagione.ts`), e a
 * metterli insieme è il guscio: questo oggetto sul server è uno per tutti, e
 * niente di un giorno o di un lettore ci si può scrivere.
 *
 * Dietro la pagina c'è una cosa sola: accendere la neve spegne il cielo, e
 * accendere il cielo spegne la neve, che poi non torna da sé. Anche lei vive in
 * memoria e basta: un ricaricamento, in stagione, la riaccende.
 */
export class Neve {
  #accesa = $state(true);

  get accesa(): boolean {
    return this.#accesa;
  }

  commuta(): void {
    this.#accesa = !this.#accesa;
    if (this.#accesa) cielo.spegni();
  }

  spegni(): void {
    this.#accesa = false;
  }
}

export const cielo = new Cielo();
export const neve = new Neve();
