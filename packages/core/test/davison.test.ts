import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { computeDavison } from '../src/davison.js';
import { ChartError } from '../src/errors.js';
import { signedDifference } from '../src/math.js';
import type { NatalChart } from '../src/types.js';

const gm = (gradi: number, primi: number): number => gradi + primi / 60;
const vicino = (a: number, b: number, tolleranza: number) =>
  expect(Math.abs(signedDifference(a, b))).toBeLessThanOrEqual(tolleranza);

// I Windsor, coi dati di Davison (pp. 246-247): il Duca alle 10.12 p.m. G.M.T.,
// la Duchessa alle 5.15 a.m. L.M.T.; le coordinate sono quelle della sua tavola.
const duca = computeNatalChart({
  date: '1894-06-23', time: '22:12', timezone: 'UTC', latitude: gm(51, 32), longitude: -gm(0, 5),
});
const duchessa = computeNatalChart({
  date: '1896-06-19', time: '05:15', timezone: 'UTC', clock: 'tempo-medio-locale',
  latitude: gm(39, 18), longitude: -gm(76, 38),
});

/** Lo stesso tema col Medio Cielo delle ruote di Davison (pp. 252-253). */
const colMedioCielo = (c: NatalChart, mc: number): NatalChart => ({ ...c, angles: { ...c.angles!, midheaven: mc } });

