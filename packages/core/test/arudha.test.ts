import { describe, expect, it } from 'vitest';
import { arudhaOf, bhavaLord, charaDashaYears, computeArudhas, PADA_NAMES } from '../src/arudha.js';
import { computeNatalChart } from '../src/chart.js';
import { ZODIAC_SIGNS } from '../src/constants.js';
import type { BodyId, ZodiacSign } from '../src/types.js';

type Segni = Partial<Record<BodyId, ZodiacSign>>;

describe('il signore dei bhava con due signori, BPHS 29.7 e 46.157-166', () => {
  it("rifà l'esempio di Santhanam, vol. II, p. 556: Rahu con la Luna vince Saturno da solo", () => {
    // Acquario ascendente; Saturno nello Scorpione da solo, Rahu nei Gemelli
    // con la Luna: «Rahu is associated with a planet».
    const segni: Segni = {
      saturno: 'scorpione', 'nodo-nord': 'gemelli', luna: 'gemelli', marte: 'toro',
      mercurio: 'acquario', giove: 'acquario', venere: 'acquario', sole: 'capricorno', 'nodo-sud': 'sagittario',
    };
    expect(bhavaLord('acquario', segni).lord).toBe('nodo-nord');
    expect(bhavaLord('acquario', segni).lordChoice).toContain('46.161-162');
  });

  it("prende quello fuori quando l'altro sta nel segno", () => {
    expect(bhavaLord('acquario', { saturno: 'acquario', 'nodo-nord': 'ariete' }).lord).toBe('nodo-nord');
    expect(bhavaLord('scorpione', { marte: 'leone', 'nodo-sud': 'scorpione' }).lord).toBe('marte');
  });

  it("prende l'esaltato prima di contare i graha", () => {
    // Marte nel Capricorno, la sua esaltazione, da solo; Ketu con due graha.
    const segni: Segni = { marte: 'capricorno', 'nodo-sud': 'toro', sole: 'toro', luna: 'toro' };
    expect(bhavaLord('scorpione', segni).lord).toBe('marte');
  });

  it("conta l'uccha di Rahu nel Toro, da 47.35", () => {
    // Rahu nel Toro da solo, Saturno nei Gemelli con due graha: senza l'uccha
    // dei nodi vincerebbe Saturno per 46.161-162.
    const segni: Segni = { 'nodo-nord': 'toro', saturno: 'gemelli', sole: 'gemelli', luna: 'gemelli' };
    expect(bhavaLord('acquario', segni)).toEqual({
      lord: 'nodo-nord',
      lordChoice: 'Uno dei due nel segno di esaltazione: si prende quello (46.164).',
    });
  });

  it('a pari graha guarda la natura del segno, poi la distanza', () => {
    // Saturno nel Cancro (cardinale), Rahu nella Vergine (mutevole): vince il mutevole.
    expect(bhavaLord('acquario', { saturno: 'cancro', 'nodo-nord': 'vergine' }).lord).toBe('nodo-nord');
  });

  it('a pari segno prende chi dà più anni, contati come nella chara dasha (46.155-156 e 163)', () => {
    // L'Acquario sta nel quarto gruppo di tre segni, pari: si conta
    // all'indietro. Dall'Acquario il Toro è a nove segni, il Leone a sei: nove anni
    // a Saturno, sei a Rahu. Vince Saturno.
    expect(bhavaLord('acquario', { saturno: 'toro', 'nodo-nord': 'leone' })).toMatchObject({
      lord: 'saturno',
      lordChoice: expect.stringContaining('46.163') as string,
    });
    // Lo Scorpione sta nel terzo, dispari: si conta in avanti. Sei anni al
    // Toro, nove al Leone. Vince Ketu.
    expect(bhavaLord('scorpione', { marte: 'toro', 'nodo-sud': 'leone' }).lord).toBe('nodo-sud');
  });

  it("gli anni sono quelli dell'esempio di p. 556: otto dall'Acquario ai Gemelli", () => {
    expect(charaDashaYears('acquario', 'gemelli')).toBe(8);
    // Dalla tavola della stessa pagina, i segni con un signore solo. Il
    // Capricorno no: la tavola dà 5, e Saturno nello Scorpione ne dà 2.
    const tavola: [ZodiacSign, ZodiacSign, number][] = [
      ['pesci', 'acquario', 1], ['ariete', 'toro', 1], ['toro', 'acquario', 9], ['gemelli', 'acquario', 8],
      ['cancro', 'gemelli', 1], ['leone', 'capricorno', 7], ['vergine', 'acquario', 7],
      ['bilancia', 'acquario', 4], ['sagittario', 'acquario', 2],
    ];
    for (const [segno, signore, anni] of tavola) expect(charaDashaYears(segno, signore), segno).toBe(anni);
  });

  it('per gli altri segni non sceglie niente', () => {
    expect(bhavaLord('ariete', { marte: 'toro' })).toEqual({ lord: 'marte' });
  });
});

