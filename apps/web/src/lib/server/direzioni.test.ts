import type { RequestEvent } from '@sveltejs/kit';
import type { PrimaryDirections } from '@dodicisegni/core';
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
