/**
 * Un tema natale scritto come i parametri di `/api/chart`, perché un altro
 * programma lo possa rifare.
 *
 * Il motore non parla HTTP, e questa funzione non lo cambia: produce un elenco
 * di coppie, e i nomi sono il contratto pubblico dell'interfaccia, quello che
 * sta nei commenti delle rotte. Serve alla riga di comando, che porta nel
 * prompt per un'AI gli indirizzi dei disegni (`--origine`): la tabella la
 * calcola lei, le immagini il sito, e devono essere lo stesso tema.
 *
 * Che i nomi combacino con quelli che il server legge lo verifica una prova di
 * `apps/web` (`indirizzi.test.ts`), che rilegge questi parametri con le
 * funzioni delle rotte e confronta. Il percorso delle effemeridi non c'è: il
 * server usa le sue. Nemmeno `bodies` e `altitude`, che la rotta non legge: un
 * tema che li usa non si rifà da un indirizzo.
 */

import type { BirthData, ChartOptions } from './types.js';

export function parametriDelTema(birth: BirthData, options: ChartOptions = {}): URLSearchParams {
  const parametri = new URLSearchParams({
    date: birth.date,
    latitude: String(birth.latitude),
    longitude: String(birth.longitude),
    timezone: birth.timezone,
  });
  if (birth.time) parametri.set('time', birth.time);
  if (birth.clock) parametri.set('clock', birth.clock);

  if (options.houseSystem) parametri.set('houseSystem', options.houseSystem);
  parametri.set('minorAspects', String(options.minorAspects ?? false));
  if (options.zodiac) parametri.set('zodiac', options.zodiac);
  if (options.ayanamsa) parametri.set('ayanamsa', options.ayanamsa);
  if (options.orbConvention) parametri.set('orbConvention', options.orbConvention);
  if (options.partOfFortuneFormula) parametri.set('partOfFortuneFormula', options.partOfFortuneFormula);
  if (options.dignitySchool) parametri.set('dignitySchool', options.dignitySchool);

  return parametri;
}

/**
 * Due nascite scritte come i parametri di `/api/synastry`, `/api/composite` e
 * `/api/davison`: la prima coi nomi del tema, la seconda coi nomi `partner…`,
 * le opzioni una volta sola, perché le rotte le applicano a entrambe.
 */
export function parametriDellaCoppia(
  primo: BirthData,
  secondo: BirthData,
  options: ChartOptions = {},
): URLSearchParams {
  const parametri = parametriDelTema(primo, options);
  parametri.set('partnerDate', secondo.date);
  parametri.set('partnerLatitude', String(secondo.latitude));
  parametri.set('partnerLongitude', String(secondo.longitude));
  parametri.set('partnerTimezone', secondo.timezone);
  if (secondo.time) parametri.set('partnerTime', secondo.time);
  if (secondo.clock) parametri.set('partnerClock', secondo.clock);
  return parametri;
}
