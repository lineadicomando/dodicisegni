/**
 * Le figure che restano cambiando sezione.
 *
 * Il rischio vero non sta nel modulo, che è una mappa: sta nel dimenticare una
 * variabile in una delle sette pagine. La figura tornerebbe, e il modulo
 * sopra mostrerebbe un'opzione con cui non è stata calcolata. Perciò le pagine
 * si leggono come testo: ogni `$state` deve stare in `raccogli` e in
 * `riprendi`, o fra le eccezioni qui sotto.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyBirthInput, type BirthInput } from './birth';
import { chartParameters, stessaNascita } from './api';
import { stessoIstante } from './moment';
import { giro, ricomincia, rimettiQuery, scomparto, type Sezione } from './riposte.svelte';

const { goto, navigating } = vi.hoisted(() => ({
  goto: vi.fn(() => Promise.resolve()),
  navigating: { complete: null as Promise<void> | null },
}));
vi.mock('$app/navigation', () => ({ goto }));
vi.mock('$app/state', () => ({ navigating }));

const PAGINE = import.meta.glob<string>('../routes/**/+page.svelte', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const SEZIONI: Record<Sezione, string> = {
  oraria: '../routes/+page.svelte',
  natale: '../routes/natale/+page.svelte',
  transiti: '../routes/transiti/+page.svelte',
  rivoluzioni: '../routes/rivoluzioni/+page.svelte',
  relazioni: '../routes/relazioni/+page.svelte',
  elezione: '../routes/elezione/+page.svelte',
  cielo: '../routes/cielo/+page.svelte',
};

/** I caricamenti in corso, gli errori e i nodi della pagina, che non si ripongono. */
const FUORI = /^(loading\w*|errorMessage|\w+Error|disegno\w*|confronto)$/;

const nomi = (elenco: string): string[] =>
  elenco
    .split(/[,\n]/)
    .map((voce) => voce.trim())
    .filter((voce) => /^\w+$/.test(voce));

