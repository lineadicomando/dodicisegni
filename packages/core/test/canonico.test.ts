import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { findActiveTransits } from '../src/attivi.js';
import { computeNatalChart } from '../src/chart.js';
import { findSignCourse } from '../src/corso.js';
import { findElectionHours } from '../src/election.js';
import { findElectionMoments } from '../src/elezione-ramesey.js';
import {
  formatActiveTransitsCompact,
  formatChartCompact,
  formatElectionCompact,
  formatElectionMomentsCompact,
  formatHoraryCompact,
  formatPassagesCompact,
  formatReturnCompact,
  formatProfectionsCompact,
  formatMorinDirectionsCompact,
  formatPrimaryDirectionsCompact,
  formatCompositeCompact,
  formatDavisonCompact,
  formatSynastryCompact,
  formatPlacidusSecondaryCompact,
  formatPlacidusProgressionCompact,
  formatSignCourseCompact,
  formatSkyCompact,
  formatSkyEventsCompact,
  formatSkyPassagesCompact,
  formatTransitsCompact,
} from '../src/format.js';
import { findTransitPassages } from '../src/passages.js';
import { findSignIngresses, findStations } from '../src/sky-events.js';
import { findSkyPassages } from '../src/sky-passages.js';
import { resolveTime } from '../src/time.js';
import { initEphemeris, resetEphemerisCache } from '../src/ephemeris.js';
import { computeHoraryLilly } from '../src/oraria-lilly.js';
import { computeReturn } from '../src/rivoluzioni.js';
import { computeProfections } from '../src/profezioni.js';
import { computePrimaryDirections } from '../src/direzioni.js';
import { computeMorinDirections } from '../src/direzioni-morin.js';
import { computeComposite } from '../src/composito.js';
import { computeDavison } from '../src/davison.js';
import { computeSynastry } from '../src/sinastria.js';
import { computePlacidusProgression, computePlacidusSecondary } from '../src/placido.js';
import { computeJyotisha } from '../src/jyotisha.js';
import { computePanchanga } from '../src/panchanga.js';
import { computeSky } from '../src/sky.js';
import { computeTransits } from '../src/transits.js';
import { VARGAS } from '../src/varga.js';
import type { BirthData, Place, VargaId } from '../src/types.js';

/**
 * Il fascicolo canonico: le risposte del motore su input fissi, per intero.
 *
 * `CLAUDE.md` (*La versione*) fa decidere la cifra che si muove da una
 * domanda prima di tutte: **una domanda che aveva già una risposta ne riceve
 * un'altra?** È una domanda sui valori, non sul codice, e nessun'altra prova
 * la risolve: ciascuna asserisce quello per cui è stata scritta, e un tema
 * può cambiare in un punto che nessuno ha pensato di asserire. Questa
 * asserisce risposte intere.
 *
 * **Un file di `canonico/` che cambia è la risposta, stampata invece che
 * giudicata**: la seconda cifra si muove. Una sessione che qui non cambia
 * niente non ha cambiato nessuna risposta che c'era, qualunque altra cosa
 * abbia fatto. Quando il cambiamento è voluto, i file si riscrivono con
 * `npx vitest run test/canonico.test.ts -u` e il diff entra nel commit.
 *
 * Non è una prova di dominio e non la sostituisce: le tavole si provano
 * contro le fonti nei test accanto. Qui c'è una rete sotto le risposte, che
 * prende il cambiamento che nessuno ha previsto.
 *
 * **Ogni caso oltre il primo è scelto per un ramo** che il tema di Napoli
 * del 1968 non tocca: la notte, l'ora ignota, lo zodiaco siderale con un
 * ayanamsa diverso dal predefinito, le quattro scuole delle dignità, un cielo
 * senza luogo. Le ricerche su un arco (passaggi, transiti attivi, calendario
 * del cielo, elezione, corso) ci sono su archi corti: hanno del codice loro,
 * radici, finestre, filtri, che i calcoli d'istante non toccano. E c'è il testo
 * compatto, che è una risposta quanto il JSON: prima del 30 novembre 2026 un suo
 * cambiamento non lo vedeva nessun file.
 */

