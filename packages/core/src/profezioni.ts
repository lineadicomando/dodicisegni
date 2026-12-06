import { NATAL_POINT_NAMES } from './constants.js';
import { domicileLord } from './dignita.js';
import { LILLY_PLANETS, lillyTerms } from './dignita-lilly.js';
import { VALENS_PLANETS } from './dignita-valente.js';
import { ChartError } from './errors.js';
import { initEphemeris } from './ephemeris.js';
import { degreeInSign, normalize360, signOf } from './math.js';
import { julianDayToISO } from './roots.js';
import { solarReturnAfter } from './rivoluzioni.js';
import { resolveTime } from './time.js';
import type {
  BodyId,
  DirectedProfection,
  DirectionPromittor,
  LillyDirections,
  LillyProfection,
  LocalMoment,
  NatalChart,
  ProfectedPoint,
  ProfectionPointId,
  Profections,
  ValensProfection,
  ValensProfectedPoint,
  ZodiacSign,
} from './types.js';
import { ZODIAC_SIGNS } from './constants.js';

/**
 * Le profezioni: ogni luogo del tema avanza di un segno per anno.
 *
 * Due scuole, intere e mai mescolate.
 *
 * - **Lilly** (*Christian Astrology*, 1647, capp. CLXVI-CLXVII, pp. 715-720):
 *   ogni cuspide e ogni corpo tiene grado e minuto del radix, «the Signe onely
 *   varied»; si entra con gli anni compiuti (p. 718), e l'anno comincia quando
 *   il Sole torna al suo luogo (p. 716). Le mensili: l'anno solare in tredici
 *   parti uguali, un segno per parte, la prima col segno dell'anno (p. 716).
 *   Il signore dell'anno è il signore del segno che sorge, e due se ne sorge
 *   la metà (p. 720): sotto 15° del segno uno, da 15° due, del segno e del
 *   seguente (scelta del proprietario). I luoghi ilegiaci sono Ascendente,
 *   Medio Cielo, Sole, Luna e Parte di Fortuna (p. 718).
 * - **Valente** (*Anthologiae* IV.11, ed. Kroll, p. 174): per segni interi, da
 *   ogni punto; gli anni correnti tolte le dozzine, il resto contato col segno
 *   di partenza compreso, cioè gli anni compiuti di Lilly; l'anno passa a chi
 *   sta nel segno d'arrivo, e se è vuoto al suo signore.
 *
 * Niente `async`: passa da `solarReturnAfter`, che chiama il modulo nativo.
 */

export const LILLY_PROFECTION_SOURCE =
  'Lilly, Christian Astrology (1647), capp. CLXVI-CLXVII, pp. 715-720: un segno per anno, grado e minuto ' +
  'del radix (p. 716), gli anni compiuti (p. 718), l\'anno dal ritorno del Sole (p. 716), le mensili in ' +
  'tredici parti (p. 716), il signore dell\'anno (p. 720), i luoghi ilegiaci (p. 718)';
export const LILLY_LORD_OF_YEAR_RULE =
  'il signore del segno dell\'Ascendente profetto; da 15° del segno in su anche quello del segno seguente ' +
  '(«if the middle of a Signe ascend, then there will be two Lords», p. 720), coi domicili di p. 104';
export const VALENS_PROFECTION_SOURCE =
  'Vettio Valente, Anthologiae IV.11, ed. Kroll (1908), p. 174: per segni interi, gli anni tolte le dozzine ' +
  'contati col segno di partenza; l\'anno a chi sta nel segno d\'arrivo, o al suo signore (domicili I.2)';
export const VALENS_PROFECTION_NOTE =
  'Valente conta anche dai lotti della Fortuna, del Demone, di Eros e di Ananke (IV.11, p. 174): le loro ' +
  'formule non sono fra le pagine lette, e i lotti non sono profetti. Gli anni compiuti sono quelli di Lilly, ' +
  'dal ritorno del Sole: Valente non dice da quale istante l\'anno cominci.';

/** I luoghi ilegiaci di Lilly (p. 718). */
const HYLEGIACAL: ReadonlySet<ProfectionPointId> = new Set(['ascendente', 'medio-cielo', 'sole', 'luna', 'fortuna']);

