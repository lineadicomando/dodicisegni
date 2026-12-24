import { afterAll, describe, expect, it } from 'vitest';
import { GET as tema } from '../routes/api/chart/+server';
import { GET as figuraNatale } from '../routes/api/chart/figura/+server';
import { GET as composito } from '../routes/api/composite/+server';
import { GET as davison } from '../routes/api/davison/+server';
import { GET as sinastria } from '../routes/api/synastry/+server';
import { GET as transiti } from '../routes/api/transits/+server';
import { GET as attivi } from '../routes/api/transits/active/+server';
import { GET as passaggi } from '../routes/api/transits/passages/+server';
import { GET as biRuota } from '../routes/api/transits/wheel/+server';
import { GET as biRuotaSinastria } from '../routes/api/synastry/wheel/+server';
import { GET as ruotaComposito } from '../routes/api/composite/wheel/+server';
import { GET as ruotaDavison } from '../routes/api/davison/wheel/+server';
import { GET as ruota } from '../routes/api/chart/wheel/+server';
import { GET as corso } from '../routes/api/horary/corso/+server';
import { GET as figuraOraria } from '../routes/api/horary/figura/+server';
import { GET as ruotaOraria } from '../routes/api/horary/wheel/+server';
import {
  collegamentiNatale,
  collegamentiOrari,
  collegamentiRelazione,
  collegamentiTransiti,
  LARGHEZZA_PNG,
  origineRaggiungibile,
} from './collegamenti';
import { chiudiPool } from './server/pool';
import { VERSION } from './version';

afterAll(() => chiudiPool());

const ORIGINE = 'https://esempio.it';
const LUOGO = { timezone: 'Europe/Rome', latitude: '45.0703', longitude: '7.6869' };
const NATO = new URLSearchParams({
  date: '1985-09-20',
  time: '08:40',
  houseSystem: 'placidus',
  minorAspects: 'false',
  ...LUOGO,
});
const QUADRO = conTutti(NATO, { transitDate: '2026-12-13', transitTime: '10:00', transitTimezone: 'Europe/Rome' });
const ARCO = conTutti(NATO, { from: '2026-12-13', to: '2027-01-13', transitTimezone: 'Europe/Rome' });
const COPPIA = conTutti(NATO, {
  partnerDate: '1987-03-02',
  partnerTime: '18:05',
  partnerLatitude: '41.9028',
  partnerLongitude: '12.4964',
  partnerTimezone: 'Europe/Rome',
});
const RELAZIONE = {
  primo: NATO,
  secondo: new URLSearchParams({ date: '1987-03-02', time: '18:05', latitude: '41.9028', longitude: '12.4964', timezone: 'Europe/Rome' }),
  sinastria: conTutti(COPPIA, { orbMajor: '3', orbLuminaryBonus: '2', orbMinor: '1.5' }),
  composito: conTutti(COPPIA, { residenceLatitude: '45.07' }),
  davison: COPPIA,
};
const DOMANDA = new URLSearchParams({ date: '2026-10-27', time: '22:15', house: '7', ...LUOGO });

function conTutti(base: URLSearchParams, altri: Record<string, string>): URLSearchParams {
  const p = new URLSearchParams(base);
  for (const [chiave, valore] of Object.entries(altri)) p.set(chiave, valore);
  return p;
}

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
    'https://dodicisegni.it/',
    'https://dodicisegni.it.',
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
    'https://localhost.',
    'http://foo.local.',
    'https://[::7f00:1]',
    'ftp://dodicisegni.it',
    'https://dodicisegni.it/app',
    'https://dodicisegni.it/?a=1',
    'https://chi:segreto@dodicisegni.it',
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

