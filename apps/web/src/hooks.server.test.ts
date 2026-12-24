import type { RequestEvent } from '@sveltejs/kit';
import { describe, expect, it } from 'vitest';
import { handle } from './hooks.server';
import { VERSION, VERSION_HEADER } from './lib/version';

/** Fa passare dall'hook una risposta già pronta, come se l'avesse data la rotta. */
async function attraverso(percorso: string, risposta: Response): Promise<Response> {
  const event = { url: new URL(`http://localhost${percorso}`) } as RequestEvent;
  return handle({ event, resolve: () => Promise.resolve(risposta) });
}

describe("l'intestazione della versione", () => {
  it.each([
    ['il JSON', '/api/chart', Response.json({ chart: {} })],
    ['il testo compatto', '/api/chart', new Response('TEMA', { headers: { 'content-type': 'text/plain; charset=utf-8' } })],
    ['il disegno', '/api/chart/wheel', new Response(new Uint8Array([137, 80]), { headers: { 'content-type': 'image/png' } })],
    ['un errore', '/api/chart', Response.json({ code: 'DATA_NON_VALIDA' }, { status: 400 })],
  ])('sta su %s', async (_nome, percorso, risposta) => {
    const uscita = await attraverso(percorso, risposta);

    expect(uscita.headers.get(VERSION_HEADER)).toBe(VERSION);
    // La risposta è quella della rotta, con un'intestazione in più.
    expect(uscita.status).toBe(risposta.status);
  });

  it('non sta sulle pagine', async () => {
    const uscita = await attraverso('/metodo', new Response('<html>'));

    expect(uscita.headers.has(VERSION_HEADER)).toBe(false);
  });
});

describe('le intestazioni di sicurezza', () => {
  it.each(['/metodo', '/api/chart', '/natale?date=1968-03-12&time=14:30&locationId=3172394'])(
    'stanno su %s',
    async (percorso) => {
      const uscita = await attraverso(percorso, new Response('ok'));

      // Gli indirizzi portano una nascita: fuori dal sito non ne esce niente.
      expect(uscita.headers.get('referrer-policy')).toBe('same-origin');
      expect(uscita.headers.get('x-content-type-options')).toBe('nosniff');
    },
  );
});

describe('i rinvii', () => {
  it('portano un tema natale vecchio su /natale, con le intestazioni di sicurezza', async () => {
    const uscita = await attraverso('/?date=1968-03-12&locationId=3172394', new Response('ok'));

    expect(uscita.status).toBe(301);
    expect(uscita.headers.get('location')).toBe('/natale?date=1968-03-12&locationId=3172394');
    expect(uscita.headers.get('referrer-policy')).toBe('same-origin');
  });
});

describe('i parametri vuoti', () => {
  async function letti(percorso: string): Promise<string> {
    const event = { url: new URL(`http://localhost${percorso}`) } as RequestEvent;
    await handle({ event, resolve: () => Promise.resolve(new Response('ok')) });
    return event.url.search;
  }

  it('valgono assenti su /api, anche fatti di soli spazi', async () => {
    expect(await letti('/api/returns?date=1968-03-12&year=&returnSchool=&from=%20')).toBe('?date=1968-03-12');
  });

  it('fra due valori dello stesso nome si toglie solo quello vuoto', async () => {
    expect(await letti('/api/chart?date=&date=1968-03-12')).toBe('?date=1968-03-12');
  });

  it('sulle pagine restano come sono', async () => {
    expect(await letti('/natale?date=1968-03-12&houseSystem=')).toBe('?date=1968-03-12&houseSystem=');
  });
});
