import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import {
  antisci,
  arcoAlCircolo,
  circoloDegliAspetti,
  circoloDelPianeta,
  circoloDiPosizione,
  equatoriali,
  luogoRaggiunto,
  raggio,
} from '../src/morin-cielo.js';
import { computeMorinDirections, MORIN_NAIBOD } from '../src/direzioni-morin.js';
import { MORIN_DAILY_KEY } from '../src/revolutive-morin.js';
import { computeReturn } from '../src/rivoluzioni.js';
import { computeBodies, initEphemeris } from '../src/ephemeris.js';
import { normalize360 } from '../src/math.js';
import type { BirthData } from '../src/types.js';

/** Gradi e primi del libro. */
const g = (gradi: number, minuti = 0): number => gradi + minuti / 60;
/** Lo scarto fra due angoli, in primi. */
const scarto = (a: number, b: number): number => Math.abs(((((a - b) % 360) + 540) % 360) - 180) * 60;
/** L'obliquità del libro (XVI, p. 368). */
const OBLIQUITA = 23.5;

const MILANO: BirthData = {
  date: '1980-05-14',
  time: '08:20',
  latitude: 45.4643,
  longitude: 9.1895,
  timezone: 'Europe/Rome',
};

describe('il circolo di posizione di Morin (XXII, pp. 546-548)', () => {
  const ariete = equatoriali(0, 0, OBLIQUITA);
  const gemelli = equatoriali(60, 0, OBLIQUITA);
  const arco = (ramc: number): number =>
    arcoAlCircolo(gemelli, circoloDiPosizione(ariete, ramc, 31), ramc, 31)!;

  it('dirige 0° Ariete a 0° Gemelli dai tre luoghi di Tolomeo, coi numeri di Regiomontano', () => {
    expect(scarto(arco(270), g(45, 2)), "all'Ascendente").toBeLessThan(1);
    expect(scarto(arco(0), g(57, 48)), 'al Medio Cielo').toBeLessThan(1);
    const ramc = equatoriali(48, 0, OBLIQUITA).ascension;
    expect(scarto(ramc, g(45, 31))).toBeLessThan(1);
    expect(scarto(circoloDiPosizione(ariete, ramc, 31).pole, g(23, 12))).toBeLessThan(1);
    // Il libro dà 66°52' con le tavole di Regiomontano e 66°53' con quelle di Magini.
    expect(scarto(arco(ramc), g(66, 52.5)), 'nella metà che scende').toBeLessThan(1);
  });

  it("rifà la conversa di Giove: dopo 30°26' è a 25° del Leone", () => {
    const giove = equatoriali(g(177, 10), g(1, 35), OBLIQUITA);
    const ramc = g(148, 39);
    expect(scarto(giove.ascension, g(178, 1))).toBeLessThan(2);
    const promittore = equatoriali(120 + 25, 0, OBLIQUITA);
    const conversa = arcoAlCircolo(giove, circoloDiPosizione(promittore, ramc, 49), ramc, 49)!;
    // «ferè in 25 gradu ♌».
    expect(scarto(conversa, g(30, 26))).toBeLessThan(10);
  });

  it('porta un punto sul circolo: dopo il moto il punto vi sta', () => {
    for (const phi of [-52, -10, 0, 35, 60, 72]) {
      for (let lon = 5; lon < 360; lon += 35) {
        for (const lat of [-5, 0, 6]) {
          const ramc = 100;
          const circolo = circoloDiPosizione(equatoriali(lon, lat, OBLIQUITA), ramc, phi);
          const mobile = equatoriali(lon + 77, -lat, OBLIQUITA);
          const mosso = arcoAlCircolo(mobile, circolo, ramc, phi);
          if (mosso === undefined) continue;
          const arrivato = { ...mobile, ascension: normalize360(mobile.ascension - mosso) };
          expect(scarto(circoloDiPosizione(arrivato, ramc, phi).angle, circolo.angle), `${phi} ${lon} ${lat}`).toBeLessThan(0.01);
        }
      }
    }
  });
});

