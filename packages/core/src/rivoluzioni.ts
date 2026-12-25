import { DateTime, IANAZone } from 'luxon';
import { findAyanamsa, zodiacContext } from './ayanamsa.js';
import { computeChartAt } from './chart.js';
import { lillyHouse } from './condizioni-lilly.js';
import { LILLY_PLANETS } from './dignita-lilly.js';
import { domicileLord } from './dignita.js';
import { ChartError } from './errors.js';
import { computeBodies, initEphemeris, type EphemerisContext } from './ephemeris.js';
import { houseOf } from './houses.js';
import { confrontaScarti, degreeInSign, normalize360, signedDifference, signOf } from './math.js';
import { julianDayToISO } from './roots.js';
import { validatePlace } from './place.js';
import { resolveTime } from './time.js';
import { morinRevolutionDirections } from './revolutive-morin.js';
import {
  MORIN_CELESTIAL_STATE_NOTE,
  MORIN_CELESTIAL_STATE_SOURCE,
  MORIN_ORBS_OF_VIRTUE,
  morinCelestialStates,
} from './stato-morin.js';
import { MORIN_PEREGRINE_SOURCE, MORIN_PRINCIPAL_PLACES_SOURCE, morinPrincipalPlaces } from './triplicita-morin.js';
import type {
  BirthData,
  BodyId,
  ChartOptions,
  MorinAngle,
  MorinAspect,
  MorinMinorAspect,
  MorinMinorContact,
  MorinRadicalContact,
  MorinReturn,
  MorinSignRelation,
  NatalChart,
  PlanetReturn,
  ResolvedTime,
  ReturnChart,
  ReturnPlace,
  ReturnPlaceConvention,
  ReturnRequest,
  Zodiac,
} from './types.js';

/**
 * Le rivoluzioni: il ritorno del Sole, o della Luna, alla longitudine che
 * aveva alla nascita, e la figura eretta in quell'istante.
 *
 * - La **solare** è di Lilly (*Christian Astrology*, 1647, cap. CLXXII,
 *   pp. 734-736): «the returne of the ☉ to that very poynt wherein at the
 *   Radix … he was». Le «due correzioni» di Morin (*Astrologia Gallica*,
 *   1661, XXIII.5, p. 602), l'equazione del tempo e la differenza dei
 *   meridiani, sono già nel calcolo in Tempo Universale.
 * - La **lunare** è di Morin (XXIII.9, p. 634), che Lilly non tratta: la Luna
 *   torna al suo luogo «in Ecliptica, non habita ratione ejus latitudinis
 *   radicalis», cioè in longitudine.
 *
 * - La **siderale**, solare e lunare, è di Bradley (*Solar and Lunar Returns*,
 *   1948, cap. 2, pp. 18-26): il ritorno alla longitudine radicale contata dal
 *   punto vernale siderale, cioè con l'ayanamsa Fagan/Bradley e nessun altro.
 *   Si chiede con lo zodiaco siderale, e non porta le aggiunte di Lilly né
 *   quelle di Morin, che sono tropicali.
 *
 * Il luogo ha due convenzioni nominate (`ReturnPlaceConvention`), e la
 * risposta dice quale ha eretto la figura.
 *
 * Niente `async`: la catena passa dal modulo nativo (vedi `CLAUDE.md`).
 */

export const SOLAR_RETURN_SOURCE =
  'Lilly, Christian Astrology (1647), cap. CLXXII, pp. 734-736';
/** La lunare attua le cause della radice e della solare, ovunque il nativo sia. */
const SOLAR_IN_FORCE_SOURCE =
  "Morin, Astrologia Gallica (1661), XXIII.9, p. 634: la lunare attua le cause del radix e della rivoluzione del Sole; " +
  'la figura nel luogo dove il nativo si trova al ritorno, XXIII.4, p. 600';
export const LUNAR_RETURN_SOURCE =
  'Morin, Astrologia Gallica (1661), libro XXIII, cap. 9, p. 634';
export const SIDEREAL_RETURN_SOURCE =
  'Bradley, Solar and Lunar Returns (1948), cap. 2, pp. 18-26: il ritorno alla longitudine siderale, ' +
  'col punto vernale di Fagan/Bradley (Spica a 29°00\' della Vergine, p. 18)';
/** Il sistema di case di Bradley, che le superfici danno alla siderale quando non se ne chiede un altro. */
export const SIDEREAL_RETURN_HOUSES_SOURCE =
  'Bradley, Solar and Lunar Returns (1948), p. 21: Campano, «desirable in all instances» ma «not absolutely essential»';
