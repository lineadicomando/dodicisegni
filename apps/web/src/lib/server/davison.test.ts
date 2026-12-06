import type { RequestEvent } from '@sveltejs/kit';
import type { DavisonChart } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/davison/+server';

function chiama(query: string): Response {
  const event = {
    url: new URL(`http://localhost/api/davison?${query}`),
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

describe('/api/davison', () => {
  it('dà la figura nel luogo medio, con Placido e la correzione sul Medio Cielo', async () => {
    const { davison, charts } = (await chiama(`${PRIMO}&${SECONDO}`).json()) as { davison: DavisonChart; charts: unknown[] };
    expect(charts).toHaveLength(2);
    expect(davison.place.latitude).toBeCloseTo((45.0703 + 41.9) / 2, 10);
    expect(davison.place.longitude).toBeCloseTo((7.6869 + 12.5) / 2, 10);
    expect(davison.chart.houseSystem).toBe('placidus');
    expect(davison.chart.houses).toHaveLength(12);
    expect(davison.midheavenCorrection?.target.longitude).toBeCloseTo(davison.chart.angles!.midheaven, 3);
  });

  it('senza la seconda ora non corregge e non ha case', async () => {
    const senza = SECONDO.replace('&partnerTime=21:05', '');
    const { davison } = (await chiama(`${PRIMO}&${senza}`).json()) as { davison: DavisonChart };
    expect(davison.midheavenCorrection).toBeUndefined();
    expect(davison.chart.houses).toHaveLength(0);
  });

  it.each([
    ['', 'DATA_MANCANTE'],
    ['&partnerDate=1987-02-11', 'LUOGO_MANCANTE'],
    [`&${SECONDO}&zodiac=siderale`, 'ZODIACO_NON_TROPICALE'],
  ])('rifiuta %s con %s', (query, code) => {
    expect(errore(`${PRIMO}${query}`)).toMatchObject({ status: 400, body: { code } });
  });
});
