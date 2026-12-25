import { ASPECTS } from './constants.js';
import { ChartError } from './errors.js';
import { houseOf } from './houses.js';
import { angularSeparation, confrontaScarti } from './math.js';
import type {
  BodyId,
  DavisonOrbs,
  NatalChart,
  PtolemaicLuminaryPair,
  PtolemaicTestimony,
  Synastry,
  SynastryAspect,
  SynastrySide,
  ZodiacSign,
} from './types.js';
import { ZODIAC_SIGNS } from './constants.js';

/**
 * La sinastria in due scuole, intere e mai mescolate.
 *
 * - **Tolomeo**, *Tetrabiblos* IV.5 (ed. Robbins, pp. 397-399): i luminari dei
 *   due temi a confronto, Sole con Sole, Luna con Luna, e in scambio Sole con
 *   Luna (la nota di Robbins dal commentatore anonimo), per segno; armonici il
 *   trigono e il sestile, disarmonici il quadrato e l'opposizione, e i segni
 *   disgiunti. E i pianeti che guardano i luminari, per segno: che cosa ne
 *   segua è giudizio. L'altro confronto di Tolomeo fra due geniture, per
 *   l'amicizia e l'inimicizia (IV.7, pp. 413-421), non è calcolato.
 * - **Davison**, *Synastry* (1983), cap. 7, p. 97: gli aspetti fra i punti dei due
 *   temi entro «about two or three degrees of orb» per i cinque maggiori, «a
 *   degree or two more if the luminaries are involved», e «about a degree and
 *   a half» per i minori, che sono il semisestile, il semiquadrato, il
 *   sesquiquadrato e il quinconce. I predefiniti sono 3°, +2°, 1°30' (scelta
 *   del proprietario); chi consulta li cambia, e la risposta lo dice.
 */

export const PTOLEMY_SYNASTRY_SOURCE =
  'Tolomeo, Tetrabiblos IV.5, ed. Robbins (Loeb 1940), pp. 397-399, con la nota 1 di Robbins dal commentatore ' +
  'anonimo: i luminari dei due temi, Sole con Sole, Luna con Luna e in scambio, per segno';
export const PTOLEMY_SYNASTRY_NOTE =
  'Tolomeo dice durevoli i matrimoni coi luminari in trigono o sestile, meglio in scambio, e meglio ancora con la ' +
  'Luna del marito in quell\'aspetto col Sole della moglie; divisi coi luminari in segni disgiunti, in opposizione ' +
  'o in quadrato. Chi è il marito lo dice chi legge: qui i temi sono il primo e il secondo. Benefici e malefici ' +
  'che guardano i luminari sono dati per segno, senza leggerli. Il confronto di IV.7 (pp. 413-421), per ' +
  "l'amicizia e l'inimicizia, qui non è calcolato.";
export const DAVISON_SYNASTRY_SOURCE =
  'Ronald C. Davison, Synastry (Aurora Press, 1983), cap. 7, p. 97: «not to allow more than about two or three degrees of orb for the ' +
  'conjunction, sextile, square, trine and opposition adding perhaps a degree or two more if the luminaries are ' +
  'involved. All other aspects should be within about a degree and a half of exactitude»; i minori sono semisestile, ' +
  'semiquadrato, sesquiquadrato e quinconce';

/** I predefiniti della convenzione di Davison, scelti dal proprietario dentro gli intervalli del testo. */
export const DAVISON_DEFAULT_ORBS = { major: 3, luminaryBonus: 2, minor: 1.5 } as const;

const MINORI_DI_DAVISON = new Set(['semisestile', 'semiquadrato', 'sesquiquadrato', 'quinconce']);
const RELAZIONI: PtolemaicLuminaryPair['relation'][] = [
  'stesso segno',
  'disgiunti',
  'sestile',
  'quadrato',
  'trigono',
  'disgiunti',
  'opposizione',
];
const PIANETI_DI_TOLOMEO: BodyId[] = ['saturno', 'giove', 'marte', 'venere', 'mercurio'];

function segniFra(a: ZodiacSign, b: ZodiacSign): number {
  const d = Math.abs(ZODIAC_SIGNS.indexOf(a) - ZODIAC_SIGNS.indexOf(b));
  return Math.min(d, 12 - d);
}

function qualita(relation: PtolemaicLuminaryPair['relation']): PtolemaicLuminaryPair['quality'] {
  if (relation === 'trigono' || relation === 'sestile') return 'armonico';
  if (relation === 'quadrato' || relation === 'opposizione') return 'disarmonico';
  if (relation === 'disgiunti') return 'disgiunto';
  return 'nessuna';
}

