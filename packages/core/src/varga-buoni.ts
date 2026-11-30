/**
 * I varga buoni di un graha e il loro conto, secondo il BPHS.
 *
 * Un varga è «buono» per un graha quando cade in uno dei suoi segni di
 * dignità o in un segno governato da un signore dei kendra contati
 * dall'arudha lagna (BPHS 6.52). I varga buoni si contano dentro quattro
 * schemi (6.42 e 7.17-20), e a ogni conto il testo dà un nome (6.43-51):
 * Parijata, Uttama, Gopura e così via. Il motore conta e nomina, come fa con
 * il punteggio di Lilly; che cosa il nome prometta non lo dice.
 *
 * Le scelte di lettura, prese dal proprietario il 28 ottobre 2026 e scritte
 * in `docs/decisioni.md`, viaggiano nel risultato:
 *
 * - **6.52 come lo traduce Santhanam**: i *segni* di uccha, moolatrikona e
 *   propri. Il genitivo *adhipateḥ* si presterebbe anche a «i segni del
 *   signore di quei segni», ma quella lettura non ha un autore;
 * - **l'arudha lagna di BPHS 29.1-7**, calcolato in `arudha.ts`. I due
 *   signori dello Scorpione e dell'Acquario contano solo per trovarlo: i
 *   signori dei kendra, e i segni che governano, sono quelli di 4.6-24.
 *   Santhanam (p. 89) scrive che la regola può rendere buoni fino a otto
 *   segni; con quei signori sono sette al più, e quattro se l'arudha è in un
 *   segno mutevole;
 * - **6.53 come nota e non come filtro**: il verso dice che cosa producono i
 *   varga buoni di un graha combusto, sconfitto, in neecha, debole o in
 *   avastha come shayana, non che non vadano contati. La riga di ogni graha
 *   porta neecha, combustione e sconfitta, definite in `stati.ts`;
 * - **la hora segue la convenzione del D-2, se è del BPHS**: con
 *   `leone-cancro` si conta per segno come ogni altro varga, con
 *   `parashara`, che non ha segni, secondo la nota di Santhanam a p. 90,
 *   dichiarata come sua. Con una convenzione moderna (Kashinatha e le altre)
 *   si conta Parashara, e la riga della hora lo dice: vedi `hora.ts`.
 *
 * Fonte: *Brihat Parashara Hora Shastra*, trad. R. Santhanam, vol. I (Ranjan,
 * 1992), pp. 87-90 (6.42-53), 95-96 (7.17-25) e 294-297 (29.1-5), letti
 * sulle immagini in `texts/jyotisha/bphs-santhanam-1992-vol1` e trascritti
 * in `trascrizioni.md`.
 */

import { computeArudhas } from './arudha.js';
import { ZODIAC_SIGNS } from './constants.js';
import { parasharaDignityOf, parasharaSignDignities, parasharaSignLord, PARASHARA_GRAHAS } from './dignita-parashara.js';
import { bphsHoraConvention, DEFAULT_HORA_CONVENTION, horaConvention, horaOf } from './hora.js';
import { grahaName } from './nakshatra.js';
import { combustionPlace, computeCombustion, computeWars } from './stati.js';
import { VARGAS, vargaSignOf } from './varga.js';
import type {
  BodyId,
  GoodVargaReason,
  GoodVargas,
  HoraConvention,
  NatalChart,
  VargaId,
  VargaScheme,
  ZodiacSign,
} from './types.js';

/** I varga di ciascuno schema: BPHS 7.17-20, pp. 95-96. */
export const VARGA_SCHEMES: Readonly<Record<VargaScheme, readonly VargaId[]>> = {
  // 7.17: «lagna-horā-dṛkāṇa-aṅkabhāga-sūryaka … triṃśāṃśaka».
  shadvarga: ['d1', 'd2', 'd3', 'd9', 'd12', 'd30'],
  // 7.18: «sasaptāṃśake».
  saptavarga: ['d1', 'd2', 'd3', 'd7', 'd9', 'd12', 'd30'],
  // 7.20: «dig-aṃśa-āḍhyāḥ kalāṃśāḥ ṣaṣṭi-bhāgakāḥ», D-10, D-16, D-60.
  dashavarga: ['d1', 'd2', 'd3', 'd7', 'd9', 'd10', 'd12', 'd16', 'd30', 'd60'],
  shodashavarga: ['d1', 'd2', 'd3', 'd4', 'd7', 'd9', 'd10', 'd12', 'd16', 'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60'],
};

/**
 * I nomi dei conti, BPHS 6.43-51, pp. 87-88, con la grafia di Santhanam.
 * L'indice è il numero di varga buoni; sotto i due il testo non dà un nome.
 */
