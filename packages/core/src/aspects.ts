import { ASPECTS, NON_ASPECTING_PAIRS, type AspectDefinition } from './constants.js';
import { angularSeparation, confrontaScarti, signedDifference } from './math.js';
import { checkOrbs, natalOrbConvention, pairOrb, type OrbConventionDefinition } from './orbite.js';
import type { Aspect, AspectId, AspectPoint, BodyId, CelestialBody, PointAspect } from './types.js';

export interface AspectOptions {
  /** Includi gli aspetti minori che la convenzione tratta. */
  minorAspects?: boolean;
  /** La convenzione delle orbite. Default: la natale predefinita, `greene`. */
  convention?: OrbConventionDefinition;
  /**
   * Orbite per aspetto, in gradi: sostituiscono quella della convenzione per
   * i soli aspetti nominati, per ogni coppia.
   */
  orbs?: Partial<Record<AspectId, number>>;
}

/** Le regole risolte una volta sola, invece che a ogni coppia. */
interface AspectRules {
  definitions: readonly AspectDefinition[];
  convention: OrbConventionDefinition;
  orbs: Partial<Record<AspectId, number>>;
}

/**
 * Calcola la matrice degli aspetti fra i corpi di uno stesso tema.
 *
 * Ogni coppia compare una volta sola, nell'ordine in cui i corpi sono stati
 * passati: `from` è quello che viene prima nell'elenco, non il più veloce.
 * La direzione dell'aspetto non ne dipende — `applying` guarda il moto di
 * entrambi — quindi l'ordine è di sola presentazione.
 */
export function computeAspects(
  bodies: readonly CelestialBody[],
  options: AspectOptions = {},
): Aspect[] {
  const rules = rulesFor(options);
  const aspects: Aspect[] = [];

  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      const a = bodies[i];
      const b = bodies[j];
      if (!a || !b) continue;
      if (isNonAspectingPair(a.id, b.id)) continue;

      const aspect = aspectBetween(a, b, rules);
      if (aspect) aspects.push(aspect);
    }
  }

  return sortByOrb(aspects);
}

/**
 * Calcola gli aspetti fra due insiemi di punti distinti: ognuno del primo
 * contro ognuno del secondo.
 *
 * Le due esclusioni che valgono dentro un tema qui non valgono più. Un punto
 * si confronta anche con il proprio omonimo — il Sole in transito congiunto
 * al Sole natale è il ritorno solare — e la coppia dei nodi non è più
 * ridondante: il Nodo Nord che passa sul Nodo Sud di nascita è un transito,
 * non una tautologia.
 *
 * `from` è l'insieme in movimento e `to` quello di riferimento, che nei
 * transiti ha velocità nulla: da lì discende il verso di `applying`.
 */
export function computeCrossAspects<From extends string, To extends string>(
  from: readonly AspectPoint<From>[],
  to: readonly AspectPoint<To>[],
  options: AspectOptions = {},
): PointAspect<From, To>[] {
  const rules = rulesFor(options);
  const aspects: PointAspect<From, To>[] = [];

  for (const moving of from) {
    for (const fixed of to) {
      const aspect = aspectBetween(moving, fixed, rules);
      if (aspect) aspects.push(aspect);
    }
  }

  return sortByOrb(aspects);
}

/**
 * L'aspetto fra due punti, o `null` se non ne formano nessuno.
 *
 * Le orbite delle convenzioni non si sovrappongono fra aspetti diversi. Quelle
 * sostituite da chi chiama possono farlo, e allora vince il più stretto.
 */
function aspectBetween<From extends string, To extends string>(
  a: AspectPoint<From>,
  b: AspectPoint<To>,
  rules: AspectRules,
): PointAspect<From, To> | null {
  const separation = angularSeparation(a.longitude, b.longitude);
  let closest: PointAspect<From, To> | null = null;

  for (const definition of rules.definitions) {
    const orb = Math.abs(separation - definition.angle);
    const limit = pairOrb(rules.convention, definition.id, a.id, b.id, rules.orbs);
    // Un'orbita nulla non è un aspetto esatto al secondo: è un aspetto che la
    // convenzione non concede, come fra due punti senza orbita in Greene.
    if (limit <= 0 || orb > limit || (closest && closest.orb <= orb)) continue;

    closest = {
      aspect: definition.id,
      angle: definition.angle,
      from: a.id,
      to: b.id,
      orb,
      applying: isApplying(a, b, definition.angle),
    };
  }

  return closest;
}

function rulesFor(options: AspectOptions): AspectRules {
  const convention = options.convention ?? natalOrbConvention();
  checkOrbs(options.orbs);
  return {
    definitions: aspectsOf(convention, options.minorAspects ?? false),
    convention,
    orbs: options.orbs ?? {},
  };
}

/**
 * Gli aspetti da cercare: quelli che la convenzione tratta, e fra questi i
 * minori solo se chiesti.
 */
export function aspectsOf(
  convention: OrbConventionDefinition,
  minorAspects: boolean,
): readonly AspectDefinition[] {
  return ASPECTS.filter(
    (aspect) => convention.aspects.includes(aspect.id) && (minorAspects || aspect.major),
  );
}

/** L'aspetto più stretto per primo: è quello che pesa di più nella lettura. */
function sortByOrb<T extends { orb: number }>(aspects: T[]): T[] {
  return aspects.sort((x, y) => confrontaScarti(x.orb, y.orb));
}

/**
 * Un aspetto è applicativo se lo scarto dall'angolo esatto sta diminuendo: se
 * la sua derivata, che viene dalle due velocità, ha il segno opposto allo
 * scarto.
 *
 * La derivata e non un passo avanti nel tempo: per quanto corto, un passo
 * scavalca l'esatto quando l'esatto è più vicino del passo, e dice separativo
 * un aspetto che si sta chiudendo. Con un passo di un'ora e un quarto succedeva
 * nell'ultima mezz'ora di ogni aspetto.
 *
 * Vale anche con un punto fermo — un asse, una posizione natale — perché a
 * muovere lo scarto basta uno dei due.
 */
function isApplying(a: AspectPoint, b: AspectPoint, angle: number): boolean {
  const differenza = signedDifference(a.longitude, b.longitude);
  const scarto = Math.abs(differenza) - angle;
  // La separazione cresce quando la differenza col segno si allontana da zero.
  const versoDellaSeparazione = differenza < 0 ? b.speed - a.speed : a.speed - b.speed;
  return scarto * versoDellaSeparazione < 0;
}

function isNonAspectingPair(a: BodyId, b: BodyId): boolean {
  return NON_ASPECTING_PAIRS.some(
    ([first, second]) => (first === a && second === b) || (first === b && second === a),
  );
}
