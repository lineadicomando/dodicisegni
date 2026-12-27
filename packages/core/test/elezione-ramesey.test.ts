import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { findElectionHours } from '../src/election.js';
import {
  ELECTION_MATTERS,
  ELECTION_STEP_MINUTES,
  findElectionMoments,
  MAX_ELECTION_MOMENTS_DAYS,
} from '../src/elezione-ramesey.js';
import { formatElectionMomentsCompact } from '../src/format.js';
import { angularSeparation } from '../src/math.js';
import type { BirthData, ElectionMoment, ElectionMomentsOptions, NatalChart, PassageRange, Place } from '../src/types.js';

const NAPOLI: BirthData = {
  date: '1968-03-12',
  time: '14:30',
  latitude: 40.8518,
  longitude: 14.2681,
  timezone: 'Europe/Rome',
};
const ROMA: Place = { latitude: 41.9028, longitude: 12.4964 };

const arco = (from: string, to = from): PassageRange => ({ from, to, timezone: 'Europe/Rome' });
const cerca = (range: PassageRange, options: Partial<ElectionMomentsOptions> = {}) =>
  findElectionMoments(NAPOLI, range, ROMA, { matter: 'matrimonio', ...options });

/** Il tratto che contiene un istante UTC. */
function al(moments: readonly ElectionMoment[], iso: string): ElectionMoment {
  const quando = Date.parse(iso);
  const trovato = moments.find((m) => Date.parse(m.start) <= quando && quando < Date.parse(m.end));
  if (!trovato) throw new Error(`nessun tratto alle ${iso}`);
  return trovato;
}

/** La figura del primo campione di un tratto, rifatta per la strada del tema natale. */
function figura(moment: ElectionMoment): NatalChart {
  const quando = new Date(Date.parse(moment.start) + (ELECTION_STEP_MINUTES * 60_000) / 2).toISOString();
  return computeNatalChart(
    { date: quando.slice(0, 10), time: quando.slice(11, 16), timezone: 'UTC', ...ROMA },
    { houseSystem: 'regiomontano' },
  );
}

const lunghezza = (chart: NatalChart, id: string): number => chart.bodies.find((b) => b.id === id)!.longitude;

describe('i tratti', () => {
  const { moments } = cerca(arco('2027-01-05', '2027-01-06'));

  it('coprono l’arco senza buchi né sovrapposizioni', () => {
    expect(moments[0]!.local.start).toContain('2027-01-05T00:00');
    expect(moments.at(-1)!.local.end).toContain('2027-01-07T00:00');
    for (let i = 1; i < moments.length; i += 1) {
      expect(Math.abs(Date.parse(moments[i]!.start) - Date.parse(moments[i - 1]!.end))).toBeLessThan(1000);
    }
  });

  it('l’Ascendente e la casa della Luna sono quelli del tema calcolato in quell’istante', () => {
    for (const moment of moments.filter((_, i) => i % 7 === 0)) {
      const chart = figura(moment);
      expect(moment.ascendant).toBe(chart.houses.find((h) => h.number === 1)!.sign);
      const luna = chart.bodies.find((b) => b.id === 'luna')!;
      expect(moment.moon).toEqual({ sign: luna.sign, house: luna.house });
    }
  });

  it('tengono le sole ore chieste, e i soli tratti abbastanza lunghi', () => {
    const giorno = cerca(arco('2027-01-05', '2027-01-06'), { fromTime: '08:00', toTime: '20:00', minMinutes: 30 });
    expect(giorno.moments.length).toBeGreaterThan(0);
    expect(giorno.minMinutes).toBe(30);
    for (const { start, end, local } of giorno.moments) {
      expect(local.start.slice(11, 16) >= '08:00' && local.end.slice(11, 16) <= '20:00').toBe(true);
      expect(Date.parse(end) - Date.parse(start)).toBeGreaterThanOrEqual(30 * 60_000 - 1000);
    }
  });

  it('un giorno col cambio dell’ora non perde e non ripete un’ora', () => {
    // Il 25 ottobre 2026 dura venticinque ore.
    const autunno = cerca(arco('2026-10-25')).moments;
    expect(Date.parse(autunno.at(-1)!.end) - Date.parse(autunno[0]!.start)).toBeCloseTo(25 * 3_600_000, -4);
  });
});