describe('il tema di relazione di Davison', () => {
  const davison = computeDavison(duca, duchessa);

  it('prende la media aritmetica delle coordinate (p. 247)', () => {
    expect(davison.place.latitude).toBeCloseTo(gm(45, 25), 10);
    // «38 W 21½»
    expect(davison.place.longitude).toBeCloseTo(-gm(38, 21.5), 10);
  });

  it("prende l'istante medio, che in tempo medio locale è 1h 43½m del 22 giugno 1895 (p. 246)", () => {
    expect(davison.meanMoment.localMeanTime.slice(0, 16)).toBe('1895-06-22T01:43');
    expect(davison.meanMoment.julianDayUT).toBeCloseTo((duca.time.julianDayUT + duchessa.time.julianDayUT) / 2, 10);
  });

  it("corregge l'ora perché il Medio Cielo cada sul punto medio dei due natali (p. 247)", () => {
    const c = davison.midheavenCorrection!;
    const mezzo = (duca.angles!.midheaven + duchessa.angles!.midheaven) / 2;
    vicino(c.target.longitude, mezzo, 1e-9);
    vicino(c.other.longitude, mezzo + 180, 1e-9);
    // Il Medio Cielo dell'istante medio sceglie il punto in Capricorno, non quello in Cancro.
    expect(c.target.sign).toBe('capricorno');
    vicino(davison.chart.angles!.midheaven, c.target.longitude, 1 / 3600);
    expect(c.minutes).toBeGreaterThan(0);
    expect(c.minutes).toBeLessThan(15);
  });

  it('coi Medi Cieli delle ruote di Davison rifà la ruota di p. 264: 4.27 G.M.T., MC 26°27′ Capricorno', () => {
    const suo = computeDavison(colMedioCielo(duca, gm(247, 0)), colMedioCielo(duchessa, gm(345, 55)));
    vicino(suo.midheavenCorrection!.target.longitude, gm(296, 27.5), 1e-9);
    // La ruota è al minuto: l'istante corretto, arrotondato, è 4.27.
    const quattroEVentisette = Date.parse('1895-06-22T04:27:00Z');
    expect(Math.abs(Date.parse(suo.chart.time.utc) - quattroEVentisette)).toBeLessThanOrEqual(30_000);
    const cuspide = (n: number) => suo.chart.houses[n - 1]!.longitude;
    // Le cuspidi di Placido della ruota, al grado come le scrive: I 19°49′ Toro,
    // II 16 Gemelli, III 6 Cancro, XI 21 Acquario, XII 27 Pesci.
    vicino(cuspide(1), gm(49, 49), 0.25);
    vicino(cuspide(2), 76, 1);
    vicino(cuspide(3), 96, 1);
    vicino(cuspide(11), 321, 1);
    vicino(cuspide(12), 357, 1);
    // I corpi della ruota: Sole 0°28′ Cancro, Luna 20°50′ Gemelli, Marte 7°05′ Leone.
    const corpo = (id: string) => suo.chart.bodies.find((b) => b.id === id)!.longitude;
    vicino(corpo('sole'), gm(90, 28), 2 / 60);
    vicino(corpo('luna'), gm(80, 50), 3 / 60);
    vicino(corpo('marte'), gm(127, 5), 2 / 60);
  });

  it('rifà la ruota Manson/Parent di p. 290: 3.38 p.m. G.M.T., 36N38 101W20, MC 21°56′ Scorpione', () => {
    // Le ore delle ruote di pp. 286 e 289; Davison non dà le coordinate delle
    // due città, e quelle di Cincinnati e Pasadena ridanno le sue medie.
    const manson = computeNatalChart({
      date: '1934-11-12', time: '16:46', timezone: 'America/New_York', latitude: gm(39, 6), longitude: -gm(84, 31),
    });
    const parent = computeNatalChart({
      date: '1951-02-12', time: '01:59', timezone: 'America/Los_Angeles', latitude: gm(34, 9), longitude: -gm(118, 9),
    });
    // I Medi Cieli delle sue ruote: 21°30′ Capricorno e 22°22′ Vergine.
    const d = computeDavison(colMedioCielo(manson, gm(291, 30)), colMedioCielo(parent, gm(172, 22)));
    vicino(d.place.latitude, gm(36, 38), 1 / 60);
    vicino(d.place.longitude, -gm(101, 20), 1 / 60);
    // Qui il punto medio più vicino all'istante medio è quello in Scorpione, e
    // l'ora si sposta indietro.
    vicino(d.midheavenCorrection!.target.longitude, gm(231, 56), 1 / 60);
    expect(d.midheavenCorrection!.minutes).toBeLessThan(0);
    const treETrentotto = Date.parse('1942-12-28T15:38:00Z');
    expect(Math.abs(Date.parse(d.chart.time.utc) - treETrentotto)).toBeLessThanOrEqual(60_000);
    vicino(d.chart.angles!.ascendant, gm(301, 45), 0.1);
    const corpo = (id: string) => d.chart.bodies.find((b) => b.id === id)!.longitude;
    // Sole 6°17′ Capricorno, Venere 16°29′ Capricorno, Mercurio 21°34′ Capricorno.
    vicino(corpo('sole'), gm(276, 17), 2 / 60);
    vicino(corpo('venere'), gm(286, 29), 2 / 60);
    vicino(corpo('mercurio'), gm(291, 34), 2 / 60);
  });

  it('scrive la figura in tempo medio locale del meridiano medio', () => {
    expect(davison.chart.input.clock).toBe('tempo-medio-locale');
    expect(davison.chart.input.longitude).toBe(davison.place.longitude);
    expect(davison.chart.houseSystem).toBe('placidus');
  });

  it("senza un'ora di nascita dà l'istante medio, senza correzione e senza case", () => {
    const senzaOra = computeNatalChart({
      date: '1896-06-19', timezone: 'UTC', latitude: gm(39, 18), longitude: -gm(76, 38),
    });
    const d = computeDavison(duca, senzaOra);
    expect(d.midheavenCorrection).toBeUndefined();
    expect(d.chart.houses).toHaveLength(0);
    expect(d.chart.time.julianDayUT).toBeCloseTo(d.meanMoment.julianDayUT, 10);
    expect(d.warnings.join(' ')).toMatch(/p\. 245/);
  });

  it('rifiuta lo zodiaco siderale', () => {
    const siderale = computeNatalChart(
      { date: '1894-06-23', time: '22:12', timezone: 'UTC', latitude: gm(51, 32), longitude: -gm(0, 5) },
      { zodiac: 'siderale' },
    );
    expect(() => computeDavison(siderale, duchessa)).toThrow(ChartError);
  });
});
