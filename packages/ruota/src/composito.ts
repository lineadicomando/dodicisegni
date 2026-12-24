/**
 * La ruota del composito di Hand, *Planets in Composite* (1975), come la
 * disegna lui.
 *
 * - **Una ruota sola**, con una serie di cuspidi (Figure 4, p. 18): quelle dal
 *   Medio Cielo più vicino. Le cuspidi dal più lontano stanno nei dati.
 * - **Orientata sulla cuspide della prima**, che non è l'Ascendente: le sigle
 *   sono solo MC e IC, perché il Medio Cielo composito è la cuspide della
 *   decima, e la cuspide della prima viene dalla residenza.
 * - **L'Ascendente composito è un punto**, «Comp. Asc.», accanto alla cuspide
 *   (p. 18); oltre i 150° gli Ascendenti sono due, N e F (p. 54).
 * - **Il punto medio lontano anche dei corpi**, quando i due natali distano più
 *   di 150° (p. 12) e per Mercurio e Venere coi Soli opposti: è la scelta del
 *   proprietario (voce 86), segnata come Hand segna gli Ascendenti, N e F.
 * - **Niente retrogradi**: un punto medio non ha moto.
 *
 * Le linee sono gli aspetti fra i punti medi più vicini, quelli dei dati.
 *
 * Del motore non si importa niente: vedi `types.ts`.
 */

import { BODY_GLYPH } from './glyphs.js';
import type { Aspect, BodyId, CelestialBody, House, ZodiacSign } from './types.js';
import { gradiNelSegno, type WheelChart, type WheelPoint } from './wheel.js';

interface Longitudine {
  longitude: number;
  sign: ZodiacSign;
  signDegree: number;
}

/** Un punto del composito. `CompositePoint` di `core` lo soddisfa. */
export interface PuntoComposito extends Longitudine {
  id: BodyId | 'medio-cielo' | 'ascendente';
  name: string;
  house?: number;
  farther?: Longitudine;
}

/** Quel che del composito serve al disegno. `CompositeChart` di `core` lo soddisfa. */
export interface CompositoRuota {
  bodies: readonly PuntoComposito[];
  midheaven?: PuntoComposito;
  ascendant?: PuntoComposito;
  houses: readonly House[];
  aspects: readonly Aspect[];
}

/** Come la ruota si annuncia a chi non la vede: nomina solo ciò che c'è. */
function etichetta(composito: CompositoRuota): string {
  const parti = ['i punti medi dei due temi'];
  if (composito.houses.length === 12) parti.push('le case dalla residenza');
  if (composito.ascendant) parti.push("l'Ascendente composito come punto");
  const ultima = parti.pop()!;
  return `Ruota del composito di Hand: ${parti.length > 0 ? `${parti.join(', ')} e ` : ''}${ultima}`;
}

/** Le sigle dei due angoli, che non hanno un glifo. */
const SIGLA = { ascendente: 'AC', 'medio-cielo': 'MC' } as const;

/**
 * La carta da passare a `ruotaSvg` con `orientamento: 'cuspide'`, e i punti da
 * disegnare al posto dei suoi corpi.
 */
export function ruotaComposito(composito: CompositoRuota): {
  chart: WheelChart;
  punti: WheelPoint[];
  label: string;
} {
  // I corpi della carta servono alle linee degli aspetti, che stanno sui punti
  // medi più vicini; quelli da disegnare sono `punti`.
  const bodies: CelestialBody[] = composito.bodies
    .filter((p): p is PuntoComposito & { id: BodyId } => p.id !== 'medio-cielo' && p.id !== 'ascendente')
    .map((p) => ({
      id: p.id,
      name: p.name,
      longitude: p.longitude,
      retrograde: false,
      sign: p.sign,
      signDegree: p.signDegree,
      ...(p.house !== undefined ? { house: p.house } : {}),
    }));

  const punti: WheelPoint[] = [];
  const aggiungi = (p: PuntoComposito, glifo: string): void => {
    const nome = `${p.name} composito`;
    const casa = p.house !== undefined ? `, casa ${p.house}` : '';
    punti.push({
      id: p.id,
      glyph: glifo,
      longitude: p.longitude,
      retrograde: false,
      ...(p.farther ? { apice: 'N' } : {}),
      label: `${nome}${p.farther ? ', punto medio più vicino,' : ''} a ${gradiNelSegno(p.signDegree)} gradi ${p.sign}${casa}`,
    });
    if (p.farther) {
      punti.push({
        id: `${p.id}-lontano`,
        glyph: glifo,
        longitude: p.farther.longitude,
        retrograde: false,
        apice: 'F',
        label: `${nome}, punto medio più lontano, a ${gradiNelSegno(p.farther.signDegree)} gradi ${p.farther.sign}`,
      });
    }
  };

  for (const p of composito.bodies) {
    if (p.id !== 'medio-cielo' && p.id !== 'ascendente') aggiungi(p, BODY_GLYPH[p.id]);
  }
  if (composito.ascendant) aggiungi(composito.ascendant, SIGLA.ascendente);

  // Il Medio Cielo è la cuspide della decima, e con le case lo dice la sigla
  // sull'asse; senza case resta un punto. Il lontano è sempre un punto.
  const mc = composito.midheaven;
  if (mc) {
    if (composito.houses.length !== 12) aggiungi(mc, SIGLA['medio-cielo']);
    else if (mc.farther) {
      punti.push({
        id: 'medio-cielo-lontano',
        glyph: SIGLA['medio-cielo'],
        longitude: mc.farther.longitude,
        retrograde: false,
        apice: 'F',
        label: `Medio Cielo composito, punto medio più lontano, a ${gradiNelSegno(mc.farther.signDegree)} gradi ${mc.farther.sign}`,
      });
    }
  }

  return {
    chart: { bodies, houses: composito.houses, aspects: composito.aspects },
    punti,
    label: etichetta(composito),
  };
}
