import { computeNatalChart } from '@dodicisegni/core';
import { figuraNatale } from '@dodicisegni/ruota';
import { error } from '@sveltejs/kit';
import { readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { isHttpError } from '#lib/server/place.js';
import { figuraResponse } from '#lib/server/wheel-response.js';
import { readWheelOptions } from '#lib/server/wheel.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/chart/figura?date=1968-03-12&time=14:30&locationId=3172394`
 *
 * Il tema natale nella figura quadrata di Lilly (Christian Astrology, 1647,
 * p. 33; le natività alle pp. 500 e 742). Nel cartiglio giorno, ora,
 * latitudine e signori del giorno e dell'ora: il corso della Luna nelle
 * natività Lilly non lo scrive. I trans-saturniani non ci sono.
 *
 * Gli stessi parametri di `/api/chart`, con la scuola di Lilly: `dignitySchool`
 * si può omettere, un'altra scuola è un errore, e così lo zodiaco siderale.
 * Senza `houseSystem` le case sono quelle di Regiomontano, le sue. `time` è
 * obbligatorio: senza non ci sono case. In più `format`, `theme`, `width` e
 * `background`, come sulla ruota (`/api/chart/wheel`).
 *
 * Un disegno non porta le avvertenze del calcolo: chi lo mostra dovrebbe aver
 * chiesto anche `/api/chart`.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const { birth } = readBirth(url.searchParams);
    const options = readChartOptions(url.searchParams);
    const disegno = readWheelOptions(url.searchParams);
    if (options.dignitySchool && options.dignitySchool !== 'lilly') {
      throw error(400, "La figura è di Lilly: non si disegna con un'altra scuola.", {
        code: 'SCUOLA_DIGNITA_NON_VALIDA',
      });
    }
    if (!birth.time) {
      throw error(400, "La figura di Lilly è fatta di case, e senza l'ora di nascita non ce ne sono.", {
        code: 'ORA_NON_VALIDA',
      });
    }
    const chart = computeNatalChart(birth, {
      ...options,
      houseSystem: options.houseSystem ?? 'regiomontano',
      dignitySchool: 'lilly',
    });

    setHeaders({ 'cache-control': 'private, max-age=86400' });

    return figuraResponse(figuraNatale(chart), disegno);
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
