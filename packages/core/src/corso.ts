/**
 * Il corso di un corpo fino all'uscita dal segno: che cosa succede, in ordine.
 *
 * È il substrato dell'astrologia oraria (voce 17 del `TODO.md`), e non
 * appartiene a nessuna scuola. Le scuole divergono su come **chiamare** quello
 * che succede, traslazione di luce, proibizione, refranazione; su **che cosa**
 * succede no, perché è moto: gli aspetti che il corpo perfeziona e con chi, le
 * sue stazioni, il cambio di segno, ciascuno col suo istante. Il calcolo si
 * compone di tre ricerche che il motore già fa, gli incontri in cielo, le
 * stazioni e gli ingressi, ristrette all'arco che finisce col segno.
 *
 * Sopra la sequenza stanno i classificatori, ciascuno con un nome e una
 * fonte. I primi due sono le due Lune vuote, che non coincidono: quella
 * moderna guarda solo gli aspetti esatti prima del cambio di segno, quella di
 * Lilly anche quelli che il corpo sta ancora formando quando esce, dentro le
 * orbite dei due pianeti. Una scuola nuova è un classificatore nuovo, non un
 * calcolo nuovo.
 *
 * Gli aspetti cercati sono i cinque tolemaici, fra i corpi nominati. Le
 * orbite servono solo al classificatore di Lilly: l'istante esatto di un
 * aspetto non ne ha bisogno.
 */

import { computeAspects } from './aspects.js';
import { CHALDEAN_ORDER } from './constants.js';
import { computeBodies, initEphemeris } from './ephemeris.js';
import { ChartError } from './errors.js';
import { degreeInSign, signedDifference } from './math.js';
import { natalOrbConvention } from './orbite.js';
import { julianDayToISO, meanDailyMotion } from './roots.js';
import { findSignIngresses, findStations } from './sky-events.js';
import { findSkyPassages } from './sky-passages.js';
import type {
  AspectPoint,
  BodyId,
  CourseEvent,
  PassageRange,
  SignCourse,
  SignCourseOptions,
  VoidVerdict,
} from './types.js';

/**
 * Oltre questo arco il segno non si guarda più: tre anni bastano a Saturno,
 * che con le retrogradazioni resta in un segno fino a due anni e mezzo. Urano,
 * Nettuno e Plutone ne impiegano di più, e la sequenza resta aperta: lo dice
 * un'avvertenza.
 */
export const MAX_COURSE_DAYS = 1100;

/** I corpi con cui gli aspetti si cercano se chi chiama non li nomina: i sette. */
const SETTE: readonly BodyId[] = ['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno'];

/**
 * Quanto un istante calcolato può scostarsi dal vero, in giorni. Le ricerche
 * danno gli istanti al minuto, con la metà di un minuto del dimezzamento e
 * l'altra metà dell'arrotondamento: un istante chiesto a meno di così da un
 * ingresso può stare dall'altra parte di dove l'ISO lo mette.
 */
const INCERTEZZA = 2 / 1440;

/** Mezzo secondo: due istanti più vicini di così sono lo stesso minuto, scritto in virgola mobile. */
const STESSO_ISTANTE = 0.5 / 86_400;

/**
 * Il peso di un pianeta: più alto per i più lenti, nell'ordine caldeo. I corpi
 * fuori dai sette non ne hanno uno.
 */
export function peso(body: BodyId): number {
  const indice = CHALDEAN_ORDER.indexOf(body);
  return indice < 0 ? -1 : CHALDEAN_ORDER.length - indice;
}

/** Le due Lune vuote, con la fonte e la regola. */
const VUOTI = {
  moderno: {
    name: 'moderna',
    source:
      'Il criterio del calendario elettivo (election.ts): vuota dall\'ultimo aspetto esatto al cambio di segno.',
    rule: 'Vuota se fino al cambio di segno non perfeziona più nessun aspetto tolemaico con i corpi nominati.',
  },
  lilly: {
    name: 'Lilly',
    source:
      'Lilly, Christian Astrology (1647), p. 112: «when he is seperated from a Planet, nor doth forthwith, ' +
      'during his being in that Signe, apply to any other»; chi applica a chi, p. 108; orbite di p. 107 (moieties).',
    rule:
      'Vuota se fino al cambio di segno non perfeziona nessun aspetto, e se quando esce non sta formando ' +
      'nessun aspetto entro la metà delle orbite dei due pianeti: un aspetto che si perfeziona nel segno ' +
      'dopo, ma che è già in orbita, è un\'applicazione. Applica il più leggero al più pesante; il più pesante ' +
      'al più leggero solo se è retrogrado e gli va incontro (p. 108). Solo fra i sette, tutti.',
  },
} as const;

