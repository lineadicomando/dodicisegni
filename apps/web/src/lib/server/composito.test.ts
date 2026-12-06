import type { RequestEvent } from '@sveltejs/kit';
import type { CompositeChart } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/composite/+server';

function chiama(query: string): Response {
  const event = {
    url: new URL(`http://localhost/api/composite?${query}`),
    setHeaders: () => {},
  } as unknown as RequestEvent;
  return GET(event as never) as Response;
}

function errore(query: string): unknown {
  try {
    chiama(query);
  } catch (e) {
    return e;
  }
  return undefined;
}

const PRIMO = 'date=1985-09-20&time=08:40&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';
const SECONDO = 'partnerDate=1987-02-11&partnerTime=21:05&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome';

describe('/api/composite', () => {
  it('dà il composito con le case di Koch alla residenza', async () => {
    const { composite, charts } = (await chiama(`${PRIMO}&${SECONDO}&residenceLatitude=44`).json()) as {
      composite: CompositeChart;
      charts: unknown[];
    };
    expect(charts).toHaveLength(2);
    expect(composite.houseSystem).toBe('koch');
    expect(composite.houses).toHaveLength(12);
    expect(composite.residence?.latitude).toBe(44);
  });

  it('senza residenza non ha case, e accetta un altro sistema', async () => {
    const senza = (await chiama(`${PRIMO}&${SECONDO}`).json()) as { composite: CompositeChart };
    expect(senza.composite.houses).toHaveLength(0);
    const placido = (await chiama(`${PRIMO}&${SECONDO}&residenceLatitude=44&houseSystem=placidus`).json()) as {
      composite: CompositeChart;
    };
    expect(placido.composite.houseSystem).toBe('placidus');
  });

  it.each([
    ['', 'DATA_MANCANTE'],
    ['&partnerDate=1987-02-11', 'LUOGO_MANCANTE'],
    ['&partnerDate=1987-02-11&partnerLatitude=41.9&partnerLongitude=12.5', 'LUOGO_INCOMPLETO'],
    [`&${SECONDO}&residenceLatitude=99`, 'COORDINATE_NON_VALIDE'],
  ])('rifiuta %s con %s', (query, code) => {
    expect(errore(`${PRIMO}${query}`)).toMatchObject({ status: 400, body: { code } });
  });
});
