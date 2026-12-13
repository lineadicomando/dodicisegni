import type { RequestEvent } from '@sveltejs/kit';
import type { CompositeChart } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/composite/+server';
import { GET as ruota } from '../../routes/api/composite/wheel/+server';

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

describe('/api/composite/wheel', () => {
  function disegna(query: string): Response {
    const event = { url: new URL(`http://localhost/api/composite/wheel?${query}`), setHeaders: () => {} } as unknown as RequestEvent;
    return ruota(event as never) as Response;
  }

  it('disegna la ruota di Hand: la cuspide della prima a sinistra, AC come punto', async () => {
    const svg = await disegna(`${PRIMO}&${SECONDO}&residenceLatitude=45`).text();
    expect(svg).toContain('<title>Ruota del composito di Hand');
    expect(svg).toContain('>MC<');
    expect(svg).not.toContain('>ASC<');
    expect(svg).toContain('<title>Ascendente composito');
    expect(disegna(`${PRIMO}&${SECONDO}&format=png&width=300`).headers.get('content-type')).toBe('image/png');
  });

  it('senza residenza non ha case', async () => {
    const svg = await disegna(`${PRIMO}&${SECONDO}`).text();
    expect(svg).not.toContain('>IC<');
    expect(svg).toContain('<title>Medio Cielo composito');
  });

  it('rifiuta una residenza sbagliata come i dati', () => {
    let sollevato: unknown;
    try {
      disegna(`${PRIMO}&${SECONDO}&residenceLatitude=100`);
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code: 'COORDINATE_NON_VALIDE' } });
  });
});
