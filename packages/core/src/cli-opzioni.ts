import { OPZIONI_VEDICHE } from './congelata.js';

/**
 * Che cosa ogni comando della CLI legge.
 *
 * Un'opzione che il comando non legge si rifiuta: ignorata in silenzio dà la
 * risposta a un'altra domanda. `--oraria 7 --date 2000-01-01` dava la figura
 * di adesso, e `--passages --svg f.svg` finiva bene senza scrivere il file.
 */

const NASCITA = ['date', 'time', 'lat', 'lon', 'tz', 'orologio'];
const TEMA = [...NASCITA, 'houses', 'minor', 'orbite', 'zodiaco', 'ayanamsa', 'fortuna'];
const PARTNER = ['partner-date', 'partner-time', 'partner-lat', 'partner-lon', 'partner-tz', 'partner-orologio'];
const DISEGNO = ['svg', 'png', 'tema', 'larghezza'];
const ISTANTE = ['on', 'at', 'tz'];
const ARCO = ['from', 'to', 'moon'];

const COMANDI = {
  '': [...TEMA, ...DISEGNO, 'dignita', 'figura', 'antiscia', 'lettura', 'sistema', 'repository', 'origine'],
  '--transits': [...TEMA, ...DISEGNO, 'transits', 'on', 'at', 'transit-tz', 'transit-lat', 'transit-lon', 'lettura', 'repository', 'origine'],
  '--passages': [...TEMA, ...ARCO, 'passages', 'transit-tz', 'lettura', 'repository', 'origine'],
  '--rivoluzione': [
    ...TEMA,
    ...DISEGNO,
    'dignita',
    'antiscia',
    'rivoluzione',
    'anno',
    'on',
    'presenza-lat',
    'presenza-lon',
    'presenza-tz',
    'solare-lat',
    'solare-lon',
    'solare-tz',
    'scuola',
    'direzioni-al',
    'lettura',
    'repository',
    'origine',
  ],
  '--direzioni': [...TEMA, 'direzioni', 'arco', 'scuola', 'anno'],
  '--sinastria': [
    ...TEMA,
    ...DISEGNO,
    'dentro',
    'sinastria',
    ...PARTNER,
    'orbita-maggiori',
    'orbita-luminari',
    'orbita-minori',
  ],
  '--composito': [
    ...TEMA,
    ...DISEGNO,
    'composito',
    ...PARTNER,
    'residenza-lat',
  ],
  '--davison': [...TEMA, ...DISEGNO, 'davison', ...PARTNER],
  // Il prompt di una relazione porta le tre scuole insieme, come la pagina:
  // legge le opzioni di tutte e tre, da qualunque delle tre lo si chieda.
  '--lettura di una relazione': [
    ...TEMA,
    'sinastria',
    'composito',
    'davison',
    ...PARTNER,
    'orbita-maggiori',
    'orbita-luminari',
    'orbita-minori',
    'residenza-lat',
    'lettura',
    'repository',
    'origine',
  ],
  '--secondarie': [...TEMA, 'secondarie', 'on', 'at'],
  '--progressioni': [...TEMA, 'progressioni', 'on', 'at'],
  '--profezioni': [...TEMA, 'profezioni', 'dirette', 'on', 'at'],
  '--attivi': [...TEMA, ...ARCO, 'attivi', 'transit-tz', 'lettura', 'repository', 'origine'],
  '--sky': [...ISTANTE, ...DISEGNO, 'sky', 'lat', 'lon', 'houses', 'minor', 'orbite', 'zodiaco', 'ayanamsa', 'dignita', 'antiscia'],
  '--sky --passages': [...ARCO, 'sky', 'passages', 'tz', 'minor'],
  '--sky --events': [...ARCO, 'sky', 'events', 'tz', 'zodiaco', 'ayanamsa'],
  '--sky --corso': [...ISTANTE, 'sky', 'corso'],
  '--oraria': [...ISTANTE, ...DISEGNO, 'oraria', 'derivata', 'lat', 'lon', 'figura', 'linea', 'ruota'],
  '--elezione': ['elezione', 'from', 'to', 'tz', 'lat', 'lon', 'reggitori', 'senza-vuoti'],
  '--faccenda': [
    ...NASCITA,
    'faccenda',
    'from',
    'to',
    'presenza-lat',
    'presenza-lon',
    'presenza-tz',
    'dalle',
    'alle',
    'casa',
    'pianeta',
    'durata',
  ],
} as const satisfies Record<string, readonly string[]>;

export type Comando = keyof typeof COMANDI;

