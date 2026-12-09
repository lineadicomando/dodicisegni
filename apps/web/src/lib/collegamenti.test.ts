import { describe, expect, it } from 'vitest';
import { GET as figuraNatale } from '../routes/api/chart/figura/+server';
import { GET as ruota } from '../routes/api/chart/wheel/+server';
import { GET as corso } from '../routes/api/horary/corso/+server';
import { GET as figuraOraria } from '../routes/api/horary/figura/+server';
import { GET as ruotaOraria } from '../routes/api/horary/wheel/+server';
import { collegamentiNatale, collegamentiOrari, LARGHEZZA_PNG, origineRaggiungibile } from './collegamenti';
import { VERSION } from './version';

const ORIGINE = 'https://esempio.it';
const LUOGO = { timezone: 'Europe/Rome', latitude: '45.0703', longitude: '7.6869' };
const NATO = new URLSearchParams({
  date: '1985-09-20',
  time: '08:40',
  houseSystem: 'placidus',
  minorAspects: 'false',
  ...LUOGO,
});
const DOMANDA = new URLSearchParams({ date: '2026-10-27', time: '22:15', house: '7', ...LUOGO });

const conAltro = (base: URLSearchParams, chiave: string, valore: string | null): URLSearchParams => {
  const p = new URLSearchParams(base);
  if (valore === null) p.delete(chiave);
  else p.set(chiave, valore);
  return p;
};

const nomi = (immagini: readonly { nome: string }[] | undefined): string[] =>
  (immagini ?? []).map((immagine) => immagine.nome);

describe('origineRaggiungibile', () => {
  it.each([
    'https://dodicisegni.it',
    'https://www.12segni.it:8443',
    'http://93.184.216.34',
    'http://172.32.0.1',
    'http://100.128.0.1',
    'http://[2001:db8::1]',
  ])('apre %s', (origine) => {
    expect(origineRaggiungibile(origine)).toBe(true);
  });

  it.each([
    'http://localhost:5173',
    'http://app.localhost',
    'http://127.0.0.1:3000',
    'http://0.0.0.0:3000',
    'http://10.0.0.4',
    'http://172.16.0.1',
    'http://172.31.255.1',
    'http://192.168.1.20:3000',
    'http://169.254.10.1',
    'http://100.64.0.1',
    'http://[::1]:3000',
    'http://[fd12:3456::1]',
    'http://[fe80::1]',
    'http://[::ffff:192.168.1.1]',
    'http://nas:3000',
    'http://nas.local',
    'http://nas.lan',
    'http://router.home.arpa',
    'non un indirizzo',
  ])('non apre %s', (origine) => {
    expect(origineRaggiungibile(origine)).toBe(false);
  });
});

