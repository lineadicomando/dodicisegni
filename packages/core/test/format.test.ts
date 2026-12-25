import { describe, expect, it } from 'vitest';
import {
  computeComposite,
  computeDavison,
  computeNatalChart,
  computeReturn,
  computeSky,
  computeSynastry,
  computeTransits,
  findActiveTransits,
  findElectionHours,
  findSignCourse,
  findSignIngresses,
  findSkyPassages,
  findStations,
  findTransitPassages,
  formatActiveTransitsCompact,
  formatChartCompact,
  formatCompositeCompact,
  formatDavisonCompact,
  formatElectionCompact,
  formatPassagesCompact,
  formatReturnCompact,
  formatSignCourseCompact,
  formatSkyCompact,
  formatSkyEventsCompact,
  formatSkyPassagesCompact,
  formatSynastryCompact,
  formatTransitsCompact,
  resolveTime,
} from '../src/index.js';

/** Ciò che il testo compatto taceva e il JSON no (voce 49, riga 3). */

const ROMA = { latitude: 41.9, longitude: 12.5, timezone: 'Europe/Rome' };
const arco = (from: string, to = from) => ({ from, to, timezone: 'Europe/Rome' });
const DUE_GIORNI = arco('2026-01-01', '2026-01-02');

describe('le avvertenze restano anche senza righe', () => {
  it('nei passaggi', () => {
    const tema = computeNatalChart({ date: '1968-03-12', time: '14:30', ...ROMA });
    const { passages, warnings, orbConvention } = findTransitPassages(tema, DUE_GIORNI, {
      bodies: ['plutone'],
      targets: ['chirone'],
    });
    expect(passages).toEqual([]);
    expect(warnings).toHaveLength(1);
    expect(formatPassagesCompact(tema, passages, DUE_GIORNI, orbConvention, warnings)).toContain(`- ${warnings[0]}`);
  });

  it('negli incontri', () => {
    const { orbConvention } = findSkyPassages(DUE_GIORNI, { bodies: ['nettuno', 'plutone'] });
    expect(formatSkyPassagesCompact([], DUE_GIORNI, orbConvention, ['manca un corpo'])).toContain('- manca un corpo');
  });
});

describe('gli elenchi sui transiti dicono la nascita su cui lavorano', () => {
  // Le 2:30 del ritorno all'ora solare: ricorrono due volte.
  const tema = computeNatalChart({ date: '1985-09-29', time: '02:30', ...ROMA });
  const ambigua = /- Tema natale: L'ora locale 02:30 del 1985-09-29 è ambigua/;
  const nascita = 'Tema natale: 1985-09-29 02:30 (Europe/Rome, UTC+02:00) — 41.9000N 12.5000E';

  it('nei transiti di un istante', () => {
    const testo = formatTransitsCompact(
      tema,
      computeTransits(tema, { date: '2026-11-30', time: '12:00', timezone: 'Europe/Rome' }),
    );
    expect(testo).toMatch(ambigua);
    expect(testo).toContain(nascita);
  });

  it.each([
    ['con righe', arco('2026-01-01', '2026-03-31')],
    ['senza', { ...DUE_GIORNI, vuoto: true }],
  ])('nei passaggi e nei transiti attivi, %s', (_, range) => {
    const vuoto = 'vuoto' in range;
    const passaggi = findTransitPassages(tema, range);
    const attivi = findActiveTransits(tema, range);
    for (const testo of [
      formatPassagesCompact(tema, vuoto ? [] : passaggi.passages, range, passaggi.orbConvention, passaggi.warnings),
      formatActiveTransitsCompact(tema, vuoto ? [] : attivi.transits, range, attivi.orbConvention, attivi.warnings),
    ]) {
      expect(testo).toMatch(ambigua);
      expect(testo).toContain(nascita);
      expect(testo).toContain('Zodiaco: tropicale');
    }
  });

  it("un'avvertenza comune ai due non si ripete", () => {
    const comune = 'una cosa che vale per i due';
    const testo = formatTransitsCompact(
      { ...tema, warnings: [comune] },
      { ...computeTransits(tema, { date: '2026-11-30', time: '12:00', timezone: 'Europe/Rome' }), warnings: [comune] },
    );
    expect(testo.split(comune)).toHaveLength(2);
  });

  it('un transitante che manca nel tema ha il suo nome', () => {
    const luminari = computeNatalChart({ date: '1968-03-12', time: '14:30', ...ROMA }, { bodies: ['sole', 'luna'] });
    const range = arco('2026-01-01', '2026-12-31');
    const options = { bodies: ['nodo-nord' as const] };
    const passaggi = findTransitPassages(luminari, range, options);
    const attivi = findActiveTransits(luminari, range, options);
    expect(passaggi.passages.length).toBeGreaterThan(0);
    for (const testo of [
      formatPassagesCompact(luminari, passaggi.passages, range, passaggi.orbConvention),
      formatActiveTransitsCompact(luminari, attivi.transits, range, attivi.orbConvention),
    ]) {
      expect(testo).toContain('Nodo Nord');
      expect(testo).not.toContain('nodo-nord');
    }
  });
});

