import { readdirSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import type { Component } from 'svelte';
import { apiCongelata, CODICE_CONGELATO, MESSAGGIO_CONGELATO, PAGINE_CONGELATE, VEDICA } from './congelata';
import { sezioni, SECTIONS } from './navigation';
import { load } from './pagina-congelata';
import { SITE_DESCRIPTION, SITE_TAGLINE } from './project';
import { PAGINE_PUBBLICHE, sitemapXml } from './seo';
import { handle } from '../hooks.server';
import type { RequestEvent } from '@sveltejs/kit';

/**
 * Il sito da spento: il rischio di nascondere una cosa è lasciarne in giro un
 * pezzo. Si guarda l'HTML che le pagine rendono, non il sorgente, dove i nomi
 * ci sono per forza.
 */
vi.mock('$app/state', () => ({
  page: { url: new URL('https://esempio.it/'), status: 200, error: null, params: {}, route: { id: null }, data: {} },
  navigating: { to: null },
  updated: { current: false },
}));

const VEDICO = /vedic|jyotish|nakshatra|\bvarga|\bvarghe|\bdasha|panchanga|drishti|\bgraha|\blagna\b|parashara|BPHS/i;

/** Il primo nome trovato, con un po' di contorno per riconoscerlo. */
const trovato = (testo: string): string | undefined => {
  const qui = VEDICO.exec(testo);
  return qui ? testo.slice(Math.max(0, qui.index - 60), qui.index + 60) : undefined;
};

const pagine = import.meta.glob<{ default: Component }>('../routes/**/+page.svelte');
const percorso = (file: string): string =>
  file.replace('../routes', '').replace('/(informativa)', '').replace('/+page.svelte', '') || '/';

describe.runIf(!VEDICA)('il sito da spento', () => {
  it('rende ogni pagina pubblica senza nominare la vedica', async () => {
    const viste: string[] = [];
    for (const [file, carica] of Object.entries(pagine)) {
      const indirizzo = percorso(file);
      if (PAGINE_CONGELATE.includes(indirizzo)) continue;
      const { head, body } = render((await carica()).default);
      viste.push(indirizzo);
      expect(body.length, indirizzo).toBeGreaterThan(200);
      expect(trovato(head + body), indirizzo).toBeUndefined();
    }
    // Non una in meno di quelle che la sitemap dichiara.
    expect(viste.sort()).toEqual([...PAGINE_PUBBLICHE].sort());
  }, 20_000);

  it("rende il guscio e la pagina d'errore senza nominarla", async () => {
    const errore = (await import('../routes/+error.svelte')).default as Component;
    const { head, body } = render(errore);
    expect(trovato(head + body)).toBeUndefined();
    const guscio = (await import('../routes/+layout.svelte')).default as Component<{ children: () => void }>;
    const reso = render(guscio, { props: { children: () => {} } });
    expect(reso.body).toContain('Transiti');
    expect(trovato(reso.head + reso.body)).toBeUndefined();
  });

  it('non la mette nel menù, nella sitemap e nelle descrizioni', () => {
    expect(SECTIONS.map((s) => s.href)).not.toContain('/vedica');
    expect(trovato(sitemapXml('https://esempio.it'))).toBeUndefined();
    expect(trovato(`${SITE_TAGLINE} ${SITE_DESCRIPTION}`)).toBeUndefined();
  });

  it('le sue pagine danno un 404 che spiega', () => {
    let errore: unknown;
    try {
      load();
    } catch (e) {
      errore = e;
    }
    expect(JSON.parse(JSON.stringify(errore))).toMatchObject({ status: 404 });
    expect(JSON.stringify(errore)).toContain(CODICE_CONGELATO);
    expect(errore instanceof Error ? errore.message : JSON.stringify(errore)).toContain(MESSAGGIO_CONGELATO);
  });

  it.each(['/api/jyotish', '/api/jyotish/quadro', '/api/jyotish?date=1968-03-12'])('%s dà 404 col suo codice', async (dove) => {
    const event = { url: new URL(`http://localhost${dove}`) } as RequestEvent;
    const risposta = await handle({ event, resolve: () => Promise.resolve(new Response('calcolo')) });
    expect(risposta.status).toBe(404);
    expect(await risposta.json()).toEqual({ message: MESSAGGIO_CONGELATO, code: CODICE_CONGELATO });
    expect(risposta.headers.has('X-Dodicisegni-Version')).toBe(true);
  });
});

describe('le pagine congelate', () => {
  it('esistono, e hanno tutte il load che le chiude', () => {
    const radice = new URL('../routes/', import.meta.url);
    const chiuse = readdirSync(radice, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('+page.ts'))
      .map((file) => percorso(`../routes/${file.replace(/\\/g, '/').replace('+page.ts', '+page.svelte')}`));
    expect(chiuse.sort()).toEqual([...PAGINE_CONGELATE].sort());
  });

  it('solo le rotte della vedica sono chiuse', () => {
    expect(apiCongelata('/api/chart')).toBe(false);
    expect(apiCongelata('/api/horary')).toBe(false);
    expect(apiCongelata('/api/jyotish/quadro')).toBe(true);
  });

  it('accesa, la sezione torna in fondo al menù', () => {
    expect(sezioni(true).map((s) => s.href)).toEqual([...sezioni(false).map((s) => s.href), '/vedica']);
  });
});
