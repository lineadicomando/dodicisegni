#!/usr/bin/env node
/**
 * Scarica i file di effemeridi Swiss Ephemeris necessari al modo `swisseph`.
 *
 * I file NON sono versionati (vedi .gitignore): sono dati binari di alcuni MB
 * ridistribuiti da Astrodienst. Senza di essi il motore ripiega automaticamente
 * sulle effemeridi Moshier, che non richiedono file esterni.
 *
 * **Il commit è fissato, e di ogni file si controlla l'impronta.** Astrodienst
 * li ripubblica senza cambiarne il nome (l'ultima volta il 21 novembre 2026):
 * presi da `master`, due macchine darebbero posizioni diverse senza che nulla
 * lo dica. Un file già presente con un'altra impronta si riscarica. Per
 * passare a una pubblicazione nuova si cambiano `COMMIT` e le impronte, e la
 * versione: qualche istante si sposta di un minuto.
 *
 * Copertura dei file scaricati: 1800-2399 d.C.
 * Per intervalli più ampi vedi la cartella `ephe/` del repository ufficiale.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Repository ufficiale Swiss Ephemeris 2 (Astrodienst). Il successore,
// `swisseph3`, porta file `.se3`, che la versione 2 della libreria non legge.
const COMMIT = '7311318f62f59e7b91d2021415d80cbcd86579e0';
const BASE_URL =
  process.env.SE_EPHE_BASE_URL ?? `https://raw.githubusercontent.com/aloistr/swisseph/${COMMIT}/ephe/`;

/** Tutti obbligatori: senza gli ultimi due mancherebbero Chirone o le stelle, in silenzio. */
const FILES = [
  { name: 'sepl_18.se1', sha256: '9f057b316b1890a7f9340d0bf92db96edbab4939dbcc54762b62f6a70a059eb0' }, // pianeti
  { name: 'semo_18.se1', sha256: '1ca07bd67c24374d77226180c20a4f9996cba013697894810518e7eb582ca4f7' }, // Luna
  { name: 'seas_18.se1', sha256: '911a60ed2d706049dab426c03ebc58978fbef20ffd22f9ad957daa2a721e7d89' }, // Chirone
  { name: 'sefstars.txt', sha256: 'a9e3fbc1ac121f36458e2829848b41913d5d13b90c2b8c905bfb3811cea55599' }, // stelle fisse
];

const TENTATIVI = 3;
const SCADENZA_MS = 60_000;

const impronta = (dati) => createHash('sha256').update(dati).digest('hex');

async function improntaDelFile(percorso) {
  try {
    return impronta(await readFile(percorso));
  } catch {
    return undefined;
  }
}

/**
 * Porta un file in `cartella`, e dice come è andata: `presente`, `scaricato`
 * oppure la ragione del fallimento. Il file di prima resta finché quello nuovo
 * non è intero e verificato.
 */
export async function scarica({ name, sha256 }, { base, cartella, tentativi = TENTATIVI, pausa = 2000 }) {
  const destinazione = join(cartella, name);
  if ((await improntaDelFile(destinazione)) === sha256) return { esito: 'presente' };

  let ragione = '';
  for (let tentativo = 1; tentativo <= tentativi; tentativo += 1) {
    if (tentativo > 1) await new Promise((riprova) => setTimeout(riprova, pausa * (tentativo - 1)));
    try {
      const risposta = await fetch(`${base}${name}`, { signal: AbortSignal.timeout(SCADENZA_MS) });
      if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);
      const dati = Buffer.from(await risposta.arrayBuffer());
      const trovata = impronta(dati);
      if (trovata !== sha256) throw new Error(`impronta diversa da quella attesa: ${trovata}`);
      const provvisorio = `${destinazione}.parziale`;
      await writeFile(provvisorio, dati);
      await rename(provvisorio, destinazione);
      return { esito: 'scaricato', byte: dati.length };
    } catch (errore) {
      ragione = errore.cause?.code ?? errore.message;
    }
  }
  await rm(`${destinazione}.parziale`, { force: true });
  return { esito: 'fallito', ragione };
}

async function principale() {
  const radice = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
  const cartella = process.env.SE_EPHE_PATH ?? join(radice, 'ephe');
  await mkdir(cartella, { recursive: true });
  console.log(`Effemeridi Swiss Ephemeris → ${cartella}\nda ${BASE_URL}\n`);

  const esiti = await Promise.all(
    FILES.map(async (file) => {
      const r = await scarica(file, { base: BASE_URL, cartella });
      const detto =
        r.esito === 'presente'
          ? 'già presente, impronta giusta'
          : r.esito === 'scaricato'
            ? `ok (${Math.round(r.byte / 1024)} KB)`
            : `FALLITO (${r.ragione})`;
      console.log(`  ${file.name.padEnd(14)} ${detto}`);
      return r.esito;
    }),
  );

  if (esiti.includes('fallito')) {
    console.error(
      '\nQualche file non è arrivato, e quello di prima, se c’era, è rimasto. Senza i `.se1` dei pianeti e\n' +
        'della Luna il motore usa le effemeridi Moshier, meno precise; senza gli altri mancano Chirone o le stelle.',
    );
    process.exitCode = 1;
  } else {
    console.log('\nFatto. Il motore userà le effemeridi Swiss Ephemeris.');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await principale();
