import { computeHoraryLilly, type HoraryLilly } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { corsoAParole, lineaCorso, quandoCorso, TETTO_CORSO, type EventoLinea, type OrariaCorso } from '../src/corso.js';
import { corsoSvg, LARGHEZZA_CORSO } from '../src/corso-svg.js';
import { corsoPng } from '../src/png.js';
import type { BodyId } from '../src/types.js';

const oraria = (date: string, time: string, house: number): HoraryLilly =>
  computeHoraryLilly({ date, time, timezone: 'Europe/Rome' }, { latitude: 41.9, longitude: 12.48 }, { question: { house } });

const giorno = (n: number): { exact: string; local: string } => {
  const exact = new Date(Date.UTC(2026, 0, 1) + n * 86_400_000).toISOString();
  return { exact, local: exact };
};
const asp = (altro: BodyId, n: number): EventoLinea => ({ kind: 'aspetto', with: altro, aspect: 'trigono', ...giorno(n) });

function finta(parti: Partial<OrariaCorso>): OrariaCorso {
  return { significators: [], courses: [], perfections: [], impediments: [], ...parti };
}

describe('la linea del corso', () => {
  // Una figura per modo, trovate a tappeto su Roma 2026; la frustrazione, solo per corpo, su Marte e Giove del 2024.
  it.each([
    ['congiunzione', '2026-01-01', '00:10', 2],
    ['aspetto', '2026-01-02', '07:10', 7],
    ['proibizione', '2026-01-03', '14:10', 12],
    ['frustrazione', '2024-08-13', '10:00', 7],
    ['traslazione', '2026-01-13', '12:10', 7],
    ['collezione', '2026-03-10', '20:10', 12],
    ['refranazione', '2026-06-13', '13:10', 3],
  ])('mostra ogni evento della %s', (modo, date, time, house) => {
    const horary = oraria(date, time, house);
    const trovati = [...horary.perfections, ...horary.impediments].filter((f) => f.mode === modo);
    expect(trovati.length).toBeGreaterThan(0);
    const { righe, corpi } = lineaCorso(horary);
    for (const f of trovati) {
      for (const e of f.events) {
        const riga = righe.find(
          (r) =>
            Math.abs(Date.parse(r.exact) - Date.parse(e.exact)) < 600_000 && r.modi.some((m) => m.startsWith(modo)),
        );
        expect(riga).toBeDefined();
        expect(riga?.linee.length).toBeGreaterThan(0);
        // La linea toccata è davvero quella di un corpo dell'evento.
        const suoi: (string | undefined)[] = [e.body, e.kind === 'aspetto' ? e.with : undefined];
        for (const i of riga!.linee) expect(suoi).toContain(corpi[i]?.body);
      }
    }
  });

  it("segue l'ordine del tempo, con la domanda fra le separazioni e il resto", () => {
    for (let i = 0; i < 12; i += 1) {
      const horary = oraria(`2026-${String(i + 1).padStart(2, '0')}-15`, '10:20', i + 1);
      const { righe } = lineaCorso(horary);
      const ms = righe.map((r) => Date.parse(r.exact));
      expect(ms).toEqual([...ms].sort((a, b) => a - b));
      const tipi = righe.map((r) => r.tipo).join(' ');
      expect(tipi).toMatch(/^(separazione )*domanda( futuro)*$/);
      // Gli eventi futuri della Luna sono quelli della sua tabella, in ordine.
      const tabella = horary.courses.find((c) => c.body === 'luna')!.events.map((e) => e.exact);
      const disegno = righe
        .filter(
          (r) =>
            r.tipo === 'futuro' &&
            r.evento &&
            (r.evento.kind === 'aspetto' ? r.evento.corpi.includes('luna') : r.evento.body === 'luna'),
        )
        .map((r) => r.exact);
      expect(disegno.slice(0, tabella.length)).toEqual(tabella);
    }
  }, 60_000);

  it('un incontro fra due corpi disegnati è una riga sola che tocca due linee', () => {
    const l = lineaCorso(
      finta({
        significators: [
          { role: 'querente', body: 'venere' },
          { role: 'quesito', body: 'marte' },
        ],
        courses: [
          { body: 'venere', at: giorno(0).exact, local: giorno(0).local, separations: [], events: [asp('marte', 3)] },
          // Lo stesso istante, calcolato dall'altro capo con qualche secondo di scarto.
          {
            body: 'marte',
            at: giorno(0).exact,
            local: giorno(0).local,
            separations: [],
            events: [asp('venere', 3 + 5 / 86_400)],
          },
        ],
      }),
    );
    expect(l.righe).toHaveLength(2);
    expect(l.righe[1]?.linee).toEqual([0, 1]);
  });

  it('taglia le separazioni e gli eventi, tiene il cambio di segno e i modi, e lo dice', () => {
    const at = giorno(0);
    const separations = Array.from({ length: 10 }, (_, i) => asp('sole', i - 20));
    const events: EventoLinea[] = [
      ...Array.from({ length: 12 }, (_, i) => asp('giove', i + 1)),
      { kind: 'ingresso', sign: 'toro', ...giorno(40) },
    ];
    const horary = finta({
      significators: [{ role: 'querente', body: 'saturno' }],
      courses: [{ body: 'saturno', at: at.exact, local: at.local, separations: [...separations, asp('luna', -1)], events }],
      perfections: [{ mode: 'aspetto', events: [{ ...(events[11] as EventoLinea), body: 'saturno' }] }],
    });
    const l = lineaCorso(horary);
    expect(l.righe.filter((r) => r.tipo === 'separazione')).toHaveLength(TETTO_CORSO.separazioni);
    // Otto, più l'evento del modo oltre il tetto, più il cambio di segno.
    expect(l.righe.filter((r) => r.tipo === 'futuro')).toHaveLength(TETTO_CORSO.futuri + 2);
    expect(l.righe.at(-2)?.modi).toEqual(['aspetto']);
    expect(l.corpi[0]).toMatchObject({ fine: l.righe.length - 1, fuori: { separazioni: 7, futuri: 3 } });
    expect(corsoAParole(l).at(-1)).toBe('Fuori dal disegno, Saturno: 7 separazioni e 3 eventi futuri');
  });

  it('un corpo in due ruoli ha una linea, e la Luna ne ha sempre una', () => {
    const l = lineaCorso(
      finta({
        significators: [
          { role: 'querente', body: 'sole' },
          { role: 'quesito', body: 'sole' },
        ],
        courses: (['sole', 'luna'] as const).map((body) => ({
          body,
          at: giorno(0).exact,
          local: giorno(0).local,
          separations: [],
          events: [],
        })),
      }),
    );
    expect(l.corpi.map((c) => [c.body, c.ruolo])).toEqual([
      ['sole', 'querente e quesito'],
      ['luna', ''],
    ]);
    expect(corsoSvg(l)).toContain('tratteggiata');
  });

  it('numera i modi di due eventi che tornano, e solo quelli', () => {
    const c = (body: BodyId) => ({
      body,
      at: giorno(0).exact,
      local: giorno(0).local,
      separations: [],
      events: [],
    });
    const due = (by: BodyId, a: number) => ({
      mode: 'traslazione',
      by,
      events: [
        { ...asp('venere', a), body: by },
        { ...asp('marte', a + 4), body: by },
      ],
    });
    const uno = (n: number) => ({ mode: 'proibizione', events: [{ ...asp('sole', n), body: 'marte' as const }] });
    const l = lineaCorso(
      finta({
        significators: [
          { role: 'querente', body: 'venere' },
          { role: 'quesito', body: 'marte' },
        ],
        courses: [c('venere'), c('marte')],
        perfections: [due('luna', -3), due('mercurio', -2)],
        impediments: [uno(5), uno(6)],
      }),
    );
    expect(l.righe.flatMap((r) => r.modi)).toEqual([
      'traslazione 1',
      'traslazione 2',
      'traslazione 1',
      'traslazione 2',
      'proibizione',
      'proibizione',
    ]);
  });

  it("dice l'istante locale, e le righe a parole nel documento", () => {
    expect(quandoCorso('2026-10-27T22:15:00.000+01:00')).toEqual({ giorno: '27 ott 2026', ora: '22:15' });
    const l = lineaCorso(oraria('2026-01-13', '12:10', 7));
    const parole = corsoAParole(l);
    expect(parole).toContain('13 gen 2026, 12:10: la domanda');
    expect(parole.find((p) => p.startsWith('13 gen 2026, 14:27'))).toMatch(/sestile .*\(traslazione\)$/);
    expect(corsoSvg(l)).toContain(`<desc>${parole[0]!}`);
  });

  it('nessun testo esce dal foglio, e le righe non si accavallano', () => {
    for (let i = 0; i < 10; i += 1) {
      const svg = corsoSvg(lineaCorso(oraria(`2026-0${(i % 9) + 1}-07`, '18:40', ((i * 5) % 12) + 1)));
      const alta = Number(/viewBox="0 0 \d+ ([\d.]+)"/.exec(svg)![1]);
      for (const [, x, y, corpo, ancora, testo] of svg.matchAll(
        /<text[^>]* x="([\d.]+)" y="([\d.]+)" font-size="(\d+)"[^>]*text-anchor="(\w+)"[^>]*>([^<]*)</g,
      )) {
        // 0,62 em a carattere è la larghezza media abbondante di DejaVu Sans.
        const larga = testo!.replaceAll('︎', '').length * 0.62 * Number(corpo);
        const da = ancora === 'start' ? Number(x) : ancora === 'end' ? Number(x) - larga : Number(x) - larga / 2;
        expect(da).toBeGreaterThanOrEqual(0);
        expect(da + larga).toBeLessThanOrEqual(LARGHEZZA_CORSO);
        expect(Number(y)).toBeLessThan(alta);
      }
      const ys = [...svg.matchAll(/data-riga="\d+" x="12" y="([\d.]+)"/g)].map((m) => Number(m[1]));
      ys.slice(1).forEach((y, k) => expect(y - ys[k]!).toBeGreaterThanOrEqual(40));
    }
  }, 60_000);

  it('dentro la pagina non dipinge il fondo, nel file sì', () => {
    const l = lineaCorso(oraria('2026-01-13', '12:10', 7));
    expect(corsoSvg(l)).toContain('<rect');
    expect(corsoSvg(l, { fondo: false })).not.toContain('<rect');
  });

  it('diventa un PNG', () => {
    const png = corsoPng(lineaCorso(oraria('2026-01-13', '12:10', 7)), { larghezza: 300 });
    expect([...png.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });
});
