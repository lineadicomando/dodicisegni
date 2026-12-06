import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { computePrimaryDirections } from '../src/direzioni.js';
import { ChartError } from '../src/errors.js';
import { degreeInSign, signOf } from '../src/math.js';
import type { BirthData, BodyId, NatalChart, PrimaryDirection } from '../src/types.js';

const at = (sign: number, degrees: number, minutes: number): number => sign * 30 + degrees + minutes / 60;
const primi = (gradi: number): number => Math.round(gradi * 60);

const MERCANTE: BirthData = {
  date: '1616-09-29',
  time: '14:24:30',
  clock: 'tempo-vero-locale',
  latitude: 53,
  longitude: -0.1,
  timezone: 'Europe/London',
};

/** Il radix coi valori di Lilly (p. 717): Medio Cielo 14°39' ♏, Ascendente 6°37' ♑, Marte 0°54' ♌. */
function mercanteDiLilly(): NatalChart {
  const moderno = computeNatalChart(MERCANTE, { houseSystem: 'regiomontano' });
  const stampati: Partial<Record<BodyId, number>> = {
    sole: at(6, 6, 37),
    venere: at(6, 6, 54),
    mercurio: at(6, 3, 34),
    luna: at(2, 1, 44),
    saturno: at(1, 9, 2),
    giove: at(8, 21, 55),
    marte: at(4, 0, 54),
  };
  return {
    ...moderno,
    bodies: moderno.bodies.map((body) => {
      const longitude = stampati[body.id];
      return longitude === undefined ? body : { ...body, longitude, sign: signOf(longitude), signDegree: degreeInSign(longitude) };
    }),
    angles: { ...moderno.angles!, ascendant: at(9, 6, 37), midheaven: at(7, 14, 39) },
  };
}

describe('le direzioni primarie di Lilly', () => {
  const direzioni = computePrimaryDirections(mercanteDiLilly());
  const trova = (significatore: PrimaryDirection['significator'], etichetta: string): PrimaryDirection => {
    const d = direzioni.list.find((x) => x.significator === significatore && x.promittor.label === etichetta);
    if (!d) throw new Error(`${significatore}: ${etichetta} assente`);
    return d;
  };

  it('danno al Medio Cielo e all\'Ascendente le ascensioni di Lilly (pp. 515, 709)', () => {
    expect(Math.abs(primi(direzioni.rightAscensionMC) - primi(222 + 10 / 60))).toBeLessThanOrEqual(1);
    expect(Math.abs(primi(direzioni.obliqueAscensionAscendant) - primi(312 + 10 / 60))).toBeLessThanOrEqual(1);
  });

  it('rifanno la tavola del Medio Cielo di p. 515', () => {
    const tavola: Array<[string, number, number]> = [
      ['termine di Venere in scorpione', 222 + 31 / 60, 21 / 60],
      ['termine di Mercurio in scorpione', 229 + 35 / 60, 7 + 25 / 60],
      ['termine di Saturno in scorpione', 235 + 44 / 60, 13 + 34 / 60],
      ['contrantiscion di Marte', 236 + 53 / 60, 14 + 43 / 60],
      ['termine di Giove in sagittario', 237 + 48 / 60, 15 + 38 / 60],
      ['trigono sinistro di Marte', 238 + 45 / 60, 16 + 35 / 60],
    ];
    for (const [etichetta, ascensione, arco] of tavola) {
      const d = trova('medio-cielo', etichetta);
      expect(Math.abs(primi(d.ascension) - primi(ascensione)), etichetta).toBeLessThanOrEqual(2);
      expect(Math.abs(primi(d.arc) - primi(arco)), etichetta).toBeLessThanOrEqual(2);
    }
  });

  it('rifanno le due direzioni dell\'Ascendente di p. 709, nelle tre misure del tempo', () => {
    const termine = trova('ascendente', 'termine di Marte in capricorno');
    const opposizione = trova('ascendente', 'opposizione di Marte');
    // «Oblique ascention belonging to the Terms of ♂ in 20. ♑ is 324 5 … difference is 11 55»
    expect(Math.abs(primi(termine.ascension) - primi(324 + 5 / 60))).toBeLessThanOrEqual(2);
    expect(Math.abs(primi(termine.arc) - primi(11 + 55 / 60))).toBeLessThanOrEqual(2);
    // «The oblique ascention of the ☍ of ♂ is 332 2 … difference 19 52»
    expect(Math.abs(primi(opposizione.arc) - primi(19 + 52 / 60))).toBeLessThanOrEqual(2);

    // Tolomeo: «eleven degrees gives eleven yeers, 55. min. give eleven moneths» (p. 709).
    expect(termine.years.ptolemy).toBeCloseTo(11 + 55 / 60, 1);
    // Naibod: «11. yeers, and 397. dayes, and 38. hours», cioè 12 anni e 33 giorni (p. 714).
    // La misura si prova sull'arco di Lilly: il nostro differisce di un primo e mezzo.
    const annoPerGrado = termine.years.naibod / termine.arc;
    expect(((11 + 55 / 60) * annoPerGrado - 12) * 365).toBeCloseTo(33, 0);
    // Magini col Sole di Lilly, 54' l'anno (p. 710): 13 anni e 88 giorni. Lilly ne stampa 284
    // perché entra coi 42' della riga della tavola invece che coi 13' che restano (p. 712).
    expect(termine.arc / (54 / 60)).toBeCloseTo(13 + 88 / 365, 1);
  });

  it('misurano Magini col moto del Sole del giorno di nascita (p. 710)', () => {
    // Col Sole moderno, 6°43' ♎: la tavola di p. 711 a 7° della Bilancia dà 54'25".
    const moderne = computePrimaryDirections(computeNatalChart(MERCANTE, { houseSystem: 'regiomontano' }));
    expect(Math.abs(moderne.maginusKey * 3600 - (54 * 60 + 25))).toBeLessThan(30);
  });

  it('dirigono solo in avanti e fino all\'arco chiesto', () => {
    const corte = computePrimaryDirections(mercanteDiLilly(), { maxArc: 20 });
    expect(corte.list.length).toBeGreaterThan(0);
    for (const d of corte.list) {
      expect(d.arc).toBeGreaterThanOrEqual(0);
      expect(d.arc).toBeLessThanOrEqual(20);
    }
    expect(corte.list.some((d) => d.promittor.kind === 'cuspide' && d.significator === 'ascendente' && d.promittor.house === 1)).toBe(false);
    expect(corte.note).toContain('circolo di posizione');
  });

  it('vogliono l\'ora di nascita e lo zodiaco tropicale', () => {
    const senza = computeNatalChart({ ...MERCANTE, time: undefined, clock: undefined });
    expect(() => computePrimaryDirections(senza)).toThrow(ChartError);
    expect(() => computePrimaryDirections(senza)).toThrow(/ora di nascita/);
    const siderale = computeNatalChart(MERCANTE, { zodiac: 'siderale' });
    expect(() => computePrimaryDirections(siderale)).toThrow(/tropicale/);
    expect(() => computePrimaryDirections(mercanteDiLilly(), { maxArc: 0 })).toThrow(ChartError);
  });
});