export const RETURN_PLACE_SOURCES: Readonly<Record<ReturnPlaceConvention, string>> = {
  nascita:
    "il luogo di nascita: l'uso comune («Neoterici … ad latitudinem loci natalitii»), " +
    'Morin, Astrologia Gallica (1661), XXIII.4, p. 600; e l\'esempio di Lilly, Christian ' +
    'Astrology (1647), p. 735, alla latitudine della natività',
  presenza:
    'il luogo dove il nativo si trova al ritorno («ego autem ad latitudinem loci in quo ' +
    'reperitur Natus»), Morin, Astrologia Gallica (1661), XXIII.4, p. 600',
};
/** Ciò che Bradley aggiunge alle due convenzioni del luogo, nella siderale. */
export const SIDEREAL_RETURN_PLACE_NOTES: Readonly<Record<ReturnPlaceConvention, string>> = {
  nascita: 'Bradley non dà una regola per il luogo del ritorno',
  presenza:
    'e così Bradley, senza farne una regola: i ritorni di Freud, nato a Freiberg, eretti a Londra dove ' +
    'viveva (Solar and Lunar Returns, 1948, pp. 24 e 26)',
};
export const LILLY_RETURN_FORTUNE_SOURCE =
  'Lilly, Christian Astrology (1647), p. 736: Ascendente della rivoluzione + Luna radicale − Sole radicale';
export const MORIN_RETURN_SOURCE =
  'Morin, Astrologia Gallica (1661), libro XXIII: le case del radix e della rivoluzione (legge 10, p. 667; ' +
  'cap. XIX, pp. 669-670), gli angoli opposti, in trigono o in quadrato (leggi 5-6, p. 666), i ritorni ai luoghi ' +
  'e agli aspetti radicali (leggi 13-14, pp. 667-668), i dispositori (legge 20, p. 668)';
export const MORIN_CONTACTS_SOURCE =
  "Morin, Astrologia Gallica (1661): fra due pianeti i contatti completi, con l'arco negli orbi di virtù di tutti e due " +
  "(XVI, sez. I, cap. XIV, p. 367; gli orbi, pp. 366-367); all'Ascendente e al Medio Cielo quelli nell'orbe del pianeta (p. " +
  "367); alle altre cuspidi le sole congiunzioni nell'orbe del pianeta (XVIII, p. 434). Gli incompleti, nell'orbe di uno " +
  'solo, per Morin hanno un effetto oscuro e non sono elencati. Archi in longitudine: Morin li misura sul circolo massimo, e ' +
  'alle cuspidi sul loro circolo di posizione';
export const MORIN_MINORS_SOURCE =
  'Morin, Astrologia Gallica (1661), libro XVI, sez. I: il semisestile (30°, «dodectilis») e il quinconce (150°) dei ' +
  'luoghi radicali (cap. IV, pp. 352-353), efficaci solo entro 2° (cap. XIV, p. 368); quintile, biquintile e ' +
  'sesquiquadrato li rifiuta (p. 353)';
export const MORIN_RETURN_FORTUNE_SOURCE =
  'Morin, Astrologia Gallica (1661), XXIII.5, p. 607 (come nella natività, contro Origano) e XXII.3.6, ' +
  'pp. 558-559: Ascendente + Luna − Sole della rivoluzione, senza inversione notturna';
export const LILLY_RETURN_OVERLAY_SOURCE =
  'Lilly, Christian Astrology (1647), p. 737, e il giudizio svolto di p. 783: i significatori del radix nelle case ' +
  'in cui stanno nella rivoluzione, coi cinque gradi di p. 33';
export const LILLY_PLANET_RETURNS_SOURCE =
  'Lilly, Christian Astrology (1647), cap. CLXXIII, pp. 738-740 (nessuna orbita data)';

/** Moto medio della Luna, gradi al giorno: serve solo alla prima stima. */
const MEAN_LUNAR_MOTION = 13.176;
/** Il mese siderale in giorni: il passo per scavalcare un ritorno già passato. */
const SIDEREAL_MONTH = 27.321_66;
/** L'anno tropico in giorni: la prima stima della solare. */
const TROPICAL_YEAR = 365.242_19;
/** L'anno siderale in giorni: la prima stima della solare siderale. */
const SIDEREAL_YEAR = 365.256_36;
/**
 * Dove le effemeridi finiscono: il 28 aprile 3003, provato su Moshier, che
 * risponde anche dove i file di Swiss Ephemeris non arrivano. Un ritorno
 * oltre è una data che non si può chiedere, non un guasto del calcolo.
 */
const EPHEMERIS_END = 2_818_000;
/** L'ultimo anno in cui un ritorno del Sole può cadere, per chi compie gli anni prima di `EPHEMERIS_END`. */
export const LAST_RETURN_YEAR = 3003;
/** Un millisecondo, in giorni: la ricerca si ferma quando il passo è più corto. */
const PRECISION_DAYS = 1 / 86_400_000;

