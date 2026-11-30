/**
 * La linea del corso di una domanda oraria: il contenuto, senza la resa.
 *
 * **È nostra, non di Lilly**: di suo c'è solo la riga del cartiglio («☽ a …
 * ad …», vedi `cartiglioLuna`). Mette in un ordine solo le separazioni e le
 * applicazioni dei significatori e della Luna, perché i modi dell'oraria
 * (traslazione, proibizione, frustrazione) dipendono da chi arriva prima.
 *
 * Scelte del proprietario del 30 novembre 2026 (voce 53):
 *
 * - **la scala è per eventi**, comune a tutte le linee: la distanza fra due
 *   righe non è un tempo, e la data sta accanto a ciascuna. Un incontro fra
 *   due corpi disegnati è una riga sola che tocca due linee;
 * - **il tempo scende**: sopra la domanda le separazioni, sotto il resto;
 * - **il tetto**: per corpo le ultime tre separazioni, i primi otto eventi
 *   futuri e il cambio di segno, senza gli incontri con la Luna sulle linee
 *   degli altri (sulla sua ci sono). Gli eventi di una perfezione o di un
 *   impedimento ci sono sempre, e quanti ne restano fuori si dice.
 *
 * Il disegno non giudica: i modi sono nominati, e una perfezione e un
 * impedimento hanno lo stesso colore.
 */

import { BODY_LABEL, SIGN_LABEL } from './glyphs.js';
import type { AspectId, BodyId, ZodiacSign } from './types.js';

/** Quante separazioni e quanti eventi futuri per corpo. */
export const TETTO_CORSO = { separazioni: 3, futuri: 8 } as const;

/**
 * Entro quanto due istanti dello stesso incontro sono lo stesso evento: lo si
 * trova nel corso dell'uno e in quello dell'altro, e nei modi.
 */
const STESSO_ISTANTE = 10 * 60_000;

/** Un evento di un corso. Un `CourseEvent` del motore lo soddisfa. */
export type EventoLinea = { exact: string; local: string } & (
  | { kind: 'aspetto'; with: BodyId; aspect: AspectId }
  | { kind: 'stazione'; direction: 'retrograda' | 'diretta' }
  | { kind: 'ingresso'; sign: ZodiacSign }
);

/** Una perfezione o un impedimento. Un `HoraryFinding` lo soddisfa. */
export interface ModoLinea {
  mode: string;
  by?: BodyId;
  events: readonly (EventoLinea & { body: BodyId })[];
}

/** Quel che la linea chiede di un tema orario. `HoraryLilly` lo soddisfa. */
export interface OrariaCorso {
  significators: readonly { role: string; body: BodyId }[];
  courses: readonly {
    body: BodyId;
    at: string;
    local: string;
    separations: readonly EventoLinea[];
    events: readonly EventoLinea[];
  }[];
  perfections: readonly ModoLinea[];
  impediments: readonly ModoLinea[];
}

/** Un corpo con la sua linea. */
export interface CorpoLinea {
  body: BodyId;
  /** «querente», «quesito», «cosignificatore», anche due insieme. */
  ruolo: string;
  /** L'indice della riga in cui cambia segno, se è nel disegno. */
  fine?: number;
  /** Quanti eventi il tetto ha lasciato fuori. */
  fuori: { separazioni: number; futuri: number };
}

/** Una riga: un evento, o la domanda. */
export interface RigaCorso {
  tipo: 'separazione' | 'domanda' | 'futuro';
  exact: string;
  local: string;
  /** Assente per la domanda. */
  evento?:
    | { kind: 'aspetto'; corpi: readonly [BodyId, BodyId]; aspect: AspectId }
    | { kind: 'stazione'; body: BodyId; direction: 'retrograda' | 'diretta' }
    | { kind: 'ingresso'; body: BodyId; sign: ZodiacSign };
  /** Le linee toccate, come indici in `corpi`. */
  linee: readonly number[];
  /** I modi di cui l'evento fa parte. */
  modi: readonly string[];
}

export interface LineaCorso {
  corpi: readonly CorpoLinea[];
  righe: readonly RigaCorso[];
}

type Evento = NonNullable<RigaCorso['evento']>;

