import type { RequestEvent } from '@sveltejs/kit';
import type { PlacidusProgression, PlacidusSecondary } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/placidus/+server';

function chiama(query: string, intestazioni: Record<string, string> = {}): { risposta: Response; intestazioni: Record<string, string> } {
  const event = {
    url: new URL(`http://localhost/api/placidus?${query}`),
    setHeaders: (h: Record<string, string>) => Object.assign(intestazioni, h),
  } as unknown as RequestEvent;
  return { risposta: GET(event as never) as Response, intestazioni };
}

const NATO = 'date=1985-09-20&time=08:40&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';

describe('/api/placidus', () => {
  it('dà le secondarie a un giorno della vita, coi cardini', async () => {
    const { risposta, intestazioni } = chiama(`${NATO}&kind=secondary&atDate=2026-07-15`);
    const { secondary } = (await risposta.json()) as { secondary: PlacidusSecondary };
    expect(secondary.age).toBeGreaterThan(40);
    expect(secondary.chart.angles).toBeDefined();
    expect(secondary.familiarities.length).toBeGreaterThan(20);
    expect(intestazioni['cache-control']).toBe('private, max-age=86400');
  });

  it('dà le progressioni della lunazione dell\'anno', async () => {
    const { progression } = (await chiama(`${NATO}&kind=progression&atDate=2026-07-15`).risposta.json()) as {
      progression: PlacidusProgression;
    };
    expect(progression.lunation.index).toBe(40);
    expect(progression.bodies).toHaveLength(7);
  });

  it.each([
    ['', 'PARAMETRO_NON_VALIDO'],
    ['&kind=terziarie', 'PARAMETRO_NON_VALIDO'],
    ['&kind=secondary&atDate=1980-01-01', 'DATA_NON_VALIDA'],
    ['&kind=secondary&atDate=15-07-2026', 'DATA_NON_VALIDA'],
    ['&kind=progression&zodiac=siderale', 'ZODIACO_NON_TROPICALE'],
  ])('rifiuta %s con %s', (query, code) => {
    const intestazioni: Record<string, string> = {};
    let sollevato: unknown;
    try {
      chiama(`${NATO}${query}`, intestazioni);
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code } });
    // Un errore non si conserva un giorno nel browser di chi l'ha avuto.
    expect(intestazioni).toEqual({});
  });
});