/**
 * Calcola la rivoluzione solare di un anno o la lunare che segue un giorno.
 *
 * Prende il tema e non i dati di nascita, come `computeTransits`: il luogo
 * radicale a cui il corpo torna è quello del tema che si ha sotto gli occhi.
 * Le opzioni sono quelle della figura (case, orbite, dignità): il sistema di
 * case, se non è detto, è quello del tema. Lo zodiaco è quello del tema, e
 * le opzioni non possono cambiarlo: siderale vuol dire la rivoluzione di
 * Bradley, con l'ayanamsa `fagan-bradley`.
 *
 * @example
 * ```ts
 * const natal = computeNatalChart(nascita);
 * const solare = computeReturn(natal, { kind: 'solare', year: 2027 });
 * ```
 */
export function computeReturn(
  natal: NatalChart,
  request: ReturnRequest,
  options: ChartOptions = {},
): ReturnChart {
  const zodiac = returnZodiac(natal, options);
  const kind: unknown = request.kind;
  if (kind !== 'solare' && kind !== 'lunare') {
    throw new ChartError('DATA_NON_VALIDA', `Rivoluzione "${String(kind)}" sconosciuta: ammesse solare e lunare.`);
  }

  const bodyId = kind === 'solare' ? 'sole' : 'luna';
  const radical = natal.bodies.find((body) => body.id === bodyId);
  if (!radical) {
    throw new ChartError(
      'CORPO_SCONOSCIUTO',
      `La rivoluzione ${kind} vuole ${kind === 'solare' ? 'il Sole' : 'la Luna'} fra i corpi del tema.`,
    );
  }

  const school: unknown = request.school ?? (zodiac === 'siderale' ? undefined : 'lilly');
  if (school !== undefined && school !== 'lilly' && school !== 'morin') {
    throw new ChartError('DATA_NON_VALIDA', `Scuola "${String(school)}" sconosciuta: ammesse lilly e morin.`);
  }
  if (zodiac === 'siderale' && school !== undefined) {
    throw new ChartError(
      'ZODIACO_NON_TROPICALE',
      `Le aggiunte di ${school === 'lilly' ? 'Lilly' : 'Morin'} sono tropicali: la rivoluzione siderale è di ` +
        'Bradley, e le scuole non si mescolano.',
    );
  }

  if (request.directionsAt && school !== 'morin') {
    throw new ChartError('DATA_NON_VALIDA', 'Le direzioni di una rivoluzione sono di Morin: vogliono la scuola morin.');
  }

  if (request.solarPlace && (school !== 'morin' || kind !== 'lunare')) {
    throw new ChartError('DATA_NON_VALIDA', 'Il luogo della solare in corso vale con la rivoluzione lunare di Morin.');
  }

  const place = returnPlace(natal, request.place, zodiac);
  const context =
    zodiac === 'siderale'
      ? zodiacContext(initEphemeris(options.ephemerisPath), { zodiac, ayanamsa: 'fagan-bradley' })
      : initEphemeris(options.ephemerisPath);
  const warnings: string[] = [];

  const julianDay =
    kind === 'solare'
      ? solarReturn(natal, radical.longitude, request.year, zodiac, context)
      : lunarReturn(natal, radical.longitude, request.from, place.timezone, context);

  const timeKnown = natal.time.timeKnown;
  if (!timeKnown) {
    warnings.push(
      `Ora di nascita ignota: ${kind === 'solare' ? 'il Sole radicale è quello' : 'la Luna radicale è quella'} ` +
        "di mezzogiorno, e l'istante del ritorno può scostarsi di circa dodici ore. La figura non ha " +
        'case, assi né Parte di Fortuna.',
    );
  }

  const { birth, time } = figureMoment(julianDay, place, timeKnown);
  const chart = computeChartAt(
    birth,
    {
      ...options,
      zodiac,
      ...(zodiac === 'siderale' ? { ayanamsa: 'fagan-bradley' as const } : {}),
      houseSystem: options.houseSystem ?? natal.houseSystem,
    },
    {
      resolution: { time, warnings: [] },
      missingTimeWarning:
        'Figura senza case: senza ora di nascita il ritorno non ha un istante abbastanza certo per gli assi.',
    },
  );

  const result: ReturnChart = {
    kind,
    body: bodyId,
    source:
      zodiac === 'siderale' ? SIDEREAL_RETURN_SOURCE : kind === 'solare' ? SOLAR_RETURN_SOURCE : LUNAR_RETURN_SOURCE,
    natalLongitude: radical.longitude,
    request: kind === 'solare' ? { year: request.year } : { from: request.from },
    place,
    chart,
    warnings,
  };

  if (school === 'morin') {
    const morin = morinComparison(natal, chart);
    if (morin) {
      result.morin = morin;
      if (kind === 'lunare') {
        const inCorso = solarInForce(natal, julianDay, request.solarPlace, options, context);
        if (inCorso) {
          result.solarInForce = inCorso;
          if (!inCorso.return) {
            warnings.push(
              `Per Morin la lunare si giudica con la solare in corso, quella del ${inCorso.date.slice(0, 10)} (XXIII.9, p. 634): ` +
                "non c'è perché non è detto dove il nativo si trovasse allora.",
            );
          }
        }
      }
      if (request.directionsAt) {
        const fine =
          kind === 'solare'
            ? converge('sole', radical.longitude, julianDay + TROPICAL_YEAR, context)
            : converge('luna', radical.longitude, julianDay + SIDEREAL_MONTH, context);
        morin.directions = morinRevolutionDirections(natal, chart, kind, request.directionsAt, fine, context);
      }
    } else if (request.solarPlace) {
      throw new ChartError('ORA_NON_VALIDA', "La solare in corso vuole l'ora di nascita.");
    } else if (request.directionsAt) {
      throw new ChartError('ORA_NON_VALIDA', "Le direzioni della rivoluzione vogliono l'ora di nascita.");
    }
  } else if (school === 'lilly' && kind === 'solare') {
    Object.assign(result, lillyAdditions(natal, chart));
  }

  return result;
}