describe('ogni pagina ripone e riprende tutto il proprio stato', () => {
  it.each(Object.entries(SEZIONI))('%s', (sezione, percorso) => {
    const testo = PAGINE[percorso] ?? '';
    const stato = [...testo.matchAll(/^ {2}let (\w+) = \$state/gm)]
      .map((trovato) => trovato[1]!)
      .filter((nome) => !FUORI.test(nome))
      .sort();
    expect(stato.length).toBeGreaterThan(5);

    const raccolti = nomi(/const raccogli = \(\) => \(\{([\s\S]*?)\n {2}\}\);/.exec(testo)?.[1] ?? '');
    const ripresi = nomi(/\(\{([^{}]*)\} = riposto\);/.exec(testo)?.[1] ?? '');

    expect(ripresi.sort(), 'riprendi').toEqual(stato);
    expect(raccolti, 'raccogli').toEqual(expect.arrayContaining(stato));
    expect(testo).toContain(`scomparto('${sezione}', raccogli)`);
    expect(testo).toContain(`ricomincia('${sezione}')`);
    // Nella pulizia di `onMount`, che sul server non gira: `onDestroy` sì.
    expect(testo).toMatch(/return \(\) => \{\n {6}memoria\.riponi\(\);/);
    expect(testo).not.toContain('onDestroy');
  });
});

describe('gli scomparti', () => {
  const finestra = { pathname: '/cielo', search: '' };

  beforeEach(() => {
    goto.mockClear();
    navigating.complete = null;
    finestra.pathname = '/cielo';
    finestra.search = '';
    vi.stubGlobal('location', finestra);
    vi.stubGlobal('scrollTo', () => undefined);
  });

  it('rende ciò che si è riposto, ciascuna sezione il suo', () => {
    let valore = 'koch';
    const natale = scomparto('natale', () => ({ valore }));
    const cielo = scomparto('cielo', () => 'altro');
    expect(natale.riposto()).toBeNull();
    natale.riponi();
    valore = 'placidus';
    expect(natale.riposto()).toEqual({ valore: 'koch' });
    expect(cielo.riposto()).toBeNull();
  });

  it('«Nuova» svuota lo scomparto, pulisce la query e rimonta la pagina una volta', async () => {
    finestra.search = '?date=2000-01-01';
    const cielo = scomparto('cielo', () => 'figura');
    cielo.riponi();
    const prima = giro.numero;

    await ricomincia('cielo');
    expect(goto).toHaveBeenCalledWith('/cielo', { shallow: true, replace: true });
    expect(giro.numero).toBe(prima + 1);
    // La pagina che si smonta per ripartire non deve riporre ciò che si lascia…
    cielo.riponi();
    expect(cielo.riposto()).toBeNull();
    // …ma quella dopo sì.
    cielo.riponi();
    expect(cielo.riposto()).toBe('figura');
  });

  it('«Nuova» non rimonta la sezione in cui si è andati nel frattempo', async () => {
    finestra.search = '?date=2000-01-01';
    goto.mockImplementationOnce(() => {
      finestra.pathname = '/natale';
      return Promise.resolve();
    });
    const prima = giro.numero;
    await ricomincia('cielo');
    expect(giro.numero).toBe(prima);
  });

  it('la query si rimette a navigazione finita, e solo se la pagina c’è ancora', async () => {
    let finita = (): void => undefined;
    navigating.complete = new Promise((fatto) => (finita = fatto));
    const attesa = rimettiQuery('?a=1', () => true);
    await new Promise((fatto) => setTimeout(fatto, 5));
    expect(goto).not.toHaveBeenCalled();
    finita();
    await attesa;
    expect(goto).toHaveBeenCalledWith('/cielo?a=1', { shallow: true, replace: true });

    goto.mockClear();
    await rimettiQuery('?a=1', () => false);
    finestra.search = '?a=1';
    await rimettiQuery('?a=1', () => true);
    await rimettiQuery('', () => true);
    expect(goto).not.toHaveBeenCalled();
  });
});

describe('la figura riposta è ancora di questa nascita', () => {
  const nascita = (cambi: Partial<BirthInput> = {}): BirthInput => ({
    ...emptyBirthInput(),
    date: '1980-05-01',
    time: '10:30',
    location: { id: 7, latitude: 45, longitude: 9 } as BirthInput['location'],
    ...cambi,
  });
  const mostrati = chartParameters(nascita(), {
    houseSystem: 'koch',
    minorAspects: true,
    zodiac: 'siderale',
    ayanamsa: 'lahiri',
  });

  it('le convenzioni non contano, i dati di nascita sì', () => {
    expect(stessaNascita(nascita(), mostrati)).toBe(true);
    expect(stessaNascita(nascita({ date: '1980-05-02' }), mostrati)).toBe(false);
    expect(stessaNascita(nascita({ time: '10:31' }), mostrati)).toBe(false);
    expect(stessaNascita(nascita({ timeUnknown: true }), mostrati)).toBe(false);
    expect(stessaNascita(nascita({ location: { id: 8 } as BirthInput['location'] }), mostrati)).toBe(false);
    expect(
      stessaNascita(nascita({ refineCoordinates: true, latitude: '45.1', longitude: '9' }), mostrati),
    ).toBe(false);
  });

  it('una nascita senza luogo non è di nessuna figura', () => {
    expect(stessaNascita(nascita({ location: null }), mostrati)).toBe(false);
  });
});

it('due istanti sono lo stesso solo sullo stesso orologio', () => {
  const uno = { date: '2026-12-26', time: '09:00', timezone: 'Europe/Rome' };
  expect(stessoIstante(uno, { ...uno })).toBe(true);
  expect(stessoIstante(uno, { ...uno, timezone: 'Europe/London' })).toBe(false);
  expect(stessoIstante(uno, { ...uno, time: '09:01' })).toBe(false);
});
