import { describe, expect, it } from 'vitest';
import { findSignCourse } from '../src/corso.js';
import { findElectionHours } from '../src/election.js';
import { ChartError } from '../src/errors.js';
import { resolveTime } from '../src/time.js';

const ROMA = { latitude: 41.9028, longitude: 12.4964 };

function istante(date: string, time: string): number {
  return resolveTime({ date, time, timezone: 'Europe/Rome' }).time.julianDayUT;
}

describe('findSignCourse', () => {
  // La sera del 27 ottobre 2026 la Luna è nel Toro: l'ultimo aspetto è il
  // quadrato a Giove delle 15:51, e alle 02:02 entra nei Gemelli.
  const corso = findSignCourse(istante('2026-10-27', '22:15'), 'luna', { timezone: 'Europe/Rome' });

  it('chiude la sequenza col cambio di segno', () => {
    expect(corso.sign).toBe('toro');
    const ultimo = corso.events.at(-1);
    expect(ultimo).toMatchObject({ kind: 'ingresso', sign: 'gemelli', from: 'toro', retrograde: false });
    expect(ultimo?.local).toBe('2026-10-28T02:02+01:00');
  });

  it("dice da che cosa il corpo si sta separando", () => {
    expect(corso.lastPerfected).toMatchObject({ kind: 'aspetto', with: 'giove', aspect: 'quadrato' });
    expect(corso.lastPerfected?.local).toBe('2026-10-27T15:51+01:00');
    expect(corso.entered! < corso.lastPerfected!.exact).toBe(true);
  });

  it('mette gli eventi in ordine, tutti dopo l istante', () => {
    const lunaPiena = findSignCourse(istante('2026-10-25', '12:00'), 'luna');
    const istanti = lunaPiena.events.map((event) => event.exact);
    expect(istanti).toEqual([...istanti].sort());
    expect(istanti.every((exact) => exact > lunaPiena.at)).toBe(true);
    expect(lunaPiena.events.filter((event) => event.kind === 'aspetto').length).toBeGreaterThan(0);
  });

  it('dà la Luna vuota moderna come il calendario elettivo', () => {
    // Lo stesso criterio, calcolato in due modi: il vuoto del calendario va
    // dall'ultimo aspetto all'ingresso, e il corso lo deve dire vuoto dentro
    // quel tratto e non vuoto prima.
    const { voids } = findElectionHours({ from: '2026-10-26', to: '2026-10-31', timezone: 'Europe/Rome' }, ROMA);
    expect(voids.length).toBeGreaterThan(1);
    for (const vuoto of voids) {
      const start = Date.parse(vuoto.start) / 86_400_000 + 2440587.5;
      const end = Date.parse(vuoto.end) / 86_400_000 + 2440587.5;
      const dentro = findSignCourse((start + end) / 2, 'luna');
      expect(dentro.voids.find((v) => v.school === 'moderno')?.void).toBe(true);
      expect(dentro.lastPerfected).toMatchObject({ with: vuoto.lastAspect?.body, aspect: vuoto.lastAspect?.aspect });
      const prima = findSignCourse(start - 1 / 24, 'luna');
      expect(prima.voids.find((v) => v.school === 'moderno')?.void).toBe(false);
    }
  });

  it('separa la Luna vuota di Lilly da quella moderna', () => {
    // Per la moderna è vuota fino ai Gemelli. Per Lilly smette quando entra
    // nell'orbita del sestile a Saturno, che si perfeziona nel segno dopo: alle
    // 22:15 non c'è ancora, all'una sì.
    const [moderno, lilly] = corso.voids;
    expect(moderno).toMatchObject({ school: 'moderno', void: true });
    expect(lilly).toMatchObject({ school: 'lilly', void: true });
    expect(lilly?.applyingNow).toBeUndefined();
    expect(lilly?.applyingAtExit).toMatchObject({ with: 'saturno', aspect: 'sestile' });
    expect(lilly?.source).toMatch(/p\. 112/);

    const dopo = findSignCourse(istante('2026-10-28', '01:00'), 'luna').voids;
    expect(dopo[0]?.void).toBe(true);
    expect(dopo[1]).toMatchObject({ void: false, applyingNow: { with: 'saturno', aspect: 'sestile' } });
    expect(dopo[1]!.applyingNow!.orb).toBeLessThanOrEqual((12.5 + 10) / 2);
  });

  it('porta le stazioni di un pianeta lento', () => {
    // Saturno nell'Ariete si ferma l'11 dicembre 2026 e torna diretto.
    const saturno = findSignCourse(istante('2026-10-27', '22:15'), 'saturno', { bodies: ['sole'] });
    const stazioni = saturno.events.filter((event) => event.kind === 'stazione');
    expect(stazioni.map((event) => (event.kind === 'stazione' ? event.direction : ''))).toContain('diretta');
    expect(saturno.events.every((event) => event.kind !== 'aspetto' || event.with === 'sole')).toBe(true);
  });

  it('rifiuta un corpo che non conosce', () => {
    expect(() => findSignCourse(istante('2026-10-27', '22:15'), 'vulcano' as never)).toThrow(ChartError);
  });
});

