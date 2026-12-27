import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { createServer } from '../src/server.js';

const VEDICO = /vedic|jyotish|nakshatra|\bvarga|\bdasha|panchanga|drishti|\barudha/i;

async function collegato(): Promise<Client> {
  const client = new Client({ name: 'test', version: '0.0.0' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([createServer().connect(a), client.connect(b)]);
  return client;
}

describe('il server senza la vedica, come lo avvia chiunque', () => {
  it('ha ventiquattro tool, e nessun testo la nomina', async () => {
    const client = await collegato();
    const { tools } = await client.listTools();
    expect(tools).toHaveLength(24);
    for (const tool of tools) expect(VEDICO.exec(JSON.stringify(tool))?.[0], tool.name).toBeUndefined();
    const { prompts } = await client.listPrompts();
    expect(prompts).toHaveLength(5);
    expect(VEDICO.exec(JSON.stringify(prompts))?.[0]).toBeUndefined();
    const { resources } = await client.listResources();
    for (const { uri } of resources) {
      expect(VEDICO.exec(JSON.stringify(await client.readResource({ uri })))?.[0], uri).toBeUndefined();
    }
    expect(VEDICO.exec(client.getInstructions() ?? '')?.[0]).toBeUndefined();
    await client.close();
  });

  it('rifiuta la lettura vedica e non chiama i suoi tool', async () => {
    const client = await collegato();
    const prompt = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: { date: '1968-03-12', latitude: '40.85', longitude: '14.27', timezone: 'Europe/Rome', sistema: 'jyotisha' },
    });
    const testo = JSON.stringify(prompt.messages);
    expect(testo).toContain('non riconosciuto. Ammessi: tropicale.');
    const tool = await client
      .callTool({ name: 'compute_jyotisha_chart', arguments: { date: '1968-03-12' } })
      .then((r) => JSON.stringify(r), (e: unknown) => String(e));
    expect(tool).toMatch(/not found/i);
    await client.close();
  });
});
