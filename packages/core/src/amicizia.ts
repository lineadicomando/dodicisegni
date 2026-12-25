import { angularSeparation, normalize360, signOf } from './math.js';
import { PIANETI_DI_TOLOMEO, RELAZIONI, segniFra } from './segni-tolomeo.js';
import type { FriendshipPlace, FriendshipPlaceId, NatalChart, PtolemaicFriendship } from './types.js';

/**
 * Il confronto di due temi per l'amicizia e l'inimicizia: Tolomeo,
 * *Tetrabiblos* IV.7, ed. Robbins, pp. 413-417.
 *
 * - **I luoghi** (p. 413): Sole, Luna, Ascendente e Parte di Fortuna dei due
 *   temi, ciascuno col suo omonimo, per segno. Così legge anche
 *   Bouché-Leclercq, *L'astrologie grecque* (1899), pp. 453-454.
 * - **La Fortuna** è quella di III.10 (p. 275): dal Sole alla Luna, «both by
 *   night and by day», contata dall'Ascendente. Non è la predefinita del
 *   motore, che di notte inverte.
 * - **Le parti** (p. 415): negli stessi segni, o scambiati, «either all or
 *   most of them», simpatia salda; disgiunti od opposti, le inimicizie più
 *   profonde; se no, trigono e sestile una simpatia minore, il quadrato
 *   un'antipatia minore. Su quattro luoghi «i più» sono almeno tre.
 * - **Lo scambio** è nei due versi: il Sole dell'uno nel segno della Luna
 *   dell'altro, e la Luna del primo nel segno del Sole del secondo
 *   (Bouché-Leclercq, p. 241 n. 1).
 * - **I 17°** fra gli Ascendenti (p. 415, «about 17° apart») si leggono come un
 *   limite, *entro* 17°: così Robbins (p. 417 n. 2), Ashmand (1822, p. 192) e
 *   Bouché-Leclercq (p. 454 n. 1).
 * - **Le specie** (pp. 415-417): i luminari per scelta, le Fortune per
 *   bisogno, gli Ascendenti per piacere o dolore.
 *
 * Fuori, e la nota lo dice: l'elevazione di p. 417, che Robbins chiama «rather
 * obscure», e i tempi (pp. 417-421), che vogliono le direzioni da un tema
 * all'altro.
 */

export const PTOLEMY_FRIENDSHIP_SOURCE =
  'Tolomeo, Tetrabiblos IV.7, ed. Robbins (Loeb 1940), pp. 413-417: Sole, Luna, Ascendente e Parte di Fortuna dei ' +
  'due temi, per segno; la Parte di Fortuna di III.10, p. 275, Asc + Luna − Sole di giorno e di notte';
export const PTOLEMY_FRIENDSHIP_NOTE =
  'Per Tolomeo la simpatia salda vuole tutti i luoghi o i più negli stessi segni o scambiati, soprattutto con gli ' +
  "Ascendenti entro 17°; l'inimicizia profonda li vuole disgiunti od opposti (p. 415). La Parte di Fortuna può " +
  'non essere quella dei temi natali, che di notte inverte Sole e Luna. Non sono calcolati l\'elevazione di un ' +
  "tema sull'altro (p. 417), che Robbins dice oscura, né i tempi delle amicizie e dei contrasti (pp. 417-421).";

const LIMITE_ASCENDENTI = 17;
/** «Tutti o i più» di quattro luoghi. */
const I_PIU = 3;

const SPECIE: Readonly<Record<FriendshipPlaceId, FriendshipPlace['kind']>> = {
  sole: 'scelta',
  luna: 'scelta',
  ascendente: 'piacere o dolore',
  fortuna: 'bisogno',
};

const PARTE: Readonly<Record<FriendshipPlace['relation'], FriendshipPlace['tendency']>> = {
  'stesso segno': 'simpatia',
  trigono: 'simpatia minore',
  sestile: 'simpatia minore',
  quadrato: 'antipatia minore',
  opposizione: 'inimicizia',
  disgiunti: 'inimicizia',
};

/** I luoghi di un tema: i due di un'ora nota mancano senza Ascendente. */
function luoghi(chart: NatalChart): Partial<Record<FriendshipPlaceId, number>> {
  const sole = chart.bodies.find((x) => x.id === 'sole')?.longitude;
  const luna = chart.bodies.find((x) => x.id === 'luna')?.longitude;
  const ascendente = chart.angles?.ascendant;
  return {
    ...(sole !== undefined ? { sole } : {}),
    ...(luna !== undefined ? { luna } : {}),
    ...(ascendente !== undefined ? { ascendente } : {}),
    ...(sole !== undefined && luna !== undefined && ascendente !== undefined
      ? { fortuna: normalize360(ascendente + luna - sole) }
      : {}),
  };
}

export function computeFriendship(a: NatalChart, b: NatalChart): PtolemaicFriendship {
  const primo = luoghi(a);
  const secondo = luoghi(b);

  const places: FriendshipPlace[] = [];
  for (const id of ['sole', 'luna', 'ascendente', 'fortuna'] as const) {
    const x = primo[id];
    const y = secondo[id];
    if (x === undefined || y === undefined) continue;
    const signs = segniFra(signOf(x), signOf(y));
    const relation = RELAZIONI[signs]!;
    places.push({ id, longitudes: { primo: x, secondo: y }, signs, relation, tendency: PARTE[relation], kind: SPECIE[id] });
  }

  const exchanges: PtolemaicFriendship['exchanges'] = [];
  places.forEach((x, i) => {
    for (const y of places.slice(i + 1)) {
      // Tutti nello stesso segno non è uno scambio: sono già «negli stessi segni».
      if (x.relation === 'stesso segno') continue;
      const incrociati =
        signOf(x.longitudes.primo) === signOf(y.longitudes.secondo) &&
        signOf(y.longitudes.primo) === signOf(x.longitudes.secondo);
      if (incrociati) exchanges.push([x.id, y.id]);
    }
  });

  const gruppo = (scelti: FriendshipPlace[]) => ({
    places: scelti.map((p) => p.id),
    allOrMost: scelti.length >= I_PIU,
  });

  const testimonies: PtolemaicFriendship['testimonies'] = [];
  for (const [side, suoi] of [['primo', primo], ['secondo', secondo]] as const) {
    for (const id of ['ascendente', 'fortuna'] as const) {
      const luogo = suoi[id];
      if (luogo === undefined) continue;
      for (const [lato, chart] of [['primo', a], ['secondo', b]] as const) {
        for (const pianeta of PIANETI_DI_TOLOMEO) {
          const p = chart.bodies.find((x) => x.id === pianeta);
          if (!p) continue;
          const relation = RELAZIONI[segniFra(signOf(luogo), p.sign)]!;
          if (relation === 'disgiunti') continue;
          testimonies.push({ place: { side, id }, planet: { side: lato, id: pianeta }, relation });
        }
      }
    }
  }

  const result: PtolemaicFriendship = {
    source: PTOLEMY_FRIENDSHIP_SOURCE,
    note: PTOLEMY_FRIENDSHIP_NOTE,
    places,
    exchanges,
    sameOrExchanged: gruppo(places.filter((p) => p.relation === 'stesso segno' || exchanges.some((e) => e.includes(p.id)))),
    disjunctOrOpposite: gruppo(places.filter((p) => p.tendency === 'inimicizia')),
    testimonies,
  };
  if (primo.ascendente !== undefined && secondo.ascendente !== undefined) {
    const distance = angularSeparation(primo.ascendente, secondo.ascendente);
    result.ascendants = { distance, within17: distance <= LIMITE_ASCENDENTI };
  }
  return result;
}
