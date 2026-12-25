import { LILLY_PLANETS } from './dignita-lilly.js';
import { ChartError } from './errors.js';
import { computeBodies, initEphemeris } from './ephemeris.js';
import { medioCieloRovesciato } from './houses.js';
import { confrontaScarti, normalize360 } from './math.js';
import { placidusYears } from './placido.js';
import { cuspideDellAngolo, LILLY_NODES, LILLY_PROMITTORS_RULE, lillyFortune, lillyPromittors } from './promittori.js';
import { julianDayToISO } from './roots.js';
import { LAST_RETURN_YEAR, solarReturnAfter } from './rivoluzioni.js';
import type {
  BodyId,
  DirectionMeasure,
  NatalChart,
  PrimaryDirection,
  PrimaryDirections,
  PrimaryDirectionsOfYear,
  YearDirection,
} from './types.js';

/**
 * Le direzioni primarie come Lilly le insegna (*Christian Astrology*, 1647).
 *
 * Il metodo è quello che Lilly attribuisce a Tolomeo (*Tetrabiblos* IV, ult.,
 * p. 708-709): l'Ascendente si dirige per ascensioni oblique del luogo di
 * nascita, il Medio Cielo per ascensioni rette; l'arco è l'ascensione del
 * promittore meno quella dell'angolo (pp. 515, 709). Sole, Luna e Parte di
 * Fortuna vogliono il circolo di posizione (p. 516), che Lilly non insegna e per
 * cui manda ad Argoli e agli altri autori (pp. 651-652): non ci sono. Ne dà però
 * le tavole per il Mercante (pp. 771-780), che farebbero da prova.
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
  `Promittori: ${LILLY_PROMITTORS_RULE}. Ci sono i corpi dei Nodi, medi, a cui Lilly dirige (pp. 766 e 777) e ` +
  'che non gettano raggi (p. 511), e quello della Parte di Fortuna, che sta nello speculum (p. 509), Ascendente più ' +
  'Luna meno Sole di giorno e di notte (p. 144). Solo le direzioni dirette, coi promittori che seguono l\'angolo. ' +
  'Sole, Luna e Parte di Fortuna non sono diretti: vogliono il circolo di posizione (p. 516), che Lilly non ' +
  'insegna (pp. 651-652), pur dandone le tavole (pp. 771-780). L\'obliquità è la media IAU 1980 della nascita. Le date contano anni giuliani di 365 giorni e ' +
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
  // dell'Ascendente a novanta gradi dal meridiano: le due ascensioni degli angoli.
  // Oltre il circolo polare si dirigono i cardini della figura come sono: il
  // Medio Cielo può essere l'opposto di quello che culmina, l'Ascendente no.
  const ramc = retta(natal.angles.midheaven);
  const rovesciato = medioCieloRovesciato(ramc, natal.siderealTime.hours * 15);
  const oaAsc = normalize360(ramc + (rovesciato ? 270 : 90));
  if (rovesciato) {
    warnings.push(
      "Oltre il circolo polare il Medio Cielo di questa figura è l'opposto di quello che culmina: si dirige quello " +
        "della figura, e l'Ascendente per la sua ascensione obliqua. Lilly non tratta queste latitudini.",
    );
  }

  // Magini: l'ascensione retta del Sole un giorno dopo meno quella della nascita.
  const context = initEphemeris(options.ephemerisPath);
  const sole = (t: number): number => {
    const body = computeBodies(t, ['sole'], context).bodies[0];
    if (!body) throw new ChartError('ERRORE_EFFEMERIDI', 'Il Sole non è calcolabile per la misura di Magini.');
    return body.longitude;
  };
  const maginusKey = normalize360(retta(sole(jd + 1)) - retta(sole(jd)));

  const corpi = (ids: readonly BodyId[]): Array<{ id: BodyId; name: string; longitude: number }> =>
    ids.flatMap((id) => {
      const body = natal.bodies.find((b) => b.id === id);
      return body ? [{ id, name: body.name, longitude: body.longitude }] : [];
    });
  const sun = natal.bodies.find((b) => b.id === 'sole');
  const moon = natal.bodies.find((b) => b.id === 'luna');
  const promittors = lillyPromittors(
    corpi(LILLY_PLANETS),
    natal.houses.map((house) => ({ house: house.number, longitude: house.longitude })),
    corpi(LILLY_NODES),
    sun && moon ? lillyFortune(natal.angles.ascendant, moon.longitude, sun.longitude) : undefined,
  );

  const list: PrimaryDirection[] = [];
  let polari = 0;
  for (const significator of ['medio-cielo', 'ascendente'] as const) {
    const base = significator === 'medio-cielo' ? ramc : oaAsc;
    for (const { promittor, longitude } of promittors) {
      if (promittor.kind === 'cuspide') {
        const angolo = significator === 'medio-cielo' ? natal.angles.midheaven : natal.angles.ascendant;
        if (cuspideDellAngolo(significator, angolo, longitude)) continue;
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
  list.sort((a, b) => (a.significator === b.significator ? confrontaScarti(a.arc, b.arc) : a.significator === 'medio-cielo' ? -1 : 1));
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

export const LILLY_DIRECTIONS_OF_YEAR_RULE =
  "le direzioni il cui tempo cade fra il ritorno del Sole che apre l'anno e quello che lo chiude, in almeno una " +
  "misura; e, per ogni significatore e ogni misura, l'ultima prima dell'anno, che per Lilly è ancora in forza " +
  'finché il significatore non arriva al promittore seguente, più forte all\'inizio (p. 720)';

const MISURE: readonly DirectionMeasure[] = ['naibod', 'ptolemy', 'maginus', 'placidus'];

/**
 * Le direzioni primarie dell'anno che la rivoluzione solare di `year` apre.
 *
 * Per Lilly le profezioni valgono quando concordano con una direzione in corso
 * (p. 719), e una direzione resta in forza finché il significatore non arriva
 * al promittore seguente (p. 720): l'anno porta quelle il cui tempo vi cade e,
 * per ogni significatore, l'ultima di prima. Le misure sono le quattro di
 * `computePrimaryDirections`, accanto: Tolomeo, Magini e Naibod sono di
 * Lilly, Placido no, e la tavola lo dice. I tempi si confrontano negli anni
 * giuliani dalla nascita, come le date delle direzioni.
 */
