import { describe, expect, it } from 'vitest';
import { ChartError } from '../src/errors.js';
import { formatHoraryCompact } from '../src/format.js';
import { ascensioneDellIncontro, ascensioneDiLilly, classiDiAscensione, classifyLilly, computeHoraryLilly, HORARY_LILLY_READINGS, qualitaDellaCollezione, raggiDiLilly, type LillyClassifierInput } from '../src/oraria-lilly.js';
import { computeSky } from '../src/sky.js';
import { ZODIAC_SIGNS } from '../src/constants.js';
import type { AspectId, BodyId, CourseEvent, HoraryFinding, HoraryRay, SignCourse, ZodiacSign } from '../src/types.js';

/**
 * Gli esempi del libro I danno le posizioni e lasciano al lettore il moto: un
 * corso scritto a mano per ciascun pianeta, con gli eventi nell'ordine che
 * l'esempio descrive, è il modo di provare la definizione e non l'effemeride.
 */
function corso(body: BodyId, events: CourseEvent[], separations: CourseEvent[] = []): SignCourse {
  return {
    body,
    name: body,
    at: '2026-01-01T00:00Z',
    local: '2026-01-01T00:00Z',
    longitude: 0,
    sign: 'ariete',
    signDegree: 0,
    with: [],
    separations,
    events,
    voids: [],
    warnings: [],
  };
}

function aspetto(withBody: BodyId, aspect: AspectId, giorno: number): CourseEvent {
  const exact = `2026-01-${String(giorno).padStart(2, '0')}T00:00Z`;
  return { kind: 'aspetto', with: withBody, aspect, retrograde: { body: false, other: false }, approaching: ['body'], exact, local: exact };
}

function ingresso(giorno: number): CourseEvent {
  const exact = `2026-01-${String(giorno).padStart(2, '0')}T00:00Z`;
  return { kind: 'ingresso', sign: 'toro', from: 'ariete', retrograde: false, exact, local: exact };
}

function input(a: BodyId, b: BodyId, courses: SignCourse[], extra: Partial<LillyClassifierInput> = {}): LillyClassifierInput {
  return {
    a,
    b,
    courses: new Map(courses.map((c) => [c.body, c])),
    positions: [],
    sect: 'diurna',
    applyingAtStart: true,
    inOrbAtStart: true,
    ...extra,
  };
}

describe('i classificatori, sugli esempi di Lilly', () => {
  it('riconosce la proibizione per corpo di p. 111', () => {
    // «♂ is in 7. degr. of ♈, and ♄ is in the 12 … the ☉ is at the same time
    // in 6. degr. of ♈ … he will overtake ♂, and come to ☌ with ♄ before ♂».
    const { perfections, impediments } = classifyLilly(
      input('marte', 'saturno', [
        corso('marte', [aspetto('sole', 'congiunzione', 2), aspetto('saturno', 'congiunzione', 6), ingresso(20)]),
        corso('saturno', [aspetto('sole', 'congiunzione', 4), aspetto('marte', 'congiunzione', 6)]),
      ]),
    );
    expect(perfections[0]).toMatchObject({ mode: 'congiunzione', page: 125 });
    expect(impediments).toHaveLength(1);
    expect(impediments[0]).toMatchObject({ mode: 'proibizione', by: 'sole', aspect: 'congiunzione' });
  });

  it("riconosce la proibizione per aspetto di p. 111", () => {
    // «♂ in 7. degr. of ♈, ♄ in 15 of ♈ … the ☉ in 5. degr. of ♊ … comes
    // before ♂ can come to ☌ to a ✶ dexter of ♄».
    const { impediments } = classifyLilly(
      input('marte', 'saturno', [
        corso('marte', [aspetto('saturno', 'congiunzione', 10), ingresso(25)]),
        corso('saturno', [aspetto('sole', 'sestile', 5), aspetto('marte', 'congiunzione', 10)]),
      ]),
    );
    expect(impediments[0]).toMatchObject({ mode: 'proibizione', by: 'sole', aspect: 'sestile', page: 110 });
  });

  it('riconosce la refranazione di p. 111', () => {
    // «♄ in 12. degr. of ♈, ♂ in 7. … before he comes to the tenth or
    // eleventh degree of ♈ he becomes Retrograde».
    const stazione: CourseEvent = {
      kind: 'stazione',
      direction: 'retrograda',
      longitude: 10.5,
      exact: '2026-01-05T00:00Z',
      local: '2026-01-05T00:00Z',
    };
    const { perfections, impediments } = classifyLilly(
      input('marte', 'saturno', [corso('marte', [stazione, ingresso(28)]), corso('saturno', [])]),
    );
    expect(perfections).toEqual([]);
    expect(impediments[0]).toMatchObject({ mode: 'refranazione', by: 'marte', page: 111 });
    // Senza applicazione all'istante non c'è niente da cui astenersi.
    const lontani = classifyLilly(
      input('marte', 'saturno', [corso('marte', [stazione, ingresso(28)]), corso('saturno', [])], {
        applyingAtStart: false,
      }),
    );
    expect(lontani.impediments).toEqual([]);
  });

  it('riconosce la frustrazione di p. 113', () => {
    // «☿ in ten degrees of ♈, ♂ twelve, ♃ in thirteen of ♈; here ☿ strives
    // to come to ☌ with ♂, but ♂ first gets to ☌ with ♃».
    const { impediments } = classifyLilly(
      input('mercurio', 'marte', [
        corso('mercurio', [aspetto('marte', 'congiunzione', 6), ingresso(20)]),
        corso('marte', [aspetto('giove', 'congiunzione', 3), aspetto('mercurio', 'congiunzione', 6)]),
      ]),
    );
    expect(impediments[0]).toMatchObject({ mode: 'frustrazione', by: 'giove', page: 112 });
  });

  it('riconosce la traslazione di p. 111', () => {
    // «Let ♄ be in 20. degr. of ♈: ♂ in 15. of ♈, and ☿ in 16. of ♈; here ☿
    // being a swift Planet seperates from ♂, and translates the vertue of ♂
    // unto ♄».
    const { perfections } = classifyLilly(
      input(
        'marte',
        'saturno',
        [
          corso('marte', [ingresso(25)]),
          corso('saturno', []),
          corso('mercurio', [aspetto('saturno', 'congiunzione', 4)], [aspetto('marte', 'congiunzione', 1)]),
        ],
        { applyingAtStart: false },
      ),
    );
    const traslazione = perfections.find((p) => p.mode === 'traslazione');
    expect(traslazione).toMatchObject({ by: 'mercurio', aspect: 'congiunzione' });
    expect(traslazione?.events.map((e) => (e.kind === 'aspetto' ? e.with : ''))).toEqual(['marte', 'saturno']);
  });

  it('non chiama traslazione chi, prima dell altro significatore, incontra un terzo', () => {
    // «before he meeteth with the ☌ or aspect of any other Planet» (p. 126).
    const { perfections } = classifyLilly(
      input(
        'marte',
        'saturno',
        [
          corso('marte', [ingresso(25)]),
          corso('saturno', []),
          corso(
            'mercurio',
            [aspetto('venere', 'sestile', 2), aspetto('saturno', 'congiunzione', 4)],
            [aspetto('marte', 'congiunzione', 1)],
          ),
        ],
        { applyingAtStart: false },
      ),
    );
    expect(perfections.filter((p) => p.mode === 'traslazione')).toEqual([]);
  });

  it('riconosce la collezione di p. 126 e dice la ricezione', () => {
    // I due non si guardano e si applicano tutti e due a Saturno, che sta a
    // 15 dei Gemelli: nel domicilio di Mercurio e nel termine di Venere.
    const { perfections } = classifyLilly(
      input(
        'venere',
        'mercurio',
        [
          corso('venere', [aspetto('saturno', 'trigono', 5), ingresso(20)]),
          corso('mercurio', [aspetto('saturno', 'sestile', 3)]),
          corso('saturno', []),
        ],
        { applyingAtStart: false, inOrbAtStart: false, positions: [{ id: 'saturno', longitude: 75 }] },
      ),
    );
    const collezione = perfections.find((p) => p.mode === 'collezione');
    expect(collezione).toMatchObject({ by: 'saturno', exact: '2026-01-05T00:00Z' });
    expect(collezione?.reception).toEqual([
      { by: 'venere', of: 'saturno', dignities: ['termine'] },
      { by: 'mercurio', of: 'saturno', dignities: ['domicilio'] },
    ]);
    expect(collezione?.note).toBeUndefined();
  });
});

