import sweph from 'sweph';
import { computeAspects } from './aspects.js';
import { HOUSE_SYSTEM_CODES } from './constants.js';
import { ChartError } from './errors.js';
import { houseOf } from './houses.js';
import { degreeInSign, normalize360, signedDifference, signOf } from './math.js';
import { natalOrbConvention, orbConventionInfo } from './orbite.js';
import type {
  BodyId,
  CelestialBody,
  CompositeChart,
  CompositePoint,
  House,
  HouseSystem,
  NatalChart,
  NatalOrbConvention,
} from './types.js';

/**
 * Il composito dei punti medi di Robert Hand, *Planets in Composite* (Para
 * Research, 1975), pp. 11-19.
 *
 * - Di ogni coppia dello stesso punto si prende il **punto medio più vicino**,
 *   quello dell'arco più corto (p. 12); se i due distano più di 150° contano
 *   tutti e due, e il più lontano si dà accanto.
 * - Mercurio e Venere, quando i gruppi del Sole sono quasi opposti, seguono la
 *   preferenza di Hand: «use both sets of midpoints» (p. 12). Qui: se i due Soli
 *   distano più di 150°, anche Mercurio e Venere hanno il punto più lontano.
 *   Un'opposizione fra Sole, Mercurio e Venere nel composito «should be treated
 *   like a conjunction»: lo dice un'avvertenza.
 * - Le case non vengono dai punti medi: il Medio Cielo composito è la cuspide
 *   della decima, e le altre si erigono alla latitudine geocentrica della
 *   residenza della coppia (p. 15, «I use geocentric latitude»), col sistema
 *   che si vuole; Hand calcola i suoi esempi con Koch. L'Ascendente composito,
 *   punto medio dei due, è un punto a sé (p. 15).
 *
 * Hand non dà orbite (p. 32): gli aspetti fra i punti medi usano la
 * convenzione del motore, dichiarata. L'obliquità delle case è la media IAU
 * 1980 al punto medio delle due nascite: Hand non la dice.
 */

export const HAND_COMPOSITE_SOURCE =
  'Robert Hand, Planets in Composite (Para Research, 1975): il punto medio più vicino e i due oltre i 150° ' +
  '(p. 12), Mercurio e Venere (p. 12), il Medio Cielo composito come cuspide della decima e le case alla ' +
  'latitudine geocentrica della residenza (p. 15), l\'Ascendente medio come punto a sé (p. 15)';
export const HAND_COMPOSITE_NOTE =
  'Hand calcola i suoi esempi con le case di Koch e dice che si può usare qualunque sistema (p. 15). Non dà ' +
  'orbite (p. 32): quelle degli aspetti sono la convenzione chiesta al motore. L\'obliquità è la media IAU ' +
  '1980 al punto medio delle due nascite, che Hand non specifica.';

const SOGLIA_OPPOSTI = 150;
const RAD = Math.PI / 180;
const SCHIACCIAMENTO = 1 / 298.257_223_563;

function punto(lon: number): { longitude: number; sign: CompositePoint['sign']; signDegree: number } {
  const longitude = normalize360(lon);
  return { longitude, sign: signOf(longitude), signDegree: degreeInSign(longitude) };
}

/** Il punto medio più vicino di due longitudini, e l'arco più corto fra loro. */
function puntoMedio(a: number, b: number): { vicino: number; separazione: number } {
  const d = signedDifference(b, a);
  return { vicino: normalize360(a + d / 2), separazione: Math.abs(d) };
}

function compositePoint(
  id: CompositePoint['id'],
  name: string,
  a: number,
  b: number,
  conLontano: boolean,
): CompositePoint {
  const { vicino, separazione } = puntoMedio(a, b);
  const p: CompositePoint = { id, name, ...punto(vicino), separation: separazione };
  if (conLontano || separazione > SOGLIA_OPPOSTI) p.farther = punto(vicino + 180);
  return p;
}

/** La latitudine geocentrica dalla geografica, sull'ellissoide WGS 84. */
export function geocentricLatitude(latitude: number): number {
  return Math.atan((1 - SCHIACCIAMENTO) ** 2 * Math.tan(latitude * RAD)) / RAD;
}

/** Le dodici cuspidi da un Medio Cielo e una latitudine, senza istante. */
function caseDalMedioCielo(midheaven: number, latitude: number, eps: number, system: HouseSystem, warnings: string[]): House[] {
  const code = HOUSE_SYSTEM_CODES[system];
  if (!code) {
    throw new ChartError('SISTEMA_CASE_NON_VALIDO', `Sistema di case "${system}" non riconosciuto.`);
  }
  const armc = normalize360(Math.atan2(Math.sin(midheaven * RAD) * Math.cos(eps * RAD), Math.cos(midheaven * RAD)) / RAD);
  const result = sweph.houses_armc(armc, latitude, eps, code);
  if (result.data.houses.length !== 12 || !result.data.houses.every((c) => Number.isFinite(c))) {
    throw new ChartError('ERRORE_EFFEMERIDI', 'Le case del composito non sono calcolabili per questo luogo.');
  }
  // Qui `error` è vuoto, a differenza di `houses_ex2`: il ripiego lo dice solo `flag`.
  const avvisi: string[] = [];
  if (result.flag < 0) {
    avvisi.push(
      `Domificazione: ${system} non è definito a questa latitudine, oltre il circolo polare; Swiss Ephemeris ripiega ` +
        'sulle case di Porfirio.',
    );
  }
  // Regiomontano, Campano e il topocentrico si rovesciano interi quando l'Ascendente sarebbe a ovest: la decima è l'opposto.
  const decima = result.data.houses[9];
  if (Math.abs(Math.abs(signedDifference(decima, midheaven)) - 180) < 1e-3) {
    avvisi.push(
      'Domificazione: a questa latitudine, oltre il circolo polare, Swiss Ephemeris rovescia le case, e la cuspide ' +
        'della decima è opposta al Medio Cielo composito.',
    );
  }
  for (const avviso of avvisi) if (!warnings.includes(avviso)) warnings.push(avviso);
  return result.data.houses.map((cusp, i) => ({ number: i + 1, ...punto(cusp) }));
}