/**
 * Sempre Moshier, e i file sono le sue risposte.
 *
 * Il motore usa Swiss Ephemeris dove ci sono i `.se1` e Moshier dove non ci
 * sono, e un file fissato su ciò che la macchina aveva cambierebbe con un
 * download. Moshier non chiede file, e lo calcolano sia un clone appena fatto
 * sia questo repository. La cartella è inesistente apposta, e per la stessa
 * ragione mancano le stelle fisse (`sefstars.txt` sta con le effemeridi e non
 * è versionato): le righe di Lilly che ne dipendono dicono «mancano» in ogni
 * file, e le provano `condizioni-lilly.test.ts` e `oraria-lilly.test.ts`
 * dove il catalogo c'è.
 *
 * Il percorso entra nell'avvertenza delle effemeridi, ed è per questo che è
 * fisso: niente si filtra dai file. Un fascicolo che togliesse in silenzio un
 * campo sarebbe una rete con un buco della forma di ciò che dava fastidio.
 */
const SENZA_EFFEMERIDI = '/fascicolo-canonico-senza-effemeridi';

beforeAll(() => {
  resetEphemerisCache();
  expect(initEphemeris(SENZA_EFFEMERIDI).mode, 'il fascicolo si calcola con Moshier').toBe('moshier');
});

// La cache è indicizzata dal percorso: lasciata così, consegnerebbe alla
// prova successiva un contesto che non ha chiesto.
afterAll(() => {
  resetEphemerisCache();
});

/** Napoli, e l'istante che il repository usa già per i suoi esempi. */
const NAPOLI: BirthData = {
  date: '1968-03-12',
  time: '14:30',
  latitude: 40.8518,
  longitude: 14.2681,
  timezone: 'Europe/Rome',
};

const ROMA: Place = { latitude: 41.9028, longitude: 12.4964 };

const E = { ephemerisPath: SENZA_EFFEMERIDI };

const TUTTI_I_VARGA = VARGAS.map((varga) => varga.id).filter((id) => id !== 'd1') as VargaId[];