/** Compone la linea del corso di una domanda. */
export function lineaCorso(horary: OrariaCorso): LineaCorso {
  // I significatori, e la Luna in ogni caso: un corpo in due ruoli ha una linea.
  const ruoli = new Map<BodyId, string[]>();
  for (const { body, role } of horary.significators) ruoli.set(body, [...(ruoli.get(body) ?? []), role]);
  if (!ruoli.has('luna')) ruoli.set('luna', []);
  const ids = [...ruoli.keys()].filter((id) => horary.courses.some((c) => c.body === id));

  const righe: (Omit<RigaCorso, 'linee' | 'modi'> & { ms: number; modi: string[] })[] = [];
  const domanda = horary.courses[0];
  if (!domanda) throw new Error('La linea del corso vuole almeno un corso.');
  const adesso = Date.parse(domanda.at);

  const aggiungi = (body: BodyId, e: EventoLinea): (typeof righe)[number] => {
    const ms = Date.parse(e.exact);
    const evento: Evento =
      e.kind === 'aspetto'
        ? { kind: 'aspetto', corpi: [body, e.with], aspect: e.aspect }
        : e.kind === 'stazione'
          ? { kind: 'stazione', body, direction: e.direction }
          : { kind: 'ingresso', body, sign: e.sign };
    const gia = righe.find((r) => r.evento && Math.abs(r.ms - ms) < STESSO_ISTANTE && stesso(r.evento, evento));
    if (gia) return gia;
    const riga = {
      tipo: ms < adesso ? ('separazione' as const) : ('futuro' as const),
      exact: e.exact,
      local: e.local,
      ms,
      evento,
      modi: [],
    };
    righe.push(riga);
    return riga;
  };

  const candidati = ids.map((id) => {
    const corso = horary.courses.find((c) => c.body === id) as OrariaCorso['courses'][number];
    const suoi = (e: EventoLinea): boolean => e.kind !== 'aspetto' || id === 'luna' || e.with !== 'luna';
    return { id, prima: corso.separations.filter(suoi), dopo: corso.events.filter(suoi) };
  });
  for (const { id, prima, dopo } of candidati) {
    for (const e of prima.slice(-TETTO_CORSO.separazioni)) aggiungi(id, e);
    for (const e of dopo.filter((x) => x.kind !== 'ingresso').slice(0, TETTO_CORSO.futuri)) aggiungi(id, e);
    for (const e of dopo.filter((x) => x.kind === 'ingresso')) aggiungi(id, e);
  }

  const modi = [...horary.perfections, ...horary.impediments];
  for (const modo of modi) {
    // Un modo di due eventi che torna più volte si numera, o non si sa quali
    // due righe vadano insieme.
    const pari = modi.filter((m) => m.mode === modo.mode && m.events.length > 1);
    const nome = pari.length > 1 && modo.events.length > 1 ? `${modo.mode} ${pari.indexOf(modo) + 1}` : modo.mode;
    for (const e of modo.events) {
      const { modi: nomi } = aggiungi(e.body, e);
      if (!nomi.includes(nome)) nomi.push(nome);
    }
  }

  righe.push({ tipo: 'domanda', exact: domanda.at, local: domanda.local, ms: adesso, modi: [] });
  righe.sort((a, b) => a.ms - b.ms);

  const finali = righe.map(({ ms: _, ...riga }): RigaCorso => ({
    ...riga,
    linee: riga.evento
      ? corpiDi(riga.evento)
          .map((id) => ids.indexOf(id))
          .filter((i) => i >= 0)
      : ids.map((_id, i) => i),
  }));

  const presente = (id: BodyId, e: EventoLinea): boolean =>
    righe.some(
      (r) =>
        r.evento &&
        Math.abs(r.ms - Date.parse(e.exact)) < STESSO_ISTANTE &&
        corpiDi(r.evento).includes(id) &&
        (e.kind !== 'aspetto' || corpiDi(r.evento).includes(e.with)) &&
        r.evento.kind === e.kind,
    );

  return {
    corpi: candidati.map(({ id, prima, dopo }): CorpoLinea => {
      const fine = finali.findIndex((r) => r.evento?.kind === 'ingresso' && r.evento.body === id);
      return {
        body: id,
        ruolo: (ruoli.get(id) ?? []).join(' e '),
        ...(fine >= 0 ? { fine } : {}),
        fuori: {
          separazioni: prima.filter((e) => !presente(id, e)).length,
          futuri: dopo.filter((e) => !presente(id, e)).length,
        },
      };
    }),
    righe: finali,
  };
}

function corpiDi(evento: Evento): readonly BodyId[] {
  return evento.kind === 'aspetto' ? evento.corpi : [evento.body];
}

function stesso(x: Evento, y: Evento): boolean {
  if (x.kind === 'aspetto' && y.kind === 'aspetto') {
    return x.aspect === y.aspect && x.corpi.every((id) => y.corpi.includes(id));
  }
  if (x.kind === 'aspetto' || y.kind === 'aspetto') return false;
  return x.kind === y.kind && x.body === y.body;
}

/** «27 ott 2026» e «22:15», dall'istante locale in ISO. */
export function quandoCorso(local: string): { giorno: string; ora: string } {
  const [data = '', resto = ''] = local.split('T');
  const [anno, mese, giorno] = data.split('-');
  const mesi = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  return { giorno: `${Number(giorno)} ${mesi[Number(mese) - 1] ?? ''} ${Number(anno)}`, ora: resto.slice(0, 5) };
}

/** La linea a parole, una frase per riga: il testo equivalente del disegno. */
export function corsoAParole({ corpi, righe }: LineaCorso): string[] {
  return [
    ...righe.map(({ local, evento, modi }) => {
      const { giorno, ora } = quandoCorso(local);
      const quando = `${giorno}, ${ora}: `;
      if (!evento) return `${quando}la domanda`;
      const coda = modi.length > 0 ? ` (${modi.join(', ')})` : '';
      if (evento.kind === 'aspetto') {
        const [a, b] = evento.corpi;
        return `${quando}${BODY_LABEL[a]} ${evento.aspect} ${BODY_LABEL[b]}${coda}`;
      }
      if (evento.kind === 'stazione') return `${quando}${BODY_LABEL[evento.body]} stazione ${evento.direction}${coda}`;
      return `${quando}${BODY_LABEL[evento.body]} entra in ${SIGN_LABEL[evento.sign]}${coda}`;
    }),
    ...fuoriAParole(corpi),
  ];
}

/** Quanti eventi il tetto ha lasciato fuori, per corpo. */
export function fuoriAParole(corpi: readonly CorpoLinea[]): string[] {
  return corpi.flatMap(({ body, fuori: { separazioni, futuri } }) => {
    const pezzi = [
      ...(separazioni > 0 ? [separazioni === 1 ? '1 separazione' : `${separazioni} separazioni`] : []),
      ...(futuri > 0 ? [futuri === 1 ? '1 evento futuro' : `${futuri} eventi futuri`] : []),
    ];
    return pezzi.length > 0 ? [`Fuori dal disegno, ${BODY_LABEL[body]}: ${pezzi.join(' e ')}`] : [];
  });
}
