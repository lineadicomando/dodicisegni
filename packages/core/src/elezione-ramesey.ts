/**
 * Le elezioni secondo Ramesey: per una faccenda e una nascita, quali delle sue
 * regole valgono in ogni momento di un arco di giorni.
 *
 * Tutto viene dal libro III di *Astrologie Restored* (Londra 1653), «An
 * Introduction to Elections», letto nella trascrizione di EEBO-TCP (A57689)
 * che sta in `texts/occidentale/ramesey-astrologie-restored-1653`: le regole
 * generali a pp. 122-128, quelle di ogni faccenda nel suo capitolo, le
 * definizioni nel libro II. La pagina è accanto a ogni regola.
 *
 * **Il motore non sceglie.** Dice, regola per regola, se un momento fa quello
 * che Ramesey chiede; non somma, non mette in fila e non dice quale momento
 * sia il migliore, perché Ramesey un conto non lo fa: «look that you observe
 * as many of them as you can» (p. 125). Un punteggio sarebbe del motore.
 *
 * È una scuola accanto a `election.ts`, che resta un calendario senza autore.
 */

import { DateTime } from 'luxon';
import { computeNatalChart } from './chart.js';
import { DOMICILES } from './dignita.js';
import { LILLY_PLANETS, lillyDignitiesOf, lillyRulersAt, lillyTerms, type LillyPlanet } from './dignita-lilly.js';
import { orePlanetarie, vuotiDiCorso } from './election.js';
import { computeBodies, initEphemeris } from './ephemeris.js';
import { ChartError } from './errors.js';
import { computeHouses, houseOf } from './houses.js';
import { angularSeparation, normalize360, signedDifference, signOf } from './math.js';
import { validatePlace } from './place.js';
import { chartSect, computePartOfFortune } from './points.js';
import { julianDayToISO, resolveRange } from './roots.js';
import type {
  AspectId,
  BirthData,
  BodyId,
  CelestialBody,
  ElectionMatterId,
  ElectionMoment,
  ElectionMoments,
  ElectionMomentsOptions,
  ElectionPlanetState,
  ElectionRule,
  House,
  PassageRange,
  Place,
  Sect,
  ZodiacSign,
} from './types.js';

/** Tre mesi: oltre, l'elenco non è più una scelta. */
export const MAX_ELECTION_MOMENTS_DAYS = 92;

/** Il passo della griglia, in minuti: l'Ascendente vi si sposta di due gradi e mezzo circa. */
export const ELECTION_STEP_MINUTES = 10;

export const RAMESEY_SOURCE =
  'Ramesey, Astrologie Restored (1653), libro III: regole generali a pp. 122-126, i segni e i dieci impedimenti ' +
  'della Luna a pp. 126-128, le faccende ciascuna nel suo capitolo; orbi e definizioni dal libro II, pp. 49-64, 92, 110-111.';

/** Le letture fatte dove il testo lascia una scelta. Viaggiano col risultato. */
export const RAMESEY_READINGS: readonly string[] = [
  'Fortificare un significatore («fortify», p. 123) vuol dire qui che non ha nessuno degli impedimenti di p. 125: esilio o caduta, ' +
    'retrogrado, combusto o sotto i raggi, in quadrato o opposizione col Sole, in congiunzione, quadrato o opposizione con ' +
    'Saturno o Marte. Le dignità e gli aspetti di Giove e Venere si riportano, non si pretendono: Ramesey non dà una soglia.',
  'Gli infortuni sono Saturno e Marte, le fortune Giove e Venere. Ramesey avverte che per una persona può essere il contrario ' +
    '(pp. 123 e 127), secondo le case che reggono nel suo tema: qui non si calcola.',
  'Gli aspetti valgono entro la somma dei mezzi orbi (p. 92), con gli orbi del libro II: Saturno e Giove 9°, Marte, Venere e ' +
    'Mercurio 7°, il Sole 15°, la Luna 12° (pp. 51-64). Al grado che sorge vale il solo mezzo orbe del pianeta.',
  'La Luna combusta entro 12° dal Sole e in un nodo entro 12° sono le misure di p. 127; per gli altri pianeti valgono 8°30\' e 17° ' +
    '(p. 111).',
  '«In the latter degrees of a sign» (p. 127) non ha una misura: qui è l\'ultimo termine del segno, che nella tavola è sempre ' +
    'di Saturno o di Marte.',
  'Il quinto e il settimo impedimento della Luna tengono insieme cose diverse (p. 127): il settimo è diviso in due, la casa ' +
    'cadente e la Via Combusta, e portano lo stesso numero.',
  'La Luna che non guarda la sua casa (p. 127) è quella fuori da Toro, Vergine, Scorpione, Pesci e dal Cancro stesso.',
  'La Luna vuota di corso è quella del motore: nessun aspetto maggiore coi sei pianeti classici prima di cambiare segno.',
  'Le dignità essenziali sono quelle della tavola di Lilly (p. 104): Ramesey stampa la stessa (p. 65), ma i suoi termini del ' +
    'Leone e dei Gemelli nella trascrizione non si leggono.',
  'La Parte di Fortuna è sempre Ascendente più Luna meno Sole, come in Lilly (p. 144); le case sono del Regiomontano.',
  'I segni di ascensione retta e obliqua sono quelli dell\'elenco di pp. 127-128, che vale a nord dell\'equatore.',
  'Le rivoluzioni del mondo e i luoghi della congiunzione o opposizione dei luminari prima dell\'elezione (pp. 124 e 191) non si calcolano.',
];

/** Gli orbi del libro II, pp. 51-64, in gradi: nell'aspetto vale la metà. */
const ORBI: Readonly<Record<LillyPlanet, number>> = {
  saturno: 9,
  giove: 9,
  marte: 7,
  sole: 15,
  venere: 7,
  mercurio: 7,
  luna: 12,
};

const INFORTUNI = ['saturno', 'marte'] as const satisfies readonly BodyId[];
const FORTUNE = ['giove', 'venere'] as const satisfies readonly BodyId[];
const ANGOLI: readonly number[] = [1, 4, 7, 10];
const CADENTI: readonly number[] = [3, 6, 9, 12];
const CARDINALI: readonly ZodiacSign[] = ['ariete', 'cancro', 'bilancia', 'capricorno'];
const FISSI: readonly ZodiacSign[] = ['toro', 'leone', 'scorpione', 'acquario'];
const COMUNI: readonly ZodiacSign[] = ['gemelli', 'vergine', 'sagittario', 'pesci'];
/** Maschili e diurni insieme, p. 81. */
const DIURNI: readonly ZodiacSign[] = ['ariete', 'gemelli', 'leone', 'bilancia', 'sagittario', 'acquario'];
const UMANI: readonly ZodiacSign[] = ['gemelli', 'vergine', 'bilancia', 'acquario'];
const ASCENSIONE_RETTA: readonly ZodiacSign[] = ['cancro', 'leone', 'vergine', 'bilancia', 'scorpione', 'sagittario'];
/** 13°10'36", p. 127. */
const MOTO_MEDIO_LUNA = 13 + 10 / 60 + 36 / 3600;

