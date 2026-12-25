import { DateTime } from 'luxon';
import { computeChartAt } from './chart.js';
import { LILLY_PLANETS } from './dignita-lilly.js';
import { ChartError } from './errors.js';
import { computeBodies, initEphemeris, type EphemerisContext } from './ephemeris.js';
import { degreeInSign, normalize360, signedDifference, signOf } from './math.js';
import { julianDayToISO } from './roots.js';
import { resolveTime } from './time.js';
import type {
  BodyId,
  ChartOptions,
  LocalMoment,
  NatalChart,
  PlacidusFamiliarity,
  PlacidusProgression,
  PlacidusSecondary,
  PlacidusSignificator,
  ResolvedTime,
} from './types.js';

/**
 * Placido de Titi, *Tabulae primi mobilis* (Padova 1657): la misura del tempo
 * delle direzioni primarie, le direzioni secondarie e le progressioni.
 *
 * - **La misura del tempo** (p. 66 degli esempi): l'arco di direzione si
 *   aggiunge all'ascensione retta del Sole natale, e i giorni che il Sole
 *   impiega dopo la nascita ad arrivarci sono gli anni.
 * - **La direzione secondaria** (canone XXXIX, p. 53): «motus Cœlestium
 *   Causarum, qui fiunt diebus post natalem»; un giorno per un anno. L'istante
 *   è la nascita più un giorno per anno, due ore per mese, quattro minuti per
 *   giorno (pp. 66-67), cioè la frazione d'anno come frazione di giorno; i
 *   cardini sono quelli del cielo di quell'istante nel luogo di nascita
 *   («ponitur in Horoscopo gr. 5. m. 45. ♈», p. 67).
 * - **Le progressioni** (canone XL, pp. 53-54): una lunazione per anno, «tot
 *   … lunationes Embolismicæ post natalem, quot Anni transierunt», con la Luna
 *   alla distanza dal Sole che aveva alla nascita; per ogni mese «addendi sunt
 *   ad locum Lunæ gradus 32. m. 30.», un dodicesimo della lunazione. Il
 *   luogo così trovato dà l'istante, e la figura è il cielo di quell'istante:
 *   «peruenio ad gr. 24. m. 30. ♈, in quo ponitur ☽ die 18. Nouemb.» (p. 62;
 *   così le tavole di pp. 67, 101 e 102).
 *
 * Le «familiaritates» contano per i luminari e i cardini (p. 53), per aspetto
 * e per parallelo di declinazione, e un luminare le ha anche col proprio luogo
 * natale (la Luna p. 53 e p. 83, il Sole pp. 99 e 101). Il parallelo è l'uguale
 * distanza dall'equatore, dalla stessa parte o da parti opposte (tesi 50, p. 9;
 * canone XXII, p. 33). Placido non dà orbite: qui ci sono l'arco
 * e l'istante della vita in cui l'aspetto si compie, nessuna soglia (scelta
 * del proprietario, voce 68).
 *
 * Niente `async`: la catena passa dal modulo nativo.
 */

export const PLACIDUS_SECONDARY_SOURCE =
  'Placido de Titi, Tabulae primi mobilis (Padova 1657), canone XXXIX, p. 53, e l\'esempio di pp. 66-67: ' +
  'un giorno dopo la nascita per un anno di vita, la frazione d\'anno come frazione di giorno; i cardini ' +
  'del cielo di quell\'istante nel luogo di nascita';
export const PLACIDUS_PROGRESSION_SOURCE =
  'Placido de Titi, Tabulae primi mobilis (Padova 1657), canone XL, pp. 53-54: una lunazione dopo la ' +
  'nascita per anno, con la Luna alla distanza natale dal Sole, e 32°30\' di Luna per mese; la figura è ' +
  'il cielo dell\'istante in cui la Luna arriva a quel luogo (pp. 62, 67, 101)';
export const PLACIDUS_FAMILIARITY_NOTE =
  'Familiarità (p. 53): dei luminari e dei cardini coi sette, del natale e della figura mobile, per aspetto ' +
  'tolemaico e per parallelo di declinazione; un luminare anche col proprio luogo natale (pp. 53, 83, 99, 101). ' +
  'Il parallelo è la stessa distanza dall\'equatore, dalla stessa parte (primario) o da parti opposte (tesi 50, ' +
  'p. 9; canone XXII, p. 33). Placido non dà orbite: ' +
  'l\'arco è la distanza dall\'esatto, e gli anni all\'esatto sono al moto dell\'istante, senza soglia. ' +
  'L\'anno di vita è l\'anno tropico.';

