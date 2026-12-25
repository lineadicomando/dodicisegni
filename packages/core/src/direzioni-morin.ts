import { ChartError } from './errors.js';
import { initEphemeris } from './ephemeris.js';
import { circoliDi, dirigi, figuraMorin, significatori } from './morin-cielo.js';
import { julianDayToISO } from './roots.js';
import { LAST_RETURN_YEAR, solarReturnAfter } from './rivoluzioni.js';
import type { MorinDirections, NatalChart } from './types.js';

/**
 * Le direzioni primarie di Morin nella figura della nascita (*Astrologia
 * Gallica*, 1661, libro XXII).
 *
 * La via è una sola (p. 541): il termine che segue è portato dal primo mobile al
 * circolo di posizione di quello che precede, e l'arco si conta sull'equatore. Se
 * precede il significatore la direzione è diretta, se precede il promittore è
 * conversa, e per Morin sono efficaci tutte e due (p. 543).
 */

export const MORIN_DIRECTIONS_SOURCE =
  'Morin, Astrologia Gallica (1661), libro XXII: venti significatori (p. 537) e novantadue promittori (pp. ' +
  '537-538), dirette e converse (pp. 541 e 543), al circolo di posizione di Regiomontano (pp. 546-548), con ' +
  "latitudine e senza (pp. 548-549), la misura di Naibod (p. 566); libro XVI: gli aspetti sul circolo del pianeta " +
  '(pp. 358-359) e gli antisci (p. 368)';
export const MORIN_DIRECTIONS_NOTE =
  'Le direzioni con latitudine sono per Morin più efficaci e più certe, ma si guardano sempre tutte e due e si ' +
  'confrontano con la rivoluzione del Sole (p. 549). Fra due pianeti la direzione è una, e chi dei due sia il ' +
  'promittore lo decide il giudizio (p. 543): qui il significatore è quello che precede. Senza latitudine, il luogo ' +
  "di un aspetto è la longitudine che ha sul circolo del pianeta. Le cuspidi sono di Regiomontano. Mancano le stelle " +
  "fisse, che Morin ammette fuori dai novantadue (p. 558). L'obliquità è la media IAU 1980; le date contano anni " +
  'giuliani di 365 giorni e un quarto dalla nascita.';

/** Naibod come nella tavola di p. 566: 59'8"20''' d'equatore per anno (60 anni, 59°8'20"). */
export const MORIN_NAIBOD = (59 + 8 / 60 + 20 / 3600) / 60;

/**
 * Le direzioni di Morin che si compiono nell'anno aperto dalla rivoluzione
 * solare di `year`: la rivoluzione è ciò con cui vanno confrontate (p. 549).
 */
export function computeMorinDirections(
  natal: NatalChart,
  year: number,
  options: { ephemerisPath?: string } = {},
): MorinDirections {
  const context = initEphemeris(options.ephemerisPath);
  const figura = figuraMorin(natal, context);
  const birthYear = Number(natal.input.date.slice(0, 4));
  if (!Number.isInteger(year) || year < birthYear || year > LAST_RETURN_YEAR) {
    throw new ChartError(
      'DATA_NON_VALIDA',
      `Le direzioni di Morin vogliono un anno intero da quello di nascita (${birthYear}), al più ${LAST_RETURN_YEAR}.`,
    );
  }
  const sun = figura.planets.find((planet) => planet.id === 'sole')!;
  const jd = figura.julianDay;
  const start = solarReturnAfter(natal, sun.longitude, year - birthYear, context);
  const end = solarReturnAfter(natal, sun.longitude, year - birthYear + 1, context);
  const arco = (t: number): number => ((t - jd) / 365.25) * MORIN_NAIBOD;
  if (arco(end) > 360) {
    throw new ChartError('INTERVALLO_NON_VALIDO', "Le direzioni della nascita non fanno più d'un giro dello zodiaco.");
  }

  const circoli = circoliDi(figura, context);
  const data = (t: number): string => julianDayToISO(t, natal.input.timezone);
  return {
    source: MORIN_DIRECTIONS_SOURCE,
    note: MORIN_DIRECTIONS_NOTE,
    year,
    start: data(start),
    end: data(end),
    startArc: arco(start),
    endArc: arco(end),
    key: MORIN_NAIBOD,
    obliquity: figura.obliquity,
    rightAscensionMC: figura.ramc,
    aspectCircles: figura.planets
      .filter((planet) => planet.id !== 'sole')
      .map(({ id }) => ({ body: id, node: circoli.get(id)!.node, inclination: circoli.get(id)!.inclination })),
    list: dirigi(figura, significatori(figura), { figura, circoli }, { from: arco(start), to: arco(end), converse: true }).map((d) => {
      const years = d.arc / MORIN_NAIBOD;
      return { ...d, years, date: data(jd + years * 365.25) };
    }),
    warnings: [],
  };
}