describe('collegamentiNatale', () => {
  it('non dà niente dove da fuori non si apre', () => {
    expect(collegamentiNatale('http://localhost:5173', NATO)).toBeUndefined();
    expect(collegamentiNatale('http://192.168.1.20:3000', NATO)).toBeUndefined();
  });

  it('dà pagina, dati, ruota e figura, coi parametri della tabella', () => {
    const conLuogo = conAltro(NATO, 'locationId', '3165524');
    expect(collegamentiNatale(ORIGINE, conLuogo)!.pagina).toBe(`${ORIGINE}/natale?${conLuogo}`);

    const c = collegamentiNatale(ORIGINE, NATO)!;
    expect(c.versione).toBe(VERSION);
    expect(c.dati).toBe(`${ORIGINE}/api/chart?${NATO}`);
    expect(nomi(c.immagini)).toEqual(['La ruota', 'La figura di Lilly']);
    for (const immagine of c.immagini!) {
      const url = new URL(immagine.url!);
      expect(url.searchParams.get('format')).toBe('png');
      expect(url.searchParams.get('width')).toBe(String(LARGHEZZA_PNG));
      for (const [chiave, valore] of NATO) expect(url.searchParams.get(chiave)).toBe(valore);
    }
  });

  it('non dà la pagina che si aprirebbe vuota', () => {
    // La pagina rilegge un tema solo da un luogo di GeoNames, e la formula
    // della Parte di Fortuna non la legge: le rotte sì.
    expect(collegamentiNatale(ORIGINE, NATO)!.pagina).toBeUndefined();
    const fortuna = conAltro(conAltro(NATO, 'locationId', '3165524'), 'partOfFortuneFormula', 'diurna');
    const c = collegamentiNatale(ORIGINE, fortuna)!;
    expect(c.pagina).toBeUndefined();
    expect(c.dati).toBeDefined();
  });

  it('dà alla figura il sistema di case della tabella', () => {
    // Senza, la figura sarebbe in Regiomontano sotto una tabella in Placido.
    const senza = collegamentiNatale(ORIGINE, conAltro(NATO, 'houseSystem', null))!;
    const figura = new URL(senza.immagini![1]!.url!);
    expect(figura.searchParams.get('houseSystem')).toBe('placidus');

    const koch = collegamentiNatale(ORIGINE, conAltro(NATO, 'houseSystem', 'koch'))!;
    expect(new URL(koch.immagini![1]!.url!).searchParams.get('houseSystem')).toBe('koch');
  });

  it.each([
    ['senza ora', conAltro(NATO, 'time', null)],
    ['nel siderale', conAltro(NATO, 'zodiac', 'siderale')],
    ["con un'altra scuola", conAltro(NATO, 'dignitySchool', 'tolomeo')],
  ])('senza figura %s', (_caso, parametri) => {
    expect(nomi(collegamentiNatale(ORIGINE, parametri)!.immagini)).toEqual(['La ruota']);
  });

  it('tiene la figura con la scuola di Lilly dichiarata', () => {
    const c = collegamentiNatale(ORIGINE, conAltro(NATO, 'dignitySchool', 'lilly'))!;
    expect(nomi(c.immagini)).toEqual(['La ruota', 'La figura di Lilly']);
  });
});

describe('collegamentiOrari', () => {
  it('dà pagina, dati, ruota, figura e corso', () => {
    const c = collegamentiOrari(ORIGINE, DOMANDA)!;
    expect(c.pagina).toBe(`${ORIGINE}/?${DOMANDA}`);
    expect(c.dati).toBe(`${ORIGINE}/api/horary?${DOMANDA}`);
    expect(nomi(c.immagini)).toEqual(['La ruota', 'La figura di Lilly', 'La linea del corso']);
  });

  it("non dà niente senza l'istante fissato", () => {
    // Senza data e ora la rotta erige la figura di adesso, non quella del prompt.
    expect(collegamentiOrari(ORIGINE, conAltro(DOMANDA, 'time', null))).toBeUndefined();
    expect(collegamentiOrari(ORIGINE, conAltro(DOMANDA, 'date', null))).toBeUndefined();
  });

  it('non dà niente dove da fuori non si apre', () => {
    expect(collegamentiOrari('http://127.0.0.1:3000', DOMANDA)).toBeUndefined();
  });
});

describe('gli indirizzi dei disegni', () => {
  type Rotta = (event: never) => Response | Promise<Response>;
  const ROTTE: Record<string, Rotta> = {
    '/api/chart/wheel': ruota,
    '/api/chart/figura': figuraNatale,
    '/api/horary/wheel': ruotaOraria,
    '/api/horary/figura': figuraOraria,
    '/api/horary/corso': corso,
  };

  it('rispondono con un PNG', async () => {
    const immagini = [
      ...collegamentiNatale(ORIGINE, NATO)!.immagini!,
      ...collegamentiOrari(ORIGINE, DOMANDA)!.immagini!,
    ];
    expect(immagini).toHaveLength(5);
    for (const immagine of immagini) {
      const url = new URL(immagine.url!);
      const rotta = ROTTE[url.pathname];
      expect(rotta, url.pathname).toBeDefined();
      // Più stretto: la prova guarda che l'indirizzo sia accettato, non il disegno.
      url.searchParams.set('width', '200');
      const risposta = await rotta!({ url, setHeaders: () => {} } as never);
      const png = new Uint8Array(await risposta.arrayBuffer());
      expect([...png.subarray(0, 4)], url.pathname).toEqual([0x89, 0x50, 0x4e, 0x47]);
    }
  }, 30_000);
});