/** Un anno tropico in giorni: gli anni di vita dalla nascita. */
const ANNO = 365.242_19;
/** 32°30' per mese, dodici mesi: la Luna delle progressioni avanza così in un anno di vita. */
const LUNA_PER_ANNO = 12 * (32 + 30 / 60);
const RAD = Math.PI / 180;

const ASPETTI: ReadonlyArray<[PlacidusFamiliarity['aspect'], number]> = [
  ['congiunzione', 0],
  ['sestile', 60],
  ['quadrato', 90],
  ['trigono', 120],
  ['opposizione', 180],
];

function obliquita(jd: number): number {
  return (23.439291 - 0.0130042 * ((jd - 2451545) / 36525)) * RAD;
}

function ascensioneRetta(lon: number, eps: number): number {
  return normalize360(Math.atan2(Math.sin(lon * RAD) * Math.cos(eps), Math.cos(lon * RAD)) / RAD);
}

function declinazione(lon: number, lat: number, eps: number): number {
  return (
    Math.asin(
      Math.sin(lat * RAD) * Math.cos(eps) + Math.cos(lat * RAD) * Math.sin(eps) * Math.sin(lon * RAD),
    ) / RAD
  );
}

function sole(jd: number, context: EphemerisContext): number {
  const body = computeBodies(jd, ['sole'], context).bodies[0];
  if (!body) throw new ChartError('ERRORE_EFFEMERIDI', 'Il Sole non è calcolabile per questo istante.');
  return body.longitude;
}

/**
 * La misura del tempo di Placido (p. 66): gli anni sono i giorni che il Sole
 * impiega dopo la nascita a crescere in ascensione retta dell'arco.
 */
export function placidusYears(natal: NatalChart, arc: number, context: EphemerisContext): number {
  const jd = natal.time.julianDayUT;
  const eps = obliquita(jd);
  const partenza = ascensioneRetta(sole(jd, context), eps);
  // Il Sole cresce in ascensione retta fra 0,9 e 1,1 gradi al giorno: si
  // parte dalla stima e si corregge col moto del momento.
  let giorni = arc;
  for (let passo = 0; passo < 30; passo += 1) {
    const ra = ascensioneRetta(sole(jd + giorni, context), eps);
    const scarto = signedDifference(partenza + arc, ra);
    const moto = normalize360(ascensioneRetta(sole(jd + giorni + 0.5, context), eps) - ra) * 2;
    const correzione = scarto / moto;
    giorni += correzione;
    if (Math.abs(correzione) < 1e-7) break;
  }
  return giorni;
}

/** Gli anni di vita all'istante chiesto, e l'istante stesso. */
function eta(natal: NatalChart, moment: LocalMoment): { age: number; time: ResolvedTime; warnings: string[] } {
  if (natal.zodiac !== 'tropicale') {
    throw new ChartError('ZODIACO_NON_TROPICALE', 'Le secondarie e le progressioni di Placido sono tropicali.');
  }
  const { time, warnings } = resolveTime(moment);
  const age = (time.julianDayUT - natal.time.julianDayUT) / ANNO;
  if (age < 0) throw new ChartError('DATA_NON_VALIDA', `L'istante ${moment.date} viene prima della nascita.`);
  return { age, time, warnings };
}

interface Punto {
  longitude: number;
  latitude: number;
}

/**
 * Le familiarità di un insieme di significatori mobili coi sette del natale e
 * della figura mobile. `posizioni(t)` dà i punti al giorno giuliano
 * dell'effemeride `t`, per misurarne il moto; `vita(t)` lo porta in anni.
 */