describe('il calendario elettivo senza ore', () => {
  it('col filtro non dice che le ore non si calcolano, e tiene i vuoti', () => {
    const range = arco('2026-01-05');
    const elezione = findElectionHours(range, ROMA, { rulers: ['luna'], skipMoonVoid: true });
    expect(elezione.hours).toEqual([]);
    expect(elezione.voids).toHaveLength(1);
    const testo = formatElectionCompact(elezione);
    expect(testo).toContain("(nessuna ora di quest'arco risponde al filtro)");
    expect(testo).not.toContain('calcolabile');
    expect(testo).toContain(`(${elezione.voids[0]!.minutes} min)`);
  });

  it('nella notte polare tiene i vuoti, che non dipendono dal luogo', () => {
    const elezione = findElectionHours(arco('2026-12-20', '2026-12-22'), { latitude: 78, longitude: 15 }, {});
    expect(elezione.hours).toEqual([]);
    const testo = formatElectionCompact(elezione);
    expect(testo).toContain('(nessuna ora planetaria calcolabile in questo arco)');
    expect(testo).toContain(`(${elezione.voids[0]!.minutes} min)`);
    expect(testo).toContain('Alba non calcolabile');
  });
});

describe('gli eventi del cielo', () => {
  const range = arco('2026-03-01', '2026-04-30');

  it('un elenco non chiesto non si scrive come vuoto', () => {
    const { ingresses } = findSignIngresses(range, { bodies: ['sole'] });
    const soloIngressi = formatSkyEventsCompact(ingresses, null, range);
    expect(soloIngressi).toContain('INGRESSI NEI SEGNI');
    expect(soloIngressi).not.toContain('STAZIONI');
    const { stations } = findStations(range, { bodies: ['sole'] });
    const soloStazioni = formatSkyEventsCompact(null, stations, range);
    expect(soloStazioni).not.toContain('INGRESSI');
    expect(soloStazioni).toContain('STAZIONI\n(nessuna in questo arco di tempo)');
  });

  it('dicono lo zodiaco in cui sono stati cercati', () => {
    expect(formatSkyEventsCompact([], [], range)).toContain('Zodiaco: tropicale');
    expect(formatSkyEventsCompact([], [], range, [], { zodiac: 'siderale' })).toContain('Zodiaco: siderale (Lahiri)');
    expect(formatSkyEventsCompact([], [], range, [], { zodiac: 'siderale', ayanamsa: 'raman' })).toContain(
      'Zodiaco: siderale (Raman)',
    );
  });
});

describe('il corso dice su quale orologio sono le sue ore', () => {
  it("in testa, e dove cambia per l'ora legale", () => {
    const { time } = resolveTime({ date: '2026-10-20', time: '12:00', timezone: 'Europe/Rome' });
    const testo = formatSignCourseCompact(findSignCourse(time.julianDayUT, 'sole', { timezone: 'Europe/Rome' }));
    expect(testo).toContain('dal 2026-10-20 12:00 (ora locale, UTC+02:00)');
    const eventi = testo.split('\n').filter((riga) => /^2026-\d\d-\d\d \d\d:\d\d/.test(riga));
    const dopo = eventi.filter((riga) => riga.startsWith('2026-1') && riga.slice(0, 10) > '2026-10-25');
    const prima = eventi.filter((riga) => riga.slice(0, 10) < '2026-10-25');
    for (const riga of dopo) expect(riga).toContain('(UTC+01:00)');
    for (const riga of prima) expect(riga).not.toContain('UTC');
  });

  it("senza fuso è l'ora universale", () => {
    const { time } = resolveTime({ date: '2026-11-30', time: '12:00', timezone: 'UTC' });
    expect(formatSignCourseCompact(findSignCourse(time.julianDayUT, 'luna'))).toContain('(ora locale, UTC+00:00)');
  });
});

