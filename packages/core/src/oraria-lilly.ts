/**
 * L'astrologia oraria secondo Lilly: i significatori di una domanda, i modi
 * in cui il loro incontro si compie o si impedisce, e le considerazioni prima
 * del giudizio.
 *
 * Tutto viene da *Christian Astrology* (Londra 1647), libro I per le
 * definizioni (pp. 108-113) e libro II per il loro uso (pp. 121-126), lette
 * sulla scansione in `texts/occidentale/lilly-christian-astrology-1647`, con
 * le trascrizioni in `trascrizioni.md`. È il classificatore di una scuola
 * sopra il corso dei corpi di `corso.ts`, che non ne sceglie nessuna: una
 * scuola nuova è un file nuovo accanto a questo, non una modifica.
 *
 * **Il motore non giudica.** Dice chi sono i significatori, se e come la
 * figura porta al loro incontro secondo le definizioni di Lilly, e quali
 * delle sue condizioni valgono; non dice se la cosa domandata avverrà, né
 * quando. Quel passo è di Lilly, e del lettore.
 */

import { ZODIAC_SIGNS } from './constants.js';
import { findSignCourse, peso } from './corso.js';
import { DOMICILES } from './dignita.js';
import { lillyRulersAt, lillyTriplicityRuler } from './dignita-lilly.js';
import { LILLY_HOUSE_POINTS, lillyHouse } from './condizioni-lilly.js';
import { computeBodies, initEphemeris } from './ephemeris.js';
import { ChartError } from './errors.js';
import { confrontaScarti, normalize360, signedDifference } from './math.js';
import { LILLY_MOIETIES } from './orbite.js';
import { computeSky } from './sky.js';
import type {
  AspectId,
  BodyId,
  CourseEvent,
  HoraryAscension,
  HoraryAscensionAspect,
  HoraryBeyondSign,
  HoraryConsideration,
  HoraryEvent,
  HoraryFinding,
  HoraryLilly,
  HoraryOptions,
  HoraryRay,
  House,
  HorarySignificator,
  LillyBodyConditions,
  MutualReception,
  Place,
  ReceptionDignity,
  Sect,
  SignCourse,
  SkyMoment,
  ZodiacSign,
} from './types.js';

export const HORARY_LILLY_SOURCE =
  'Lilly, Christian Astrology (1647): significatori a pp. 123-124, modi della perfezione a pp. 125-126, ' +
  'applicazione a p. 108, separazione e proibizione a pp. 110-111, refranazione e traslazione a p. 111, ' +
  'frustrazione a pp. 112-113, considerazioni prima del giudizio a pp. 121-123, ' +
  'raggi alle cuspidi a p. 208 e alla Parte di Fortuna a p. 145, segni di ascensione lunga e breve a p. 92, aspetti oltre il segno a pp. 250, 401-402 e 471, condizioni di chi raccoglie a p. 446, nature dei pianeti nel libro I.';

/** Le letture fatte dove il testo lascia una scelta. Viaggiano col risultato. */
export const HORARY_LILLY_READINGS: readonly string[] = [
  'Il più leggero è il più veloce nel moto medio, nell\'ordine caldeo: «ever the lighter to the more ponderous» (p. 108).',
  'La finestra finisce quando il più leggero dei due significatori cambia segno: oltre, perfezioni e impedimenti non si cercano. Lilly ' +
    'non ha una regola generale: chiudono al segno la vuota di corso (p. 112), la Luna e il Sole di p. 141, l\'ultima ' +
    'applicazione di p. 233 e chi raccoglie a p. 446; guardano oltre le pp. 250, 401-402 e 471, e per il tempo o ' +
    'per un\'intenzione le pp. 418 e 443.',
  'Oltre il segno: si elencano a parte gli aspetti fra significatori, la Luna compresa, che all\'istante applicano in orbita ' +
    'e si compiono mentre il più leggero attraversa il segno dopo, come la Luna di pp. 401-402 e 471, su cui Lilly decide; p. 250 ' +
    'conta l\'aspetto trovato passando da un segno all\'altro. Non si elenca se prima il più leggero si ferma. L\'estensione dalla ' +
    'Luna agli altri significatori è una lettura, e ciò che sta in mezzo prima dell\'aspetto esatto non si guarda.',
  'Proibizione: un terzo pianeta, più leggero del significatore più pesante, perfeziona con lui prima che i due si incontrino ' +
    '(pp. 110-111). La Luna no, quando è cosignificatrice di chi chiede («we doe give the ☽ as a Cosignificator with ' +
    'the querent», p. 124): il suo incontro col significatore del quesito è la parte del querente, non un terzo che si ' +
    'mette in mezzo. Proibisce, come gli altri, solo quando è lei uno dei due significatori.',
  'Frustrazione: il significatore più pesante si congiunge prima a un pianeta ancora più pesante (pp. 112-113, «is joyned to ' +
    'another»). Solo per corpo: un suo aspetto a un pianeta più pesante non frustra e non proibisce, e non si elenca. L\'incontro ' +
    'frustrato può essere una congiunzione, come a pp. 112 e 373, o un aspetto («who frustrates their aspect», p. 305).',
  'Refranazione: il più leggero applica in orbita all\'istante e si ferma retrogrado prima di perfezionare (p. 111).',
  'Traslazione: un pianeta più leggero di tutti e due, separato da uno dei due da quando è nel segno, la cui prima applicazione ' +
    'è all\'altro (pp. 111 e 126). La ricezione che p. 126 aggiunge è riportata, non pretesa. P. 126 vuole anche che i ' +
    'due significatori siano separati da una congiunzione, un sestile o un trigono fra loro, e p. 111 no: la traslazione resta, e se ' +
    'manca lo si dice. Si guarda l\'ultimo aspetto esatto fra i due da quando uno di loro è nel segno.',
  'Collezione: i due non si guardano, né in orbita né prima del cambio di segno, e perfezionano tutti e due con un pianeta più ' +
    'pesante di entrambi (p. 126). Anche qui la ricezione è riportata, e la sua mancanza detta.',
  'Qualità della collezione (p. 446): chi raccoglie non sia «Retrograde, Combust or Cadent», né esca dal segno prima che i due ' +
    'arrivino a lui, «with or with no Reception». Il luogo è dei signori della prima e della decima, e qui vale per ogni casa: è ' +
    'una lettura. Le condizioni stanno accanto alla collezione di p. 126 e non la tolgono. Retrogrado, combusto e cadente si ' +
    'guardano all\'istante della domanda; la Luna «joyned» a uno dei due, che lo stesso passo aggiunge, non si calcola.',
  'Le case dell\'Ascendente e del quesito sono rette dal signore tradizionale del segno della cuspide; la figura è eretta col ' +
    'Regiomontano, come le figure del libro II.',
  'Qualità della perfezione (p. 125): le case «good», «proper» e «friendly» sono quelle a cui la tavola delle fortezze di ' +
    'p. 115 dà punti positivi, cioè tutte tranne la 6, l\'8 e la 12; la casa conta con la regola dei cinque gradi (p. 33).',
  'Qualità della perfezione: la congiunzione si giudica nella casa del grado in cui si compie («if this ☌ … be in a ' +
    'Succedant house»), con le cuspidi della figura.',
  'Qualità della perfezione: «have dignity in the Degrees wherein they are» (quadrato) vuol dire non peregrino (p. 112); ' +
    '«essentially well dignified» e «Essentially or Accidentally strong» non hanno una soglia, e non si calcolano.',
  'Qualità della perfezione, sestile e trigono: «no malevolent Aspect to intervene» (p. 125) vuol dire che nessun altro pianeta ' +
    'perfeziona un quadrato o un\'opposizione con uno dei due significatori prima del loro aspetto. L\'aspetto malevolo è un ' +
    'tipo di aspetto e non l\'aspetto di un malefico (pp. 102, 106, 260). La Luna cosignificatrice non conta: nelle figure di ' +
    'pp. 220 e 385-387 porta quadrati e opposizioni ai significatori, e Lilly non li conta o li conta a favore. La congiunzione ' +
    'con Saturno o Marte resta fuori, perché è l\'afflizione di un pianeta e non di un aspetto (p. 102); conta l\'aspetto ' +
    'esatto, non quello solo in orbita.',
  'Raggi alle cuspidi: entro la metà dell\'orbita del pianeta («to the degree ascending, within the moyity of his owne Orbs», ' +
    'p. 208). Lì Lilly parla del signore dell\'Ascendente, di sestile e trigono e del grado che sorge; gli altri pianeti, il ' +
    'quadrato, l\'opposizione e le altre cuspidi vengono dai giudizi del libro II (pp. 155, 162, 181, 187, 436, 453, 455, 473). ' +
    'L\'aspetto al solo segno, che p. 208 mette sotto quello al grado, non si elenca: a pp. 162, 393, 400 e 436 Lilly nomina ' +
    'un raggio che è fuori dalla metà ma nel segno. Il raggio che cade nel segno accanto, entro la metà, si elenca.',
  'Raggi: «applica» guarda il moto del pianeta con la cuspide ferma, come a p. 455; la cuspide in realtà corre di un grado ' +
    'ogni quattro minuti circa.',
  'Ascensioni: lungo è il segno che sorge con più tempi dell\'equatore che nella sfera retta, breve quello che ne vuole meno ' +
    '(al-Biruni §378; Lilly p. 754, «a △ in the Æquator»). A nord è la lista di p. 92, a sud il suo rovescio, che nessun ' +
    'testo scrive; all\'equatore nessun segno ha classe, e oltre i circoli polari non ne ha quello che non sorge intero. Si ' +
    'segnala quando i due segni sono della stessa classe, per i soli casi che Lilly nomina: il quadrato nei lunghi («we usually ' +
    'repute a △», p. 181; pp. 157, 220, 754, 814), il sestile nei lunghi («equivalent to a □», p. 401; p. 290), il quadrato nei ' +
    'brevi, a favore e senza un equivalente (pp. 196, 201, 355). Del trigono nei brevi non si è trovato un luogo. L\'aspetto, la ' +
    'perfezione e gli impedimenti non cambiano: a p. 187 un quadrato fra segni lunghi affligge e a p. 390 porta difficoltà, a ' +
    'p. 402 il sestile di p. 401 torna sestile, a pp. 416 e 473 un quadrato fra segni brevi è contro. Contano i segni in cui ' +
    'i due stanno, anche se l\'aspetto in orbita è fuori segno, come a p. 401 (la Luna in Leone, Marte in Cancro); dei raggi ' +
    'fuori segno Lilly non dà un esempio. Il sestile alle cuspidi e le cuspidi diverse dalla prima e ' +
    'dalla settima sono una lettura.',
];

