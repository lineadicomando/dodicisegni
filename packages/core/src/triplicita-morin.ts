import { morinPlaceAspects } from './aspetti-morin.js';
import { SIGN_ELEMENT, ZODIAC_SIGNS } from './constants.js';
import { DOMICILES, domicileLord, exaltationOf } from './dignita.js';
import { houseOf } from './houses.js';
import { signOf } from './math.js';
import type {
  BodyId,
  Element,
  MorinPrincipalPlace,
  MorinPrincipalPlaces,
  MorinTriplicityLord,
  NatalChart,
  ZodiacSign,
} from './types.js';

/**
 * Le triplicità di Morin, *Astrologia Gallica* (1661), libro XV, capp. VI-IX
 * (pp. 340-345), e i luoghi principali su cui cerca il signore di una figura
 * (libro XXIII, cap. XVII, p. 664).
 *
 * Morin rifiuta le tavole di Tolomeo, degli Arabi, di Cardano e di Schoener:
 * governa un trigono solo chi vi ha il domicilio, uno per segno (p. 342). Di
 * giorno il più forte, che vi ha anche l'esaltazione e nessuna debolezza; di
 * notte il signore del segno cardinale; il terzo partecipa sempre. La tavola è
 * scritta come la stampa a p. 343, e la prova la ricava dalla regola.
 *
 * **Chi dei tre prevalga non si calcola.** Le otto regole di p. 345 guardano
 * il trigono, la Terra, il giorno e la notte, il segno, ma non dicono quale
 * vinca quando si contraddicono, e il loro solo fondamento è «quod fortior sit
 * semper debiliori præferendus». Qui ci sono le condizioni che guardano.
 */
const TRIPLICITA: Readonly<Record<Element, readonly [diurno: BodyId, notturno: BodyId, partecipe: BodyId]>> = {
  fuoco: ['sole', 'marte', 'giove'],
  acqua: ['giove', 'luna', 'marte'],
  aria: ['saturno', 'venere', 'mercurio'],
  terra: ['mercurio', 'saturno', 'venere'],
};

export const MORIN_PRINCIPAL_PLACES_SOURCE =
  'Morin, Astrologia Gallica (1661), XXIII.17, p. 664: il signore si cerca per domicilio, esaltazione, triplicità e ' +
  'aspetto su questi cinque luoghi; le triplicità XV.7, p. 343, le regole per scegliere fra i tre XV.9, p. 345';

export const MORIN_PEREGRINE_SOURCE =
  'Morin, Astrologia Gallica (1661), XV.7, p. 343: senza domicilio nel trigono del segno e senza esaltazione nel segno';

/** I tre signori della triplicità di un segno: di giorno, di notte e il partecipe. */
export function morinTriplicityLords(sign: ZodiacSign): { diurno: BodyId; notturno: BodyId; partecipe: BodyId } {
  const [diurno, notturno, partecipe] = TRIPLICITA[SIGN_ELEMENT[sign]];
  return { diurno, notturno, partecipe };
}

/**
 * Peregrino secondo Morin (p. 343): il pianeta «in cujus Trigono ille domum non
 * habuerit … nisi in signo quod occupat, exaltetur». Marte in Capricorno non lo
 * è, benché nella terra non governi niente.
 */
export function isMorinPeregrine(body: BodyId, sign: ZodiacSign): boolean {
  const element = SIGN_ELEMENT[sign];
  const domicilio = ZODIAC_SIGNS.some(
    (altro) => SIGN_ELEMENT[altro] === element && DOMICILES.tradizionale[altro] === body,
  );
  return !domicilio && exaltationOf(body) !== sign;
}

/**
 * I cinque luoghi principali di una figura coi loro signori e gli aspetti che ricevono. `fortune` è la ⊗ di
 * Morin della stessa figura. Vuole gli angoli e le dodici case.
 */
export function morinPrincipalPlaces(
  chart: NatalChart,
  bodies: ReadonlyArray<{ id: BodyId; longitude: number }>,
  fortune: number,
): MorinPrincipalPlaces | undefined {
  const sole = bodies.find((body) => body.id === 'sole');
  const luna = bodies.find((body) => body.id === 'luna');
  if (!chart.angles || !chart.sect || chart.houses.length !== 12 || !sole || !luna) return undefined;

  const lord = (id: BodyId, role: MorinTriplicityLord['role'], element: Element): MorinTriplicityLord[] => {
    const body = bodies.find((candidate) => candidate.id === id);
    if (!body) return [];
    const house = houseOf(body.longitude, chart.houses)!;
    return [{ body: id, role, inTrigon: SIGN_ELEMENT[signOf(body.longitude)] === element, house, aboveEarth: house >= 7 }];
  };

  const place = (id: MorinPrincipalPlace['id'], longitude: number, own?: BodyId): MorinPrincipalPlace => {
    const sign = signOf(longitude);
    const element = SIGN_ELEMENT[sign];
    const { diurno, notturno, partecipe } = morinTriplicityLords(sign);
    const exaltation = bodies.find((body) => exaltationOf(body.id) === sign)?.id;
    return {
      id,
      longitude,
      sign,
      domicile: domicileLord(sign, 'tradizionale'),
      ...(exaltation ? { exaltation } : {}),
      triplicity: [
        ...lord(diurno, 'diurno', element),
        ...lord(notturno, 'notturno', element),
        ...lord(partecipe, 'partecipe', element),
      ],
      aspects: morinPlaceAspects(longitude, bodies, own),
    };
  };

  return {
    sect: chart.sect,
    places: [
      place('sole', sole.longitude, 'sole'),
      place('luna', luna.longitude, 'luna'),
      place('ascendente', chart.angles.ascendant),
      place('medio-cielo', chart.angles.midheaven),
      place('fortuna', fortune),
    ],
    peregrine: bodies.filter((body) => isMorinPeregrine(body.id, signOf(body.longitude))).map((body) => body.id),
  };
}