function familiarita(
  significatori: ReadonlyArray<PlacidusSignificator>,
  posizioni: (t: number) => { sig: Map<PlacidusSignificator, Punto>; mobili: Map<BodyId, Punto> },
  natali: Map<BodyId, Punto>,
  t0: number,
  dt: number,
  unitaPerAnno: number,
  eps: number,
  dataDellaVita: (anni: number) => string,
): PlacidusFamiliarity[] {
  const ora = posizioni(t0);
  const dopo = posizioni(t0 + dt);
  const list: PlacidusFamiliarity[] = [];

  for (const significator of significatori) {
    const s = ora.sig.get(significator);
    const s2 = dopo.sig.get(significator);
    if (!s || !s2) continue;
    for (const [of, insieme] of [
      ['natale', natali],
      ['mobile', ora.mobili],
    ] as const) {
      for (const [body, p] of insieme) {
        // Contro sé stesso nella figura mobile non c'è familiarità; contro il
        // proprio luogo natale sì (pp. 53, 83, 99, 101).
        if (of === 'mobile' && body === significator) continue;
        const p2 = of === 'natale' ? p : (dopo.mobili.get(body) ?? p);

        // La separazione cresce come la differenza con segno, col segno di
        // questa: così il moto non si rovescia dove la separazione si ripiega.
        const d = signedDifference(s.longitude, p.longitude);
        const sep = Math.abs(d);
        const velocitaSep = (Math.sign(d) * signedDifference(s2.longitude - p2.longitude, s.longitude - p.longitude)) / dt;
        let migliore = ASPETTI[0]!;
        for (const candidato of ASPETTI) {
          if (Math.abs(sep - candidato[1]) < Math.abs(sep - migliore[1])) migliore = candidato;
        }
        const arc = sep - migliore[1];
        list.push(voce(significator, body, of, migliore[0], arc, velocitaSep, unitaPerAnno, dataDellaVita));

        const ds = declinazione(s.longitude, s.latitude, eps);
        const dp = declinazione(p.longitude, p.latitude, eps);
        const ds2 = declinazione(s2.longitude, s2.latitude, eps);
        const dp2 = declinazione(p2.longitude, p2.latitude, eps);
        // Il moto col segno della declinazione: il valore assoluto si ripiega
        // sull'equatore.
        const velocitaParallelo = (Math.sign(ds) * (ds2 - ds) - Math.sign(dp) * (dp2 - dp)) / dt;
        list.push({
          ...voce(
            significator,
            body,
            of,
            'parallelo',
            Math.abs(ds) - Math.abs(dp),
            velocitaParallelo,
            unitaPerAnno,
            dataDellaVita,
          ),
          regions: Math.sign(ds) === Math.sign(dp) ? 'stessa' : 'opposte',
        });
      }
    }
  }
  return list;
}

function voce(
  significator: PlacidusSignificator,
  body: BodyId,
  of: 'natale' | 'mobile',
  aspect: PlacidusFamiliarity['aspect'],
  arc: number,
  velocita: number,
  unitaPerAnno: number,
  dataDellaVita: (anni: number) => string,
): PlacidusFamiliarity {
  const familiarity: PlacidusFamiliarity = { significator, promittor: { body, of }, aspect, arc };
  if (Math.abs(velocita) > 1e-9) {
    const anni = -arc / (velocita * unitaPerAnno);
    familiarity.yearsToExact = anni;
    familiarity.date = dataDellaVita(anni);
  }
  return familiarity;
}

function settePianeti(
  bodies: ReadonlyArray<{ id: BodyId; longitude: number; latitude: number }>,
): Map<BodyId, Punto> {
  const mappa = new Map<BodyId, Punto>();
  for (const id of LILLY_PLANETS) {
    const body = bodies.find((b) => b.id === id);
    if (body) mappa.set(id, { longitude: body.longitude, latitude: body.latitude });
  }
  return mappa;
}

/**
 * Le direzioni secondarie di Placido a un giorno della vita: la figura del
 * giorno d'effemeride che gli corrisponde, coi suoi cardini, e le familiarità.
 */