/**
 * Le nature dei sette, dal capitolo di ciascuno nel libro I. Mercurio «of his
 * owne nature he is cold and dry», ma prende la natura di chi gli è congiunto
 * (p. 77): qui la sua, dichiarata nella considerazione.
 */
const NATURA: Readonly<Partial<Record<BodyId, readonly [string, string]>>> = {
  saturno: ['freddo', 'secco'], // p. 58
  giove: ['caldo', 'umido'], // p. 62
  marte: ['caldo', 'secco'], // p. 66
  sole: ['caldo', 'secco'], // p. 70
  venere: ['freddo', 'umido'], // p. 73
  mercurio: ['freddo', 'secco'], // p. 77
  luna: ['freddo', 'umido'], // p. 81
};

const SETTE: readonly BodyId[] = ['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno'];

/** La classe dell'ascensione di ciascun segno: quelli che non ne hanno una mancano. */
export type ClassiDiAscensione = Partial<Record<ZodiacSign, HoraryAscension['kind']>>;

/**
 * I segni lunghi e brevi alla latitudine di chi chiede, col criterio del segno
 * contro la sfera retta: breve il segno che sorge con meno tempi dell'equatore
 * che nella sfera retta, lungo quello che ne vuole di più (al-Biruni, §378,
 * trad. Wright pp. 20-22; Lilly p. 754, «a △ in the Æquator»; la geometria è
 * di Tolomeo, *Almagesto* II.7). A nord dà la lista di p. 92, lunghi dal Cancro
 * al Sagittario; a sud la rovescia, e questo lo dà il criterio, non un testo.
 * All'equatore ogni segno sorge come nella sfera retta e nessuno ha classe;
 * oltre i circoli polari non ne ha il segno che non sorge intero.
 *
 * L'ascensione obliqua di un arco è la sua ascensione retta meno la crescita
 * della differenza ascensionale asin(tan φ tan δ). L'obliquità è la media della
 * IAU 1980, come in `stati.ts`: conta solo vicino ai circoli polari.
 */
export function classiDiAscensione(latitude: number, julianDayUT: number): ClassiDiAscensione {
  const rad = Math.PI / 180;
  const eps = (23.439291 - 0.0130042 * ((julianDayUT - 2451545) / 36525)) * rad;
  const tanPhi = Math.tan(latitude * rad);
  const classi: ClassiDiAscensione = {};
  if (latitude === 0) return classi;
  const retta = (lambda: number): number => normalize360(Math.atan2(Math.sin(lambda * rad) * Math.cos(eps), Math.cos(lambda * rad)) / rad);
  const differenza = (lambda: number): number | undefined => {
    const x = tanPhi * Math.tan(Math.asin(Math.sin(eps) * Math.sin(lambda * rad)));
    return Math.abs(x) < 1 ? Math.asin(x) / rad : undefined;
  };
  ZODIAC_SIGNS.forEach((sign, i) => {
    const [inizio, fine] = [i * 30, i * 30 + 30];
    // La declinazione è monotona dentro un segno: bastano i due capi.
    const [d0, d1] = [differenza(inizio), differenza(fine)];
    if (d0 === undefined || d1 === undefined) return;
    const arcoRetto = normalize360(retta(fine) - retta(inizio));
    const arcoObliquo = arcoRetto - (d1 - d0);
    if (arcoObliquo !== arcoRetto) classi[sign] = arcoObliquo < arcoRetto ? 'breve' : 'lunga';
  });
  return classi;
}

/**
 * L'ascensione comune di due segni, per i soli aspetti di cui Lilly la dice.
 * Non cambia l'aspetto: i luoghi e i controesempi sono in `HORARY_LILLY_READINGS`.
 */
