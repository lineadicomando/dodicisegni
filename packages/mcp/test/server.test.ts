import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { LOCAL_CLOCKS } from '@dodicisegni/core';
import { loadSchema, normalizeName } from '@dodicisegni/geo';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer } from '../src/server.js';

/**
 * Test d'integrazione sul protocollo reale: il server è collegato a un vero
 * client MCP tramite trasporto in memoria. Verifica ciò che vedrebbe un agente,
 * non le funzioni interne.
 */
let directory: string;
let databasePath: string;
let client: Client;

const ROMA_ID = 3169070;
/** Serve al luogo del transito: lontano da Roma di fuso e di orizzonte. */
const TOKYO_ID = 1850147;

beforeAll(async () => {
  directory = mkdtempSync(join(tmpdir(), 'dodicisegni-mcp-'));
  databasePath = join(directory, 'test.db');

  const database = new DatabaseSync(databasePath);
  database.exec(loadSchema());
  database
    .prepare(
      `INSERT INTO locations (id, name_en, name_it, country_code, country_en, country_it,
                              region_en, region_it, latitude, longitude, timezone, population)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      ROMA_ID, 'Rome', 'Roma', 'IT', 'Italy', 'Italia', 'Lazio', 'Lazio',
      41.8919, 12.5113, 'Europe/Rome', 2_318_895,
    );
  database
    .prepare(
      `INSERT INTO locations (id, name_en, name_it, country_code, country_en, country_it,
                              region_en, region_it, latitude, longitude, timezone, population)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      TOKYO_ID, 'Tokyo', 'Tokyo', 'JP', 'Japan', 'Giappone', 'Tokyo', 'Tokyo',
      35.6895, 139.6917, 'Asia/Tokyo', 8_336_599,
    );
  database
    .prepare('INSERT INTO location_names (location_id, search_name) VALUES (?, ?)')
    .run(ROMA_ID, normalizeName('Roma'));
  database
    .prepare('INSERT INTO location_names (location_id, search_name) VALUES (?, ?)')
    .run(TOKYO_ID, normalizeName('Tokyo'));
  database.close();

  // Accesa, perché la vedica è congelata e non abbandonata: le sue prove
  // restano. Da spento la guarda `congelata.test.ts`.
  const server = createServer({ databasePath, vedica: true });
  client = new Client({ name: 'test', version: '0.0.0' });

  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
});

afterAll(async () => {
  // `client` resta undefined se beforeAll fallisce: senza guardia l'errore
  // di pulizia maschera quello vero.
  await client?.close();
  if (directory) rmSync(directory, { recursive: true, force: true });
});

