import { normalizeName, openDatabase } from './database.js';
import { GeoError, type LocaleCode, type Location, type SearchOptions } from './types.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const DEFAULT_LANG: LocaleCode = 'it';
/** U+10FFFF: in UTF-8 viene dopo qualunque altro carattere. */
const ULTIMO_CARATTERE = '\u{10FFFF}';

interface LocationRow {
  id: number;
  name: string;
  country_code: string;
  country: string;
  region: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
  population: number;
  exact: number;
}

/**
 * Espressioni di selezione dei nomi nella lingua richiesta.
 *
 * Con `it` si preferisce la variante italiana e si ricade sull'inglese quando
 * manca: i centri minori raramente hanno un esonimo, e mostrare un campo vuoto
 * sarebbe peggio del nome internazionale.
 */
function nameColumns(lang: LocaleCode): string {
  if (lang === 'en') {
    return 'l.name_en AS name, l.country_en AS country, l.region_en AS region';
  }
  return `COALESCE(l.name_it, l.name_en) AS name,
          COALESCE(l.country_it, l.country_en) AS country,
          COALESCE(l.region_it, l.region_en) AS region`;
}

/**
 * Cerca località per nome, restituendo i candidati ordinati per rilevanza.
 *
 * La disambiguazione è **esplicita**: la funzione non sceglie per te fra le
 * decine di "Roma" del mondo, restituisce l'elenco. È la premessa per l'uso
 * da agente — indovinare qui produce temi natali sbagliati in silenzio.
 *
 * La ricerca avviene su tutti i nomi conosciuti del luogo, in qualunque
 * lingua, indipendentemente da `lang`: si può cercare "Munich" e ricevere
 * "Monaco di Baviera".
 *
 * Ordinamento: prima le corrispondenze esatte, poi per popolazione decrescente.
 */
