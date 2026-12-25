import { DateTime, FixedOffsetZone } from 'luxon';
import { computeChartAt } from './chart.js';
import { ChartError } from './errors.js';
import { initEphemeris, type EphemerisContext } from './ephemeris.js';
import { computeHouses } from './houses.js';
import { degreeInSign, normalize360, signedDifference, signOf } from './math.js';
import type { BirthData, ChartOptions, DavisonChart, DavisonPoint, NatalChart, ResolvedTime } from './types.js';

/**
 * Il tema di relazione di Ronald C. Davison, *Synastry: Understanding Human
 * Relations through Astrology* (Aurora Press, 1983), cap. 9, pp. 244-248: la
 * figura di un istante e di un luogo, non di punti medi.
 *
 * 1. **Il tempo** (p. 246): il punto medio fra le due nascite. Davison lo
 *    conta in tempo medio locale, ognuna sul suo meridiano, e il risultato
 *    «will give the Local Mean Time for the Meridian of the relationship
 *    horoscope»: è la media dei due istanti in Tempo Universale, letta sul
 *    meridiano medio.
 * 2. **Il luogo** (p. 247): la media aritmetica delle due latitudini e delle
 *    due longitudini, col segno («If one Longitude is East of Greenwich and
 *    the other West, the same procedure as in the case of North and South
 *    Latitude applies»). Non un punto della sfera: «it is
 *    purely symbolic and a spacial median».
 * 3. **Il Medio Cielo** (p. 247): di solito il Medio Cielo dell'istante medio
 *    non coincide col punto medio dei due Medi Cieli natali; l'istante serve a scegliere
 *    quale dei due punti medi opposti dei Medi Cieli natali vale, e l'ora si
 *    sposta «by the small amount necessary to produce the required
 *    Midheaven». Qui: il punto medio più vicino al Medio Cielo dell'istante
 *    medio, e l'istante più vicino a quello medio che lo porta in decima.
 *
 * Le case sono quelle chieste, di Placido se non si dice: è il sistema di
 * Davison (p. 160, e «the Placidian fifth house» a p. 261). Lo zodiaco è il tropicale
 * del libro.
 *
 * L'esempio del libro, i Windsor, ha due conti che non coincidono: a p. 248 la
 * figura «can now be calculated for 1.44 a.m. L.M.T.», l'istante medio prima
 * della correzione, mentre la ruota di p. 264 è disegnata per le 4.27 G.M.T.,
 * l'istante corretto. Il motore segue il metodo di p. 247 e la ruota.
 */

export const DAVISON_SOURCE =
  'Ronald C. Davison, Synastry: Understanding Human Relations through Astrology (Aurora Press, 1983), ' +
  'cap. 9, pp. 244-248: il punto medio nel tempo (p. 246), nel luogo (p. 247) e la correzione dell\'ora sul ' +
  'punto medio dei due Medi Cieli natali (p. 247); le case di Placido (pp. 160, 261)';
export const DAVISON_NOTE =
  'Il luogo è la media aritmetica delle coordinate, non un punto medio sulla sfera, e può cadere in mare ' +
  '(p. 247). L\'ora è in tempo medio locale del meridiano medio, come la dà Davison. Nell\'esempio dei ' +
  'Windsor il libro scrive l\'ora prima della correzione (p. 248) e disegna la ruota per quella corretta ' +
  '(p. 264): qui vale la correzione.';

/** Gradi di cui il Medio Cielo avanza in un giorno, all'incirca: il passo della ricerca. */
const MC_PER_GIORNO = 360.985_647;
/** Si smette quando il Medio Cielo è a meno di un millesimo di secondo d'arco. */
const PRECISIONE_GRADI = 1 / 3_600_000;

function punto(longitude: number): DavisonPoint {
  const lon = normalize360(longitude);
  return { longitude: lon, sign: signOf(lon), signDegree: degreeInSign(lon) };
}

/** Il Medio Cielo di un istante, nel luogo dato, tropicale. */
function medioCielo(julianDay: number, latitude: number, longitude: number, context: EphemerisContext): number {
  return computeHouses(julianDay, latitude, longitude, 'placidus', context).angles.midheaven;
}

/**
 * L'istante, il più vicino a `start`, in cui il Medio Cielo del luogo è
 * `target`. Lo scarto iniziale è sotto i 90°, cioè sotto le sei ore.
 */
function istanteDelMedioCielo(
  start: number,
  target: number,
  latitude: number,
  longitude: number,
  context: EphemerisContext,
): number {
  let julianDay = start;
  for (let giro = 0; giro < 30; giro++) {
    const scarto = signedDifference(target, medioCielo(julianDay, latitude, longitude, context));
    if (Math.abs(scarto) < PRECISIONE_GRADI) return julianDay;
    julianDay += scarto / MC_PER_GIORNO;
  }
  throw new ChartError('ERRORE_EFFEMERIDI', 'L\'ora del tema di Davison non converge sul Medio Cielo voluto.');
}