describe('il circolo degli aspetti (XVI, pp. 358-359; XXII, pp. 552-553)', () => {
  it('rifà i raggi di Venere del 22 maggio 1647', () => {
    const circolo = circoloDegliAspetti(g(85, 15), g(1, 10), g(1, 47), true);
    expect(scarto(circolo.node, g(44, 24))).toBeLessThan(2);
    expect(scarto(circolo.argument, g(40, 52))).toBeLessThan(2);
    for (const [gradi, longitudine, latitudine] of [
      [30, g(115, 8), g(1, 41)],
      [90, g(175, 9), g(1, 21)],
      [150, g(235, 10), -g(0, 20)],
    ] as const) {
      const luogo = raggio(circolo, gradi);
      expect(scarto(luogo.longitude, longitudine), `${gradi}`).toBeLessThan(10);
      expect(scarto(luogo.latitude, latitudine), `${gradi}`).toBeLessThan(1.5);
    }
  });

  it('rifà i raggi di Marte del 4 novembre 1648, e i destri di fronte ai sinistri', () => {
    const circolo = circoloDegliAspetti(g(144, 16), g(1, 44), g(4, 15), true);
    expect(scarto(circolo.node, g(120, 14))).toBeLessThan(1.5);
    for (const [gradi, longitudine, latitudine] of [
      [30, g(174, 15), g(3, 26)],
      [60, g(204, 18), g(4, 14)],
      [90, g(234, 22), g(3, 53)],
      [120, g(264, 23), g(2, 30)],
    ] as const) {
      const luogo = raggio(circolo, gradi);
      expect(scarto(luogo.longitude, longitudine), `${gradi}`).toBeLessThan(2);
      expect(scarto(luogo.latitude, latitudine), `${gradi}`).toBeLessThan(1.5);
      const destro = raggio(circolo, gradi - 180);
      expect(scarto(destro.longitude, luogo.longitude + 180)).toBeLessThan(1e-6);
      expect(destro.latitude).toBeCloseTo(-luogo.latitude, 9);
    }
  });

  it('scarta dalle longitudini di p. 359 quanto le latitudini arrotondate al primo', () => {
    // Morin risale dalla latitudine all'arco d'eclittica con le tangenti, che lì sono quasi piatte: da 1°41'
    // ricava 70°44', dove l'arco esatto è 70°51'.
    const t = (x: number): number => Math.tan((x * Math.PI) / 180);
    expect(scarto((Math.asin(t(g(1, 41)) / t(g(1, 47))) * 180) / Math.PI, g(70, 44))).toBeLessThan(1.5);
  });

  it('mette il nodo indietro prima della massima e avanti dopo, a nord e a sud', () => {
    for (const latitudine of [2, -2]) {
      for (const prima of [true, false]) {
        const circolo = circoloDegliAspetti(100, latitudine, 3, prima);
        const pianeta = raggio(circolo, 0);
        expect(pianeta.longitude).toBeCloseTo(100, 9);
        expect(pianeta.latitude).toBeCloseTo(latitudine, 9);
        // Andando avanti la latitudine cresce, in valore, prima della massima.
        expect(Math.abs(raggio(circolo, 1).latitude) > 2).toBe(prima);
      }
    }
  });

  it('trova dalle effemeridi la latitudine massima che Morin dà a Marte e a Venere', () => {
    const contesto = initEphemeris();
    // Mezzogiorno di Parigi, calendario gregoriano.
    const marte = computeBodies(2323288, ['marte'], contesto).bodies[0]!;
    expect(scarto(marte.longitude, g(144, 16))).toBeLessThan(30);
    expect(scarto(circoloDelPianeta(marte, 2323288, contesto).inclination, g(4, 15))).toBeLessThan(15);
  });

  it('fa passare per la Luna il circolo della sua orbita', () => {
    const contesto = initEphemeris();
    for (let giorno = 0; giorno < 28; giorno += 1.7) {
      const luna = computeBodies(2451545 + giorno, ['luna'], contesto).bodies[0]!;
      const circolo = circoloDelPianeta(luna, 2451545 + giorno, contesto);
      const qui = raggio(circolo, 0);
      expect(scarto(qui.longitude, luna.longitude), `${giorno}`).toBeLessThan(0.01);
      expect(scarto(qui.latitude, luna.latitude), `${giorno}`).toBeLessThan(0.01);
      expect(circolo.inclination).toBeGreaterThan(4.9);
      expect(circolo.inclination).toBeLessThan(5.4);
    }
  });
});

