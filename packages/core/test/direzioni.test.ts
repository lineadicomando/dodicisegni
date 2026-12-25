import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart.js';
import { computePrimaryDirections, primaryDirectionsOfYear } from '../src/direzioni.js';
import { ChartError } from '../src/errors.js';
import { degreeInSign, signedDifference, signOf } from '../src/math.js';
import { lillyFortune } from '../src/promittori.js';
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
    'nodo-nord': at(11, 5, 50),
    'nodo-sud': at(5, 5, 50),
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
    // La prima e la decima sono gli angoli: col radix di Lilly seguono i suoi.
    houses: moderno.houses.map((casa) => {
      const longitude = casa.number === 1 ? at(9, 6, 37) : casa.number === 10 ? at(7, 14, 39) : casa.longitude;
      return { ...casa, longitude, sign: signOf(longitude), signDegree: degreeInSign(longitude) };
    }),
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

  it('rifanno le tavole del Mercante: l\'Ascendente (pp. 517, 767) e il Medio Cielo (pp. 769-770)', () => {
    const tavola: Array<[PrimaryDirection['significator'], string, number]> = [
      ['ascendente', 'antiscion di Giove', 313 + 34 / 60],
      ['ascendente', 'trigono destro di Saturno', 314 + 29 / 60],
      ['ascendente', 'termine di Giove in capricorno', 318 + 10 / 60],
      ['ascendente', 'termine di Marte in capricorno', 324 + 5 / 60],
      ['ascendente', 'termine di Saturno in capricorno', 328 + 38 / 60],
      ['ascendente', 'contrantiscion di Luna', 330 + 14 / 60],
      ['ascendente', 'termine di Saturno in acquario', 331 + 26 / 60],
      ['ascendente', 'opposizione di Marte', 332 + 2 / 60],
      ['ascendente', 'sestile destro di Saturno', 351 + 41 / 60],
      ['ascendente', 'quadrato sinistro di Giove', 356 + 52 / 60],
      ['ascendente', 'antiscion di Sole', 357 + 26 / 60],
      ['ascendente', 'trigono destro di Marte', 20 / 60],
      ['ascendente', 'opposizione di Sole', 2 + 34 / 60],
      ['medio-cielo', 'opposizione di Luna', 239 + 37 / 60],
      ['medio-cielo', 'sestile sinistro di Mercurio', 241 + 32 / 60],
      ['medio-cielo', 'sestile sinistro di Sole', 244 + 44 / 60],
      ['medio-cielo', 'Giove', 261 + 13 / 60],
      ['medio-cielo', 'quadrato sinistro di Mercurio', 273 + 55 / 60],
      ['medio-cielo', 'antiscion di Giove', 278 + 48 / 60],
    ];
    for (const [significatore, etichetta, ascensione] of tavola) {
      const d = trova(significatore, etichetta);
      expect(Math.abs(primi(d.ascension) - primi(ascensione)), etichetta).toBeLessThanOrEqual(2);
    }
  });

  it('dirigono al corpo del Nodo, che non getta raggi (pp. 511, 766)', () => {
    // «Ad ☊ 5 50»: Lilly stampa 350 2 e ne ricava l'arco, 37 52. È uno sbaglio per 350 20: a 3°55'
    // dà 349 30 e a 6°37' 350 40, che tornano, e fra i due 5°50' sta a 350 20.
    const nodo = trova('ascendente', 'Nodo Nord');
    expect(Math.abs(primi(nodo.ascension) - primi(350 + 20 / 60))).toBeLessThanOrEqual(2);
    const suoi = direzioni.list.filter((d) => d.promittor.body?.startsWith('nodo'));
    expect(suoi.every((d) => d.promittor.kind === 'corpo')).toBe(true);
  });

  it('dirigono alla Parte di Fortuna dello speculum, 1°44\' ♍ (p. 509), col corpo solo', () => {
    // Nel Mercante la ⊗ è oltre l'arco massimo dei due angoli: si prova il luogo, e che non entri.
    const radix = mercanteDiLilly();
    const di = (id: BodyId): number => radix.bodies.find((b) => b.id === id)!.longitude;
    expect(primi(lillyFortune(radix.angles!.ascendant, di('luna'), di('sole')))).toBe(primi(at(5, 1, 44)));
    expect(direzioni.list.some((d) => d.promittor.kind === 'fortuna')).toBe(false);
  });

  it('dirigono alla Parte di Fortuna senza inversione di notte (p. 144)', () => {
    // Notte, Luna crescente: Asc + Luna − Sole sta davanti all'Ascendente, l'inversa dietro.
    const notte = computeNatalChart({
      date: '1968-03-05', time: '23:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome',
    });
    expect(notte.sect).toBe('notturna');
    const { list } = computePrimaryDirections(notte);
    const fortune = list.filter((d) => d.promittor.kind === 'fortuna' && d.significator === 'ascendente');
    expect(fortune).toHaveLength(1);
    const di = (id: BodyId): number => notte.bodies.find((b) => b.id === id)!.longitude;
    const attesa = notte.angles!.ascendant + di('luna') - di('sole');
    expect(signedDifference(fortune[0]!.longitude, attesa)).toBeCloseTo(0, 9);
    expect(fortune[0]!.promittor).toEqual({ kind: 'fortuna', label: 'Parte di Fortuna' });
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

describe("le direzioni dell'anno di una rivoluzione", () => {
  const natal = mercanteDiLilly();
  const anno = primaryDirectionsOfYear(natal, 1628);
  const tutte = computePrimaryDirections(natal, { maxArc: 30 });
  const giorno = (iso: string): string => iso.slice(0, 10);

  it("portano l'Ascendente ai termini di Marte di p. 709 nell'anno in cui cade, in ogni misura che ce lo mette", () => {
    // Undici anni e undici mesi con Tolomeo (p. 709): nell'anno che il ritorno del 1627 apre.
    const del1627 = primaryDirectionsOfYear(natal, 1627);
    const termine = del1627.list.find(
      (d) => d.significator === 'ascendente' && d.promittor.label === 'termine di Marte in capricorno',
    );
    expect(termine?.inYear).toContain('ptolemy');
  });

  it("mettono nell'anno solo le direzioni che vi cadono, misura per misura", () => {
    for (const d of anno.list) {
      for (const misura of d.inYear) {
        expect(giorno(d.dates[misura]) >= giorno(anno.start)).toBe(true);
        expect(giorno(d.dates[misura]) <= giorno(anno.end)).toBe(true);
      }
      expect(d.inYear.length + d.inForce.length).toBeGreaterThan(0);
    }
    // E non ne lasciano fuori nessuna.
    for (const d of tutte.list) {
      for (const misura of ['naibod', 'ptolemy', 'maginus', 'placidus'] as const) {
        const dentro = giorno(d.dates[misura]) > giorno(anno.start) && giorno(d.dates[misura]) < giorno(anno.end);
        if (!dentro) continue;
        const riga = anno.list.find((r) => r.significator === d.significator && r.promittor.label === d.promittor.label);
        expect(riga?.inYear).toContain(misura);
      }
    }
  });

  it('danno in forza, per ogni significatore e ogni misura, una direzione sola: l\'ultima prima dell\'anno (p. 720)', () => {
    for (const significator of ['ascendente', 'medio-cielo'] as const) {
      for (const misura of ['naibod', 'ptolemy', 'maginus', 'placidus'] as const) {
        const inForza = anno.list.filter((d) => d.significator === significator && d.inForce.includes(misura));
        expect(inForza).toHaveLength(1);
        const [ultima] = inForza;
        expect(giorno(ultima!.dates[misura]) < giorno(anno.start)).toBe(true);
        const dopo = tutte.list.filter(
          (d) =>
            d.significator === significator &&
            d.years[misura] > ultima!.years[misura] &&
            giorno(d.dates[misura]) < giorno(anno.start),
        );
        expect(dopo).toEqual([]);
      }
    }
  });

  it("vogliono un anno dopo quello di nascita, e l'ora", () => {
    expect(() => primaryDirectionsOfYear(natal, 1616)).toThrow(ChartError);
    const senzaOra = computeNatalChart({ ...MERCANTE, time: undefined }, { houseSystem: 'regiomontano' });
    expect(() => primaryDirectionsOfYear(senzaOra, 1628)).toThrow(/ora di nascita/);
  });
});

describe('le cuspidi come promittori', () => {
  const nascita: BirthData = { date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' };
  const cuspidi = (houseSystem: 'regiomontano' | 'equale' | 'segni-interi') => {
    const natal = computeNatalChart(nascita, { houseSystem });
    const trovate = (s: string) =>
      computePrimaryDirections(natal, { maxArc: 180 }).list.flatMap((d) =>
        d.significator === s && d.promittor.kind === 'cuspide' ? [d] : [],
      );
    return { natal, asc: trovate('ascendente'), mc: trovate('medio-cielo') };
  };

  it("escludono l'angolo su cui stanno, e nessun'altra: con le case uguali la decima si incontra", () => {
    for (const sistema of ['regiomontano', 'equale', 'segni-interi'] as const) {
      const { natal, asc, mc } = cuspidi(sistema);
      expect(asc.every((d) => Math.abs(d.longitude - natal.angles!.ascendant) > 1e-6)).toBe(true);
      expect(mc.every((d) => Math.abs(d.longitude - natal.angles!.midheaven) > 1e-6)).toBe(true);
    }
    const numeri = (l: PrimaryDirection[]) => l.map((d) => (d.promittor.kind === 'cuspide' ? d.promittor.house : 0));
    expect(numeri(cuspidi('regiomontano').mc)).not.toContain(10);
    // La decima è davanti o dietro al Medio Cielo secondo l'ora: fra le ventiquattro, davanti a qualcuna.
    const conDecima = Array.from({ length: 24 }, (_, ora) => {
      const natal = computeNatalChart({ ...nascita, time: `${String(ora).padStart(2, '0')}:00` }, { houseSystem: 'equale' });
      return numeri(
        computePrimaryDirections(natal, { maxArc: 180 }).list.filter((d) => d.significator === 'medio-cielo'),
      ).includes(10);
    });
    expect(conDecima).toContain(true);
  });
});

describe('le direzioni oltre il circolo polare (voce 94)', () => {
  const RAD = Math.PI / 180;

  it.each([69.65, -69.65])('dirigono i cardini della figura, a %f° ogni ora', (latitude) => {
    let rovesciate = 0;
    for (let ora = 0; ora < 24; ora += 1) {
      const tema = computeNatalChart(
        { date: '1970-06-10', time: `${String(ora).padStart(2, '0')}:00`, timezone: 'Europe/Oslo', latitude, longitude: 18.95 },
        { houseSystem: 'regiomontano' },
      );
      const d = computePrimaryDirections(tema);
      const eps = d.obliquity * RAD;
      const retta = (lon: number): number => Math.atan2(Math.sin(lon * RAD) * Math.cos(eps), Math.cos(lon * RAD)) / RAD;
      const { ascendant, midheaven } = tema.angles!;
      const declinazione = Math.asin(Math.sin(eps) * Math.sin(ascendant * RAD));
      const obliqua = retta(ascendant) - Math.asin(Math.tan(latitude * RAD) * Math.tan(declinazione)) / RAD;

      expect(Math.abs(signedDifference(d.rightAscensionMC, retta(midheaven))), `MC ${ora}`).toBeLessThan(0.01);
      expect(Math.abs(signedDifference(d.obliqueAscensionAscendant, obliqua)), `Asc ${ora}`).toBeLessThan(0.1);

      const avviso = d.warnings.some((w) => w.includes("l'opposto di quello che culmina"));
      expect(avviso).toBe(tema.warnings.some((w) => w.includes('rovescia le case')));
      if (avviso) rovesciate += 1;
    }
    expect(rovesciate).toBe(4);
  });
});