/**
 * Le profezioni di Lilly e di Valente all'istante `moment`.
 *
 * Prende il tema, come le rivoluzioni. L'istante si legge nel fuso che porta;
 * gli anni compiuti sono i ritorni del Sole già passati a quell'istante.
 *
 * @example
 * ```ts
 * const profezioni = computeProfections(computeNatalChart(nascita), {
 *   date: '2026-12-06', timezone: 'Europe/Rome',
 * });
 * ```
 */
export function computeProfections(
  natal: NatalChart,
  moment: LocalMoment,
  options: { ephemerisPath?: string; directions?: boolean } = {},
): Profections {
  if (natal.zodiac !== 'tropicale') {
    throw new ChartError(
      'ZODIACO_NON_TROPICALE',
      'Le profezioni di Lilly e di Valente si contano qui nello zodiaco tropicale, quello delle loro tavole.',
    );
  }
  const sun = natal.bodies.find((body) => body.id === 'sole');
  if (!sun) throw new ChartError('CORPO_SCONOSCIUTO', 'Le profezioni vogliono il Sole fra i corpi del tema.');

  const { time, warnings: timeWarnings } = resolveTime(moment);
  const at = time.julianDayUT;
  if (at < natal.time.julianDayUT) {
    throw new ChartError('DATA_NON_VALIDA', `L'istante ${moment.date} viene prima della nascita.`);
  }

  const context = initEphemeris(options.ephemerisPath);
  const warnings = [...timeWarnings];
  if (!time.timeKnown) {
    warnings.push("Ora non indicata: l'istante è il mezzogiorno locale.");
  }

  // Gli anni compiuti: l'ultimo ritorno del Sole non successivo all'istante.
  const returnAt = (years: number): number => solarReturnAfter(natal, sun.longitude, years, context);
  let years = Math.max(0, Math.floor((at - natal.time.julianDayUT) / 365.2422));
  while (years > 0 && returnAt(years) > at) years -= 1;
  while (returnAt(years + 1) <= at) years += 1;
  const start = returnAt(years);
  const end = returnAt(years + 1);

  if (!natal.time.timeKnown) {
    warnings.push(
      "Ora di nascita ignota: il ritorno del Sole che apre l'anno può scostarsi di dodici ore, e senza " +
        'Ascendente non ci sono cuspidi, Medio Cielo, Parte di Fortuna né signore dell\'anno.',
    );
    if (Math.min(Math.abs(at - start), Math.abs(end - at)) < 1) {
      warnings.push("L'istante cade a meno di un giorno dal ritorno del Sole: anche gli anni compiuti sono incerti.");
    }
  }

  const timezone = moment.timezone;
  return {
    input: moment,
    time,
    yearsCompleted: years,
    year: { start: julianDayToISO(start, timezone), end: julianDayToISO(end, timezone) },
    lilly: lillyProfection(natal, years, start, end, at, timezone, options.directions ?? false),
    valens: valensProfection(natal, years),
    warnings,
  };
}