export function ascensioneDiLilly(
  aspect: AspectId,
  one: ZodiacSign,
  other: ZodiacSign,
  classi: ClassiDiAscensione,
): HoraryAscension | undefined {
  const classe = classi[one];
  if (classe === undefined || classe !== classi[other]) return undefined;
  if (classe === 'breve') return aspect === 'quadrato' ? { kind: 'breve', pages: [196, 201, 355] } : undefined;
  if (aspect === 'quadrato') return { kind: 'lunga', equivalent: 'trigono', pages: [157, 181, 220, 754, 814] };
  if (aspect === 'sestile') return { kind: 'lunga', equivalent: 'quadrato', pages: [290, 401] };
  return undefined;
}

/**
 * L'ascensione dell'incontro diretto, coi segni dell'istante esatto: quello di
 * partenza, o l'ultimo in cui il corpo è entrato prima. Vicino a un cambio di
 * segno gli istanti sono al minuto: se i due segni non sono quelli
 * dell'aspetto, si tace.
 */
export function ascensioneDellIncontro(
  finding: HoraryFinding,
  one: SignCourse,
  other: SignCourse,
  classi: ClassiDiAscensione,
): HoraryAscension | undefined {
  const { aspect, exact } = finding;
  if (finding.mode !== 'aspetto' || aspect === undefined || exact === undefined) return undefined;
  const segno = (course: SignCourse): ZodiacSign =>
    course.events.reduce<ZodiacSign>(
      (sign, e) => (e.kind === 'ingresso' && e.exact <= exact ? e.sign : sign),
      course.sign,
    );
  const [a, b] = [segno(one), segno(other)];
  const passi = Math.abs(ZODIAC_SIGNS.indexOf(a) - ZODIAC_SIGNS.indexOf(b));
  const attesi: Partial<Record<AspectId, number>> = { sestile: 2, quadrato: 3 };
  if (Math.min(passi, 12 - passi) !== attesi[aspect]) return undefined;
  return ascensioneDiLilly(aspect, a, b, classi);
}

/** Gli avvisi sulle ascensioni: all'equatore, a sud, oltre i circoli polari. */
function avvisiDelleAscensioni(latitude: number, classi: ClassiDiAscensione): string[] {
  if (latitude === 0) {
    return [
      'Le ascensioni lunghe e brevi dei segni non sono segnalate: all\'equatore ogni segno sorge coi tempi della sfera ' +
        'retta, e per il criterio di al-Biruni (§378) e di Lilly (p. 754) nessuno è lungo o breve.',
    ];
  }
  const avvisi: string[] = [];
  const senza = ZODIAC_SIGNS.filter((sign) => classi[sign] === undefined);
  if (latitude < 0 && senza.length < ZODIAC_SIGNS.length) {
    // Oltre il circolo polare la lista intera direbbe segni che qui non hanno classe.
    const della = (kind: HoraryAscension['kind']): string =>
      ZODIAC_SIGNS.filter((sign) => classi[sign] === kind).join(', ') || 'nessuno';
    const quali =
      senza.length === 0
        ? 'lunghi dal Capricorno ai Gemelli, brevi dal Cancro al Sagittario'
        : `qui lunghi ${della('lunga')}, brevi ${della('breve')}`;
    avvisi.push(
      `A sud dell'equatore i segni lunghi e brevi sono il rovescio della lista di Lilly (p. 92): ${quali}. ` +
        'Li dà il criterio del segno contro la sfera retta (al-Biruni §378, Lilly p. 754), che si calcola a ogni ' +
        'latitudine; nessun testo trovato lo dice del sud.',
    );
  }
  if (senza.length > 0) {
    avvisi.push(
      `Oltre il circolo polare non sorgono interi, e non sono né lunghi né brevi: ${senza.join(', ')}.`,
    );
  }
  return avvisi;
}

/**
 * Il tema orario di una domanda, secondo Lilly.
 *
 * Vuole l'ora e il luogo: senza, non ci sono case, e senza case non c'è
 * nessun significatore del quesito.
 */
