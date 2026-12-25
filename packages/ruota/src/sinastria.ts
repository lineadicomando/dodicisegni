/**
 * La bi-ruota della sinastria: un tema dentro, l'altro nell'anello esterno, e
 * al centro gli aspetti fra i due.
 *
 * **Il disegno è nostro.** Davison, *Synastry* (1983), consiglia di mettere i
 * pianeti dell'altro «in an outside ring round the chart» (p. 159), ma nel libro
 * disegna i due temi in due ruote separate (pp. 252-253) e mette i contatti in tabelle (pp. 266-267,
 * 272-273); nessuno degli autori letti disegna una bi-ruota. I dati invece
 * sono tutti suoi: le linee sono i suoi interaspetti, con le sue orbite (cap.
 * 7), e i corpi di fuori cadono nelle case di dentro, che è la sua lettura dei
 * pianeti nelle case dell'altro (cap. 8, pp. 159-160). I luminari di Tolomeo
 * non ci entrano: sono un'altra scuola, e stanno nella loro tabella.
 *
 * Del motore non si importa niente: vedi `types.ts`.
 */

import type { AspectId, CelestialBody } from './types.js';
import { BODY_GLYPH, signOfLongitude } from './glyphs.js';
import { gradiNelSegno, type AnelloEsterno, type WheelChart, type WheelPoint } from './wheel.js';

export type LatoSinastria = 'primo' | 'secondo';

type PuntoSinastria = CelestialBody['id'] | 'ascendente' | 'medio-cielo';

/** Quel che della sinastria serve al disegno. `Synastry` di `core` lo soddisfa. */
export interface SinastriaRuota {
  davison: {
    aspects: readonly {
      from: { side: 'primo'; id: PuntoSinastria };
      to: { side: 'secondo'; id: PuntoSinastria };
      aspect: AspectId;
      orb: number;
    }[];
    overlays: readonly { side: LatoSinastria; id: CelestialBody['id']; houseOfOther: number }[];
  };
}

/** La bi-ruota pronta: il tema di dentro, l'anello, e la descrizione per chi non vede. */
export interface BiRuota {
  chart: WheelChart;
  anello: AnelloEsterno;
  label: string;
}

const NOME_LATO: Readonly<Record<LatoSinastria, string>> = {
  primo: 'primo tema',
  secondo: 'secondo tema',
};

/**
 * Compone la bi-ruota. `dentro` dice quale tema sta al centro, con le sue case:
 * Davison legge i pianeti nelle case dell'altro nei due versi, e i due disegni
 * sono entrambi legittimi.
 */
export function biRuotaSinastria(
  primo: WheelChart,
  secondo: WheelChart,
  sinastria: SinastriaRuota,
  dentro: LatoSinastria = 'primo',
): BiRuota {
  const fuori: LatoSinastria = dentro === 'primo' ? 'secondo' : 'primo';
  const interno = dentro === 'primo' ? primo : secondo;
  const esterno = dentro === 'primo' ? secondo : primo;

  const case_ = new Map(
    sinastria.davison.overlays.filter((o) => o.side === fuori).map((o) => [o.id, o.houseOfOther]),
  );

  const punti: WheelPoint[] = esterno.bodies.map((body) => {
    const casa = case_.get(body.id);
    return {
      id: body.id,
      glyph: BODY_GLYPH[body.id],
      longitude: body.longitude,
      retrograde: body.retrograde,
      label:
        `${body.name} del ${NOME_LATO[fuori]} a ${gradiNelSegno(body.signDegree)} gradi ${body.sign}` +
        `${casa !== undefined ? `, nella casa ${casa} del ${NOME_LATO[dentro]}` : ''}` +
        `${body.retrograde ? ', retrogrado' : ''}`,
    };
  });

  // Gli angoli di fuori entrano negli interaspetti di Davison: senza un punto
  // nell'anello le loro linee non avrebbero un capo.
  if (esterno.angles) {
    for (const [id, sigla, nome, longitude] of [
      ['ascendente', 'AC', 'Ascendente', esterno.angles.ascendant],
      ['medio-cielo', 'MC', 'Medio Cielo', esterno.angles.midheaven],
    ] as const) {
      const segno = signOfLongitude(longitude);
      punti.push({
        id,
        glyph: sigla,
        longitude,
        retrograde: false,
        label: `${nome} del ${NOME_LATO[fuori]} a ${gradiNelSegno(longitude % 30)} gradi ${segno}`,
      });
    }
  }

  const aspetti = sinastria.davison.aspects.map((a) => ({
    aspect: a.aspect,
    orb: a.orb,
    esterno: dentro === 'primo' ? a.to.id : a.from.id,
    interno: dentro === 'primo' ? a.from.id : a.to.id,
  }));

  return {
    chart: interno,
    anello: { punti, aspetti },
    label:
      `Bi-ruota della sinastria: il ${NOME_LATO[dentro]} al centro${interno.houses.length === 12 ? ' con le sue case' : ''}, il ${NOME_LATO[fuori]} ` +
      "nell'anello esterno, e gli aspetti di Davison fra i due",
  };
}