const ASPETTI: readonly { id: AspectId; angolo: number }[] = [
  { id: 'congiunzione', angolo: 0 },
  { id: 'sestile', angolo: 60 },
  { id: 'quadrato', angolo: 90 },
  { id: 'trigono', angolo: 120 },
  { id: 'opposizione', angolo: 180 },
];
const BUONI: readonly AspectId[] = ['sestile', 'trigono'];
const AMICI: readonly AspectId[] = ['congiunzione', 'sestile', 'trigono'];
const OSTILI: readonly AspectId[] = ['congiunzione', 'quadrato', 'opposizione'];

/** Ciò che le regole guardano in un momento. */
interface Cielo {
  corpi: Readonly<Record<LillyPlanet, CelestialBody>>;
  nodoNord: number | undefined;
  case: readonly House[];
  ascendente: number;
  setta: Sect;
  fortuna: number;
  vuota: boolean;
  /** Il signore dell'ora planetaria; assente dove il Sole non sorge. */
  ora: BodyId | undefined;
  /** Il segno e il signore della casa della faccenda nel tema di nascita. */
  natale: { segno: ZodiacSign; signore: LillyPlanet };
  /** La casa della faccenda, e il pianeta che la significa per natura. */
  casa: number;
  pianeta: LillyPlanet | undefined;
}

type Prova = (c: Cielo) => boolean | null;

interface Regola {
  id: string;
  scope: ElectionRule['scope'];
  page: string;
  text: string;
  prova: Prova;
  number?: number;
}

const corpo = (c: Cielo, id: LillyPlanet): CelestialBody => c.corpi[id];
const cuspide = (c: Cielo, casa: number): number => c.case.find((h) => h.number === casa)!.longitude;
const segnoDi = (c: Cielo, casa: number): ZodiacSign => signOf(cuspide(c, casa));
/** Il signore di domicilio di una longitudine: sempre uno dei sette. */
const signore = (longitudine: number): LillyPlanet => DOMICILES.tradizionale[signOf(longitudine)] as LillyPlanet;
const signoreDi = (c: Cielo, casa: number): LillyPlanet => signore(cuspide(c, casa));
const casaDi = (c: Cielo, id: LillyPlanet): number => houseOf(corpo(c, id).longitude, c.case) ?? 0;

/** L'aspetto fra due punti entro un'orbita: il più vicino all'esatto. */
function aspettoEntro(a: number, b: number, orbita: number): { id: AspectId; scarto: number } | undefined {
  const distanza = angularSeparation(a, b);
  let migliore: { id: AspectId; scarto: number } | undefined;
  for (const { id, angolo } of ASPETTI) {
    const scarto = Math.abs(distanza - angolo);
    if (scarto <= orbita && (!migliore || scarto < migliore.scarto)) migliore = { id, scarto };
  }
  return migliore;
}

function aspetto(c: Cielo, a: LillyPlanet, b: LillyPlanet): AspectId | undefined {
  if (a === b) return undefined;
  return aspettoEntro(corpo(c, a).longitude, corpo(c, b).longitude, (ORBI[a] + ORBI[b]) / 2)?.id;
}

const inAspetto = (c: Cielo, a: LillyPlanet, b: LillyPlanet, fra: readonly AspectId[]): boolean => {
  const trovato = aspetto(c, a, b);
  return trovato !== undefined && fra.includes(trovato);
};

const guardaIlPunto = (c: Cielo, a: LillyPlanet, punto: number, fra: readonly AspectId[]): boolean => {
  const trovato = aspettoEntro(corpo(c, a).longitude, punto, ORBI[a] / 2);
  return trovato !== undefined && fra.includes(trovato.id);
};

/** I due si stringono verso l'aspetto in cui sono. */
function applicano(c: Cielo, a: LillyPlanet, b: LillyPlanet, fra: readonly AspectId[]): boolean {
  if (!inAspetto(c, a, b, fra)) return false;
  const x = corpo(c, a);
  const y = corpo(c, b);
  const scarto = aspettoEntro(x.longitude, y.longitude, 180)!;
  const poco = 1 / 1440;
  const dopo = angularSeparation(x.longitude + x.speed * poco, y.longitude + y.speed * poco);
  const angolo = ASPETTI.find((v) => v.id === scarto.id)!.angolo;
  return Math.abs(dopo - angolo) < scarto.scarto;
}

/** `a` sta in una dignità maggiore di `b`: domicilio o esaltazione. */
function ricevutoDa(c: Cielo, a: LillyPlanet, b: LillyPlanet): boolean {
  if (a === b) return false;
  const signori = lillyRulersAt(corpo(c, a).longitude, c.setta);
  return signori.domicilio === b || signori.esaltazione === b;
}

/** Gli impedimenti di un significatore, p. 125. */
function impedimenti(c: Cielo, id: LillyPlanet): ElectionPlanetState['impediments'] {
  const trovati: ElectionPlanetState['impediments'] = [];
  const body = corpo(c, id);
  const dignita = lillyDignitiesOf(id, body.longitude, c.setta);
  if (dignita.includes('esilio')) trovati.push({ kind: 'esilio' });
  if (dignita.includes('caduta')) trovati.push({ kind: 'caduta' });
  if (body.speed < 0) trovati.push({ kind: 'retrogrado' });
  if (id !== 'sole') {
    const distanza = angularSeparation(body.longitude, corpo(c, 'sole').longitude);
    if (id === 'luna') {
      if (distanza < 12) trovati.push({ kind: 'combusto' });
    } else if (distanza <= 17 / 60) {
      // Nel cuore del Sole, p. 111: né combusto né sotto i raggi.
    } else if (distanza <= 8.5) trovati.push({ kind: 'combusto' });
    else if (distanza < 17) trovati.push({ kind: 'sotto-i-raggi' });
    const colSole = aspetto(c, id, 'sole');
    if (colSole === 'quadrato' || colSole === 'opposizione') trovati.push({ kind: 'afflitto', by: 'sole', aspect: colSole });
  }
  for (const infortunio of INFORTUNI) {
    const con = aspetto(c, id, infortunio);
    if (con && OSTILI.includes(con)) trovati.push({ kind: 'afflitto', by: infortunio, aspect: con });
  }
  return trovati;
}