export function computeHoraryLilly(moment: SkyMoment, place: Place, options: HoraryOptions): HoraryLilly {
  const { question } = options;
  for (const [nome, valore] of [
    ['house', question.house],
    ['derivedFrom', question.derivedFrom],
  ] as const) {
    if (valore !== undefined && (!Number.isInteger(valore) || valore < 1 || valore > 12)) {
      throw new ChartError('CASA_NON_VALIDA', `${nome} deve essere una casa da 1 a 12, non ${valore}.`);
    }
  }
  if (!moment.time) {
    throw new ChartError(
      'ORA_NON_VALIDA',
      "Un tema orario vuole l'ora della domanda: senza, le case non ci sono, e nemmeno i significatori.",
    );
  }

  const chart = computeSky(moment, {
    place,
    houseSystem: 'regiomontano',
    dignitySchool: 'lilly',
    orbConvention: 'lilly',
    ...(options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {}),
  });
  const warnings = [...chart.warnings];
  const conditions = chart.dignities!.lilly!.conditions;
  const condizioniDi = (id: BodyId): LillyBodyConditions | undefined =>
    conditions.bodies.find((body) => body.id === id);

  const effectiveHouse = question.derivedFrom
    ? ((question.derivedFrom - 1 + question.house - 1) % 12) + 1
    : question.house;
  // Tema, cielo e transiti reggono un corpo che manca con un avviso; una
  // figura oraria no, perché senza i suoi significatori non c'è niente da
  // giudicare. Succede fuori dalla copertura delle effemeridi: la data la
  // ammette il formato, non il calcolo. È un errore di chi chiede. Le
  // avvertenze del cielo non entrano nel messaggio: riportano quello di Swiss
  // Ephemeris, che porta con sé il percorso della cartella delle effemeridi.
  const manca = (che: string): ChartError =>
    new ChartError(
      'DATA_NON_VALIDA',
      `La figura oraria non si può erigere per questo istante: ${che} non è calcolabile. ` +
        'Di solito la data è fuori dalla copertura delle effemeridi.',
    );
  const cuspide = (numero: number): ZodiacSign => {
    const casa = chart.houses.find((house) => house.number === numero);
    if (!casa) throw manca(`la cuspide della casa ${numero}`);
    return casa.sign;
  };
  const signoreAsc = DOMICILES.tradizionale[cuspide(1)];
  const signoreQuesito = DOMICILES.tradizionale[cuspide(effectiveHouse)];

  const significatore = (body: BodyId, role: HorarySignificator['role'], rules: number): HorarySignificator => {
    const corpo = chart.bodies.find((b) => b.id === body);
    if (!corpo) throw manca(`${body}, significatore del ${role}`);
    const s: HorarySignificator = { body, role, rules, longitude: corpo.longitude, sign: corpo.sign };
    const casa = condizioniDi(body)?.house;
    if (casa !== undefined) s.house = casa;
    return s;
  };
  const significators = [
    significatore(signoreAsc, 'querente', 1),
    significatore(signoreQuesito, 'quesito', effectiveHouse),
  ];
  if (signoreAsc !== 'luna' && signoreQuesito !== 'luna') significators.push(significatore('luna', 'cosignificatore', 1));

  // Il corso del più leggero dei due fissa la finestra: finisce quando lui
  // cambia segno. Gli altri si guardano fino a lì; la Luna per intero, perché
  // la sua vuota di corso è una considerazione.
  const timezone = moment.timezone;
  const corsoDi = (id: BodyId, until?: number): SignCourse =>
    findSignCourse(chart.time.julianDayUT, id, {
      timezone,
      ...(until !== undefined ? { until } : {}),
      ...(options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {}),
    });
  const leggero = peso(signoreAsc) <= peso(signoreQuesito) ? signoreAsc : signoreQuesito;
  const courses = new Map<BodyId, SignCourse>();
  courses.set(leggero, corsoDi(leggero));
  courses.set('luna', courses.get('luna') ?? corsoDi('luna'));
  const uscita = courses.get(leggero)!.events.find((e) => e.kind === 'ingresso');
  const limite = uscita ? Date.parse(uscita.exact) / 86_400_000 + 2440587.5 : undefined;
  for (const id of SETTE) if (!courses.has(id)) courses.set(id, corsoDi(id, limite));

  const sameSignificator = signoreAsc === signoreQuesito;
  const applicaAllInizio = chart.aspects.some(
    (aspect) =>
      aspect.applying &&
      ((aspect.from === signoreAsc && aspect.to === signoreQuesito) ||
        (aspect.from === signoreQuesito && aspect.to === signoreAsc)),
  );
  const inOrbita = chart.aspects.some(
    (aspect) =>
      (aspect.from === signoreAsc && aspect.to === signoreQuesito) ||
      (aspect.from === signoreQuesito && aspect.to === signoreAsc),
  );
  const { perfections, impediments } = sameSignificator
    ? { perfections: [], impediments: [] }
    : classifyLilly({
        a: signoreAsc,
        b: signoreQuesito,
        courses,
        positions: chart.bodies,
        sect: chart.sect,
        applyingAtStart: applicaAllInizio,
        inOrbAtStart: inOrbita,
        ...(signoreAsc !== 'luna' && signoreQuesito !== 'luna' ? { cosignificator: 'luna' as const } : {}),
      });
  const classi = classiDiAscensione(place.latitude, chart.time.julianDayUT);
  const conAscensioni = Object.keys(classi).length > 0;
  const condizioniPer = new Map(conditions.bodies.map((body) => [body.id, body]));
  for (const finding of perfections) {
    if (finding.mode === 'collezione') finding.quality = qualitaDellaCollezione(finding, condizioniPer, courses);
    if (finding.mode !== 'congiunzione' && finding.mode !== 'aspetto') continue;
    finding.quality = qualitaDellaPerfezione({
      finding,
      querente: signoreAsc,
      quesito: signoreQuesito,
      condizioni: condizioniPer,
      houses: chart.houses,
      mutue: chart.dignities!.receptions.mutual,
      luna: courses.get('luna')!,
      courses,
      ...(signoreAsc !== 'luna' && signoreQuesito !== 'luna' ? { cosignificator: 'luna' as const } : {}),
      ephemerisPath: options.ephemerisPath,
    });
    const ascension = ascensioneDellIncontro(finding, courses.get(signoreAsc)!, courses.get(signoreQuesito)!, classi);
    if (ascension) finding.ascension = ascension;
  }
  warnings.push(...avvisiDelleAscensioni(place.latitude, classi));

  if (sameSignificator) {
    warnings.push(
      `Lo stesso pianeta, ${chart.bodies.find((b) => b.id === signoreAsc)?.name}, regge l'Ascendente e la casa ` +
        `${effectiveHouse}: non c'è un incontro fra due significatori da cercare.`,
    );
  }

  const rays = raggiDiLilly(
    chart.bodies,
    chart.houses.map(({ number, longitude }) => ({ number, longitude })),
    conditions.partOfFortune?.longitude,
  );
  const significanti = new Set(significators.map((s) => s.body));
  const ascensions: HoraryAscensionAspect[] = [];
  const segnoDi = new Map(chart.bodies.map((body) => [body.id, body.sign]));
  for (const ray of rays) {
    if (ray.house === undefined) continue;
    const ascension = ascensioneDiLilly(ray.aspect, segnoDi.get(ray.body)!, cuspide(ray.house), classi);
    if (ascension) ray.ascension = ascension;
  }
  for (const { from, to, aspect, orb, applying } of chart.aspects) {
    if (!significanti.has(from) || !significanti.has(to)) continue;
    const ascension = ascensioneDiLilly(aspect, segnoDi.get(from)!, segnoDi.get(to)!, classi);
    if (ascension) ascensions.push({ from, to, aspect, orb, applying, ascension });
  }

  const beyondSign = chart.aspects
    .filter((aspect) => aspect.applying && significanti.has(aspect.from) && significanti.has(aspect.to))
    .flatMap((aspect) => {
      const oltre = oltreIlSegno(aspect, courses, timezone, options.ephemerisPath);
      return oltre ? [oltre] : [];
    })
    .sort((x, y) => x.exact.localeCompare(y.exact));

  const result: HoraryLilly = {
    school: 'lilly',
    source: HORARY_LILLY_SOURCE,
    readings: [...HORARY_LILLY_READINGS],
    chart,
    question: { ...question, effectiveHouse, cuspSign: cuspide(effectiveHouse) },
    significators,
    sameSignificator,
    courses: [...new Set(significators.map((s) => s.body))].map((id) => courses.get(id)!),
    perfections,
    impediments,
    beyondSign,
    rays,
    ...(conAscensioni ? { ascensions } : {}),
    considerations: considerationsOf(chart, conditions.bodies, signoreAsc, cuspide, courses.get('luna')!, classi),
    warnings,
  };
  return result;
}

/**
 * Dove si compie, se oltre il segno, un aspetto che all'istante applica. Il
 * più leggero dei due è sempre la Luna o il più leggero dei significatori, e
 * il suo corso arriva fino all'uscita. Una sua stazione prima dell'esatto
 * interrompe l'applicazione, come nella refranazione (p. 111).
 */
function oltreIlSegno(
  { from, to, aspect, orb }: { from: BodyId; to: BodyId; aspect: AspectId; orb: number },
  courses: ReadonlyMap<BodyId, SignCourse>,
  timezone: string,
  ephemerisPath: string | undefined,
): HoraryBeyondSign | undefined {
  const [body, altro] = peso(from) < peso(to) ? [from, to] : [to, from];
  const interrompe = (e: CourseEvent): boolean =>
    e.kind === 'stazione' || (e.kind === 'aspetto' && e.with === altro && e.aspect === aspect);
  const primi = courses.get(body)?.events ?? [];
  const uscita = primi.find((e) => e.kind === 'ingresso');
  if (!uscita || primi.some(interrompe)) return undefined;

  // Tre minuti dopo l'ingresso, che è noto al minuto: il corso del segno dopo
  // riporta comunque ciò che si è compiuto dall'entrata.
  const dopo = findSignCourse(Date.parse(uscita.exact) / 86_400_000 + 2440587.5 + 3 / 1440, body, {
    timezone,
    bodies: [altro],
    ...(ephemerisPath ? { ephemerisPath } : {}),
  });
  const evento = [...dopo.separations, ...dopo.events].find(interrompe);
  if (evento?.kind !== 'aspetto') return undefined;
  return {
    body,
    with: altro,
    aspect,
    orb,
    sign: dopo.sign,
    leaves: { exact: uscita.exact, local: uscita.local },
    exact: evento.exact,
    local: evento.local,
    pages: [250, 401, 471],
  };
}

