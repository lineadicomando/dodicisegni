import type { RequestEvent } from '@sveltejs/kit';
import type { Synastry } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/synastry/+server';
import { GET as ruota } from '../../routes/api/synastry/wheel/+server';

function chiama(query: string): Response {
  const event = { url: new URL(`http://localhost/api/synastry?${query}`), setHeaders: () => {} } as unknown as RequestEvent;
  return GET(event as never) as Response;
}

const PRIMO = 'date=1985-09-20&time=08:40&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';
const SECONDO = 'partnerDate=1987-02-11&partnerTime=21:05&partnerLatitude=41.9&partnerLongitude=12.5&partnerTimezone=Europe/Rome';

describe('/api/synastry', () => {
  it('dà Tolomeo e Davison, e le orbite chieste', async () => {
    const { synastry } = (await chiama(`${PRIMO}&${SECONDO}&orbLuminaryBonus=1&minorAspects=true`).json()) as { synastry: Synastry };
    expect(synastry.ptolemy.luminaries).toHaveLength(4);
    expect(synastry.davison.orbs).toMatchObject({ major: 3, luminaryBonus: 1, minor: 1.5, withinDavison: true });
    expect(synastry.davison.overlays.length).toBeGreaterThan(0);
  });

  it.each([
    ['', 'DATA_MANCANTE'],
    [`&${SECONDO}&orbMajor=tanti`, 'ORBITE_NON_VALIDE'],
    [`&${SECONDO}&orbMinor=-2`, 'ORBITE_NON_VALIDE'],
  ])('rifiuta %s con %s', (query, code) => {
    let sollevato: unknown;
    try {
      chiama(`${PRIMO}${query}`);
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code } });
  });
});

function disegna(query: string): Response {
  const event = { url: new URL(`http://localhost/api/synastry/wheel?${query}`), setHeaders: () => {} } as unknown as RequestEvent;
  return ruota(event as never) as Response;
}

describe('/api/synastry/wheel', () => {
  it('disegna la bi-ruota, col tema chiesto al centro', async () => {
    const primo = await disegna(`${PRIMO}&${SECONDO}`).text();
    expect(primo).toContain('<title>Bi-ruota della sinastria: il primo tema al centro');
    const secondo = disegna(`${PRIMO}&${SECONDO}&inner=secondo&format=png&width=300`);
    expect(secondo.headers.get('content-type')).toBe('image/png');
  });

  it('tira le linee con le orbite chieste', async () => {
    const linee = (svg: string) => svg.split('stroke-opacity').length;
    const strette = await disegna(`${PRIMO}&${SECONDO}&orbMajor=1&orbLuminaryBonus=0`).text();
    const larghe = await disegna(`${PRIMO}&${SECONDO}`).text();
    expect(linee(strette)).toBeLessThan(linee(larghe));
  });

  it.each([
    [`&${SECONDO}&inner=fuori`, 'CENTRO_NON_VALIDO'],
    [`&${SECONDO}&orbMajor=tanti`, 'ORBITE_NON_VALIDE'],
    ['', 'DATA_MANCANTE'],
  ])('rifiuta %s con %s', (query, code) => {
    let sollevato: unknown;
    try {
      disegna(`${PRIMO}${query}`);
    } catch (e) {
      sollevato = e;
    }
    expect(sollevato).toMatchObject({ status: 400, body: { code } });
  });
});