const forte = (c: Cielo, id: LillyPlanet): boolean => impedimenti(c, id).length === 0;

// Le prove che più faccende hanno in comune.

const signoreForte = (casa: number): Prova => (c) => forte(c, signoreDi(c, casa));
const ascendenteIn = (segni: readonly ZodiacSign[]): Prova => (c) => segni.includes(signOf(c.ascendente));
const lunaIn = (segni: readonly ZodiacSign[]): Prova => (c) => segni.includes(corpo(c, 'luna').sign);
const pianetaForte = (id: LillyPlanet): Prova => (c) => forte(c, id);
const lunaCresce: Prova = (c) => signedDifference(corpo(c, 'luna').longitude, corpo(c, 'sole').longitude) > 0;
const lunaVeloce: Prova = (c) => corpo(c, 'luna').speed >= MOTO_MEDIO_LUNA;
const signoriAmici = (a: number, b: number): Prova => (c) => {
  const x = signoreDi(c, a);
  const y = signoreDi(c, b);
  return x === y ? null : inAspetto(c, x, y, AMICI);
};
/** Il signore di `a` applica a quello di `b`, o ne è ricevuto. */
const signoreApplica = (a: number, b: number): Prova => (c) => {
  const x = signoreDi(c, a);
  const y = signoreDi(c, b);
  if (x === y) return null;
  return applicano(c, x, y, AMICI) || ricevutoDa(c, x, y);
};
const liberoDaMarte = (id: LillyPlanet): Prova => (c) => aspetto(c, id, 'marte') === undefined;

const LUNA: readonly Regola[] = ([
  { id: 'luna-non-combusta', number: 1, text: 'la Luna è a dodici gradi o più dal Sole', prova: (c) => angularSeparation(corpo(c, 'luna').longitude, corpo(c, 'sole').longitude) >= 12 },
  { id: 'luna-non-in-caduta', number: 2, text: 'la Luna non è nel terzo grado dello Scorpione, la sua caduta', prova: (c) => !(corpo(c, 'luna').sign === 'scorpione' && Math.floor(corpo(c, 'luna').signDegree) === 2) },
  { id: 'luna-non-opposta-al-sole', number: 3, text: "la Luna non è in opposizione col Sole", prova: (c) => aspetto(c, 'luna', 'sole') !== 'opposizione' },
  { id: 'luna-libera-dagli-infortuni', number: 4, text: 'la Luna non è in congiunzione, quadrato o opposizione con Saturno o Marte', prova: (c) => !INFORTUNI.some((m) => inAspetto(c, 'luna', m, OSTILI)) },
  { id: 'luna-lontana-dai-nodi', number: 5, text: 'la Luna è a dodici gradi o più dai Nodi', prova: (c) => (c.nodoNord === undefined ? null : [0, 180].every((g) => angularSeparation(corpo(c, 'luna').longitude, c.nodoNord! + g) >= 12)) },
  {
    id: 'luna-non-in-fine-di-segno',
    number: 6,
    text: "la Luna non è negli ultimi gradi di un segno che ospita Saturno o Marte",
    prova: (c) => {
      const luna = corpo(c, 'luna');
      const termini = lillyTerms(luna.sign);
      const inizio = termini[termini.length - 2]![1];
      return !(luna.signDegree >= inizio && INFORTUNI.some((m) => corpo(c, m).sign === luna.sign));
    },
  },
  { id: 'luna-non-cadente', number: 7, text: 'la Luna non è in una casa cadente (3, 6, 9, 12)', prova: (c) => !CADENTI.includes(casaDi(c, 'luna')) },
  { id: 'luna-fuori-dalla-via-combusta', number: 7, text: 'la Luna non è nella Via Combusta, da 15° Bilancia a 15° Scorpione', prova: (c) => { const l = corpo(c, 'luna').longitude; return l < 195 || l >= 225; } },
  { id: 'luna-guarda-la-sua-casa', number: 8, text: 'la Luna è in Cancro o lo guarda con un sestile o un trigono', prova: lunaIn(['toro', 'cancro', 'vergine', 'scorpione', 'pesci']) },
  { id: 'luna-veloce', number: 9, text: 'la Luna non è più lenta del suo moto medio', prova: lunaVeloce },
  { id: 'luna-non-vuota', number: 10, text: 'la Luna non è vuota di corso', prova: (c) => !c.vuota },
] satisfies Omit<Regola, 'scope' | 'page'>[]).map((r) => ({ ...r, scope: 'luna' as const, page: '127' }));

const GENERALI: readonly Regola[] = ([
  { id: 'signore-ascendente-forte', page: '123', text: "il signore dell'Ascendente è senza impedimenti", prova: signoreForte(1) },
  { id: 'signore-quarta-forte', page: '123', text: 'il signore della quarta casa, la conclusione, è senza impedimenti', prova: signoreForte(4) },
  { id: 'signore-fortuna-forte', page: '124', text: 'il signore della Parte di Fortuna è senza impedimenti', prova: (c) => forte(c, signore(c.fortuna)) },
  { id: 'infortuni-fuori-dagli-angoli', page: '124', text: 'Saturno e Marte non sono nelle case angolari (1, 4, 7, 10)', prova: (c) => !INFORTUNI.some((m) => ANGOLI.includes(casaDi(c, m))) },
  { id: 'fortuna-in-un-angolo', page: '124', text: 'Giove o Venere è in una casa angolare', prova: (c) => FORTUNE.some((f) => ANGOLI.includes(casaDi(c, f))) },
  { id: 'luna-fuori-dalla-prima', page: '124', text: 'la Luna non è nella prima casa', prova: (c) => casaDi(c, 'luna') !== 1 },
  { id: 'sole-fuori-dalla-prima', page: '125', text: 'il Sole non è nella prima casa, se non in Leone o in Ariete', prova: (c) => casaDi(c, 'sole') !== 1 || ['leone', 'ariete'].includes(corpo(c, 'sole').sign) },
  {
    id: 'nodo-sud-lontano',
    page: '124',
    text: 'il Nodo Sud non è nella prima casa né in quella della faccenda',
    prova: (c) => {
      if (c.nodoNord === undefined) return null;
      const casa = houseOf(normalize360(c.nodoNord + 180), c.case);
      return casa !== 1 && casa !== c.casa;
    },
  },
  { id: 'segno-del-tempo', page: '124', text: 'di giorno sorge un segno diurno, di notte uno notturno', prova: (c) => DIURNI.includes(signOf(c.ascendente)) === (c.setta === 'diurna') },
  { id: 'luminari-amici', page: '125', text: 'il Sole e la Luna si guardano con un sestile o un trigono', prova: (c) => inAspetto(c, 'sole', 'luna', BUONI) },
  { id: 'ascensione-retta', page: '127-128', text: "l'Ascendente e la Luna sono fra Cancro e Sagittario, segni di ascensione retta", prova: (c) => ASCENSIONE_RETTA.includes(signOf(c.ascendente)) && ASCENSIONE_RETTA.includes(corpo(c, 'luna').sign) },
] satisfies Omit<Regola, 'scope'>[]).map((r) => ({ ...r, scope: 'generale' as const }));

