/**
 * Quando nevica dietro la pagina: da un giorno dell'anno a un altro, compresi
 * tutti e due, a cavallo del capodanno.
 *
 * Sono `MM-GG` e non portano l'anno, così valgono ogni inverno.
 */
export const NEVE_DAL = '12-21';
export const NEVE_AL = '01-06';

/**
 * Un fuso solo per tutti, e non quello di chi legge.
 *
 * La pagina la rende il server e poi di nuovo il browser: letto ciascuno sul
 * proprio orologio, ai due capi della stagione i due non sarebbero d'accordo
 * per qualche ora, e il pulsante comparirebbe o sparirebbe all'idratazione.
 */
const FUSO = 'Europe/Rome';

/** Il giorno dell'anno in cui cade un istante, come `MM-GG`. */
function giornoDi(istante: Date): string {
  const parti = new Intl.DateTimeFormat('en', {
    timeZone: FUSO,
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(istante);
  const parte = (tipo: string): string => parti.find(({ type }) => type === tipo)?.value ?? '';
  return `${parte('month')}-${parte('day')}`;
}

/** Se in questo istante è la stagione della neve. */
export function stagioneDellaNeve(istante: Date): boolean {
  // `MM-GG` si ordina come corre l'anno, e la stagione lo scavalca: vale il
  // giorno che viene dopo l'inizio oppure prima della fine, non l'uno e l'altro.
  const giorno = giornoDi(istante);
  return giorno >= NEVE_DAL || giorno <= NEVE_AL;
}
