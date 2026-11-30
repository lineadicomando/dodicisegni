import { afterEach, describe, expect, it, vi } from 'vitest';
import { OPZIONI_VEDICHE, vedicaAccesa } from '../src/congelata.js';

/** I nomi che da spento non devono comparire in nessun testo. */
const VEDICO = /vedic|jyotish|nakshatra|\bvarga|\bdasha|panchanga|drishti|quadro vedico|\bhora\b/i;

/** Lancia la CLI: importarla la esegue, con gli argomenti di `process.argv`. */
async function cli(argomenti: string[], accesa: boolean) {
  vi.resetModules();
  vi.stubEnv('DODICISEGNI_VEDICA', accesa ? '1' : '');
  const argv = process.argv;
  const exitCode = process.exitCode;
  let out = '';
  let err = '';
  const o = vi.spyOn(process.stdout, 'write').mockImplementation((s) => ((out += String(s)), true));
  const e = vi.spyOn(process.stderr, 'write').mockImplementation((s) => ((err += String(s)), true));
  process.argv = ['node', 'cli', ...argomenti];
  try {
    await import('../src/cli.js');
    return { out, err, codice: process.exitCode };
  } finally {
    o.mockRestore();
    e.mockRestore();
    process.argv = argv;
    process.exitCode = exitCode;
  }
}

afterEach(() => {
  vi.unstubAllEnvs();
});

const NASCITA = ['--date', '1968-03-12', '--time', '14:30', '--lat', '40.85', '--lon', '14.27', '--tz', 'Europe/Rome'];
const VALORI: Readonly<Record<string, string>> = {
  livelli: '2', 'anno-dasha': 'solare', varga: 'd9', hora: 'parashara', 'drishti-nodi': 'nessuna', quadro: 'sud',
};

describe("l'interruttore", () => {
  it('è spento se non vale esattamente 1', () => {
    expect(vedicaAccesa({})).toBe(false);
    expect(vedicaAccesa({ DODICISEGNI_VEDICA: '' })).toBe(false);
    expect(vedicaAccesa({ DODICISEGNI_VEDICA: 'true' })).toBe(false);
    expect(vedicaAccesa({ DODICISEGNI_VEDICA: '0' })).toBe(false);
    expect(vedicaAccesa({ DODICISEGNI_VEDICA: '1' })).toBe(true);
  });
});

describe('la CLI da spento', () => {
  it("non nomina la vedica nell'aiuto", async () => {
    const { out, codice } = await cli(['--help'], false);
    expect(codice).toBe(0);
    expect(out).toContain('--zodiaco');
    expect(out).toContain('--oraria');
    expect(VEDICO.exec(out)?.[0]).toBeUndefined();
  });

  it.each([...OPZIONI_VEDICHE])('rifiuta --%s', async (nome) => {
    const valore = VALORI[nome];
    const opzione = valore === undefined ? [`--${nome}`] : [`--${nome}`, valore];
    const { out, err, codice } = await cli([...NASCITA, '--zodiaco', 'siderale', ...opzione], false);
    expect(codice).toBe(2);
    expect(out).toBe('');
    expect(err).toContain(`--${nome}`);
    expect(err).toContain('DODICISEGNI_VEDICA=1');
  });

  it('rifiuta la lettura vedica, e il tema siderale resta', async () => {
    const lettura = await cli([...NASCITA, '--zodiaco', 'siderale', '--lettura', '--sistema', 'jyotisha'], false);
    expect(lettura.codice).toBe(2);
    expect(lettura.err).toContain('congelata');
    const tema = await cli([...NASCITA, '--zodiaco', 'siderale'], false);
    expect(tema.codice).toBe(0);
    expect(VEDICO.exec(tema.out)?.[0]).toBeUndefined();
    const ibrida = await cli([...NASCITA, '--zodiaco', 'siderale', '--lettura'], false);
    expect(ibrida.codice).toBe(2);
    expect(VEDICO.exec(ibrida.err)?.[0]).toBeUndefined();
  });
});

describe('la CLI da acceso', () => {
  it("ha le opzioni nell'aiuto e le calcola", async () => {
    const aiuto = await cli(['--help'], true);
    for (const nome of OPZIONI_VEDICHE) expect(aiuto.out, nome).toContain(`--${nome}`);
    expect(aiuto.out).toContain('--sistema');
    const { out, codice } = await cli([...NASCITA, '--zodiaco', 'siderale', '--nakshatra', '--varga', 'd9'], true);
    expect(codice).toBe(0);
    expect(out).toMatch(/nakshatra/i);
  });
});
