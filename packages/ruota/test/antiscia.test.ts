/**
 * Gli antiscia sulla ruota, contro le tavole e i giudizi di Lilly (*Christian
 * Astrology*, 1647): pp. 162, 164, 181 e 187, lette sull'immagine.
 */

import { computeHoraryLilly, computeNatalChart } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { CHIARA } from '../src/palette.js';
import { ruotaSvg } from '../src/svg.js';
import type { BodyId } from '../src/types.js';
import { RAGGIO_ANTISCIA, antisciaDi, polar, radiiFor, type AntiscioSegnato, type WheelChart } from '../src/wheel.js';

const LONDRA = { latitude: 51.5074, longitude: -0.1278 };
const carta = (date: string, time: string, house: number) =>
  computeHoraryLilly({ date, time, timezone: 'Europe/London' }, LONDRA, { question: { house } }).chart;

const del1634 = carta('1634-07-26', '11:06', 2);
const segno = (lista: AntiscioSegnato[], body: BodyId, kind: AntiscioSegnato['kind']): AntiscioSegnato =>
  lista.find((s) => s.body === body && s.kind === kind)!;
const distanza = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);

describe('gli antiscia di Lilly', () => {
  // [corpo, segno e grado dell'antiscion, segno del contrantiscion], p. 181
  const TAVOLA: [BodyId, number, number, number, number][] = [
    ['saturno', 9, 14, 41, 3],
    ['giove', 2, 12, 29, 8],
    ['marte', 11, 13, 48, 5],
    ['sole', 1, 26, 50, 7],
    ['venere', 1, 4, 26, 7],
    ['mercurio', 1, 12, 15, 7],
    ['luna', 1, 10, 53, 7],
  ];

  it.each(TAVOLA)('%s come nella tavola di p. 181', (body, segnoA, gradi, primi, segnoC) => {
    const lista = antisciaDi(del1634);
    const grado = gradi + primi / 60;
    expect(distanza(segno(lista, body, 'antiscion').longitude, segnoA * 30 + grado)).toBeLessThan(0.2);
    expect(distanza(segno(lista, body, 'contrantiscion').longitude, segnoC * 30 + grado)).toBeLessThan(0.2);
  });

  it('a p. 187 il contrantiscion di Saturno cade a tre gradi da Giove', () => {
    const giove = del1634.bodies.find((b) => b.id === 'giove')!.longitude;
    expect(distanza(segno(antisciaDi(del1634), 'saturno', 'contrantiscion').longitude, giove)).toBeCloseTo(3, 1);
  });

  it("a p. 164 l'antiscion di Giove è sul nono grado del Leone, e quello di Marte presso l'Ascendente", () => {
    // La figura è a p. 162: cuspide II ♌ 9°1', Ascendente ♋ 11°33'.
    const lista = antisciaDi(carta('1645-01-07', '15:20', 1));
    expect(distanza(segno(lista, 'giove', 'antiscion').longitude, 129)).toBeLessThan(1);
    expect(distanza(segno(lista, 'marte', 'antiscion').longitude, 101.55)).toBeLessThan(1.1);
  });

  it('senza le condizioni di Lilly non ce ne sono', () => {
    const natale = computeNatalChart({ date: '1968-03-12', time: '14:30', timezone: 'Europe/Rome', latitude: 41.9, longitude: 12.5 });
    expect(antisciaDi(natale)).toEqual([]);
    expect(ruotaSvg(natale, { antiscia: true })).toBe(ruotaSvg(natale));
  });

  it('dice a parole che cosa segna', () => {
    expect(segno(antisciaDi(del1634), 'saturno', 'antiscion').label).toBe('Antiscion di Saturno a 15 gradi capricorno');
    expect(segno(antisciaDi(del1634), 'saturno', 'contrantiscion').label).toMatch(/^Contrantiscion di Saturno .* cancro$/);
  });

  it('non mette un glifo su un altro, su un numero di casa o su una cuspide', () => {
    // A tappeto: una domanda ogni cinque giorni e qualche ora.
    for (let i = 0; i < 40; i += 1) {
      const giorno = new Date(Date.UTC(2026, 0, 1 + i * 9, (i * 5) % 24)).toISOString();
      const chart = carta(giorno.slice(0, 10), giorno.slice(11, 16), 7);
      const lista = antisciaDi(chart);
      expect(lista).toHaveLength(14);
      lista.forEach((s, k) => {
        for (const altro of lista.slice(k + 1)) expect(distanza(s.display, altro.display), giorno).toBeGreaterThan(3.59);
        chart.houses.forEach((casa, n) => {
          const meta = casa.longitude + ((chart.houses[(n + 1) % 12]!.longitude - casa.longitude + 360) % 360) / 2;
          expect(distanza(s.display, casa.longitude), giorno).toBeGreaterThan(1.79);
          expect(distanza(s.display, meta), giorno).toBeGreaterThan(3.59);
        });
        expect(distanza(s.display, s.longitude), giorno).toBeLessThan(15);
      });
      // Le lineette non si scavalcano: l'ordine dei glifi è quello dei gradi.
      lista.forEach((s, k) => {
        const dopo = lista[(k + 1) % lista.length]!;
        expect((dopo.display - s.display + 360) % 360, giorno).toBeLessThan(180);
      });
      const giro = lista.reduce((t, s, k) => t + ((lista[(k + 1) % lista.length]!.display - s.display + 360) % 360), 0);
      expect(giro, giorno).toBeCloseTo(360, 6);
    }
  }, 60_000);
});

describe('il disegno degli antiscia', () => {
  const svg = ruotaSvg(del1634, { antiscia: true });

  it('spento se non lo si chiede, e assente nella bi-ruota', () => {
    expect(ruotaSvg(del1634)).not.toContain('data-antiscia');
    expect(ruotaSvg(del1634, { antiscia: true, transits: { transiting: [], aspects: [] } })).not.toContain('data-antiscia');
  });

  it('sette pieni, sette vuoti, sul bordo interno dello zodiaco, e un asse tratteggiato', () => {
    const pieni = [...svg.matchAll(/data-antiscia="antiscion">/g)];
    const vuoti = [...svg.matchAll(/data-antiscia="contrantiscion">/g)];
    expect([pieni.length, vuoti.length]).toEqual([7, 7]);
    expect(svg.match(/stroke-dasharray/g)).toHaveLength(1);
    const asc = del1634.angles!.ascendant;
    const R = radiiFor(false);
    const cancro = polar(90, R.zodiacInner, asc);
    expect(svg).toContain(`x1="${Math.round(cancro.x * 100) / 100}"`);
    for (const s of antisciaDi(del1634)) {
      const p = polar(s.longitude, R.zodiacInner, asc);
      const colore = s.kind === 'antiscion' ? CHIARA.testoTenue : CHIARA.sfondo;
      expect(svg).toContain(`<circle cx="${Math.round(p.x * 100) / 100}" cy="${Math.round(p.y * 100) / 100}" r="4.5" fill="${colore}"`);
    }
    expect(svg).toContain('antiscia e contrantiscia</title>');
    expect(RAGGIO_ANTISCIA).toBeLessThan(R.zodiacInner);
  });

  it('una carta senza case non ha ostacoli, e li segna lo stesso', () => {
    const { angles: _angles, ...resto } = del1634;
    const senza: WheelChart = { ...resto, houses: [] };
    expect(antisciaDi(senza)).toHaveLength(14);
  });
});