/** Le condizioni che p. 446 chiede a chi raccoglie. La lettura è in `HORARY_LILLY_READINGS`. */
export function qualitaDellaCollezione(
  finding: HoraryFinding,
  condizioni: ReadonlyMap<BodyId, LillyBodyConditions>,
  courses: ReadonlyMap<BodyId, SignCourse>,
): HoraryConsideration[] {
  const chi = finding.by && condizioni.get(finding.by);
  const { exact } = finding;
  if (!chi || exact === undefined) return [];
  const uscita = courses.get(chi.id)?.events.find((e) => e.kind === 'ingresso' && e.exact <= exact);
  return [
    {
      id: 'raccoglie-diretto',
      page: 446,
      text: 'Chi raccoglie non è retrogrado («not Retrograde»).',
      holds: chi.motion.direction !== 'retrogrado',
    },
    {
      id: 'raccoglie-non-combusto',
      page: 446,
      text: 'Chi raccoglie non è combusto («Combust»).',
      holds: chi.sun?.state !== 'combusto',
    },
    {
      id: 'raccoglie-non-cadente',
      page: 446,
      text: 'Chi raccoglie non è in una casa cadente («or Cadent»).',
      ...(chi.angularity ? { holds: chi.angularity !== 'cadente' } : {}),
      ...(chi.house !== undefined ? { detail: `${chi.name} in casa ${chi.house}.` } : {}),
    },
    {
      id: 'raccoglie-nel-segno',
      page: 446,
      text: 'Chi raccoglie non esce dal segno prima che i due arrivino a lui («goe out of that Signe wherein he is before»).',
      holds: uscita === undefined,
      ...(uscita?.kind === 'ingresso' ? { detail: `${chi.name} entra in ${uscita.sign} prima.` } : {}),
    },
  ];
}

/** I raggi di un pianeta: l'angolo nell'ordine dei segni, il nome e il lato (p. 108). */
const RAGGI: readonly { angle: number; aspect: AspectId; side?: 'sinistro' | 'destro' }[] = [
  { angle: 60, aspect: 'sestile', side: 'sinistro' },
  { angle: 90, aspect: 'quadrato', side: 'sinistro' },
  { angle: 120, aspect: 'trigono', side: 'sinistro' },
  { angle: 180, aspect: 'opposizione' },
  { angle: 240, aspect: 'trigono', side: 'destro' },
  { angle: 270, aspect: 'quadrato', side: 'destro' },
  { angle: 300, aspect: 'sestile', side: 'destro' },
];

/**
 * I raggi dei sette alle cuspidi (p. 208) e alla Parte di Fortuna (p. 145),
 * entro la metà dell'orbita del pianeta: né l'una né l'altra ne hanno una
 * loro. Per ciascun bersaglio dal più stretto. La scelta, con le misure sulle
 * figure del libro II, è in `docs/decisioni.md`.
 */
export function raggiDiLilly(
  bodies: readonly { id: BodyId; longitude: number; speed: number }[],
  cusps: readonly { number: number; longitude: number }[],
  fortune: number | undefined,
): HoraryRay[] {
  const verso = (target: number, where: Pick<HoraryRay, 'to' | 'house' | 'page'>): HoraryRay[] =>
    bodies
      .flatMap((body) => {
        const moiety = LILLY_MOIETIES[body.id];
        if (moiety === undefined) return [];
        return RAGGI.flatMap(({ angle, aspect, side }): HoraryRay[] => {
          const longitude = normalize360(body.longitude + angle);
          const offset = signedDifference(longitude, target);
          if (Math.abs(offset) > moiety) return [];
          return [
            {
              body: body.id,
              aspect,
              ...(side ? { side } : {}),
              ...where,
              longitude,
              offset,
              moiety,
              applying: offset * body.speed < 0,
            },
          ];
        });
      })
      .sort((x, y) => confrontaScarti(Math.abs(x.offset), Math.abs(y.offset)));

  return [
    ...cusps.flatMap((cusp) => verso(cusp.longitude, { to: 'cuspide', house: cusp.number, page: 208 })),
    ...(fortune === undefined ? [] : verso(fortune, { to: 'parte-di-fortuna', page: 145 })),
  ];
}

export interface LillyClassifierInput {
  /** I due significatori, in qualunque ordine. */
  a: BodyId;
  b: BodyId;
  /** Il corso di ogni pianeta che può entrare nel conto: i sette. */
  courses: ReadonlyMap<BodyId, SignCourse>;
  /** Le posizioni all'istante, per le ricezioni. */
  positions: readonly { id: BodyId; longitude: number }[];
  sect: Sect | undefined;
  /** Se all'istante i due sono in un aspetto applicativo entro le orbite di Lilly. */
  applyingAtStart: boolean;
  /** Se all'istante sono in un aspetto qualunque entro le orbite. */
  inOrbAtStart: boolean;
  /**
   * La Luna quando è cosignificatrice di chi chiede (p. 124): non proibisce.
   * Assente quando è lei uno dei due significatori.
   */
  cosignificator?: BodyId;
}

/**
 * I classificatori della scuola di Lilly sopra il corso dei corpi: che cosa
 * porta i due significatori a incontrarsi, e che cosa lo impedisce.
 */