export function computePlacidusSecondary(
  natal: NatalChart,
  moment: LocalMoment,
  options: ChartOptions = {},
): PlacidusSecondary {
  const { age, time: istante, warnings } = eta(natal, moment);
  const birthJD = natal.time.julianDayUT;
  const jd = birthJD + age; // un giorno per anno
  if (!natal.time.timeKnown) {
    warnings.push(
      'Ora di nascita ignota: la figura secondaria non ha cardini, e restano le familiarità dei luminari.',
    );
  }

  const millis = Math.round(((jd - 2440587.5) * 86_400_000) / 1000) * 1000;
  const locale = DateTime.fromMillis(millis, { zone: 'utc' }).setZone(natal.input.timezone);
  const chart = computeChartAt(
    {
      date: locale.toFormat('yyyy-MM-dd'),
      ...(natal.time.timeKnown ? { time: locale.toFormat('HH:mm:ss') } : {}),
      timezone: natal.input.timezone,
      latitude: natal.input.latitude,
      longitude: natal.input.longitude,
    },
    { ...options, zodiac: 'tropicale', houseSystem: options.houseSystem ?? natal.houseSystem },
    {
      resolution: {
        time: {
          julianDayUT: jd,
          utc: DateTime.fromMillis(millis, { zone: 'utc' }).toISO({ suppressMilliseconds: true }) ?? '',
          local: locale.toISO({ suppressMilliseconds: true }) ?? '',
          offsetMinutes: locale.offset,
          timeKnown: natal.time.timeKnown,
        },
        warnings: [],
      },
      missingTimeWarning: 'Figura secondaria senza cardini: manca l\'ora di nascita.',
    },
  );

  const context = initEphemeris(options.ephemerisPath);
  const eps = obliquita(birthJD);
  const conAngoli = natal.time.timeKnown;
  const significatori: PlacidusSignificator[] = conAngoli
    ? ['sole', 'luna', 'ascendente', 'medio-cielo']
    : ['sole', 'luna'];
  const cardini = conAngoli ? cardiniDellaFigura(chart, eps) : undefined;
  const posizioni = (t: number) => {
    const { bodies } = computeBodies(t, [...LILLY_PLANETS], context);
    const sig = new Map<PlacidusSignificator, Punto>();
    for (const id of ['sole', 'luna'] as const) {
      const b = bodies.find((x) => x.id === id);
      if (b) sig.set(id, { longitude: b.longitude, latitude: b.latitude });
    }
    if (cardini) {
      // I cardini dell'istante d'effemeride: l'ascensione retta del Medio Cielo
      // cresce col tempo siderale, e quella del Medio Cielo di `t` la dà il
      // tema calcolato, spostata del moto siderale da `jd` a `t`.
      const ramc = cardini.ramc + (t - jd) * MOTO_SIDERALE;
      sig.set('medio-cielo', { longitude: normalize360(longitudineDaAR(ramc, eps) + cardini.giroMC), latitude: 0 });
      sig.set('ascendente', {
        longitude: normalize360(ascendenteDaRAMC(ramc, natal.input.latitude, eps) + cardini.giroAsc),
        latitude: 0,
      });
    }
    return { sig, mobili: settePianeti(bodies) };
  };

  const dataDellaVita = (anni: number): string =>
    julianDayToISO(istante.julianDayUT + anni * ANNO, natal.input.timezone);

  return {
    source: PLACIDUS_SECONDARY_SOURCE,
    note: PLACIDUS_FAMILIARITY_NOTE,
    age,
    chart,
    // Un minuto d'effemeride: i cardini vi fanno un quarto di grado.
    familiarities: familiarita(significatori, posizioni, settePianeti(natal.bodies), jd, 1 / 1440, 1, eps, dataDellaVita),
    warnings,
  };
}

/** Il giro del cielo in un giorno, in gradi. */
const MOTO_SIDERALE = 360.985_647;

/**
 * L'ascensione retta del meridiano, e di quanto la figura rovescia i cardini.
 *
 * Oltre il circolo polare Swiss Ephemeris tiene l'Ascendente a est del Medio
 * Cielo: con Placido, Koch e Porfirio gira il solo Ascendente, con Regiomontano
 * e Campano anche il Medio Cielo. Le familiarità devono seguire i cardini della
 * figura che accompagnano, e l'Ascendente si calcola dal meridiano vero: quale
 * delle due metà sia, lo dice il tempo siderale, che qui basta approssimato.
 */
function cardiniDellaFigura(chart: NatalChart, eps: number): { ramc: number; giroMC: number; giroAsc: number } {
  const { midheaven, ascendant } = chart.angles!;
  const siderale = 280.460_618 + 360.985_647_366 * (chart.time.julianDayUT - 2_451_545) + chart.input.longitude;
  const delMedioCielo = ascensioneRetta(midheaven, eps);
  const giroMC = Math.abs(signedDifference(siderale, delMedioCielo)) > 90 ? 180 : 0;
  const ramc = delMedioCielo + giroMC;
  const formula = ascendenteDaRAMC(ramc, chart.input.latitude, eps);
  return { ramc, giroMC, giroAsc: Math.abs(signedDifference(formula, ascendant)) > 90 ? 180 : 0 };
}

function longitudineDaAR(ra: number, eps: number): number {
  return normalize360(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(eps)) / RAD);
}

function ascendenteDaRAMC(ramc: number, phi: number, eps: number): number {
  const r = ramc * RAD;
  const asc = Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(eps) + Math.tan(phi * RAD) * Math.sin(eps)));
  return normalize360(asc / RAD);
}

/** L'elongazione della Luna dal Sole. */
function elongazione(jd: number, context: EphemerisContext): number {
  const { bodies } = computeBodies(jd, ['sole', 'luna'], context);
  const s = bodies.find((b) => b.id === 'sole');
  const l = bodies.find((b) => b.id === 'luna');
  if (!s || !l) throw new ChartError('ERRORE_EFFEMERIDI', 'Sole e Luna non sono calcolabili per questo istante.');
  return normalize360(l.longitude - s.longitude);
}