/** Valgono per tutti. Le vediche hanno i loro controlli, e restano come sono. */
const OVUNQUE: ReadonlySet<string> = new Set([...OPZIONI_VEDICHE, 'json', 'ephe', 'help', 'version']);

/** I comandi che leggono un'opzione, per dire dove va a chi l'ha scritta altrove. */
export function comandiCheLeggono(nome: string): string[] {
  return Object.entries(COMANDI)
    .filter(([comando, lette]) => /^--\S+$/.test(comando) && (lette as readonly string[]).includes(nome))
    .map(([comando]) => comando);
}

/** `true` se l'opzione è stata scritta: una casella spenta vale `false`. */
function scritta(valore: string | boolean | undefined): boolean {
  return valore !== undefined && valore !== false;
}

/** Le opzioni scritte che il comando non legge, dette in una riga; niente, se non ce ne sono. */
export function opzioniEstranee(
  values: Readonly<Record<string, string | boolean | undefined>>,
  comando: Comando,
): string | undefined {
  const lette: readonly string[] = COMANDI[comando];
  const estranee = Object.keys(values).filter(
    (nome) => scritta(values[nome]) && !OVUNQUE.has(nome) && !lette.includes(nome),
  );
  if (estranee.length === 0) return undefined;

  const dove = comando === '' ? 'con il solo tema natale' : `con ${comando}`;
  const suggerimenti: string[] = [];
  const c = (...nomi: string[]): boolean => nomi.some((nome) => estranee.includes(nome));
  if (c('date', 'time') && lette.includes('on')) suggerimenti.push("l'istante si indica con --on e --at");
  if (c('date', 'time', 'on', 'at') && lette.includes('from')) suggerimenti.push("l'arco si indica con --from e --to");
  if (c('from', 'to', 'moon') && comando === '') suggerimenti.push('aggiungi --passages oppure --attivi');
  if (c('svg', 'png')) suggerimenti.push('questo comando non ha un disegno');
  if (comando === '--oraria' && c('houses', 'zodiaco', 'orbite', 'dignita')) {
    suggerimenti.push("l'oraria è quella di Lilly, che ha le sue case, lo zodiaco tropicale e le sue orbite");
  }
  return (
    `${estranee.map((nome) => `--${nome}`).join(', ')}: ${estranee.length === 1 ? 'non vale' : 'non valgono'} ${dove}` +
    `${suggerimenti.length > 0 ? `; ${suggerimenti.join('; ')}` : ''}.`
  );
}

/** La prima opzione scritta senza un valore: `--time ""` darebbe un tema senza ora, `--lat " "` l'equatore. */
export function opzioneVuota(values: Readonly<Record<string, string | boolean | undefined>>): string | undefined {
  return Object.keys(values).find((nome) => {
    const valore = values[nome];
    return typeof valore === 'string' && valore.trim() === '';
  });
}

const COORDINATE: ReadonlySet<string> = new Set([
  '--lat',
  '--lon',
  '--transit-lat',
  '--transit-lon',
  '--presenza-lat',
  '--presenza-lon',
  '--solare-lat',
  '--solare-lon',
  '--partner-lat',
  '--partner-lon',
  '--residenza-lat',
]);

/**
 * Attacca una coordinata negativa alla sua opzione: `parseArgs` prende `-74`
 * di `--lon -74` per un'opzione breve, e rifiuta ogni luogo a Ovest o a Sud.
 */
export function coordinateNegative(argv: readonly string[]): string[] {
  const esito: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const nome = argv[i]!;
    const valore = argv[i + 1];
    if (COORDINATE.has(nome) && valore !== undefined && /^-\.?\d/.test(valore)) {
      esito.push(`${nome}=${valore}`);
      i += 1;
    } else {
      esito.push(nome);
    }
  }
  return esito;
}

/** Il messaggio di un errore di `parseArgs`, in italiano; niente, se è un altro errore. */
export function erroreDiParse(error: unknown): string | undefined {
  if (!(error instanceof Error) || !('code' in error)) return undefined;
  const nome = /--?[\w-]+/.exec(error.message)?.[0] ?? '';
  switch (error.code) {
    case 'ERR_PARSE_ARGS_UNKNOWN_OPTION':
      return `Opzione sconosciuta: ${nome}.`;
    case 'ERR_PARSE_ARGS_INVALID_OPTION_VALUE':
      return `${nome}: il valore manca, oppure c'è e non va messo. Uno che comincia con un trattino si scrive attaccato: ${nome}=-1.`;
    case 'ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL':
      return `Argomento inatteso: ${/'([^']*)'/.exec(error.message)?.[1] ?? ''}. Ogni valore segue la sua opzione.`;
    default:
      return undefined;
  }
}