describe('la Luna, i dieci impedimenti di p. 127', () => {
  it('sono undici regole numerate da uno a dieci', () => {
    const numeri = cerca(arco('2027-01-05')).rules.filter((r) => r.scope === 'luna').map((r) => r.number);
    expect(numeri).toEqual([1, 2, 3, 4, 5, 6, 7, 7, 8, 9, 10]);
  });

  it('è combusta al novilunio del 7 gennaio 2027 e opposta al Sole al plenilunio del 22', () => {
    const novilunio = al(cerca(arco('2027-01-07')).moments, '2027-01-07T20:25:00Z');
    expect(novilunio.unmet).toContain('luna-non-combusta');
    expect(novilunio.unmet).not.toContain('luna-non-opposta-al-sole');
    const plenilunio = al(cerca(arco('2027-01-22')).moments, '2027-01-22T12:15:00Z');
    expect(plenilunio.unmet).toContain('luna-non-opposta-al-sole');
    expect(plenilunio.unmet).not.toContain('luna-non-combusta');
  });

  it('segno, via combusta, luce e nodi tornano col tema calcolato a parte', () => {
    const { moments } = cerca(arco('2027-01-01', '2027-01-28'), { fromTime: '09:00', toTime: '10:00' });
    for (const moment of moments.filter((_, i) => i % 3 === 0)) {
      const chart = figura(moment);
      const luna = lunghezza(chart, 'luna');
      const manca = (id: string) => moment.unmet.includes(id);
      expect(manca('luna-guarda-la-sua-casa')).toBe(!['toro', 'cancro', 'vergine', 'scorpione', 'pesci'].includes(moment.moon.sign));
      expect(manca('luna-fuori-dalla-via-combusta')).toBe(luna >= 195 && luna < 225);
      expect(manca('luna-crescente')).toBe((luna - lunghezza(chart, 'sole') + 360) % 360 >= 180);
      expect(manca('luna-non-cadente')).toBe([3, 6, 9, 12].includes(moment.moon.house));
      const nodo = lunghezza(chart, 'nodo-nord');
      const distanza = Math.min(angularSeparation(luna, nodo), angularSeparation(luna, nodo + 180));
      if (Math.abs(distanza - 12) > 0.1) expect(manca('luna-lontana-dai-nodi')).toBe(distanza < 12);
    }
  });

  it('è vuota di corso negli stessi tratti del calendario delle ore', () => {
    const range = arco('2027-01-10', '2027-01-16');
    const { voids } = findElectionHours(range, ROMA);
    expect(voids.length).toBeGreaterThan(0);
    for (const moment of cerca(range).moments) {
      const meta = Date.parse(moment.start) + (ELECTION_STEP_MINUTES * 60_000) / 2;
      const dentro = voids.some((v) => Date.parse(v.start) <= meta && meta < Date.parse(v.end));
      const bordo = voids.some((v) => [v.start, v.end].some((x) => Math.abs(Date.parse(x) - meta) < 120_000));
      if (!bordo) expect(moment.unmet.includes('luna-non-vuota')).toBe(dentro);
    }
  });
});

describe('i significatori', () => {
  it('Mercurio retrogrado, dal 9 febbraio al 3 marzo 2027, è impedito', () => {
    const di = (giorno: string) =>
      al(cerca(arco(giorno), { matter: 'lettera' }).moments, `${giorno}T12:00:00Z`);
    const retrogrado = di('2027-02-20');
    expect(retrogrado.unmet).toContain('pianeta-forte');
    expect(retrogrado.significators.find((s) => s.role === 'pianeta')).toMatchObject({
      id: 'mercurio',
      impediments: expect.arrayContaining([{ kind: 'retrogrado' }]),
    });
    const diretto = di('2027-03-10').significators.find((s) => s.role === 'pianeta')!;
    expect(diretto.impediments).not.toContainEqual({ kind: 'retrogrado' });
  });

  it('un significatore senza impedimenti osserva la sua regola, e viceversa', () => {
    const regola = {
      ascendente: 'signore-ascendente-forte',
      faccenda: 'signore-casa-forte',
      conclusione: 'signore-quarta-forte',
      natale: 'signore-natale-forte',
      pianeta: 'pianeta-forte',
    } as const;
    for (const moment of cerca(arco('2027-05-01', '2027-05-03')).moments) {
      // Lo stato è quello del primo campione, e l'esito di tutto il tratto.
      for (const s of moment.significators) expect(moment.unmet.includes(regola[s.role])).toBe(s.impediments.length > 0);
    }
  });

  it('la casa natale della faccenda viene dal tema di nascita in Regiomontano', () => {
    const settima = computeNatalChart(NAPOLI, { houseSystem: 'regiomontano' }).houses.find((h) => h.number === 7)!;
    expect(cerca(arco('2027-01-05')).natal.sign).toBe(settima.sign);
  });
});

