import type { RequestEvent } from '@sveltejs/kit';
import type { Profections } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/profections/+server';

function chiama(query: string): { risposta: Response; intestazioni: Record<string, string> } {
  const intestazioni: Record<string, string> = {};
  const event = {
    url: new URL(`http://localhost/api/profections?${query}`),
    setHeaders: (h: Record<string, string>) => Object.assign(intestazioni, h),
  } as unknown as RequestEvent;
  return { risposta: GET(event as never) as Response, intestazioni };
}

const NATO = 'date=1985-09-20&time=08:40&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';

describe('/api/profections', () => {
  it('dà Lilly e Valente a un istante indicato, e si fa conservare', async () => {
    const { risposta, intestazioni } = chiama(`${NATO}&profectionDate=2026-07-15&houseSystem=regiomontano`);
    const { profections } = (await risposta.json()) as { profections: Profections };

    expect(profections.yearsCompleted).toBe(40);
    expect(profections.lilly.houseSystem).toBe('regiomontano');
    expect(profections.lilly.cusps).toHaveLength(12);
    expect(profections.valens.currentYear).toBe(41);
    expect(profections.valens.ownTimes?.months).toHaveLength(13);
    expect(profections.valens.ownTimes?.day).toBeDefined();
    expect(intestazioni['cache-control']).toBe('private, max-age=86400');
  });

  it('con directions=true aggiunge le dirette di Lilly', async () => {
    const { risposta } = chiama(`${NATO}&profectionDate=2026-07-15&directions=true`);
    const { profections } = (await risposta.json()) as { profections: Profections };
    expect(profections.lilly.directions?.list.length).toBeGreaterThan(10);
    const senza = (await chiama(`${NATO}&profectionDate=2026-07-15`).risposta.json()) as { profections: Profections };
    expect(senza.profections.lilly.directions).toBeUndefined();
  });

  it('senza istante calcola adesso e non si fa conservare', () => {
    expect(chiama(NATO).intestazioni['cache-control']).toBe('no-store');
  });

  it.each([
    ['&profectionDate=15-07-2026', 'DATA_PROFEZIONE_NON_VALIDA'],
    ['&profectionDate=2026-07-15&profectionTime=12', 'ORA_PROFEZIONE_NON_VALIDA'],
    ['&profectionTimezone=Europe/Milano', 'FUSO_PROFEZIONE_NON_VALIDO'],
    ['&profectionDate=1980-01-01', 'DATA_NON_VALIDA'],
    ['&zodiac=siderale', 'ZODIACO_NON_TROPICALE'],
    ['&directions=si', 'PARAMETRO_NON_VALIDO'],
  ])('rifiuta %s con %s', (query, code) => {
    let sollevato: unknown;
    try {
      chiama(`${NATO}${query}`);
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code } });
  });
});