/**
 * Lo zodiaco della rivoluzione: quello del tema, che le opzioni non possono
 * cambiare. Il siderale è solo quello di Bradley, che conta dal punto vernale
 * di Fagan/Bradley (p. 18): un altro ayanamsa darebbe un ritorno che nessun
 * autore calcola.
 */
function returnZodiac(natal: NatalChart, options: ChartOptions): Zodiac {
  if (options.zodiac !== undefined && options.zodiac !== natal.zodiac) {
    throw new ChartError(
      'ZODIACO_NON_TROPICALE',
      `Il tema è nello zodiaco ${natal.zodiac} e la rivoluzione è chiesta nel ${options.zodiac}: ` +
        'vanno calcolati nello stesso zodiaco.',
    );
  }
  if (natal.zodiac === 'tropicale') return 'tropicale';
  const ayanamsa = options.ayanamsa ?? natal.ayanamsa?.id;
  if (ayanamsa !== 'fagan-bradley' || natal.ayanamsa?.id !== 'fagan-bradley') {
    throw new ChartError(
      'AYANAMSA_NON_VALIDO',
      `La rivoluzione siderale è di Bradley, che conta dal punto vernale di ${findAyanamsa('fagan-bradley').name} ` +
        `(Solar and Lunar Returns, 1948, p. 18): il tema e la rivoluzione vogliono l'ayanamsa fagan-bradley, non ` +
        `${ayanamsa ?? natal.ayanamsa?.id ?? 'quello predefinito'}.`,
    );
  }
  return 'siderale';
}

/** Il luogo della figura: quello dove il nativo si trova, se dato, o quello di nascita. */
function returnPlace(natal: NatalChart, presence: ReturnRequest['place'], zodiac: Zodiac): ReturnPlace {
  const source = (convention: ReturnPlaceConvention): string =>
    zodiac === 'siderale'
      ? `${RETURN_PLACE_SOURCES[convention]}; ${SIDEREAL_RETURN_PLACE_NOTES[convention]}`
      : RETURN_PLACE_SOURCES[convention];
  if (presence === undefined) {
    return {
      latitude: natal.input.latitude,
      longitude: natal.input.longitude,
      timezone: natal.input.timezone,
      convention: 'nascita',
      source: source('nascita'),
    };
  }
  validatePlace(presence);
  if (!IANAZone.isValidZone(presence.timezone)) {
    throw new ChartError(
      'FUSO_ORARIO_NON_VALIDO',
      `Fuso orario "${presence.timezone}" sconosciuto: atteso un identificatore IANA, es. Europe/Rome.`,
    );
  }
  return {
    latitude: presence.latitude,
    longitude: presence.longitude,
    timezone: presence.timezone,
    convention: 'presenza',
    source: source('presenza'),
  };
}

/**
 * La solare che ha aperto l'anno in cui cade una lunare di Morin, col suo
 * confronto se si sa dove il nativo fosse allora. Prima del primo ritorno del
 * Sole non ce n'è una: vale il radix.
 */
function solarInForce(
  natal: NatalChart,
  moonReturn: number,
  place: ReturnRequest['solarPlace'],
  options: ChartOptions,
  context: EphemerisContext,
): ReturnChart['solarInForce'] {
  const sun = natal.bodies.find((body) => body.id === 'sole');
  if (!sun) return undefined;
  let years = Math.floor((moonReturn - natal.time.julianDayUT) / TROPICAL_YEAR) + 1;
  let start = solarReturnAfter(natal, sun.longitude, years, context);
  while (years > 0 && start > moonReturn) start = solarReturnAfter(natal, sun.longitude, --years, context);
  if (years === 0) return undefined;
  const year = Number(natal.input.date.slice(0, 4)) + years;
  return {
    year,
    date: julianDayToISO(start, natal.input.timezone),
    source: SOLAR_IN_FORCE_SOURCE,
    ...(place ? { return: computeReturn(natal, { kind: 'solare', year, place, school: 'morin' }, options) } : {}),
  };
}