/** Estrae il testo dal risultato di un tool, qualunque sia il tipo di blocco. */
function textOf(result: Awaited<ReturnType<Client['callTool']>>): string {
  const content = result.content as { type: string; text?: string }[] | undefined;
  return (content ?? [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text ?? '')
    .join('\n');
}

/** Il testo di un blocco di prompt o di una risorsa; vuoto se non è testo. */
function testoDi(blocco: object | undefined): string {
  return blocco !== undefined && 'text' in blocco ? String(blocco.text) : '';
}

/** La resa compatta senza il blocco finale delle avvertenze. */
function senzaAvvertenze(compact: string): string {
  const inizio = compact.indexOf('\nAVVERTENZE');
  return inizio === -1 ? compact : compact.slice(0, inizio);
}

/** Lo stesso JSON senza il campo `warnings`, riimpaginato come lo serve il tool. */
function senzaJsonWarnings(json: string): string {
  const parsed = JSON.parse(json) as { warnings?: unknown };
  delete parsed.warnings;
  return JSON.stringify(parsed, null, 2);
}

/** Il primo blocco immagine del risultato, se c'è. */
function imageOf(
  result: Awaited<ReturnType<Client['callTool']>>,
): { data: string; mimeType: string } | undefined {
  const content = result.content as { type: string; data?: string; mimeType?: string }[] | undefined;
  const blocco = (content ?? []).find((block) => block.type === 'image');
  return blocco ? { data: blocco.data ?? '', mimeType: blocco.mimeType ?? '' } : undefined;
}

describe('superficie MCP', () => {
  it('dichiara la versione del package.json, non una scritta a mano', () => {
    const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      version: string;
    };
    expect(client.getServerVersion()?.version).toBe(version);
    expect(version).not.toBe('0.0.0');
  });

  it('espone i ventisei tool con descrizione e schema', async () => {
    const { tools } = await client.listTools();
    const names = tools.map((tool) => tool.name);

    expect(names).toContain('search_location');
    expect(names).toContain('compute_natal_chart');
    expect(names).toContain('draw_chart_wheel');
    expect(names).toContain('compute_sky');
    expect(names).toContain('compute_transits');
    expect(names).toContain('find_transit_passages');
    expect(names).toContain('find_active_transits');
    expect(names).toContain('find_sky_events');
    expect(names).toContain('find_election_hours');
    expect(names).toContain('find_election_moments');
    expect(names).toContain('compute_jyotisha_chart');
    expect(names).toContain('draw_jyotisha_chart');
    expect(names).toContain('compute_horary');
    expect(names).toContain('find_sign_course');
    expect(names).toContain('draw_horary_figure');
    expect(names).toContain('draw_horary_course');
    expect(names).toContain('compute_return');
    expect(names).toContain('compute_profections');
    expect(names).toContain('compute_primary_directions');
    expect(names).toContain('compute_placidus');
    expect(names).toContain('compute_composite');
    expect(names).toContain('compute_synastry');
    expect(names).toContain('compute_davison');
    expect(names).toContain('draw_synastry_wheel');
    expect(names).toContain('draw_davison_wheel');
    expect(names).toContain('draw_composite_wheel');
    expect(names).toHaveLength(26);

    const quadroTool = tools.find((tool) => tool.name === 'draw_jyotisha_chart');
    // Deve dire che si chiama dopo i dati e non al posto loro, come la ruota.
    expect(quadroTool?.description).toMatch(/compute_jyotisha_chart/);
    expect(quadroTool?.description).toMatch(/avvertenze/i);
    // E che fra i due stili non deve scegliere lui: è presentazione, non dottrina.
    expect(quadroTool?.description).toMatch(/non sceglierne una per conto tuo/);

    const jyotishaTool = tools.find((tool) => tool.name === 'compute_jyotisha_chart');
    // La descrizione deve dire che non è compute_natal_chart con un'opzione:
    // fra i due zodiaci corrono quasi un segno, e un agente che li scambia
    // consegna un tema plausibile e sbagliato.
    expect(jyotishaTool?.description).toMatch(/NON è compute_natal_chart/);
    expect(jyotishaTool?.description).toMatch(/siderale/);
    // E che le date delle dasha non servono a predire.
    expect(jyotishaTool?.description).toMatch(/non usarle per predire/i);
    // E che le avastha del 6.53 non dicono quali varga buoni si annullino.
    expect(jyotishaTool?.description).toMatch(/Quali avastha annullino i varga buoni/);
    expect(jyotishaTool?.description).toMatch(/Narasimha Rao/);
    expect(jyotishaTool?.description).toMatch(/arudha dei nove graha/);
    expect(jyotishaTool?.inputSchema.required).toEqual(['date']);

    const wheelTool = tools.find((tool) => tool.name === 'draw_chart_wheel');
    // La descrizione deve dire che il disegno non sostituisce i dati: una
    // ruota non porta le avvertenze del calcolo, e mostrarla da sola
    // significa mostrare una carta di cui non si sa se sia completa.
    expect(wheelTool?.description).toMatch(/compute_natal_chart/);
    expect(wheelTool?.description).toMatch(/avvertenze/i);
    expect(wheelTool?.inputSchema.required).toEqual(['date']);

    const electionTool = tools.find((tool) => tool.name === 'find_election_hours');
    // Il luogo è l'unico dato senza cui il tool non ha senso, e la descrizione
    // deve dirlo: alba e tramonto non hanno un predefinito ragionevole.
    expect(electionTool?.description).toMatch(/obbligatorio/i);
    expect(electionTool?.description).toMatch(/ometti from/i);
    // E deve chiudere la porta all'uso per cui verrebbe cercato per primo.
    expect(electionTool?.description).toMatch(/sorteggio/i);
    expect(electionTool?.inputSchema.required).toBeUndefined();

    const eventsTool = tools.find((tool) => tool.name === 'find_sky_events');
    // Anche qui la coppia va tenuta distinta: il calendario del cielo non è
    // quello di una persona.
    expect(eventsTool?.description).toMatch(/find_transit_passages/);
    expect(eventsTool?.description).toMatch(/ometti from/i);
    expect(eventsTool?.inputSchema.required).toBeUndefined();

    const skyTool = tools.find((tool) => tool.name === 'compute_sky');
    // La descrizione deve tenere separate le due domande: senza una nascita
    // non esistono transiti, e con una nascita il cielo da solo non basta.
    expect(skyTool?.description).toMatch(/compute_transits/);
    expect(skyTool?.description).toMatch(/facoltativo/i);
    // Nessun parametro obbligatorio: è la differenza che rende utile il tool.
    expect(skyTool?.inputSchema.required).toBeUndefined();

    const transitTool = tools.find((tool) => tool.name === 'compute_transits');
    // La descrizione deve dissuadere l'agente dall'inventare la data di oggi
    // e dal trasformare un transito in una previsione.
    expect(transitTool?.description).toMatch(/ometti transit_date/i);
    expect(transitTool?.description).toMatch(/previsione/i);
    // Due specie di case nello stesso risultato vanno tenute distinte, o
    // l'agente leggerà le une per le altre.
    expect(transitTool?.description).toMatch(/case dell'istante/i);
    expect(transitTool?.inputSchema.properties).toHaveProperty('transit_location_id');
    expect(transitTool?.inputSchema.required).toEqual(['date']);

    const chartTool = tools.find((tool) => tool.name === 'compute_natal_chart');
    // La descrizione deve dire all'agente di NON convertire l'ora da sé: è
    // l'errore più costoso che possa commettere su questo dominio.
    expect(chartTool?.description).toMatch(/ora locale/i);
    expect(chartTool?.inputSchema.properties).toHaveProperty('location_id');
    expect(chartTool?.inputSchema.required).toEqual(['date']);
  });

  it('espone le risorse di riferimento', async () => {
    const { resources } = await client.listResources();
    const uris = resources.map((resource) => resource.uri);

    expect(uris).toContain('dodicisegni://riferimento/aspetti');
    expect(uris).toContain('dodicisegni://riferimento/sistemi-case');
  });

  it('serve il contenuto di una risorsa', async () => {
    const result = await client.readResource({ uri: 'dodicisegni://riferimento/aspetti' });

    expect(testoDi(result.contents[0])).toContain('congiunzione');
  });

  it('calcola un tema vedico siderale e a segni interi', async () => {
    const compact = textOf(
      await client.callTool({
        name: 'compute_jyotisha_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID },
      }),
    );

    expect(compact).toContain('Zodiaco: siderale (Lahiri');
    expect(compact).toContain('Case: segni-interi');
    for (const sezione of ['NAKSHATRA', 'DASHA VIMSHOTTARI', 'NAVAMSA (D9)', 'DRISHTI']) {
      expect(compact).toContain(sezione);
    }
  });

  it('non consegna aspetti e distribuzione, che sono letture occidentali', async () => {
    // Aspetti a orbite dove gli aspetti si contano a segni interi, elementi e
    // modalità dove non si contano: un agente che li trovasse li userebbe.
    const compact = textOf(
      await client.callTool({
        name: 'compute_jyotisha_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID },
      }),
    );

    expect(compact).not.toContain('\nASPETTI');
    expect(compact).not.toContain('\nDISTRIBUZIONE');
    expect(compact).not.toContain('Fortuna');
  });

  it('lascia scegliere ayanamsa, ordini di dasha e varga', async () => {
    const compact = textOf(
      await client.callTool({
        name: 'compute_jyotisha_chart',
        arguments: {
          date: '1968-03-12',
          time: '14:30',
          location_id: ROMA_ID,
          ayanamsa: 'raman',
          dasha_levels: 1,
          vargas: ['d9', 'd30'],
          drishti_nodes: 'gioviana',
        },
      }),
    );

    expect(compact).toContain('Raman');
    expect(compact).toContain('1 ordine');
    expect(compact).toContain('TRIMSAMSA (D30)');
    expect(compact).toContain('come Giove');
  });

  it('rifiuta un varga che non calcola invece di ignorarlo', async () => {
    const result = await client.callTool({
      name: 'compute_jyotisha_chart',
      arguments: { date: '1968-03-12', location_id: ROMA_ID, vargas: ['d81'] },
    });

    expect(result.isError).toBe(true);
  });

  it('disegna il quadro vedico, in entrambi gli stili', async () => {
    const argomenti = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, width: 400 };

    for (const stile of ['sud', 'nord']) {
      const result = await client.callTool({
        name: 'draw_jyotisha_chart',
        arguments: { ...argomenti, stile },
      });
      const png = imageOf(result);

      expect(png?.mimeType).toBe('image/png');
      expect(Buffer.from(png?.data ?? '', 'base64').readUInt32BE(16)).toBe(400);
      // La didascalia dice quale carta e quale forma: due quadri di due
      // persone diverse si somigliano abbastanza da confondersi.
      expect(textOf(result)).toContain(stile === 'nord' ? 'nord-indiano' : 'sud-indiano');
    }
  });

  it('non disegna il D-2 di Parashara, che non ha segni, e lo disegna con Leone e Cancro', async () => {
    const argomenti = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, varga: 'd2', width: 300 };

    const parashara = await client.callTool({ name: 'draw_jyotisha_chart', arguments: argomenti });
    expect(parashara.isError).toBe(true);
    expect(textOf(parashara)).toContain('leone-cancro');

    const conSegni = await client.callTool({
      name: 'draw_jyotisha_chart',
      arguments: { ...argomenti, hora: 'leone-cancro' },
    });
    expect(imageOf(conSegni)?.mimeType).toBe('image/png');
  });

  it('dà il D-2 con la convenzione in testa, senza segni se non se ne chiede una', async () => {
    const parashara = textOf(
      await client.callTool({
        name: 'compute_jyotisha_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, vargas: ['d2'] },
      }),
    );
    expect(parashara).toContain('Convenzione: Parashara.');
    expect(parashara).toMatch(/^Sole +hora della? (Sole|Luna)$/m);

    const conSegni = textOf(
      await client.callTool({
        name: 'compute_jyotisha_chart',
        arguments: {
          date: '1968-03-12',
          time: '14:30',
          location_id: ROMA_ID,
          vargas: ['d2'],
          hora: 'leone-cancro',
        },
      }),
    );
    expect(conSegni).toContain('Convenzione: Leone e Cancro.');

    const kashinatha = textOf(
      await client.callTool({
        name: 'compute_jyotisha_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, vargas: ['d2'], hora: 'kashinatha' },
      }),
    );
    expect(kashinatha).toContain('Convenzione: Kashinatha.');
    expect(kashinatha).toContain('non entra nei conti del BPHS');
  });

  it('disegna il varga chiesto, e la carta rashi se non se ne chiede uno', async () => {
    const rashi = textOf(
      await client.callTool({
        name: 'draw_jyotisha_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, width: 300 },
      }),
    );
    const navamsa = textOf(
      await client.callTool({
        name: 'draw_jyotisha_chart',
        arguments: {
          date: '1968-03-12',
          time: '14:30',
          location_id: ROMA_ID,
          varga: 'd9',
          width: 300,
        },
      }),
    );

    expect(rashi).toContain('Carta rashi');
    expect(navamsa).toContain('Navamsa (D9)');
  });

  it('rifiuta lo stile del nord senza ora di nascita, dicendo che cosa fare', async () => {
    // Le sue caselle sono case: una prima casa messa a caso sarebbe
    // indistinguibile da quella giusta.
    const result = await client.callTool({
      name: 'draw_jyotisha_chart',
      arguments: { date: '1968-03-12', location_id: ROMA_ID, stile: 'nord' },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('stile=sud');
  });

  it('lo stile del sud si disegna anche senza ora', async () => {
    const png = imageOf(
      await client.callTool({
        name: 'draw_jyotisha_chart',
        arguments: { date: '1968-03-12', location_id: ROMA_ID, stile: 'sud', width: 300 },
      }),
    );

    expect(png?.mimeType).toBe('image/png');
  });

  it('espone il prompt di lettura, che non è un tool', async () => {
    // Prompt e non tool perché lo sceglie chi usa il client, non il modello:
    // il server continua a non chiedere a nessuno di interpretare niente.
    const { prompts } = await client.listPrompts();
    const lettura = prompts.find((prompt) => prompt.name === 'lettura_del_tema');

    expect(lettura).toBeDefined();
    expect(lettura?.description).toContain('non i suoi numeri');

    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).not.toContain('lettura_del_tema');
  });

  it("erige il tema orario e dice che la casa la sceglie chi chiama", async () => {
    const { tools } = await client.listTools();
    const horary = tools.find((tool) => tool.name === 'compute_horary');
    expect(horary?.inputSchema.required).toEqual(['question_house']);
    expect(horary?.description).toMatch(/OMETTI date e time/);
    expect(horary?.description).toMatch(/LUOGO È OBBLIGATORIO/);
    expect(horary?.description).toMatch(/raggi dei sette alle cuspidi/);
    expect(horary?.description).toMatch(/ascensione lunga o breve/);
    expect(horary?.description).toMatch(/si compiono oltre il segno/);
    expect(horary?.description).toMatch(/non sostituisce il parere di professionisti/);
    // compute_sky deve rimandare qui, o un modello sceglie il cielo per una domanda.
    expect(tools.find((tool) => tool.name === 'compute_sky')?.description).toMatch(/compute_horary/);

    const result = await client.callTool({
      name: 'compute_horary',
      arguments: { question_house: 10, date: '2026-10-27', time: '22:15', location_id: ROMA_ID },
    });
    const testo = textOf(result);
    expect(result.isError).toBeFalsy();
    expect(testo).toContain('Luogo: Roma');
    expect(testo).toContain('TEMA ORARIO (LILLY) — casa 10');
    expect(testo).toContain('SIGNIFICATORI');
    expect(testo).toContain('RAGGI ALLE CUSPIDI (p. 208)');
    expect(testo).toContain('CONSIDERAZIONI PRIMA DEL GIUDIZIO');
  });

  it("rifiuta il tema orario senza luogo, o con la data e senza l'ora", async () => {
    const senzaLuogo = await client.callTool({ name: 'compute_horary', arguments: { question_house: 7 } });
    expect(senzaLuogo.isError).toBe(true);
    expect(textOf(senzaLuogo)).toMatch(/Non inventarlo/);
    const senzaOra = await client.callTool({
      name: 'compute_horary',
      arguments: { question_house: 7, date: '2026-10-27', location_id: ROMA_ID },
    });
    expect(senzaOra.isError).toBe(true);
    expect(textOf(senzaOra)).toMatch(/anche time/);
  });

  it("consegna la domanda fra le istruzioni dell'oraria e la figura", async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts.map((prompt) => prompt.name)).toContain('lettura_oraria');
    const result = await client.getPrompt({
      name: 'lettura_oraria',
      arguments: {
        domanda: 'Otterrò il lavoro?',
        casa: '10',
        date: '2026-10-27',
        time: '22:15',
        location_id: String(ROMA_ID),
      },
    });
    const testo = testoDi(result.messages[0]?.content);
    expect(testo).toContain('Secondo il metodo di Lilly');
    expect(testo.indexOf('Il registro è attribuito')).toBeLessThan(testo.indexOf('«Otterrò il lavoro?»'));
    expect(testo.indexOf('«Otterrò il lavoro?»')).toBeLessThan(testo.indexOf('TEMA ORARIO (LILLY)'));
  });

  it('consegna le istruzioni prima della tabella, senza farla riscrivere', async () => {
    const result = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID) },
    });

    const testo = testoDi(result.messages[0]?.content);
    expect(result.messages[0]?.role).toBe('user');
    expect(testo).toContain('ricalcolarlo e non correggerlo');
    expect(testo.indexOf('Scrivi da un centro')).toBeLessThan(testo.indexOf('CORPI'));
    // Il luogo in testa come nel tool: nel JSON sta in un campo a parte.
    expect(testo).toContain('Luogo di nascita: Roma');
  });

  it('col sistema vedico consegna un tema siderale, non uno tropicale', async () => {
    // Un tema tropicale sotto le istruzioni vediche non darebbe un errore:
    // darebbe un ibrido plausibile, sbagliato di quasi un segno.
    const result = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: {
        date: '1968-03-12',
        time: '14:30',
        location_id: String(ROMA_ID),
        sistema: 'jyotisha',
      },
    });

    const testo = testoDi(result.messages[0]?.content);
    expect(testo).toContain('tema vedico (Jyotisha)');
    expect(testo).toContain('Zodiaco: siderale');
    // Le case a segni interi, perché è così che il Jyotisha le conta e le
    // istruzioni lo dicono: Placidus accanto sarebbe una contraddizione.
    expect(testo).toContain('Case: segni-interi');
    expect(testo).not.toContain('AVVERTENZA SULLE CASE');
  });

  it('col sistema vedico porta anche nakshatra, dasha, navamsa e drishti', () => {
    // Senza quelli metà del documento parlerebbe di dati che non ci sono.
    return client
      .getPrompt({
        name: 'lettura_del_tema',
        arguments: {
          date: '1968-03-12',
          time: '14:30',
          location_id: String(ROMA_ID),
          sistema: 'jyotisha',
        },
      })
      .then((result) => {
        const testo = testoDi(result.messages[0]?.content);
        for (const sezione of ['NAKSHATRA', 'DASHA VIMSHOTTARI', 'NAVAMSA (D9)', 'DRISHTI']) {
          expect(testo).toContain(sezione);
        }
      });
  });

  it('col sistema tropicale non porta niente di vedico', () => {
    return client
      .getPrompt({
        name: 'lettura_del_tema',
        arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID) },
      })
      .then((result) => {
        const testo = testoDi(result.messages[0]?.content);
        expect(testo).toContain('Zodiaco: tropicale');
        expect(testo).not.toContain('NAKSHATRA');
        expect(testo).not.toContain('DASHA');
      });
  });

  it('rifiuta un sistema che non esiste invece di leggerne un altro', async () => {
    const result = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: { date: '1968-03-12', location_id: String(ROMA_ID), sistema: 'vedico' },
    });

    const testo = testoDi(result.messages[0]?.content);
    expect(testo).toContain('non riconosciuto');
    expect(testo).toContain('tropicale');
    expect(testo).not.toContain('Scrivi da un centro');
  });

  it('spiega un luogo inesistente invece di fallire di protocollo', async () => {
    // Chi ha invocato il prompt dal menu del client si aspetta di vedere
    // qualcosa nella conversazione: un errore di protocollo lì sparisce.
    const result = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: { date: '1968-03-12', location_id: '999999999' },
    });

    expect(testoDi(result.messages[0]?.content)).toContain('search_location');
    expect(result.messages).toHaveLength(1);
  });

  /** I PNG allegati dopo il testo, un messaggio ciascuno. */
  const allegati = (result: { messages: { content: object }[] }) =>
    result.messages
      .slice(1)
      .map(({ content }) => content)
      .filter((content): content is { type: 'image'; mimeType: string; data: string } =>
        'type' in content && content.type === 'image',
      );

  it("allega al tema la ruota e, con l'ora, la figura di Lilly, e lo dice", async () => {
    const conOra = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID) },
    });
    const immagini = allegati(conOra);
    expect(conOra.messages).toHaveLength(3);
    expect(immagini.map((i) => i.mimeType)).toEqual(['image/png', 'image/png']);
    // La firma del PNG: i byte sono un'immagine, non un messaggio d'errore.
    expect(Buffer.from(immagini[0]!.data, 'base64').subarray(1, 4).toString()).toBe('PNG');

    const testo = testoDi(conOra.messages[0]?.content);
    expect(testo).toContain('- La ruota: allegata a questo messaggio');
    expect(testo).toContain('- La figura di Lilly: allegata a questo messaggio');
    expect(testo).toContain('fa fede la tabella');
    // Nessun indirizzo: il server MCP non ne ha uno da dare.
    expect(testo).not.toContain('http');
    expect(testo.indexOf('DA DOVE VENGONO QUESTI DATI')).toBeLessThan(testo.indexOf('CORPI'));

    const senzaOra = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: { date: '1968-03-12', location_id: String(ROMA_ID) },
    });
    expect(allegati(senzaOra)).toHaveLength(1);
    expect(testoDi(senzaOra.messages[0]?.content)).not.toContain('La figura di Lilly:');
  });

  it('non allega disegni al tema vedico, che è congelato', async () => {
    const result = await client.getPrompt({
      name: 'lettura_del_tema',
      arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID), sistema: 'jyotisha' },
    });
    expect(result.messages).toHaveLength(1);
    expect(testoDi(result.messages[0]?.content)).not.toContain('DA DOVE VENGONO');
  });

  it("allega all'oraria la ruota, la figura di Lilly e la linea del corso", async () => {
    const result = await client.getPrompt({
      name: 'lettura_oraria',
      arguments: {
        domanda: 'Otterrò il lavoro?',
        casa: '10',
        date: '2026-10-27',
        time: '22:15',
        location_id: String(ROMA_ID),
      },
    });
    expect(allegati(result)).toHaveLength(3);
    const testo = testoDi(result.messages[0]?.content);
    expect(testo).toContain('- La ruota: allegata a questo messaggio');
    expect(testo).toContain('- La figura di Lilly: allegata a questo messaggio');
    expect(testo).toContain('- La linea del corso: allegata a questo messaggio');

    const conSolare = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: {
        date: '1968-03-12',
        time: '14:30',
        location_id: String(ROMA_ID),
        kind: 'lunare',
        from: '2026-12-01',
        school: 'morin',
        solar_location_id: String(ROMA_ID),
      },
    });
    const conTesto = testoDi(conSolare.messages[0]?.content);
    expect(conTesto.indexOf('RIVOLUZIONE SOLARE —')).toBeGreaterThan(conTesto.indexOf('LA SOLARE IN CORSO ('));
    const sbagliata = await client.getPrompt({
      name: 'lettura_oraria',
      arguments: { domanda: 'Otterrò il lavoro?', casa: '13', location_id: String(ROMA_ID) },
    });
    expect(sbagliata.messages).toHaveLength(1);
  });

  it('consegna la rivoluzione solare col tema natale e le profezioni, sotto le istruzioni', async () => {
    const result = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID), kind: 'solare', year: '2026' },
    });
    const testo = testoDi(result.messages[0]?.content);
    const istruzioni = testo.indexOf('Il registro è attribuito');
    const natale = testo.indexOf('TEMA NATALE —');
    const rivoluzione = testo.indexOf('RIVOLUZIONE SOLARE —');
    const profezioni = testo.indexOf('PROFEZIONI —');
    expect(istruzioni).toBeGreaterThan(-1);
    expect(natale).toBeGreaterThan(istruzioni);
    expect(rivoluzione).toBeGreaterThan(natale);
    expect(profezioni).toBeGreaterThan(rivoluzione);
    // Le dignità di Lilly in tutte e due le figure: il documento ne prende la forza.
    expect(testo.split('CONDIZIONI (LILLY)').length - 1).toBeGreaterThanOrEqual(3);
    expect(testo).toContain('PROFEZIONI DIRETTE (LILLY)');
    // Con l'ora, le direzioni primarie dell'anno in fondo (voce 83).
    expect(testo.indexOf("DIREZIONI PRIMARIE DELL'ANNO (LILLY) — rivoluzione solare 2026")).toBeGreaterThan(profezioni);
    expect(allegati(result)).toHaveLength(2);
    expect(testo).toContain('- La ruota della rivoluzione: allegata a questo messaggio');
    expect(testo).toContain('- La figura di Lilly della rivoluzione: allegata a questo messaggio');
  });

  it('consegna la lunare senza profezioni, e rifiuta gli argomenti dell\'altra', async () => {
    const lunare = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID), kind: 'lunare', from: '2026-12-01' },
    });
    const testo = testoDi(lunare.messages[0]?.content);
    expect(testo).toContain('RIVOLUZIONE LUNARE —');
    expect(testo).not.toContain('PROFEZIONI —');

    const sbagliata = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID), kind: 'lunare', year: '2026' },
    });
    expect(sbagliata.messages).toHaveLength(1);
    expect(testoDi(sbagliata.messages[0]?.content)).toMatch(/^year vale per la rivoluzione solare/);

    const senzaOra = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: { date: '1968-03-12', location_id: String(ROMA_ID), kind: 'solare', year: '2026' },
    });
    expect(testoDi(senzaOra.messages[0]?.content)).toContain('PROFEZIONI —');
    expect(testoDi(senzaOra.messages[0]?.content)).not.toContain("DIREZIONI PRIMARIE DELL'ANNO (LILLY) —");

    const case_ = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: { date: '1968-03-12', location_id: String(ROMA_ID), kind: 'solare', house_system: 'nessuno' },
    });
    expect(testoDi(case_.messages[0]?.content)).toMatch(/^house_system "nessuno" non riconosciuto/);
  });

  it('con school=morin giudica con Morin, solare e lunare, senza niente di Lilly (voce 84)', async () => {
    for (const [kind, quando] of [
      ['solare', { year: '2026' }],
      ['lunare', { from: '2026-12-01' }],
    ] as const) {
      const result = await client.getPrompt({
        name: 'lettura_rivoluzione',
        arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID), kind, ...quando, school: 'morin' },
      });
      const testo = testoDi(result.messages[0]?.content);
      expect(testo).toContain('«Secondo Morin questa rivoluzione…»');
      expect(testo.indexOf('IL CONFRONTO DI MORIN (Morin, Astrologia Gallica')).toBeGreaterThan(testo.indexOf(`RIVOLUZIONE ${kind.toUpperCase()} —`));
      expect(testo).not.toContain('PROFEZIONI —');
      expect(testo).not.toContain('CONDIZIONI (LILLY)');
      expect(testo).not.toContain('FORTUNA DI LILLY');
      expect(testo).not.toContain("DIREZIONI PRIMARIE DELL'ANNO (LILLY)");
      expect(testo).toContain('DIREZIONI PRIMARIE (MORIN) —');
      expect(testo.includes('La figura non c\'è: manca il luogo')).toBe(kind === 'lunare');
      expect(allegati(result)).toHaveLength(1);
    }
    const sbagliata = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: { date: '1968-03-12', location_id: String(ROMA_ID), kind: 'solare', school: 'bonatti' },
    });
    expect(testoDi(sbagliata.messages[0]?.content)).toMatch(/^school vuole/);
  });

  it('consegna una relazione: i due temi e le tre scuole, sotto le istruzioni', async () => {
    const result = await client.getPrompt({
      name: 'lettura_relazione',
      arguments: {
        date: '1968-03-12',
        time: '14:30',
        location_id: String(ROMA_ID),
        partner_date: '1975-07-20',
        partner_time: '06:15',
        partner_location_id: String(TOKYO_ID),
        residence_location_id: String(ROMA_ID),
      },
    });
    // Il testo, poi i tre disegni, ciascuno in un messaggio suo.
    expect(result.messages).toHaveLength(4);
    for (const messaggio of result.messages.slice(1)) {
      expect(messaggio.content).toMatchObject({ type: 'image', mimeType: 'image/png' });
    }
    const testo = testoDi(result.messages[0]?.content);
    expect(testo).toContain('- La bi-ruota della sinastria, I al centro (un disegno di dodicisegni, non di Davison): allegata a questo messaggio');
    expect(testo).toContain('- La ruota del composito, come la disegna Hand: allegata a questo messaggio');
    expect(testo).toContain('- La ruota del tema di Davison: allegata a questo messaggio');
    const ordine = [
      'Il registro è attribuito',
      'DA DOVE VENGONO QUESTI DATI',
      '\n\nPRIMA NASCITA (I)\n',
      '\n\nSECONDA NASCITA (II)\n',
      '\nSINASTRIA\n',
      '\nCOMPOSITO (HAND)\n',
      '\nTEMA DI DAVISON —',
    ].map((voce) => testo.indexOf(voce));
    expect(ordine.every((indice) => indice > -1)).toBe(true);
    expect([...ordine].sort((a, b) => a - b)).toEqual(ordine);
    // Le orbite del libro, e le case del composito alla residenza.
    expect(testo).toContain('Orbite: maggiori 3°00\', coi luminari +2°00\', minori 1°30\' (dentro Davison)');
    expect(testo).toContain('Residenza: ');
    expect(testo).toContain('CUSPIDI');

    const { prompts } = await client.listPrompts();
    expect(prompts.find((prompt) => prompt.name === 'lettura_relazione')?.description).toContain(
      'senza un verdetto né un punteggio di compatibilità',
    );
  });

  it('un argomento facoltativo vuoto vale assente, in tutti i prompt', async () => {
    const minimi: Record<string, Record<string, string>> = {
      lettura_del_tema: { date: '1968-03-12' },
      lettura_oraria: { domanda: 'Otterrò il lavoro?', casa: '10', date: '2026-10-27', time: '22:15' },
      lettura_rivoluzione: { date: '1968-03-12', kind: 'solare', year: '2026' },
      lettura_relazione: { date: '1968-03-12', partner_date: '1975-07-20', partner_location_id: String(ROMA_ID) },
      lettura_transiti: { date: '1968-03-12', transit_date: '2026-12-10' },
    };
    const { prompts } = await client.listPrompts();
    expect(prompts.map((prompt) => prompt.name).sort()).toEqual(Object.keys(minimi).sort());
    for (const { name, arguments: argomenti } of prompts) {
      const scritti = { ...minimi[name], location_id: String(ROMA_ID) };
      const vuoti = Object.fromEntries(
        argomenti!.filter((argomento) => !argomento.required && !(argomento.name in scritti)).map((argomento) => [argomento.name, '']),
      );
      expect(Object.keys(vuoti).length, name).toBeGreaterThan(2);
      for (const argomento of argomenti!) expect(argomento.description, `${name}.${argomento.name}`).toBeTruthy();
      const senza = await client.getPrompt({ name, arguments: scritti });
      const con = await client.getPrompt({ name, arguments: { ...vuoti, ...scritti } });
      expect(testoDi(con.messages[0]?.content), name).toBe(testoDi(senza.messages[0]?.content));
      expect(testoDi(con.messages[0]?.content).length, name).toBeGreaterThan(2000);
    }
    // Un valore sbagliato resta un errore, col suo messaggio.
    await expect(
      client.getPrompt({ name: 'lettura_del_tema', arguments: { date: '1968-03-12', time: 'le due', location_id: String(ROMA_ID) } }),
    ).rejects.toThrow(/HH:mm/);
  });

  it('la relazione dice quale nascita ha un luogo sbagliato', async () => {
    const result = await client.getPrompt({
      name: 'lettura_relazione',
      arguments: { date: '1968-03-12', location_id: String(ROMA_ID), partner_date: '1975-07-20', partner_location_id: 'Roma' },
    });
    expect(testoDi(result.messages[0]?.content)).toMatch(/^Seconda nascita: /);
  });

  it('consegna i transiti col tema e i passaggi dei dodici mesi, sotto le istruzioni', async () => {
    const result = await client.getPrompt({
      name: 'lettura_transiti',
      arguments: { date: '1968-03-12', time: '14:30', location_id: String(ROMA_ID), transit_date: '2026-12-10' },
    });
    // Il testo, poi la bi-ruota del quadro in un messaggio suo.
    expect(result.messages).toHaveLength(2);
    expect(result.messages[1]?.content).toMatchObject({ type: 'image', mimeType: 'image/png' });
    const testo = testoDi(result.messages[0]?.content);
    expect(testo).toContain('- La bi-ruota: allegata a questo messaggio');
    const ordine = [
      'Il registro è attribuito',
      'DA DOVE VENGONO QUESTI DATI',
      '\nTEMA NATALE —',
      '\nTRANSITI — 2026-12-10',
      '\nPASSAGGI — dal 2026-12-10 al 2027-12-10',
    ].map((voce) => testo.indexOf(voce));
    expect(ordine.every((indice) => indice > -1)).toBe(true);
    expect([...ordine].sort((a, b) => a - b)).toEqual(ordine);

    const sbagliata = await client.getPrompt({
      name: 'lettura_transiti',
      arguments: { date: '1968-03-12', location_id: String(ROMA_ID), transit_date: 'domani' },
    });
    expect(testoDi(sbagliata.messages[0]?.content)).toMatch(/^transit_date vuole una data/);
  });

  it('la rivoluzione del prompt è quella del tool', async () => {
    const argomenti = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, kind: 'solare', year: 2026 };
    const prompt = await client.getPrompt({
      name: 'lettura_rivoluzione',
      arguments: { ...argomenti, location_id: String(ROMA_ID), year: '2026' },
    });
    const tool = await client.callTool({ name: 'compute_return', arguments: { ...argomenti, dignity_school: 'lilly' } });
    const figura = textOf(tool);
    expect(testoDi(prompt.messages[0]?.content)).toContain(figura.slice(figura.indexOf('RIVOLUZIONE SOLARE')));
  });
});