const NATALI: readonly Regola[] = [
  { id: 'signore-natale-forte', scope: 'natale', page: '123', text: 'il pianeta che regge la casa della faccenda nel tema di nascita è senza impedimenti', prova: (c) => forte(c, c.natale.signore) },
  { id: 'segno-natale-libero', scope: 'natale', page: '123', text: 'nel segno della casa della faccenda nel tema di nascita non passano Saturno né Marte', prova: (c) => !INFORTUNI.some((m) => corpo(c, m).sign === c.natale.segno) },
];

/** Le due che ogni faccenda porta: la sua casa e, se c'è, il suo pianeta. */
const casaDellaFaccenda: readonly Regola[] = [
  { id: 'signore-casa-forte', scope: 'faccenda', page: '123', text: 'il signore della casa della faccenda è senza impedimenti', prova: (c) => forte(c, signoreDi(c, c.casa)) },
  { id: 'casa-senza-infortuni', scope: 'faccenda', page: '123', text: 'nella casa della faccenda non ci sono Saturno né Marte', prova: (c) => !INFORTUNI.some((m) => casaDi(c, m) === c.casa) },
];
const pianetaDellaFaccenda: Regola = {
  id: 'pianeta-forte',
  scope: 'faccenda',
  page: '123',
  text: 'il pianeta che significa la faccenda per natura è senza impedimenti',
  prova: (c) => (c.pianeta ? forte(c, c.pianeta) : null),
};

interface Faccenda {
  title: string;
  /** Il capitolo e le pagine: sezione.capitolo. */
  source: string;
  house: number;
  planet?: LillyPlanet;
  rules: readonly Omit<Regola, 'scope'>[];
  /** Ciò che il capitolo chiede e qui non si calcola. */
  notComputed?: readonly string[];
}

const dispositoreLunaForte = (page: string): Omit<Regola, 'scope'> => ({
  id: 'dispositore-luna-forte',
  page,
  text: 'il signore del segno in cui sta la Luna è senza impedimenti',
  prova: (c) => forte(c, signore(corpo(c, 'luna').longitude)),
});
const lunaCrescente = (page: string): Omit<Regola, 'scope'> => ({ id: 'luna-crescente', page, text: 'la Luna cresce di luce', prova: lunaCresce });

const trasloco = (segni: readonly ZodiacSign[], quali: string): Faccenda['rules'] => [
  { id: 'ascendente-adatto', page: '138', text: `sorge un segno ${quali}`, prova: ascendenteIn(segni) },
  { id: 'luna-in-segno-adatto', page: '138', text: `la Luna è in un segno ${quali}`, prova: lunaIn(segni) },
  dispositoreLunaForte('138'),
  { id: 'quarta-in-toro-o-leone', page: '138', text: 'la quarta casa comincia in Toro o in Leone', prova: (c) => ['toro', 'leone'].includes(segnoDi(c, 4)) },
  { id: 'quarta-non-in-scorpione', page: '138', text: 'la quarta casa non comincia in Scorpione', prova: (c) => segnoDi(c, 4) !== 'scorpione' },
  { id: 'giove-in-seconda', page: '138', text: 'Giove è nella seconda casa', prova: (c) => casaDi(c, 'giove') === 2 },
];

/** I tratti dei segni che pp. 176 dà per buoni quando ci sta la Luna, in gradi del segno. */
const MATRIMONIO_BUONI: Readonly<Partial<Record<ZodiacSign, readonly [number, number]>>> = {
  toro: [0, 20],
  gemelli: [0, 15],
  leone: [0, 30],
  scorpione: [0, 15],
  sagittario: [0, 30],
  capricorno: [10, 30],
  pesci: [0, 30],
};
const SOCIETA: readonly ZodiacSign[] = [...COMUNI, 'leone', 'capricorno'];

