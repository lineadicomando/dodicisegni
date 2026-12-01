import { computeHoraryLilly, computeNatalChart } from '@dodicisegni/core';
import { Resvg } from '@resvg/resvg-js';
import { describe, expect, it } from 'vitest';
import {
  cartiglioLuna,
  figuraNatale,
  figuraOraria,
  gradiFigura,
  zonaLibera,
  type CartaFigura,
  type CasaFigura,
  type CorsoFigura,
  type Figura,
  type OrariaFigura,
} from '../src/figura.js';
import { figuraSvg, larghezzaVoce } from '../src/figura-svg.js';
import { figuraPng } from '../src/png.js';
import { SCURA } from '../src/palette.js';
import { distanzaDalBordo } from '../src/quadro.js';
import type { BodyId, ZodiacSign } from '../src/types.js';

const SEGNI = '♈♉♊♋♌♍♎♏♐♑♒♓';
/** «19 ♒ 0» come lo stampa Lilly, in longitudine. */
const in_ = (segno: string, gradi: number, primi = 0): number => SEGNI.indexOf(segno) * 30 + gradi + primi / 60;

function carta(meta: readonly number[], corpi: Partial<Record<BodyId, number>>, fortuna?: number, r: BodyId[] = []): CartaFigura {
  return {
    input: { date: '1646-01-16', time: '13:30' },
    houses: [...meta, ...meta.map((x) => (x + 180) % 360)].map((longitude, i) => ({ number: i + 1, longitude })),
    bodies: Object.entries(corpi).map(([id, longitude]) => ({
      id: id as BodyId,
      name: id,
      longitude,
      retrograde: r.includes(id as BodyId),
      sign: 'ariete' as ZodiacSign,
      signDegree: longitude % 30,
    })),
    dignities: { lilly: { conditions: fortuna === undefined ? {} : { partOfFortune: { longitude: fortuna } } } },
  };
}

const casa = (f: Figura, n: number): CasaFigura => f.case[n - 1]!;
const dentro = (f: Figura, n: number): string[] => casa(f, n).voci.map((v) => v.id);

describe('le figure stampate di Lilly, cella per cella', () => {
  it('p. 35: le cuspidi, i pianeti e il segno intercettato', () => {
    // Cuspidi da I a VI: le prime tre stampate, le altre opposte a X, XI e XII.
    const f = figuraNatale({
      ...carta(
        [in_('♊', 25, 21), in_('♋', 17, 10), in_('♌', 2, 22), in_('♌', 19), in_('♍', 17, 6), in_('♏', 11, 37)],
        {
          saturno: in_('♈', 27, 58),
          giove: in_('♊', 27, 40),
          marte: in_('♑', 13, 55),
          sole: in_('♑', 26, 39),
          luna: in_('♑', 20, 54),
          venere: in_('♓', 10, 53),
          mercurio: in_('♒', 13, 18),
          'nodo-sud': in_('♒', 11, 10),
          'nodo-nord': in_('♌', 11, 10),
        },
        undefined,
        ['giove', 'nodo-nord', 'nodo-sud'],
      ),
      input: { date: '1646-01-16', time: '13:30', latitude: 51.5 },
    });

    expect(casa(f, 10).cuspide).toMatchObject({ sign: 'acquario', gradi: '19°00′' });
    expect(casa(f, 1).cuspide).toMatchObject({ sign: 'gemelli', gradi: '25°21′' });
    expect(casa(f, 12).cuspide).toMatchObject({ sign: 'toro', gradi: '11°37′' });
    expect(dentro(f, 1)).toEqual(['giove']);
    expect(casa(f, 1).voci[0]).toMatchObject({ retrograde: true, gradi: '27°40′' });
    expect(dentro(f, 3)).toEqual(['nodo-nord']);
    // I Nodi non portano il ℞.
    expect(casa(f, 3).voci[0]?.retrograde).toBe(false);
    expect(dentro(f, 7)).toEqual(['marte']);
    expect(dentro(f, 8)).toEqual(['luna', 'sole']);
    expect(dentro(f, 9)).toEqual(['nodo-sud', 'mercurio']);
    expect(dentro(f, 10)).toEqual(['venere']);
    expect(dentro(f, 11)).toEqual(['ariete', 'saturno']);
    expect(dentro(f, 5)).toEqual(['bilancia']);
  });

  it('p. 177: lo stellium della decima e il pianeta prima della cuspide', () => {
    const f = figuraNatale({
      ...carta(
        [in_('♎', 14, 13), in_('♏', 6, 35), in_('♐', 7, 12), in_('♑', 19), in_('♒', 26, 52), in_('♓', 23, 9)],
        {
          saturno: in_('♐', 15, 19),
          giove: in_('♋', 17, 31),
          marte: in_('♎', 16, 12),
          sole: in_('♌', 3, 10),
          venere: in_('♌', 25, 34),
          mercurio: in_('♌', 17, 45),
          luna: in_('♌', 19, 7),
          'nodo-nord': in_('♓', 22, 12),
          'nodo-sud': in_('♍', 22, 12),
        },
        in_('♏', 0, 10),
      ),
      input: { date: '1634-07-26', time: '11:00', latitude: 51.5 },
    });

    // Venere è a 1°18' dalla cuspide dell'undicesima, e Lilly la scrive nella
    // decima: la regola dei cinque gradi non sposta il disegno.
    expect(dentro(f, 10)).toEqual(['sole', 'mercurio', 'luna', 'venere']);
    expect(dentro(f, 9)).toEqual(['giove']);
    expect(dentro(f, 1)).toEqual(['marte', 'fortuna']);
    expect(dentro(f, 3)).toEqual(['saturno']);
    expect(dentro(f, 11)).toEqual(['nodo-sud']);
    expect(dentro(f, 5)).toEqual(['nodo-nord']);
  });
});