/**
 * Il composito di due temi. `residence` è dove la coppia vive o dove la
 * relazione si svolge: dà la latitudine delle case, e senza non ce ne sono.
 */
export function computeComposite(
  a: NatalChart,
  b: NatalChart,
  options: {
    residence?: { latitude: number };
    houseSystem?: HouseSystem;
    orbConvention?: NatalOrbConvention;
    minorAspects?: boolean;
  } = {},
): CompositeChart {
  if (a.zodiac !== 'tropicale' || b.zodiac !== 'tropicale') {
    throw new ChartError(
      'ZODIACO_NON_TROPICALE',
      'Il composito di Hand si calcola nello zodiaco tropicale: le case si erigono dal Medio Cielo composito, ' +
        'e la sua ascensione retta si conta dall\'equinozio.',
    );
  }
  const warnings: string[] = [];
  const soleA = a.bodies.find((x) => x.id === 'sole');
  const soleB = b.bodies.find((x) => x.id === 'sole');
  const solariOpposti =
    soleA !== undefined && soleB !== undefined && Math.abs(signedDifference(soleA.longitude, soleB.longitude)) > SOGLIA_OPPOSTI;

  const bodies: CompositePoint[] = [];
  for (const corpo of a.bodies) {
    const altro = b.bodies.find((x) => x.id === corpo.id);
    if (!altro) continue;
    const gruppoSolare = solariOpposti && (corpo.id === 'mercurio' || corpo.id === 'venere');
    bodies.push(compositePoint(corpo.id, corpo.name, corpo.longitude, altro.longitude, gruppoSolare));
  }

  const eps = 23.439291 - 0.0130042 * (((a.time.julianDayUT + b.time.julianDayUT) / 2 - 2451545) / 36525);
  const chart: CompositeChart = {
    source: HAND_COMPOSITE_SOURCE,
    note: HAND_COMPOSITE_NOTE,
    bodies,
    houses: [],
    obliquity: eps,
    aspects: [],
    orbConvention: orbConventionInfo(natalOrbConvention(options.orbConvention)),
    warnings,
  };

  if (a.angles && b.angles) {
    chart.midheaven = compositePoint('medio-cielo', 'Medio Cielo', a.angles.midheaven, b.angles.midheaven, false);
    chart.ascendant = compositePoint('ascendente', 'Ascendente', a.angles.ascendant, b.angles.ascendant, false);
    if (options.residence) {
      const lat = options.residence.latitude;
      if (!Number.isFinite(lat) || Math.abs(lat) > 90) {
        throw new ChartError('COORDINATE_NON_VALIDE', 'La latitudine della residenza va fra -90 e 90.');
      }
      const system = options.houseSystem ?? 'koch';
      const geocentrica = geocentricLatitude(lat);
      chart.residence = { latitude: lat, geocentricLatitude: geocentrica };
      chart.houseSystem = system;
      chart.houses = caseDalMedioCielo(chart.midheaven.longitude, geocentrica, eps, system, warnings);
      if (chart.midheaven.farther) {
        chart.housesFarther = caseDalMedioCielo(chart.midheaven.farther.longitude, geocentrica, eps, system, warnings);
      }
      for (const p of [...bodies, chart.ascendant]) {
        const house = houseOf(p.longitude, chart.houses);
        if (house !== undefined) p.house = house;
      }
    } else {
      warnings.push(
        'Senza la residenza della coppia il composito non ha case: Hand le erige alla sua latitudine (p. 15).',
      );
    }
  } else {
    warnings.push("Un tema senza ora: il composito non ha Medio Cielo, Ascendente né case.");
  }

  // Gli aspetti fra i punti medi più vicini, come fra i corpi di un tema fermo.
  const fermi: CelestialBody[] = bodies.map((p) => ({
    id: p.id as BodyId,
    name: p.name,
    longitude: p.longitude,
    latitude: 0,
    distance: 0,
    speed: 0,
    retrograde: false,
    sign: p.sign,
    signDegree: p.signDegree,
  }));
  chart.aspects = computeAspects(fermi, {
    minorAspects: options.minorAspects ?? false,
    convention: natalOrbConvention(options.orbConvention),
  }).map(({ applying: _verso, ...aspetto }) => aspetto);

  const gruppo = ['sole', 'mercurio', 'venere'];
  const opposti = chart.aspects.filter(
    (x) => x.aspect === 'opposizione' && gruppo.includes(x.from) && gruppo.includes(x.to),
  );
  if (opposti.length > 0) {
    warnings.push(
      'Un\'opposizione fra Sole, Mercurio e Venere nel composito «should be treated like a conjunction, not a ' +
        'true opposition» (Hand, p. 12).',
    );
  }
  if (solariOpposti) {
    warnings.push(
      'I due Soli distano più di 150°: Sole, Mercurio e Venere hanno anche il punto medio più lontano, come Hand ' +
        'preferisce (p. 12).',
    );
  }
  return chart;
}