const FACCENDE: Readonly<Record<ElectionMatterId, Faccenda>> = {
  'trasloco-casa-propria': {
    title: 'Traslocare in una casa propria',
    source: 'sezione III, cap. VII, p. 138',
    house: 2,
    rules: trasloco(FISSI, 'fisso'),
  },
  'trasloco-in-affitto': {
    title: 'Traslocare in una casa in affitto',
    source: 'sezione III, cap. VII, p. 138',
    house: 2,
    rules: trasloco(COMUNI, 'mutevole'),
  },
  'viaggio-breve': {
    title: 'Partire per un viaggio di un giorno o due',
    source: 'sezione IV, cap. I, p. 140',
    house: 3,
    rules: [
      dispositoreLunaForte('140'),
      { id: 'signore-ora-forte', page: '140', text: "il pianeta che regge l'ora planetaria è senza impedimenti", prova: (c) => (c.ora ? forte(c, c.ora as LillyPlanet) : null) },
    ],
    notComputed: ['il pianeta della cosa per cui si viaggia'],
  },
  'viaggio-lungo': {
    title: 'Partire per un viaggio lungo',
    source: 'sezione X, cap. I, pp. 190-193',
    house: 9,
    rules: [
      { id: 'signore-settima-forte', page: '191', text: 'il signore della settima casa, il luogo dove si va, è senza impedimenti', prova: signoreForte(7) },
      lunaCrescente('191'),
      { id: 'luna-in-buona-casa', page: '191', text: 'la Luna non è nelle case 2, 4, 6, 8 e 12', prova: (c) => ![2, 4, 6, 8, 12].includes(casaDi(c, 'luna')) },
      { id: 'mercurio-forte', page: '191', text: 'Mercurio è senza impedimenti', prova: pianetaForte('mercurio') },
      { id: 'ottava-senza-infortuni', page: '191', text: "nell'ottava casa non ci sono Saturno né Marte", prova: (c) => !INFORTUNI.some((m) => casaDi(c, m) === 8) },
      { id: 'luna-con-le-fortune', page: '191', text: 'la Luna è congiunta a Giove o Venere, o li guarda con un sestile o un trigono', prova: (c) => FORTUNE.some((f) => inAspetto(c, 'luna', f, AMICI)) },
    ],
    notComputed: ['la rivoluzione dell’anno del mondo (p. 191)'],
  },
  riconciliazione: {
    title: 'Fare pace con qualcuno',
    source: 'sezione IV, cap. II, pp. 140-141',
    house: 3,
    rules: [
      dispositoreLunaForte('140'),
      { id: 'signori-amici', page: '140', text: "il signore della casa dell'altra persona e quello dell'Ascendente sono congiunti o in sestile o trigono", prova: (c) => signoriAmici(c.casa, 1)(c) },
      { id: 'ricezione', page: '140', text: "fra i due signori c'è ricezione di domicilio o di esaltazione", prova: (c) => { const a = signoreDi(c, c.casa); const b = signoreDi(c, 1); return a === b ? null : ricevutoDa(c, a, b) || ricevutoDa(c, b, a); } },
      { id: 'luna-guarda-un-signore', page: '141', text: 'la Luna guarda uno dei due signori con un sestile o un trigono', prova: (c) => [signoreDi(c, c.casa), signoreDi(c, 1)].some((s) => inAspetto(c, 'luna', s, BUONI)) },
    ],
    notComputed: ["il pianeta secondo il rango dell'altra persona (p. 140)"],
  },
  'comprare-casa': {
    title: 'Comprare una casa o un terreno',
    source: 'sezione V, cap. VI, pp. 146-147',
    house: 4,
    rules: [
      dispositoreLunaForte('146'),
      { id: 'luna-in-cancro-o-toro', page: '146', text: 'la Luna è in Cancro o in Toro', prova: lunaIn(['cancro', 'toro']) },
      { id: 'luna-guarda-ascendente', page: '146', text: "la Luna guarda l'Ascendente o il suo signore con un sestile o un trigono", prova: (c) => guardaIlPunto(c, 'luna', c.ascendente, BUONI) || inAspetto(c, 'luna', signoreDi(c, 1), BUONI) },
      { id: 'venditore-verso-compratore', page: '146', text: "il signore della settima, chi vende, applica a quello dell'Ascendente o ne è ricevuto", prova: signoreApplica(7, 1) },
      { id: 'quarta-in-segno-adatto', page: '146', text: 'la quarta casa comincia in Toro, Leone o Acquario', prova: (c) => ['toro', 'leone', 'acquario'].includes(segnoDi(c, 4)) },
      { id: 'nessun-retrogrado-negli-angoli', page: '147', text: "nelle case angolari, nella nona e nell'undicesima non ci sono pianeti retrogradi", prova: (c) => !LILLY_PLANETS.some((p) => corpo(c, p).speed < 0 && [...ANGOLI, 9, 11].includes(casaDi(c, p))) },
    ],
    notComputed: ['il pianeta da cui la Luna si è appena separata (p. 146)', 'i signori degli angoli orientali (p. 146)'],
  },
  'prendere-in-affitto': {
    title: 'Prendere in affitto una casa',
    source: 'sezione V, cap. X, p. 149',
    house: 7,
    rules: [
      dispositoreLunaForte('149'),
      { id: 'proprietario-verso-inquilino', page: '149', text: "il signore della settima, chi affitta, applica a quello dell'Ascendente o ne è ricevuto", prova: signoreApplica(7, 1) },
      { id: 'signore-decima-forte', page: '149', text: 'il signore della decima casa, il prezzo, è senza impedimenti', prova: signoreForte(10) },
      { id: 'giove-e-saturno-amici', page: '149', text: 'Giove e Saturno si guardano con un sestile o un trigono', prova: (c) => inAspetto(c, 'giove', 'saturno', BUONI) },
    ],
  },
  comprare: {
    title: 'Comprare qualcosa',
    source: 'sezione III, capp. III e V, pp. 136-137',
    house: 2,
    planet: 'mercurio',
    rules: [
      { id: 'mercurio-libero-da-marte', page: '137', text: 'Mercurio non è congiunto a Marte né in aspetto con lui', prova: liberoDaMarte('mercurio') },
      { id: 'luna-libera-da-marte', page: '137', text: 'la Luna non è congiunta a Marte né in aspetto con lui', prova: liberoDaMarte('luna') },
      { id: 'luna-calante', page: '137', text: 'la Luna cala di luce, a favore di chi compra', prova: (c) => !lunaCresce(c) },
    ],
    notComputed: ['la Parte di Fortuna in un domicilio di Giove (p. 137)'],
  },
  vendere: {
    title: 'Vendere qualcosa',
    source: 'sezione III, capp. IV e V, p. 137',
    house: 2,
    planet: 'mercurio',
    rules: [
      { id: 'luna-in-segno-adatto', page: '137', text: 'la Luna è in Toro, Cancro, Vergine o Pesci', prova: lunaIn(['toro', 'cancro', 'vergine', 'pesci']) },
      { id: 'mercurio-libero-da-marte', page: '137', text: 'Mercurio non è congiunto a Marte né in aspetto con lui', prova: liberoDaMarte('mercurio') },
      { id: 'luna-libera-da-marte', page: '137', text: 'la Luna non è congiunta a Marte né in aspetto con lui', prova: liberoDaMarte('luna') },
      { id: 'luna-crescente', page: '137', text: 'la Luna cresce di luce, a favore di chi vende', prova: lunaCresce },
    ],
    notComputed: ['la Luna che si separa dalle fortune e applica agli infortuni (p. 137), contraria al quarto impedimento'],
  },
  accordo: {
    title: 'Firmare un accordo o una società',
    source: 'sezione VIII, cap. III, pp. 178-179',
    house: 7,
    rules: [
      dispositoreLunaForte('179'),
      { id: 'ascendente-adatto', page: '178-179', text: 'sorge un segno mutevole, il Leone o il Capricorno', prova: ascendenteIn(SOCIETA) },
      { id: 'luna-in-segno-adatto', page: '178-179', text: 'la Luna è in un segno mutevole, in Leone o in Capricorno', prova: lunaIn(SOCIETA) },
      lunaCrescente('179'),
      { id: 'signore-decima-forte', page: '179', text: 'il signore della decima casa, ciò che accadrà fra i due, è senza impedimenti', prova: signoreForte(10) },
      { id: 'signori-amici', page: '179', text: "il signore dell'Ascendente e quello della settima sono congiunti o in sestile o trigono, o in ricezione", prova: (c) => { const a = signoreDi(c, 1); const b = signoreDi(c, 7); return inAspetto(c, a, b, AMICI) || ricevutoDa(c, a, b) || ricevutoDa(c, b, a); } },
    ],
  },
  matrimonio: {
    title: 'Sposarsi',
    source: 'sezione VIII, cap. I, pp. 175-177',
    house: 7,
    planet: 'venere',
    rules: [
      { id: 'venere-non-cadente', page: '176', text: 'Venere non è in una casa cadente (3, 6, 9, 12)', prova: (c) => !CADENTI.includes(casaDi(c, 'venere')) },
      { id: 'giove-e-venere-amici', page: '176', text: 'Giove e Venere si guardano con un sestile o un trigono', prova: (c) => inAspetto(c, 'giove', 'venere', BUONI) },
      lunaCrescente('177'),
      { id: 'luna-in-segno-adatto', page: '176', text: 'la Luna è nei tratti dei segni che Ramesey dà per buoni', prova: (c) => { const luna = corpo(c, 'luna'); const tratto = MATRIMONIO_BUONI[luna.sign]; return tratto !== undefined && luna.signDegree >= tratto[0] && luna.signDegree < tratto[1]; } },
      { id: 'luna-e-venere-non-cardinali', page: '177', text: 'la Luna e Venere non sono tutte e due in segni cardinali', prova: (c) => !(CARDINALI.includes(corpo(c, 'luna').sign) && CARDINALI.includes(corpo(c, 'venere').sign)) },
      { id: 'ascendente-con-le-fortune', page: '177', text: "Giove o Venere è nella prima casa o guarda l'Ascendente con un sestile o un trigono", prova: (c) => FORTUNE.some((f) => casaDi(c, f) === 1 || guardaIlPunto(c, f, c.ascendente, BUONI)) },
    ],
    notComputed: ["il confronto coi temi di nascita dei due (p. 177)"],
  },
  studio: {
    title: 'Cominciare uno studio',
    source: 'sezione X, cap. III, p. 195',
    house: 9,
    planet: 'mercurio',
    rules: [
      { id: 'ascendente-adatto', page: '195', text: 'sorge un segno umano: Gemelli, Vergine, Bilancia o Acquario', prova: ascendenteIn(UMANI) },
      { id: 'luna-in-segno-adatto', page: '195', text: 'la Luna è in un segno umano: Gemelli, Vergine, Bilancia o Acquario', prova: lunaIn(UMANI) },
      { id: 'signore-ascendente-in-decima', page: '195', text: "il signore dell'Ascendente è nella decima casa", prova: (c) => casaDi(c, signoreDi(c, 1)) === 10 },
      { id: 'luna-con-mercurio', page: '195', text: 'la Luna è congiunta a Mercurio, o lo guarda con un sestile o un trigono', prova: (c) => inAspetto(c, 'luna', 'mercurio', AMICI) },
      { id: 'mercurio-guarda-il-signore', page: '195', text: "Mercurio guarda il signore dell'Ascendente con un sestile o un trigono", prova: (c) => (signoreDi(c, 1) === 'mercurio' ? null : inAspetto(c, 'mercurio', signoreDi(c, 1), BUONI)) },
      lunaCrescente('195'),
    ],
    notComputed: ['la latitudine della Luna, che non deve scendere (p. 195)'],
  },
  mestiere: {
    title: 'Cominciare un mestiere o impararlo',
    source: 'sezione XI, cap. III, p. 198',
    house: 10,
    planet: 'mercurio',
    rules: [
      { id: 'segno-del-mestiere', page: '198', text: "l'Ascendente o la decima casa cominciano in un domicilio del pianeta del mestiere", prova: (c) => c.pianeta !== undefined && [1, 10].some((h) => signoreDi(c, h) === c.pianeta) },
    ],
  },
  favore: {
    title: 'Chiedere un favore a chi sta più in alto',
    source: 'sezione XI, cap. II, pp. 197-198',
    house: 10,
    rules: [
      { id: 'giove-in-prima', page: '197', text: 'Giove è nella prima casa', prova: (c) => casaDi(c, 'giove') === 1 },
      { id: 'signore-decima-verso-ascendente', page: '197', text: "il signore della decima è nella prima casa, o guarda l'Ascendente, il suo signore o la Luna con un sestile o un trigono", prova: (c) => { const d = signoreDi(c, 10); return casaDi(c, d) === 1 || guardaIlPunto(c, d, c.ascendente, BUONI) || inAspetto(c, d, signoreDi(c, 1), BUONI) || (d !== 'luna' && inAspetto(c, d, 'luna', BUONI)); } },
      { id: 'luna-in-decima', page: '197', text: 'la Luna è nella decima casa', prova: (c) => casaDi(c, 'luna') === 10 },
    ],
  },
  progetto: {
    title: 'Dare inizio a qualcosa in cui si spera',
    source: 'sezione XII, cap. I, p. 199',
    house: 11,
    planet: 'giove',
    rules: [
      { id: 'ascendente-adatto', page: '199', text: 'sorgono il Sagittario, i Pesci o il Cancro', prova: ascendenteIn(['sagittario', 'pesci', 'cancro']) },
      { id: 'giove-verso-undicesima', page: '199', text: "Giove è nell'undicesima o nella prima casa, o ne guarda l'inizio con un sestile o un trigono", prova: (c) => [1, 11].includes(casaDi(c, 'giove')) || [1, 11].some((h) => guardaIlPunto(c, 'giove', cuspide(c, h), BUONI)) },
      { id: 'signori-amici', page: '199', text: "il signore dell'Ascendente e quello dell'undicesima si guardano con un sestile o un trigono", prova: (c) => { const a = signoreDi(c, 1); const b = signoreDi(c, 11); return a === b ? null : inAspetto(c, a, b, BUONI); } },
      { id: 'sole-in-decima-o-prima', page: '199', text: 'il Sole è nella decima o nella prima casa', prova: (c) => [1, 10].includes(casaDi(c, 'sole')) },
    ],
  },
  richiesta: {
    title: 'Fare una richiesta o ottenere una promessa',
    source: 'sezione XII, cap. II, p. 200',
    house: 11,
    rules: [
      { id: 'signori-amici', page: '200', text: "il signore dell'undicesima e quello dell'Ascendente sono congiunti o in sestile o trigono", prova: signoriAmici(11, 1) },
      { id: 'altro-verso-chi-chiede', page: '200', text: "il signore della settima, la persona a cui si chiede, applica a quello dell'Ascendente o ne è ricevuto", prova: signoreApplica(7, 1) },
      { id: 'luna-ricevuta', page: '200', text: "la Luna è nel domicilio o nell'esaltazione del signore dell'undicesima", prova: (c) => (signoreDi(c, 11) === 'luna' ? null : ricevutoDa(c, 'luna', signoreDi(c, 11))) },
    ],
    notComputed: ["il pianeta della persona a cui si chiede (p. 200)"],
  },
  lettera: {
    title: 'Scrivere o spedire qualcosa di importante',
    source: 'sezione VI, cap. VIII, p. 158',
    house: 5,
    planet: 'mercurio',
    rules: [
      { id: 'mercurio-guarda-ascendente', page: '158', text: "Mercurio guarda l'Ascendente o il suo signore con un sestile o un trigono", prova: (c) => guardaIlPunto(c, 'mercurio', c.ascendente, BUONI) || inAspetto(c, 'mercurio', signoreDi(c, 1), BUONI) },
      { id: 'luna-guarda-mercurio', page: '158', text: 'la Luna guarda Mercurio con un sestile o un trigono', prova: (c) => inAspetto(c, 'luna', 'mercurio', BUONI) },
    ],
  },
};