describe('il corso della Luna detto a parole', () => {
  // L'etichetta di chi non vede il disegno dice ciò che dice il cartiglio.
  const etichetta = (date: string, time: string): string =>
    figuraSvg(
      figuraOraria(
        computeHoraryLilly({ date, time, timezone: 'UTC' }, { latitude: 51.533, longitude: -0.1 }, { question: { house: 7 } }),
      ),
    );

  it('«vac.» quando non si separa da nessuno, e il pianeta quando si separa', () => {
    const vuota = etichetta('1646-06-27', '07:26');
    expect(vuota).toContain('la Luna non si separa da nessuno in orbita, applica a opposizione con Sole');
    const separa = etichetta('1634-07-26', '11:00');
    expect(separa).toContain('la Luna si separa da congiunzione con Mercurio, applica a congiunzione con Venere');
  }, 30_000);
});

describe('il corso della Luna nel cartiglio', () => {
  // Le date di Lilly sono giuliane: qui gregoriane, dieci giorni dopo.
  const righe = (date: string, time: string): string[] =>
    figuraOraria(
      computeHoraryLilly(
        { date, time, timezone: 'UTC' },
        { latitude: 51.533, longitude: -0.1 },
        { question: { house: 7 } },
      ),
    )
      .cartiglio.map((r) => r.replaceAll('︎', ''))
      .slice(4);

  it.each([
    ['p. 35', '1646-01-16', '13:30', ['☽ a ☌ ♂', 'ad ☌ ☉', 'et □ ♄']],
    ['p. 177', '1634-07-26', '11:00', ['☽ a ☌ ☿', 'ad ☌ ♀']],
    ['p. 200', '1643-04-21', '16:31', ['☽ a ✶ ♃', 'ad □ ♀']],
    ['p. 385', '1646-06-27', '07:26', ['☽ a vac.', 'ad ☍ ☉']],
    // Alle 10:38 la Luna del motore è 1°48' avanti a quella stampata: qui l'ora della stampata.
    ['p. 389', '1646-06-21', '07:35', ['☽ a □ ♃', 'ad △ ☿']],
    ['p. 395', '1647-06-03', '17:00', ['☽ a ☌ ☉', 'ad ✶ ♂']],
    ['p. 397', '1638-02-20', '08:45', ['☽ a ☍ ♃', 'ad ✶ ☿']],
    ['p. 401, applicazioni nel segno dopo', '1643-04-27', '18:50', ['☽ a vac.', 'ad ✶ ♂', 'et △ ☉']],
    ['p. 415, separazione nel segno prima', '1645-02-16', '21:10', ['☽ a △ ☉', 'ad △ ☿']],
    // Anche qui la Luna stampata, di un'ora prima.
    ['p. 417, la seconda nel segno dopo', '1645-04-25', '12:05', ['☽ a ☌ ♄', 'ad ☌ ☿', 'et ☌ ☉']],
    ['p. 419', '1644-12-13', '14:24', ['☽ a ✶ ♄', 'ad ☍ ☉', 'et ☌ ♂']],
    ['p. 436', '1643-02-05', '09:27', ['☽ a vac.', 'ad ☍ ♀']],
    ['p. 437', '1644-08-16', '20:24', ['☽ a △ ♂', 'ad ☍ ☿']],
    ['p. 439', '1647-03-21', '16:45', ['☽ a ☍ ♀', 'ad vac.', 'ad □ ♂', 'et □ ♃']],
    ['p. 442, separazione nel segno prima', '1647-06-06', '10:45', ['☽ a ✶ ☿', 'ad ☌ ♃']],
    ['p. 467, vuota', '1647-01-21', '14:59', ['☽ a □ ♄', 'ad vac.']],
    ['p. 468, separazione nel segno prima', '1647-03-23', '08:03', ['☽ a □ ♃', 'ad ☍ ♄']],
    ['p. 471, applicazioni nel segno dopo', '1645-10-29', '19:20', ['☽ a △ ☿', 'ad ✶ ♄', 'et △ ♃']],
  ])('%s come Lilly lo stampa', (_, date, time, attese) => {
    expect(righe(date, time)).toEqual(attese);
  });

  it.each([
    ['p. 219', '1634-04-10', '18:00', ['☽ a ☌ ♂', 'ad □ ♄', 'et □ ♃']],
    ['p. 240', '1645-04-17', '14:15', ['☽ a □ ♀', 'ad □ ☿', 'et ☍ ♂']],
  ])("%s con un'applicazione in più di Lilly", (_, date, time, attese) => {
    expect(righe(date, time)).toEqual(attese);
  });

  it.each([
    ['p. 286, «a △ ☿ ad □ ☉ et ✶ ♄»', '1645-05-18', '18:15', ['☽ a vac.', 'ad □ ☉', 'et ✶ ♄']],
    ['p. 392, «a □ ♄ ad ✶ ♂»', '1646-09-08', '16:05', ['☽ a vac.', 'ad ✶ ♂', 'et ☌ ☉']],
    ['p. 399, «a ✶ ♂ a ☌ ♃ ad ☌ ♀ et ✶ ☿»', '1644-04-08', '10:12', ['☽ a ☌ ♃', 'ad vac.', 'ad ☌ ♀', 'et ✶ ☿']],
    ['p. 455, «a □ ☿ ad △ ♄»', '1643-03-28', '17:55', ['☽ a vac.', 'ad △ ♄', 'et △ ♃']],
    ['p. 470, «a □ ♃ ad ☍ ☉», e △ nel testo', '1647-06-16', '20:00', ['☽ a vac.', 'ad ☍ ☉']],
    ['p. 473, «a △ ♄ ad □ ♂»', '1644-05-24', '00:29', ['☽ a vac.', 'ad □ ♂']],
  ])('%s con un «vac» che Lilly non scrive', (_, date, time, attese) => {
    expect(righe(date, time)).toEqual(attese);
  });

  it.each([
    // Lilly la dice separata da Giove, benché stampi la Luna a 10°00' e Giove a 10°24'.
    ['p. 452, «a △ ♃ ad △ ♄»', '1642-12-08', '09:23', ['☽ a ✶ ♂', 'ad △ ♃', 'et △ ♄']],
    ['p. 421, «ad △ ♄ ✶ ♂ et ☌ ☿»', '1634-07-25', '18:15', ['☽ a ☌ ☉', 'ad △ ♄', 'et ✶ ♂']],
  ])('%s, diverso', (_, date, time, attese) => {
    expect(righe(date, time)).toEqual(attese);
  });

  const LUNA: CorsoFigura = { body: 'luna', events: [] };
  const aspetto = (
    to: BodyId,
    orb: number,
    applying: boolean,
    aspect: 'trigono' | 'sestile' = 'trigono',
  ): { aspect: 'trigono' | 'sestile'; from: BodyId; to: BodyId; orb: number; applying: boolean } => ({
    aspect,
    from: 'luna',
    to,
    orb,
    applying,
  });

  it('senza aspetti in orbita né eventi nel segno, è vuota e non applica a nessuno', () => {
    expect(cartiglioLuna(LUNA, [])).toEqual({ da: 'vac', vacuaPrima: true, a: [] });
  });

  it("guarda l'aspetto nei due versi, il più stretto per primo, e separa da applica", () => {
    expect(
      cartiglioLuna(LUNA, [
        aspetto('saturno', 6, false),
        { ...aspetto('marte', 2, false, 'sestile'), from: 'marte', to: 'luna' },
        aspetto('giove', 5, true),
        aspetto('venere', 1, true, 'sestile'),
        aspetto('sole', 7, true),
      ]),
    ).toEqual({
      da: { aspect: 'sestile', with: 'marte' },
      vacuaPrima: false,
      a: [
        { aspect: 'sestile', with: 'venere' },
        { aspect: 'trigono', with: 'giove' },
      ],
    });
  });

  it('lascia fuori i Nodi, i trans-saturniani e gli aspetti fra altri', () => {
    expect(
      cartiglioLuna(LUNA, [
        aspetto('nodo-nord', 1, false),
        aspetto('urano', 1, true),
        { ...aspetto('marte', 1, true), from: 'sole' },
      ]),
    ).toEqual({ da: 'vac', vacuaPrima: true, a: [] });
  });
});