export function searchLocations(query: string, options: SearchOptions = {}): Location[] {
  const normalized = normalizeName(query);
  if (normalized.length === 0) {
    throw new GeoError('QUERY_VUOTA', 'La stringa di ricerca è vuota.');
  }

  const limit = Math.min(Math.max(options.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
  const database = openDatabase(options.databasePath);

  // Il prefisso si cerca come intervallo e non con LIKE: `search_name` è già
  // normalizzato, e l'intervallo usa `idx_location_names_search`, che LIKE
  // non può usare perché l'indice ha la collazione binaria. Con LIKE ogni
  // battuta scorreva 1,2 milioni di nomi, una cinquantina di millisecondi
  // sull'event loop; così «rom» ne costa meno di uno. Gli stessi risultati,
  // nello stesso ordine: misurato il 14 novembre 2026 su venti query.
  //
  // L'estremo alto è il prefisso seguito dall'ultimo carattere di Unicode:
  // nella collazione binaria ogni nome che comincia col prefisso sta sotto.
  // I metacaratteri di LIKE qui sono testo come il resto, senza escape.
  const conditions = ['n.search_name >= ?', 'n.search_name < ?'];
  const parameters: (string | number)[] = [normalized, `${normalized}${ULTIMO_CARATTERE}`];

  if (options.countryCode) {
    conditions.push('l.country_code = ?');
    parameters.push(options.countryCode.toUpperCase());
  }

  // `MAX(...)` sul flag di corrispondenza esatta: una località può avere più
  // nomi alternativi, ci interessa il migliore fra questi.
  const statement = database.prepare(`
    SELECT l.id, ${nameColumns(options.lang ?? DEFAULT_LANG)},
           l.country_code, l.latitude, l.longitude, l.timezone, l.population,
           MAX(CASE WHEN n.search_name = ? THEN 1 ELSE 0 END) AS exact
    FROM location_names n
    JOIN locations l ON l.id = n.location_id
    WHERE ${conditions.join(' AND ')}
    GROUP BY l.id
    ORDER BY exact DESC, l.population DESC, name ASC
    LIMIT ?
  `);

  const rows = statement.all(normalized, ...parameters, limit) as unknown as LocationRow[];
  return rows.map(toLocation);
}

/** Restituisce una località dal suo identificatore GeoNames. */
export function getLocation(id: number, options: SearchOptions = {}): Location | undefined {
  const database = openDatabase(options.databasePath);
  const row = database
    .prepare(
      `SELECT l.id, ${nameColumns(options.lang ?? DEFAULT_LANG)},
              l.country_code, l.latitude, l.longitude, l.timezone, l.population, 1 AS exact
       FROM locations l WHERE l.id = ?`,
    )
    .get(id) as unknown as LocationRow | undefined;
  return row ? toLocation(row) : undefined;
}

/** Oltre questa distanza una località non è più «vicina»: in mare aperto non se ne propone nessuna. */
const RAGGIO_KM = 50;
const KM_PER_GRADO = 111.2;

/**
 * Le località intorno a un punto, dalla più vicina, entro cinquanta chilometri.
 *
 * Come `searchLocations` non sceglie: nelle città grandi il dataset ha anche i
 * quartieri, e il più vicino può non essere il luogo che la persona nominerebbe.
 */
export function nearbyLocations(
  latitude: number,
  longitude: number,
  options: Pick<SearchOptions, 'limit' | 'lang' | 'databasePath'> = {},
): Location[] {
  if (!(Math.abs(latitude) <= 90) || !(Math.abs(longitude) <= 180)) {
    throw new GeoError('COORDINATE_NON_VALIDE', 'La latitudine va da -90 a 90, la longitudine da -180 a 180.');
  }
  const limit = Math.min(Math.max(options.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
  const database = openDatabase(options.databasePath);

  // Prima un riquadro, che SQLite confronta da sé; poi la distanza vera. In
  // longitudine si allarga coi paralleli, e passa per l'antimeridiano.
  const altezza = RAGGIO_KM / KM_PER_GRADO;
  const coseno = Math.cos((Math.min(Math.abs(latitude) + altezza, 90) * Math.PI) / 180);
  const larghezza = Math.min(180, altezza / Math.max(coseno, 1e-6));
  const rows = database
    .prepare(
      `SELECT l.id, ${nameColumns(options.lang ?? DEFAULT_LANG)},
              l.country_code, l.latitude, l.longitude, l.timezone, l.population, 1 AS exact
       FROM locations l
       WHERE l.latitude BETWEEN ? AND ?
         AND (ABS(l.longitude - ?) <= ? OR ABS(l.longitude - ?) >= ?)`,
    )
    .all(
      latitude - altezza,
      latitude + altezza,
      longitude,
      larghezza,
      longitude,
      360 - larghezza,
    ) as unknown as LocationRow[];

  return rows
    .map((row) => ({ row, km: distanzaKm(latitude, longitude, row.latitude, row.longitude) }))
    .filter(({ km }) => km <= RAGGIO_KM)
    .sort((a, b) => a.km - b.km || b.row.population - a.row.population)
    .slice(0, limit)
    .map(({ row }) => toLocation(row));
}

/** Distanza sul cerchio massimo (formula dell'emisenoverso). */
function distanzaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return ((2 * 180) / Math.PI) * KM_PER_GRADO * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Metadati dell'importazione: versione del dataset, data, numero di località. */
export function databaseInfo(options: SearchOptions = {}): Record<string, string> {
  const database = openDatabase(options.databasePath);
  const rows = database.prepare('SELECT key, value FROM metadata').all() as unknown as {
    key: string;
    value: string;
  }[];
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

function toLocation(row: LocationRow): Location {
  const location: Location = {
    id: row.id,
    name: row.name,
    countryCode: row.country_code,
    country: row.country,
    latitude: row.latitude,
    longitude: row.longitude,
    timezone: row.timezone,
    population: row.population,
  };
  if (row.region) location.region = row.region;
  return location;
}

