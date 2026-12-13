/**
 * Che i tipi ridichiarati in `src/types.ts` combacino con quelli del motore.
 *
 * La duplicazione è deliberata e spiegata là; qui si paga il suo prezzo. Senza
 * questa prova un corpo nuovo in `core` — un asteroide, un punto calcolato —
 * arriverebbe al disegno come glifo mancante, e nessuno se ne accorgerebbe
 * finché non lo si vede: che è esattamente il genere di errore silenzioso per
 * cui la geometria era stata messa alla prova.
 *
 * Il motore lo vedono solo le prove, mai `src`: un test gira dopo che tutto è
 * stato compilato, quindi non crea il ciclo. Questa ne importa anche un
 * valore; quelle del disegno i soli tipi, per costruire una carta fatta come
 * la fa il motore.
 */

import type * as core from '@dodicisegni/core';
import { ASPECTS, BODIES, DEFAULT_BODIES, ZODIAC_SIGNS, computeDistribution } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import {
  ASPECT_MAJOR,
  BODY_GLYPH,
  BODY_LABEL,
  SIGN_ELEMENT,
  SIGN_GLYPH,
  SIGN_MODALITY,
  ZODIAC_ORDER,
  signOfLongitude,
} from '../src/glyphs.js';
import { CHIARA, SCURA } from '../src/palette.js';
import type * as qui from '../src/types.js';
import type { OrariaCorso } from '../src/corso.js';
import type { NatalFigura, OrariaFigura } from '../src/figura.js';
import type { OrariaRuota, WheelChart } from '../src/wheel.js';
import { GRAHA, GRAHA_SIGLA, type SquareChart } from '../src/quadro.js';
import type { LatoSinastria, SinastriaRuota } from '../src/sinastria.js';
import type { DavisonRuota } from '../src/davison.js';
import type { CompositoRuota } from '../src/composito.js';

/**
 * Vale `true` solo se i due tipi si contengono a vicenda. Un `extends` solo
 * lascerebbe passare una dichiarazione più larga o più stretta dell'altra.
 */
type Uguali<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

function combaciano<T extends true>(_prova?: T): void {
  // Il controllo è tutto nel tipo: se non combaciano, non compila.
}

describe('i tipi ridichiarati', () => {
  it('hanno gli stessi valori ammessi di quelli del motore', () => {
    combaciano<Uguali<qui.ZodiacSign, core.ZodiacSign>>();
    combaciano<Uguali<qui.BodyId, core.BodyId>>();
    combaciano<Uguali<qui.AspectId, core.AspectId>>();
    combaciano<Uguali<qui.NatalPointId, core.NatalPointId>>();
    combaciano<Uguali<qui.TransitingPointId, core.TransitingPointId>>();
    combaciano<Uguali<qui.Element, core.Element>>();
    combaciano<Uguali<qui.Modality, core.Modality>>();
    combaciano<Uguali<LatoSinastria, core.SynastrySide>>();

    expect(true).toBe(true);
  });

  it('accettano una carta del motore così com\'è', () => {
    // Il verso che conta: un `NatalChart` deve soddisfare `WheelChart` senza
    // conversioni. Il contrario no — al disegno serve molto meno.
    const natale = (chart: core.NatalChart): qui.CelestialBody[] => [...chart.bodies];
    const cuspidi = (chart: core.NatalChart): qui.House[] => [...chart.houses];
    const assi = (chart: core.NatalChart): qui.Angles | undefined => chart.angles;
    const aspetti = (chart: core.NatalChart): qui.Aspect[] => [...chart.aspects];
    const fortuna = (chart: core.NatalChart): qui.ChartPoint | undefined => chart.partOfFortune;
    const condizioni = (chart: core.NatalChart): WheelChart => chart;
    const cielo = (sky: core.SkyChart): WheelChart => sky;
    const transiti = (t: core.TransitChart): qui.TransitChart => t;

    // E un varga deve soddisfare il quadro. È ciò che fa sì che un renderer
    // solo disegni la carta rashi — che è il D-1 — e tutte le divisionali:
    // `computeVarga(chart, 'd1')` entra qui senza adattamenti. Tutti i varga
    // con i segni, cioè tutti tranne il D-2 di Parashara, che ha la hora di un
    // luminare al posto del segno e non si disegna: `kind` li distingue.
    const quadro = (varga: core.SignVargaChart): SquareChart => varga;

    // E la figura di Lilly, dal tema orario e dal tema natale.
    const oraria = (horary: core.HoraryLilly): OrariaFigura => horary;
    const corso = (horary: core.HoraryLilly): OrariaCorso => horary;
    const figura = (chart: core.NatalChart): NatalFigura => chart;
    const ruotaOraria = (horary: core.HoraryLilly): OrariaRuota => horary;

    // E la sinastria, per la bi-ruota.
    const sinastria = (s: core.Synastry): SinastriaRuota => s;
    // E il tema di Davison, che è una figura come le natali.
    const davison = (d: core.DavisonChart): DavisonRuota => d;
    // E il composito di Hand, coi suoi punti medi.
    const composito = (c: core.CompositeChart): CompositoRuota => c;

    expect([
      natale, cuspidi, assi, aspetti, fortuna, condizioni, cielo, transiti, quadro, oraria, corso, figura, ruotaOraria,
      sinastria, davison, composito,
    ]).toHaveLength(16);
  });

  it('danno una sigla a ogni graha, e solo a quelli', () => {
    // I nove del Jyotisha: se un giorno `BodyId` cambiasse nome a uno di loro,
    // la sigla sparirebbe dal quadro senza che niente fallisca.
    const senzaSigla = GRAHA.filter((id) => !(id in GRAHA_SIGLA));
    expect(senzaSigla).toEqual([]);
    expect(Object.keys(GRAHA_SIGLA)).toHaveLength(GRAHA.length);

    // E ciascuno dev'essere un corpo che il motore calcola davvero.
    const sconosciuti = GRAHA.filter((id) => !DEFAULT_BODIES.includes(id));
    expect(sconosciuti).toEqual([]);
  });
});