describe('chi si avvicina, nel corso di un pianeta lento', () => {
  // Il 10 gennaio 2026 Saturno è diretto nei Pesci: ogni incontro del suo
  // corso con la Luna è la Luna che arriva, non Saturno.
  const saturno = findSignCourse(istante('2026-01-10', '12:00'), 'saturno', {
    timezone: 'Europe/Rome',
    until: istante('2026-02-09', '12:00'),
  });
  const conLaLuna = saturno.events.filter((e) => e.kind === 'aspetto' && e.with === 'luna');

  it('dice che a muoversi è la Luna', () => {
    expect(conLaLuna.length).toBeGreaterThan(0);
    for (const e of conLaLuna) expect(e.kind === 'aspetto' && e.approaching).toEqual(['other']);
  });

  it('dice tutti e due quando uno è retrogrado e si vengono incontro', () => {
    // Il 10 gennaio Giove è retrogrado nel Cancro e la Luna va al quadrato.
    const luna = findSignCourse(istante('2026-01-10', '12:00'), 'luna', { timezone: 'Europe/Rome' });
    const giove = luna.events.find((e) => e.kind === 'aspetto' && e.with === 'giove');
    expect(giove).toMatchObject({ aspect: 'quadrato', retrograde: { other: true }, approaching: ['body', 'other'] });
  });
});

describe('un istante che cade nel minuto di un evento', () => {
  const giorno = (iso: string): number => Date.parse(iso) / 86_400_000 + 2440587.5;

  it('sta nel segno in cui il corpo è, anche chiesto al minuto dell ingresso', () => {
    // Gli ingressi del corso sono al minuto: ricopiarne uno è la domanda più
    // naturale, e la Luna può essere ancora di qua o già di là.
    let istante_ = istante('2026-01-01', '01:00');
    for (let i = 0; i < 13; i += 1) {
      const ingresso = findSignCourse(istante_, 'luna').events.at(-1)!;
      const corso = findSignCourse(giorno(ingresso.exact), 'luna');
      expect(corso.events.at(-1)).toMatchObject({ kind: 'ingresso', from: corso.sign });
      if (corso.signDegree > 15) expect(corso.events.at(-1)?.exact).toBe(ingresso.exact);
      else expect(corso.entered).toBe(ingresso.exact);
      istante_ = giorno(ingresso.exact) + 0.5;
    }
  });

  it('tiene fra gli eventi l aspetto che si perfeziona in quel minuto', () => {
    const { lastPerfected } = findSignCourse(istante('2026-10-27', '22:15'), 'luna');
    const corso = findSignCourse(giorno(lastPerfected!.exact), 'luna');
    expect(corso.events[0]).toEqual(lastPerfected);
    expect(corso.separations).not.toContainEqual(lastPerfected);
  });
});

