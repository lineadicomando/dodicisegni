import { computeHoraryLilly, type HoraryLilly, type HoraryQuestion } from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { resolveSkyMoment } from '#lib/server/moment.js';
import { resolvePlace } from '#lib/server/place.js';

/**
 * Il tema orario che i parametri chiedono, per la rotta dei dati e per quella
 * del disegno: due letture dello stesso indirizzo darebbero prima o poi due
 * figure diverse.
 */
export function computeHoraryFrom(parameters: URLSearchParams): {
  horary: HoraryLilly;
  place: ReturnType<typeof resolvePlace>;
  explicit: boolean;
} {
  const place = resolvePlace(parameters);
  const { moment, explicit } = resolveSkyMoment(parameters, place.timezone);
  if (explicit && !moment.time) {
    throw error(400, "Con date va indicato anche time: senza l'ora la figura non ha case.", {
      code: 'ORA_NON_VALIDA',
    });
  }

  const question: HoraryQuestion = { house: readHouse(parameters, 'house', true)! };
  const derivedFrom = readHouse(parameters, 'derivedFrom', false);
  if (derivedFrom !== undefined) question.derivedFrom = derivedFrom;

  const horary = computeHoraryLilly(moment, { latitude: place.latitude, longitude: place.longitude }, { question });
  return { horary, place, explicit };
}

/** Una casa, 1-12, o l'errore che dice quale parametro è sbagliato. */
function readHouse(parameters: URLSearchParams, name: string, required: boolean): number | undefined {
  const raw = parameters.get(name);
  if (raw === null || raw === '') {
    if (!required) return undefined;
    throw error(400, `Manca "${name}": la casa del quesito, da 1 a 12, scelta dalla domanda.`, {
      code: 'CASA_NON_VALIDA',
    });
  }
  const house = Number(raw);
  if (!Number.isInteger(house) || house < 1 || house > 12) {
    throw error(400, `"${name}" deve essere una casa da 1 a 12, non "${raw}".`, { code: 'CASA_NON_VALIDA' });
  }
  return house;
}