/**
 * L'istante come lo vuole un tema: in tempo medio locale del meridiano dato,
 * al secondo, col giorno giuliano trovato, che è quello con cui la figura si
 * calcola.
 */
function momentoLocale(
  julianDay: number,
  latitude: number,
  longitude: number,
  timeKnown: boolean,
): { birth: BirthData; time: ResolvedTime } {
  const millis = Math.round(((julianDay - 2440587.5) * 86_400_000) / 1000) * 1000;
  const utc = DateTime.fromMillis(millis, { zone: 'utc' });
  // Lo scarto del tempo medio locale come lo conta `time.ts`: al secondo intero.
  const offsetMinutes = Math.round(longitude * 240) / 60;
  const local = utc.setZone(FixedOffsetZone.instance(offsetMinutes));

  const birth: BirthData = {
    date: local.toFormat('yyyy-MM-dd'),
    timezone: 'UTC',
    clock: 'tempo-medio-locale',
    latitude,
    longitude,
  };
  if (timeKnown) birth.time = local.toFormat('HH:mm:ss');

  return {
    birth,
    time: {
      julianDayUT: julianDay,
      utc: utc.toISO({ suppressMilliseconds: true }) ?? '',
      local: local.toISO({ suppressMilliseconds: true }) ?? '',
      offsetMinutes,
      timeKnown,
      clock: 'tempo-medio-locale',
    },
  };
}

/**
 * Il tema di relazione di Davison da due temi natali.
 *
 * Prende i temi e non i dati di nascita, come `computeComposite`: l'istante
 * e il luogo di ognuno sono quelli del tema già risolto. Le opzioni sono
 * quelle della figura (case, orbite, aspetti minori, dignità).
 */
export function computeDavison(a: NatalChart, b: NatalChart, options: ChartOptions = {}): DavisonChart {
  const tropicale = (c: NatalChart): boolean => c.zodiac === 'tropicale';
  if (!tropicale(a) || !tropicale(b) || (options.zodiac !== undefined && options.zodiac !== 'tropicale')) {
    throw new ChartError(
      'ZODIACO_NON_TROPICALE',
      'Il tema di Davison si calcola nello zodiaco tropicale, quello del libro: i Medi Cieli natali da cui ' +
        "si corregge l'ora sono tropicali.",
    );
  }

  const warnings: string[] = [];
  const latitude = (a.input.latitude + b.input.latitude) / 2;
  const longitude = (a.input.longitude + b.input.longitude) / 2;
  const meanJulianDay = (a.time.julianDayUT + b.time.julianDayUT) / 2;
  const timeKnown = a.time.timeKnown && b.time.timeKnown;
  const context = initEphemeris(options.ephemerisPath);

  const medio = momentoLocale(meanJulianDay, latitude, longitude, timeKnown);
  const result: Omit<DavisonChart, 'chart'> = {
    source: DAVISON_SOURCE,
    note: DAVISON_NOTE,
    place: { latitude, longitude },
    meanMoment: { julianDayUT: meanJulianDay, utc: medio.time.utc, localMeanTime: medio.time.local },
    warnings,
  };

  let julianDay = meanJulianDay;
  if (timeKnown && a.angles && b.angles) {
    const mcMedio = medioCielo(meanJulianDay, latitude, longitude, context);
    const vicino = normalize360(a.angles.midheaven + signedDifference(b.angles.midheaven, a.angles.midheaven) / 2);
    const opposto = normalize360(vicino + 180);
    const target =
      Math.abs(signedDifference(vicino, mcMedio)) <= Math.abs(signedDifference(opposto, mcMedio)) ? vicino : opposto;
    julianDay = istanteDelMedioCielo(meanJulianDay, target, latitude, longitude, context);
    result.midheavenCorrection = {
      natal: [a.angles.midheaven, b.angles.midheaven],
      atMeanMoment: punto(mcMedio),
      target: punto(target),
      other: punto(target + 180),
      minutes: (julianDay - meanJulianDay) * 1440,
    };
  } else {
    warnings.push(
      "Un'ora di nascita è ignota: l'istante è la media dei due mezzogiorni, senza correzione sul Medio Cielo, " +
        'e la figura non ha case né assi. Davison: «it is obviously not possible to define an exact meeting ' +
        'point in time» (p. 245).',
    );
  }

  const { birth, time } = momentoLocale(julianDay, latitude, longitude, timeKnown);
  const chart = computeChartAt(
    birth,
    { ...options, zodiac: 'tropicale' },
    {
      resolution: { time, warnings: [] },
      missingTimeWarning: 'Figura senza case: senza le due ore di nascita il tema di Davison non ha un istante esatto.',
    },
  );

  return { ...result, chart };
}