describe('gli antisci di Morin (XVI, p. 368)', () => {
  it("sono i due punti dell'eclittica con la declinazione del pianeta", () => {
    // Un luogo con declinazione 13°53' boreale: 7° Toro e 23° Leone.
    let latitudine = 0;
    for (let i = 0; i < 60; i += 1) {
      latitudine += g(13, 53) - equatoriali(20, latitudine, OBLIQUITA).declination;
    }
    const [uno, due] = antisci(20, latitudine, OBLIQUITA);
    expect(scarto(uno!, 37)).toBeLessThan(2);
    expect(scarto(due!, 143)).toBeLessThan(2);
  });

  it('sono uno senza latitudine, e nessuno oltre i tropici', () => {
    expect(antisci(20, 0, OBLIQUITA)).toEqual([160]);
    expect(antisci(90, 4, OBLIQUITA)).toEqual([]);
  });
});

describe("le direzioni di Morin dell'anno", () => {
  const tema = computeNatalChart(MILANO);
  const direzioni = computeMorinDirections(tema, 2026);

  it('usano la tavola di Naibod di p. 566', () => {
    expect(scarto(30 * MORIN_NAIBOD, 29 + 34 / 60 + 10 / 3600)).toBeLessThan(0.02);
    expect(scarto(80 * MORIN_NAIBOD, 78 + 51 / 60 + 7 / 3600)).toBeLessThan(0.02);
  });

  it("cadono nell'anno, in ordine, coi termini di Morin e non quelli di Lilly", () => {
    expect(direzioni.list.length).toBeGreaterThan(5);
    let prima = -1;
    for (const d of direzioni.list) {
      expect(d.arc).toBeGreaterThan(prima - 1e-6);
      prima = d.arc;
      expect(d.date >= direzioni.start && d.date < direzioni.end, d.date).toBe(true);
    }
  });

  it('non dipendono dal sistema di case del tema: le cuspidi sono di Regiomontano', () => {
    const altro = computeMorinDirections(computeNatalChart(MILANO, { houseSystem: 'regiomontano' }), 2026);
    expect(altro.list).toEqual(direzioni.list);
  });

  it("all'Ascendente e al Medio Cielo senza latitudine danno gli archi di Lilly", async () => {
    const { computePrimaryDirections } = await import('../src/direzioni.js');
    const lilly = computePrimaryDirections(tema, { maxArc: 90 }).list;
    let confrontate = 0;
    for (let anno = 1980; anno < 2060; anno += 8) {
      for (const d of computeMorinDirections(tema, anno).list) {
        if (d.motion !== 'diretta' || d.latitude === 'con' || d.promittor.kind !== 'corpo') continue;
        if (d.significator.label !== 'Ascendente' && d.significator.label !== 'Medio Cielo') continue;
        const significator = d.significator.label === 'Ascendente' ? 'ascendente' : 'medio-cielo';
        const sua = lilly.find((x) => x.significator === significator && x.promittor.label === d.promittor.label)!;
        expect(scarto(sua.arc, d.arc), d.promittor.label).toBeLessThan(0.5);
        confrontate += 1;
      }
    }
    expect(confrontate).toBeGreaterThan(0);
  });

  it("vogliono l'ora e un anno dalla nascita in poi", () => {
    const { time: _ora, ...senzaOra } = MILANO;
    expect(() => computeMorinDirections(computeNatalChart(senzaOra), 2026)).toThrow(/ora di nascita/);
    expect(() => computeMorinDirections(tema, 1979)).toThrow(/anno intero/);
  });
});

