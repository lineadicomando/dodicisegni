import { LILLY_PLANETS } from './dignita-lilly.js';
import { ChartError } from './errors.js';
import { computeBodies, initEphemeris } from './ephemeris.js';
import { normalize360 } from './math.js';
import { placidusYears } from './placido.js';
import { LILLY_PROMITTORS_RULE, lillyPromittors } from './promittori.js';
import { julianDayToISO } from './roots.js';
import type { NatalChart, PrimaryDirection, PrimaryDirections } from './types.js';

/**
 * Le direzioni primarie come Lilly le insegna (*Christian Astrology*, 1647).
 *
 * Il metodo è quello che Lilly attribuisce a Tolomeo (*Tetrabiblos* IV, ult.,
 * p. 708-709): l'Ascendente si dirige per ascensioni oblique del luogo di
 * nascita, il Medio Cielo per ascensioni rette; l'arco è l'ascensione del
 * promittore meno quella dell'angolo (pp. 515, 709). Sole, Luna e Parte di
 * Fortuna vogliono il circolo di posizione di Regiomontano, che Lilly non
 * insegna e per cui manda ad Argoli e agli altri autori (pp. 651-652): non ci sono.
 *
 * Il tempo ha tre misure, che Lilly riferisce tutte e che qui stanno accanto:
 * Tolomeo, un grado per anno (p. 709); Magini, il moto del Sole in ascensione
 * retta nel giorno della nascita (p. 710); Naibod, 59'8" per anno (pp.
 * 712-714), quella che Lilly usa quando ha tempo.
 *
 * Niente `async`: Magini vuole il Sole dal modulo nativo.
 */

export const LILLY_PRIMARY_DIRECTIONS_SOURCE =
  'Lilly, Christian Astrology (1647): l\'Ascendente per ascensioni oblique sotto la latitudine di nascita, il ' +
  'Medio Cielo per ascensioni rette, l\'arco come ascensione del promittore meno quella dell\'angolo (p. 709, ' +
  'da Tolomeo; l\'esempio del Medio Cielo a p. 515); le misure del tempo di Tolomeo (p. 709), Magini (p. 710) ' +
  'e Naibod (pp. 712-714); e, chiesta dal proprietario accanto a quelle di Lilly, la misura di Placido (Tabulae ' +
  'primi mobilis, 1657, p. 66: l\'arco aggiunto all\'ascensione retta del Sole, i giorni del Sole per anni)';
export const LILLY_PRIMARY_DIRECTIONS_NOTE =
  `Promittori: ${LILLY_PROMITTORS_RULE}. Solo le direzioni dirette, coi promittori che seguono l'angolo. ` +
  'Sole, Luna e Parte di Fortuna non sono diretti: vogliono il circolo di posizione, che Lilly non insegna ' +
  '(pp. 651-652). L\'obliquità è la media IAU 1980 della nascita. Le date contano anni giuliani di 365 giorni e ' +
  'un quarto dalla nascita.';

/** Naibod: 59'8" d'equatore per anno (la tavola di p. 713). */
const NAIBOD = 59 / 60 + 8 / 3600;
const RAD = Math.PI / 180;

/**
 * Le direzioni primarie di Ascendente e Medio Cielo fino a `maxArc` gradi
 * d'equatore (90 di default, dove finisce la tavola di Naibod).
 */