describe('la domanda del 1634 (Christian Astrology, pp. 177-182)', () => {
  // «If the Querent shall be Rich or Poore», domanda di seconda casa: la
  // Bilancia sorge, e la signora dell'Ascendente è Venere; la cuspide della
  // seconda è nello Scorpione, di Marte.
  const horary = computeHoraryLilly(
    { date: '1634-07-26', time: '11:06', timezone: 'Europe/London' },
    { latitude: 51.5074, longitude: -0.1278 },
    { question: { house: 2 } },
  );

  it('trova i significatori di Lilly', () => {
    expect(horary.significators.map((s) => [s.role, s.body])).toEqual([
      ['querente', 'venere'],
      ['quesito', 'marte'],
      ['cosignificatore', 'luna'],
    ]);
    expect(horary.chart.houseSystem).toBe('regiomontano');
  });

  it('trova la traslazione della Luna da Marte a Venere, come a p. 182', () => {
    // «the ☽ separated newly from a ✶ of ♂ Lord of the second … and
    // immediately after seperated from ☌ of ☿, then instantly applying to
    // the ☌ of ♀ significator of the Querent, transferring thereby…».
    const traslazione = horary.perfections.find((p) => p.mode === 'traslazione');
    expect(traslazione).toMatchObject({ by: 'luna', aspect: 'congiunzione' });
    const [separazione, applicazione] = traslazione!.events;
    expect(separazione).toMatchObject({ kind: 'aspetto', with: 'marte', aspect: 'sestile' });
    expect(applicazione).toMatchObject({ kind: 'aspetto', with: 'venere', aspect: 'congiunzione' });
    const luna = horary.courses.find((c) => c.body === 'luna')!;
    expect(luna.lastPerfected).toMatchObject({ with: 'mercurio', aspect: 'congiunzione' });
    // Venere e Marte non si incontrano prima che Venere lasci il Leone.
    expect(horary.perfections.filter((p) => p.mode === 'aspetto' || p.mode === 'congiunzione')).toEqual([]);
  });

  it('calcola le considerazioni che hanno una soglia e dice quali no', () => {
    const per = (id: string) => horary.considerations.find((c) => c.id === id);
    expect(per('ascendente-presto')?.holds).toBe(false);
    expect(per('luna-vuota')?.holds).toBe(false);
    expect(per('saturno-settima')?.holds).toBe(false);
    expect(per('luna-gradi-tardi')?.holds).toBeUndefined();
    // Ora del Sole, Ascendente di Venere: né lo stesso pianeta, né la
    // triplicità dell'aria, né la stessa natura.
    expect(per('radicale')).toMatchObject({ holds: false, page: 121 });
  });

  it('conta la Parte di Fortuna con la tavola di p. 145, dove Lilly a p. 180 se ne scosta', () => {
    // Lilly: «in ♏ hath five Debilities», la mette in seconda e le dà «but
    // three testimonies of strength», cioè «weak by two». Il motore segue la tavola e la regola dei
    // cinque gradi: la Parte, a 0°30' dello Scorpione e a quasi sette gradi
    // dalla cuspide della seconda, è in prima (5); è libera dal Sole (5), e
    // sta nei termini di Marte (2), riga che Lilly non conta.
    const fortuna = horary.chart.dignities!.lilly!.conditions.partOfFortune!;
    expect(fortuna.sign).toBe('scorpione');
    expect(fortuna.house).toBe(1);
    expect(fortuna.score.debilities).toEqual([
      { item: 'segno', sign: 'scorpione', points: 5 },
      { item: 'termine', with: 'marte', points: 2 },
    ]);
    expect(fortuna.score.totals).toEqual({ fortitudes: 10, debilities: 7, net: 3 });
  });
});