describe('collegamentiTransiti', () => {
  it('dà pagina, una rotta per tavola e la bi-ruota', () => {
    const conLuogo = conAltro(QUADRO, 'locationId', '3165524');
    const c = collegamentiTransiti(ORIGINE, { natale: NATO, quadro: conLuogo, passaggi: ARCO })!;
    expect(c.versione).toBe(VERSION);
    expect(c.pagina).toBe(`${ORIGINE}/transiti?${conLuogo}`);
    expect(c.dati).toEqual([
      { nome: 'Il tema natale', url: `${ORIGINE}/api/chart?${NATO}` },
      { nome: "I transiti dell'istante", url: `${ORIGINE}/api/transits?${conLuogo}` },
      { nome: 'I passaggi esatti', url: `${ORIGINE}/api/transits/passages?${ARCO}` },
    ]);
    expect(nomi(c.immagini)).toEqual(['La bi-ruota']);
  });

  it('senza un luogo di GeoNames non dà la pagina, e senza il quadro nemmeno la bi-ruota', () => {
    expect(collegamentiTransiti(ORIGINE, { natale: NATO, quadro: QUADRO })!.pagina).toBeUndefined();
    const c = collegamentiTransiti(ORIGINE, { natale: NATO, attivi: ARCO })!;
    expect(c.pagina).toBeUndefined();
    expect(c.immagini).toBeUndefined();
    expect(c.dati).toEqual([
      { nome: 'Il tema natale', url: `${ORIGINE}/api/chart?${NATO}` },
      { nome: 'I transiti attivi', url: `${ORIGINE}/api/transits/active?${ARCO}` },
    ]);
  });

  it('non dà niente senza il tempo fissato, né dove da fuori non si apre', () => {
    // Senza `transitDate` il quadro è quello di adesso; senza `from` l'arco parte da oggi.
    expect(collegamentiTransiti(ORIGINE, { natale: NATO, quadro: conAltro(QUADRO, 'transitDate', null) })).toBeUndefined();
    expect(collegamentiTransiti(ORIGINE, { natale: NATO, passaggi: conAltro(ARCO, 'from', null) })).toBeUndefined();
    expect(collegamentiTransiti('http://192.168.1.20:3000', { natale: NATO, quadro: QUADRO })).toBeUndefined();
  });
});

describe('collegamentiRelazione', () => {
  it('dà le cinque rotte dei dati e i tre disegni, senza pagina', () => {
    const c = collegamentiRelazione(ORIGINE, RELAZIONE)!;
    expect(c.pagina).toBeUndefined();
    expect(c.immagini!.map(({ url }) => new URL(url!).pathname)).toEqual([
      '/api/synastry/wheel',
      '/api/composite/wheel',
      '/api/davison/wheel',
    ]);
    // Ciascun disegno coi parametri della sua tavola: le orbite, la residenza.
    expect(new URL(c.immagini![0]!.url!).searchParams.get('orbMajor')).toBe('3');
    expect(new URL(c.immagini![1]!.url!).searchParams.get('residenceLatitude')).toBe('45.07');
    expect((c.dati as readonly { url: string }[]).map(({ url }) => new URL(url).pathname)).toEqual([
      '/api/chart',
      '/api/chart',
      '/api/synastry',
      '/api/composite',
      '/api/davison',
    ]);
  });

  it('non dà niente dove da fuori non si apre', () => {
    expect(collegamentiRelazione('http://localhost:5173', RELAZIONE)).toBeUndefined();
  });
});

describe('gli indirizzi dei dati', () => {
  type Rotta = (event: never) => Response | Promise<Response>;
  const ROTTE: Record<string, Rotta> = {
    '/api/chart': tema,
    '/api/transits': transiti,
    '/api/transits/passages': passaggi,
    '/api/transits/active': attivi,
    '/api/synastry': sinastria,
    '/api/composite': composito,
    '/api/davison': davison,
  };

  it('dei transiti e delle relazioni rispondono', async () => {
    const dati = [
      ...(collegamentiTransiti(ORIGINE, { natale: NATO, quadro: QUADRO, passaggi: ARCO, attivi: ARCO })!.dati as readonly {
        url: string;
      }[]),
      ...(collegamentiRelazione(ORIGINE, RELAZIONE)!.dati as readonly { url: string }[]),
    ];
    expect(dati).toHaveLength(9);
    for (const { url: indirizzo } of dati) {
      const url = new URL(indirizzo);
      const rotta = ROTTE[url.pathname];
      expect(rotta, url.pathname).toBeDefined();
      const risposta = await rotta!({ url, request: new Request(url), setHeaders: () => {} } as never);
      expect(risposta.status, `${url}`).toBe(200);
    }
  }, 60_000);
});

describe('gli indirizzi dei disegni', () => {
  type Rotta = (event: never) => Response | Promise<Response>;
  const ROTTE: Record<string, Rotta> = {
    '/api/chart/wheel': ruota,
    '/api/chart/figura': figuraNatale,
    '/api/horary/wheel': ruotaOraria,
    '/api/horary/figura': figuraOraria,
    '/api/horary/corso': corso,
    '/api/transits/wheel': biRuota,
    '/api/synastry/wheel': biRuotaSinastria,
    '/api/composite/wheel': ruotaComposito,
    '/api/davison/wheel': ruotaDavison,
  };

  it('rispondono con un PNG', async () => {
    const immagini = [
      ...collegamentiNatale(ORIGINE, NATO)!.immagini!,
      ...collegamentiOrari(ORIGINE, DOMANDA)!.immagini!,
      ...collegamentiTransiti(ORIGINE, { natale: NATO, quadro: QUADRO })!.immagini!,
      ...collegamentiRelazione(ORIGINE, RELAZIONE)!.immagini!,
    ];
    expect(immagini).toHaveLength(9);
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
