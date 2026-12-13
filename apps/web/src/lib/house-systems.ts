/**
 * I sistemi di case, con i nomi da mostrare.
 *
 * Stavano dentro `ChartSettings.svelte`, che è il posto in cui si scelgono. Da
 * quando una pagina può arrivare con il sistema già scritto nel suo indirizzo,
 * però, quell'elenco serve anche a un'altra domanda — se la parola che è
 * arrivata sia una di queste — e una domanda non si fa a un componente.
 *
 * Del motore si importano i soli **tipi**: un import di valore ne trascinerebbe
 * l'intero grafo nel bundle del browser. Gli elenchi sono quindi copie, e
 * `elenchi.test.ts` cade se restano indietro rispetto al motore.
 */

import type { HouseSystem } from '@dodicisegni/core';

export const HOUSE_SYSTEMS: readonly { value: HouseSystem; label: string }[] = [
  { value: 'placidus', label: 'Placidus' },
  { value: 'koch', label: 'Koch' },
  { value: 'segni-interi', label: 'Segni interi' },
  { value: 'equale', label: 'Equale' },
  { value: 'regiomontano', label: 'Regiomontano' },
  { value: 'campano', label: 'Campano' },
  { value: 'porfirio', label: 'Porfirio' },
  { value: 'topocentrico', label: 'Topocentrico' },
  { value: 'alcabizio', label: 'Alcabizio' },
];

/**
 * Il sistema scritto in un indirizzo, se è uno di quelli che esistono.
 *
 * Mandare al motore una parola qualsiasi produrrebbe un errore di dominio
 * corretto ma inutile: la pagina si aprirebbe su un messaggio rosso invece che
 * sul tema, per un carattere sbagliato in una query string. Qui ripiega sul
 * valore da cui la pagina sarebbe partita comunque: Placidus, o quello che la
 * pagina dice (le rivoluzioni partono da Regiomontano).
 */
export function houseSystemOrDefault(
  value: string | null,
  fallback: HouseSystem = 'placidus',
): HouseSystem {
  return HOUSE_SYSTEMS.some((system) => system.value === value)
    ? (value as HouseSystem)
    : fallback;
}

/**
 * Il sistema delle rivoluzioni quando nessuno lo sceglie: quello di Lilly
 * (*Christian Astrology*, le figure del libro II) e di Morin (*Astrologia
 * Gallica*, p. 663). Lo stesso default ha `/api/returns`.
 */
export const SISTEMA_DELLE_RIVOLUZIONI: HouseSystem = 'regiomontano';

/**
 * Il sistema della rivoluzione siderale quando nessuno lo sceglie: quello di
 * Bradley (*Solar and Lunar Returns*, 1948, p. 21). Lo stesso default ha
 * `/api/returns` con `zodiac=siderale`.
 */
export const SISTEMA_DELLE_RIVOLUZIONI_SIDERALI: HouseSystem = 'campano';