describe('search_location', () => {
  it('restituisce location_id, coordinate e fuso orario', async () => {
    const result = await client.callTool({
      name: 'search_location',
      arguments: { query: 'Roma' },
    });
    const text = textOf(result);

    expect(text).toContain(`location_id ${ROMA_ID}`);
    expect(text).toContain('Europe/Rome');
    expect(text).toContain('Roma, Lazio, Italia');
  });

  it('spiega cosa fare quando non trova nulla, senza segnalare errore', async () => {
    const result = await client.callTool({
      name: 'search_location',
      arguments: { query: 'Qwertyuiop' },
    });

    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toMatch(/Nessuna località trovata/);
  });
});

describe('compute_natal_chart', () => {
  it('calcola un tema a partire da location_id', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID },
    });
    const text = textOf(result);

    expect(result.isError).toBeFalsy();
    expect(text).toContain('Luogo: Roma, Lazio, Italia');
    expect(text).toContain('TEMA NATALE');
    expect(text).toContain('ASSI');
  });

  it('accetta la terna esplicita di coordinate', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: {
        date: '1968-03-12',
        time: '14:30',
        latitude: 41.8919,
        longitude: 12.5113,
        timezone: 'Europe/Rome',
      },
    });

    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toContain('TEMA NATALE');
  });

  it('restituisce JSON valido con format json', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, format: 'json' },
    });

    const chart = JSON.parse(textOf(result));
    expect(chart.bodies.length).toBeGreaterThan(0);
    expect(chart.houses).toHaveLength(12);
  });

  it('produce una carta senza case quando l\'ora è omessa', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: { date: '1968-03-12', location_id: ROMA_ID, format: 'json' },
    });

    const chart = JSON.parse(textOf(result));
    expect(chart.houses).toEqual([]);
    expect(chart.bodies.length).toBeGreaterThan(0);
    expect(chart.warnings.join(' ')).toMatch(/mezzogiorno locale/);
  });

  it('il formato compatto costa molti meno token del JSON', async () => {
    const args = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };
    const compact = textOf(await client.callTool({ name: 'compute_natal_chart', arguments: args }));
    const json = textOf(
      await client.callTool({
        name: 'compute_natal_chart',
        arguments: { ...args, format: 'json' },
      }),
    );

    // Al netto delle avvertenze, che sono lo stesso testo nelle due rese e
    // quindi pesano sul compatto molto più che sul JSON. Quante ne compaiano
    // dipende dalla macchina — su un clone senza effemeridi ce n'è una in più
    // per il ripiego su Moshier — e la proprietà da dimostrare qui è come il
    // motore impagina un tema, non quale effemeride abbia sottomano. Le
    // dignità stanno in tutte e due. Le descrizioni dicono «circa un quarto»
    // (oggi il 25%): la soglia a un terzo prova il «molto meno» senza
    // rompersi per una riga in più.
    expect(compact).toContain('\n\nDIGNITÀ\n');
    expect(JSON.parse(json).dignities).toBeDefined();
    expect(senzaAvvertenze(compact).length).toBeLessThan(
      senzaJsonWarnings(json).length / 3,
    );
  });

  it('aggiunge la tavola di Lilly solo se la si chiede per nome', async () => {
    const args = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };
    const senza = textOf(await client.callTool({ name: 'compute_natal_chart', arguments: args }));
    const con = textOf(
      await client.callTool({
        name: 'compute_natal_chart',
        arguments: { ...args, dignity_school: 'lilly' },
      }),
    );
    expect(senza).not.toContain('Lilly (a richiesta)');
    expect(con).toContain('Lilly (a richiesta)');
    expect(con).toMatch(/^Corpo\s+domic\.\s+esalt\.\s+tripl\.\s+termine\s+faccia/m);
  });

  it('aggiunge la tavola di Tolomeo, senza facce né condizioni', async () => {
    const con = textOf(
      await client.callTool({
        name: 'compute_natal_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, dignity_school: 'tolomeo' },
      }),
    );
    expect(con).toContain('Tolomeo (a richiesta)');
    expect(con).not.toContain('Lilly (a richiesta)');
    expect(con).not.toContain('CONDIZIONI (LILLY)');
    expect(con).toMatch(/^Corpo\s+domic\.\s+esalt\.\s+triangolo\s+governa\s+termine\s+\| dignità$/m);
  });

  it('aggiunge la tavola di Bonatti, coi tre signori della triplicità e senza condizioni', async () => {
    const con = textOf(
      await client.callTool({
        name: 'compute_natal_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, dignity_school: 'bonatti' },
      }),
    );
    expect(con).toContain('Bonatti (a richiesta)');
    expect(con).not.toContain('Lilly (a richiesta)');
    expect(con).not.toContain('CONDIZIONI (LILLY)');
    expect(con).toMatch(/^Corpo\s+domic\.\s+esalt\.\s+triplicità\s+governa\s+termine\s+faccia\s+\| dignità$/m);
  });

  it('aggiunge la tavola di Valente, coi tre signori del triangolo in ordine di setta', async () => {
    const con = textOf(
      await client.callTool({
        name: 'compute_natal_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, dignity_school: 'valente' },
      }),
    );
    expect(con).toContain('Valente (a richiesta)');
    expect(con).not.toContain('CONDIZIONI (LILLY)');
    expect(con).toMatch(/^Corpo\s+domic\.\s+esalt\.\s+triangolo\s+ordine\s+termine\s+\| dignità$/m);
  });

  it('rifiuta Lilly nello zodiaco siderale invece di ignorarlo', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: {
        date: '1968-03-12',
        time: '14:30',
        location_id: ROMA_ID,
        zodiac: 'siderale',
        dignity_school: 'lilly',
      },
    });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/tropicale/);
  });

  it('calcola nello zodiaco siderale, e lo dichiara nella tabella', async () => {
    const compact = textOf(
      await client.callTool({
        name: 'compute_natal_chart',
        arguments: {
          date: '1968-03-12',
          time: '14:30',
          location_id: ROMA_ID,
          zodiac: 'siderale',
        },
      }),
    );

    // Il valore in chiaro accanto al nome della scuola: senza, «Sole in
    // Acquario» è un'affermazione che l'agente non può ricontrollare.
    expect(compact).toContain('Zodiaco: siderale (Lahiri 23°25');
  });

  it('dichiara il tropicale invece di tacerlo', async () => {
    const compact = textOf(
      await client.callTool({
        name: 'compute_natal_chart',
        arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID },
      }),
    );

    expect(compact).toContain('Zodiaco: tropicale');
  });

  it("rifiuta l'ayanamsa senza il siderale invece di ignorarlo", async () => {
    // Ignorarlo restituirebbe un tema in cui la convenzione chiesta non
    // compare da nessuna parte, e l'agente non avrebbe modo di accorgersene.
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: {
        date: '1968-03-12',
        location_id: ROMA_ID,
        ayanamsa: 'raman',
      },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('zodiac=siderale');
  });

  it('accetta la formula alternativa della Parte di Fortuna', async () => {
    // Tema notturno: è il caso in cui le due formule divergono.
    const args = { date: '1968-03-12', time: '23:30', location_id: ROMA_ID, format: 'json' };

    const settore = JSON.parse(
      textOf(await client.callTool({ name: 'compute_natal_chart', arguments: args })),
    );
    const diurna = JSON.parse(
      textOf(
        await client.callTool({
          name: 'compute_natal_chart',
          arguments: { ...args, part_of_fortune_formula: 'diurna' },
        }),
      ),
    );

    expect(settore.sect).toBe('notturna');
    expect(settore.partOfFortune.longitude).not.toBeCloseTo(diurna.partOfFortune.longitude, 2);
  });

  it('spiega come rimediare se manca il luogo', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: { date: '1968-03-12', time: '14:30' },
    });

    expect(result.isError).toBe(true);
    // Il messaggio deve nominare il tool da chiamare, non limitarsi a dire
    // che manca un parametro: è ciò che permette all'agente di correggersi.
    expect(textOf(result)).toMatch(/search_location/);
  });

  it('spiega come rimediare se location_id è sconosciuto', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: { date: '1968-03-12', time: '14:30', location_id: 999_999_999 },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/search_location/);
  });

  it('segnala il fuso orario non valido con il proprio codice d\'errore', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: {
        date: '1968-03-12',
        time: '14:30',
        latitude: 41.9,
        longitude: 12.5,
        timezone: 'Europa/Roma',
      },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('FUSO_ORARIO_NON_VALIDO');
  });

  it('riporta le avvertenze sulle ore ambigue fino all\'agente', async () => {
    const result = await client.callTool({
      name: 'compute_natal_chart',
      arguments: { date: '2024-10-27', time: '02:30', location_id: ROMA_ID },
    });

    expect(textOf(result)).toMatch(/ambigua/);
  });
});