/** Le superfici, una per file. La chiave di ogni caso è quello che un diff fa leggere. */
const FASCICOLO: Record<string, () => Record<string, unknown>> = {
  tema: () => ({
    'Napoli 1968, diurno': computeNatalChart(NAPOLI, E),
    // Le 2:30 della stessa notte: la setta si rovescia, e con lei la Parte di
    // Fortuna di settore e i reggenti di triplicità che ne dipendono.
    'Napoli 1968, notturno': computeNatalChart({ ...NAPOLI, time: '02:30' }, E),
    // Senza ora: niente case, niente angoli, la Luna con la sua escursione.
    'Napoli 1968, ora ignota': computeNatalChart({ ...NAPOLI, time: undefined }, E),
  }),
  // L'ora letta su un orologio del luogo invece che sul fuso: l'istante, e gli
  // assi che ne dipendono. Lecce nel 1850, prima dell'ora unica.
  orologio: () =>
    Object.fromEntries(
      (['fuso', 'tempo-medio-locale', 'tempo-vero-locale'] as const).map((clock) => {
        const tema = computeNatalChart(
          { date: '1850-06-01', time: '12:00', latitude: 40.35, longitude: 18.1743, timezone: 'Europe/Rome', clock },
          E,
        );
        return [clock, { time: tema.time, angles: tema.angles, warnings: tema.warnings }];
      }),
    ),
  dignita: () => ({
    lilly: computeNatalChart(NAPOLI, { ...E, dignitySchool: 'lilly' }).dignities,
    tolomeo: computeNatalChart(NAPOLI, { ...E, dignitySchool: 'tolomeo' }).dignities,
    bonatti: computeNatalChart(NAPOLI, { ...E, dignitySchool: 'bonatti' }).dignities,
    valente: computeNatalChart(NAPOLI, { ...E, dignitySchool: 'valente' }).dignities,
    'lilly, notturno': computeNatalChart({ ...NAPOLI, time: '02:30' }, { ...E, dignitySchool: 'lilly' }).dignities,
  }),
  vedico: () => {
    const lahiri = computeNatalChart(NAPOLI, { ...E, zodiac: 'siderale' });
    const raman = computeNatalChart(NAPOLI, { ...E, zodiac: 'siderale', ayanamsa: 'raman' });
    return {
      'Napoli 1968, Lahiri, i predefiniti': computeJyotisha(lahiri, E),
      // Tutti e sedici i varga, il D-2 compreso, coi tre ordini di dasha.
      'Napoli 1968, Lahiri, tutto': computeJyotisha(lahiri, {
        ...E,
        vargas: TUTTI_I_VARGA,
        dasha: { levels: 3 },
        drishti: { nodes: 'gioviana' },
      }),
      'Napoli 1968, Raman, il tema': raman,
      'Napoli 1968, ora ignota': computeJyotisha(
        computeNatalChart({ ...NAPOLI, time: undefined }, { ...E, zodiac: 'siderale' }),
        E,
      ),
    };
  },
  panchanga: () => ({
    'Napoli 1968': computePanchanga({ date: NAPOLI.date, time: NAPOLI.time, timezone: NAPOLI.timezone }, NAPOLI, E),
  }),
  cielo: () => ({
    'Roma 2026-10-30, con Lilly': computeSky(
      { date: '2026-10-30', time: '12:00', timezone: 'Europe/Rome' },
      { ...E, place: ROMA, dignitySchool: 'lilly' },
    ),
    // Senza luogo: niente case né assi, e la distribuzione senza il loro gruppo.
    '2026-10-30, senza luogo': computeSky({ date: '2026-10-30', time: '12:00', timezone: 'Europe/Rome' }, E),
  }),
  transiti: () => ({
    'su Napoli 1968, al 2026-08-01': computeTransits(
      computeNatalChart(NAPOLI, E),
      { date: '2026-08-01', time: '12:00', timezone: 'Europe/Rome' },
      E,
    ),
  }),
  ricerche,
  // La solare nel luogo di nascita, con le aggiunte di Lilly; la lunare di
  // Morin dove il nativo si trova; la solare senza ora, senza case.
  rivoluzioni: () => rivoluzioni(),
  'rivoluzioni-morin': () => rivoluzioniDiMorin(),
  // La siderale di Bradley, in Fagan/Bradley e Campano (voce 73).
  'rivoluzioni-siderali': () => rivoluzioniSiderali(),
  // L'anno 58 di Napoli nel decimo mese; e senza ora, senza Ascendente.
  profezioni: () => profezioni(),
  // Le dirette in un file loro: un'opzione chiesta per nome aggiunge un file.
  sinastria: () => ({
    'Napoli 1968 e Roma 1975, coi minori': computeSynastry(
      computeNatalChart(NAPOLI, E),
      computeNatalChart({ date: '1975-07-20', time: '06:15', ...ROMA, timezone: 'Europe/Rome' }, E),
      { minorAspects: true },
    ),
  }),
  composito: () => ({
    'Napoli 1968 e Roma 1975, residenza a Roma': computeComposite(
      computeNatalChart(NAPOLI, E),
      computeNatalChart({ date: '1975-07-20', time: '06:15', ...ROMA, timezone: 'Europe/Rome' }, E),
      { residence: { latitude: ROMA.latitude } },
    ),
  }),
  davison: () => ({
    'Napoli 1968 e Roma 1975': computeDavison(
      computeNatalChart(NAPOLI, E),
      computeNatalChart({ date: '1975-07-20', time: '06:15', ...ROMA, timezone: 'Europe/Rome' }, E),
      E,
    ),
  }),
  direzioni: () => ({
    'Napoli 1968, archi fino a 40°': computePrimaryDirections(computeNatalChart(NAPOLI, E), { ...E, maxArc: 40 }),
  }),
  'direzioni-morin': () => ({
    'Napoli 1968, anno 2026': computeMorinDirections(computeNatalChart(NAPOLI, E), 2026, E),
    'la solare in corso sotto la lunare, a Roma': computeReturn(
      computeNatalChart(NAPOLI, E),
      { kind: 'lunare', from: '2026-10-20', school: 'morin', solarPlace: { ...ROMA, timezone: 'Europe/Rome' } },
      E,
    ).solarInForce,
    'direzioni della solare 2026 al 25 dicembre': direzioniDellaRivoluzione().morin?.directions,
  }),
  placido: () => {
    const natale = computeNatalChart(NAPOLI, E);
    const momento = { date: '2026-12-06', time: '12:00', timezone: 'Europe/Rome' };
    return {
      'secondarie, Napoli 1968, al 2026-12-06': computePlacidusSecondary(natale, momento, E),
      'progressioni, Napoli 1968, al 2026-12-06': computePlacidusProgression(natale, momento, E),
    };
  },
  'profezioni-dirette': () => ({
    'Napoli 1968, al 2026-12-06': computeProfections(
      computeNatalChart(NAPOLI, E),
      { date: '2026-12-06', time: '12:00', timezone: 'Europe/Rome' },
      { ...E, directions: true },
    ).lilly.directions,
  }),
  oraria: () => ({
    'Roma 2026-10-27 22:15, settima casa': computeHoraryLilly(
      { date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' },
      ROMA,
      { ...E, question: { house: 7 } },
    ),
    // Una figura con una perfezione diretta, la congiunzione della Luna con
    // Saturno: le condizioni di qualità di p. 125 ci sono solo lì.
    'Roma 2026-01-21 15:00, settima casa, congiunzione': computeHoraryLilly(
      { date: '2026-01-21', time: '15:00', timezone: 'Europe/Rome' },
      ROMA,
      { ...E, question: { house: 7 } },
    ),
  }),
};

/** Due settimane con un ritorno all'ora solare, un passaggio di Saturno e una stazione. */
const ARCO = { from: '2026-10-18', to: '2026-11-01', timezone: 'Europe/Rome' };

/** Le ricerche su un arco. */
function ricerche() {
  const natale = computeNatalChart(NAPOLI, E);
  const istante = resolveTime({ date: '2026-10-20', time: '12:00', timezone: 'Europe/Rome' }).time.julianDayUT;
  const corso = (body: 'luna' | 'sole') =>
    findSignCourse(istante, body, { timezone: 'Europe/Rome', ...E });
  return {
    passaggi: findTransitPassages(natale, ARCO, { ...E, minorAspects: true }),
    attivi: findActiveTransits(natale, ARCO, { ...E, bodies: ['marte', 'giove', 'saturno', 'plutone'] }),
    incontri: findSkyPassages(ARCO, E),
    ingressi: findSignIngresses(ARCO, E),
    'ingressi, siderale Raman': findSignIngresses(ARCO, { ...E, zodiac: 'siderale', ayanamsa: 'raman' }),
    stazioni: findStations(ARCO, E),
    elezione: findElectionHours({ ...ARCO, from: '2026-10-24', to: '2026-10-25' }, ROMA, E),
    'elezione, filtrata': findElectionHours(ARCO, ROMA, { ...E, rulers: ['giove'], skipMoonVoid: true }),
    'elezione di Ramesey, viaggio breve': findElectionMoments(
      { ...NAPOLI },
      { ...ARCO, from: '2026-10-25', to: '2026-10-25' },
      ROMA,
      { ...E, matter: 'viaggio-breve', fromTime: '00:00', toTime: '06:00' },
    ),
    'elezione di Ramesey, matrimonio': findElectionMoments(
      { ...NAPOLI },
      { ...ARCO, from: '2026-10-20', to: '2026-10-20' },
      ROMA,
      { ...E, matter: 'matrimonio', fromTime: '08:00', toTime: '14:00', minMinutes: 20 },
    ),
    'corso della Luna': corso('luna'),
    'corso del Sole': corso('sole'),
  };
}

function rivoluzioni() {
  const natale = computeNatalChart(NAPOLI, E);
  return {
    'solare 2026, luogo di nascita': computeReturn(natale, { kind: 'solare', year: 2026 }, E),
    'lunare dal 2026-10-20, a Roma': computeReturn(
      natale,
      { kind: 'lunare', from: '2026-10-20', place: { ...ROMA, timezone: 'Europe/Rome' } },
      E,
    ),
    'solare 2026, ora ignota': computeReturn(
      computeNatalChart({ ...NAPOLI, time: undefined }, E),
      { kind: 'solare', year: 2026 },
      E,
    ),
  };
}

/** La siderale di Bradley (voce 73): la solare nel luogo di nascita, la lunare a Roma. */
function rivoluzioniSiderali() {
  const opzioni = { ...E, zodiac: 'siderale', ayanamsa: 'fagan-bradley', houseSystem: 'campano' } as const;
  const natale = computeNatalChart(NAPOLI, opzioni);
  return {
    'solare 2026, luogo di nascita': computeReturn(natale, { kind: 'solare', year: 2026 }, opzioni),
    'lunare dal 2026-10-20, a Roma': computeReturn(
      natale,
      { kind: 'lunare', from: '2026-10-20', place: { ...ROMA, timezone: 'Europe/Rome' } },
      opzioni,
    ),
  };
}

/** La solare di Morin con le sue direzioni a un giorno. */
function direzioniDellaRivoluzione() {
  const directionsAt = { date: '2026-12-25', time: '12:00', timezone: 'Europe/Rome' };
  return computeReturn(computeNatalChart(NAPOLI, E), { kind: 'solare', year: 2026, school: 'morin', directionsAt }, E);
}

/** Le stesse figure col confronto di Morin (voce 84): un file a sé, perché è venuto dopo. */
function rivoluzioniDiMorin() {
  const natale = computeNatalChart(NAPOLI, E);
  return {
    'solare 2026, luogo di nascita': computeReturn(natale, { kind: 'solare', year: 2026, school: 'morin' }, E),
    'lunare dal 2026-10-20, a Roma': computeReturn(
      natale,
      { kind: 'lunare', from: '2026-10-20', place: { ...ROMA, timezone: 'Europe/Rome' }, school: 'morin' },
      E,
    ),
  };
}

function profezioni() {
  return {
    'Napoli 1968, al 2026-12-06': computeProfections(
      computeNatalChart(NAPOLI, E),
      { date: '2026-12-06', time: '12:00', timezone: 'Europe/Rome' },
      E,
    ),
    'Napoli 1968, ora ignota, al 2026-12-06': computeProfections(
      computeNatalChart({ ...NAPOLI, time: undefined }, E),
      { date: '2026-12-06', time: '12:00', timezone: 'Europe/Rome' },
      E,
    ),
  };
}

/** Il testo compatto di ogni superficie, uno dopo l'altro. */
function compatto(): string {
  const natale = computeNatalChart(NAPOLI, E);
  const r = ricerche();
  const testi: string[] = [
    formatChartCompact(natale),
    formatChartCompact(computeNatalChart({ ...NAPOLI, time: undefined }, E)),
    formatChartCompact(computeNatalChart({ ...NAPOLI, clock: 'tempo-vero-locale' }, { ...E, zodiac: 'siderale' })),
    ...(['lilly', 'tolomeo', 'bonatti', 'valente'] as const).map((dignitySchool) =>
      formatChartCompact(computeNatalChart(NAPOLI, { ...E, dignitySchool })),
    ),
    formatSkyCompact(computeSky({ date: '2026-10-30', timezone: 'Europe/Rome' }, { ...E, dignitySchool: 'lilly' })),
    formatTransitsCompact(
      natale,
      computeTransits(natale, { date: '2026-08-01', time: '12:00', timezone: 'Europe/Rome' }, { ...E, place: ROMA }),
    ),
    formatPassagesCompact(natale, r.passaggi.passages, ARCO, r.passaggi.orbConvention, r.passaggi.warnings),
    formatActiveTransitsCompact(natale, r.attivi.transits, ARCO, r.attivi.orbConvention, r.attivi.warnings),
    formatSkyPassagesCompact(r.incontri.passages, ARCO, r.incontri.orbConvention, r.incontri.warnings),
    formatSkyEventsCompact(r.ingressi.ingresses, r.stazioni.stations, ARCO, r.ingressi.warnings),
    formatElectionCompact(r.elezione),
    formatElectionCompact(r['elezione, filtrata']),
    formatElectionMomentsCompact(r['elezione di Ramesey, matrimonio']),
    formatSignCourseCompact(r['corso della Luna']),
    formatHoraryCompact(
      computeHoraryLilly({ date: '2026-01-21', time: '15:00', timezone: 'Europe/Rome' }, ROMA, {
        ...E,
        question: { house: 7 },
      }),
    ),
  ];
  return `${testi.join('\n\n════════\n\n')}\n`;
}

function scrivi(risposte: Record<string, unknown>): string {
  return `${JSON.stringify(risposte, null, 2)}\n`;
}

describe('il fascicolo canonico', () => {
  for (const [nome, calcola] of Object.entries(FASCICOLO)) {
    it(`dà le risposte del fascicolo: ${nome}`, async () => {
      await expect(scrivi(calcola())).toMatchFileSnapshot(`./canonico/${nome}.json`);
    });
  }

  it('dà le risposte del fascicolo: il testo compatto', async () => {
    await expect(compatto()).toMatchFileSnapshot('./canonico/compatto.txt');
  });

  // In un file suo e non in coda a `compatto.txt`: una superficie nuova
  // aggiunge un file, e i file che c'erano restano la risposta alla domanda se
  // qualcosa che c'era sia cambiato.
  it('dà le risposte del fascicolo: il testo compatto delle rivoluzioni', async () => {
    const natale = computeNatalChart(NAPOLI, E);
    const r = rivoluzioni();
    const testo = [
      formatReturnCompact(natale, r['solare 2026, luogo di nascita']),
      formatReturnCompact(natale, r['lunare dal 2026-10-20, a Roma']),
    ].join('\n\n════════\n\n');
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/rivoluzioni.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto delle rivoluzioni di Morin', async () => {
    const natale = computeNatalChart(NAPOLI, E);
    const r = rivoluzioniDiMorin();
    const testo = [
      formatReturnCompact(natale, r['solare 2026, luogo di nascita']),
      formatReturnCompact(natale, r['lunare dal 2026-10-20, a Roma']),
    ].join('\n\n════════\n\n');
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/rivoluzioni-morin.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto delle rivoluzioni siderali', async () => {
    const natale = computeNatalChart(NAPOLI, { ...E, zodiac: 'siderale', ayanamsa: 'fagan-bradley', houseSystem: 'campano' });
    const r = rivoluzioniSiderali();
    const testo = [
      formatReturnCompact(natale, r['solare 2026, luogo di nascita']),
      formatReturnCompact(natale, r['lunare dal 2026-10-20, a Roma']),
    ].join('\n\n════════\n\n');
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/rivoluzioni-siderali.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto delle profezioni', async () => {
    const testo = formatProfectionsCompact(computeNatalChart(NAPOLI, E), profezioni()['Napoli 1968, al 2026-12-06']);
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/profezioni.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto delle direzioni', async () => {
    const natale = computeNatalChart(NAPOLI, E);
    const testo = formatPrimaryDirectionsCompact(natale, computePrimaryDirections(natale, { ...E, maxArc: 40 }));
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/direzioni.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto delle direzioni di Morin', async () => {
    const natale = computeNatalChart(NAPOLI, E);
    const testo = [
      formatMorinDirectionsCompact(natale, computeMorinDirections(natale, 2026, E)),
      formatReturnCompact(natale, direzioniDellaRivoluzione()),
    ].join('\n\n════════\n\n');
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/direzioni-morin.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto di Placido', async () => {
    const natale = computeNatalChart(NAPOLI, E);
    const momento = { date: '2026-12-06', time: '12:00', timezone: 'Europe/Rome' };
    const testo = [
      formatPlacidusSecondaryCompact(natale, computePlacidusSecondary(natale, momento, E)),
      formatPlacidusProgressionCompact(natale, computePlacidusProgression(natale, momento, E)),
    ].join('\n\n════════\n\n');
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/placido.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto del composito', async () => {
    const a = computeNatalChart(NAPOLI, E);
    const b = computeNatalChart({ date: '1975-07-20', time: '06:15', ...ROMA, timezone: 'Europe/Rome' }, E);
    const testo = formatCompositeCompact(a, b, computeComposite(a, b, { residence: { latitude: ROMA.latitude } }));
    await expect(`${testo}\n`).toMatchFileSnapshot('./canonico/composito.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto del tema di Davison', async () => {
    const a = computeNatalChart(NAPOLI, E);
    const b = computeNatalChart({ date: '1975-07-20', time: '06:15', ...ROMA, timezone: 'Europe/Rome' }, E);
    await expect(`${formatDavisonCompact(a, b, computeDavison(a, b, E))}\n`).toMatchFileSnapshot('./canonico/davison.txt');
  });

  it('dà le risposte del fascicolo: il testo compatto della sinastria', async () => {
    const a = computeNatalChart(NAPOLI, E);
    const b = computeNatalChart({ date: '1975-07-20', time: '06:15', ...ROMA, timezone: 'Europe/Rome' }, E);
    await expect(`${formatSynastryCompact(a, b, computeSynastry(a, b, { minorAspects: true }))}\n`).toMatchFileSnapshot(
      './canonico/sinastria.txt',
    );
  });

  it('è deterministico: due calcoli dello stesso caso danno lo stesso testo', () => {
    expect(scrivi(FASCICOLO['tema']!())).toBe(scrivi(FASCICOLO['tema']!()));
  });
});