/**
 * La sequenza degli eventi di un corpo dall'istante dato fino al cambio di
 * segno.
 *
 * @example
 * ```ts
 * const { time } = resolveTime({ date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' });
 * const corso = findSignCourse(time.julianDayUT, 'luna');
 * corso.events;   // aspetti, stazioni e, in fondo, l'ingresso
 * corso.voids;    // la Luna vuota moderna e quella di Lilly
 * ```
 */
export function findSignCourse(
  julianDay: number,
  body: BodyId,
  options: SignCourseOptions = {},
): SignCourse {
  if (!Number.isFinite(julianDay)) {
    throw new ChartError('DATA_NON_VALIDA', 'Istante non valido: il giorno giuliano non è un numero finito.');
  }
  const context = initEphemeris(options.ephemerisPath);
  const warnings: string[] = [...context.warnings];
  const timezone = options.timezone ?? 'UTC';
  const others = (options.bodies ?? SETTE).filter((id) => id !== body);
  meanDailyMotion(body); // un corpo sconosciuto si rifiuta qui, col codice del motore

  const { bodies, warnings: bodyWarnings } = computeBodies(julianDay, [body], context);
  warnings.push(...bodyWarnings);
  const now = bodies[0];
  if (!now) {
    throw new ChartError('CORPO_SCONOSCIUTO', `${body}: posizione non calcolabile all'istante richiesto.`);
  }

  const exit = findIngress(body, julianDay, now.sign, 'dopo', warnings, options.ephemerisPath);
  const entry = findIngress(body, julianDay, now.sign, 'prima', warnings, options.ephemerisPath);
  const segnoFinisce = exit?.julianDay ?? julianDay + MAX_COURSE_DAYS;
  const end = options.until !== undefined ? Math.min(segnoFinisce, Math.max(options.until, julianDay)) : segnoFinisce;
  const conUscita = exit !== undefined && exit.julianDay <= end;
  const from = entry?.julianDay ?? julianDay;

  // La vuota di Lilly guarda i sette anche quando chi chiama ne ha nominati
  // altri: si cercano tutti, e nella sequenza vanno solo i nominati.
  const cercati = SETTE.includes(body) ? [...new Set([...others, ...SETTE.filter((id) => id !== body)])] : others;
  const tutte: Perfezione[] = [];
  for (const other of cercati) {
    const { passages, warnings: passageWarnings } = findSkyPassages(dayRange(from, end), {
      bodies: [body, other],
      ...(options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {}),
    });
    for (const warning of passageWarnings) if (!warnings.includes(warning)) warnings.push(warning);
    for (const passage of passages) {
      const exact = isoToJulianDay(passage.exact);
      if (exact <= from || exact >= end) continue;
      const lui = passage.faster === body ? 'faster' : 'slower';
      const altro = lui === 'faster' ? 'slower' : 'faster';
      tutte.push({
        kind: 'aspetto',
        with: other,
        aspect: passage.aspect,
        retrograde: { body: passage.retrograde[lui], other: passage.retrograde[altro] },
        approaching: chiSiAvvicina(body, other, passage.angle, exact, context),
        exact: julianDayToISO(exact),
        local: julianDayToISO(exact, timezone),
        julianDay: exact,
      });
    }
  }

  const perfezioni = tutte.filter((event) => others.includes(event.with));

  const stazioni = findStations(dayRange(julianDay, end), {
    bodies: [body],
    ...(options.ephemerisPath ? { ephemerisPath: options.ephemerisPath } : {}),
  }).stations.flatMap((station) => {
    const exact = isoToJulianDay(station.exact);
    if (exact < julianDay - STESSO_ISTANTE || exact >= end) return [];
    return [
      {
        kind: 'stazione' as const,
        direction: station.direction,
        longitude: station.longitude,
        exact: julianDayToISO(exact),
        local: julianDayToISO(exact, timezone),
        julianDay: exact,
      },
    ];
  });

  // Ciò che cade nel minuto dell'istante si sta perfezionando, non è passato.
  const deveVenire = (event: Perfezione): boolean => event.julianDay >= julianDay - STESSO_ISTANTE;
  const prima = perfezioni.filter((event) => !deveVenire(event));
  const dopo: (CourseEvent & { julianDay: number })[] = [...perfezioni.filter(deveVenire), ...stazioni];
  if (exit && conUscita) {
    dopo.push({
      kind: 'ingresso',
      sign: exit.sign,
      from: exit.from,
      retrograde: exit.retrograde,
      exact: julianDayToISO(exit.julianDay),
      local: julianDayToISO(exit.julianDay, timezone),
      julianDay: exit.julianDay,
    });
  } else if (!exit) {
    warnings.push(
      `${now.name} non cambia segno entro ${MAX_COURSE_DAYS} giorni: la sequenza resta aperta, ` +
        'e le Lune vuote non si classificano.',
    );
  }
  dopo.sort((a, b) => a.julianDay - b.julianDay);
  const pubblico = ({ julianDay: _, ...event }: CourseEvent & { julianDay: number }): CourseEvent => event;

  const course: SignCourse = {
    body,
    name: now.name,
    at: julianDayToISO(julianDay),
    local: julianDayToISO(julianDay, timezone),
    longitude: now.longitude,
    sign: now.sign,
    signDegree: degreeInSign(now.longitude),
    with: others,
    separations: [],
    events: dopo.map(pubblico),
    voids: [],
    warnings,
  };
  prima.sort((a, b) => a.julianDay - b.julianDay);
  course.separations = prima.map(pubblico);
  const ultima = prima.at(-1);
  if (ultima) course.lastPerfected = pubblico(ultima);
  if (entry) course.entered = julianDayToISO(entry.julianDay);

  if (exit && conUscita) {
    course.voids = classifyVoids(body, others, tutte.filter(deveVenire), exit.julianDay, options);
  }
  return course;
}

