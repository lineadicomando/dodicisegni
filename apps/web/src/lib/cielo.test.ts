import { describe, expect, it } from 'vitest';
import {
  aJ2000,
  aspettoDi,
  avvolgi,
  galattiche,
  luce,
  mercatore,
  mezzanotte,
  proietta,
  quanteStelle,
  rumore,
  scalaDi,
  scarto,
  seminaStelle,
  sorteggio,
  tinta,
  viaLattea,
  type Vista,
} from './cielo';
import { CATALOGO, FIGURE, NEBULOSE } from './stelle';

const stella = (indice: number) => ({
  lon: CATALOGO[indice * 3]!,
  lat: CATALOGO[indice * 3 + 1]!,
  mag: CATALOGO[indice * 3 + 2]!,
});

describe('il catalogo', () => {
  it('ha le stelle dove stanno', () => {
    // Longitudini eclittiche J2000 note: se la conversione dalle equatoriali
    // si guastasse, il cielo resterebbe bello e sarebbe falso.
    const note = [
      ['Aldebaran', 69.79, -5.47],
      ['Regolo', 149.83, 0.46],
      ['Spica', 203.84, -2.05],
      ['Antares', 249.76, -4.57],
      ['Sirio', 104.08, -39.61],
    ] as const;
    for (const [nome, lon, lat] of note) {
      let vicina = Infinity;
      for (let i = 0; i < CATALOGO.length / 3; i += 1) {
        const s = stella(i);
        if (s.mag < 1.7) vicina = Math.min(vicina, Math.hypot(s.lon - lon, s.lat - lat));
      }
      expect(vicina, nome).toBeLessThan(0.05);
    }
  });

  it('non ha doppioni né punti fittizi', () => {
    expect(CATALOGO.length % 3).toBe(0);
    const posti = new Set<string>();
    for (let i = 0; i < CATALOGO.length / 3; i += 1) {
      const s = stella(i);
      posti.add(`${s.lon} ${s.lat}`);
      expect(s.mag, `stella ${i}`).not.toBe(0);
    }
    expect(posti.size).toBe(CATALOGO.length / 3);
  });
});

describe('le figure', () => {
  it('sono le dodici dello zodiaco, in ordine lungo l’eclittica', () => {
    expect(FIGURE.map(({ nome }) => nome)).toEqual([
      'Ariete', 'Toro', 'Gemelli', 'Cancro', 'Leone', 'Vergine',
      'Bilancia', 'Scorpione', 'Sagittario', 'Capricorno', 'Acquario', 'Pesci',
    ]);
    const centri = FIGURE.map(({ linee }) => {
      const prima = stella(linee[0]![0]!).lon;
      const scarti = linee.flat().map((i) => scarto(stella(i).lon, prima));
      return prima + (Math.min(...scarti) + Math.max(...scarti)) / 2;
    });
    for (let i = 0; i < 12; i += 1) {
      const passo = scarto(centri[(i + 1) % 12]!, centri[i]!);
      expect(passo, FIGURE[i]!.nome).toBeGreaterThan(5);
      expect(passo, FIGURE[i]!.nome).toBeLessThan(55);
    }
  });

  it('uniscono stelle che esistono, e vicine', () => {
    // Una sigla sbagliata nella tavola tirerebbe una linea attraverso il cielo.
    for (const { nome, linee } of FIGURE) {
      for (const linea of linee) {
        for (let i = 1; i < linea.length; i += 1) {
          const [uno, altro] = [stella(linea[i - 1]!), stella(linea[i]!)];
          const lunga = Math.hypot(scarto(uno.lon, altro.lon), uno.lat - altro.lat);
          expect(lunga, `${nome}: ${linea[i - 1]}-${linea[i]}`).toBeGreaterThan(0);
          expect(lunga, `${nome}: ${linea[i - 1]}-${linea[i]}`).toBeLessThan(20);
        }
      }
    }
  });
});

describe('proietta', () => {
  const vista: Vista = { larghezza: 1440, altezza: 900, centro: 90, scala: scalaDi(1440, 900) };

  it('mette l’est a sinistra e il nord in alto', () => {
    const mezzo = proietta(vista, 0, 0);
    expect(mezzo.x).toBe(720);
    expect(proietta(vista, 10, 0).x).toBeLessThan(mezzo.x);
    expect(proietta(vista, 0, 10).y).toBeLessThan(mezzo.y);
  });

  it('abbassa l’eclittica verso i bordi', () => {
    expect(proietta(vista, 50, 0).y).toBeGreaterThan(proietta(vista, 0, 0).y);
  });

  it('non mostra mai più di mezzo giro e poco', () => {
    for (const [l, a] of [[390, 844], [1440, 900], [3440, 900], [5120, 700]] as const) {
      expect(l / scalaDi(l, a)).toBeLessThanOrEqual(190.001);
    }
  });

  it('prende la strada corta attraverso lo zero', () => {
    expect(scarto(2, 358)).toBeCloseTo(4);
    expect(scarto(358, 2)).toBeCloseTo(-4);
    expect(mercatore(0)).toBeCloseTo(0);
    expect(mercatore(-40)).toBeCloseTo(-mercatore(40));
  });
});

describe('le date', () => {
  it('parte dal punto opposto al Sole', () => {
    // Equinozio e solstizio del 2026: il Sole a 0 e a 270 gradi.
    expect(Math.abs(scarto(mezzanotte(new Date('2026-03-20T14:46:00Z')), 180))).toBeLessThan(0.5);
    expect(Math.abs(scarto(mezzanotte(new Date('2026-12-21T20:50:00Z')), 90))).toBeLessThan(0.5);
  });

  it('toglie la precessione', () => {
    expect(aJ2000(100, new Date('2072-01-01T12:00:00Z'))).toBeCloseTo(98.994, 2);
    expect(aJ2000(0.1, new Date('2026-12-27T00:00:00Z'))).toBeGreaterThan(359);
  });
});