export function primaryDirectionsOfYear(
  natal: NatalChart,
  year: number,
  options: { ephemerisPath?: string } = {},
): PrimaryDirectionsOfYear {
  const birthYear = Number(natal.input.date.slice(0, 4));
  if (!Number.isInteger(year) || year <= birthYear || year > LAST_RETURN_YEAR) {
    throw new ChartError(
      'DATA_NON_VALIDA',
      `Le direzioni dell'anno vogliono un anno intero dopo quello di nascita (${birthYear}), al più ${LAST_RETURN_YEAR}.`,
    );
  }
  const sun = natal.bodies.find((body) => body.id === 'sole');
  if (!sun) throw new ChartError('CORPO_SCONOSCIUTO', "Le direzioni dell'anno vogliono il Sole fra i corpi del tema.");

  const jd = natal.time.julianDayUT;
  const context = initEphemeris(options.ephemerisPath);
  const inizio = solarReturnAfter(natal, sun.longitude, year - birthYear, context);
  const fine = solarReturnAfter(natal, sun.longitude, year - birthYear + 1, context);
  const da = (inizio - jd) / 365.25;
  const a = (fine - jd) / 365.25;

  // L'arco più lungo che può cadere nell'anno, nella misura più lenta: Magini
  // va da 57' a 61' per anno, Placido col Sole fino a 1°6'; con il quindici per cento
  // e due gradi non ne resta fuori nessuno.
  const maxArc = Math.min(180, a * 1.15 + 2);
  const tutte = computePrimaryDirections(natal, { maxArc, ...options });

  const inAnno = new Map<PrimaryDirection, DirectionMeasure[]>();
  const inForza = new Map<PrimaryDirection, DirectionMeasure[]>();
  for (const significator of ['medio-cielo', 'ascendente'] as const) {
    const sue = tutte.list.filter((d) => d.significator === significator);
    for (const misura of MISURE) {
      let ultima: PrimaryDirection | undefined;
      for (const d of sue) {
        const anni = d.years[misura];
        if (anni >= da && anni < a) inAnno.set(d, [...(inAnno.get(d) ?? []), misura]);
        else if (anni < da && (!ultima || anni > ultima.years[misura])) ultima = d;
      }
      if (ultima) inForza.set(ultima, [...(inForza.get(ultima) ?? []), misura]);
    }
  }

  const list: YearDirection[] = tutte.list.flatMap((d) => {
    const inYear = inAnno.get(d) ?? [];
    const inForce = inForza.get(d) ?? [];
    return inYear.length + inForce.length > 0 ? [{ ...d, inYear, inForce }] : [];
  });

  return {
    source: tutte.source,
    note: `${tutte.note} Quali entrano: ${LILLY_DIRECTIONS_OF_YEAR_RULE}.`,
    year,
    start: julianDayToISO(inizio, natal.input.timezone),
    end: julianDayToISO(fine, natal.input.timezone),
    maginusKey: tutte.maginusKey,
    list,
    warnings: tutte.warnings,
  };
}