describe('la figura di Lilly', () => {
  const DOMANDA = { question_house: 10, date: '2026-10-27', time: '22:15', location_id: ROMA_ID };

  it("disegna il tema orario e dice che i dati stanno in compute_horary", async () => {
    const { tools } = await client.listTools();
    const tool = tools.find((t) => t.name === 'draw_horary_figure');
    expect(tool?.description).toMatch(/compute_horary/);
    expect(tool?.description).toMatch(/avvertenze/);
    expect(tool?.inputSchema.required).toEqual(['question_house']);

    const result = await client.callTool({ name: 'draw_horary_figure', arguments: DOMANDA });
    expect(result.isError).toBeFalsy();
    const byte = Buffer.from(imageOf(result)?.data ?? '', 'base64');
    expect([...byte.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(textOf(result)).toContain('casa 10');
    expect(textOf(result)).toContain('Roma');
  });

  it('con form=ruota disegna la ruota del tema orario', async () => {
    const figura = await client.callTool({ name: 'draw_horary_figure', arguments: DOMANDA });
    const result = await client.callTool({ name: 'draw_horary_figure', arguments: { ...DOMANDA, form: 'ruota' } });
    expect(result.isError).toBeFalsy();
    const byte = Buffer.from(imageOf(result)?.data ?? '', 'base64');
    expect([...byte.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(imageOf(result)?.data).not.toBe(imageOf(figura)?.data);
    expect(textOf(result)).toMatch(/^Ruota del tema orario, casa 10/);
    expect(textOf(figura)).toMatch(/^Figura del tema orario/);
  });

  it('disegna la linea del corso, e dice che non è di Lilly', async () => {
    const { tools } = await client.listTools();
    const tool = tools.find((t) => t.name === 'draw_horary_course');
    expect(tool?.description).toMatch(/compute_horary/);
    expect(tool?.description).toMatch(/avvertenze/);
    expect(tool?.description).toMatch(/non di Lilly/);
    expect(tool?.inputSchema.required).toEqual(['question_house']);

    const result = await client.callTool({ name: 'draw_horary_course', arguments: DOMANDA });
    expect(result.isError).toBeFalsy();
    const byte = Buffer.from(imageOf(result)?.data ?? '', 'base64');
    expect([...byte.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(textOf(result)).toContain('non di Lilly');
  });

  it('rifiuta la domanda senza luogo', async () => {
    const result = await client.callTool({ name: 'draw_horary_figure', arguments: { question_house: 7 } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/Non inventarlo/);
  });

  it('segna gli antiscia sulla ruota solo se chiesti, coi limiti loro', async () => {
    const nascita = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };
    const senza = await client.callTool({ name: 'draw_chart_wheel', arguments: nascita });
    const con = await client.callTool({ name: 'draw_chart_wheel', arguments: { ...nascita, antiscia: true } });
    expect(con.isError).toBeFalsy();
    expect(textOf(con)).toContain('pp. 90-92');
    expect(textOf(senza)).not.toContain('pp. 90-92');
    expect(imageOf(con)?.data).not.toBe(imageOf(senza)?.data);

    for (const [extra, motivo] of [
      [{ form: 'figura' }, /form=ruota/],
      [{ with_transits: true }, /with_transits/],
      [{ zodiac: 'siderale' }, /tropicale/],
    ] as const) {
      const no = await client.callTool({ name: 'draw_chart_wheel', arguments: { ...nascita, antiscia: true, ...extra } });
      expect(no.isError).toBe(true);
      expect(textOf(no)).toMatch(motivo);
    }
  });

  it('disegna il tema natale con form=figura, coi limiti suoi', async () => {
    const nascita = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, form: 'figura' };
    const result = await client.callTool({ name: 'draw_chart_wheel', arguments: nascita });
    expect(result.isError).toBeFalsy();
    expect(imageOf(result)?.mimeType).toBe('image/png');
    expect(textOf(result)).toContain('regiomontano');

    for (const [extra, motivo] of [
      [{ time: undefined }, /senza l'ora/],
      [{ with_transits: true }, /with_transits/],
      [{ zodiac: 'siderale' }, /./],
    ] as const) {
      const no = await client.callTool({ name: 'draw_chart_wheel', arguments: { ...nascita, ...extra } });
      expect(no.isError).toBe(true);
      expect(textOf(no)).toMatch(motivo);
    }
  });
});

describe('draw_synastry_wheel', () => {
  const COPPIA = {
    date: '1968-03-12', time: '14:30', location_id: ROMA_ID,
    partner_date: '1975-07-20', partner_time: '06:15', partner_location_id: ROMA_ID,
  };

  it('dice che è un disegno nostro, che viene dopo i dati, e che Tolomeo non c\'è', async () => {
    const { tools } = await client.listTools();
    const tool = tools.find((t) => t.name === 'draw_synastry_wheel');
    expect(tool?.description).toMatch(/compute_synastry/);
    expect(tool?.description).toMatch(/avvertenze/);
    expect(tool?.description).toMatch(/non di Davison/);
    expect(tool?.description).toMatch(/Tolomeo non ci sono/);
    expect(tool?.inputSchema.required).toEqual(['date', 'partner_date']);
  });

  it('disegna la bi-ruota, e il centro si sceglie', async () => {
    const primo = await client.callTool({ name: 'draw_synastry_wheel', arguments: { ...COPPIA, width: 400 } });
    const secondo = await client.callTool({ name: 'draw_synastry_wheel', arguments: { ...COPPIA, inner: 'secondo', width: 400 } });
    expect(imageOf(primo)?.mimeType).toBe('image/png');
    expect(textOf(primo)).toMatch(/Bi-ruota della sinastria, I al centro — I: 1968-03-12 14:30, Roma/);
    expect(textOf(secondo)).toMatch(/II al centro/);
    expect(imageOf(secondo)?.data).not.toBe(imageOf(primo)?.data);
  });

  it('avvisa quando chi sta al centro non ha l\'ora', async () => {
    const { time: _, ...senzaOra } = COPPIA;
    const result = await client.callTool({ name: 'draw_synastry_wheel', arguments: { ...senzaOra, width: 300 } });
    expect(textOf(result)).toMatch(/non ha case/);
  });
});

describe('draw_davison_wheel', () => {
  const COPPIA = {
    date: '1968-03-12', time: '14:30', location_id: ROMA_ID,
    partner_date: '1975-07-20', partner_time: '06:15', partner_location_id: ROMA_ID,
  };

  it('viene dopo compute_davison e lo dice', async () => {
    const { tools } = await client.listTools();
    const tool = tools.find((t) => t.name === 'draw_davison_wheel');
    expect(tool?.description).toMatch(/compute_davison/);
    expect(tool?.description).toMatch(/avvertenze/);
    expect(tool?.inputSchema.required).toEqual(['date', 'partner_date']);
  });

  it('disegna la figura, e dice quando non ha case', async () => {
    const con = await client.callTool({ name: 'draw_davison_wheel', arguments: { ...COPPIA, width: 300 } });
    expect(imageOf(con)?.mimeType).toBe('image/png');
    expect(textOf(con)).toMatch(/^Ruota del tema di Davison — I: 1968-03-12 14:30, Roma/);
    const { partner_time: _, ...senzaOra } = COPPIA;
    const senza = await client.callTool({ name: 'draw_davison_wheel', arguments: { ...senzaOra, width: 300 } });
    expect(textOf(senza)).toMatch(/non ha case/);
  });
});

describe('draw_composite_wheel', () => {
  const COPPIA = {
    date: '1968-03-12', time: '14:30', location_id: ROMA_ID,
    partner_date: '1975-07-20', partner_time: '06:15', partner_location_id: ROMA_ID,
  };

  it('dice come la disegna Hand, e che viene dopo i dati', async () => {
    const { tools } = await client.listTools();
    const tool = tools.find((t) => t.name === 'draw_composite_wheel');
    expect(tool?.description).toMatch(/compute_composite/);
    expect(tool?.description).toMatch(/avvertenze/);
    expect(tool?.description).toMatch(/CUSPIDE DELLA PRIMA/);
    expect(tool?.description).toMatch(/N il più vicino e F il più lontano/);
  });

  it('disegna la ruota con la residenza, e dice quando non ha case', async () => {
    const con = await client.callTool({ name: 'draw_composite_wheel', arguments: { ...COPPIA, residence_location_id: ROMA_ID, width: 300 } });
    expect(imageOf(con)?.mimeType).toBe('image/png');
    expect(textOf(con)).toMatch(/^Ruota del composito di Hand — I: 1968-03-12 14:30, Roma.*residenza: Roma/);
    const senza = await client.callTool({ name: 'draw_composite_wheel', arguments: { ...COPPIA, width: 300 } });
    expect(textOf(senza)).toMatch(/Senza la residenza la ruota non ha case/);
  });
});

describe('draw_chart_wheel', () => {
  it('restituisce un PNG vero, non un SVG travestito', async () => {
    const result = await client.callTool({
      name: 'draw_chart_wheel',
      arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID },
    });

    const immagine = imageOf(result);
    expect(immagine?.mimeType).toBe('image/png');

    // La firma del formato, non solo il tipo dichiarato: un modello che riceve
    // un mimeType sbagliato non vede l'immagine e non sa perché.
    const byte = Buffer.from(immagine?.data ?? '', 'base64');
    expect([...byte.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(byte.byteLength).toBeGreaterThan(1000);
  });

  it('dice di quale carta è il disegno', async () => {
    // Due ruote di due persone diverse si somigliano abbastanza da
    // confondersi: l'immagine da sola non basta.
    const result = await client.callTool({
      name: 'draw_chart_wheel',
      arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID },
    });

    expect(textOf(result)).toContain('1968-03-12');
    expect(textOf(result)).toContain('14:30');
    expect(textOf(result)).toContain('Roma');
  });

  it('avvisa che senza ora la ruota non ha case né assi', async () => {
    const result = await client.callTool({
      name: 'draw_chart_wheel',
      arguments: { date: '1968-03-12', location_id: ROMA_ID },
    });

    expect(textOf(result)).toMatch(/ora di nascita ignota/i);
    expect(textOf(result)).toMatch(/non ha case/i);
    expect(imageOf(result)?.mimeType).toBe('image/png');
  });

  it('disegna la bi-ruota quando si chiedono i transiti', async () => {
    const semplice = await client.callTool({
      name: 'draw_chart_wheel',
      arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, width: 400 },
    });
    const doppia = await client.callTool({
      name: 'draw_chart_wheel',
      arguments: {
        date: '1968-03-12',
        time: '14:30',
        location_id: ROMA_ID,
        with_transits: true,
        transit_date: '2026-08-15',
        width: 400,
      },
    });

    expect(textOf(doppia)).toMatch(/transiti al 2026-08-15/i);
    // Un anello di corpi in più non può produrre lo stesso identico file.
    expect(imageOf(doppia)?.data).not.toBe(imageOf(semplice)?.data);
  });

  it('spiega come rimediare se manca il luogo', async () => {
    const result = await client.callTool({
      name: 'draw_chart_wheel',
      arguments: { date: '1968-03-12', time: '14:30' },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/search_location|location_id/);
  });
});

describe('compute_return', () => {
  const NASCITA = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };

  it('calcola la solare di un anno nel luogo di nascita, con le aggiunte di Lilly', async () => {
    const result = await client.callTool({ name: 'compute_return', arguments: { ...NASCITA, kind: 'solare', year: 2027 } });
    const text = textOf(result);

    expect(result.isError).toBeFalsy();
    expect(text).toContain('Luogo di nascita: Roma, Lazio, Italia');
    expect(text).toMatch(/RIVOLUZIONE SOLARE — 2027-03-1\d/);
    expect(text).toContain('Luogo: nascita');
    expect(text).toContain('FORTUNA DI LILLY');
    expect(text).toContain('CLXXIII');
  });

  it('erige la lunare dove il nativo si trova', async () => {
    const result = await client.callTool({
      name: 'compute_return',
      arguments: { ...NASCITA, kind: 'lunare', from: '2027-01-01', return_location_id: ROMA_ID, format: 'json' },
    });
    const corpo = JSON.parse(textOf(result)) as { return: { place: { convention: string }; chart: { input: { date: string } } } };

    expect(corpo.return.place.convention).toBe('presenza');
    expect(corpo.return.chart.input.date >= '2027-01-01').toBe(true);
  });

  it('domifica tema e figura con Regiomontano, se house_system non dice altro', async () => {
    const leggi = async (extra: Record<string, unknown>) => {
      const result = await client.callTool({
        name: 'compute_return',
        arguments: { ...NASCITA, kind: 'lunare', from: '2027-01-01', format: 'json', ...extra },
      });
      return JSON.parse(textOf(result)) as { chart: { houseSystem: string }; return: { chart: { houseSystem: string } } };
    };
    const senza = await leggi({});
    expect([senza.chart.houseSystem, senza.return.chart.houseSystem]).toEqual(['regiomontano', 'regiomontano']);
    const placido = await leggi({ house_system: 'placidus' });
    expect([placido.chart.houseSystem, placido.return.chart.houseSystem]).toEqual(['placidus', 'placidus']);
  });

  it('senza year prende l\'anno corrente', async () => {
    const result = await client.callTool({ name: 'compute_return', arguments: { ...NASCITA, kind: 'solare', format: 'json' } });
    const corpo = JSON.parse(textOf(result)) as { return: { request: { year: number } } };
    expect(Math.abs(corpo.return.request.year - new Date().getUTCFullYear())).toBeLessThanOrEqual(1);
  });

  it.each([
    [{ kind: 'solare', from: '2027-01-01' }, /from vale per la rivoluzione lunare/],
    [{ kind: 'lunare', year: 2027 }, /year vale per la rivoluzione solare/],
    [{ kind: 'solare', return_latitude: 45, return_longitude: 9 }, /return_timezone/],
    [{ kind: 'solare', return_latitude: 45 }, /return_latitude e return_longitude/],
    [{ kind: 'solare', return_timezone: 'Europe/Rome' }, /return_timezone va con/],
    [{ kind: 'solare', year: 1900 }, /anno/],
  ])('rifiuta %j dicendo perché', async (argomenti, perche) => {
    const result = await client.callTool({ name: 'compute_return', arguments: { ...NASCITA, ...argomenti } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(perche);
  });

  it('la descrizione dice di omettere le date, di non inventare il luogo e di non predire', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'compute_return')?.description ?? '';
    expect(testo).toMatch(/OMETTILI/);
    expect(testo).toMatch(/non indovinarlo/);
    expect(testo).toMatch(/non dire che cosa porterà/);
    expect(testo).toMatch(/zodiac=siderale, solo se chi scrive la chiede/);
    expect(testo).toMatch(/Bradley/);
  });

  it('con zodiac=siderale dà la rivoluzione di Bradley, in Fagan/Bradley e Campano', async () => {
    const result = await client.callTool({
      name: 'compute_return',
      arguments: { ...NASCITA, kind: 'solare', year: 2027, zodiac: 'siderale', format: 'json' },
    });
    const corpo = JSON.parse(textOf(result)) as {
      chart: { zodiac: string; ayanamsa: { id: string } };
      return: { source: string; chart: { houseSystem: string; ayanamsa: { id: string } }; lillyPartOfFortune?: unknown };
    };
    expect(result.isError).toBeFalsy();
    expect(corpo.chart.zodiac).toBe('siderale');
    expect(corpo.chart.ayanamsa.id).toBe('fagan-bradley');
    expect(corpo.return.chart.ayanamsa.id).toBe('fagan-bradley');
    expect(corpo.return.chart.houseSystem).toBe('campano');
    expect(corpo.return.source).toMatch(/Bradley/);
    expect(corpo.return.lillyPartOfFortune).toBeUndefined();
  });
});

describe('compute_synastry', () => {
  it('dà Tolomeo e Davison', async () => {
    const r = await client.callTool({
      name: 'compute_synastry',
      arguments: { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, partner_date: '1975-07-20', partner_time: '06:15', partner_location_id: ROMA_ID, orb_luminary_bonus: 1 },
    });
    const text = textOf(r);
    expect(r.isError).toBeFalsy();
    expect(text).toContain('TOLOMEO (per segno)');
    expect(text).toContain("TOLOMEO, L'AMICIZIA E L'INIMICIZIA (per segno)");
    expect(text).toContain('DAVISON');
    expect(text).toContain('(dentro Davison)');
  });

  it('la descrizione vieta il verdetto e il genere presunto', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'compute_synastry')?.description ?? '';
    expect(testo).toMatch(/non presumerlo/);
    expect(testo).toMatch(/punteggio di compatibilità/);
  });
});

describe('compute_composite', () => {
  it('dà il composito con le case alla residenza', async () => {
    const r = await client.callTool({
      name: 'compute_composite',
      arguments: {
        date: '1968-03-12', time: '14:30', location_id: ROMA_ID,
        partner_date: '1975-07-20', partner_time: '06:15', partner_location_id: ROMA_ID,
        residence_location_id: ROMA_ID,
      },
    });
    const text = textOf(r);
    expect(r.isError).toBeFalsy();
    expect(text).toContain('COMPOSITO (HAND)');
    expect(text).toContain('Residenza: Roma');
    expect(text).toContain('Case: koch');
  });

  it('la descrizione chiede la residenza e non promette esiti', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'compute_composite')?.description ?? '';
    expect(testo).toMatch(/chiedila/);
    expect(testo).toMatch(/non dice se funzionerà/);
  });
});

describe('compute_davison', () => {
  it('dà la figura del punto medio, coi passi del metodo', async () => {
    const r = await client.callTool({
      name: 'compute_davison',
      arguments: {
        date: '1968-03-12', time: '14:30', location_id: ROMA_ID,
        partner_date: '1975-07-20', partner_time: '06:15', partner_location_id: ROMA_ID,
      },
    });
    const text = textOf(r);
    expect(r.isError).toBeFalsy();
    expect(text).toContain('TEMA DI DAVISON');
    expect(text).toContain('Istante medio:');
    expect(text).toContain("Correzione dell'ora:");
    expect(text).toContain('Case: placidus');
  });

  it('la descrizione non fa inventare ore e non promette esiti', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'compute_davison')?.description ?? '';
    expect(testo).toMatch(/non inventare un'ora/);
    expect(testo).toMatch(/non dice se funzionerà/);
  });
});