export function classifyLilly(input: LillyClassifierInput): { perfections: HoraryFinding[]; impediments: HoraryFinding[] } {
  const { a, b, courses } = input;
  const leggero = peso(a) < peso(b) ? a : b;
  const pesante = leggero === a ? b : a;
  const aspetti = (id: BodyId): HoraryEvent[] =>
    (courses.get(id)?.events ?? []).filter((e) => e.kind === 'aspetto').map((e) => ({ ...e, body: id }));
  const con = (event: HoraryEvent): BodyId | undefined => (event.kind === 'aspetto' ? event.with : undefined);

  const perfections: HoraryFinding[] = [];
  const impediments: HoraryFinding[] = [];

  // L'incontro diretto: il primo aspetto esatto fra i due, dal corso di
  // ciascuno. Lo stesso evento compare in tutti e due i corsi.
  const diretto = [...aspetti(leggero), ...aspetti(pesante)]
    .filter((event) => con(event) === (event.body === leggero ? pesante : leggero))
    .sort((x, y) => x.exact.localeCompare(y.exact))[0];

  // Il limite entro cui un impedimento conta: l'incontro, o l'uscita dal
  // segno del più leggero se l'incontro non c'è.
  const uscita = courses.get(leggero)?.events.find((e) => e.kind === 'ingresso')?.exact;
  const limite = diretto?.exact ?? uscita;

  if (diretto && diretto.kind === 'aspetto') {
    const congiunzione = diretto.aspect === 'congiunzione';
    perfections.push({
      mode: congiunzione ? 'congiunzione' : 'aspetto',
      definition: congiunzione
        ? 'Il signore dell\'Ascendente e quello del quesito si affrettano alla congiunzione e la perfezionano.'
        : 'I significatori si applicano per sestile, trigono, quadrato o opposizione e lo perfezionano.',
      page: 125,
      aspect: diretto.aspect,
      exact: diretto.exact,
      local: diretto.local,
      events: [diretto],
    });
  }

  // Proibizione e frustrazione: il più pesante perfeziona con un terzo prima
  // dell'incontro, o prima che il più leggero lasci il segno se applicavano.
  if (limite && (diretto || input.applyingAtStart)) {
    for (const event of aspetti(pesante)) {
      const terzo = con(event);
      if (!terzo || terzo === leggero || event.exact >= limite || !SETTE.includes(terzo)) continue;
      // La cosignificatrice è la parte di chi chiede, non un terzo (p. 124).
      if (terzo === input.cosignificator) continue;
      const frustra = peso(terzo) > peso(pesante);
      const corpo = event.kind === 'aspetto' && event.aspect === 'congiunzione';
      // Frustra solo il corpo («is joyned to another», p. 112).
      if (frustra && !corpo) continue;
      impediments.push({
        mode: frustra ? 'frustrazione' : 'proibizione',
        definition: frustra
          ? 'Prima che il più veloce raggiunga il più pesante, il più pesante si congiunge a un altro ancora più pesante (pp. 112-113).'
          : `Prima che i due si incontrino un altro pianeta interpone ${corpo ? 'il suo corpo' : 'il suo aspetto'} (pp. 110-111).`,
        page: frustra ? 112 : 110,
        by: terzo,
        ...(event.kind === 'aspetto' ? { aspect: event.aspect } : {}),
        exact: event.exact,
        local: event.local,
        events: [event],
      });
    }
  }

  // Refranazione: applicavano, e il più leggero si ferma prima dell'incontro.
  if (!diretto && input.applyingAtStart) {
    const stazione = (courses.get(leggero)?.events ?? []).find(
      (e) => e.kind === 'stazione' && e.direction === 'retrograda',
    );
    if (stazione) {
      impediments.push({
        mode: 'refranazione',
        definition: 'Il più leggero si affretta all\'aspetto ma diventa retrogrado prima di arrivarci (p. 111).',
        page: 111,
        by: leggero,
        exact: stazione.exact,
        local: stazione.local,
        events: [{ ...stazione, body: leggero }],
      });
    }
  }

  // L'ultimo aspetto esatto fra i due prima dell'istante: p. 126 li vuole
  // separati da congiunzione, sestile o trigono.
  const fraLoro = [
    ...(courses.get(leggero)?.separations ?? []).filter((e) => e.kind === 'aspetto' && e.with === pesante),
    ...(courses.get(pesante)?.separations ?? []).filter((e) => e.kind === 'aspetto' && e.with === leggero),
  ].sort((x, y) => y.exact.localeCompare(x.exact))[0];
  const separati =
    fraLoro?.kind === 'aspetto' && ['congiunzione', 'sestile', 'trigono'].includes(fraLoro.aspect);

  // Traslazione: un terzo più leggero dei due, separato da uno, che come
  // primo aspetto raggiunge l'altro.
  for (const terzo of SETTE) {
    if (terzo === a || terzo === b || peso(terzo) >= peso(leggero)) continue;
    const corso = courses.get(terzo);
    if (!corso) continue;
    const prima = aspetti(terzo)[0];
    const verso = prima ? con(prima) : undefined;
    if (!prima || (verso !== a && verso !== b)) continue;
    const da = verso === a ? b : a;
    const separazione = [...corso.separations].reverse().find((e) => e.kind === 'aspetto' && e.with === da);
    if (!separazione) continue;
    const dignita = ricezione(da, terzo, input, ['domicilio', 'triplicita', 'termine']);
    const finding: HoraryFinding = {
      mode: 'traslazione',
      definition:
        'Un pianeta leggero si separa da uno dei significatori e subito si applica all\'altro, trasferendone la virtù (pp. 111 e 126).',
      page: 111,
      by: terzo,
      ...(prima.kind === 'aspetto' ? { aspect: prima.aspect } : {}),
      exact: prima.exact,
      local: prima.local,
      events: [{ ...separazione, body: terzo }, prima],
      reception: [{ by: da, of: terzo, dignities: dignita }],
    };
    const mancano: string[] = [];
    if (!separati) {
      mancano.push(
        'A p. 126 i due significatori sono separati da una congiunzione, un sestile o un trigono fra loro: qui no. A p. 111 non è chiesto.',
      );
    }
    if (dignita.length === 0) {
      mancano.push('A p. 126 chi trasferisce è ricevuto da chi lascia, per domicilio, triplicità o termine: qui no.');
    }
    if (mancano.length > 0) finding.note = mancano.join(' ');
    perfections.push(finding);
  }

  // Collezione: i due non si guardano, e tutti e due raggiungono un terzo più
  // pesante di entrambi.
  if (!diretto && !input.inOrbAtStart) {
    for (const terzo of SETTE) {
      if (terzo === a || terzo === b || peso(terzo) <= peso(pesante)) continue;
      const daA = aspetti(a).find((e) => con(e) === terzo);
      const daB = aspetti(b).find((e) => con(e) === terzo);
      if (!daA || !daB) continue;
      const riceveA = ricezione(a, terzo, input, ['domicilio', 'esaltazione', 'triplicita', 'termine', 'faccia']);
      const riceveB = ricezione(b, terzo, input, ['domicilio', 'esaltazione', 'triplicita', 'termine', 'faccia']);
      const ultimo = daA.exact > daB.exact ? daA : daB;
      const finding: HoraryFinding = {
        mode: 'collezione',
        definition:
          'I due significatori non si guardano, ma si applicano tutti e due a un pianeta più pesante, che ricevono in qualche loro dignità (p. 126).',
        page: 126,
        by: terzo,
        exact: ultimo.exact,
        local: ultimo.local,
        events: [daA, daB].sort((x, y) => x.exact.localeCompare(y.exact)),
        reception: [
          { by: a, of: terzo, dignities: riceveA },
          { by: b, of: terzo, dignities: riceveB },
        ],
      };
      if (riceveA.length === 0 || riceveB.length === 0) {
        finding.note = 'A p. 126 i due ricevono chi raccoglie «in some of their essentiall dignities»: qui non tutti e due.';
      }
      perfections.push(finding);
    }
  }

  return { perfections, impediments };
}

/** Le dignità per cui `ricevente` riceve `ricevuto`: `ricevuto` sta in una dignità di `ricevente`. */
function ricezione(
  ricevente: BodyId,
  ricevuto: BodyId,
  input: LillyClassifierInput,
  voci: readonly ReceptionDignity[],
): ReceptionDignity[] {
  const posizione = input.positions.find((p) => p.id === ricevuto);
  if (!posizione) return [];
  const signori = lillyRulersAt(posizione.longitude, input.sect);
  return voci.filter((voce) => signori[voce] === ricevente);
}

/**
 * Le condizioni di qualità della perfezione, p. 125, per il modo che la
 * figura porta: congiunzione, sestile o trigono, quadrato, opposizione. Le
 * letture sono in `HORARY_LILLY_READINGS`.
 */
