#!/usr/bin/env node
/**
 * Scrive `src/lib/stelle.ts`: le stelle vere del cielo dietro la pagina, dal
 * catalogo della Swiss Ephemeris che il motore usa già
 * (`npm run ephe:download -w @dodicisegni/core`).
 *
 * Si lancia a mano, quando cambia una figura o il catalogo, e il risultato è
 * versionato: `sefstars.txt` non lo è, e la build non deve dipenderne.
 *
 * Le linee delle figure sono quelle correnti degli atlanti moderni, e sono una
 * convenzione: nessuna fonte antica le traccia. Le stelle invece sono vere.
 */
import { readFile, writeFile } from 'node:fs/promises';

const CATALOGO = new URL('../../../packages/core/ephe/sefstars.txt', import.meta.url);
const USCITA = new URL('../src/lib/stelle.ts', import.meta.url);

/** Fin dove si spinge il disegno sopra e sotto l'eclittica, in gradi. */
const LATITUDINE = 56;
const MAGNITUDINE = 5.2;

/** Ogni stringa è una linea spezzata, coi nomi del catalogo senza la costellazione. */
const FIGURE = [
  ['Ariete', 'Ari', ['41 al be ga']],
  ['Toro', 'Tau', ['be ta ep de ga th-2 al ze', 'ga la xi omi']],
  ['Gemelli', 'Gem', ['al ta ep mu et', 'ep nu', 'be up de ze ga', 'de la xi', 'ta io up ka', 'ta th']],
  ['Cancro', 'Cnc', ['io ga de al', 'de be']],
  ['Leone', 'Leo', ['ep mu ze ga-1 et al th be de ga-1', 'de th']],
  ['Vergine', 'Vir', ['nu be et ga th al', 'ga de ep', 'de ze al', 'ze ta 109', 'al io mu']],
  ['Bilancia', 'Lib', ['si al-2 be ga al-2', 'ga up ta']],
  ['Scorpione', 'Sco', ['nu be-1 de pi rh', 'de si al ta ep mu-1 ze-2 et th io-1 ka la']],
  ['Sagittario', 'Sgr', ['ga-2 ep ze ta si ph la de ga-2', 'de ep', 'ph ze', 'la mu', 'ep et', 'si xi-2 omi pi']],
  ['Capricorno', 'Cap', ['al-2 be-1 ps ome ze ep de ga io th be-1']],
  ['Acquario', 'Aqr', ['ep mu be al ga ze-1 et', 'ze-1 pi', 'be io', 'al th la ta-2 de', 'la ph ps-1 98']],
  ['Pesci', 'Psc', ['ga 7 th io 19 la ka ga', 'io ome de ep ze nu al omi pi et ph up ta ph']],
];

/** Ammassi, nebulose e galassie visibili a occhio nudo: nome, sigla nel catalogo, larghezza in gradi. */
const NEBULOSE = [
  ['Pleiadi', 'etTau', 2.2],
  ['Presepe', 'M44', 1.6],
  ['Nebulosa di Orione', 'M42', 1.8],
  ['Galassia di Andromeda', 'M31', 3],
  ['Nebulosa Laguna', 'NGC6530', 1.7],
  ['Ammasso di Tolomeo', 'M7', 1.6],
  ['Ammasso Farfalla', 'M6', 1],
  ['M22', 'M22', 0.9],
];

const RAD = Math.PI / 180;
const OBLIQUITA = 23.4392911 * RAD;

function eclittiche(ar, dec) {
  const [a, d] = [ar * RAD, dec * RAD];
  const seno = Math.sin(d) * Math.cos(OBLIQUITA) - Math.cos(d) * Math.sin(OBLIQUITA) * Math.sin(a);
  const lon = Math.atan2(
    Math.sin(a) * Math.cos(OBLIQUITA) + Math.tan(d) * Math.sin(OBLIQUITA),
    Math.cos(a),
  );
  return [((lon / RAD) + 360) % 360, Math.asin(seno) / RAD];
}

const tondo = (valore, cifre) => Number(valore.toFixed(cifre));

const catalogo = new Map();
for (const riga of (await readFile(CATALOGO, 'latin1')).split('\n')) {
  if (riga.startsWith('#') || !riga.includes(',')) continue;
  const c = riga.split(',').map((campo) => campo.trim());
  const equinozio = c[2];
  if ((equinozio !== 'ICRS' && equinozio !== '2000') || catalogo.has(c[1])) continue;
  const n = c.slice(3, 9).map((v) => Math.abs(Number(v)));
  const segno = c[6].startsWith('-') ? -1 : 1;
  const [lon, lat] = eclittiche((n[0] + n[1] / 60 + n[2] / 3600) * 15, segno * (n[3] + n[4] / 60 + n[5] / 3600));
  catalogo.set(c[1], { lon: tondo(lon, 2), lat: tondo(lat, 2), mag: tondo(Number(c[13]), 1) });
}

const prendi = (sigla) => {
  const stella = catalogo.get(sigla);
  if (!stella) throw new Error(`Manca nel catalogo: ${sigla}`);
  return stella;
};

const stelle = [];
const indici = new Map();
const metti = (stella) => {
  const chiave = `${stella.lon} ${stella.lat}`;
  if (!indici.has(chiave)) indici.set(chiave, stelle.push(stella) - 1);
  return indici.get(chiave);
};

const figure = FIGURE.map(([nome, sigla, linee]) => ({
  nome,
  linee: linee.map((linea) => linea.split(' ').map((s) => metti(prendi(s + sigla)))),
}));

// Una stella vera ha una sigla che finisce con la costellazione. Il centro
// galattico, gli equinozi e gli altri punti di riferimento no, e hanno tutti
// magnitudine zero o nessuna.
for (const [sigla, stella] of catalogo) {
  if (!/[a-z\d][A-Z][A-Za-z]{2}$/.test(sigla) || stella.mag === 0) continue;
  if (stella.mag < -2 || stella.mag > MAGNITUDINE || Math.abs(stella.lat) > LATITUDINE) continue;
  metti(stella);
}

const nebulose = NEBULOSE.map(([nome, sigla, gradi]) => {
  const { lon, lat } = prendi(sigla);
  return { nome, lon, lat, gradi };
});

const riga = (o) => `  ${JSON.stringify(o).replace(/"(\w+)":/g, ' $1: ').replace(/"/g, "'").replace(/}$/, ' }')},`;
const terne = stelle.map((s) => `${s.lon},${s.lat},${s.mag}`);
const righe = [];
for (let i = 0; i < terne.length; i += 8) righe.push(`  ${terne.slice(i, i + 8).join(', ')},`);

await writeFile(
  USCITA,
  `// Scritto da \`scripts/build-stelle.mjs\` dal catalogo della Swiss Ephemeris: non si ritocca a mano.

/** Longitudine e latitudine eclittiche J2000 in gradi, e magnitudine: tre numeri per stella. */
export const CATALOGO: readonly number[] = [
${righe.join('\n')}
];

/** Le dodici figure: spezzate di indici dentro \`CATALOGO\`, contati a stelle. */
export const FIGURE: readonly { nome: string; linee: readonly (readonly number[])[] }[] = [
${figure.map(riga).join('\n')}
];

/** Ammassi, nebulose e galassie visibili a occhio nudo, con la larghezza in gradi. */
export const NEBULOSE: readonly { nome: string; lon: number; lat: number; gradi: number }[] = [
${nebulose.map(riga).join('\n')}
];
`,
);
console.log(`${stelle.length} stelle, ${figure.length} figure, ${nebulose.length} nebulose`);