function lillyProfection(
  natal: NatalChart,
  years: number,
  start: number,
  end: number,
  at: number,
  timezone: string,
  directions: boolean,
): LillyProfection {
  // Il mese: un tredicesimo dell'anno solare, che qui è quello misurato fra
  // i due ritorni e non un numero fisso.
  const length = (end - start) / 13;
  const index = Math.min(Math.floor((at - start) / length), 12);
  const monthStart = start + index * length;

  const radix: Array<{ id: ProfectionPointId; longitude: number }> = [];
  if (natal.angles) {
    radix.push({ id: 'ascendente', longitude: natal.angles.ascendant });
    radix.push({ id: 'medio-cielo', longitude: natal.angles.midheaven });
  }
  for (const id of LILLY_PLANETS) {
    const body = natal.bodies.find((b) => b.id === id);
    if (body) radix.push({ id, longitude: body.longitude });
  }
  const sun = natal.bodies.find((b) => b.id === 'sole');
  const moon = natal.bodies.find((b) => b.id === 'luna');
  if (natal.angles && sun && moon) {
    // La Parte di Fortuna di Lilly è Asc + Luna − Sole di giorno e di notte
    // (p. 144); nella tavola del Mercante, p. 717, 1°44' ♍.
    radix.push({ id: 'fortuna', longitude: normalize360(natal.angles.ascendant + moon.longitude - sun.longitude) });
  }

  const points: ProfectedPoint[] = radix.map(({ id, longitude }) => {
    const profected = normalize360(longitude + 30 * years);
    return {
      id,
      name: pointName(natal, id),
      radix: longitude,
      longitude: profected,
      sign: signOf(profected),
      signDegree: degreeInSign(profected),
      monthSign: signOf(profected + 30 * index),
      hylegiacal: HYLEGIACAL.has(id),
    };
  });

  const result: LillyProfection = {
    source: LILLY_PROFECTION_SOURCE,
    houseSystem: natal.houses.length === 12 ? natal.houseSystem : undefined,
    month: {
      index: index + 1,
      start: julianDayToISO(monthStart, timezone),
      end: julianDayToISO(monthStart + length, timezone),
    },
    points,
    cusps: natal.houses.map((house) => {
      const longitude = normalize360(house.longitude + 30 * years);
      return { house: house.number, longitude, sign: signOf(longitude), signDegree: degreeInSign(longitude) };
    }),
  };

  const ascendant = points.find((point) => point.id === 'ascendente');
  if (ascendant) {
    const lords = [domicileLord(ascendant.sign, 'tradizionale')];
    if (ascendant.signDegree >= 15) {
      const next = signOf(ascendant.longitude + 30);
      const other = domicileLord(next, 'tradizionale');
      if (!lords.includes(other)) lords.push(other);
    }
    result.lordOfYear = { lords, ascendantDegree: ascendant.signDegree, rule: LILLY_LORD_OF_YEAR_RULE };
  }
  if (directions) result.directions = lillyDirections(points, result.cusps, start, timezone);
  return result;
}

export const LILLY_DIRECTIONS_SOURCE =
  'Lilly, Christian Astrology (1647), pp. 718-725: i cinque luoghi ilegiaci della figura profezionale diretti ' +
  'ai promittori; la distanza promittore − significatore, mai oltre 30° (p. 720); 30° = 365 g 5 h 49 m, ' +
  '1° = 12 g 4 h 12 m (p. 721); aspetti sinistri aggiunti e destri tolti (pp. 510-511); i giorni dall\'inizio ' +
  "dell'anno profezionale, cioè dal ritorno del Sole (p. 716)";
export const LILLY_DIRECTIONS_NOTE =
  'I promittori sono i sette, coi loro aspetti tolemaici destri e sinistri, antiscia e contrantiscia, ' +
  "l'inizio dei termini (al grado intero dove finisce il termine prima, come per Marte e Saturno a p. 723) e " +
  'le cuspidi della figura profezionale. Non ci sono le stelle fisse, che Lilly usa a p. 725 senza dire se si ' +
  'profettino, né Nodi e Parte di Fortuna, che non gettano raggi (pp. 510-511).';

/** 30° di direzione in giorni: 365 g 5 h 49 m (p. 721). */
const DAYS_PER_30 = 365 + 5 / 24 + 49 / 1440;

const DIRECTION_ASPECTS = [
  ['sestile', 60],
  ['quadrato', 90],
  ['trigono', 120],
] as const;

const NOMI_ASPETTI = { sestile: 'sestile', quadrato: 'quadrato', trigono: 'trigono', opposizione: 'opposizione' };

/**
 * Le profezioni dirette di Lilly: ogni luogo ilegiaco profetto avanza di 30°
 * nell'anno, e incontra i promittori della figura profezionale che gli stanno
 * davanti entro un segno. La figura è il radix avanzato tutto insieme, sicché
 * le distanze sono quelle del radix: cambiano i segni, e le date.
 */