function qualitaDellaPerfezione(input: {
  finding: HoraryFinding;
  querente: BodyId;
  quesito: BodyId;
  condizioni: ReadonlyMap<BodyId, LillyBodyConditions>;
  houses: readonly House[];
  mutue: readonly MutualReception[];
  luna: SignCourse;
  /** Il corso dei sette, per ciò che arriva ai significatori prima della perfezione. */
  courses: ReadonlyMap<BodyId, SignCourse>;
  /** La Luna quando è cosignificatrice (p. 124): i suoi aspetti non intervengono. */
  cosignificator?: BodyId;
  ephemerisPath: string | undefined;
}): HoraryConsideration[] {
  const { finding, querente, quesito, condizioni } = input;
  const due = [querente, quesito];
  const nome = (id: BodyId): string => condizioni.get(id)?.name ?? id;
  const casaBuona = (casa: number | undefined): boolean | undefined =>
    casa === undefined ? undefined : (LILLY_HOUSE_POINTS[casa] ?? 0) > 0;
  const caseBuone = (testo: string): HoraryConsideration => {
    const case_ = due.map((id) => condizioni.get(id)?.house);
    const esiti = case_.map(casaBuona);
    const consideration: HoraryConsideration = {
      id: 'case-buone',
      page: 125,
      text: testo,
      detail: due.map((id, k) => `${nome(id)} in casa ${case_[k] ?? '?'}`).join(', ') + '.',
    };
    if (esiti.every((esito) => esito !== undefined)) consideration.holds = esiti.every(Boolean);
    return consideration;
  };
  const dignita = (): HoraryConsideration => ({
    id: 'dignita',
    page: 125,
    text: 'Ciascun pianeta ha dignità nel grado in cui sta («have dignity in the Degrees wherein they are»).',
    holds: due.every((id) => condizioni.get(id)?.peregrine === false),
    detail:
      due.map((id) => `${nome(id)} ${condizioni.get(id)?.peregrine ? 'peregrino' : 'con dignità'}`).join(', ') +
      ' (p. 112).',
  });
  const forti = (testo: string): HoraryConsideration => ({
    id: 'forti',
    page: 125,
    text: testo,
    detail:
      'Senza soglia nel testo: non calcolata. Le differenze della tavola di p. 115: ' +
      due.map((id) => `${nome(id)} ${condizioni.get(id)?.score.totals.net ?? '?'}`).join(', ') +
      '.',
  });

  // La terza condizione di sestile e trigono: i quadrati e le opposizioni che
  // un terzo perfeziona con uno dei due prima del loro aspetto. La lettura,
  // con le pagine, è in `HORARY_LILLY_READINGS`.
  const nessunAspettoMalevolo = (): HoraryConsideration => {
    const consideration: HoraryConsideration = {
      id: 'nessun-aspetto-malevolo',
      page: 125,
      text:
        'Nessun aspetto malevolo, quadrato o opposizione di un altro pianeta, raggiunge i significatori prima ' +
        'che il loro aspetto sia esatto («meet with no malevolent Aspect to intervene»).',
    };
    const limite = finding.exact;
    if (limite === undefined || due.some((id) => !input.courses.has(id))) return consideration;
    const intervenuti = due.flatMap((id) =>
      (input.courses.get(id)?.events ?? []).flatMap((e) =>
        e.kind === 'aspetto' &&
        (e.aspect === 'quadrato' || e.aspect === 'opposizione') &&
        e.exact < limite &&
        SETTE.includes(e.with) &&
        !due.includes(e.with) &&
        e.with !== input.cosignificator
          ? [{ id, with: e.with, aspect: e.aspect, exact: e.exact }]
          : [],
      ),
    );
    intervenuti.sort((x, y) => x.exact.localeCompare(y.exact));
    consideration.holds = intervenuti.length === 0;
    if (intervenuti.length > 0) {
      consideration.detail =
        'Prima: ' + intervenuti.map((e) => `${e.aspect} di ${nome(e.with)} a ${nome(e.id)}`).join(', ') + '.';
    }
    return consideration;
  };

  if (finding.mode === 'congiunzione') {
    const risultato: HoraryConsideration[] = [];
    const esatto = finding.exact ? Date.parse(finding.exact) / 86_400_000 + 2440587.5 : undefined;
    if (esatto !== undefined) {
      const context = initEphemeris(input.ephemerisPath);
      // Il grado della congiunzione: quello del più pesante, che nell'istante
      // esatto è lo stesso dell'altro.
      const pesante = peso(querente) >= peso(quesito) ? querente : quesito;
      const longitudine = computeBodies(esatto, [pesante], context).bodies[0]?.longitude;
      const casa = longitudine === undefined ? undefined : lillyHouse(longitudine, input.houses);
      if (casa !== undefined) {
        const angolare = casa % 3 === 1;
        const succedente = casa % 3 === 2;
        risultato.push({
          id: 'casa-della-congiunzione',
          page: 125,
          text: 'La congiunzione si compie nella prima casa o in un angolo («in the first house, or in any Angle»).',
          holds: angolare,
          detail: `In casa ${casa}, ${
            angolare
              ? 'angolare'
              : succedente
                ? 'succedente: «it will be perfected, but not so soon»'
                : 'cadente: «with infinite losse of time, some difficulty, and much strugling»'
          }.`,
        });
      }
    }
    risultato.push({
      id: 'veloci',
      page: 125,
      text: 'Più presto se i significatori sono veloci nel moto («swift in motion»).',
      holds: due.every((id) => condizioni.get(id)?.motion.pace === 'veloce'),
      detail:
        due.map((id) => `${nome(id)} ${condizioni.get(id)?.motion.pace ?? '?'}`).join(', ') +
        ', rispetto al moto medio del libro I.',
    });
    risultato.push(forti('Più presto se sono forti, per dignità essenziale o accidentale («Essentially or Accidentally strong»).'));
    return risultato;
  }

  const aspetto = finding.aspect;
  if (aspetto === 'sestile' || aspetto === 'trigono') {
    return [
      caseBuone('Applicano da case buone («out of good Houses»).'),
      forti('Applicano da luoghi in cui sono ben dignificati («essentially well dignified»).'),
      nessunAspettoMalevolo(),
    ];
  }
  if (aspetto === 'quadrato') {
    return [dignita(), caseBuone('Applicano da case proprie e buone («out of proper and good Houses»), «otherwise not».')];
  }
  if (aspetto === 'opposizione') {
    const mutua = input.mutue.find(
      (m) =>
        due.includes(m.bodies[0]) &&
        due.includes(m.bodies[1]) &&
        m.firstReceives.includes('domicilio') &&
        m.secondReceives.includes('domicilio'),
    );
    const risultato: HoraryConsideration[] = [
      {
        id: 'mutua-per-domicilio',
        page: 125,
        text: 'C\'è mutua ricezione per domicilio («mutuall reception by House»).',
        holds: mutua !== undefined,
      },
      caseBuone('Applicano da case amiche («out of friendly Houses»).'),
    ];
    if (querente !== 'luna' && quesito !== 'luna') {
      const separazione = input.luna.lastPerfected;
      const prossimo = input.luna.events.find((e) => e.kind === 'aspetto');
      const daQuesito = separazione?.kind === 'aspetto' && separazione.with === quesito;
      const aQuerente = prossimo?.kind === 'aspetto' && prossimo.with === querente;
      risultato.push({
        id: 'luna',
        page: 125,
        text:
          'La Luna si separa dal significatore della cosa chiesta e applica subito al signore dell\'Ascendente ' +
          '(«the ☽ seperating from the Significator of the thing demanded, and applying presently to the Lord of the Ascendant»).',
        holds: daQuesito && aQuerente,
        detail:
          `Si separa da ${separazione?.kind === 'aspetto' ? nome(separazione.with) : 'nessuno nel segno'}, ` +
          `applica per prima a ${prossimo?.kind === 'aspetto' ? nome(prossimo.with) : 'nessuno prima del cambio di segno'}.`,
      });
    }
    return risultato;
  }
  return [];
}