/** Le faccende, con la casa che le significa. */
export const ELECTION_MATTERS: readonly { id: ElectionMatterId; title: string; house: number; planet?: BodyId; source: string }[] = (
  Object.entries(FACCENDE) as [ElectionMatterId, Faccenda][]
).map(([id, f]) => ({ id, title: f.title, house: f.house, ...(f.planet ? { planet: f.planet } : {}), source: f.source }));

function regoleDi(f: Faccenda, pianeta: LillyPlanet | undefined): Regola[] {
  return [
    ...casaDellaFaccenda,
    ...(pianeta ? [pianetaDellaFaccenda] : []),
    ...f.rules.map((r) => ({ ...r, scope: 'faccenda' as const })),
    ...LUNA,
    ...GENERALI,
    ...NATALI,
  ];
}

/**
 * I momenti di un arco, con le regole di Ramesey che ciascuno non osserva.
 *
 * Si guarda ogni dieci minuti; i momenti vicini con lo stesso Ascendente e lo
 * stesso esito fanno un tratto solo. `fromTime` e `toTime` tengono solo una
 * parte del giorno, ora locale del luogo; `minMinutes` lascia fuori i tratti
 * più corti, ed è l'unico filtro: sul merito non ce n'è.
 *
 * La nascita vuole l'ora: Ramesey non elegge per chi non la conosce («there
 * can be no time elected … advantagious to any one whose nativity or time of
 * birth is not exactly known», p. 122), e senza non ci sono le case.
 */