function lillyDirections(
  points: readonly ProfectedPoint[],
  cusps: LillyProfection['cusps'],
  start: number,
  timezone: string,
): LillyDirections {
  const planets = points.filter((point) => (LILLY_PLANETS as readonly string[]).includes(point.id));
  const nome = (id: string): string => planets.find((p) => p.id === id)?.name ?? id;

  const promittors: Array<{ promittor: DirectionPromittor; longitude: number }> = [];
  for (const planet of planets) {
    const body = planet.id as BodyId;
    const lon = planet.longitude;
    promittors.push({ promittor: { kind: 'corpo', body, label: nome(body) }, longitude: lon });
    for (const [aspect, angle] of DIRECTION_ASPECTS) {
      promittors.push({
        promittor: { kind: 'aspetto', body, aspect, side: 'sinistro', label: `${NOMI_ASPETTI[aspect]} sinistro di ${nome(body)}` },
        longitude: normalize360(lon + angle),
      });
      promittors.push({
        promittor: { kind: 'aspetto', body, aspect, side: 'destro', label: `${NOMI_ASPETTI[aspect]} destro di ${nome(body)}` },
        longitude: normalize360(lon - angle),
      });
    }
    promittors.push({
      promittor: { kind: 'aspetto', body, aspect: 'opposizione', label: `opposizione di ${nome(body)}` },
      longitude: normalize360(lon + 180),
    });
    const antiscion = normalize360(180 - lon);
    promittors.push({ promittor: { kind: 'antiscion', body, label: `antiscion di ${nome(body)}` }, longitude: antiscion });
    promittors.push({
      promittor: { kind: 'contrantiscion', body, label: `contrantiscion di ${nome(body)}` },
      longitude: normalize360(antiscion + 180),
    });
  }
  for (const sign of ZODIAC_SIGNS) {
    let inizio = 0;
    for (const [ruler, fine] of lillyTerms(sign)) {
      promittors.push({
        promittor: { kind: 'termine', body: ruler, label: `termine di ${nome(ruler)} in ${sign}` },
        longitude: ZODIAC_SIGNS.indexOf(sign) * 30 + inizio,
      });
      inizio = fine;
    }
  }
  for (const cusp of cusps) {
    promittors.push({ promittor: { kind: 'cuspide', house: cusp.house, label: `cuspide della casa ${cusp.house}` }, longitude: cusp.longitude });
  }

  const list: DirectedProfection[] = [];
  for (const significator of points.filter((point) => point.hylegiacal)) {
    for (const { promittor, longitude } of promittors) {
      // Il significatore non incontra sé stesso, né la cuspide su cui sta.
      if (promittor.kind === 'corpo' && promittor.body === significator.id) continue;
      if (promittor.kind === 'cuspide') {
        if (significator.id === 'ascendente' && promittor.house === 1) continue;
        if (significator.id === 'medio-cielo' && promittor.house === 10) continue;
      }
      const arc = normalize360(longitude - significator.longitude);
      if (arc >= 30) continue;
      const days = (arc / 30) * DAYS_PER_30;
      list.push({
        significator: significator.id,
        promittor,
        longitude,
        arc,
        days,
        date: julianDayToISO(start + days, timezone),
      });
    }
  }
  const ordine = points.map((point) => point.id);
  list.sort((a, b) => ordine.indexOf(a.significator) - ordine.indexOf(b.significator) || a.days - b.days);

  return { source: LILLY_DIRECTIONS_SOURCE, note: LILLY_DIRECTIONS_NOTE, list };
}

export function valensProfection(natal: NatalChart, years: number): ValensProfection {
  const step = years % 12;
  const starts: Array<{ id: ProfectionPointId; sign: ZodiacSign }> = [];
  if (natal.angles) {
    starts.push({ id: 'ascendente', sign: signOf(natal.angles.ascendant) });
    starts.push({ id: 'medio-cielo', sign: signOf(natal.angles.midheaven) });
  }
  const planets = VALENS_PLANETS.flatMap((id) => {
    const body = natal.bodies.find((b) => b.id === id);
    return body ? [{ id: id, sign: body.sign }] : [];
  });
  starts.push(...planets);

  const points: ValensProfectedPoint[] = starts.map(({ id, sign }) => {
    const arrival = ZODIAC_SIGNS[(ZODIAC_SIGNS.indexOf(sign) + step) % 12] ?? sign;
    const occupants = planets.filter((planet) => planet.sign === arrival).map((planet) => planet.id);
    return {
      id,
      name: pointName(natal, id),
      radixSign: sign,
      sign: arrival,
      receivers: occupants.length > 0 ? occupants : [domicileLord(arrival, 'tradizionale')],
      empty: occupants.length === 0,
    };
  });

  return {
    source: VALENS_PROFECTION_SOURCE,
    note: VALENS_PROFECTION_NOTE,
    currentYear: years + 1,
    points,
  };
}

function pointName(natal: NatalChart, id: ProfectionPointId): string {
  if (id === 'ascendente' || id === 'medio-cielo' || id === 'fortuna') return NATAL_POINT_NAMES[id];
  return natal.bodies.find((body) => body.id === id)?.name ?? id;
}