describe('la vuota di Lilly e chi applica a chi (p. 108)', () => {
  const lillyDi = (quando: number, corpo: 'sole' | 'saturno' | 'luna', bodies?: never[]) =>
    findSignCourse(quando, corpo, bodies ? { bodies } : {}).voids.find((v) => v.school === 'lilly')!;

  it('non conta come applicazione del Sole le Lune che gli passano', () => {
    // Nell'agosto 2025 il Sole nel Leone è raggiunto quattro volte dalla Luna,
    // e lui non raggiunge nessuno di più pesante.
    const corso = findSignCourse(istante('2025-08-05', '12:00'), 'sole');
    const aspetti = corso.events.filter((e) => e.kind === 'aspetto');
    expect(aspetti.map((e) => e.kind === 'aspetto' && e.with)).toEqual(['luna', 'luna', 'luna', 'luna']);
    const lilly = corso.voids.find((v) => v.school === 'lilly')!;
    expect(lilly.void).toBe(true);
    expect(lilly.applyingAtExit).toBeUndefined();
    expect(lilly.rule).toMatch(/p\. 108/);
  });

  it('guarda i sette e solo i sette, qualunque corpo si nomini', () => {
    for (let i = 0; i < 30; i += 1) {
      const quando = istante('2026-10-01', '00:00') + i;
      const verdetto = lillyDi(quando, 'luna');
      expect(lillyDi(quando, 'luna', ['sole'] as never[])).toEqual(verdetto);
      expect(lillyDi(quando, 'luna', ['urano', 'nettuno', 'plutone'] as never[])).toEqual(verdetto);
    }
  });
});

describe('gli esempi di Lilly', () => {
  const vuota = (date: string, time: string) => {
    const { time: t } = resolveTime({ date, time, timezone: 'UTC' });
    const corso = findSignCourse(t.julianDayUT, 'luna');
    return { corso, moderno: corso.voids[0]!, lilly: corso.voids[1]! };
  };

  it('p. 385: la Luna che esce applicando al Sole non è vuota', () => {
    // «16. June 1646», ☽ 28 ♐ e ☉ 5 ♋: «applying to ☍ of ☉».
    const { moderno, lilly } = vuota('1646-06-27', '07:26');
    expect(moderno.void).toBe(true);
    expect(lilly).toMatchObject({ void: false, applyingNow: { with: 'sole', aspect: 'opposizione' } });
  });

  it('p. 439: è vuota prima dei quadrati dello stesso segno', () => {
    // «11 march 1646/7», «☽ a ☍ ♀ ad vac ad □ ♂ et ♃»: p. 440, «going to be
    // vacua cursus, afterwards she squares with ♂, then with ♃».
    const { corso, moderno, lilly } = vuota('1647-03-21', '16:45');
    const dopo = corso.events.flatMap((e) => (e.kind === 'aspetto' ? [`${e.aspect} ${e.with}`] : []));
    expect(dopo).toEqual(['quadrato marte', 'quadrato giove']);
    expect(moderno.void).toBe(false);
    expect(lilly.void).toBe(true);
    expect(lilly.applyingNow).toBeUndefined();
  });

  it('a pp. 165 e 399 il verdetto non è quello che Lilly scrive', () => {
    // A p. 165 chiama vuota una Luna a quattro gradi dal trigono a Saturno, a
    // p. 399 non scrive «vac» dove niente è in orbita: nessuna lettura li tiene
    // tutti (`docs/decisioni.md`, *L'oraria*).
    expect(vuota('1647-03-19', '10:15').lilly).toMatchObject({ void: false, applyingNow: { with: 'saturno' } });
    expect(vuota('1644-04-08', '10:12').lilly.void).toBe(true);
  });

  it('nelle altre figure del libro non è vuota, e Lilly non la dice vuota', () => {
    for (const [date, time] of [
      ['1646-01-16', '13:30'], // p. 35
      ['1634-07-26', '11:00'], // p. 177
      ['1643-04-21', '16:31'], // p. 200
      ['1634-04-10', '18:00'], // p. 219
      ['1645-04-17', '14:15'], // p. 240
      ['1645-05-18', '18:15'], // p. 286
      ['1644-08-16', '20:24'], // p. 437
    ] as const) {
      expect(vuota(date, time).lilly.void, date).toBe(false);
    }
  });
});