describe('compute_placidus', () => {
  const NASCITA = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };

  it('dà le secondarie e le progressioni a un giorno della vita', async () => {
    const s = await client.callTool({ name: 'compute_placidus', arguments: { ...NASCITA, kind: 'secondary', at_date: '2026-12-06' } });
    expect(s.isError).toBeFalsy();
    expect(textOf(s)).toContain('DIREZIONI SECONDARIE (PLACIDO)');
    const p = await client.callTool({ name: 'compute_placidus', arguments: { ...NASCITA, kind: 'progression', at_date: '2026-12-06' } });
    expect(textOf(p)).toContain('PROGRESSIONI (PLACIDO)');
  });

  it('la descrizione dice che non sono le secondarie moderne e di non inventare orbite', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'compute_placidus')?.description ?? '';
    expect(testo).toMatch(/NON sono le/);
    expect(testo).toMatch(/non inventarne una/);
    expect(testo).toMatch(/OMETTI at_date/);
  });
});

describe('compute_primary_directions', () => {
  const NASCITA = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };

  it('dirige i due angoli con le tre misure', async () => {
    const result = await client.callTool({ name: 'compute_primary_directions', arguments: { ...NASCITA, max_arc: 30 } });
    const text = textOf(result);
    expect(result.isError).toBeFalsy();
    expect(text).toContain('DIREZIONI PRIMARIE (LILLY)');
    expect(text).toContain('MEDIO CIELO (ascensioni rette)');
  });

  it('senza ora non si chiama', async () => {
    const result = await client.callTool({ name: 'compute_primary_directions', arguments: { date: '1968-03-12', location_id: ROMA_ID } });
    expect(result.isError).toBe(true);
  });

  it('con school=morin dà quelle di Morin di un anno, e non mescola i parametri', async () => {
    const chiama = (altri: Record<string, unknown>) =>
      client.callTool({ name: 'compute_primary_directions', arguments: { ...NASCITA, ...altri } });
    const morin = await chiama({ school: 'morin', year: 2026 });
    expect(morin.isError).toBeFalsy();
    expect(textOf(morin)).toContain("DIREZIONI PRIMARIE (MORIN) — l'anno della rivoluzione solare 2026");
    expect((await chiama({ school: 'morin', max_arc: 30 })).isError).toBe(true);
    expect((await chiama({ year: 2026 })).isError).toBe(true);
  });

  it('la rivoluzione di Morin dà le sue direzioni a un giorno', async () => {
    const chiama = (altri: Record<string, unknown>) =>
      client.callTool({ name: 'compute_return', arguments: { ...NASCITA, kind: 'solare', year: 2026, ...altri } });
    const testo = textOf(await chiama({ school: 'morin', directions_date: '2026-12-25', directions_time: '12:00' }));
    expect(testo).toContain('IL CONFRONTO DI MORIN');
    expect(testo).toContain('Al 2026-12-25 12:00');
    expect((await chiama({ directions_date: '2026-12-25' })).isError).toBe(true);
    expect((await chiama({ school: 'morin', solar_location_id: ROMA_ID })).isError).toBe(true);
    expect((await chiama({ school: 'morin', directions_time: '12:00' })).isError).toBe(true);
  });

  it('la descrizione dice le tre misure e di non predire', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'compute_primary_directions')?.description ?? '';
    expect(testo).toMatch(/TRE misure/);
    expect(testo).toMatch(/non dire che cosa accadrà/);
    expect(testo).toMatch(/non va inventata/);
  });
});