/** L'n-esima lunazione dopo la nascita: l'istante in cui l'elongazione natale torna per l'n-esima volta. */
function lunazione(birthJD: number, n: number, context: EphemerisContext): number {
  if (n === 0) return birthJD;
  const natale = elongazione(birthJD, context);
  let jd = birthJD + n * 29.530_589;
  for (let passo = 0; passo < 40; passo += 1) {
    const scarto = signedDifference(natale, elongazione(jd, context));
    const moto = signedDifference(elongazione(jd + 0.25, context), elongazione(jd, context)) * 4;
    const correzione = scarto / moto;
    jd += correzione;
    if (Math.abs(correzione) < 1e-7) break;
  }
  return jd;
}

/** L'istante in cui la Luna ha percorso `gradi` dalla lunazione `tn`, meno di un anno di progressione. */
function lunaAvanzata(tn: number, gradi: number, context: EphemerisContext): number {
  const luna = (t: number): number => {
    const body = computeBodies(t, ['luna'], context).bodies[0];
    if (!body) throw new ChartError('ERRORE_EFFEMERIDI', 'La Luna non è calcolabile per questo istante.');
    return body.longitude;
  };
  const meta = luna(tn) + gradi;
  // Il moto medio porta a una quindicina di gradi al più dal luogo: il giro è quello.
  let jd = tn + gradi / 13.176_358;
  for (let passo = 0; passo < 40; passo += 1) {
    const qui = luna(jd);
    const moto = signedDifference(luna(jd + 0.05), qui) * 20;
    const correzione = signedDifference(meta, qui) / moto;
    jd += correzione;
    if (Math.abs(correzione) < 1e-8) break;
  }
  return jd;
}

/**
 * Le progressioni di Placido a un giorno della vita: dalla lunazione degli
 * anni compiuti la Luna avanza di 32°30' per mese, e la figura è il cielo
 * dell'istante in cui vi arriva, con le familiarità dei luminari.
 */
export function computePlacidusProgression(
  natal: NatalChart,
  moment: LocalMoment,
  options: { ephemerisPath?: string } = {},
): PlacidusProgression {
  const { age, time: istante, warnings } = eta(natal, moment);
  const context = initEphemeris(options.ephemerisPath);
  const birthJD = natal.time.julianDayUT;
  if (!natal.time.timeKnown) {
    warnings.push(
      'Ora di nascita ignota: l\'elongazione natale è quella di mezzogiorno, e la lunazione di ogni anno può ' +
        'spostarsi di circa un giorno.',
    );
  }
  const anni = Math.floor(age);
  const frazione = age - anni;
  const tn = lunazione(birthJD, anni, context);
  const avanzo = LUNA_PER_ANNO * frazione;
  const eps = obliquita(birthJD);

  // La figura a `y` anni di vita, tutti e sette al loro moto: gli istanti
  // delle familiarità si misurano in anni di vita.
  const istanteDi = (y: number): number => lunaAvanzata(tn, LUNA_PER_ANNO * (y - anni), context);
  const tf = istanteDi(age);
  const figura = computeBodies(tf, [...LILLY_PLANETS], context).bodies;
  const posizioni = (y: number) => {
    const mobili = settePianeti(computeBodies(istanteDi(y), [...LILLY_PLANETS], context).bodies);
    const sig = new Map<PlacidusSignificator, Punto>();
    for (const id of ['sole', 'luna'] as const) {
      const punto = mobili.get(id);
      if (punto) sig.set(id, punto);
    }
    return { sig, mobili };
  };

  const dataDellaVita = (anniAlEsatto: number): string =>
    julianDayToISO(istante.julianDayUT + anniAlEsatto * ANNO, natal.input.timezone);

  return {
    source: PLACIDUS_PROGRESSION_SOURCE,
    note: PLACIDUS_FAMILIARITY_NOTE,
    age,
    lunation: {
      index: anni,
      utc: julianDayToISO(tn),
      local: julianDayToISO(tn, natal.input.timezone),
    },
    figure: { utc: julianDayToISO(tf), local: julianDayToISO(tf, natal.input.timezone) },
    bodies: figura.map(({ id, name, longitude }) => ({
      id,
      name,
      longitude,
      sign: signOf(longitude),
      signDegree: degreeInSign(longitude),
    })),
    moonAdvance: avanzo,
    familiarities: familiarita(['sole', 'luna'], posizioni, settePianeti(natal.bodies), age, 1e-3, 1, eps, dataDellaVita),
    warnings,
  };
}
