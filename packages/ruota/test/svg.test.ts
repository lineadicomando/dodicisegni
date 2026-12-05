import type { Aspect, CelestialBody, House, NatalChart } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { CHIARA, SCURA } from '../src/palette.js';
import { polar, radiiFor } from '../src/wheel.js';
import { ruotaSvg } from '../src/svg.js';
import type { WheelChart } from '../src/wheel.js';

function body(id: string, longitude: number, extra: Partial<CelestialBody> = {}): CelestialBody {
  return {
    id,
    name: id,
    longitude,
    latitude: 0,
    distance: 1,
    speed: 1,
    retrograde: false,
    sign: 'ariete',
    signDegree: longitude % 30,
    ...extra,
  } as CelestialBody;
}

/** Dodici cuspidi equidistanti: bastano a far disegnare le case. */
function houses(from = 0): House[] {
  return Array.from({ length: 12 }, (_, i) => ({
    number: i + 1,
    longitude: (from + i * 30) % 360,
    sign: 'ariete',
    signDegree: 0,
  })) as House[];
}

function chart(extra: Partial<WheelChart> = {}): WheelChart {
  return {
    bodies: [body('sole', 10), body('luna', 200)],
    houses: houses(),
    angles: { ascendant: 0, midheaven: 270, descendant: 180, imumCoeli: 90 } as NatalChart['angles'],
    aspects: [],
    ...extra,
  };
}

/** Dove sta un testo nel disegno: il centro, come lo scrive `testo`. */
function dove(svg: string, contenuto: string): { x: number; y: number }[] {
  return [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*>([^<]*)<\/text>/g)]
    .filter(([, , , testo]) => testo === contenuto)
    .map(([, x, y]) => ({ x: Number(x), y: Number(y) }));
}

describe('dove stanno assi e case', () => {
  const R = radiiFor(false);
  const svg = ruotaSvg(chart({ houses: houses(20), angles: { ascendant: 20, midheaven: 290, descendant: 200, imumCoeli: 110 } as NatalChart['angles'] }));
  const vicino = (contenuto: string, longitudine: number, raggio: number): void => {
    const [posto, ...altri] = dove(svg, contenuto);
    expect(altri, contenuto).toEqual([]);
    const atteso = polar(longitudine, raggio, 20);
    expect(Math.hypot(posto!.x - atteso.x, posto!.y - atteso.y), contenuto).toBeLessThan(0.1);
  };

  it('ogni sigla sul suo asse, fuori dallo zodiaco', () => {
    vicino('ASC', 20, R.zodiacOuter + 14);
    vicino('MC', 290, R.zodiacOuter + 14);
    vicino('DSC', 200, R.zodiacOuter + 14);
    vicino('IC', 110, R.zodiacOuter + 14);
  });

  it('ogni numero a metà della sua casa', () => {
    for (let casa = 1; casa <= 12; casa += 1) vicino(String(casa), 20 + (casa - 1) * 30 + 15, R.houseNumbers);
  });

  it('le quattro cuspidi angolari, e solo quelle, hanno il colore e lo spessore degli assi', () => {
    const angolari = [...svg.matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)"[^>]*stroke-width="2\.5"/g)].map(([, x, y]) => [Number(x), Number(y)]);
    expect(angolari).toHaveLength(4);
    for (const longitudine of [20, 110, 200, 290]) {
      const atteso = polar(longitudine, R.houseSpanOuter, 20);
      expect(angolari.some(([x, y]) => Math.hypot(x! - atteso.x, y! - atteso.y) < 0.1), `${longitudine}`).toBe(true);
    }
  });
});