describe('computeHoraryLilly', () => {
  it('dice che la figura non si può erigere quando un significatore non è calcolabile', () => {
    // Il formato della data arriva al 9999, Moshier al 3000: prima usciva un
    // TypeError, cioè un guasto del server per una data fuori copertura.
    const fuori = (): unknown =>
      computeHoraryLilly(
        { date: '3500-01-01', time: '12:00', timezone: 'UTC' },
        { latitude: 41.9, longitude: 12.5 },
        { question: { house: 7 } },
      );

    expect(fuori).toThrowError(ChartError);
    expect(fuori).toThrowError(expect.objectContaining({ code: 'DATA_NON_VALIDA' }));
  });

  const ROMA = { latitude: 41.9028, longitude: 12.4964 };

  it('conta le case derivate', () => {
    const horary = computeHoraryLilly(
      { date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' },
      ROMA,
      { question: { house: 7, derivedFrom: 3 } },
    );
    expect(horary.question.effectiveHouse).toBe(9);
  });

  it("rifiuta una casa che non esiste e una domanda senz'ora", () => {
    expect(() =>
      computeHoraryLilly({ date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' }, ROMA, {
        question: { house: 13 },
      }),
    ).toThrow(ChartError);
    expect(() =>
      computeHoraryLilly({ date: '2026-10-27', timezone: 'Europe/Rome' }, ROMA, { question: { house: 2 } }),
    ).toThrow(/ora/);
  });
});

describe('le condizioni di qualità della perfezione, p. 125', () => {
  // Figure di Roma del gennaio 2026, scelte perché ciascuna porta un modo
  // diverso; domanda di settima casa.
  const ROMA = { latitude: 41.9028, longitude: 12.4964 };
  const figura = (date: string, time: string) =>
    computeHoraryLilly({ date, time, timezone: 'Europe/Rome' }, ROMA, { question: { house: 7 } });
  const qualita = (date: string, time: string) => {
    const perfezione = figura(date, time).perfections.find((f) => f.mode === 'congiunzione' || f.mode === 'aspetto');
    return new Map((perfezione?.quality ?? []).map((c) => [c.id, c]));
  };

  it('per la congiunzione dicono la casa in cui si compie, la velocità, e non giudicano la forza', () => {
    // La Luna, signora dell'Ascendente, raggiunge Saturno, signore della 7,
    // che sta in casa 10: la congiunzione si compie in un angolo.
    const q = qualita('2026-01-21', '15:00');
    expect(q.get('casa-della-congiunzione')).toMatchObject({ holds: true, detail: 'In casa 10, angolare.' });
    expect(q.get('veloci')?.holds).toBe(false);
    expect(q.get('forti')?.holds).toBeUndefined();
    expect(q.get('forti')?.detail).toContain('non calcolata');
  });

  it('per il quadrato chiedono dignità a tutti e due e case buone, «otherwise not»', () => {
    // La Luna in casa 6, che a p. 115 vale -2: la casa non è buona.
    const q = qualita('2026-01-15', '15:00');
    expect(q.get('dignita')?.holds).toBe(true);
    expect(q.get('case-buone')).toMatchObject({ holds: false, detail: 'Luna in casa 6, Saturno in casa 10.' });
  });

  it("per l'opposizione cercano la mutua ricezione per domicilio, le case amiche e la Luna", () => {
    const q = qualita('2026-01-02', '15:00');
    expect([...q.keys()]).toEqual(['mutua-per-domicilio', 'case-buone', 'luna']);
    expect(q.get('mutua-per-domicilio')?.holds).toBe(false);
    expect(q.get('luna')?.holds).toBe(false);
  });

  it('per sestile e trigono guardano le case, e «ben dignificato» resta non calcolato', () => {
    const q = qualita('2026-01-01', '09:00');
    expect(q.get('case-buone')).toMatchObject({ holds: false, detail: 'Saturno in casa 2, Sole in casa 12.' });
    expect(q.get('forti')?.holds).toBeUndefined();
  });

  it('per sestile e trigono dicono l\'aspetto malevolo di un terzo che arriva prima, p. 125', () => {
    // «(and meet with no malevolent Aspect to intervene ere they come to be
    // in perfect ✶ or △». Il Sole va al sestile di Saturno del 17 gennaio, e
    // il 10 passa dall'opposizione di Giove. Non è una proibizione, che
    // guarda solo ciò che perfeziona il più pesante, Saturno.
    const h = figura('2026-01-01', '09:00');
    const q = qualita('2026-01-01', '09:00');
    expect([...q.keys()]).toEqual(['case-buone', 'forti', 'nessun-aspetto-malevolo']);
    expect(q.get('nessun-aspetto-malevolo')).toMatchObject({
      page: 125,
      holds: false,
      detail: 'Prima: opposizione di Giove a Sole.',
    });
    expect(h.impediments.map((i) => i.by)).not.toContain('giove');
  });

  it('dicono le letture con cui sono calcolate', () => {
    const letture = figura('2026-01-21', '15:00').readings.join(' ');
    expect(letture).toContain('tutte tranne la 6, l\'8 e la 12');
    expect(letture).toContain('nella casa del grado in cui si compie');
    expect(letture).toContain('vuol dire non peregrino');
    expect(letture).toContain('un tipo di aspetto e non l\'aspetto di un malefico');
    expect(letture).toContain('La Luna cosignificatrice non conta');
  });
});

describe('la Luna cosignificatrice, p. 124', () => {
  const ROMA = { latitude: 41.9028, longitude: 12.4964 };

  it('non proibisce, ma resta a contare quando è lei un significatore', () => {
    // Un anno di figure di settima e decima casa: la Luna cosignificatrice
    // non compare mai fra i proibitori. Venti figure intere stanno sui tre
    // secondi in locale e hanno passato i cinque predefiniti sulla CI: il
    // tetto è largo apposta, perché il test misura la dottrina e non la
    // velocità.
    for (let giorno = 0; giorno < 60; giorno += 6) {
      const date = new Date(Date.UTC(2026, 0, 1 + giorno)).toISOString().slice(0, 10);
      for (const house of [7, 10]) {
        const h = computeHoraryLilly({ date, time: '14:00', timezone: 'Europe/Rome' }, ROMA, { question: { house } });
        const cosignificatrice = h.significators.some((s) => s.role === 'cosignificatore');
        if (cosignificatrice) {
          expect(h.impediments.filter((f) => f.mode === 'proibizione' && f.by === 'luna'), `${date} casa ${house}`).toEqual([]);
        }
      }
    }
  }, 20_000);

  it('lo dice fra le letture', () => {
    const h = computeHoraryLilly({ date: '2026-01-21', time: '15:00', timezone: 'Europe/Rome' }, ROMA, { question: { house: 7 } });
    expect(h.readings.join(' ')).toContain('La Luna no, quando è cosignificatrice di chi chiede');
  });
});

/**
 * Altre figure del libro II, per la verifica: ciò che Lilly afferma nel
 * giudizio, e le posizioni che stampa nella figura entro un grado (le sue
 * effemeridi sbagliano di qualche primo). Le date sono giuliane nel libro e
 * gregoriane qui. Le trascrizioni sono nella copia locale della fonte.
 */
describe('altre figure del libro II', () => {
  const LONDRA = { latitude: 51.5074, longitude: -0.1278 };
  const vicino = (longitudine: number | undefined, segno: number, gradi: number, primi: number) =>
    expect(Math.abs((longitudine ?? NaN) - (segno * 30 + gradi + primi / 60))).toBeLessThan(1);

  describe('«Where an absent Brother was?», pp. 196-197', () => {
    // «Friday 7 Novem 1645 hora meridiana»: il 17 novembre gregoriano, al
    // mezzogiorno vero, che allora cadeva verso le 11:45 di tempo medio.
    const h = computeHoraryLilly({ date: '1645-11-17', time: '11:45', timezone: 'Europe/London' }, LONDRA, {
      question: { house: 3 },
    });
    const pos = (id: string) => h.chart.bodies.find((b) => b.id === id)?.longitude;

    it('ha le posizioni della figura', () => {
      vicino(h.chart.angles?.ascendant, 9, 20, 27); // Ascendente 20°27' ♑
      vicino(pos('luna'), 7, 15, 29);
      vicino(pos('mercurio'), 7, 8, 28);
      vicino(pos('venere'), 8, 28, 53);
      vicino(pos('marte'), 7, 29, 10);
      vicino(pos('giove'), 3, 4, 55);
      vicino(pos('saturno'), 0, 29, 13);
    });

    it('dà a Saturno chi chiede e a Venere il fratello', () => {
      expect(h.significators.map((s) => [s.role, s.body])).toEqual([
        ['querente', 'saturno'],
        ['quesito', 'venere'],
        ['cosignificatore', 'luna'],
      ]);
    });

    it('trova la Luna separata dal trigono di Giove e diretta alla congiunzione del Sole', () => {
      // «the separation of the ☽ was good, viz. from a △ dexter of ♃, and
      // her next application to a ☌ of ☉». Fra le due c'è la congiunzione con
      // Mercurio, che Lilly non nomina.
      const luna = h.courses.find((c) => c.body === 'luna')!;
      expect(luna.separations.map((e) => (e.kind === 'aspetto' ? [e.aspect, e.with] : []))).toContainEqual([
        'trigono',
        'giove',
      ]);
      expect(luna.events[0]).toMatchObject({ kind: 'aspetto', aspect: 'congiunzione', with: 'sole' });
      // «she neither applyed to one significator or other».
      const applicazioni = luna.events.filter((e) => e.kind === 'aspetto').map((e) => (e.kind === 'aspetto' ? e.with : ''));
      expect(applicazioni).not.toContain('saturno');
      expect(applicazioni).not.toContain('venere');
    });

    it('non trova aspetti di Mercurio o di Marte a Venere', () => {
      // «♀ … is no manner of way afflicted either by ☿ … or by ♂».
      const aVenere = h.chart.aspects.filter(
        (a) => [a.from, a.to].includes('venere') && (['mercurio', 'marte'] as const).some((x) => [a.from, a.to].includes(x)),
      );
      expect(aVenere).toEqual([]);
    });
  });

  describe('«A Lady, if marry the Gentleman desired?», pp. 385-388', () => {
    // «♂ 16. June 1646, 19.26 P.M.», «Hor: astr: ♄», «☽ a vac: ad ☍ ☉»: ore
    // astronomiche dal mezzogiorno del 16, cioè le 7:26 del 17 giugno
    // giuliano, il 27 gregoriano. Ascendente 17°11' ♌, ☉ 5°31' ♋, ♄ 14°53' ♉.
    const h = computeHoraryLilly({ date: '1646-06-27', time: '07:26', timezone: 'Europe/London' }, LONDRA, {
      question: { house: 7 },
    });
    const pos = (id: string) => h.chart.bodies.find((b) => b.id === id)?.longitude;

    it('ha le posizioni della figura', () => {
      // L'Ascendente del motore è a 15°56' ♌: oltre un grado dalla figura,
      // quanto fanno cinque minuti d'orologio.
      expect(Math.abs((h.chart.angles?.ascendant ?? NaN) - (4 * 30 + 17 + 11 / 60))).toBeLessThan(1.5);
      vicino(pos('sole'), 3, 5, 31);
      vicino(pos('saturno'), 1, 14, 53);
      expect(h.chart.dignities!.lilly!.conditions.hour).toMatchObject({ ruler: 'saturno' });
      expect(h.significators.map((s) => s.body)).toEqual(['sole', 'saturno', 'luna']);
    });

    it('trova il sestile dei significatori il 27 giugno giuliano, senza impedimenti', () => {
      // «♄ and ☉ came to ✶ aspect the 27th of the same moneth»; «no manner
      // of prohibition, abscission or frustration».
      const sestile = h.perfections.find((f) => f.mode === 'aspetto');
      expect(sestile).toMatchObject({ aspect: 'sestile' });
      expect(sestile?.exact?.slice(0, 10)).toBe('1646-07-07');
      expect(h.impediments).toEqual([]);
    });

    it('non conta fra gli aspetti malevoli l\'opposizione della Luna al Sole, che Lilly legge a favore', () => {
      // «the application of the ☽ to the Lord of the ascendant, though by ☍,
      // yet with Reception, was another small argument».
      const sole = h.courses.find((c) => c.body === 'sole')!;
      expect(sole.events[0]).toMatchObject({ aspect: 'opposizione', with: 'luna' });
      const sestile = h.perfections.find((f) => f.mode === 'aspetto');
      expect(sestile?.quality?.find((c) => c.id === 'nessun-aspetto-malevolo')).toMatchObject({ holds: true });
    });
  });

  describe('«If I should purchase Master B. his houses», pp. 219-221', () => {
    // «31 Mar. 1634, 6 Hor. P.M.», «Dns diei ☽, Hor: astr ☉», «☽ a ☌ ♂ ad □
    // ♄»: il 10 aprile gregoriano, la domanda di Lilly stesso sulla casa in
    // cui ancora viveva nel 1647.
    const h = computeHoraryLilly({ date: '1634-04-10', time: '18:00', timezone: 'Europe/London' }, LONDRA, {
      question: { house: 4 },
    });
    const pos = (id: string) => h.chart.bodies.find((b) => b.id === id)?.longitude;
    const condizioni = h.chart.dignities!.lilly!.conditions;
    const di = (id: string) => condizioni.bodies.find((b) => b.id === id)!;

    it('ha le posizioni della figura', () => {
      vicino(h.chart.angles?.ascendant, 6, 13, 45); // ♎
      vicino(pos('luna'), 5, 19, 38);
      vicino(pos('mercurio'), 1, 3, 38);
      vicino(pos('giove'), 2, 25, 32);
      vicino(pos('saturno'), 8, 21, 25);
      expect(condizioni.hour).toMatchObject({ dayRuler: 'luna', ruler: 'sole' });
    });

    it('trova Venere che applica al trigono di Saturno, e tutti e due che si avvicinano', () => {
      // «♀ was applying to a △ of ♄, Lord of the fourth … both Significators
      // strongly applyed to a △ aspect, viz. ♄ and ♀, for ♄ is Retrograde».
      expect(h.significators.slice(0, 2).map((s) => s.body)).toEqual(['venere', 'saturno']);
      const trigono = h.perfections.find((f) => f.mode === 'aspetto');
      expect(trigono).toMatchObject({ aspect: 'trigono' });
      expect(trigono?.events[0]).toMatchObject({ approaching: ['body', 'other'] });
      expect(di('saturno').motion.direction).toBe('retrogrado');
      expect(di('saturno').angularity).toBe('cadente');
    });

    it('trova il Sole in settima che riceve Venere per esaltazione, e in trigono con Saturno', () => {
      expect(di('sole').house).toBe(7);
      expect(h.chart.dignities!.receptions.single).toContainEqual(
        expect.objectContaining({ receiver: 'sole', received: 'venere', by: expect.arrayContaining(['esaltazione']) }),
      );
      expect(
        h.chart.aspects.find((a) => [a.from, a.to].includes('sole') && [a.from, a.to].includes('saturno')),
      ).toMatchObject({ aspect: 'trigono' });
    });

    it('conta anche quello che Lilly non conta: il Sole che perfeziona prima con Saturno', () => {
      // Il trigono del Sole a Saturno si compie prima di quello di Venere, e
      // per la regola di pp. 110-111 è una proibizione. Lilly scrive invece
      // «had no abscission or frustration ere the perfect aspect» e lo legge
      // a favore («the ☉ was in perfect △ with ♄ … Lord of my eleventh»).
      // Il motore segue la regola, e la divergenza resta scritta qui.
      expect(h.impediments).toContainEqual(expect.objectContaining({ mode: 'proibizione', by: 'sole' }));
    });

    it('non conta fra gli aspetti malevoli il quadrato e l\'opposizione della Luna, come Lilly', () => {
      // Prima del trigono la Luna fa quadrato a Saturno e opposizione a
      // Venere, e Lilly scrive «had no abscission or frustration ere the
      // perfect aspect»: la cosignificatrice non interviene (p. 124).
      const venere = h.courses.find((c) => c.body === 'venere')!;
      expect(venere.events[0]).toMatchObject({ aspect: 'opposizione', with: 'luna' });
      const trigono = h.perfections.find((f) => f.mode === 'aspetto');
      expect(trigono?.quality?.find((c) => c.id === 'nessun-aspetto-malevolo')).toMatchObject({ holds: true });
    });

    it('trova Marte retrogrado, Giove cadente in esilio, la Luna da Marte al quadrato di Saturno', () => {
      expect(di('marte').motion.direction).toBe('retrogrado');
      expect(di('giove').angularity).toBe('cadente');
      expect(h.chart.dignities!.lilly!.bodies.find((b) => b.id === 'giove')?.dignities).toContain('esilio');
      const luna = h.courses.find((c) => c.body === 'luna')!;
      expect(luna.lastPerfected).toMatchObject({ aspect: 'congiunzione', with: 'marte' });
      expect(luna.events[0]).toMatchObject({ aspect: 'quadrato', with: 'saturno' });
    });
  });

  describe('«If one were with Child of a Male or Female», pp. 240-241', () => {
    // «7 Apri. 1645, 2h 15' P.M.», «Dns diei, hor. ☽», «☽ a □♀ ad □☿»: il
    // 17 aprile gregoriano.
    const h = computeHoraryLilly({ date: '1645-04-17', time: '14:15', timezone: 'Europe/London' }, LONDRA, {
      question: { house: 5 },
    });
    const condizioni = h.chart.dignities!.lilly!.conditions;
    const di = (id: string) => condizioni.bodies.find((b) => b.id === id)!;
    const cuspide = (n: number) => h.chart.houses.find((c) => c.number === n)!.longitude;

    it('ha le cuspidi della figura entro pochi primi', () => {
      vicino(cuspide(1), 5, 8, 50);
      vicino(cuspide(2), 5, 29, 50);
      vicino(cuspide(3), 6, 25, 29);
      vicino(cuspide(5), 9, 14, 1);
      vicino(cuspide(6), 10, 15, 50);
    });

    it("ha il giorno e l'ora della Luna, e la Luna dal quadrato di Venere al quadrato di Mercurio", () => {
      // Il testo di p. 241 scrive «♃ Lord of the Houre», contro la figura:
      // il motore dà l'ora della Luna fino alle 14:17, come la figura.
      expect(condizioni.hour).toMatchObject({ dayRuler: 'luna', ruler: 'luna' });
      const luna = h.courses.find((c) => c.body === 'luna')!;
      expect(luna.lastPerfected).toMatchObject({ aspect: 'quadrato', with: 'venere' });
      expect(luna.events[0]).toMatchObject({ aspect: 'quadrato', with: 'mercurio' });
    });

    it('trova le testimonianze di p. 241 che si calcolano', () => {
      // ♍ sorge, ♑ sulla quinta: Mercurio e Saturno.
      expect(h.significators.slice(0, 2).map((s) => s.body)).toEqual(['mercurio', 'saturno']);
      const segno = (id: string) => h.chart.bodies.find((b) => b.id === id)!.sign;
      expect([segno('mercurio'), segno('saturno'), segno('giove')]).toEqual(['ariete', 'ariete', 'gemelli']);
      expect(segno('luna')).toBe('capricorno');
      // «☿ Applying to ♂ his □».
      const mercurio = h.courses.find((c) => c.body === 'mercurio')!;
      expect(mercurio.events.find((e) => e.kind === 'aspetto' && e.with === 'marte')).toMatchObject({
        aspect: 'quadrato',
      });
      // «♄ In a house» maschile: la nona.
      expect(di('saturno').house).toBe(9);
    });

    it('mette la Luna in quarta per sei primi, dove Lilly la mette in quinta', () => {
      // Lilly la stampa a 9°50' ♑, a 4°11' dalla cuspide della quinta (14°1'),
      // e con la regola dei cinque gradi la conta in quinta, casa maschile. Il
      // motore la ha a 8°53', a cinque gradi e sei primi: un confine, non una
      // regola diversa.
      expect(di('luna').house).toBe(4);
      expect(cuspide(5) - h.chart.bodies.find((b) => b.id === 'luna')!.longitude).toBeGreaterThan(5);
      expect(cuspide(5) - h.chart.bodies.find((b) => b.id === 'luna')!.longitude).toBeLessThan(5.2);
    });
  });

  describe('«A sick Doctor, what was his Disease?», p. 286', () => {
    // «1645, ♃ 8 Maij, 6h 15' P.M., hor: astr: ♀», «☽ a △ ☿ ad □ ☉ et ✶ ♄»:
    // il 18 maggio gregoriano. Una domanda di malattia: qui si provano solo i
    // fatti del cielo, non il giudizio.
    const h = computeHoraryLilly({ date: '1645-05-18', time: '18:15', timezone: 'Europe/London' }, LONDRA, {
      question: { house: 6 },
    });
    const pos = (id: string) => h.chart.bodies.find((b) => b.id === id)?.longitude;

    it('ha le posizioni, il giorno e l\'ora della figura', () => {
      expect(h.chart.angles && Math.floor(h.chart.angles.ascendant / 30)).toBe(7); // «The Signe ascending … is ♏»
      vicino(pos('sole'), 1, 28, 0);
      vicino(pos('venere'), 1, 13, 54);
      vicino(pos('mercurio'), 2, 14, 57);
      vicino(pos('saturno'), 0, 28, 32);
      vicino(pos('luna'), 10, 27, 57);
      expect(h.chart.dignities!.lilly!.conditions.hour).toMatchObject({ dayRuler: 'giove', ruler: 'venere' });
    });

    it('trova la Luna dal trigono di Mercurio al quadrato del Sole e al sestile di Saturno', () => {
      const luna = h.courses.find((c) => c.body === 'luna')!;
      expect(luna.lastPerfected).toMatchObject({ aspect: 'trigono', with: 'mercurio' });
      const prossimi = luna.events.filter((e) => e.kind === 'aspetto').slice(0, 2);
      expect(prossimi).toMatchObject([
        { aspect: 'quadrato', with: 'sole' },
        { aspect: 'sestile', with: 'saturno' },
      ]);
    });
  });

  describe('«Whether the Sick would live or dye», p. 289', () => {
    // «Die Mercurij 16 Julij 1645, 7h 22' A.M., hor: ♄»: il 26 luglio
    // gregoriano. Come sopra, solo i fatti del cielo.
    const h = computeHoraryLilly({ date: '1645-07-26', time: '07:22', timezone: 'Europe/London' }, LONDRA, {
      question: { house: 6 },
    });
    const pos = (id: string) => h.chart.bodies.find((b) => b.id === id)?.longitude;
    const di = (id: string) => h.chart.dignities!.lilly!.conditions.bodies.find((b) => b.id === id)!;

    it('ha le posizioni, il giorno e l\'ora della figura', () => {
      vicino(pos('sole'), 4, 3, 29);
      vicino(pos('giove'), 2, 25, 12);
      vicino(pos('saturno'), 1, 4, 12);
      expect(h.chart.dignities!.lilly!.conditions.hour).toMatchObject({ dayRuler: 'mercurio', ruler: 'saturno' });
    });

    it('trova la Vergine sorgente con Marte e la Luna in prima, e Saturno signore della sesta in Toro', () => {
      // «♍ … most afflicted by the corporall presence of ♂»; «♒ being the
      // Signe of the sixt … and ♄ who is Lord of the sixt house is in ♉»; la
      // Luna «afflicted by her proximity to ♂ and posited in the ascendant».
      expect(Math.floor(h.chart.angles!.ascendant / 30)).toBe(5);
      expect(di('marte').house).toBe(1);
      expect(di('luna').house).toBe(1);
      expect(h.chart.houses.find((c) => c.number === 6)?.sign).toBe('acquario');
      expect(h.significators.find((s) => s.role === 'quesito')).toMatchObject({ body: 'saturno', sign: 'toro' });
    });
  });

  describe('«A Report that Cambridge was taken by the King\'s Forces», p. 200', () => {
    // «11. Apr. 1643, 4h 31' P.M.»: il 21 aprile gregoriano.
    const h = computeHoraryLilly({ date: '1643-04-21', time: '16:31', timezone: 'Europe/London' }, LONDRA, {
      question: { house: 7 },
    });
    const pos = (id: string) => h.chart.bodies.find((b) => b.id === id)?.longitude;
    const condizioni = h.chart.dignities!.lilly!.conditions;

    it('ha le posizioni della figura', () => {
      vicino(h.chart.angles?.ascendant, 6, 4, 37); // ♎
      vicino(h.chart.angles?.midheaven, 3, 6, 10); // ♋
      vicino(pos('sole'), 1, 1, 23);
      vicino(pos('luna'), 2, 12, 43);
      vicino(pos('marte'), 3, 1, 50);
      vicino(pos('saturno'), 0, 2, 7);
    });

    it('ha il giorno di Marte e l\'ora di Venere, come stampa la figura', () => {
      expect(condizioni.hour).toMatchObject({ dayRuler: 'marte', ruler: 'venere' });
    });

    it('dà Venere esaltata a chi chiede e Marte, signore della settima, al nemico', () => {
      expect(h.significators.slice(0, 2).map((s) => s.body)).toEqual(['venere', 'marte']);
      expect(h.chart.dignities!.lilly!.bodies.find((b) => b.id === 'venere')?.dignities).toContain('esaltazione');
      // «♂ … entring his Fall, viz. ♋, and afflicted by □ of ♄».
      expect(h.chart.dignities!.lilly!.bodies.find((b) => b.id === 'marte')?.dignities).toContain('caduta');
      expect(
        h.chart.aspects.find((a) => [a.from, a.to].includes('marte') && [a.from, a.to].includes('saturno')),
      ).toMatchObject({ aspect: 'quadrato' });
    });

    it('trova la Luna cadente, separata dal sestile di Giove e diretta al quadrato di Venere', () => {
      // «☽ a ✶♃ ad □♀», al centro della figura; «I found the ☽ cadent».
      const luna = h.courses.find((c) => c.body === 'luna')!;
      expect(luna.lastPerfected).toMatchObject({ kind: 'aspetto', aspect: 'sestile', with: 'giove' });
      expect(luna.events[0]).toMatchObject({ kind: 'aspetto', aspect: 'quadrato', with: 'venere' });
      expect(condizioni.bodies.find((b) => b.id === 'luna')?.angularity).toBe('cadente');
      // Giove «placed in the seventh».
      expect(condizioni.bodies.find((b) => b.id === 'giove')?.house).toBe(7);
    });
  });
});

describe('i raggi alle cuspidi e alla Parte di Fortuna (p. 208)', () => {
  // Le cuspidi sono quelle stampate: l'ora di Lilly e la nostra differiscono di
  // minuti, e una cuspide ne risente di gradi. I pianeti sono del motore, che
  // sulle figure combacia entro pochi primi salvo la Luna.
  const g = (segno: number, gradi: number, primi = 0): number => segno * 30 + gradi + primi / 60;
  const raggi = (date: string, time: string, cuspidi: Record<number, number>, fortuna?: number): HoraryRay[] => {
    const { bodies } = computeSky({ date, time, timezone: 'Europe/London' });
    return raggiDiLilly(
      bodies,
      Object.entries(cuspidi).map(([number, longitude]) => ({ number: Number(number), longitude })),
      fortuna,
    );
  };
  const di = (lista: HoraryRay[], body: BodyId, house?: number): HoraryRay | undefined =>
    lista.find((r) => r.body === body && r.house === house);

  // [pagina, data gregoriana, ora, cuspidi, Parte, i raggi nominati]
  type Nominato = [BodyId, number | undefined, AspectId, 'sinistro' | 'destro' | undefined, number];
  const CASI: [string, string, string, Record<number, number>, number | undefined, Nominato[]][] = [
    ['155', '1638-07-30', '11:45', { 1: g(6, 25, 23) }, undefined, [['venere', 1, 'trigono', 'sinistro', -3]]],
    [
      '162',
      '1645-01-07',
      '15:20',
      { 1: g(3, 11, 33) },
      undefined,
      [
        ['saturno', 1, 'quadrato', 'sinistro', 3.1],
        ['luna', 1, 'sestile', 'sinistro', 5.3],
        ['sole', 1, 'opposizione', undefined, 6.35],
      ],
    ],
    [
      '181 e 187',
      '1634-07-26',
      '11:06',
      { 1: g(6, 14, 13), 2: g(7, 6, 35) },
      g(7, 0, 10),
      [
        ['giove', 1, 'quadrato', 'sinistro', 3.3],
        ['sole', 2, 'quadrato', 'sinistro', -3.4],
        ['sole', undefined, 'quadrato', 'sinistro', 3],
      ],
    ],
    ['436', '1643-02-05', '09:27', { 9: g(8, 27) }, undefined, [['saturno', 9, 'quadrato', 'destro', -4]]],
    [
      '453',
      '1642-12-08',
      '09:23',
      { 10: g(7, 10) },
      undefined,
      [
        ['luna', 10, 'trigono', 'sinistro', 0],
        ['giove', 10, 'trigono', 'destro', 0.4],
      ],
    ],
    // Senza data nel libro: i pianeti sono di questo giorno.
    [
      '455',
      '1643-03-28',
      '17:55',
      { 1: g(6, 4, 6), 10: g(3, 5, 25), 11: g(4, 14) },
      undefined,
      [
        ['sole', 11, 'trigono', 'sinistro', -6],
        ['sole', 1, 'opposizione', undefined, 4],
        ['sole', 10, 'quadrato', 'sinistro', 2.5],
      ],
    ],
    ['473', '1644-05-24', '00:29', { 1: g(10, 13, 30) }, undefined, [['giove', 1, 'quadrato', 'destro', 0.65]]],
  ];

  it.each(CASI)('a p. %s trova quelli che Lilly nomina', (_pagina, date, time, cuspidi, fortuna, nominati) => {
    const lista = raggi(date, time, cuspidi, fortuna);
    for (const [body, house, aspect, side, offset] of nominati) {
      const raggio = di(lista, body, house);
      expect(raggio, `${body} → ${house ?? 'Parte'}`).toMatchObject({ aspect });
      expect(raggio?.side).toBe(side);
      expect(Math.abs(raggio!.offset - offset)).toBeLessThan(0.4);
      expect(raggio?.page).toBe(house === undefined ? 145 : 208);
    }
  });

  it('a p. 455 il Sole applica alla cuspide, e da un’opposizione passata si separa', () => {
    const lista = raggi('1643-03-28', '17:55', { 1: g(6, 4, 6), 11: g(4, 14) });
    expect(di(lista, 'sole', 11)?.applying).toBe(true);
    expect(di(lista, 'sole', 1)?.applying).toBe(false);
  });

  it('lascia fuori i quattro che Lilly nomina oltre la metà, nel solo segno', () => {
    expect(di(raggi('1645-01-07', '15:20', { 1: g(3, 11, 33) }), 'mercurio', 1)).toBeUndefined();
    expect(di(raggi('1646-09-08', '16:05', { 6: g(2, 21) }), 'mercurio', 6)).toBeUndefined();
    expect(di(raggi('1644-04-08', '10:12', { 7: g(9, 19, 52) }), 'saturno', 7)).toBeUndefined();
    expect(di(raggi('1643-02-05', '09:27', { 9: g(8, 27) }), 'giove', 9)).toBeUndefined();
  });

  it('si ferma alla metà, non conta la congiunzione, i Nodi né i moderni, e gira attorno allo zero', () => {
    const uno = (id: BodyId, longitude: number, speed = 1): { id: BodyId; longitude: number; speed: number }[] => [
      { id, longitude, speed },
    ];
    const cuspide = [{ number: 1, longitude: 1 }];
    // Saturno, metà 5°: il suo sestile sinistro cade a 356°, cinque gradi prima.
    expect(raggiDiLilly(uno('saturno', 296), cuspide, undefined)).toMatchObject([
      { aspect: 'sestile', side: 'sinistro', longitude: 356, offset: -5, moiety: 5, applying: true },
    ]);
    expect(raggiDiLilly(uno('saturno', 296, -1), cuspide, undefined)[0]?.applying).toBe(false);
    expect(raggiDiLilly(uno('saturno', 295.99), cuspide, undefined)).toEqual([]);
    expect(raggiDiLilly(uno('saturno', 1), cuspide, 1)).toEqual([]);
    expect(raggiDiLilly(uno('nodo-nord', 61), cuspide, undefined)).toEqual([]);
    expect(raggiDiLilly(uno('urano', 61), cuspide, undefined)).toEqual([]);
    expect(raggiDiLilly(uno('saturno', 61), [], 1)).toMatchObject([
      { to: 'parte-di-fortuna', aspect: 'sestile', side: 'destro', page: 145 },
    ]);
  });

  it('sono nel tema orario, per casa e poi dal più stretto', () => {
    const h = computeHoraryLilly(
      { date: '1634-07-26', time: '11:06', timezone: 'Europe/London' },
      { latitude: 51.5074, longitude: -0.1278 },
      { question: { house: 2 } },
    );
    expect(di(h.rays, 'sole', 2)).toMatchObject({ aspect: 'quadrato', side: 'sinistro' });
    expect(di(h.rays, 'sole')).toMatchObject({ to: 'parte-di-fortuna', aspect: 'quadrato' });
    const case_ = h.rays.map((r) => r.house ?? 13);
    expect(case_).toEqual([...case_].sort((a, b) => a - b));
    const prima = h.rays.filter((r) => r.house === 1).map((r) => Math.abs(r.offset));
    expect(prima).toEqual([...prima].sort((a, b) => a - b));
    const testo = formatHoraryCompact(h);
    expect(testo).toContain('RAGGI ALLE CUSPIDI (p. 208)');
    expect(testo).toMatch(/cuspide 2 +Sole quadrato sinistro, scarto -4°\d\d' entro 8°30', applica/);
    expect(testo).toMatch(/Parte di Fortuna Sole quadrato sinistro, scarto \+2°\d\d'/);
  });
});

describe('gli aspetti nei segni di ascensione lunga e breve (p. 92)', () => {
  const LONDRA = { latitude: 51.5074, longitude: -0.1278 };
  const oraria = (date: string, time: string, house: number, latitude = LONDRA.latitude) =>
    computeHoraryLilly({ date, time, timezone: 'Europe/London' }, { ...LONDRA, latitude }, { question: { house } });

  // Le classi di Londra nel 1647: la lista di p. 92.
  const NORD = classiDiAscensione(LONDRA.latitude, 2322500);
  const asc = (aspect: AspectId, one: ZodiacSign, other: ZodiacSign) => ascensioneDiLilly(aspect, one, other, NORD);

  it('nomina solo i casi di Lilly, e solo fra segni della stessa classe', () => {
    expect(asc('quadrato', 'cancro', 'bilancia')).toMatchObject({ kind: 'lunga', equivalent: 'trigono' });
    expect(asc('sestile', 'vergine', 'cancro')).toMatchObject({ kind: 'lunga', equivalent: 'quadrato' });
    const breve = asc('quadrato', 'gemelli', 'pesci');
    expect(breve).toEqual({ kind: 'breve', pages: [196, 201, 355] });
    expect(asc('trigono', 'capricorno', 'toro')).toBeUndefined();
    expect(asc('sestile', 'pesci', 'toro')).toBeUndefined();
    expect(asc('trigono', 'cancro', 'scorpione')).toBeUndefined();
    expect(asc('quadrato', 'ariete', 'cancro')).toBeUndefined();
    // Il capo della divisione: lunghi dal Cancro al Sagittario.
    expect(asc('sestile', 'bilancia', 'sagittario')?.kind).toBe('lunga');
    expect(asc('quadrato', 'sagittario', 'pesci')).toBeUndefined();
  });

  it('calcola le classi col segno contro la sfera retta: la lista di p. 92 a nord, il rovescio a sud', () => {
    const LUNGHI: ZodiacSign[] = ['cancro', 'leone', 'vergine', 'bilancia', 'scorpione', 'sagittario'];
    const lista = (lunga: 'lunga' | 'breve') =>
      Object.fromEntries(ZODIAC_SIGNS.map((s) => [s, LUNGHI.includes(s) ? lunga : lunga === 'lunga' ? 'breve' : 'lunga']));
    const oggi = 2461380; // dicembre 2026
    // Vicino all'equatore il criterio non ha l'eccezione di Clavius (p. 466): ♊ e ♑ restano brevi.
    for (const latitude of [0.2, 6, 23.5, 51.5, 66]) {
      expect(classiDiAscensione(latitude, oggi)).toEqual(lista('lunga'));
      expect(classiDiAscensione(-latitude, oggi)).toEqual(lista('breve'));
    }
    expect(classiDiAscensione(0, oggi)).toEqual({});
    // A 70° i segni attorno ai solstizi non sorgono interi; l'Ariete sì (δ ≤ 11,5°).
    const polare = classiDiAscensione(70, oggi);
    expect(Object.keys(polare)).toEqual(['ariete', 'vergine', 'bilancia', 'pesci']);
    expect(polare).toMatchObject({ ariete: 'breve', vergine: 'lunga' });
  });

  // [pagina, data gregoriana, ora, casa, i due, aspetto, che cosa ne esce]
  const CASI: [string, string, string, number, BodyId, BodyId, AspectId, object][] = [
    ['201', '1643-04-21', '16:31', 3, 'luna', 'venere', 'quadrato', { kind: 'breve' }],
    ['220', '1634-04-10', '18:00', 4, 'luna', 'saturno', 'quadrato', { kind: 'lunga', equivalent: 'trigono' }],
    ['290', '1645-07-26', '07:22', 6, 'luna', 'mercurio', 'sestile', { kind: 'lunga', equivalent: 'quadrato' }],
    ['401', '1643-04-27', '18:50', 4, 'luna', 'marte', 'sestile', { kind: 'lunga', equivalent: 'quadrato' }],
  ];
  it.each(CASI)('p. %s', (pagina, date, time, house, uno, altro, aspect, atteso) => {
    const h = oraria(date, time, house);
    const fra = (a: { from: BodyId; to: BodyId }): boolean => [a.from, a.to].includes(uno) && [a.from, a.to].includes(altro);
    expect(h.chart.aspects.find(fra)).toMatchObject({ aspect });
    const trovato = h.ascensions?.find(fra);
    expect(trovato).toMatchObject({ aspect, ascension: atteso });
    expect(trovato?.ascension.pages).toContain(Number(pagina));
  });

  it('a p. 157 il quadrato di Mercurio a Giove è fra segni lunghi, ma Giove non è un significatore', () => {
    // «both of them being in Signes of long ascensions»; «☿ wants ten degrees of the □».
    const h = oraria('1638-07-30', '11:45', 11);
    const segno = (id: BodyId) => h.chart.bodies.find((b) => b.id === id)!.sign;
    expect([segno('mercurio'), segno('giove')]).toEqual(['cancro', 'bilancia']);
    expect(asc('quadrato', segno('mercurio'), segno('giove'))).toMatchObject({ equivalent: 'trigono' });
    expect(h.ascensions?.some((x) => x.from === 'giove' || x.to === 'giove')).toBe(false);
  });

  it('a p. 181 e p. 187 segna il quadrato di Giove all\'Ascendente e quello del Sole alla seconda', () => {
    // Il primo Lilly lo dice un trigono, il secondo affligge: il dato è lo stesso.
    const h = oraria('1634-07-26', '11:06', 2);
    for (const [body, house] of [['giove', 1], ['sole', 2]] as const) {
      const raggio = h.rays.find((r) => r.body === body && r.house === house);
      expect(raggio).toMatchObject({ aspect: 'quadrato', ascension: { kind: 'lunga', equivalent: 'trigono' } });
    }
    // Della Parte di Fortuna Lilly non lo dice mai.
    expect(h.rays.find((r) => r.body === 'sole' && r.house === undefined)?.ascension).toBeUndefined();
    expect(formatHoraryCompact(h)).toMatch(/cuspide 2 +Sole quadrato.*ascensione lunga, per Lilly come un trigono \(pp\. 157/);
  });

  it('a p. 401 segna un sestile fuori segno, dal Leone al Cancro, come Lilly', () => {
    const h = oraria('1643-04-27', '18:50', 4);
    const segno = (id: BodyId) => h.chart.bodies.find((b) => b.id === id)!.sign;
    expect([segno('luna'), segno('marte')]).toEqual(['leone', 'cancro']);
    expect(h.ascensions).toMatchObject([{ aspect: 'sestile', ascension: { kind: 'lunga' } }]);
  });

  it('scrive nel testo compatto gli aspetti fra i significatori', () => {
    const testo = formatHoraryCompact(oraria('1643-04-27', '18:50', 4));
    expect(testo).toContain('ASCENSIONI LUNGHE E BREVI (p. 92)');
    expect(testo).toMatch(/Luna sestile Marte|Marte sestile Luna/);
    expect(testo).toContain('come un quadrato (pp. 290, 401)');
  });

  it('legge la perfezione coi segni dell\'istante esatto, e tace se non tornano', () => {
    const finding = { mode: 'aspetto', aspect: 'sestile', exact: '2026-01-05T00:00Z' } as HoraryFinding;
    const uno = { ...corso('marte', []), sign: 'cancro' as const };
    const entra = (giorno: number): SignCourse => {
      const e = ingresso(giorno);
      return { ...corso('luna', [{ ...e, kind: 'ingresso', sign: 'vergine', from: 'leone', retrograde: false }]), sign: 'leone' };
    };
    expect(ascensioneDellIncontro(finding, entra(3), uno, NORD)).toMatchObject({ kind: 'lunga', equivalent: 'quadrato' });
    expect(ascensioneDellIncontro(finding, entra(9), uno, NORD)).toBeUndefined();
    expect(ascensioneDellIncontro({ ...finding, mode: 'traslazione' }, entra(3), uno, NORD)).toBeUndefined();
  });

  it('all\'equatore tace e lo avvisa; a sud rovescia la lista e lo avvisa', () => {
    const nord = oraria('1643-04-21', '16:31', 3);
    expect(nord.warnings.join()).not.toContain('ascensioni');
    expect(nord.warnings.join()).not.toContain('sfera retta');
    const equatore = oraria('1643-04-21', '16:31', 3, 0);
    expect(equatore.ascensions).toBeUndefined();
    expect(formatHoraryCompact(equatore)).toContain('(non segnalate:');
    expect(equatore.rays.every((r) => r.ascension === undefined)).toBe(true);
    expect([...equatore.perfections, ...equatore.impediments].every((f) => f.ascension === undefined)).toBe(true);
    expect(equatore.warnings.filter((w) => w.includes("all'equatore"))).toHaveLength(1);
    const sud = oraria('1643-04-21', '16:31', 3, -33.9);
    expect(sud.ascensions).toBeDefined();
    expect(sud.warnings.filter((w) => w.includes('rovescio della lista'))).toHaveLength(1);
    // Ogni ascensione a sud lega due segni della classe rovesciata.
    const SUD = classiDiAscensione(-33.9, sud.chart.time.julianDayUT);
    const segno = (id: BodyId) => sud.chart.bodies.find((b) => b.id === id)!.sign;
    for (const a of sud.ascensions!) expect([SUD[segno(a.from)], SUD[segno(a.to)]]).toEqual([a.ascension.kind, a.ascension.kind]);
    // Lo stesso istante con l'Ascendente in un segno breve, a nord e a sud: a sud breve è il Cancro.
    const ore = Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, '0')}:00`);
    const brevi = (latitude: number): ZodiacSign[] =>
      ore.flatMap((ora) => {
        const h = oraria('2026-05-01', ora, 7, latitude);
        const detail = h.considerations.find((c) => c.id === 'ascendente-presto')?.detail ?? '';
        return detail.includes('ascensione breve') ? [h.chart.houses.find((c) => c.number === 1)!.sign] : [];
      });
    expect(brevi(45).length).toBeGreaterThan(0);
    expect(brevi(45).every((s) => NORD[s] === 'breve')).toBe(true);
    expect(brevi(-45).length).toBeGreaterThan(0);
    expect(brevi(-45).every((s) => NORD[s] === 'lunga')).toBe(true);
  }, 60_000);

  it('oltre il circolo polare tace i segni che non sorgono interi, e lo avvisa', () => {
    const h = oraria('2026-05-01', '12:00', 7, 70);
    expect(h.warnings.filter((w) => w.includes('circolo polare') && w.includes('cancro'))).toHaveLength(1);
  });

  it('oltre i 78°30\' nessun segno ha classe, e non si dice equatore (voce 71)', () => {
    for (const latitude of [80, -80]) {
      const h = oraria('2026-12-05', '12:00', 7, latitude);
      expect(h.ascensions).toBeUndefined();
      const testo = formatHoraryCompact(h);
      expect(testo).toContain('(non segnalate: a questa latitudine');
      expect(testo).not.toContain("all'equatore nessun segno è lungo");
      expect(h.warnings.join()).not.toContain('rovescio della lista');
      expect(h.warnings.filter((w) => w.includes('circolo polare') && w.includes('ariete'))).toHaveLength(1);
    }
  });

  it('a sud del circolo polare l\'avviso del sud nomina solo i segni con classe (voce 71)', () => {
    const [avviso] = oraria('2026-05-01', '12:00', 7, -70).warnings.filter((w) => w.includes('rovescio della lista'));
    expect(avviso).toContain('qui lunghi');
    expect(avviso).not.toContain('Capricorno ai Gemelli');
    expect(avviso).not.toMatch(/cancro|leone|toro/);
  });
});

describe('le letture di pp. 112 e 126 (voce 93)', () => {
  it('dichiara come legge la frustrazione e la traslazione', () => {
    const letture = HORARY_LILLY_READINGS.join('\n');
    expect(letture).toContain('Solo per corpo');
    expect(letture).toContain('P. 126 vuole anche che i due significatori siano separati');
  });

  it('frustra per corpo, e non per aspetto', () => {
    const con = (aspect: AspectId) =>
      classifyLilly(
        input('mercurio', 'marte', [
          corso('mercurio', [aspetto('marte', 'trigono', 6), ingresso(20)]),
          corso('marte', [aspetto('giove', aspect, 3), aspetto('mercurio', 'trigono', 6)]),
        ]),
      ).impediments;
    // P. 305, «who frustrates their aspect»: l'incontro può essere un aspetto.
    expect(con('congiunzione')).toMatchObject([{ mode: 'frustrazione', by: 'giove' }]);
    for (const aspect of ['sestile', 'quadrato', 'trigono', 'opposizione'] as const) expect(con(aspect)).toEqual([]);
  });

  it('dice se nella traslazione i due significatori non si sono separati, come vuole p. 126', () => {
    const nota = (fraLoro: CourseEvent[]) =>
      classifyLilly(
        input(
          'marte',
          'saturno',
          [
            corso('marte', [ingresso(25)], fraLoro),
            corso('saturno', []),
            corso('mercurio', [aspetto('saturno', 'congiunzione', 4)], [aspetto('marte', 'congiunzione', 1)]),
          ],
          { applyingAtStart: false },
        ),
      ).perfections.find((p) => p.mode === 'traslazione')?.note ?? '';
    expect(nota([])).toContain('separati da una congiunzione, un sestile o un trigono fra loro: qui no');
    expect(nota([aspetto('saturno', 'quadrato', 1)])).toContain('fra loro: qui no');
    expect(nota([aspetto('saturno', 'sestile', 1)])).not.toContain('fra loro');
  });
});

describe('oltre il segno, e le condizioni di chi raccoglie (voce 63)', () => {
  const erigi = (date: string, time: string, house: number, roma = false) =>
    computeHoraryLilly(
      { date, time, timezone: roma ? 'Europe/Rome' : 'Europe/London' },
      roma ? { latitude: 41.9, longitude: 12.48 } : { latitude: 51.5, longitude: -0.1 },
      { question: { house } },
    );

  it('a p. 401 la Luna a fine Leone si compie con Marte in Vergine, e non è una perfezione', () => {
    const h = erigi('1643-04-27', '18:50', 4);
    expect(h.beyondSign).toMatchObject([{ body: 'luna', with: 'marte', aspect: 'sestile', sign: 'vergine', pages: [250, 401, 471] }]);
    const [o] = h.beyondSign;
    expect(o!.exact > o!.leaves.exact).toBe(true);
    expect(h.perfections.some((p) => p.exact === o!.exact)).toBe(false);
    expect(formatHoraryCompact(h)).toMatch(/OLTRE IL SEGNO[^\n]*\nLuna sestile Marte, .* esatto in vergine/);
  });

  it('a p. 471 la Luna a fine Acquario si compie con Saturno in Pesci', () => {
    const h = erigi('1645-10-29', '19:20', 7);
    expect(h.beyondSign).toMatchObject([{ body: 'luna', with: 'saturno', aspect: 'sestile', sign: 'pesci' }]);
  });

  it('a p. 181 non ne ha, e il testo lo dice', () => {
    const h = erigi('1634-07-26', '11:06', 2);
    expect(h.beyondSign).toEqual([]);
    expect(formatHoraryCompact(h)).toContain('(nessuno fra i significatori)');
  });

  it('elenca anche il signore che lascia il segno prima di arrivare all\'altro, e all\'istante l\'aspetto è esatto', () => {
    const h = erigi('2026-03-02', '20:00', 5, true);
    const o = h.beyondSign.find((x) => x.body === 'venere');
    expect(o).toMatchObject({ with: 'saturno', aspect: 'congiunzione', sign: 'ariete' });
    expect(h.perfections.some((p) => p.mode === 'congiunzione')).toBe(false);
    const { bodies } = computeSky({ date: o!.exact.slice(0, 10), time: o!.exact.slice(11, 16), timezone: 'UTC' });
    const [v, s] = ['venere', 'saturno'].map((id) => bodies.find((b) => b.id === id)!.longitude);
    expect(Math.abs(v! - s!)).toBeLessThan(0.01);
  });

  it('non elenca niente che nasca dopo una stazione del più leggero', () => {
    // 13 giugno 2026: la figura della refranazione in `ruota/test/corso.test.ts`.
    const h = erigi('2026-06-13', '13:10', 3, true);
    const stazione = h.impediments.find((f) => f.mode === 'refranazione')!;
    expect(h.beyondSign.some((o) => o.body === stazione.by)).toBe(false);
  });

  it('riporta accanto alla collezione le quattro condizioni di p. 446', () => {
    const f = erigi('2026-03-10', '20:10', 12, true).perfections.find((p) => p.mode === 'collezione')!;
    // P. 126: «they both receive him», i due ricevono chi raccoglie.
    expect(f.definition).toContain('che ricevono in qualche loro dignità (p. 126)');
    expect(f.page).toBe(126);
    expect(f.quality?.map((c) => [c.id, c.page, typeof c.holds])).toEqual([
      ['raccoglie-diretto', 446, 'boolean'],
      ['raccoglie-non-combusto', 446, 'boolean'],
      ['raccoglie-non-cadente', 446, 'boolean'],
      ['raccoglie-nel-segno', 446, 'boolean'],
    ]);
  });

  it('dice quale condizione di p. 446 manca, senza togliere la collezione', () => {
    const condizioni = new Map([
      ['saturno', { id: 'saturno', name: 'Saturno', house: 12, angularity: 'cadente', motion: { direction: 'retrogrado' }, sun: { state: 'combusto' } }],
    ]) as unknown as Parameters<typeof qualitaDellaCollezione>[1];
    const finding = { mode: 'collezione', by: 'saturno', exact: '2026-01-05T00:00Z' } as HoraryFinding;
    const esiti = (giorno: number) =>
      qualitaDellaCollezione(finding, condizioni, new Map([['saturno', corso('saturno', [ingresso(giorno)])]]));
    expect(esiti(3).map((c) => c.holds)).toEqual([false, false, false, false]);
    expect(esiti(3)[3]?.detail).toContain('entra in toro prima');
    expect(esiti(9)[3]?.holds).toBe(true);
  });
});
