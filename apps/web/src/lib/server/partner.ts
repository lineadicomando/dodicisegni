import { computeNatalChart, type BirthData, type ChartOptions, type LocalClock, type NatalChart } from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { LUOGO_PARTNER, resolveOptionalPlace } from './place';

/**
 * La seconda nascita di `/api/synastry` e `/api/composite`: `partnerDate`,
 * `partnerTime` (facoltativa), `partnerClock`, e `partnerLocationId` oppure
 * `partnerLatitude`, `partnerLongitude` e `partnerTimezone`. Calcolata con le
 * stesse opzioni della prima.
 */
export function readPartner(parameters: URLSearchParams, options: ChartOptions): { chart: NatalChart; label?: string } {
  const partnerDate = parameters.get('partnerDate');
  if (!partnerDate) {
    throw error(400, 'Parametro "partnerDate" mancante: servono due nascite.', { code: 'DATA_MANCANTE' });
  }
  const luogo = resolveOptionalPlace(parameters, LUOGO_PARTNER);
  if (!luogo) {
    throw error(400, 'Il luogo della seconda nascita manca: "partnerLocationId" oppure le sue coordinate.', {
      code: 'LUOGO_MANCANTE',
    });
  }
  const fuso = luogo.timezone ?? parameters.get('partnerTimezone');
  if (!fuso) {
    throw error(400, 'Il luogo della seconda nascita vuole il suo fuso: "partnerTimezone" accanto alle coordinate.', {
      code: 'LUOGO_INCOMPLETO',
    });
  }
  const partner: BirthData = { date: partnerDate, latitude: luogo.latitude, longitude: luogo.longitude, timezone: fuso };
  const ora = parameters.get('partnerTime');
  if (ora) partner.time = ora;
  const orologio = parameters.get('partnerClock');
  if (orologio) partner.clock = orologio as LocalClock;
  return { chart: computeNatalChart(partner, options), ...(luogo.label ? { label: luogo.label } : {}) };
}

/**
 * Le orbite di Davison chieste da chi consulta: `orbMajor`, `orbLuminaryBonus`,
 * `orbMinor`. Le leggono i dati della sinastria e la sua bi-ruota, che devono
 * tirare le stesse linee.
 */
export function readSynastryOrbs(parameters: URLSearchParams): Partial<Record<'major' | 'luminaryBonus' | 'minor', number>> {
  const orbs: Partial<Record<'major' | 'luminaryBonus' | 'minor', number>> = {};
  for (const [chiave, nome] of [
    ['major', 'orbMajor'],
    ['luminaryBonus', 'orbLuminaryBonus'],
    ['minor', 'orbMinor'],
  ] as const) {
    const grezzo = parameters.get(nome);
    if (grezzo === null || grezzo === '') continue;
    const numero = Number(grezzo);
    if (!Number.isFinite(numero)) {
      throw error(400, `Valore di "${nome}" non valido: atteso un numero di gradi.`, { code: 'ORBITE_NON_VALIDE' });
    }
    orbs[chiave] = numero;
  }
  return orbs;
}