describe('gli arudha dei dodici bhava', () => {
  it('ridanno la carta di Santhanam, vol. I, p. 295, tranne i tre pada in cui lascia il verso', () => {
    // La «standard nativity» di p. 294: lagna Scorpione, coi segni delle
    // longitudini stampate. I pada da I a XII come li disegna la carta.
    const segni: Segni = {
      sole: 'toro', luna: 'ariete', marte: 'cancro', mercurio: 'ariete', giove: 'cancro', venere: 'ariete',
      saturno: 'gemelli', 'nodo-nord': 'cancro', 'nodo-sud': 'capricorno',
    };
    const carta: ZodiacSign[] = [
      'pesci', 'acquario', 'scorpione', 'bilancia', 'scorpione', 'cancro',
      'pesci', 'acquario', 'capricorno', 'acquario', 'scorpione', 'cancro',
    ];
    const diversi = carta.flatMap((atteso, k) => {
      const bhava = ZODIAC_SIGNS[(7 + k) % 12]!;
      const { lord } = bhavaLord(bhava, segni);
      const pada = arudhaOf(bhava, segni[lord]!);
      return pada === atteso ? [] : [[k + 1, lord, pada]];
    });
    expect(diversi).toEqual([
      // IV, Acquario: la carta conta da Saturno solo (Bilancia). Rahu ha con
      // sé due graha e per 46.161-162 è il più forte.
      [4, 'nodo-nord', 'sagittario'],
      // IX e X, Cancro e Leone: il signore è nel decimo, il conto cade nel
      // settimo, e la carta ce lo lascia; 29.4 vuole il quarto.
      [9, 'luna', 'bilancia'],
      [10, 'sole', 'scorpione'],
    ]);
    // Col solo Saturno il quarto torna.
    expect(arudhaOf('acquario', 'gemelli')).toBe('bilancia');
  });

  it('nel tema di prova', () => {
    const carta = computeNatalChart(
      { date: '1968-03-12', time: '14:30', latitude: 40.8518, longitude: 14.2681, timezone: 'Europe/Rome' },
      { zodiac: 'siderale', houseSystem: 'segni-interi' },
    );
    const arudha = computeArudhas(carta)!;
    expect(arudha.padas.map((p) => p.name)).toEqual(PADA_NAMES);
    // Lagna Cancro con la Luna nel lagna: il pada è il decimo, l'Ariete.
    expect(arudha.padas[0]).toMatchObject({ bhava: 1, sign: 'cancro', lord: 'luna', pada: 'ariete' });
    for (const p of arudha.padas) {
      const signore = carta.bodies.find((b) => b.id === p.lord)!;
      expect(p.pada).toBe(arudhaOf(p.sign, ['ariete', 'toro', 'gemelli', 'cancro', 'leone', 'vergine', 'bilancia',
        'scorpione', 'sagittario', 'capricorno', 'acquario', 'pesci'][Math.floor(signore.longitude / 30)] as ZodiacSign));
      // Il pada non è mai il bhava stesso né il suo settimo.
      expect(p.pada).not.toBe(p.sign);
    }
    // Scorpione (quinto) e Acquario (ottavo) dicono come hanno scelto.
    expect(arudha.padas[4]!.lordChoice).toBeTruthy();
    expect(arudha.padas[7]!.lordChoice).toBeTruthy();
  });

  it('senza ora non ci sono', () => {
    const carta = computeNatalChart(
      { date: '1968-03-12', latitude: 40.8518, longitude: 14.2681, timezone: 'Europe/Rome' },
      { zodiac: 'siderale' },
    );
    expect(computeArudhas(carta)).toBeUndefined();
  });
});