describe('compute_profections', () => {
  const NASCITA = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };

  it('dà Lilly e Valente a un giorno indicato', async () => {
    const result = await client.callTool({ name: 'compute_profections', arguments: { ...NASCITA, at_date: '2027-01-01' } });
    const text = textOf(result);
    expect(result.isError).toBeFalsy();
    expect(text).toContain('PROFEZIONI — 2027-01-01');
    expect(text).toContain('Anni compiuti: 58');
    expect(text).toContain('\nLILLY\n');
    expect(text).toContain('\nVALENTE\n');
    expect(text).toContain('\nI TEMPI DI VALENTE (V.4)');
    expect(text).toContain('Giorno del «re»');
  });

  it('con directions aggiunge le dirette di Lilly', async () => {
    const result = await client.callTool({
      name: 'compute_profections',
      arguments: { ...NASCITA, at_date: '2027-01-01', directions: true },
    });
    expect(textOf(result)).toContain('PROFEZIONI DIRETTE (LILLY)');
  });

  it('senza at_date prende adesso', async () => {
    const result = await client.callTool({ name: 'compute_profections', arguments: { ...NASCITA, format: 'json' } });
    const { profections } = JSON.parse(textOf(result)) as { profections: { input: { date: string } } };
    expect(Math.abs(Date.parse(profections.input.date) - Date.now())).toBeLessThan(2 * 86_400_000);
  });

  it('la descrizione dice di omettere la data e di non predire', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'compute_profections')?.description ?? '';
    expect(testo).toMatch(/OMETTI at_date/);
    expect(testo).toMatch(/non dire che cosa porterà/);
    expect(testo).toMatch(/ritorno del Sole/);
  });
});

describe('compute_transits', () => {
  const NASCITA = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };

  it('calcola i transiti a una data indicata', async () => {
    const result = await client.callTool({
      name: 'compute_transits',
      arguments: { ...NASCITA, transit_date: '2026-08-15', transit_time: '12:00' },
    });
    const text = textOf(result);

    expect(result.isError).toBeFalsy();
    expect(text).toContain('Luogo di nascita: Roma, Lazio, Italia');
    expect(text).toContain('TRANSITI — 2026-08-15 12:00');
    expect(text).toContain('IN TRANSITO');
    // Il verso dei due lati va dichiarato: i glifi sono gli stessi.
    expect(text).toContain('in transito → natale');
  });

  it('usa la data corrente quando transit_date è omessa', async () => {
    // È il punto della scelta: un agente la data di oggi non la sa, e senza
    // questa via la inventerebbe.
    const result = await client.callTool({
      name: 'compute_transits',
      arguments: { ...NASCITA, format: 'json' },
    });

    const { transits } = JSON.parse(textOf(result));
    const oggi = new Date().toISOString().slice(0, 10);

    // Il fuso del transito è quello di nascita: a cavallo della mezzanotte
    // può essere il giorno prima o dopo rispetto a UTC.
    expect(Math.abs(Date.parse(transits.input.date) - Date.parse(oggi))).toBeLessThanOrEqual(
      86_400_000,
    );
  });

  it('colloca i transiti nelle case natali', async () => {
    const result = await client.callTool({
      name: 'compute_transits',
      arguments: { ...NASCITA, transit_date: '2026-08-15', format: 'json' },
    });

    const { transits } = JSON.parse(textOf(result));
    expect(transits.transiting.length).toBeGreaterThan(0);
    for (const body of transits.transiting) {
      expect(body.house).toBeGreaterThanOrEqual(1);
      expect(body.house).toBeLessThanOrEqual(12);
    }
  });

  it('avverte che senza ora di nascita non ci sono case né assi', async () => {
    const result = await client.callTool({
      name: 'compute_transits',
      arguments: { date: '1968-03-12', location_id: ROMA_ID, transit_date: '2026-08-15' },
    });

    expect(textOf(result)).toMatch(/Tema natale senza ora/);
  });

  it('spiega come rimediare se manca il luogo', async () => {
    const result = await client.callTool({
      name: 'compute_transits',
      arguments: { date: '1968-03-12', transit_date: '2026-08-15' },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/search_location/);
  });

  describe('con un luogo del transito', () => {
    const DA_TOKYO = {
      ...NASCITA,
      transit_date: '2026-08-15',
      transit_time: '09:00',
      transit_location_id: TOKYO_ID,
    };

    it('aggiunge assi e case dell istante senza toccare quelle natali', async () => {
      const result = await client.callTool({
        name: 'compute_transits',
        arguments: { ...DA_TOKYO, format: 'json' },
      });

      const { transits } = JSON.parse(textOf(result));
      expect(transits.angles).toBeDefined();
      expect(transits.houses).toHaveLength(12);

      for (const body of transits.transiting) {
        expect(body.house).toBeGreaterThanOrEqual(1);
        expect(body.transitHouse).toBeGreaterThanOrEqual(1);
      }
    });

    it('intesta con entrambi i luoghi, che non sono lo stesso', async () => {
      const result = await client.callTool({ name: 'compute_transits', arguments: DA_TOKYO });
      const text = textOf(result);

      expect(text).toContain('Luogo di nascita: Roma, Lazio, Italia');
      expect(text).toContain('Luogo del transito: Tokyo, Giappone');
      expect(text).toContain("ASSI DELL'ISTANTE");
    });

    it('legge l ora del transito sull orologio di quel luogo', async () => {
      const result = await client.callTool({
        name: 'compute_transits',
        arguments: { ...DA_TOKYO, format: 'json' },
      });

      const { transits } = JSON.parse(textOf(result));
      expect(transits.input.timezone).toBe('Asia/Tokyo');
      // Le nove a Tokyo sono le ventitré del giorno prima in UT.
      expect(transits.time.utc).toBe('2026-08-15T00:00:00Z');
    });

    it('lascia comandare transit_timezone quando c è', async () => {
      const result = await client.callTool({
        name: 'compute_transits',
        arguments: { ...DA_TOKYO, transit_timezone: 'Europe/Rome', format: 'json' },
      });

      const { transits } = JSON.parse(textOf(result));
      expect(transits.input.timezone).toBe('Europe/Rome');
    });

    it('nomina i propri parametri se il luogo è mezzo', async () => {
      const result = await client.callTool({
        name: 'compute_transits',
        arguments: { ...NASCITA, transit_date: '2026-08-15', transit_latitude: 35.68 },
      });

      expect(result.isError).toBe(true);
      expect(textOf(result)).toMatch(/transit_longitude/);
    });
  });
});

describe('find_sign_course', () => {
  it('dà il corso della Luna fino al cambio di segno, con le due Lune vuote', async () => {
    const result = await client.callTool({
      name: 'find_sign_course',
      arguments: { date: '2026-10-27', time: '22:15', timezone: 'Europe/Rome' },
    });
    const testo = textOf(result);
    expect(result.isError).toBeFalsy();
    expect(testo).toMatch(/^CORSO — Luna/);
    expect(testo).toContain('VUOTO DI CORSO');
    expect(testo).toMatch(/Lilly: (non )?vuoto/);
  });

  it('dice chi si avvicina, e prende il fuso dalla località', async () => {
    const result = await client.callTool({
      name: 'find_sign_course',
      arguments: { body: 'saturno', date: '2026-01-10', time: '12:00', location_id: ROMA_ID, format: 'json' },
    });
    const corso = JSON.parse(textOf(result)) as { local: string; events: { kind: string; with?: string; approaching?: string[] }[] };
    expect(corso.local).toMatch(/\+01:00$/);
    const conLaLuna = corso.events.find((e) => e.kind === 'aspetto' && e.with === 'luna');
    expect(conLaLuna?.approaching).toEqual(['other']);
  });
});