/** Il ritorno del Sole intorno al compleanno di `year`. */
function solarReturn(
  natal: NatalChart,
  target: number,
  year: number | undefined,
  zodiac: Zodiac,
  context: EphemerisContext,
): number {
  const birthYear = Number(natal.input.date.slice(0, 4));
  if (year === undefined || !Number.isInteger(year) || year <= birthYear || year > LAST_RETURN_YEAR) {
    throw new ChartError(
      'DATA_NON_VALIDA',
      `La rivoluzione solare vuole un anno intero dopo quello di nascita (${birthYear}), al più ${LAST_RETURN_YEAR}.`,
    );
  }
  if (zodiac === 'siderale') {
    return converge('sole', target, natal.time.julianDayUT + (year - birthYear) * SIDEREAL_YEAR, context);
  }
  return solarReturnAfter(natal, target, year - birthYear, context);
}

/**
 * Il ritorno del Sole dopo `years` anni compiuti: un anno tropico per anno, e
 * il Sole è a meno di un grado dal suo luogo, sicché la ricerca non può
 * prendere il ritorno di un altro anno. Con zero, la nascita. Lo usano anche
 * le profezioni di Lilly, il cui anno comincia qui (p. 716).
 */
export function solarReturnAfter(
  natal: NatalChart,
  target: number,
  years: number,
  context: EphemerisContext,
): number {
  if (years === 0) return natal.time.julianDayUT;
  return converge('sole', target, natal.time.julianDayUT + years * TROPICAL_YEAR, context);
}

/** Il primo ritorno della Luna dalla mezzanotte di `from`, nel fuso della figura. */
function lunarReturn(
  natal: NatalChart,
  target: number,
  from: string | undefined,
  timezone: string,
  context: EphemerisContext,
): number {
  if (from === undefined) {
    throw new ChartError('DATA_NON_VALIDA', 'La rivoluzione lunare vuole il giorno da cui cercarla.');
  }
  const start = resolveTime({ date: from, time: '00:00', timezone }).time.julianDayUT;
  if (start < natal.time.julianDayUT) {
    throw new ChartError(
      'DATA_NON_VALIDA',
      `Il giorno ${from} viene prima della nascita: il primo ritorno della Luna si cerca dopo.`,
    );
  }

  const moon = moonAt(start, context);
  const guess = start + normalize360(target - moon.longitude) / MEAN_LUNAR_MOTION;
  let julianDay = converge('luna', target, guess, context);
  // La stima può cadere sul ritorno di poco prima della mezzanotte: si passa al seguente.
  if (julianDay < start) julianDay = converge('luna', target, julianDay + SIDEREAL_MONTH, context);
  return julianDay;
}

function withinEphemeris(julianDay: number): void {
  if (julianDay > EPHEMERIS_END) {
    throw new ChartError('DATA_NON_VALIDA', 'Le effemeridi arrivano al 28 aprile 3003: il ritorno cercato cade dopo.');
  }
}

function moonAt(julianDay: number, context: EphemerisContext): { longitude: number; speed: number } {
  withinEphemeris(julianDay);
  const body = computeBodies(julianDay, ['luna'], context).bodies[0];
  if (!body) throw new ChartError('ERRORE_EFFEMERIDI', 'La Luna non è calcolabile per questo istante.');
  return body;
}

/**
 * L'istante in cui il corpo è alla longitudine `target`, col metodo di
 * Newton dalla stima: Sole e Luna non sono mai retrogradi, e la velocità non
 * si annulla. Si ferma al millisecondo; l'istante si scrive al secondo.
 */
export function converge(bodyId: 'sole' | 'luna', target: number, guess: number, context: EphemerisContext): number {
  let julianDay = guess;
  for (let step = 0; step < 50; step += 1) {
    withinEphemeris(julianDay);
    const body = computeBodies(julianDay, [bodyId], context).bodies[0];
    if (!body || body.speed <= 0) {
      throw new ChartError('ERRORE_EFFEMERIDI', `Il ritorno non è calcolabile: ${bodyId} senza posizione.`);
    }
    const delta = signedDifference(target, body.longitude) / body.speed;
    julianDay += delta;
    if (Math.abs(delta) < PRECISION_DAYS) return julianDay;
  }
  throw new ChartError('ERRORE_EFFEMERIDI', 'La ricerca del ritorno non converge.');
}