export function findElectionMoments(
  birth: BirthData,
  range: PassageRange,
  place: Place,
  options: ElectionMomentsOptions,
): ElectionMoments {
  validatePlace(place);
  const faccenda = (FACCENDE as Readonly<Partial<Record<string, Faccenda>>>)[options.matter];
  if (!faccenda) {
    throw new ChartError('FACCENDA_NON_VALIDA', `Faccenda "${options.matter}" non riconosciuta. Valori ammessi: ${Object.keys(FACCENDE).join(', ')}.`);
  }
  if (options.house !== undefined && options.matter !== 'riconciliazione') {
    throw new ChartError('CASA_NON_VALIDA', 'La casa si sceglie solo per la riconciliazione: è quella dell\'altra persona.');
  }
  const casa = options.house ?? faccenda.house;
  if (!Number.isInteger(casa) || casa < 2 || casa > 12) {
    throw new ChartError('CASA_NON_VALIDA', `La casa dell'altra persona va da 2 a 12, non ${casa}.`);
  }
  if (options.planet !== undefined && options.matter !== 'mestiere') {
    throw new ChartError('CORPO_SCONOSCIUTO', 'Il pianeta si sceglie solo per il mestiere: è quello che lo significa.');
  }
  if (options.planet !== undefined && !(LILLY_PLANETS as readonly string[]).includes(options.planet)) {
    throw new ChartError('CORPO_SCONOSCIUTO', `Il pianeta del mestiere è uno dei sette: ${LILLY_PLANETS.join(', ')}.`);
  }
  const pianeta = (options.planet as LillyPlanet | undefined) ?? faccenda.planet;
  if (!birth.time) {
    throw new ChartError('ORA_NON_VALIDA', "Le elezioni di Ramesey vogliono l'ora di nascita: senza, nel tema non ci sono case.");
  }
  const [daMinuto, aMinuto] = [minuti(options.fromTime ?? '00:00'), minuti(options.toTime ?? '24:00')];
  if (daMinuto >= aMinuto) {
    throw new ChartError('INTERVALLO_NON_VALIDO', 'Le ore del giorno vanno dalla prima alla seconda, senza passare la mezzanotte.');
  }

  const durataMinima = options.minMinutes ?? 0;
  if (!Number.isFinite(durataMinima) || durataMinima < 0 || durataMinima > 1440) {
    throw new ChartError('INTERVALLO_NON_VALIDO', 'La durata minima di un tratto va da 0 a 1440 minuti.');
  }

  const { start, end } = resolveRange(range);
  // Un'ora di margine: d'autunno un giorno ne dura venticinque.
  if (end - start > MAX_ELECTION_MOMENTS_DAYS + 1.5 / 24) {
    throw new ChartError('INTERVALLO_NON_VALIDO', `Arco troppo lungo: al massimo ${MAX_ELECTION_MOMENTS_DAYS} giorni.`);
  }

  const ephe = options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {};
  const context = initEphemeris(options.ephemerisPath);
  const warnings: string[] = [...context.warnings];
  const avvisa = (voci: readonly string[]): void => {
    for (const voce of voci) if (!warnings.includes(voce)) warnings.push(voce);
  };

  const tema = computeNatalChart(birth, { houseSystem: 'regiomontano', ...ephe });
  avvisa(tema.warnings.map((w) => `Nascita: ${w}`));
  const cuspideNatale = tema.houses.find((h) => h.number === casa);
  if (!cuspideNatale) throw new ChartError('ORA_NON_VALIDA', 'Le case del tema di nascita non si calcolano.');
  const natale = { segno: signOf(cuspideNatale.longitude), signore: signore(cuspideNatale.longitude) };

  const vuoti = vuotiDiCorso(range, start, end, ephe, warnings);
  const ore = options.matter === 'viaggio-breve' ? orePlanetarie(range, place, start, end, context, warnings) : [];
  const regole = regoleDi(faccenda, pianeta);

  const moments: ElectionMoment[] = [];
  let aperto: { chiave: string; giorno: string; primo: number; ultimo: number; momento: ElectionMoment } | undefined;
  const chiudi = (): void => {
    if (!aperto) return;
    if ((aperto.ultimo - aperto.primo) * 1440 < durataMinima - 0.5) {
      aperto = undefined;
      return;
    }
    aperto.momento.end = julianDayToISO(aperto.ultimo);
    aperto.momento.local.end = julianDayToISO(aperto.ultimo, range.timezone);
    moments.push(aperto.momento);
    aperto = undefined;
  };

  const passo = ELECTION_STEP_MINUTES / 1440;
  const passi = Math.round((end - start) / passo);
  for (let i = 0; i < passi; i += 1) {
    const istante = start + i * passo;
    const locale = DateTime.fromMillis(Math.round((istante - 2440587.5) * 86_400_000), { zone: range.timezone });
    const minuto = locale.hour * 60 + locale.minute;
    if (minuto < daMinuto || minuto >= aMinuto) {
      chiudi();
      continue;
    }

    // Metà del passo: il tratto da un campione al seguente si giudica al centro.
    const quando = istante + passo / 2;
    const { bodies, warnings: suiCorpi } = computeBodies(quando, [...LILLY_PLANETS, 'nodo-nord'], context);
    const figura = computeHouses(quando, place.latitude, place.longitude, 'regiomontano', context);
    avvisa(suiCorpi);
    avvisa(figura.warnings);
    const corpi = Object.fromEntries(bodies.map((b) => [b.id, b])) as Record<LillyPlanet, CelestialBody> & { 'nodo-nord'?: CelestialBody };
    const mancante = LILLY_PLANETS.find((p) => !(p in corpi));
    if (mancante) throw new ChartError('ERRORE_EFFEMERIDI', `${mancante} non calcolabile: senza i sette pianeti le regole non si guardano.`);
    const setta = chartSect(corpi.sole.longitude, figura.angles.descendant);
    const cielo: Cielo = {
      corpi,
      nodoNord: corpi['nodo-nord']?.longitude,
      case: figura.houses,
      ascendente: figura.angles.ascendant,
      setta,
      fortuna: computePartOfFortune(figura.angles.ascendant, corpi.sole.longitude, corpi.luna.longitude, setta, 'diurna').longitude,
      vuota: vuoti.some((v) => v.startJulianDay <= quando && quando < v.endJulianDay),
      ora: ore.find((o) => o.start <= quando && quando < o.end)?.ruler,
      natale,
      casa,
      pianeta,
    };

    const unmet: string[] = [];
    const undetermined: string[] = [];
    for (const regola of regole) {
      const esito = regola.prova(cielo);
      if (esito === null) undetermined.push(regola.id);
      else if (!esito) unmet.push(regola.id);
    }

    const segno = signOf(cielo.ascendente);
    const chiave = `${segno}|${unmet.join()}|${undetermined.join()}`;
    const giorno = locale.toISODate() ?? '';
    if (aperto && (aperto.chiave !== chiave || aperto.giorno !== giorno)) chiudi();
    if (aperto) {
      aperto.ultimo = istante + passo;
      continue;
    }
    aperto = {
      chiave,
      giorno,
      primo: istante,
      ultimo: istante + passo,
      momento: {
        start: julianDayToISO(istante),
        end: '',
        local: { start: julianDayToISO(istante, range.timezone), end: '' },
        ascendant: segno,
        moon: { sign: corpi.luna.sign, house: casaDi(cielo, 'luna') },
        unmet,
        undetermined,
        significators: significatori(cielo),
      },
    };
  }
  chiudi();

  return {
    school: 'ramesey',
    source: RAMESEY_SOURCE,
    readings: [...RAMESEY_READINGS],
    matter: { id: options.matter, title: faccenda.title, source: faccenda.source, house: casa, ...(pianeta ? { planet: pianeta } : {}) },
    natal: { sign: natale.segno, lord: natale.signore },
    range,
    place,
    ...(options.fromTime !== undefined || options.toTime !== undefined
      ? { hours: { from: options.fromTime ?? '00:00', to: options.toTime ?? '24:00' } }
      : {}),
    ...(durataMinima > 0 ? { minMinutes: durataMinima } : {}),
    stepMinutes: ELECTION_STEP_MINUTES,
    rules: regole.map(({ id, scope, page, text, number }) => ({ id, scope, page, text, ...(number ? { number } : {}) })),
    notComputed: [...(faccenda.notComputed ?? [])],
    moments,
    warnings,
  };
}