describe('ruotaSvg', () => {
  it('produce un documento autosufficiente', () => {
    const svg = ruotaSvg(chart());

    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg.trimEnd().endsWith('</svg>')).toBe(true);
  });

  it('non lascia nessuna var() da risolvere', () => {
    // È il difetto per cui questo modulo esiste: fuori dalla pagina una
    // custom property non è un colore sbagliato, è nessun colore.
    const svg = ruotaSvg(chart(), { palette: SCURA });

    expect(svg).not.toContain('var(--');
  });

  it('dipinge il fondo, perché un file trasparente perde i glifi', () => {
    expect(ruotaSvg(chart(), { palette: SCURA })).toContain(`fill="${SCURA.sfondo}"`);
    expect(ruotaSvg(chart(), { palette: CHIARA })).toContain(`fill="${CHIARA.sfondo}"`);
  });

  it('senza fondo non dipinge il rettangolo, e il resto non cambia', () => {
    const pieno = ruotaSvg(chart());
    const vuoto = ruotaSvg(chart(), { fondo: false });

    expect(pieno).toMatch(/<rect x="-\d+" y="-\d+"/);
    expect(vuoto).not.toContain('<rect');
    expect(pieno.replace(/<rect [^>]*\/>\n/, '')).toBe(vuoto);
  });

  it('non porta con sé i bersagli del tocco', () => {
    // In un file non c'è nessun dito, e `transparent` non sopravvivrebbe.
    const svg = ruotaSvg(chart());

    expect(svg).not.toContain('data-bersaglio');
    expect(svg).not.toContain('transparent');
  });

  it('disegna le case quando ci sono gli assi', () => {
    const svg = ruotaSvg(chart());

    for (const sigla of ['ASC', 'MC', 'DSC', 'IC']) {
      expect(svg).toContain(`>${sigla}</text>`);
    }
  });

  it('tace su assi e case quando l\'ora di nascita è ignota', () => {
    // Senza ora non esistono: non vanno disegnati a mezzogiorno implicito.
    const svg = ruotaSvg(chart({ houses: [], angles: undefined }));

    expect(svg).not.toContain('>ASC</text>');
    expect(svg).not.toContain('>MC</text>');
  });

  it('marca i retrogradi e non gli altri', () => {
    const conR = ruotaSvg(chart({ bodies: [body('urano', 40, { retrograde: true })] }));
    const senzaR = ruotaSvg(chart({ bodies: [body('urano', 40)] }));

    expect(conR).toContain('℞');
    expect(senzaR).not.toContain('℞');
  });

  it('lascia fuori gli aspetti minori se non li si vuole', () => {
    const aspetti = [
      { from: 'sole', to: 'luna', aspect: 'trigono', angle: 120, orb: 1, applying: true },
      { from: 'sole', to: 'luna', aspect: 'semisestile', angle: 30, orb: 1, applying: true },
    ] as Aspect[];

    const con = ruotaSvg(chart({ aspects: aspetti }), { aspettiMinori: true });
    const senza = ruotaSvg(chart({ aspects: aspetti }), { aspettiMinori: false });

    expect(righe(con, 'line')).toBeGreaterThan(righe(senza, 'line'));
    expect(senza).toContain(CHIARA.aspetti.trigono);
    expect(senza).not.toContain(CHIARA.aspetti.semisestile);
  });

  it('non tira linee verso il centro quando un capo non esiste', () => {
    // Un aspetto all'Ascendente in un tema senza ora: il bersaglio non c'è.
    const svg = ruotaSvg(
      chart({
        houses: [],
        angles: undefined,
        aspects: [
          { from: 'sole', to: 'ascendente', aspect: 'quadrato', angle: 90, orb: 1, applying: true },
        ] as unknown as Aspect[],
      }),
    );

    expect(svg).not.toContain(CHIARA.aspetti.quadrato);
  });

  it('arrotonda le coordinate invece di stendere diciassette decimali', () => {
    const svg = ruotaSvg(chart());

    expect(svg).not.toMatch(/\d\.\d{3,}/);
  });

  it('nomina un font che esista anche in un contenitore', () => {
    // `system-ui` da solo, in un'immagine slim, non risolve niente e i glifi
    // escono come caselle vuote.
    expect(ruotaSvg(chart())).toContain('DejaVu Sans');
  });
});

function righe(svg: string, tag: string): number {
  return svg.split(`<${tag} `).length - 1;
}
