import type { RequestEvent } from '@sveltejs/kit';
import type { MorinDirections, PrimaryDirections, PrimaryDirectionsOfYear } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/directions/+server';

function chiama(query: string): Response {
  const event = {
    url: new URL(`http://localhost/api/directions?${query}`),
    setHeaders: () => {},
  } as unknown as RequestEvent;
  return GET(event as never) as Response;
}

const NATO = 'date=1985-09-20&time=08:40&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';

describe('/api/directions', () => {
  it('dirige i due angoli fino all\'arco chiesto', async () => {
    const { directions } = (await chiama(`${NATO}&maxArc=30`).json()) as { directions: PrimaryDirections };
    expect(directions.maxArc).toBe(30);
    expect(directions.list.length).toBeGreaterThan(10);
    expect(directions.list.every((d) => d.arc <= 30)).toBe(true);
    expect(new Set(directions.list.map((d) => d.significator))).toEqual(new Set(['medio-cielo', 'ascendente']));
  });

  it.each([
    ['&maxArc=0', 'PARAMETRO_NON_VALIDO'],
    ['&maxArc=molti', 'PARAMETRO_NON_VALIDO'],
    ['&zodiac=siderale', 'ZODIACO_NON_TROPICALE'],
  ])('rifiuta %s con %s', (query, code) => {
    let sollevato: unknown;
    try {
      chiama(`${NATO}${query}`);
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code } });
  });

  it("con year dà le direzioni dell'anno della rivoluzione solare (voce 83)", async () => {
    const { directionsOfYear } = (await chiama(`${NATO}&year=2026`).json()) as { directionsOfYear: PrimaryDirectionsOfYear };
    expect(directionsOfYear.year).toBe(2026);
    expect(directionsOfYear.start.slice(0, 10)).toBe('2026-09-20');
    expect(directionsOfYear.list.length).toBeGreaterThan(0);
    expect(directionsOfYear.list.every((d) => d.inYear.length + d.inForce.length > 0)).toBe(true);

    const compatta = await chiama(`${NATO}&year=2026&format=compact`).text();
    expect(compatta).toContain("DIREZIONI PRIMARIE DELL'ANNO (LILLY) — rivoluzione solare 2026");
  });

  it("con school=morin dà le direzioni di Morin dell'anno (voce 87)", async () => {
    const { morinDirections } = (await chiama(`${NATO}&school=morin&year=2026`).json()) as { morinDirections: MorinDirections };
    expect(morinDirections.year).toBe(2026);
    expect(morinDirections.list.length).toBeGreaterThan(0);
    const compatta = await chiama(`${NATO}&school=morin&year=2026&format=compact`).text();
    expect(compatta).toContain("DIREZIONI PRIMARIE (MORIN) — l'anno della rivoluzione solare 2026");
  });

  it.each([
    ['&school=bonatti', 'PARAMETRO_NON_VALIDO'],
    ['&school=morin&maxArc=30', 'PARAMETRO_NON_VALIDO'],
    ['&year=2026&maxArc=30', 'PARAMETRO_NON_VALIDO'],
    ['&year=duemila', 'DATA_NON_VALIDA'],
    ['&year=1985', 'DATA_NON_VALIDA'],
  ])('rifiuta %s con %s', (query, code) => {
    let sollevato: unknown;
    try {
      chiama(`${NATO}${query}`);
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code } });
  });

  it('senza ora di nascita è ORA_NON_VALIDA', () => {
    let sollevato: unknown;
    try {
      chiama('date=1985-09-20&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869');
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code: 'ORA_NON_VALIDA' } });
  });
});