/** Le considerazioni prima del giudizio, pp. 121-123, una per una. */
function considerationsOf(
  chart: HoraryLilly['chart'],
  bodies: readonly LillyBodyConditions[],
  signoreAsc: BodyId,
  cuspide: (numero: number) => ZodiacSign,
  luna: SignCourse,
  classi: ClassiDiAscensione,
): HoraryConsideration[] {
  const conditions = chart.dignities!.lilly!.conditions;
  const di = (id: BodyId): LillyBodyConditions | undefined => bodies.find((body) => body.id === id);
  const nome = (id: BodyId): string => chart.bodies.find((body) => body.id === id)?.name ?? id;
  const out: HoraryConsideration[] = [];

  const ora = conditions.hour?.ruler;
  const segnoAsc = cuspide(1);
  if (ora) {
    const stesso = ora === signoreAsc;
    const reggenti = [lillyTriplicityRuler(segnoAsc, 'diurna'), lillyTriplicityRuler(segnoAsc, 'notturna')];
    const triplicita = reggenti.includes(ora as never);
    const naturaOra = NATURA[ora];
    const naturaAsc = NATURA[signoreAsc];
    const natura = !!naturaOra && !!naturaAsc && naturaOra.join() === naturaAsc.join();
    const parti = [
      stesso ? 'è lo stesso pianeta' : '',
      triplicita ? `${nome(ora)} regge la triplicità di ${segnoAsc}` : '',
      natura ? `tutti e due ${naturaOra.join(' e ')}` : '',
    ].filter(Boolean);
    out.push({
      id: 'radicale',
      page: 121,
      text:
        "La figura è radicale quando il signore dell'ora e quello dell'Ascendente sono della stessa triplicità, " +
        'lo stesso pianeta, o della stessa natura.',
      holds: parti.length > 0,
      detail:
        `Ora di ${nome(ora)}, Ascendente ${segnoAsc} di ${nome(signoreAsc)}` +
        (parti.length > 0 ? `: ${parti.join('; ')}.` : ': nessuna delle tre.') +
        (ora === 'mercurio' || signoreAsc === 'mercurio'
          ? ' Mercurio con la sua natura, fredda e secca; congiunto prende quella di chi gli sta accanto (p. 77).'
          : ''),
    });
  } else {
    out.push({
      id: 'radicale',
      page: 121,
      text: "La figura è radicale se il signore dell'ora e quello dell'Ascendente si accordano.",
      detail: "L'ora planetaria non c'è: qui il Sole non sorge o non tramonta.",
    });
  }

  if (conditions.ascendant) {
    const grado = conditions.ascendant.signDegree;
    out.push({
      id: 'ascendente-presto',
      page: 122,
      text:
        'Ascendono 0, 1 o 2 gradi di un segno, soprattutto nei segni di ascensione breve; salvo che chi chiede sia ' +
        'molto giovane, e il suo corpo e i suoi nei si accordino col segno.',
      holds: conditions.ascendant.early,
      detail: `${segnoAsc} a ${grado.toFixed(2)}°${classi[segnoAsc] === 'breve' ? ', segno di ascensione breve' : ''}.`,
    });
    out.push({
      id: 'ascendente-tardi',
      page: 122,
      text:
        'Ascendono 27, 28 o 29 gradi di un segno; salvo che chi chiede abbia tanti anni quanti sono i gradi, o che la ' +
        'figura sia di un fatto accaduto a un\'ora certa e non di una domanda.',
      holds: conditions.ascendant.late,
    });
  }

  out.push({
    id: 'luna-gradi-tardi',
    page: 122,
    text: 'La Luna negli ultimi gradi di un segno, soprattutto in Gemelli, Scorpione o Capricorno.',
    detail: 'Lilly non dice da che grado: non si calcola.',
  });
  if (conditions.moonInViaCombusta !== undefined) {
    out.push({
      id: 'luna-via-combusta',
      page: 122,
      text: 'La Luna in Via Combusta, gli ultimi 15° della Bilancia e i primi 15° dello Scorpione («as some say»).',
      holds: conditions.moonInViaCombusta,
    });
  }
  const vuota = luna.voids.find((v) => v.school === 'lilly');
  out.push({
    id: 'luna-vuota',
    page: 122,
    text:
      'La Luna vuota di corso, secondo la definizione di p. 112; salvo che i significatori siano molto forti, e meno ' +
      'grave se è in Toro, Cancro, Sagittario o Pesci.',
    ...(vuota ? { holds: vuota.void } : {}),
    ...(vuota?.applyingNow
      ? { detail: `Applica a ${nome(vuota.applyingNow.with)} per ${vuota.applyingNow.aspect}.` }
      : vuota
        ? {}
        : { detail: 'Il segno della Luna non finisce entro la finestra.' }),
  });

  const settimo = DOMICILES.tradizionale[cuspide(7)];
  const condSettimo = di(settimo);
  out.push({
    id: 'settima',
    page: 122,
    text: 'La cuspide della settima afflitta, o il suo signore retrogrado o impedito, quando la domanda non è della settima.',
    ...(condSettimo ? { holds: condSettimo.motion.direction === 'retrogrado' } : {}),
    detail:
      `Signore della settima: ${nome(settimo)}${condSettimo?.motion.direction === 'retrogrado' ? ', retrogrado' : ', diretto'}. ` +
      'Si calcola solo il retrogrado: «afflitta» e «impedito» Lilly non li misura.',
  });

  const saturno = di('saturno');
  out.push({
    id: 'saturno-ascendente',
    page: 122,
    text: "Saturno nell'Ascendente, soprattutto retrogrado.",
    ...(saturno?.house !== undefined ? { holds: saturno.house === 1 } : {}),
    ...(saturno?.house === 1 && saturno.motion.direction === 'retrogrado' ? { detail: 'Ed è retrogrado.' } : {}),
  });
  out.push({
    id: 'saturno-settima',
    page: 123,
    text: 'Saturno nella settima.',
    ...(saturno?.house !== undefined ? { holds: saturno.house === 7 } : {}),
  });

  const asc = di(signoreAsc);
  out.push({
    id: 'signore-ascendente-combusto',
    page: 123,
    text: "Il signore dell'Ascendente combusto.",
    ...(asc?.sun ? { holds: asc.sun.state === 'combusto' } : signoreAsc === 'sole' ? { holds: false } : {}),
    ...(signoreAsc === 'sole' ? { detail: "Il signore dell'Ascendente è il Sole." } : {}),
  });

  const posSettimo = chart.bodies.find((body) => body.id === settimo);
  if (posSettimo && condSettimo) {
    const signori = lillyRulersAt(posSettimo.longitude, chart.sect);
    const caduto = chart.dignities!.lilly!.bodies.find((b) => b.id === settimo)?.dignities.includes('caduta') ?? false;
    const termineMalefico = signori.termine === 'saturno' || signori.termine === 'marte';
    const parti = [caduto ? 'in caduta' : '', termineMalefico ? `nel termine di ${nome(signori.termine)}` : ''].filter(Boolean);
    out.push({
      id: 'signore-settima',
      page: 123,
      text: 'Il signore della settima sfortunato, in caduta, o nei termini dei malefici.',
      holds: caduto || termineMalefico,
      detail:
        `${nome(settimo)}${parti.length > 0 ? `: ${parti.join(', ')}` : ': né in caduta né nei termini dei malefici'}. ` +
        '«Sfortunato» non si misura.',
    });
  }

  return out;
}

