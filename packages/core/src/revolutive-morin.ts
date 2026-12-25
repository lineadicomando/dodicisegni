import { DateTime } from 'luxon';
import { ChartError } from './errors.js';
import type { EphemerisContext } from './ephemeris.js';
import { confrontaScarti } from './math.js';
import {
  circoliDi,
  circoloDiPosizione,
  dirigi,
  equatoriali,
  figuraMorin,
  luogoRaggiunto,
  significatori,
} from './morin-cielo.js';
import { julianDayToISO } from './roots.js';
import { resolveTime } from './time.js';
import type { LocalMoment, MorinRevolutionDirections, NatalChart, ReturnKind } from './types.js';

/**
 * Le direzioni di Morin nella figura di una rivoluzione (*Astrologia Gallica*,
 * 1661, libro XXIII, capp. XV-XVI).
 *
 * Il significatore percorre tutto lo zodiaco nel tempo della rivoluzione (p.
 * 656): un giorno vale il moto medio del Sole nella solare e quello della Luna
 * nella lunare. La via è quella delle direzioni della nascita (p. 657). I
 * significatori sono l'Ascendente, il Medio Cielo e i pianeti della
 * rivoluzione; i promittori i luoghi suoi e della nascita (p. 659).
 */

export const MORIN_REVOLUTION_DIRECTIONS_SOURCE =
  'Morin, Astrologia Gallica (1661), libro XXIII, capp. XV-XVI: la via delle direzioni della nascita (p. 657), i ' +
  "termini (p. 659), un giorno per 360°/365¼ nella solare (p. 653) e per 13°10'35\" nella lunare (p. 657)";
export const MORIN_REVOLUTION_DIRECTIONS_NOTE =
  'Per Morin sono potenza, come le direzioni della nascita: il giorno si anticipa o si ritarda secondo il transito ' +
  'congruo più vicino (p. 658), e valgono solo se la rivoluzione concorda con la direzione della nascita (p. 660). ' +
  'Negli esempi lascia le latitudini, ma dice che era meglio non farlo (p. 660): qui ci sono tutti e due i modi. ' +
  "Solo dirette, come nei suoi esempi. Il luogo raggiunto è il punto dell'eclittica che sta sul circolo del " +
  'significatore, preso con la sua latitudine.';

/** Gradi d'equatore al giorno: l'anno di 365 giorni e 6 ore per 360° (p. 653), e il moto della Luna (p. 657). */
export const MORIN_DAILY_KEY: Readonly<Record<ReturnKind, number>> = {
  solare: 360 / 365.25,
  lunare: 13 + 10 / 60 + 35 / 3600,
};

/**
 * I luoghi raggiunti in un istante e le direzioni che si compiono in quel
 * giorno, contato nel fuso del luogo della figura.
 *
 * @param end quando comincia la rivoluzione seguente: oltre, le direzioni sono le sue.
 */
export function morinRevolutionDirections(
  natal: NatalChart,
  revolution: NatalChart,
  kind: ReturnKind,
  moment: LocalMoment,
  end: number,
  context: EphemerisContext,
): MorinRevolutionDirections {
  const figura = figuraMorin(revolution, context);
  const radix = figuraMorin(natal, context);
  const key = MORIN_DAILY_KEY[kind];
  const start = figura.julianDay;

  const { time, warnings } = resolveTime(moment);
  const at = time.julianDayUT;
  if (at < start || at >= end) {
    throw new ChartError(
      'INTERVALLO_NON_VALIDO',
      `Le direzioni di una rivoluzione valgono fino alla seguente: l'istante va fra il ` +
        `${julianDayToISO(start, moment.timezone)} e il ${julianDayToISO(end, moment.timezone)}.`,
    );
  }
  // Il giorno civile, che al cambio dell'ora ne dura ventitré o venticinque.
  const mezzanotte = (date: string): number =>
    resolveTime({ date, time: '00:00', timezone: moment.timezone }).time.julianDayUT;
  const from = Math.max(mezzanotte(moment.date), start);
  const to = Math.min(mezzanotte(DateTime.fromISO(moment.date).plus({ days: 1 }).toISODate()!), end);

  const sigs = significatori(figura).filter(
    ({ dato }) => dato.kind === 'pianeta' || (dato.kind === 'cuspide' && (dato.house === 1 || dato.house === 10)),
  );
  const arco = { from: (from - start) * key, to: (to - start) * key, converse: false };
  const figure = [
    ['rivoluzione', figura],
    ['radix', radix],
  ] as const;

  return {
    source: MORIN_REVOLUTION_DIRECTIONS_SOURCE,
    note: MORIN_REVOLUTION_DIRECTIONS_NOTE,
    key,
    at: julianDayToISO(at, moment.timezone),
    arc: (at - start) * key,
    places: sigs.map(({ dato, longitude, latitude }) => ({
      significator: dato,
      from: longitude,
      longitude: luogoRaggiunto(
        circoloDiPosizione(equatoriali(longitude, latitude, figura.obliquity), figura.ramc, figura.latitude),
        (at - start) * key,
        figura,
      ),
    })),
    list: figure
      .flatMap(([figure, di]) =>
        dirigi(figura, sigs, { figura: di, circoli: circoliDi(di, context) }, arco).map(({ motion: _solo, ...d }) => ({
          ...d,
          figure,
          days: d.arc / key,
          date: julianDayToISO(start + d.arc / key, moment.timezone),
        })),
      )
      .sort((a, b) => confrontaScarti(a.arc, b.arc)),
    warnings: time.timeKnown ? warnings : [...warnings, 'Ora non data: i luoghi raggiunti sono quelli di mezzogiorno.'],
  };
}