describe('compute_sky', () => {
  it('risponde senza nessun parametro: è il motivo per cui esiste', async () => {
    const result = await client.callTool({ name: 'compute_sky', arguments: {} });

    const testo = textOf(result);
    expect(result.isError).toBeFalsy();
    expect(testo).toMatch(/^CIELO — /);
    // Senza luogo il cielo è completo lo stesso, e lo dichiara invece di
    // lasciar credere a un calcolo mancato.
    expect(testo).toMatch(/Senza luogo/);
    expect(testo).not.toMatch(/\nASSI\n/);
  });

  it('porta le dignità di una scuola solo se chiesta, e le rifiuta nel siderale', async () => {
    const senza = textOf(await client.callTool({ name: 'compute_sky', arguments: { date: '2026-08-01', time: '18:30' } }));
    expect(senza).not.toContain('\nDIGNITÀ\n');
    const con = textOf(
      await client.callTool({
        name: 'compute_sky',
        arguments: { date: '2026-08-01', time: '18:30', location_id: ROMA_ID, dignity_school: 'lilly' },
      }),
    );
    expect(con).toContain('\nDIGNITÀ\n');
    expect(con).toContain('CONDIZIONI (LILLY)');
    expect(con).toContain('Parte di Fortuna (p. 144');
    const tolomeo = textOf(
      await client.callTool({ name: 'compute_sky', arguments: { date: '2026-08-01', dignity_school: 'tolomeo' } }),
    );
    expect(tolomeo).toContain('Tolomeo (a richiesta)');
    const siderale = await client.callTool({
      name: 'compute_sky',
      arguments: { date: '2026-08-01', zodiac: 'siderale', dignity_school: 'lilly' },
    });
    expect(siderale.isError).toBe(true);
  });

  it('aggiunge assi e case quando il luogo c è', async () => {
    const result = await client.callTool({
      name: 'compute_sky',
      arguments: { date: '2026-08-01', time: '18:30', location_id: ROMA_ID },
    });

    const testo = textOf(result);
    expect(testo).toMatch(/Luogo: Roma, Lazio, Italia/);
    // Il fuso viene dalla località: l'istante è scritto in ora di Roma.
    expect(testo).toMatch(/2026-08-01 18:30 \(Europe\/Rome/);
    expect(testo).toMatch(/\nASSI\n/);
    expect(testo).toMatch(/\nCUSPIDI\n/);
  });

  it('dà le stesse posizioni con e senza luogo', async () => {
    // È la ragione per cui il luogo è facoltativo, e va verificata dal lato
    // che un agente vede davvero.
    const [senza, con] = await Promise.all([
      client.callTool({
        name: 'compute_sky',
        arguments: { date: '2026-08-01', time: '18:30', timezone: 'Europe/Rome', format: 'json' },
      }),
      client.callTool({
        name: 'compute_sky',
        arguments: { date: '2026-08-01', time: '18:30', location_id: ROMA_ID, format: 'json' },
      }),
    ]);

    const posizioni = (result: typeof senza): Record<string, number> =>
      Object.fromEntries(
        (JSON.parse(textOf(result)).bodies as { id: string; longitude: number }[]).map((body) => [
          body.id,
          body.longitude,
        ]),
      );

    expect(posizioni(con)).toEqual(posizioni(senza));
    expect(JSON.parse(textOf(senza)).angles).toBeUndefined();
    expect(JSON.parse(textOf(con)).angles).toBeDefined();
  });

  it('spiega che mezzo luogo non è un luogo, e che se ne può fare a meno', async () => {
    const result = await client.callTool({
      name: 'compute_sky',
      arguments: { date: '2026-08-01', latitude: 41.9 },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/omettile entrambe/);
  });

  it('parte da adesso quando la data non è indicata', async () => {
    const result = await client.callTool({
      name: 'compute_sky',
      arguments: { timezone: 'Europe/Rome', format: 'json' },
    });

    const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
    expect(JSON.parse(textOf(result)).input.date).toBe(oggi);
  });
});

describe('find_sky_events', () => {
  it('elenca incontri, ingressi e stazioni di un arco', async () => {
    const result = await client.callTool({
      name: 'find_sky_events',
      arguments: {
        from: '2026-01-01',
        to: '2026-12-31',
        timezone: 'Europe/Rome',
        bodies: ['saturno', 'nettuno'],
      },
    });

    const testo = textOf(result);
    expect(testo).toContain('INCONTRI IN CIELO');
    expect(testo).toContain('EVENTI DEL CIELO');
    // La congiunzione fra Saturno e Nettuno del 20 febbraio 2026, e l'ingresso
    // di entrambi in Ariete: tre righe che descrivono lo stesso periodo.
    expect(testo).toMatch(/2026-02-20 .*Saturno .*congiunzione .*Nettuno/);
    expect(testo).toMatch(/Nettuno .*pesci → ariete/);
  });

  it('restringe l elenco a quel che è stato chiesto', async () => {
    const result = await client.callTool({
      name: 'find_sky_events',
      arguments: { from: '2026-01-01', to: '2026-06-30', include: ['stazioni'] },
    });

    const testo = textOf(result);
    expect(testo).toContain('STAZIONI');
    expect(testo).not.toContain('INCONTRI IN CIELO');
    // Non chiesti, e non «nessuno in questo arco».
    expect(testo).not.toContain('INGRESSI');
  });

  it('dice lo zodiaco degli ingressi', async () => {
    const arco = { from: '2026-03-01', to: '2026-04-30', include: ['ingressi'], bodies: ['sole'] };
    const testo = textOf(await client.callTool({ name: 'find_sky_events', arguments: { ...arco, zodiac: 'siderale' } }));
    expect(testo).toContain('Zodiaco: siderale (Lahiri)');
    expect(testo).not.toContain('STAZIONI');
    expect(textOf(await client.callTool({ name: 'find_sky_events', arguments: arco }))).toContain('Zodiaco: tropicale');
  });

  it('trova le lunazioni quando la Luna è chiesta per nome', async () => {
    const result = await client.callTool({
      name: 'find_sky_events',
      arguments: {
        from: '2026-01-01',
        to: '2026-01-31',
        bodies: ['sole', 'luna'],
        include: ['incontri'],
        format: 'json',
      },
    });

    const { passages } = JSON.parse(textOf(result));
    const noviluni = passages.filter(
      (p: { aspect: string }) => p.aspect === 'congiunzione',
    );
    expect(noviluni[0].exact).toBe('2026-01-18T19:52Z');
  });

  it('parte da oggi quando l arco non è indicato', async () => {
    const result = await client.callTool({
      name: 'find_sky_events',
      arguments: { include: ['ingressi'], bodies: ['plutone'], format: 'json' },
    });

    const { range } = JSON.parse(textOf(result));
    expect(range.from).toBe(new Date().toISOString().slice(0, 10));
  });

  it('rifiuta un arco oltre i tre anni suggerendo come rimediare', async () => {
    const result = await client.callTool({
      name: 'find_sky_events',
      arguments: { from: '2026-01-01', to: '2036-01-01' },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/tre anni/);
  });
});

describe('find_transit_passages', () => {
  const NASCITA = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };

  it.each(['find_transit_passages', 'find_active_transits'])(
    '%s porta nel JSON le avvertenze del tema, che lì non c’è',
    async (name) => {
      const result = await client.callTool({
        name,
        // Le 2:30 del ritorno all'ora solare: ricorrono due volte.
        arguments: {
          date: '1985-09-29',
          time: '02:30',
          location_id: ROMA_ID,
          from: '2026-01-01',
          to: '2026-01-31',
          format: 'json',
        },
      });
      const { natalWarnings } = JSON.parse(textOf(result));
      expect(natalWarnings).toEqual([expect.stringContaining('è ambigua')]);
    },
  );

  it('trova i passaggi ripetuti di un pianeta lento sullo stesso punto', async () => {
    // Il ritorno di Saturno passa tre volte fra il 2026 e il 2027: è la
    // ragione per cui questo tool esiste accanto a compute_transits.
    const result = await client.callTool({
      name: 'find_transit_passages',
      arguments: {
        ...NASCITA,
        from: '2026-01-01',
        to: '2027-12-31',
        bodies: ['saturno'],
        targets: ['saturno'],
        format: 'json',
      },
    });

    const { passages } = JSON.parse(textOf(result));
    expect(passages).toHaveLength(3);
    expect(passages.map((p: { retrograde: boolean }) => p.retrograde)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('parte da oggi quando l arco non è indicato', async () => {
    const result = await client.callTool({
      name: 'find_transit_passages',
      arguments: { ...NASCITA, bodies: ['giove'], format: 'json' },
    });

    const { range } = JSON.parse(textOf(result));
    const oggi = new Date().toISOString().slice(0, 10);
    expect(Math.abs(Date.parse(range.from) - Date.parse(oggi))).toBeLessThanOrEqual(86_400_000);
    // Un anno dopo: il tempo in cui un pianeta lento chiude l'andirivieni.
    expect(Number(range.to.slice(0, 4)) - Number(range.from.slice(0, 4))).toBe(1);
  });

  it('rifiuta un arco troppo lungo spiegando come restringerlo', async () => {
    const result = await client.callTool({
      name: 'find_transit_passages',
      arguments: { ...NASCITA, from: '2026-01-01', to: '2050-01-01' },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/bodies/);
  });

  it('dice all agente che tre righe uguali sono un periodo solo', async () => {
    const { tools } = await client.listTools();
    const tool = tools.find((t) => t.name === 'find_transit_passages');

    expect(tool?.description).toMatch(/retrogradazione/i);
    expect(tool?.description).toMatch(/previsione/i);
  });
});

describe('le orbite', () => {
  const NASCITA = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID };

  it('compute_natal_chart dice la convenzione e accetta leo', async () => {
    const greene = await client.callTool({ name: 'compute_natal_chart', arguments: NASCITA });
    expect(textOf(greene)).toMatch(/Orbite: Liz Greene/);

    const leo = await client.callTool({
      name: 'compute_natal_chart',
      arguments: { ...NASCITA, orb_convention: 'leo', format: 'json' },
    });
    expect(JSON.parse(textOf(leo)).orbConvention.id).toBe('leo');
  });

  it('la risorsa degli aspetti nomina le convenzioni con la fonte', async () => {
    const { contents } = await client.readResource({ uri: 'dodicisegni://riferimento/aspetti' });
    const testo = testoDi(contents[0]);
    expect(testo).toMatch(/greene \(predefinita\)/);
    expect(testo).toMatch(/p\. 47/);
    expect(testo).toMatch(/hand \(predefinita\)/);
    expect(testo).toMatch(/\| quintile \| 72° \| minore \| 2° \| — \|/);
  });
});

describe('find_active_transits', () => {
  // Una nascita inventata (la stessa di packages/core/test/attivi.test.ts):
  // con le orbite di Hand (1°), in febbraio 2026 Urano, fermo sui 27° del
  // Toro, è in quadrato a Venere per tutto il mese senza mai essere esatto.
  const TORINO = {
    date: '1985-09-20',
    time: '08:40',
    latitude: 45.0703,
    longitude: 7.6869,
    timezone: 'Europe/Rome',
  };

  it('vede un transito in orbita per tutto l arco che i passaggi non vedono', async () => {
    const argomenti = { ...TORINO, from: '2026-02-01', to: '2026-02-28', bodies: ['urano'], format: 'json' };
    const attivi = await client.callTool({ name: 'find_active_transits', arguments: argomenti });
    const passaggi = await client.callTool({ name: 'find_transit_passages', arguments: argomenti });

    expect(JSON.parse(textOf(passaggi)).passages).toEqual([]);
    const { transits } = JSON.parse(textOf(attivi));
    const venere = transits.find(
      (t: { natal: string; aspect: string }) => t.natal === 'venere' && t.aspect === 'quadrato',
    );
    expect(venere).toMatchObject({ throughout: true, perfections: [] });
    expect(venere.enters.slice(0, 10)).toBe('2025-12-08');
    expect(JSON.parse(textOf(attivi)).orbConvention.id).toBe('hand');
  });

  it('nella forma compatta dice da quando a quando, e che non è esatto', async () => {
    const result = await client.callTool({
      name: 'find_active_transits',
      arguments: { ...TORINO, from: '2026-02-01', to: '2026-02-28', bodies: ['urano'] },
    });

    expect(textOf(result)).toMatch(/TRANSITI ATTIVI/);
    expect(textOf(result)).toMatch(/2025-12-08 → 2026-04-01\s+Urano\s+quadrato\s+Venere/);
    expect(textOf(result)).toMatch(/Orbite: Robert Hand/);
    expect(textOf(result)).toMatch(/tutto l'arco/);
  });

  it('rifiuta un arco troppo lungo', async () => {
    const result = await client.callTool({
      name: 'find_active_transits',
      arguments: { ...TORINO, from: '2026-01-01', to: '2050-01-01' },
    });
    expect(result.isError).toBe(true);
  });

  it('distingue nella descrizione che cosa da quando, e non pesa i transiti', async () => {
    const { tools } = await client.listTools();
    const attivi = tools.find((t) => t.name === 'find_active_transits');
    const passaggi = tools.find((t) => t.name === 'find_transit_passages');

    expect(attivi?.description).toMatch(/CHE COSA/);
    expect(attivi?.description).toMatch(/find_transit_passages/);
    expect(attivi?.description).toMatch(/punteggio/);
    expect(attivi?.description).toMatch(/OMETTI from/);
    expect(passaggi?.description).toMatch(/find_active_transits/);
  });
});

describe('find_election_moments', () => {
  const RICHIESTA = {
    date: '1968-03-12',
    time: '14:30',
    latitude: 40.8518,
    longitude: 14.2681,
    timezone: 'Europe/Rome',
    matter: 'matrimonio',
    election_latitude: 41.9028,
    election_longitude: 12.4964,
    election_timezone: 'Europe/Rome',
    from: '2027-01-07',
    from_time: '08:00',
    to_time: '20:00',
  };

  it('dice le regole con la pagina e i momenti in ordine di tempo', async () => {
    const testo = textOf(await client.callTool({ name: 'find_election_moments', arguments: RICHIESTA }));
    expect(testo).toContain('ELEZIONE DI RAMESEY — Sposarsi');
    expect(testo).toContain('in ordine di tempo e non di merito');
    // Il 7 gennaio 2027 è novilunio: la Luna è combusta tutto il giorno.
    const righe = testo.split('\n').filter((riga) => /^\d\d:\d\d-\d\d:\d\d \|/.test(riga));
    expect(righe.length).toBeGreaterThan(0);
    for (const riga of righe) expect(riga).toContain('luna-non-combusta');
  });

  it('non ripiega sul luogo di nascita, e vuole l’ora', async () => {
    const { election_latitude: _a, ...senzaLuogo } = RICHIESTA;
    const luogo = await client.callTool({ name: 'find_election_moments', arguments: senzaLuogo });
    expect(luogo.isError).toBe(true);
    expect(textOf(luogo)).toMatch(/dove si comincia/);
    const { time: _b, ...senzaOra } = RICHIESTA;
    const ora = await client.callTool({ name: 'find_election_moments', arguments: senzaOra });
    expect(ora.isError).toBe(true);
  });

  it('la descrizione dice che non è una classifica e quale tool non è', async () => {
    const { tools } = await client.listTools();
    const testo = tools.find((tool) => tool.name === 'find_election_moments')?.description ?? '';
    expect(testo).toMatch(/non di merito/);
    expect(testo).toMatch(/find_election_hours/);
    expect(testo).toMatch(/Non promettere un esito/);
  });
});

describe('find_election_hours', () => {
  it('elenca le ore planetarie di un luogo e i vuoti di corso', async () => {
    const result = await client.callTool({
      name: 'find_election_hours',
      arguments: { latitude: 38.1166, longitude: 13.3636, timezone: 'Europe/Rome', from: '2029-08-24' },
    });

    const testo = textOf(result);
    expect(testo).toContain('ELEZIONE');
    expect(testo).toContain('ORE PLANETARIE');
    expect(testo).toContain('LUNA VUOTA DI CORSO');
    // Il 24 agosto 2029 è un venerdì: la prima ora dopo l'alba è di Venere.
    expect(testo).toMatch(/06:34-07:40 Venere\s+d 1/);
  });

  it('rifiuta un arco più lungo di un mese', async () => {
    const result = await client.callTool({
      name: 'find_election_hours',
      arguments: {
        latitude: 38.1166,
        longitude: 13.3636,
        timezone: 'Europe/Rome',
        from: '2029-08-01',
        to: '2029-12-31',
      },
    });

    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/massimo è 31/);
  });

  it('restringe le ore al reggitore chiesto e lo dichiara', async () => {
    const result = await client.callTool({
      name: 'find_election_hours',
      arguments: {
        latitude: 44.69825,
        longitude: 10.63125,
        timezone: 'Europe/Rome',
        from: '2026-08-01',
        to: '2026-08-31',
        rulers: ['giove'],
        skip_moon_void: true,
      },
    });

    const testo = textOf(result);
    expect(testo).toContain('Elenco filtrato: solo le ore di Giove');
    expect(testo).toContain('escluse quelle con la Luna vuota di corso');
    // Un mese intero sarebbe di ottocento righe: è la ragione del filtro.
    expect(testo.split('\n').length).toBeLessThan(200);
    expect(testo).not.toMatch(/^\d\d:\d\d-\d\d:\d\d (Sole|Luna|Marte|Mercurio|Venere|Saturno)/m);
  });

  it('non calcola niente senza un luogo', async () => {
    const result = await client.callTool({
      name: 'find_election_hours',
      arguments: { from: '2029-08-24' },
    });

    // Un luogo predefinito darebbe ore planetarie plausibili e di un'altra
    // città: meglio un errore.
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/luogo/i);
  });
});

/**
 * Risposte sbagliate che non si presentavano come errori: un elenco vuoto o
 * un nome sconosciuto davano un successo senza contenuto, e un agente non ha
 * modo di accorgersene.
 */
describe('elenchi vuoti e nomi sconosciuti', () => {
  /** Lo schema può rifiutare con un risultato d'errore o con un'eccezione del protocollo. */
  async function rifiutato(name: string, args: Record<string, unknown>): Promise<string> {
    let result: Awaited<ReturnType<Client['callTool']>>;
    try {
      result = await client.callTool({ name, arguments: args });
    } catch (error) {
      return String(error);
    }
    expect(result.isError, `${name} ${JSON.stringify(args)}`).toBe(true);
    return textOf(result);
  }

  const GIORNO = { location_id: ROMA_ID, from: '2026-11-13', to: '2026-11-13' };
  const NATO = { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, from: '2026-01-01', to: '2026-03-31' };

  it('find_election_hours rifiuta bodies vuoto o con la sola Luna', async () => {
    expect(await rifiutato('find_election_hours', { ...GIORNO, bodies: [] })).toContain('bodies');
    expect(await rifiutato('find_election_hours', { ...GIORNO, bodies: ['luna'] })).toMatch(/diverso dalla Luna/);
  });

  it('find_election_hours rifiuta rulers vuoto', async () => {
    expect(await rifiutato('find_election_hours', { ...GIORNO, rulers: [] })).toContain('rulers');
  });

  it('find_sky_events rifiuta include e bodies vuoti', async () => {
    expect(await rifiutato('find_sky_events', { from: '2026-01-01', to: '2026-02-01', include: [] })).toContain('include');
    expect(await rifiutato('find_sky_events', { from: '2026-01-01', to: '2026-02-01', bodies: [] })).toContain('bodies');
  });

  it.each(['find_transit_passages', 'find_active_transits'])(
    '%s rifiuta targets sconosciuti e gli elenchi vuoti',
    async (name) => {
      expect(await rifiutato(name, { ...NATO, targets: ['pippo'] })).toMatch(/pippo/);
      expect(await rifiutato(name, { ...NATO, targets: [] })).toContain('targets');
      expect(await rifiutato(name, { ...NATO, bodies: [] })).toContain('bodies');
    },
  );

  it('compute_jyotisha_chart rifiuta vargas vuoto', async () => {
    expect(await rifiutato('compute_jyotisha_chart', { date: '1968-03-12', time: '14:30', location_id: ROMA_ID, vargas: [] })).toContain('vargas');
  });

  it("lettura_oraria tiene l'ora quando manca la data, come compute_horary", async () => {
    const argomenti = { domanda: 'Otterrò il lavoro?', casa: '10', time: '03:07', location_id: String(ROMA_ID) };
    const prompt = await client.getPrompt({ name: 'lettura_oraria', arguments: argomenti });
    const tool = await client.callTool({
      name: 'compute_horary',
      arguments: { question_house: 10, time: '03:07', location_id: ROMA_ID },
    });

    expect(tool.isError).toBeFalsy();
    // La figura del prompt è quella del tool, riga per riga: stessa data, stessa ora.
    const figura = textOf(tool);
    expect(testoDi(prompt.messages[0]?.content)).toContain(figura.slice(figura.indexOf('TEMA ORARIO')));
    expect(figura).toContain('03:07');
  });
});

/**
 * Le descrizioni dei tool sono la fonte per chi li usa: un numero scritto a
 * mano che resta indietro è un dato sbagliato. Qui si legano al motore.
 */
describe('le descrizioni dicono ciò che il codice fa', () => {
  const descrizione = async (nome: string): Promise<string> =>
    (await client.listTools()).tools.find((tool) => tool.name === nome)!.description!;

  it('compute_transits confronta le orbite che la risorsa aspetti dichiara', async () => {
    const testo = await descrizione('compute_transits');
    const risorsa = await client.readResource({ uri: 'dodicisegni://riferimento/aspetti' });
    const tavole = testoDi(risorsa.contents[0]).split('## Transiti');
    const congiunzione = (tavola: string): string =>
      tavola.split('\n').find((riga) => riga.startsWith('| congiunzione'))!.split('|')[4]!.trim();

    // La prima colonna di ciascuna tavola è la convenzione predefinita.
    expect(testo).toContain(`${congiunzione(tavole[1]!)} contro ${congiunzione(tavole[0]!)}`);
  });

  it('find_election_hours conta i giorni come il motore, estremi compresi', async () => {
    const arco = async (to: string) =>
      client.callTool({
        name: 'find_election_hours',
        arguments: { location_id: ROMA_ID, from: '2026-01-10', to, rulers: ['giove'] },
      });

    // Trentuno giorni passano; trentadue li ferma il tool, col suo consiglio,
    // prima che li rifiuti il motore.
    expect((await arco('2026-02-09')).isError).toBeFalsy();
    const troppi = await arco('2026-02-10');
    expect(troppi.isError).toBe(true);
    expect(textOf(troppi)).toContain('Arco di 32 giorni: il massimo è 31');
  });

  it('compute_jyotisha_chart dice delle dasha senza ora ciò che dice il motore', async () => {
    const testo = await descrizione('compute_jyotisha_chart');
    const senzaOra = await client.callTool({
      name: 'compute_jyotisha_chart',
      arguments: { date: '1968-03-12', location_id: ROMA_ID },
    });

    expect(testo).toContain('inservibili');
    expect(textOf(senzaOra)).toContain('inservibili');
  });

  it('la ruota e il quadro accettano le stesse larghezze', async () => {
    const { tools } = await client.listTools();
    const limiti = ['draw_chart_wheel', 'draw_jyotisha_chart', 'draw_horary_figure', 'draw_horary_course', 'draw_synastry_wheel', 'draw_davison_wheel', 'draw_composite_wheel'].map((nome) => {
      const width = (tools.find((tool) => tool.name === nome)!.inputSchema.properties as Record<string, { minimum: number; maximum: number }>).width!;
      return [width.minimum, width.maximum];
    });

    expect(limiti[0]).toEqual(limiti[1]);
    expect(limiti[0]).toEqual(limiti[2]);
    expect(limiti[0]).toEqual(limiti[3]);
    expect(limiti[0]).toEqual(limiti[4]);
    expect(limiti[0]).toEqual(limiti[5]);
    expect(limiti[0]).toEqual(limiti[6]);
    expect(limiti[0]).toEqual([200, 4000]);
  });

  describe('gli elenchi troppo lunghi per essere letti', () => {
    const NATO = { date: '1968-03-12', time: '14:30', latitude: 40.8518, longitude: 14.2681, timezone: 'Europe/Rome' };
    const ANNO = { from: '2026-01-01', to: '2026-12-31' };
    const TUTTI = ['sole', 'luna', 'mercurio', 'venere', 'marte', 'giove', 'saturno', 'urano', 'nettuno', 'plutone'];

    it.each([
      ['find_transit_passages', { ...NATO, ...ANNO, bodies: ['luna'] }],
      ['find_active_transits', { ...NATO, ...ANNO, bodies: ['luna'] }],
      ['find_sky_events', { ...ANNO, bodies: TUTTI }],
    ])('%s rifiuta invece di rendere migliaia di righe, e dice come restringere', async (name, argomenti) => {
      for (const format of ['compact', 'json']) {
        const result = await client.callTool({ name, arguments: { ...argomenti, format } });

        expect(result.isError, format).toBe(true);
        expect(textOf(result), format).toMatch(/l'elenco ha \d{4,} righe: se ne rendono al più 1000/);
        expect(textOf(result), format).toMatch(/arco più corto.*meno corpi/);
        expect(textOf(result).length, format).toBeLessThan(500);
      }
    });

    it("un anno coi corpi predefiniti passa, e tre mesi di Luna pure", async () => {
      const anno = await client.callTool({ name: 'find_transit_passages', arguments: { ...NATO, ...ANNO } });
      expect(anno.isError).toBeFalsy();

      const luna = await client.callTool({
        name: 'find_active_transits',
        arguments: { ...NATO, from: '2026-01-01', to: '2026-03-31', bodies: ['luna'] },
      });
      expect(luna.isError).toBeFalsy();
    });

    it('le descrizioni dei tre tool lo dicono prima', async () => {
      const { tools } = await client.listTools();
      for (const nome of ['find_transit_passages', 'find_active_transits', 'find_sky_events']) {
        expect(tools.find((tool) => tool.name === nome)!.description, nome).toContain('Oltre 1000 righe');
      }
    });
  });

  describe("l'orologio dell'ora di nascita", () => {
    const LECCE = { date: '1850-06-01', time: '12:00', latitude: 40.35, longitude: 18.1743, timezone: 'Europe/Rome' };

    it('col fuso avverte, col tempo medio o vero del luogo lo nomina in testa', async () => {
      const fuso = textOf(await client.callTool({ name: 'compute_natal_chart', arguments: LECCE }));
      expect(fuso).toContain('non era ancora un fuso');
      expect(fuso).toContain('UT: 1850-06-01T11:10:04Z');

      const medio = textOf(
        await client.callTool({ name: 'compute_natal_chart', arguments: { ...LECCE, clock: 'tempo-medio-locale' } }),
      );
      expect(medio).toContain('(tempo medio locale, UTC+01:12:42)');
      expect(medio).toContain('UT: 1850-06-01T10:47:18Z');
      expect(medio).not.toContain('non era ancora un fuso');

      const vero = textOf(
        await client.callTool({ name: 'compute_jyotisha_chart', arguments: { ...LECCE, clock: 'tempo-vero-locale' } }),
      );
      expect(vero).toMatch(/tempo vero locale, UTC\+01:15:17, equazione del tempo \+2m35s/);
    });

    const COPPIA = {
      date: '1968-03-12', time: '14:30', location_id: ROMA_ID,
      partner_date: '1880-07-20', partner_time: '06:15', partner_location_id: ROMA_ID,
    };

    it('nelle relazioni ciascuna nascita ha il suo', async () => {
      for (const nome of ['compute_synastry', 'compute_composite', 'compute_davison']) {
        const temi = async (orologi: Record<string, string>) => {
          const testo = textOf(await client.callTool({ name: nome, arguments: { ...COPPIA, ...orologi, format: 'json' } }));
          return (JSON.parse(testo) as { charts: { input: { clock?: string } }[] }).charts;
        };
        const [primo, secondo] = await temi({});
        const [primoCol, secondoCol] = await temi({ partner_clock: 'tempo-medio-locale' });
        expect(primoCol, nome).toEqual(primo);
        expect(secondoCol!.input.clock, nome).toBe('tempo-medio-locale');
        expect(secondoCol, nome).not.toEqual(secondo);
      }
    });

    it('lo offrono anche i sei tool e il prompt delle relazioni', async () => {
      const { tools } = await client.listTools();
      const conCoppia = tools.filter((tool) => 'partner_date' in (tool.inputSchema.properties ?? {}));
      expect(conCoppia).toHaveLength(6);
      for (const tool of conCoppia) {
        const properties = tool.inputSchema.properties as Record<string, { enum?: string[]; description?: string }>;
        expect(properties.clock?.enum, tool.name).toEqual([...LOCAL_CLOCKS]);
        expect(properties.partner_clock?.enum, tool.name).toEqual([...LOCAL_CLOCKS]);
        expect(properties.partner_clock?.description, tool.name).toMatch(/^Seconda nascita: su quale orologio/);
        expect(properties, tool.name).toHaveProperty('minor_aspects');
      }
      const { location_id: _, partner_location_id: __, ...nascite } = COPPIA;
      const { messages } = await client.getPrompt({
        name: 'lettura_relazione',
        arguments: { ...nascite, location_id: String(ROMA_ID), partner_location_id: String(ROMA_ID), partner_clock: 'tempo-medio-locale' },
      });
      const testo = messages[0]?.content.type === 'text' ? messages[0].content.text : '';
      expect(testo.slice(testo.indexOf('SECONDA NASCITA (II)'))).toContain('(tempo medio locale, UTC+00:50');
    });

    it('lo offrono tutti i tool che partono da una nascita, con i valori del motore', async () => {
      const { tools } = await client.listTools();
      const conNascita = tools.filter((tool) => {
        const properties = tool.inputSchema.properties as Record<string, { description?: string }>;
        return properties.time?.description?.startsWith('Ora di nascita');
      });

      expect(conNascita.length).toBe(12);
      for (const tool of conNascita) {
        const clock = (tool.inputSchema.properties as Record<string, { enum?: string[] }>).clock;
        expect(clock?.enum, tool.name).toEqual([...LOCAL_CLOCKS]);
      }
    });
  });
});