describe('le faccende', () => {
  it.each(ELECTION_MATTERS.map((m) => m.id))('%s: ogni regola ha pagina e testo, e gli esiti sono regole sue', (matter) => {
    const esito = cerca(arco('2027-03-01', '2027-03-02'), { matter });
    const ids = esito.rules.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const regola of esito.rules) {
      expect(regola.page).toMatch(/^1[2-9]\d|^200/);
      expect(regola.text).not.toBe('');
      expect(regola.text).not.toMatch(/\bmobil/);
    }
    for (const { unmet, undetermined } of esito.moments) {
      for (const id of [...unmet, ...undetermined]) expect(ids).toContain(id);
      expect(unmet.filter((id) => undetermined.includes(id))).toEqual([]);
    }
  });

  it('il trasloco cambia segni fra la casa propria e l’affitto, p. 138', () => {
    const [propria, affitto] = (['trasloco-casa-propria', 'trasloco-in-affitto'] as const).map(
      (matter) => cerca(arco('2027-03-01'), { matter }).moments,
    );
    const sorge = (moments: readonly ElectionMoment[] | undefined) =>
      new Set(moments!.filter((m) => !m.unmet.includes('ascendente-adatto')).map((m) => m.ascendant));
    expect(sorge(propria)).toEqual(new Set(['toro', 'leone', 'scorpione', 'acquario']));
    expect(sorge(affitto)).toEqual(new Set(['gemelli', 'vergine', 'sagittario', 'pesci']));
  });

  it('la casa e il pianeta si scelgono solo dove Ramesey li lascia aperti', () => {
    expect(cerca(arco('2027-03-01'), { matter: 'riconciliazione', house: 5 }).matter.house).toBe(5);
    expect(cerca(arco('2027-03-01'), { matter: 'mestiere', planet: 'marte' }).matter.planet).toBe('marte');
    expect(() => cerca(arco('2027-03-01'), { house: 5 })).toThrow(/riconciliazione/);
    expect(() => cerca(arco('2027-03-01'), { planet: 'marte' })).toThrow(/mestiere/);
    expect(() => cerca(arco('2027-03-01'), { matter: 'mestiere', planet: 'urano' })).toThrow(/sette/);
  });
});

describe('ciò che rifiuta', () => {
  it('una nascita senza ora, una faccenda sconosciuta, un arco troppo lungo, ore rovesciate', () => {
    const { time: _ora, ...senzaOra } = NAPOLI;
    expect(() => findElectionMoments(senzaOra, arco('2027-01-05'), ROMA, { matter: 'studio' })).toThrow(/ora di nascita/);
    expect(() => cerca(arco('2027-01-05'), { matter: 'gioco' as never })).toThrow(/gioco.*trasloco/);
    expect(() => cerca(arco('2027-01-01', '2027-04-03'))).toThrow(new RegExp(String(MAX_ELECTION_MOMENTS_DAYS)));
    expect(() => cerca(arco('2027-01-05'), { fromTime: '20:00', toTime: '08:00' })).toThrow(/mezzanotte/);
    expect(() => cerca(arco('2027-01-05'), { fromTime: '8' })).toThrow(/HH:mm/);
    expect(() => cerca(arco('2027-01-05'), { minMinutes: -1 })).toThrow(/durata minima/);
  });
});

describe('il testo compatto', () => {
  it('dice la fonte, le regole con la pagina e l’ordine di tempo', () => {
    const testo = formatElectionMomentsCompact(cerca(arco('2027-01-05'), { fromTime: '09:00', toTime: '12:00' }));
    expect(testo).toContain('Ramesey, Astrologie Restored (1653)');
    expect(testo).toContain('in ordine di tempo e non di merito');
    expect(testo).toMatch(/luna-non-vuota \[luna, impedimento 10, p\. 127\]/);
    expect(testo).toContain('LE LETTURE');
  });
});