export const GOOD_VARGA_NAMES: Readonly<Record<VargaScheme, Readonly<Record<number, string>>>> = {
  shadvarga: { 2: 'Kimsuka', 3: 'Vyanjana', 4: 'Chamara', 5: 'Chatra', 6: 'Kundala' },
  saptavarga: { 2: 'Kimsuka', 3: 'Vyanjana', 4: 'Chamara', 5: 'Chatra', 6: 'Kundala', 7: 'Mukuta' },
  dashavarga: {
    2: 'Parijata', 3: 'Uttama', 4: 'Gopura', 5: 'Simhasana', 6: 'Paravata',
    7: 'Devaloka', 8: 'Brahmaloka', 9: 'Sakravahana', 10: 'Sridhama',
  },
  shodashavarga: {
    2: 'Bhedaka', 3: 'Kusuma', 4: 'Nagapushpa', 5: 'Kanduka', 6: 'Kerala', 7: 'Kalpavriksha',
    8: 'Chandanavana', 9: 'Poornachandra', 10: 'Uchchaisrava', 11: 'Dhanvantari',
    12: 'Suryakanta', 13: 'Vidruma', 14: 'Sakrasimhasana', 15: 'Goloka', 16: 'Srivallabha',
  },
};

/**
 * I nomi di Narasimha Rao (2000, §6.6.1-4, pp. 63-64). Sono quelli di
 * Parashara tranne tre: Airavata a nove e Nagapurusha e Indrasana a quattro e
 * a quattordici. La grafia è uniformata all'altra tavola, senza le vocali
 * doppie e senza «amsa» in coda.
 */
export const NARASIMHA_RAO_VARGA_NAMES: typeof GOOD_VARGA_NAMES = {
  ...GOOD_VARGA_NAMES,
  dashavarga: { ...GOOD_VARGA_NAMES.dashavarga, 9: 'Airavata' },
  shodashavarga: { ...GOOD_VARGA_NAMES.shodashavarga, 4: 'Nagapurusha', 14: 'Indrasana' },
};

const SCHEMI: readonly VargaScheme[] = ['shadvarga', 'saptavarga', 'dashavarga', 'shodashavarga'];

const segno = (indice: number): ZodiacSign => ZODIAC_SIGNS[((indice % 12) + 12) % 12] as ZodiacSign;
const indice = (sign: ZodiacSign): number => ZODIAC_SIGNS.indexOf(sign);

const ARUDHA_RULE =
  "L'arudha lagna è il Lagna Pada di BPHS 29.1-7, calcolato in `arudha.ts`: vedi la sezione " +
  'degli arudha, che dice anche da quale signore si è contato.';

/**
 * La nota di Santhanam a p. 90 per la hora di Parashara, che non ha segni:
 * da 7.13 (p. 94), Sole, Marte e Giove buoni nella hora del Sole, Luna,
 * Venere e Saturno in quella della Luna, Mercurio in entrambe; e Giove, che
 * esalta nel Cancro, anche in quella della Luna. È la lettura di Santhanam,
 * non un verso.
 */
const HORA_BUONE: Readonly<Record<string, readonly ('sole' | 'luna')[]>> = {
  sole: ['sole'],
  marte: ['sole'],
  giove: ['sole', 'luna'],
  mercurio: ['sole', 'luna'],
  luna: ['luna'],
  venere: ['luna'],
  saturno: ['luna'],
};

const HORA_RULE: Readonly<Partial<Record<HoraConvention, string>>> = {
  parashara:
    'Hora di Parashara, senza segni: buona per Sole, Marte e Giove quella del Sole, per Luna, ' +
    'Venere e Saturno quella della Luna, per Mercurio e Giove entrambe. È la nota di Santhanam ' +
    'a p. 90, da 7.13, non un verso.',
  'leone-cancro': 'Hora con la convenzione Leone-Cancro: contata per segno come gli altri varga.',
};

const SOURCE =
  'BPHS 6.42-53 (trad. Santhanam, vol. I, pp. 87-90) e 7.17-20 (pp. 95-96). Buono il varga che ' +
  'cade nel segno di uccha, di moolatrikona o proprio del graha, come traduce Santhanam il ' +
  '6.52, o in un segno dei signori dei kendra dall\'arudha lagna. Il conto è per schema; il ' +
  'nome del conto è quello di 6.43-51.';

const RAO_SOURCE =
  'Secondo conto: P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach (2000), §6.6, ' +
  'pp. 63-65. Buono il varga nel segno di uccha, di moolatrikona o proprio, senza la regola ' +
  'dell\'arudha. Il D-2 è contato coi segni Leone e Cancro, come nel suo esempio (Giove D-2 in ' +
  'Cancro), qualunque sia la convenzione scelta per il D-2 del tema; il libro non dà altre ' +
  'regole per il D-2. Stessi schemi del BPHS; i nomi sono i suoi (pp. 63-64), che da quelli di ' +
  '6.43-51 cambiano in tre conti: Airavata (9 nel dashavarga), Nagapurusha e Indrasana (4 e 14 ' +
  'nello shodashavarga).';

/**
 * Il conto di Narasimha Rao dai segni dei sedici varga: prende i segni e non
 * la carta, perché l'esempio del libro (Bill Cosby, p. 65) si possa rifare
 * dai segni stampati, senza effemeridi.
 */
