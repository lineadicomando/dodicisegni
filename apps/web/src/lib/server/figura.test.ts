import { describe, expect, it } from 'vitest';
import { GET as natale } from '../../routes/api/chart/figura/+server';
import { GET as corso } from '../../routes/api/horary/corso/+server';
import { GET as oraria } from '../../routes/api/horary/figura/+server';

type Rotta = (event: never) => Response | Promise<Response>;

async function chiama(rotta: Rotta, query: string): Promise<Response> {
  const event = { url: new URL(`http://localhost/api?${query}`), setHeaders: () => {} };
  return rotta(event as never);
}

const LUOGO = 'timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';
const NATO = `date=1985-09-20&time=08:40&${LUOGO}`;
const DOMANDA = `date=2026-10-27&time=22:15&house=7&${LUOGO}`;

describe('le rotte della figura di Lilly', () => {
  it('disegnano in SVG e in PNG', async () => {
    for (const [rotta, query] of [
      [natale, NATO],
      [oraria, DOMANDA],
    ] as const) {
      const svg = await chiama(rotta, query);
      expect(svg.headers.get('content-type')).toContain('image/svg+xml');
      expect(await svg.text()).toContain('data-cuspide="12"');
      const png = new Uint8Array(await (await chiama(rotta, `${query}&format=png&width=400`)).arrayBuffer());
      expect([...png.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    }
  });

  it("l'oraria porta il corso della Luna e il quesito, il natale la latitudine", async () => {
    const domanda = await (await chiama(oraria, DOMANDA)).text();
    expect(domanda).toContain('casa del quesito 7');
    expect(domanda).toMatch(/la Luna (non )?si separa/);
    const nascita = await (await chiama(natale, NATO)).text();
    expect(nascita).toContain('Lat. 45°04′ N');
    expect(nascita).not.toContain('la Luna');
  });

  it.each([
    [natale, `date=1985-09-20&${LUOGO}`, 'ORA_NON_VALIDA'],
    [natale, `${NATO}&dignitySchool=tolomeo`, 'SCUOLA_DIGNITA_NON_VALIDA'],
    [natale, `${NATO}&zodiac=siderale`, 'ZODIACO_NON_TROPICALE'],
    [natale, `${NATO}&theme=dark`, 'TEMA_NON_VALIDO'],
    [oraria, `date=2026-10-27&house=7&${LUOGO}`, 'ORA_NON_VALIDA'],
    [oraria, `date=2026-10-27&time=22:15&${LUOGO}`, 'CASA_NON_VALIDA'],
  ])('rifiuta dicendo perché (%#)', async (rotta, query, code) => {
    await expect(chiama(rotta, query)).rejects.toMatchObject({ status: 400, body: { code } });
  });
});

describe('la rotta della linea del corso', () => {
  it('disegna in SVG, col testo equivalente, e in PNG', async () => {
    const svg = await (await chiama(corso, DOMANDA)).text();
    expect(svg).toMatch(/<desc>.*la domanda/);
    expect(svg).toContain('data-domanda');
    const png = new Uint8Array(await (await chiama(corso, `${DOMANDA}&format=png&width=400`)).arrayBuffer());
    expect([...png.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it('rifiuta come i dati', async () => {
    await expect(chiama(corso, `date=2026-10-27&time=22:15&${LUOGO}`)).rejects.toMatchObject({
      status: 400,
      body: { code: 'CASA_NON_VALIDA' },
    });
  });
});