export function computePrimaryDirections(
  natal: NatalChart,
  options: { maxArc?: number; ephemerisPath?: string } = {},
): PrimaryDirections {
  if (natal.zodiac !== 'tropicale') {
    throw new ChartError('ZODIACO_NON_TROPICALE', 'Le direzioni di Lilly si calcolano nello zodiaco tropicale.');
  }
  if (!natal.angles || natal.houses.length !== 12) {
    throw new ChartError(
      'ORA_NON_VALIDA',
      "Le direzioni primarie dirigono l'Ascendente e il Medio Cielo: vogliono l'ora di nascita.",
    );
  }
  const maxArc = options.maxArc ?? 90;
  if (!Number.isFinite(maxArc) || maxArc <= 0 || maxArc > 180) {
    throw new ChartError('INTERVALLO_NON_VALIDO', "L'arco massimo va fra 0 e 180 gradi.");
  }

  const jd = natal.time.julianDayUT;
  const eps = (23.439291 - 0.0130042 * ((jd - 2451545) / 36525)) * RAD;
  const phi = natal.input.latitude * RAD;
  const warnings: string[] = [];

  const retta = (lon: number): number =>
    normalize360(Math.atan2(Math.sin(lon * RAD) * Math.cos(eps), Math.cos(lon * RAD)) / RAD);
  /** L'ascensione obliqua, o niente dove il punto non sorge né tramonta. */
  const obliqua = (lon: number): number | undefined => {
    const x = Math.tan(phi) * Math.tan(Math.asin(Math.sin(eps) * Math.sin(lon * RAD)));
    if (Math.abs(x) > 1) return undefined;
    return normalize360(retta(lon) - Math.asin(x) / RAD);
  };

  // L'ascensione retta del Medio Cielo dalla sua longitudine, e quella obliqua
  // dell'Ascendente a novanta gradi da lei: le due ascensioni degli angoli.
  const ramc = retta(natal.angles.midheaven);
  const oaAsc = normalize360(ramc + 90);

  // Magini: l'ascensione retta del Sole un giorno dopo meno quella della nascita.
  const context = initEphemeris(options.ephemerisPath);
  const sole = (t: number): number => {
    const body = computeBodies(t, ['sole'], context).bodies[0];
    if (!body) throw new ChartError('ERRORE_EFFEMERIDI', 'Il Sole non è calcolabile per la misura di Magini.');
    return body.longitude;
  };
  const maginusKey = normalize360(retta(sole(jd + 1)) - retta(sole(jd)));

  const planets = LILLY_PLANETS.flatMap((id) => {
    const body = natal.bodies.find((b) => b.id === id);
    return body ? [{ id: id, name: body.name, longitude: body.longitude }] : [];
  });
  const promittors = lillyPromittors(
    planets,
    natal.houses.map((house) => ({ house: house.number, longitude: house.longitude })),
  );

  const list: PrimaryDirection[] = [];
  let polari = 0;
  for (const significator of ['medio-cielo', 'ascendente'] as const) {
    const base = significator === 'medio-cielo' ? ramc : oaAsc;
    for (const { promittor, longitude } of promittors) {
      if (promittor.kind === 'cuspide') {
        if (significator === 'ascendente' && promittor.house === 1) continue;
        if (significator === 'medio-cielo' && promittor.house === 10) continue;
      }
      const ascension = significator === 'medio-cielo' ? retta(longitude) : obliqua(longitude);
      if (ascension === undefined) {
        polari += 1;
        continue;
      }
      const arc = normalize360(ascension - base);
      if (arc > maxArc) continue;
      const years = {
        ptolemy: arc,
        naibod: arc / NAIBOD,
        maginus: arc / maginusKey,
        placidus: placidusYears(natal, arc, context),
      };
      const data = (anni: number): string => julianDayToISO(jd + anni * 365.25, natal.input.timezone);
      list.push({
        significator,
        promittor,
        longitude,
        ascension,
        arc,
        years,
        dates: {
          ptolemy: data(years.ptolemy),
          naibod: data(years.naibod),
          maginus: data(years.maginus),
          placidus: data(years.placidus),
        },
      });
    }
  }
  list.sort((a, b) => (a.significator === b.significator ? a.arc - b.arc : a.significator === 'medio-cielo' ? -1 : 1));
  if (polari > 0) {
    warnings.push(
      `${polari} promittori non hanno ascensione obliqua a questa latitudine (non sorgono né tramontano): ` +
        "l'Ascendente non vi si dirige.",
    );
  }

  return {
    source: LILLY_PRIMARY_DIRECTIONS_SOURCE,
    note: LILLY_PRIMARY_DIRECTIONS_NOTE,
    obliquity: eps / RAD,
    rightAscensionMC: ramc,
    obliqueAscensionAscendant: oaAsc,
    maginusKey,
    maxArc,
    list,
    warnings,
  };
}