/**
 * L'istante del ritorno come lo vuole un tema: la data e l'ora da parete nel
 * fuso del luogo, al secondo, e il giorno giuliano trovato, che è quello con
 * cui la figura si calcola. Da UTC al fuso non c'è ambiguità; all'indietro sì,
 * nell'ora che il ritorno all'ora solare ripete.
 */
function figureMoment(
  julianDay: number,
  place: ReturnPlace,
  timeKnown: boolean,
): { birth: BirthData; time: ResolvedTime } {
  const millis = Math.round(((julianDay - 2440587.5) * 86_400_000) / 1000) * 1000;
  const utc = DateTime.fromMillis(millis, { zone: 'utc' });
  const local = utc.setZone(place.timezone);

  const birth: BirthData = {
    date: local.toFormat('yyyy-MM-dd'),
    timezone: place.timezone,
    latitude: place.latitude,
    longitude: place.longitude,
  };
  if (timeKnown) birth.time = local.toFormat('HH:mm:ss');

  return {
    birth,
    time: {
      julianDayUT: julianDay,
      utc: utc.toISO({ suppressMilliseconds: true }) ?? '',
      local: local.toISO({ suppressMilliseconds: true }) ?? '',
      offsetMinutes: local.offset,
      timeKnown,
    },
  };
}

/**
 * La Parte di Fortuna di una rivoluzione secondo Lilly (p. 736): «substract
 * the place of the ☉ in the Radix from the place of the ☽ in the Radix, and
 * adde unto what remaines the Signe ascending in the Revolution». I luminari
 * sono quelli del radix, e non c'è inversione notturna.
 */
export function lillyReturnFortune(revolutionAscendant: number, radixMoon: number, radixSun: number): number {
  return normalize360(revolutionAscendant + radixMoon - radixSun);
}

/**
 * Ciò che Lilly aggiunge alla figura solare: la sua ⊗, i significatori del
 * radix nelle case della rivoluzione, i ritorni dei pianeti.
 *
 * I significatori si guardano dove stanno «at the time of the Revolution» (p.
 * 737), non al loro luogo natale: a p. 783 «♄ Lord of the ascendant in the
 * radix, now in the sixt» è il ♄ della rivoluzione del 1644.
 */
function lillyAdditions(
  natal: NatalChart,
  chart: NatalChart,
): Pick<ReturnChart, 'lillyPartOfFortune' | 'houseOverlay' | 'planetReturns'> {
  const additions: Pick<ReturnChart, 'lillyPartOfFortune' | 'houseOverlay' | 'planetReturns'> = {};
  const radix = (id: BodyId) => natal.bodies.find((body) => body.id === id);

  const sun = radix('sole');
  const moon = radix('luna');
  if (chart.angles && sun && moon) {
    const longitude = lillyReturnFortune(chart.angles.ascendant, moon.longitude, sun.longitude);
    const house = lillyHouse(longitude, chart.houses);
    additions.lillyPartOfFortune = {
      longitude,
      sign: signOf(longitude),
      signDegree: degreeInSign(longitude),
      ...(house !== undefined ? { house } : {}),
      source: LILLY_RETURN_FORTUNE_SOURCE,
    };
  }

  if (chart.angles && natal.houses.length === 12 && chart.houses.length === 12) {
    const ascendantInRadix = houseOf(chart.angles.ascendant, natal.houses);
    if (ascendantInRadix !== undefined) {
      const houseInReturn = (id: BodyId) => {
        const body = chart.bodies.find((candidate) => candidate.id === id);
        return body && lillyHouse(body.longitude, chart.houses);
      };
      const jupiterHouse = houseInReturn('giove');
      const fortuneHouse = additions.lillyPartOfFortune?.house;
      additions.houseOverlay = {
        ascendantInRadix,
        radixLords: natal.houses.flatMap(({ number: house, sign }) => {
          const lord = domicileLord(sign, 'tradizionale');
          const returnHouse = houseInReturn(lord);
          return returnHouse === undefined ? [] : [{ house, sign, lord, returnHouse }];
        }),
        ...(jupiterHouse !== undefined ? { jupiterHouse } : {}),
        ...(fortuneHouse !== undefined ? { fortuneHouse } : {}),
        source: LILLY_RETURN_OVERLAY_SOURCE,
      };
    }
  }

  const seven = LILLY_PLANETS.flatMap((id) => {
    const natalBody = radix(id);
    const returned = chart.bodies.find((body) => body.id === id);
    return natalBody && returned ? [{ id, natal: natalBody.longitude, returned: returned.longitude }] : [];
  });
  const planets: PlanetReturn[] = seven.map(({ id, natal: own, returned }) => {
    let nearest = { body: id as BodyId, arc: signedDifference(returned, own) };
    for (const other of seven) {
      const arc = signedDifference(returned, other.natal);
      if (Math.abs(arc) < Math.abs(nearest.arc)) nearest = { body: other.id, arc };
    }
    return { body: id, ownArc: signedDifference(returned, own), nearest };
  });
  if (planets.length > 0) additions.planetReturns = { source: LILLY_PLANET_RETURNS_SOURCE, planets };

  return additions;
}

