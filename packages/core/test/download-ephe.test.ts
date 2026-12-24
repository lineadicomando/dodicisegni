import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-expect-error Lo script è JavaScript, senza dichiarazioni.
import { scarica as nonTipata } from '../scripts/download-ephe.mjs';

const scarica = nonTipata as (
  file: { name: string; sha256: string },
  opzioni: { base: string; cartella: string; tentativi?: number; pausa?: number },
) => Promise<{ esito: string; ragione?: string }>;

const BUONO = 'effemeridi giuste';
const file = { name: 'prova.se1', sha256: createHash('sha256').update(BUONO).digest('hex') };

let server: Server;
let base: string;
let cartella: string;
let risposte: { stato: number; corpo: string }[];
let richieste: number;

beforeEach(async () => {
  richieste = 0;
  server = createServer((_, risposta) => {
    const r = risposte[Math.min(richieste, risposte.length - 1)]!;
    richieste += 1;
    risposta.writeHead(r.stato).end(r.corpo);
  });
  await new Promise<void>((pronto) => server.listen(0, '127.0.0.1', pronto));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  cartella = await mkdtemp(join(tmpdir(), 'ephe-'));
});

afterEach(async () => {
  await new Promise((chiuso) => server.close(chiuso));
  await rm(cartella, { recursive: true });
});

describe('lo scarico delle effemeridi', () => {
  it('riprova dopo un errore, e non richiede un file già giusto', async () => {
    risposte = [{ stato: 503, corpo: '' }, { stato: 200, corpo: BUONO }];
    expect(await scarica(file, { base, cartella, pausa: 1 })).toMatchObject({ esito: 'scaricato' });
    expect(richieste).toBe(2);
    expect(await scarica(file, { base, cartella })).toEqual({ esito: 'presente' });
    expect(richieste).toBe(2);
  });

  it("riscarica un file presente con un'altra impronta", async () => {
    await writeFile(join(cartella, file.name), 'effemeridi di luglio');
    risposte = [{ stato: 200, corpo: BUONO }];
    expect(await scarica(file, { base, cartella })).toMatchObject({ esito: 'scaricato' });
    expect(await readFile(join(cartella, file.name), 'utf8')).toBe(BUONO);
  });

  it("rifiuta un file con l'impronta sbagliata, e lascia quello di prima", async () => {
    await writeFile(join(cartella, file.name), 'effemeridi di luglio');
    risposte = [{ stato: 200, corpo: 'ripubblicate' }];
    const r = await scarica(file, { base, cartella, tentativi: 2, pausa: 1 });
    expect(r.esito).toBe('fallito');
    expect(r.ragione).toContain('impronta diversa');
    expect(await readdir(cartella)).toEqual([file.name]);
    expect(await readFile(join(cartella, file.name), 'utf8')).toBe('effemeridi di luglio');
  });
});
