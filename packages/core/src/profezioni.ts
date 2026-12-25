import { NATAL_POINT_NAMES } from './constants.js';
import { domicileLord } from './dignita.js';
import { LILLY_PLANETS } from './dignita-lilly.js';
import { cuspideDellAngolo, LILLY_PROMITTORS_RULE, lillyFortune, lillyPromittors } from './promittori.js';
import { VALENS_PLANETS } from './dignita-valente.js';
import { ChartError } from './errors.js';
import { computeBodies, initEphemeris, type EphemerisContext } from './ephemeris.js';
import { arcForward, confrontaScarti, degreeInSign, normalize360, signOf } from './math.js';
import { julianDayToISO } from './roots.js';
import { converge, solarReturnAfter } from './rivoluzioni.js';
import { resolveTime } from './time.js';
import type {
  BodyId,
  DirectedProfection,
  LillyDirections,
  LillyProfection,
  LordOfYearDivision,
  LocalMoment,
  NatalChart,
  ProfectedPoint,
  ProfectionPointId,
  Profections,
  ReturnChart,
  ValensOwnTimes,
  ValensProfection,
  ValensProfectedPoint,
  ValensTransitPlace,
  ValensSubdivisions,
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
 *   seguente (scelta del proprietario). A p. 727 i signori sono invece due
 *   quasi sempre, e l'anno si divide coi gradi che mancano alla fine del
 *   segno: le due regole stanno accanto. I luoghi ilegiaci sono Ascendente,
 *   Medio Cielo, Sole, Luna e Parte di Fortuna (p. 718).
 * - **Valente** (*Anthologiae* IV.11, ed. Kroll, pp. 174-175): per segni interi, da
 *   ogni pianeta e dai quattro angoli («τὰ δ' κέντρα χρηματίζειν καὶ ἀπολύειν
 *   ἀπ' αὐτῶν τοὺς ἐνιαυτούς», p. 175, rr. 11-12): Discendente e Fondo Cielo
 *   sono i segni opposti all'Ascendente e al Medio Cielo; gli anni correnti tolte le dozzine, il resto contato col segno
 *   di partenza compreso, cioè gli anni compiuti di Lilly; l'anno passa a chi
 *   sta nel segno d'arrivo, e se è vuoto al suo signore. Si conta anche dai
 *   lotti della Fortuna e del Demone (IV.11, Pingree p. 165, § 32), con le
 *   formule di Valente; il mese, il giorno e le ore sono quelli che IV.28-29
 *   cita dalla scuola di Ermeia (ed. Pingree, pp. 194-195). In V.4 (pp.
 *   203-205) Valente dice i suoi, che stanno accanto (`ownTimes`).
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
export const LILLY_LORD_OF_YEAR_DIVISION_RULE =
  'l\'anno diviso fra due signori («as usually it will be so», p. 727): il signore del segno dell\'Ascendente ' +
  'profetto regge per i gradi che mancano alla fine del segno, a 365 g 5 h 49 m per 30° (p. 721), poi il ' +
  'signore del segno seguente fino al ritorno del Sole; i giorni dal ritorno del Sole (p. 716)';
export const VALENS_PROFECTION_SOURCE =
  'Vettio Valente, Anthologiae IV.11, ed. Kroll (1908), pp. 174-175: per segni interi, dai pianeti e dai ' +
  'quattro angoli (p. 175), gli anni tolte le dozzine contati col segno di partenza; l\'anno a chi sta nel ' +
  'segno d\'arrivo, o al suo signore (domicili I.2). Anche dai lotti (IV.11, ed. Pingree p. 165, § 32): la ' +
  'Fortuna di giorno dal Sole alla Luna, di notte dalla Luna al Sole finché la Luna è sopra la terra e dal ' +
  'Sole alla Luna dopo che è tramontata (III.14, Kroll p. 155); il Demone di giorno dalla Luna al Sole, di ' +
  'notte il contrario (II.22, Kroll p. 87); tutti e due contati dall\'oroscopo';
export const VALENS_PROFECTION_NOTE =
  'Valente conta anche da Eros e da Ananke (IV.11, Pingree p. 165): le loro formule (IV.25, p. 192) Pingree ' +
  'le stampa fra parentesi quadre, cioè le espunge, e i due lotti non sono profetti. La Luna è sopra la ' +
  'terra se sta nel semicerchio dell\'eclittica dal Discendente all\'Ascendente, come il Sole per la setta. ' +
  'Nei segni vuoti Valente guarda anche i pianeti che vi passano in transito, e sono loro a ricevere (IV.11, § 31, ' +
  'p. 165): quelli dell\'istante chiesto stanno accanto al signore del segno (§ 28), che non sostituiscono. ' +
  'Gli anni compiuti sono quelli di Lilly, dal ritorno del Sole: Valente non dice da quale istante l\'anno ' +
  'cominci.';
export const VALENS_SUBDIVISIONS_SOURCE =
  'Vettio Valente, Anthologiae IV.28-29, ed. Pingree (1986), pp. 194-195, che cita la scuola di Ermeia ' +
  '(IV.27, p. 193): il mese di giorno dal Sole di transito al Sole natale, di notte dalla Luna di transito ' +
  'alla Luna natale (la Luna è di Pingree: il codice S ha «τοῦ παροδικοῦ ἡλίου»), e altrettanti segni dal ' +
  'segno dell\'anno; il giorno: gli anni compiuti per 5, più i giorni dal compleanno e gli intercalari, tolte ' +
  'le dozzine, «dando un voto a ciascun segno» dal segno del mese (il «¼» e il conto dalla Luna natale ' +
  'Pingree li espunge); le ore «a due a due dall\'ora natale», dal segno del giorno';
export const VALENS_SUBDIVISIONS_NOTE =
  'Il conto è alla lettera: dal luminare di transito a quello natale, sicché il segno del mese arretra ' +
  'quando il luminare avanza, e con la Luna cambia ogni due o tre giorni. Gli anni per 5 più i giorni e gli ' +
  'intercalari sono i giorni passati dalla nascita: qui si contano a giorni di 24 ore dall\'istante di ' +
  'nascita, sicché giorno e ore cominciano all\'ora natale, e le ore sono uguali; con l\'anno, il primo ' +
  'giorno va al segno del mese. Il segno della sizigia prenatale e l\'inizio del mese dall\'età della Luna ' +
  '(IV.28 §§ 3-4) non sono calcolati. Le regole di Valente stesso, in V.4, stanno a parte.';
export const VALENS_OWN_TIMES_SOURCE =
  'Vettio Valente, Anthologiae V.4, ed. Pingree (1986), pp. 203-205: i mesi che per esperienza sua operano, quelli in ' +
  'cui il Sole passa nei segni a cui arrivano gli anni, nei loro quadrati e negli opposti, e allo stesso modo Marte, ' +
  'Venere, Mercurio e la Luna (§ 8); il giorno: gli anni compiuti per 5¼ più i giorni dal compleanno, tolte le ' +
  'dozzine, un segno per giorno dall\'Ascendente (§§ 12 e 18-21); e, riferiti da Valente, il mese e il giorno del «re»: ' +
  'dal Sole di transito alla Luna natale, e dalla Luna di transito al Sole natale, e altrettanti dall\'Ascendente ' +
  '(§§ 1-3)';
export const VALENS_OWN_TIMES_NOTE =
  'Tutto per segni interi. I mesi sono i passaggi del Sole nei segni entro l\'anno, da un ritorno al seguente: il segno ' +
  'del Sole natale vi compare due volte. Il giorno ha lo stesso numero di IV.29, ma parte dall\'Ascendente e non dal ' +
  'segno del mese; comincia all\'ora natale, e il primo va all\'Ascendente. Senza ora di nascita il giorno e il «re» non ' +
  'ci sono. Non sono calcolati il conto dalla Luna che «alcuni» preferiscono (§ 12), il mese dal signore della sizigia ' +
  'o dalla distanza natale della Luna dal Sole (§§ 4-7), le fasi (§ 9) e l\'inclinazione della Luna (§ 14).';

/**
 * Il giorno da chiedere per le profezioni dell'anno che una rivoluzione solare
 * apre: un giorno dopo l'istante del ritorno, letto nel fuso di **nascita**,
 * quello in cui `computeProfections` lo rilegge a mezzogiorno. La data scritta
 * sulla figura è nel fuso del ritorno, che molto più a ovest è ancora il giorno
 * prima: quel mezzogiorno verrebbe prima del ritorno, nell'anno vecchio.
 */
export function giornoDelleProfezioni(natal: NatalChart, ret: ReturnChart): string {
  return julianDayToISO(ret.chart.time.julianDayUT + 1, natal.input.timezone).slice(0, 10);
}

/**
 * Le profezioni dell'anno che una rivoluzione solare apre: quelle del giorno
 * dopo il ritorno, nel fuso di nascita, con le dirette.
 *
 * L'anno profezionale di Lilly comincia al ritorno del Sole (p. 716), e un
 * giorno dopo basta a starci dentro. È la richiesta che fa la pagina delle
 * rivoluzioni (`apps/web`, `profectionParameters`), qui per chi non ha una
 * pagina: la riga di comando e il server MCP, che le mettono nel prompt per
 * un'AI accanto alla rivoluzione.
 */
export function profezioniDellaRivoluzione(
  natal: NatalChart,
  ret: ReturnChart,
  options: { ephemerisPath?: string } = {},
): Profections {
  if (ret.kind !== 'solare') {
    throw new ChartError('DATA_NON_VALIDA', "Le profezioni dell'anno vanno con la rivoluzione solare, non con la lunare.");
  }
  return computeProfections(natal, { date: giornoDelleProfezioni(natal, ret), timezone: natal.input.timezone }, { ...options, directions: true });
}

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
    valens: valensProfection(natal, years, { at, start, end, timezone, context }),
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
    radix.push({ id: 'fortuna', longitude: lillyFortune(natal.angles.ascendant, moon.longitude, sun.longitude) });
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
    result.lordOfYear = {
      lords,
      ascendantDegree: ascendant.signDegree,
      rule: LILLY_LORD_OF_YEAR_RULE,
      division: lordOfYearDivision(ascendant, start, end, timezone),
    };
  }
  if (directions) result.directions = lillyDirections(points, result.cusps, start, timezone);
  return result;
}