/** I sette pianeti, gli unici che Morin confronta: il libro XXIII non nomina altri corpi. */
const MORIN_PLANETS: readonly BodyId[] = ['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno'];

/** Gli aspetti che il libro XXIII nomina: le leggi quattro, il sestile a p. 645 e negli esempi. */
const MORIN_ASPECTS: ReadonlyArray<readonly [MorinAspect, number]> = [
  ['congiunzione', 0],
  ['sestile', 60],
  ['quadrato', 90],
  ['trigono', 120],
  ['opposizione', 180],
];

/**
 * La relazione per segno fra i due angoli, dalla distanza in segni. Le leggi 5-6
 * e il cap. XIX nominano l'opposizione, il trigono e il quadrato, la legge 3 lo
 * stesso grado; il sestile no, e qui non c'è (0.73.0).
 */
const MORIN_SIGN_RELATIONS: Readonly<Record<number, MorinSignRelation>> = {
  0: 'stesso segno',
  3: 'quadrato',
  4: 'trigono',
  6: 'opposizione',
  8: 'trigono',
  9: 'quadrato',
};

type Radicale = { id: BodyId; longitude: number };

/** Gli archi di `longitude` da ogni luogo e aspetto dei radicali, dal più stretto. */
function radicalArcs<A extends string>(
  longitude: number,
  radix: readonly Radicale[],
  aspects: ReadonlyArray<readonly [A, number]>,
): Array<{ body: BodyId; aspect: A; arc: number }> {
  return radix
    .flatMap((body) =>
      aspects.flatMap(([aspect, angle]) =>
        (angle === 0 || angle === 180 ? [angle] : [angle, -angle]).map((side) => ({
          body: body.id,
          aspect,
          arc: signedDifference(longitude, normalize360(body.longitude + side)),
        })),
      ),
    )
    .sort((a, b) => confrontaScarti(Math.abs(a.arc), Math.abs(b.arc)));
}

/** L'orbe di virtù di uno dei sette (XVI, cap. XIII, pp. 366-367). */
const orbeDi = (id: BodyId): number => (MORIN_ORBS_OF_VIRTUE as Partial<Record<BodyId, number>>)[id] ?? 0;

/** Il luogo o aspetto radicale dei sette più vicino a `longitude`. */
function nearestRadicalContact(
  longitude: number,
  radix: ReadonlyArray<{ id: BodyId; longitude: number }>,
): MorinRadicalContact | undefined {
  let best: MorinRadicalContact | undefined;
  for (const body of radix) {
    for (const [aspect, angle] of MORIN_ASPECTS) {
      for (const side of angle === 0 || angle === 180 ? [angle] : [angle, -angle]) {
        const arc = signedDifference(longitude, normalize360(body.longitude + side));
        if (best === undefined || Math.abs(arc) < Math.abs(best.arc)) best = { body: body.id, aspect, arc };
      }
    }
  }
  return best;
}

/** Gli aspetti che Morin aggiunge a quelli di Tolomeo (XVI, cap. IV, p. 352). */
const MORIN_MINOR_ASPECTS: ReadonlyArray<readonly [MorinMinorAspect, number]> = [
  ['semisestile', 30],
  ['quinconce', 150],
];

/** «Non esse efficaces sed tantùm partiles, saltem ad 2 graduum distantiam» (XVI, cap. XIV, pp. 367-368). */
const MORIN_MINOR_ORB = 2;

/**
 * Gli aspetti minori radicali entro 2° da `longitude`, dal più stretto. Stanno
 * a parte dal più vicino: lì un minore a 5°, che per Morin non agisce,
 * toglierebbe il posto a un maggiore a 6°, che agisce.
 */
function minorRadicalContacts(
  longitude: number,
  radix: ReadonlyArray<{ id: BodyId; longitude: number }>,
): MorinMinorContact[] {
  return radicalArcs(longitude, radix, MORIN_MINOR_ASPECTS).filter(({ arc }) => Math.abs(arc) <= MORIN_MINOR_ORB);
}

/**
 * Il confronto di Morin fra la rivoluzione e il radix (libro XXIII, capp.
 * XVIII-XIX). Vale per la solare e per la lunare, che Morin giudica con le
 * stesse leggi «tam ☉ quam ☽». Senza le case di tutte e due le figure non c'è.
 */
