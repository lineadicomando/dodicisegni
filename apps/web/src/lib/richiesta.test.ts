import { afterEach, describe, expect, it, vi } from 'vitest';
import { chiedi } from './api';
import { VERSION, VERSION_HEADER } from './version';

/** Una risposta conservata dal browser porta la versione di quando fu calcolata. */
function risponde(...versioni: (string | null)[]) {
  const finta = vi.fn<(url: string, opzioni?: RequestInit) => Promise<Response>>();
  for (const v of versioni) {
    finta.mockResolvedValueOnce(new Response('{}', { headers: v === null ? {} : { [VERSION_HEADER]: v } }));
  }
  vi.stubGlobal('fetch', finta);
  return finta;
}

describe('una risposta conservata da prima del rilascio', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('si richiede saltando la cache, una volta sola, con lo stesso segnale', async () => {
    const finta = risponde('0.0.1', '0.0.1');
    const { signal } = new AbortController();
    await chiedi('/api/horary?house=4', signal);
    expect(finta.mock.calls).toEqual([
      ['/api/horary?house=4', { signal }],
      ['/api/horary?house=4', { signal, cache: 'reload' }],
    ]);
  });

  it.each([VERSION, null])('con la versione %s basta la prima', async (versione) => {
    const finta = risponde(versione);
    await chiedi('/api/horary?house=4');
    expect(finta).toHaveBeenCalledTimes(1);
  });
});