describe('la figura', () => {
  const natale = (time?: string) =>
    computeNatalChart(
      { date: '1968-03-12', ...(time ? { time } : {}), latitude: 40.8518, longitude: 14.2681, timezone: 'Europe/Rome' },
      { dignitySchool: 'lilly', houseSystem: 'regiomontano' },
    );
  const horary = computeHoraryLilly(
    { date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' },
    { latitude: 41.9, longitude: 12.48 },
    { question: { house: 7 } },
  );

  it('tronca i gradi', () => {
    expect(gradiFigura(29.9999)).toBe('29°59′');
    expect(gradiFigura(59.99999999999)).toBe('29°59′');
    expect(gradiFigura(25 + 21 / 60)).toBe('25°21′');
    expect(gradiFigura(0)).toBe('0°00′');
  });

  it('ha dodici triangoli uguali che col quadrato interno coprono il riquadro', () => {
    const aree = figuraOraria(horary).case.map(({ polygon }) => {
      expect(polygon).toHaveLength(3);
      const [a, b, c] = polygon as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }];
      return Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
    });
    expect(aree).toEqual(Array(12).fill(40000));
  });

  it('segna la casa del quesito e i significatori, e li dice a parole', () => {
    const f = figuraOraria(horary);
    expect(f.case.filter((c) => c.quesito).map((c) => c.number)).toEqual([7]);
    const svg = figuraSvg(f);
    const attesi = new Set(horary.significators.map((s) => s.body)).size;
    expect(svg.match(/data-ruolo=/g)).toHaveLength(attesi);
    expect(svg).toContain('casa del quesito 7');
    expect(svg).toMatch(/significatori: /);
    expect(svg).toMatch(/la Luna (non )?si separa da/);
  });

  it('il ruolo principale vince su quello di cosignificatrice', () => {
    const doppia: OrariaFigura = {
      ...horary,
      significators: [
        { role: 'querente', body: 'luna' },
        { role: 'cosignificatore', body: 'luna' },
      ],
    };
    expect(figuraOraria(doppia).case.flatMap((c) => c.voci).find((v) => v.id === 'luna')?.ruolo).toBe('querente');
  });

  it('non porta i trans-saturniani, e porta i Nodi e la Parte di Fortuna', () => {
    const svg = figuraSvg(figuraNatale(natale('14:30')));
    const corpi = [...svg.matchAll(/data-corpo="([^"]+)"/g)].map((m) => m[1]).sort();
    expect(corpi).toEqual(
      ['fortuna', 'giove', 'luna', 'marte', 'mercurio', 'nodo-nord', 'nodo-sud', 'saturno', 'sole', 'venere'].sort(),
    );
  });

  it('nella natività scrive la latitudine e non il corso della Luna (pp. 500 e 742)', () => {
    const { cartiglio } = figuraNatale(natale('14:30'));
    expect(cartiglio[0]).toBe('12 marzo 1968');
    expect(cartiglio).toContain('Lat. 40°51′ N');
    expect(cartiglio.some((r) => /^ad |vac/.test(r))).toBe(false);
  });

  it('a segni interi non vede segni intercettati', () => {
    const c = computeNatalChart(
      { date: '1968-03-12', time: '14:30', latitude: 40.85, longitude: 14.27, timezone: 'Europe/Rome' },
      { dignitySchool: 'lilly', houseSystem: 'segni-interi' },
    );
    expect(figuraNatale(c).case.flatMap((x) => x.voci).filter((v) => v.tipo === 'intercettato')).toEqual([]);
  });

  it("si rifiuta senza le case, con un motivo", () => {
    expect(() => figuraNatale(natale())).toThrow(/senza l'ora/);
  });

  it('le larghezze stimate bastano a quelle vere', () => {
    for (const voce of figuraOraria(horary).case.flatMap((c) => c.voci)) {
      const testo = `${voce.glifo} ${voce.gradi} ♒${voce.retrograde ? ' ℞' : ''}`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="200"><text x="10" y="100" font-size="100" font-family="DejaVu Sans">${testo}</text></svg>`;
      const r = new Resvg(svg, { font: { loadSystemFonts: true, fontDirs: ['/usr/share/fonts'] } });
      const box = r.getBBox();
      if (!box || voce.tipo === 'intercettato') continue;
      expect(box.width / 100).toBeLessThanOrEqual(larghezzaVoce(voce));
    }
  });

  it('su molte figure nessuna voce esce dal suo spazio, e resta leggibile', () => {
    // Un caso ripetibile: un generatore con seme, e ogni quinta figura uno stellium.
    let seme = 7;
    const caso = (): number => {
      seme = (seme * 16807) % 2147483647;
      return seme / 2147483647;
    };
    let minimo = Infinity;
    for (let giro = 0; giro < 120; giro += 1) {
      const asc = caso() * 360;
      const meta = [0, 18 + caso() * 20, 60, 90, 112 + caso() * 20, 150].map((x) => (asc + x) % 360);
      const stretto = giro % 5 === 0;
      const centro = caso() * 360;
      const dove = (): number => (stretto ? centro + caso() * 25 : caso() * 360) % 360;
      const corpi = Object.fromEntries(
        (['saturno', 'giove', 'marte', 'sole', 'venere', 'mercurio', 'luna', 'nodo-nord', 'nodo-sud'] as const).map(
          (id) => [id, dove()],
        ),
      );
      const f = figuraNatale({
        ...carta(meta, corpi, dove(), ['saturno', 'giove', 'marte', 'venere', 'mercurio']),
        input: { date: '2000-01-01', time: '12:00', latitude: 45 },
      });
      const svg = figuraSvg(f);
      for (const c of f.case) {
        const zona = zonaLibera(c, f.case[c.number % 12]!);
        for (const voce of c.voci) {
          const m = new RegExp(
            `data-(?:corpo|intercettato)="${voce.id}" x="([^"]+)" y="([^"]+)" font-size="([^"]+)"`,
          ).exec(svg)!;
          const [x, y, corpo] = [Number(m[1]), Number(m[2]), Number(m[3])];
          minimo = Math.min(minimo, corpo);
          const larga = larghezzaVoce(voce) * corpo;
          for (const px of [x, x + larga]) {
            for (const py of [y - 0.47 * corpo, y + 0.47 * corpo]) {
              expect(distanzaDalBordo(zona, { x: px, y: py })).toBeGreaterThanOrEqual(-0.1);
            }
          }
        }
      }
    }
    // Dieci voci in un triangolo: il caso peggiore deve ancora leggersi.
    expect(minimo).toBeGreaterThan(10);
  }, 30_000);

  it('dentro la pagina non dipinge il fondo, nel file sì', () => {
    const f = figuraOraria(horary);
    expect(figuraSvg(f)).toMatch(/<rect x="-16" y="-16"/);
    expect(figuraSvg(f, { fondo: false })).not.toMatch(/<rect x="-16" y="-16"/);
  });

  it('diventa un PNG', () => {
    const png = figuraPng(figuraOraria(horary), { larghezza: 400, palette: SCURA });
    expect([...png.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });
});