/**
 * Chi dei due si avvicina all'aspetto col proprio moto, un quarto d'ora prima
 * dell'istante esatto: tenendo fermo l'altro, il suo passo riduce lo scarto?
 * Un quarto d'ora e non un minuto perché l'istante esatto ha la precisione
 * della ricerca, e a un minuto lo scarto può già essere dall'altra parte.
 * Sono tutti e due quando si vengono incontro, uno solo quando l'altro sta
 * fermo o si allontana più piano.
 */
function chiSiAvvicina(
  body: BodyId,
  other: BodyId,
  angle: number,
  julianDay: number,
  context: ReturnType<typeof initEphemeris>,
): ('body' | 'other')[] {
  const prima = julianDay - 1 / 96;
  const { bodies } = computeBodies(prima, [body, other], context);
  const lui = bodies.find((b) => b.id === body);
  const altro = bodies.find((b) => b.id === other);
  if (!lui || !altro) return [];
  return versoLEsatto(lui, altro, angle);
}

/** Chi dei due, col proprio moto e tenendo fermo l'altro, riduce lo scarto dall'aspetto. */
function versoLEsatto(lui: AspectPoint, altro: AspectPoint, angle: number): ('body' | 'other')[] {
  const differenza = signedDifference(lui.longitude, altro.longitude);
  // Lo scarto dal punto esatto più vicino, fra i due lati dell'aspetto.
  const scarto = [angle, -angle]
    .map((a) => signedDifference(differenza, a))
    .reduce((x, y) => (Math.abs(y) < Math.abs(x) ? y : x));
  const risultato: ('body' | 'other')[] = [];
  if (scarto * lui.speed < 0) risultato.push('body');
  if (scarto * altro.speed > 0) risultato.push('other');
  return risultato;
}

/**
 * Se il corpo applica all'altro, secondo p. 108: «the superiour Planets doe not
 * apply to the inferiour (unlesse they be Retrograde), but ever the lighter to
 * the more ponderous». Il verso lo dice il peso, come nel resto della scuola;
 * il retrogrado deve anche andargli incontro, perché con un aspetto dall'altro
 * lato se ne allontana.
 */
function applicaPerLilly(
  body: BodyId,
  other: BodyId,
  retrogrado: boolean,
  approaching: readonly ('body' | 'other')[],
): boolean {
  return peso(body) < peso(other) || (retrogrado && approaching.includes('body'));
}

/**
 * Le due Lune vuote sulla stessa sequenza. Si chiamano così per la Luna, che
 * è il caso di cui parlano tutti; la definizione di Lilly dice «a Planet», e
 * il calcolo vale per qualunque corpo.
 */