/** I pianeti da cui dipende la faccenda, con gli impedimenti e gli aiuti che hanno. */
function significatori(c: Cielo): ElectionPlanetState[] {
  const ruoli: [ElectionPlanetState['role'], LillyPlanet][] = [
    ['ascendente', signoreDi(c, 1)],
    ['faccenda', signoreDi(c, c.casa)],
    ['conclusione', signoreDi(c, 4)],
    ['natale', c.natale.signore],
    ...(c.pianeta ? ([['pianeta', c.pianeta]] as [ElectionPlanetState['role'], LillyPlanet][]) : []),
  ];
  return ruoli.map(([role, id]) => ({
    role,
    id,
    sign: corpo(c, id).sign,
    house: casaDi(c, id),
    dignities: lillyDignitiesOf(id, corpo(c, id).longitude, c.setta).filter((d) => d !== 'esilio' && d !== 'caduta'),
    impediments: impedimenti(c, id),
    helps: FORTUNE.flatMap((by) => {
      const con = aspetto(c, id, by);
      return con && AMICI.includes(con) ? [{ by, aspect: con }] : [];
    }),
  }));
}

/** `HH:mm` in minuti; le 24:00 sono la fine del giorno. */
function minuti(ora: string): number {
  const trovato = /^(\d{2}):(\d{2})$/.exec(ora);
  const valore = trovato ? Number(trovato[1]) * 60 + Number(trovato[2]) : NaN;
  if (!trovato || Number(trovato[2]) > 59 || valore > 1440) {
    throw new ChartError('ORA_NON_VALIDA', `Ora "${ora}" non valida: si scrive HH:mm.`);
  }
  return valore;
}