function morinComparison(natal: NatalChart, chart: NatalChart): MorinReturn | undefined {
  if (!natal.angles || !chart.angles || natal.houses.length !== 12 || chart.houses.length !== 12) return undefined;

  const seven = (bodies: NatalChart['bodies']) =>
    MORIN_PLANETS.flatMap((id) => {
      const body = bodies.find((candidate) => candidate.id === id);
      return body ? [body] : [];
    });
  const radix = seven(natal.bodies);
  const revolution = seven(chart.bodies);
  const radixHouse = (longitude: number): number => houseOf(longitude, natal.houses)!;
  const revolutionHouse = (longitude: number): number => houseOf(longitude, chart.houses)!;
  const contact = (longitude: number): MorinRadicalContact => nearestRadicalContact(longitude, radix)!;

  // Fra due pianeti l'aspetto è completo se ciascuno è nell'orbe dell'altro; un angolo un orbe non ce l'ha.
  const contacts = (longitude: number, own = Infinity): MorinRadicalContact[] =>
    radicalArcs(longitude, radix, MORIN_ASPECTS).filter(({ body, arc }) => Math.abs(arc) <= Math.min(own, orbeDi(body)));
  const minors = (longitude: number): MorinMinorContact[] => minorRadicalContacts(longitude, radix);

  const sun = revolution.find((body) => body.id === 'sole');
  const moon = revolution.find((body) => body.id === 'luna');
  if (!sun || !moon || radix.length !== 7) return undefined;

  const fortune = normalize360(chart.angles.ascendant + moon.longitude - sun.longitude);

  // La ⊗ del radix con la stessa formula: è da lì che Morin la prende (p. 607).
  const radixSun = radix.find((body) => body.id === 'sole')!;
  const radixMoon = radix.find((body) => body.id === 'luna')!;
  const radixFortune = normalize360(natal.angles.ascendant + radixMoon.longitude - radixSun.longitude);
  const ofRevolution = morinPrincipalPlaces(chart, revolution, fortune);
  const ofRadix = morinPrincipalPlaces(natal, radix, radixFortune);

  const angle = (longitude: number, radixLongitude: number): MorinAngle => {
    const distance = (Math.floor(longitude / 30) - Math.floor(radixLongitude / 30) + 12) % 12;
    const relation = MORIN_SIGN_RELATIONS[distance];
    return {
      longitude,
      radixLongitude,
      ...(relation ? { relation } : {}),
      radixHouse: radixHouse(longitude),
      nearest: contact(longitude),
      contacts: contacts(longitude),
      minors: minors(longitude),
    };
  };

  return {
    source: MORIN_RETURN_SOURCE,
    partOfFortune: {
      longitude: fortune,
      sign: signOf(fortune),
      signDegree: degreeInSign(fortune),
      house: revolutionHouse(fortune),
      radixHouse: radixHouse(fortune),
      source: MORIN_RETURN_FORTUNE_SOURCE,
    },
    ascendant: angle(chart.angles.ascendant, natal.angles.ascendant),
    midheaven: angle(chart.angles.midheaven, natal.angles.midheaven),
    planets: revolution.map((body) => {
      const own = radix.find((candidate) => candidate.id === body.id)!;
      return {
        id: body.id,
        sign: signOf(body.longitude),
        radixSign: signOf(own.longitude),
        house: revolutionHouse(body.longitude),
        radixHouse: radixHouse(body.longitude),
        natalHouse: radixHouse(own.longitude),
        dispositor: domicileLord(signOf(body.longitude), 'tradizionale'),
        radixDispositor: domicileLord(signOf(own.longitude), 'tradizionale'),
        ownArc: signedDifference(body.longitude, own.longitude),
        nearest: contact(body.longitude),
        contacts: contacts(body.longitude, orbeDi(body.id)),
        minors: minors(body.longitude),
      };
    }),
    radixPlaces: radix.map((body) => ({ id: body.id, house: revolutionHouse(body.longitude) })),
    radixCusps: natal.houses.map((house, index) => ({
      house: index + 1,
      revolutionHouse: revolutionHouse(house.longitude),
    })),
    revolutionCusps: chart.houses.map((house, index) => ({
      house: index + 1,
      radixHouse: radixHouse(house.longitude),
      nearest: contact(house.longitude),
      contacts: contacts(house.longitude).filter(({ aspect }) => aspect === 'congiunzione'),
    })),
    contactsSource: MORIN_CONTACTS_SOURCE,
    minorsSource: MORIN_MINORS_SOURCE,
    ...(ofRevolution && ofRadix
      ? {
          principalPlaces: {
            source: MORIN_PRINCIPAL_PLACES_SOURCE,
            peregrineSource: MORIN_PEREGRINE_SOURCE,
            revolution: ofRevolution,
            radix: ofRadix,
          },
        }
      : {}),
    celestialStates: {
      source: MORIN_CELESTIAL_STATE_SOURCE,
      note: MORIN_CELESTIAL_STATE_NOTE,
      revolution: morinCelestialStates(revolution),
      radix: morinCelestialStates(radix),
    },
  };
}