function classifyVoids(
  body: BodyId,
  others: readonly BodyId[],
  perfezioni: readonly Perfezione[],
  exit: number,
  options: SignCourseOptions,
): VoidVerdict[] {
  const perfeziona = perfezioni.some((event) => others.includes(event.with));
  const moderno: VoidVerdict = { school: 'moderno', ...VUOTI.moderno, void: !perfeziona };
  if (!SETTE.includes(body)) {
    const note = 'Il corpo non è fra i sette: le moieties non gli danno orbita, e resta solo la perfezione.';
    const coiSette = perfezioni.some((event) => SETTE.includes(event.with));
    return [moderno, { school: 'lilly', ...VUOTI.lilly, void: !coiSette, note }];
  }

  // Un minuto prima dell'uscita: l'ultimo istante in cui il corpo sta ancora
  // nel segno. Chi applica lì dentro le orbite applicava già.
  const prima = exit - 1 / 1440;
  const context = initEphemeris(options.ephemerisPath);
  const { bodies } = computeBodies(prima, SETTE, context);
  const lui = bodies.find((b) => b.id === body);
  const inOrbita = computeAspects(bodies, { convention: natalOrbConvention('lilly') }).filter((aspect) => {
    if (!aspect.applying || (aspect.from !== body && aspect.to !== body)) return false;
    const altro = bodies.find((b) => b.id === (aspect.from === body ? aspect.to : aspect.from));
    if (!lui || !altro) return false;
    return applicaPerLilly(body, altro.id, lui.speed < 0, versoLEsatto(lui, altro, aspect.angle));
  });
  const applica = perfezioni.some(
    (event) =>
      SETTE.includes(event.with) &&
      applicaPerLilly(body, event.with, event.retrograde.body, event.approaching),
  );
  const lilly: VoidVerdict = { school: 'lilly', ...VUOTI.lilly, void: !applica && inOrbita.length === 0 };
  const applicazione = inOrbita[0];
  if (applicazione) {
    lilly.applyingAtExit = {
      with: applicazione.from === body ? applicazione.to : applicazione.from,
      aspect: applicazione.aspect,
      orb: applicazione.orb,
    };
  }
  return [moderno, lilly];
}

/** Un aspetto esatto del corso, col giorno giuliano che serve a ordinarlo. */
type Perfezione = Extract<CourseEvent, { kind: 'aspetto' }> & { julianDay: number };

interface Ingresso {
  julianDay: number;
  sign: SignCourse['sign'];
  from: SignCourse['sign'];
  retrograde: boolean;
}

/**
 * L'uscita dal segno in cui il corpo è, o l'ingresso che ce l'ha portato. A
 * dire da che parte stia un cambio di segno che cade nel minuto dell'istante è
 * il segno del corpo e non il confronto fra i due istanti, che lì non sa
 * rispondere (`INCERTEZZA`). La finestra parte
 * dal tempo che il corpo impiega di solito a fare un segno e si raddoppia fino
 * al tetto: per la Luna bastano tre giorni, per Saturno ne servono mesi.
 */
function findIngress(
  body: BodyId,
  julianDay: number,
  segno: SignCourse['sign'],
  verso: 'prima' | 'dopo',
  warnings: string[],
  ephemerisPath?: string,
): Ingresso | undefined {
  let giorni = Math.min(MAX_COURSE_DAYS, Math.ceil((30 / meanDailyMotion(body)) * 1.2) + 2);
  for (;;) {
    const range =
      verso === 'dopo'
        ? dayRange(julianDay - INCERTEZZA, julianDay + giorni)
        : dayRange(julianDay - giorni, julianDay + INCERTEZZA);
    const { ingresses, warnings: ingressWarnings } = findSignIngresses(range, {
      bodies: [body],
      ...(ephemerisPath ? { ephemerisPath } : {}),
    });
    for (const warning of ingressWarnings) if (!warnings.includes(warning)) warnings.push(warning);
    const candidati = ingresses
      .map((ingress) => ({ ...ingress, julianDay: isoToJulianDay(ingress.exact) }))
      .filter((ingress) =>
        verso === 'dopo'
          ? ingress.from === segno && ingress.julianDay > julianDay - INCERTEZZA
          : ingress.sign === segno && ingress.julianDay < julianDay + INCERTEZZA,
      );
    const scelto = verso === 'dopo' ? candidati[0] : candidati.at(-1);
    if (scelto) return { julianDay: scelto.julianDay, sign: scelto.sign, from: scelto.from, retrograde: scelto.retrograde };
    if (giorni >= MAX_COURSE_DAYS) return undefined;
    giorni = Math.min(MAX_COURSE_DAYS, giorni * 2);
  }
}

/** Un arco di giorni interi in UTC che contiene i due istanti. */
function dayRange(from: number, to: number): PassageRange {
  const giorno = (julianDay: number): string => julianDayToISO(julianDay).slice(0, 10);
  const fine = giorno(to) === giorno(from) ? giorno(to + 1) : giorno(to);
  return { from: giorno(from), to: fine, timezone: 'UTC' };
}

function isoToJulianDay(iso: string): number {
  return Date.parse(iso) / 86_400_000 + 2440587.5;
}