describe('la Via Lattea', () => {
  const senzaNubi = () => 0.5;

  it('passa dove passa', () => {
    // Il Sagittario e i Gemelli ci stanno dentro, il polo galattico (nella
    // Chioma, sopra la Vergine) è il punto più lontano.
    expect(galattiche(266.84, -5.54).b).toBeCloseTo(0, 0);
    expect(galattiche(180.02, 29.81).b).toBeCloseTo(90, 0);
    // Deneb: l 84,3 b 2,0.
    const deneb = galattiche(335.33, 59.91);
    expect(deneb.l).toBeCloseTo(84.3, 0);
    expect(deneb.b).toBeCloseTo(2, 0);
    expect(viaLattea(270, -8, senzaNubi)).toBeGreaterThan(viaLattea(90, 0, senzaNubi));
    expect(viaLattea(90, 0, senzaNubi)).toBeGreaterThan(viaLattea(180, 0, senzaNubi) + 0.1);
  });

  it('si richiude dopo un giro', () => {
    const nubi = rumore(sorteggio(4));
    expect(nubi(359.999, 3)).toBeCloseTo(nubi(0, 3), 2);
    for (let l = 0; l < 360; l += 7) {
      for (let b = -90; b <= 90; b += 9) {
        expect(nubi(l, b)).toBeGreaterThanOrEqual(0);
        expect(nubi(l, b)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('ha le nebulose del Sagittario dentro', () => {
    const laguna = NEBULOSE.find(({ nome }) => nome === 'Nebulosa Laguna')!;
    expect(Math.abs(galattiche(laguna.lon, laguna.lat).b)).toBeLessThan(3);
  });
});

describe('aspettoDi', () => {
  it('fa più grande e più chiara una stella più luminosa', () => {
    expect(aspettoDi(-1.4).raggio).toBeGreaterThan(aspettoDi(2).raggio);
    expect(aspettoDi(2).luce).toBeGreaterThan(aspettoDi(5).luce);
    expect(aspettoDi(-1.4).luce).toBeLessThanOrEqual(1);
    expect(aspettoDi(9).raggio).toBeGreaterThan(0);
  });
});

describe('seminaStelle', () => {
  it('sta dentro il riquadro, con lo stesso seme sempre uguale', () => {
    const stelle = seminaStelle(200, sorteggio(11));
    expect(stelle).toHaveLength(200);
    for (const stella of stelle) {
      expect(stella.x).toBeGreaterThanOrEqual(0);
      expect(stella.x).toBeLessThan(1);
      expect(stella.y).toBeGreaterThanOrEqual(0);
      expect(stella.y).toBeLessThan(1);
      expect(stella.raggio).toBeGreaterThan(0);
    }
    expect(seminaStelle(200, sorteggio(11))).toEqual(stelle);
  });

  it('non le fa scintillare tutte insieme', () => {
    const stelle = seminaStelle(50, sorteggio(3));
    const fasi = new Set(stelle.map((s) => s.fase.toFixed(4)));
    expect(fasi.size).toBeGreaterThan(40);
  });
});

describe('quanteStelle', () => {
  it('cresce con lo schermo, ma non oltre', () => {
    expect(quanteStelle(360, 640)).toBeLessThan(quanteStelle(1440, 900));
    expect(quanteStelle(120, 120)).toBeGreaterThanOrEqual(90);
    expect(quanteStelle(6000, 4000)).toBeLessThanOrEqual(460);
  });
});

describe('avvolgi', () => {
  it('riporta dentro chi esce da un lato', () => {
    expect(avvolgi(0.25, 0, 1)).toBeCloseTo(0.25);
    expect(avvolgi(-0.25, 0, 1)).toBeCloseTo(0.75);
    expect(avvolgi(1.25, 0, 1)).toBeCloseTo(0.25);
    // Chi è uscito da un pezzo torna comunque, senza accumulare deriva.
    expect(avvolgi(-12.25, 0, 1)).toBeCloseTo(0.75);
  });

  it('vale anche per un intervallo che comincia in negativo', () => {
    expect(avvolgi(-260, -200, 1400)).toBeCloseTo(1140);
    expect(avvolgi(-200, -200, 1400)).toBeCloseTo(-200);
  });
});

describe('luce', () => {
  it('non esce mai dalla trasparenza', () => {
    const stelle = seminaStelle(120, sorteggio(7));
    for (const stella of stelle) {
      for (let t = 0; t < 40; t += 0.37) {
        const valore = luce(stella, t);
        expect(valore).toBeGreaterThanOrEqual(0);
        expect(valore).toBeLessThanOrEqual(1);
      }
    }
  });

  it('scintilla', () => {
    const una = seminaStelle(1, sorteggio(5))[0]!;
    const valori = new Set<string>();
    for (let t = 0; t < 12; t += 0.5) valori.add(luce(una, t).toFixed(3));
    expect(valori.size).toBeGreaterThan(5);
  });
});

describe('tinta', () => {
  it('scrive un colore che il canvas capisce', () => {
    expect(tinta([1, 2, 3], 0.5)).toBe('rgba(1, 2, 3, 0.500)');
  });

  it('non lascia passare una trasparenza fuori scala', () => {
    // Un `rgba` con alfa 1.4 è una stringa non valida e il canvas la ignora in
    // silenzio: la stella smetterebbe di comparire senza dire perché.
    expect(tinta([1, 2, 3], 1.4)).toBe('rgba(1, 2, 3, 1.000)');
    expect(tinta([1, 2, 3], -0.2)).toBe('rgba(1, 2, 3, 0.000)');
  });
});