/**
 * L'anno diviso fra i due signori di p. 727. L'esempio di Lilly: ♓ 6°37'
 * ascendente, 23°23' alla fine del segno, 284 g 16 h 28 m a Giove e il resto
 * a Marte. Se il primo periodo copre l'anno (l'Ascendente a 0° del segno, con
 * un anno più corto di 365 g 5 h 49 m) il secondo non c'è.
 */
function lordOfYearDivision(ascendant: ProfectedPoint, start: number, end: number, timezone: string): LordOfYearDivision {
  const year = end - start;
  const first = Math.min(((30 - ascendant.signDegree) / 30) * DAYS_PER_30, year);
  const next = signOf(ascendant.longitude + 30);
  const periods: LordOfYearDivision['periods'] = [
    {
      lord: domicileLord(ascendant.sign, 'tradizionale'),
      sign: ascendant.sign,
      fromDay: 0,
      toDay: first,
      start: julianDayToISO(start, timezone),
      end: julianDayToISO(start + first, timezone),
    },
  ];
  if (first < year) {
    periods.push({
      lord: domicileLord(next, 'tradizionale'),
      sign: next,
      fromDay: first,
      toDay: year,
      start: julianDayToISO(start + first, timezone),
      end: julianDayToISO(end, timezone),
    });
  }
  return { rule: LILLY_LORD_OF_YEAR_DIVISION_RULE, periods };
}