describe("l'intestazione", () => {
  it('scrive lo scarto al secondo, e mai sessanta minuti', () => {
    const testa = (longitude: number, date = '1850-01-01') =>
      formatChartCompact(
        computeNatalChart({ date, time: '10:00', latitude: 41, longitude, timezone: 'Europe/Rome', clock: 'tempo-medio-locale' }),
      ).split('\n')[0];
    expect(testa(14.95)).toContain('UTC+00:59:48');
    expect(testa(15)).toContain('UTC+01:00)');
    expect(testa(-0.05)).toContain('UTC-00:00:12');
    expect(formatChartCompact(computeNatalChart({ date: '1850-01-01', time: '10:00', ...ROMA }))).toContain('UTC+00:49:56');
  });

  it("senza l'ora dice il mezzogiorno, e non nomina case che non ci sono", () => {
    const testo = formatChartCompact(computeNatalChart({ date: '1968-03-12', ...ROMA }));
    expect(testo).toContain('1968-03-12 (ora ignota, mezzogiorno locale)');
    expect(testo).toContain('Case: non calcolate');
    expect(testo).not.toContain('placidus');
  });

  it('senza il luogo non dà la colpa alla sola ora', () => {
    const testo = formatSkyCompact(
      computeSky({ date: '2026-11-30', time: '12:00', timezone: 'Europe/Rome' }, { dignitySchool: 'lilly' }),
    );
    expect(testo).toContain("senza l'ora e il luogo la setta manca");
    expect(testo).not.toMatch(/senza l'ora (la|le|l')/);
  });
});

describe('le tavole delle relazioni', () => {
  const roma1880 = computeNatalChart({ date: '1880-05-10', time: '08:00', latitude: 41.9, longitude: 12.5, timezone: 'Europe/Rome' });
  const altro = computeNatalChart({ date: '1950-01-01', time: '12:00', latitude: 45, longitude: 9, timezone: 'UTC' });

  it('portano le avvertenze dei due temi, ciascuna col suo', () => {
    expect(roma1880.warnings.length).toBeGreaterThan(0);
    const tavole = [
      formatSynastryCompact(altro, roma1880, computeSynastry(altro, roma1880)),
      formatCompositeCompact(altro, roma1880, computeComposite(altro, roma1880)),
      formatDavisonCompact(altro, roma1880, computeDavison(altro, roma1880)),
    ];
    for (const tavola of tavole) {
      for (const avviso of roma1880.warnings) expect(tavola).toContain(`- Tema II: ${avviso}`);
    }
    expect(tavole[0]).toContain('Case: I placidus | II placidus');
  });

  it("scrivono l'emisfero della residenza", () => {
    const con = (latitude: number) =>
      formatCompositeCompact(altro, altro, computeComposite(altro, altro, { residence: { latitude } }));
    expect(con(-33.87)).toContain("alla residenza 33°52' S (geocentrica 33°42' S)");
    expect(con(33.87)).toContain("alla residenza 33°52' N (geocentrica 33°42' N)");
  });

  it('non danno il segno meno allo zero', () => {
    const davison = computeDavison(altro, altro);
    const correzione = { ...davison.midheavenCorrection!, minutes: -0.01 };
    expect(formatDavisonCompact(altro, altro, { ...davison, midheavenCorrection: correzione })).toContain('+0.0 minuti');
    const lunare = computeReturn(altro, { kind: 'lunare', from: '2026-01-01', school: 'morin' });
    const luna = lunare.morin!.planets.find((p) => p.id === 'luna')!;
    luna.ownArc = -0.001;
    // Un moto retrogrado di pochi secondi al giorno il meno ce l'ha: è lo zero intero che non deve averlo.
    lunare.morin!.celestialStates.revolution[3]!.speed = -0.00001;
    const testo = formatReturnCompact(altro, lunare);
    expect(testo).toContain(`moto 0°00'00" al giorno`);
    expect(testo).not.toMatch(/-0°00'(?!\d)|-0°00'00"/);
  });
});