export function narasimhaRaoGoodVargas(
  body: BodyId,
  signs: Readonly<Record<VargaId, ZodiacSign>>,
): { goodVargas: VargaId[]; schemes: { scheme: VargaScheme; vargas: number; good: number; name: string | null }[] } {
  const goodVargas = VARGAS.map(({ id }) => id).filter((id) =>
    parasharaSignDignities(body, signs[id]).some((d) => d !== 'neecha'),
  );
  const schemes = SCHEMI.map((scheme) => {
    const membri = VARGA_SCHEMES[scheme];
    const good = membri.filter((id) => goodVargas.includes(id)).length;
    return { scheme, vargas: membri.length, good, name: NARASIMHA_RAO_VARGA_NAMES[scheme][good] ?? null };
  });
  return { goodVargas, schemes };
}

const VERSE_53 =
  'BPHS 6.53: i varga buoni di un graha combusto, sconfitto in guerra planetaria, in neecha, ' +
  'debole o in avastha come shayana «distruggono gli yoga» (il sanscrito dice anche nīcagā, ' +
  'che la traduzione omette). Il conto non cambia: la riga di ogni graha dice se è in neecha ' +
  'nella rashi, combusto o vinto in guerra, con le definizioni della sezione degli stati; le ' +
  'avastha sono calcolate là, ma quali guastino il verso non lo dice; la debolezza non ha una ' +
  'soglia e non è verificata.';

/**
 * I varga buoni dei sette graha di una carta **siderale con l'ora**, e il
 * loro conto nei quattro schemi.
 *
 * Restituisce `undefined` senza lagna: l'arudha lo vuole, e un conto senza
 * l'arudha è un numero diverso da quello del testo.
 */
export function computeGoodVargas(
  chart: NatalChart,
  hora: HoraConvention = DEFAULT_HORA_CONVENTION,
): GoodVargas | undefined {
  if (!chart.angles) return undefined;

  const arudhaLagna = computeArudhas(chart)?.padas[0]?.pada;
  if (!arudhaLagna) return undefined;

  const kendraLords = [...new Set([0, 3, 6, 9].map((k) => parasharaSignLord(segno(indice(arudhaLagna) + k))))];
  const arudhaSigns = ZODIAC_SIGNS.filter((sign) => kendraLords.includes(parasharaSignLord(sign)));
  // La convenzione chiesta per il D-2 entra nel conto solo se è del BPHS.
  const chiesta = horaConvention(hora);
  const usata = bphsHoraConvention(hora);
  const conSegniLaHora = usata.signOf !== undefined;
  const combusti = computeCombustion(chart.bodies, combustionPlace(chart)).filter((c) => c.combust).map((c) => c.id);
  const vinti = computeWars(chart.bodies).flatMap((w) => (w.defeated ? [w.defeated] : []));

  const grahas = chart.bodies
    .filter((body) => (PARASHARA_GRAHAS as readonly BodyId[]).includes(body.id))
    .map((body) => {
      const vargas = VARGAS.map(({ id }) => {
        if (id === 'd2' && !conSegniLaHora) {
          const h = horaOf(body.longitude);
          const good: GoodVargaReason[] = HORA_BUONE[body.id]?.includes(h) ? ['hora'] : [];
          return { varga: id, hora: h, good };
        }
        const sign = vargaSignOf(body.longitude, id, usata.id);
        const good: GoodVargaReason[] = [
          ...parasharaSignDignities(body.id, sign).filter((d) => d !== 'neecha'),
          ...(arudhaSigns.includes(sign) ? (['arudha'] as const) : []),
        ];
        return { varga: id, sign, good };
      });

      const schemes = SCHEMI.map((scheme) => {
        const membri = VARGA_SCHEMES[scheme];
        const buoni = vargas.filter((v) => membri.includes(v.varga) && v.good.length > 0).length;
        return { scheme, vargas: membri.length, good: buoni, name: GOOD_VARGA_NAMES[scheme][buoni] ?? null };
      });

      const segniRao = Object.fromEntries(
        VARGAS.map(({ id }) => [id, vargaSignOf(body.longitude, id, id === 'd2' ? 'leone-cancro' : usata.id)]),
      ) as Record<VargaId, ZodiacSign>;

      return {
        id: body.id,
        name: grahaName(body.id, body.name),
        vargas,
        schemes,
        narasimhaRao: { d2Sign: segniRao.d2, ...narasimhaRaoGoodVargas(body.id, segniRao) },
        neecha: parasharaDignityOf(body.id, body.longitude) === 'neecha',
        combust: combusti.includes(body.id),
        defeated: vinti.includes(body.id),
      };
    });

  return {
    source: SOURCE,
    arudhaLagna,
    arudhaRule: ARUDHA_RULE,
    kendraLords,
    arudhaSigns,
    hora: {
      convention: usata.id,
      rule:
        chiesta === usata
          ? HORA_RULE[usata.id]!
          : `${HORA_RULE[usata.id]!} La convenzione ${chiesta.name} scelta per il D-2 è una lettura ` +
            'moderna e non entra nei conti del BPHS.',
    },
    verse53: VERSE_53,
    narasimhaRaoSource: RAO_SOURCE,
    grahas,
  };
}