export function computeSynastry(
  a: NatalChart,
  b: NatalChart,
  options: { orbs?: Partial<Omit<DavisonOrbs, 'withinDavison' | 'source'>>; minorAspects?: boolean } = {},
): Synastry {
  if (a.zodiac !== b.zodiac) {
    throw new ChartError('ZODIACO_NON_TROPICALE', 'I due temi della sinastria vanno calcolati nello stesso zodiaco.');
  }
  const warnings: string[] = [];
  const temi: Record<SynastrySide, NatalChart> = { primo: a, secondo: b };

  // Tolomeo: le quattro coppie di luminari, per segno.
  const luminare = (side: SynastrySide, id: 'sole' | 'luna') => temi[side].bodies.find((x) => x.id === id);
  const coppie: Array<[SynastrySide, 'sole' | 'luna', SynastrySide, 'sole' | 'luna', boolean]> = [
    ['primo', 'sole', 'secondo', 'sole', false],
    ['primo', 'luna', 'secondo', 'luna', false],
    ['primo', 'sole', 'secondo', 'luna', true],
    ['primo', 'luna', 'secondo', 'sole', true],
  ];
  const luminaries: PtolemaicLuminaryPair[] = [];
  for (const [s1, l1, s2, l2, exchange] of coppie) {
    const x = luminare(s1, l1);
    const y = luminare(s2, l2);
    if (!x || !y) continue;
    const signs = segniFra(x.sign, y.sign);
    const relation = RELAZIONI[signs]!;
    luminaries.push({ from: { side: s1, id: l1 }, to: { side: s2, id: l2 }, signs, relation, quality: qualita(relation), exchange });
  }
  if (!a.time.timeKnown || !b.time.timeKnown) {
    warnings.push("Senza l'ora di nascita la Luna può cambiare segno nella giornata: la sua relazione di segno è incerta.");
  }

  const testimonies: PtolemaicTestimony[] = [];
  for (const side of ['primo', 'secondo'] as const) {
    for (const id of ['sole', 'luna'] as const) {
      const lum = luminare(side, id);
      if (!lum) continue;
      for (const lato of ['primo', 'secondo'] as const) {
        for (const pianeta of PIANETI_DI_TOLOMEO) {
          const p = temi[lato].bodies.find((x) => x.id === pianeta);
          if (!p) continue;
          const relation = RELAZIONI[segniFra(lum.sign, p.sign)]!;
          if (relation === 'disgiunti') continue;
          testimonies.push({ luminary: { side, id }, planet: { side: lato, id: pianeta }, relation });
        }
      }
    }
  }

  // Davison: gli aspetti fra i punti del primo e del secondo.
  const orbs = {
    major: options.orbs?.major ?? DAVISON_DEFAULT_ORBS.major,
    luminaryBonus: options.orbs?.luminaryBonus ?? DAVISON_DEFAULT_ORBS.luminaryBonus,
    minor: options.orbs?.minor ?? DAVISON_DEFAULT_ORBS.minor,
  };
  for (const [nome, valore] of Object.entries(orbs)) {
    if (!Number.isFinite(valore) || valore < 0 || valore > 15) {
      throw new ChartError('ORBITE_NON_VALIDE', `L'orbita "${nome}" va fra 0 e 15 gradi.`);
    }
  }
  const withinDavison =
    orbs.major >= 2 && orbs.major <= 3 && orbs.luminaryBonus >= 1 && orbs.luminaryBonus <= 2 && orbs.minor === 1.5;
  if (!withinDavison) {
    warnings.push(
      'Le orbite chieste escono dagli intervalli di Davison (2-3° ai maggiori, uno o due in più coi luminari, un grado ' +
        'e mezzo ai minori): sono una scelta di chi consulta, non di Davison.',
    );
  }

  type Punto = { id: BodyId | 'ascendente' | 'medio-cielo'; longitude: number };
  const punti = (c: NatalChart): Punto[] => [
    ...c.bodies.map((x) => ({ id: x.id, longitude: x.longitude })),
    ...(c.angles
      ? [
          { id: 'ascendente' as const, longitude: c.angles.ascendant },
          { id: 'medio-cielo' as const, longitude: c.angles.midheaven },
        ]
      : []),
  ];
  const aspetti = ASPECTS.filter((x) => x.major || ((options.minorAspects ?? false) && MINORI_DI_DAVISON.has(x.id)));
  const aspects: SynastryAspect[] = [];
  for (const p of punti(a)) {
    for (const q of punti(b)) {
      const sep = angularSeparation(p.longitude, q.longitude);
      const luminari = ['sole', 'luna'].includes(p.id) || ['sole', 'luna'].includes(q.id);
      // Le orbite di Davison non si sovrappongono; quelle di chi consulta possono, e vince il più stretto.
      let stretto: SynastryAspect | undefined;
      for (const def of aspetti) {
        const allowed = def.major ? orbs.major + (luminari ? orbs.luminaryBonus : 0) : orbs.minor;
        const orb = Math.abs(sep - def.angle);
        if (orb <= allowed && (stretto === undefined || orb < stretto.orb)) {
          stretto = { from: { side: 'primo', id: p.id }, to: { side: 'secondo', id: q.id }, aspect: def.id, orb, allowed };
        }
      }
      if (stretto) aspects.push(stretto);
    }
  }
  aspects.sort((x, y) => confrontaScarti(x.orb, y.orb));

  const overlays: Synastry['davison']['overlays'] = [];
  for (const [side, altro] of [
    ['primo', b],
    ['secondo', a],
  ] as const) {
    if (altro.houses.length !== 12) continue;
    for (const body of temi[side].bodies) {
      const house = houseOf(body.longitude, altro.houses);
      if (house !== undefined) overlays.push({ side, id: body.id, houseOfOther: house });
    }
  }
  if (a.houses.length !== 12 || b.houses.length !== 12) {
    warnings.push("Un tema senza ora non ha case: i corpi dell'altro non vi si collocano.");
  }

  return {
    ptolemy: { source: PTOLEMY_SYNASTRY_SOURCE, note: PTOLEMY_SYNASTRY_NOTE, luminaries, testimonies },
    davison: {
      source: DAVISON_SYNASTRY_SOURCE,
      orbs: { ...orbs, withinDavison, source: DAVISON_SYNASTRY_SOURCE },
      aspects,
      overlays,
    },
    warnings,
  };
}