describe('le mappe del vocabolario', () => {
  it('coprono ogni corpo che il motore calcola davvero', () => {
    // Non una lista scritta a mano: quella del motore, così che aggiungerci un
    // corpo faccia fallire qui invece che comparire come glifo mancante.
    const mancanti = DEFAULT_BODIES.filter((id) => !(id in BODY_GLYPH));
    expect(mancanti).toEqual([]);

    // La copertura la fa anche il tipo — `Record<BodyId, string>` non compila
    // se manca una chiave — ma non basta: non dice nulla sulle chiavi di
    // troppo, che resterebbero se `BodyId` si restringesse.
    const conosciuti = new Set<string>(ZODIAC_ORDER);
    expect(Object.keys(SIGN_GLYPH).every((sign) => conosciuti.has(sign))).toBe(true);
    expect(Object.keys(SIGN_GLYPH)).toHaveLength(ZODIAC_ORDER.length);
  });

  it('dicono dei corpi, dei segni e degli aspetti ciò che ne dice il motore', () => {
    expect(BODY_LABEL).toEqual(Object.fromEntries(BODIES.map((body) => [body.id, body.name])));
    expect(ZODIAC_ORDER).toEqual(ZODIAC_SIGNS);
    expect(ASPECT_MAJOR).toEqual(Object.fromEntries(ASPECTS.map((aspect) => [aspect.id, aspect.major])));

    // Elemento e modalità di ogni segno, dal conteggio del motore con un corpo
    // solo: è la tavola che la legenda e la tabella mettono una accanto all'altra.
    ZODIAC_ORDER.forEach((sign, i) => {
      const sole = { id: 'sole', sign, longitude: i * 30 + 15 } as core.CelestialBody;
      const { planets } = computeDistribution({ bodies: [sole] });
      expect(planets.elements[SIGN_ELEMENT[sign]], sign).toBe(1);
      expect(planets.modalities[SIGN_MODALITY[sign]], sign).toBe(1);
      expect(signOfLongitude(i * 30)).toBe(sign);
      expect(signOfLongitude(i * 30 - 360)).toBe(sign);
    });
  });

  it('danno un colore a ogni aspetto in tutte e due le palette', () => {
    for (const palette of [CHIARA, SCURA]) {
      expect(Object.keys(palette.aspetti).sort()).toEqual(
        Object.keys(CHIARA.aspetti).sort(),
      );
      expect(Object.values(palette.aspetti).every((c) => /^#[0-9a-f]{6}$/i.test(c))).toBe(true);
      expect(Object.values(palette.elementi).every((c) => /^#[0-9a-f]{6}$/i.test(c))).toBe(true);
    }
  });
});