export const LILLY_DIRECTIONS_SOURCE =
  'Lilly, Christian Astrology (1647), pp. 718-725: i cinque luoghi ilegiaci della figura profezionale diretti ' +
  'ai promittori; la distanza promittore − significatore, mai oltre 30° (p. 720); 30° = 365 g 5 h 49 m, ' +
  '1° = 12 g 4 h 12 m (p. 721); aspetti sinistri aggiunti e destri tolti (pp. 510-511); i giorni dall\'inizio ' +
  "dell'anno profezionale, cioè dal ritorno del Sole (p. 716)";
export const LILLY_DIRECTIONS_NOTE =
  `Promittori: ${LILLY_PROMITTORS_RULE}; i corpi e le cuspidi sono quelli della figura profezionale, i termini ` +
  'stanno nello zodiaco. Non ci sono i Nodi e la Parte di Fortuna, a cui nelle tavole di pp. 723-725 nessun luogo può arrivare, né ' +
  'le stelle fisse, che Lilly usa a p. 725 senza dire se si profettino. A p. ' +
  '723 i giorni dei termini di Giove, Marte e Saturno non tornano coi gradi che Lilly stesso stampa (13°, 20°, ' +
  '26° del Capricorno): qui valgono i gradi.';

/** 30° di direzione in giorni: 365 g 5 h 49 m (p. 721). */
const DAYS_PER_30 = 365 + 5 / 24 + 49 / 1440;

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
  const planets = points
    .filter((point) => (LILLY_PLANETS as readonly string[]).includes(point.id))
    .map((point) => ({ id: point.id as BodyId, name: point.name, longitude: point.longitude }));
  const promittors = lillyPromittors(planets, cusps);

  const list: DirectedProfection[] = [];
  for (const significator of points.filter((point) => point.hylegiacal)) {
    for (const { promittor, longitude } of promittors) {
      // Il significatore non incontra sé stesso, né la cuspide su cui sta.
      if (promittor.kind === 'corpo' && promittor.body === significator.id) continue;
      if (promittor.kind === 'cuspide') {
        if (cuspideDellAngolo(significator.id, significator.longitude, longitude)) continue;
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
  list.sort((a, b) => ordine.indexOf(a.significator) - ordine.indexOf(b.significator) || confrontaScarti(a.days, b.days));

  return { source: LILLY_DIRECTIONS_SOURCE, note: LILLY_DIRECTIONS_NOTE, list };
}

/** L'istante chiesto, e l'anno solare che lo contiene, in giorni giuliani. */
interface ValensMoment {
  at: number;
  start: number;
  end: number;
  timezone: string;
  context: EphemerisContext;
}

/** `sign` avanzato di `by` segni. */
const shift = (sign: ZodiacSign, by: number): ZodiacSign => ZODIAC_SIGNS[(ZODIAC_SIGNS.indexOf(sign) + by) % 12] ?? sign;

/** Di quanti segni si avanza da `from` a `to`, in [0, 12). */
const signsBetween = (from: ZodiacSign, to: ZodiacSign): number =>
  (ZODIAC_SIGNS.indexOf(to) - ZODIAC_SIGNS.indexOf(from) + 12) % 12;

/**
 * Le profezioni di Valente per gli anni compiuti `years`. Con l'istante
 * (`moment`) anche il mese, il giorno e l'ora di IV.28-29, che vogliono la
 * setta e l'istante di nascita (senza ora di nascita non ci sono), i pianeti
 * in transito nei segni vuoti (IV.11, § 31) e i tempi di V.4.
 */
export function valensProfection(
  natal: NatalChart,
  years: number,
  moment?: ValensMoment,
): ValensProfection {
  const step = years % 12;
  const starts: Array<{ id: ProfectionPointId; sign: ZodiacSign }> = [];
  if (natal.angles) {
    starts.push({ id: 'ascendente', sign: signOf(natal.angles.ascendant) });
    starts.push({ id: 'medio-cielo', sign: signOf(natal.angles.midheaven) });
    starts.push({ id: 'discendente', sign: signOf(natal.angles.ascendant + 180) });
    starts.push({ id: 'fondo-cielo', sign: signOf(natal.angles.midheaven + 180) });
  }
  const planets = VALENS_PLANETS.flatMap((id) => {
    const body = natal.bodies.find((b) => b.id === id);
    return body ? [{ id: id, sign: body.sign }] : [];
  });
  starts.push(...planets);
  const lots = valensLots(natal);
  if (lots) {
    starts.push({ id: 'fortuna', sign: signOf(lots.fortuna) });
    starts.push({ id: 'demone', sign: signOf(lots.demone) });
  }

  const subdivisions = moment ? valensSubdivisions(natal, moment.at, moment.timezone, moment.context) : undefined;
  const transits = moment
    ? computeBodies(moment.at, [...VALENS_PLANETS], moment.context).bodies.map((body) => ({
        id: body.id,
        sign: signOf(body.longitude),
      }))
    : undefined;

  const points: ValensProfectedPoint[] = starts.map(({ id, sign }) => {
    const arrival = shift(sign, step);
    const occupants = planets.filter((planet) => planet.sign === arrival).map((planet) => planet.id);
    const point: ValensProfectedPoint = {
      id,
      name: pointName(natal, id),
      radixSign: sign,
      sign: arrival,
      receivers: occupants.length > 0 ? occupants : [domicileLord(arrival, 'tradizionale')],
      empty: occupants.length === 0,
    };
    if (transits && point.empty) {
      point.transiting = transits.filter((body) => body.sign === arrival).map((body) => body.id);
    }
    if (subdivisions) {
      point.monthSign = shift(arrival, subdivisions.month.offset);
      point.daySign = shift(point.monthSign, subdivisions.day.offset);
      point.hourSign = shift(point.daySign, subdivisions.hour.offset);
    }
    return point;
  });

  const result: ValensProfection = {
    source: VALENS_PROFECTION_SOURCE,
    note: VALENS_PROFECTION_NOTE,
    currentYear: years + 1,
    points,
  };
  if (subdivisions) result.subdivisions = subdivisions;
  if (moment && transits) {
    const own = valensOwnTimes(natal, points, transits, moment);
    if (own) result.ownTimes = own;
  }
  return result;
}

/** I pianeti che per Valente muovono i luoghi degli anni insieme al Sole (V.4, § 8). */
const VALENS_MONTH_PLANETS: ReadonlySet<BodyId> = new Set(['marte', 'venere', 'mercurio', 'luna']);

/** I giorni di 24 ore passati dalla nascita: gli anni per 5¼ più i giorni dal compleanno, a meno di dozzine. */
function valensDays(natal: NatalChart, at: number): number {
  return Math.floor(at - natal.time.julianDayUT);
}

/**
 * I tempi di Valente stesso (V.4, Pingree pp. 203-205). I mesi vogliono solo il
 * Sole; il giorno e le regole del «re» si contano dall'Ascendente.
 */
function valensOwnTimes(
  natal: NatalChart,
  points: readonly ValensProfectedPoint[],
  transits: ReadonlyArray<{ id: BodyId; sign: ZodiacSign }>,
  { at, start, end, timezone, context }: ValensMoment,
): ValensOwnTimes | undefined {
  const sun = natal.bodies.find((b) => b.id === 'sole');
  const moon = natal.bodies.find((b) => b.id === 'luna');
  const sunNow = transits.find((b) => b.id === 'sole');
  const moonNow = transits.find((b) => b.id === 'luna');
  if (!sun || !moon || !sunNow || !moonNow) return undefined;

  /** I luoghi degli anni che un pianeta in `sign` tocca: nel segno, in quadrato o all'opposto. */
  const places = (sign: ZodiacSign): ValensTransitPlace[] =>
    points.flatMap((point): ValensTransitPlace[] => {
      const distance = signsBetween(sign, point.sign);
      if (distance === 0) return [{ id: point.id, relation: 'stesso segno' }];
      if (distance === 6) return [{ id: point.id, relation: 'opposizione' }];
      return distance === 3 || distance === 9 ? [{ id: point.id, relation: 'quadrato' }] : [];
    });

  // Gli ingressi del Sole nell'anno: dodici, dal segno che segue quello natale.
  const ingressi = Array.from({ length: 12 }, (_, k) => {
    const arco = 30 * (k + 1) - degreeInSign(sun.longitude);
    return converge('sole', normalize360(sun.longitude + arco), start + (arco / 360) * (end - start), context);
  });
  const confini = [start, ...ingressi, end];
  const months = confini.slice(0, -1).map((da, k) => {
    const a = confini[k + 1] ?? end;
    const sign = shift(signOf(sun.longitude), k);
    return {
      sign,
      start: julianDayToISO(da, timezone),
      end: julianDayToISO(a, timezone),
      current: at >= da && at < a,
      places: places(sign),
    };
  });

  const result: ValensOwnTimes = {
    source: VALENS_OWN_TIMES_SOURCE,
    note: VALENS_OWN_TIMES_NOTE,
    months,
    transits: transits
      .filter((body) => VALENS_MONTH_PLANETS.has(body.id))
      .map((body) => ({ body: body.id, sign: body.sign, places: places(body.sign) })),
  };
  if (!natal.time.timeKnown || !natal.angles) return result;

  const ascendant = signOf(natal.angles.ascendant);
  const conta = (offset: number) => {
    const sign = shift(ascendant, offset);
    return { offset, sign, lord: domicileLord(sign, 'tradizionale') };
  };
  const giorni = valensDays(natal, at);
  const inizio = natal.time.julianDayUT + giorni;
  result.day = {
    ...conta(giorni % 12),
    start: julianDayToISO(inizio, timezone),
    end: julianDayToISO(inizio + 1, timezone),
  };
  result.king = {
    month: { transitSign: sunNow.sign, natalSign: moon.sign, ...conta(signsBetween(sunNow.sign, moon.sign)) },
    day: { transitSign: moonNow.sign, natalSign: sun.sign, ...conta(signsBetween(moonNow.sign, sun.sign)) },
  };
  return result;
}

/**
 * I lotti della Fortuna e del Demone di Valente. La Fortuna di notte segue la
 * Luna: dalla Luna al Sole finché è sopra la terra, dal Sole alla Luna dopo
 * (III.14, Kroll p. 155); il Demone di giorno dalla Luna al Sole, di notte dal
 * Sole alla Luna (II.22, p. 87). Vogliono la setta, cioè l'ora di nascita.
 */
export function valensLots(natal: NatalChart): { fortuna: number; demone: number } | undefined {
  const sun = natal.bodies.find((b) => b.id === 'sole');
  const moon = natal.bodies.find((b) => b.id === 'luna');
  if (!natal.angles || !natal.sect || !sun || !moon) return undefined;
  const { ascendant, descendant } = natal.angles;
  const sunToMoon = normalize360(ascendant + moon.longitude - sun.longitude);
  const moonToSun = normalize360(ascendant + sun.longitude - moon.longitude);
  if (natal.sect === 'diurna') return { fortuna: sunToMoon, demone: moonToSun };
  const moonAbove = arcForward(descendant, moon.longitude) < 180;
  return { fortuna: moonAbove ? moonToSun : sunToMoon, demone: sunToMoon };
}

/** Il mese, il giorno e l'ora di IV.28-29 all'istante `at`. */
function valensSubdivisions(
  natal: NatalChart,
  at: number,
  timezone: string,
  context: EphemerisContext,
): ValensSubdivisions | undefined {
  if (!natal.time.timeKnown || !natal.sect) return undefined;
  const luminary: 'sole' | 'luna' = natal.sect === 'diurna' ? 'sole' : 'luna';
  const radix = natal.bodies.find((b) => b.id === luminary);
  const transit = computeBodies(at, [luminary], context).bodies[0];
  if (!radix || !transit) return undefined;
  const transitSign = signOf(transit.longitude);
  const monthOffset = signsBetween(transitSign, radix.sign);

  const days = valensDays(natal, at);
  const dayStart = natal.time.julianDayUT + days;
  const hourIndex = Math.min(Math.floor((at - dayStart) * 12), 11);
  const hourStart = dayStart + hourIndex / 12;

  return {
    source: VALENS_SUBDIVISIONS_SOURCE,
    note: VALENS_SUBDIVISIONS_NOTE,
    month: {
      luminary,
      transitLongitude: transit.longitude,
      transitSign,
      natalSign: radix.sign,
      offset: monthOffset,
    },
    day: {
      elapsedDays: days,
      offset: days % 12,
      start: julianDayToISO(dayStart, timezone),
      end: julianDayToISO(dayStart + 1, timezone),
    },
    hour: {
      offset: hourIndex,
      start: julianDayToISO(hourStart, timezone),
      end: julianDayToISO(hourStart + 1 / 12, timezone),
    },
  };
}

function pointName(natal: NatalChart, id: ProfectionPointId): string {
  if (id === 'demone') return 'Demone';
  if (id === 'ascendente' || id === 'medio-cielo' || id === 'discendente' || id === 'fondo-cielo' || id === 'fortuna') {
    return NATAL_POINT_NAMES[id];
  }
  return natal.bodies.find((body) => body.id === id)?.name ?? id;
}