describe('le direzioni delle rivoluzioni (XXIII, capp. XV-XVI)', () => {
  const luogo = (longitude: number, ramc: number, arc: number): number => {
    const cielo = { ramc, latitude: 50, obliquity: OBLIQUITA };
    return luogoRaggiunto(circoloDiPosizione(equatoriali(longitude, 0, OBLIQUITA), ramc, 50), arc, cielo);
  };

  it('contano i giorni con le tavole di pp. 653 e 657', () => {
    expect(scarto(90 * MORIN_DAILY_KEY.solare, g(88, 46))).toBeLessThan(5);
    expect(scarto(20 * MORIN_DAILY_KEY.lunare, 263 + 31 / 60 + 40 / 3600)).toBeLessThan(0.1);
    // 22 giorni e 21 ore, «301 gradus 25′».
    expect(scarto((22 + 21 / 24) * MORIN_DAILY_KEY.lunare, g(301, 25))).toBeLessThan(1);
    // 333 giorni e 3 ore, «328 grad. 35′»: la tavola solare, arrotondata, è avanti di un quarto di grado.
    expect(scarto((333 + 3 / 24) * MORIN_DAILY_KEY.solare, g(328, 35))).toBeLessThan(16);
  });

  it("portano a 14° Scorpione e a 28° Leone gli angoli della lunare di Gustavo Adolfo (pp. 660-661)", () => {
    // Ascensione obliqua dell'Ascendente 299°20', retta del Medio Cielo 209°20', latitudine 50 (p. 635).
    const ramc = g(209, 20);
    const cielo = { ramc, latitude: 50, obliquity: OBLIQUITA };
    const ascendente = luogoRaggiunto({ pole: 50, ascension: ramc + 90, angle: 90 }, 0, cielo);
    const medio = luogoRaggiunto({ pole: 0, ascension: ramc, angle: 0 }, 0, cielo);
    expect(scarto(luogo(ascendente, ramc, g(301, 25)), 224)).toBeLessThan(60);
    expect(scarto(luogo(medio, ramc, g(301, 25)), 148)).toBeLessThan(60);
    // Al contrario: dal Medio Cielo a 28° Leone, 300°51'.
    const leone = arcoAlCircolo(
      equatoriali(148, 0, OBLIQUITA),
      circoloDiPosizione(equatoriali(medio, 0, OBLIQUITA), ramc, 50),
      ramc,
      50,
    )!;
    expect(scarto(leone, g(300, 51))).toBeLessThan(2);
  });

  it("portano gli angoli della solare a 14° Scorpione e all'ultimo grado del Leone", () => {
    const ramc = g(183, 41);
    const cielo = { ramc, latitude: 50, obliquity: OBLIQUITA };
    expect(scarto(luogoRaggiunto({ pole: 50, ascension: ramc + 90, angle: 90 }, g(328, 35), cielo), 224)).toBeLessThan(60);
    expect(scarto(luogoRaggiunto({ pole: 0, ascension: ramc, angle: 0 }, g(328, 35), cielo), 150)).toBeLessThan(30);
  });

  it('il luogo raggiunto e l\'arco sono la stessa cosa, nei due versi', () => {
    for (const phi of [-40, 0, 45, 60]) {
      const cielo = { ramc: 77, latitude: phi, obliquity: OBLIQUITA };
      for (let da = 3; da < 360; da += 40) {
        const circolo = circoloDiPosizione(equatoriali(da, 2, OBLIQUITA), 77, phi);
        for (let a = 11; a < 360; a += 50) {
          const arco = arcoAlCircolo(equatoriali(a, 0, OBLIQUITA), circolo, 77, phi)!;
          expect(scarto(luogoRaggiunto(circolo, arco, cielo), a), `${phi} ${da} ${a}`).toBeLessThan(0.01);
        }
      }
    }
  });

  const tema = computeNatalChart(MILANO);
  const quando = { date: '2026-12-25', time: '12:00', timezone: 'Europe/Rome' };

  it('danno i luoghi di nove significatori e le direzioni del giorno, a radix e rivoluzione', () => {
    for (const richiesta of [
      { kind: 'solare', year: 2026 },
      { kind: 'lunare', from: '2026-12-01' },
    ] as const) {
      const direzioni = computeReturn(tema, { ...richiesta, school: 'morin', directionsAt: quando }).morin!.directions!;
      expect(direzioni.places).toHaveLength(9);
      expect(direzioni.list.length).toBeGreaterThan(0);
      expect(new Set(direzioni.list.map((d) => d.date.slice(0, 10)))).toEqual(new Set(['2026-12-25']));
    }
  });

  it('vogliono Morin e un istante dentro la rivoluzione', () => {
    expect(() => computeReturn(tema, { kind: 'solare', year: 2026, directionsAt: quando })).toThrow(/scuola morin/);
    expect(() =>
      computeReturn(tema, { kind: 'solare', year: 2024, school: 'morin', directionsAt: quando }),
    ).toThrow(/fino alla seguente/);
  });
});
