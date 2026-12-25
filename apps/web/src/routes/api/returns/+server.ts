import {
  computeNatalChart,
  computeReturn,
  currentMoment,
  formatReturnCompact,
  giornoDelleProfezioni,
  type ReturnRequest,
} from '@dodicisegni/core';
import { error } from '@sveltejs/kit';
import { placeLabel, readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { readFormat, testo } from '#lib/server/formato.js';
import { isHttpError, LUOGO_RITORNO, LUOGO_SOLARE, resolveOptionalPlace } from '#lib/server/place.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/returns?date=1968-03-12&time=14:30&locationId=3172394&kind=solare&year=2027`
 *
 * La rivoluzione: l'istante in cui il Sole (`kind=solare`, Lilly, *Christian
 * Astrology*, cap. CLXXII) o la Luna (`kind=lunare`, Morin, *Astrologia
 * Gallica* XXIII.9) tornano alla longitudine natale tropicale, al secondo, e
 * la figura eretta in quell'istante. I parametri della nascita e delle opzioni
 * sono quelli di `/api/chart`, `dignitySchool` compreso. Senza `houseSystem`
 * il tema e la rivoluzione sono domificati con `regiomontano`, il sistema di
 * Lilly e di Morin (p. 663), non con Placidus come `/api/chart`: le due figure
 * si confrontano casa per casa, e vanno con lo stesso sistema.
 *
 * Con `zodiac=siderale` la solare e la lunare sono di Bradley (*Solar and
 * Lunar Returns*, 1948, cap. 2): il ritorno alla longitudine siderale, tema e
 * figura in `fagan-bradley`, che è il default qui e l'unico `ayanamsa`
 * ammesso (un altro è un `AYANAMSA_NON_VALIDO`), e senza `houseSystem` in
 * `campano`, il sistema di Bradley (p. 21). Niente aggiunte di Lilly né
 * `returnSchool` (`ZODIACO_NON_TROPICALE`), niente `dignitySchool`.
 *
 * - `kind`: `solare` oppure `lunare`, obbligatorio.
 * - `year`: con la solare, l'anno del ritorno, dopo quello di nascita. Omesso,
 *   l'anno corrente.
 * - `from`: con la lunare, il giorno `YYYY-MM-DD` dalla cui mezzanotte (nel
 *   fuso della figura) si cerca il primo ritorno. Omesso, oggi.
 * - il luogo dove il nativo si trova al ritorno, la convenzione di Morin
 *   (XXIII.4): `returnLocationId`, oppure `returnLatitude`, `returnLongitude`
 *   e `returnTimezone` insieme. Omesso, la figura è eretta nel luogo di
 *   nascita; `return.place.convention` dice quale dei due, con la fonte.
 * - `returnSchool`: la scuola delle aggiunte, `lilly` (default) oppure
 *   `morin`. Con `morin`, alla solare e alla lunare il confronto col radix del
 *   libro XXIII di Morin (`return.morin`: la sua Fortuna, gli angoli, i pianeti
 *   della rivoluzione nelle case del radix, i luoghi radicali nelle case della
 *   rivoluzione, le cuspidi incrociate, i luoghi o aspetti radicali più vicini
 *   (`nearest`), in `contacts` tutti quelli completi negli orbi di virtù, XVI, p.
 *   367, e, in `minors`, i semisestili e quinconci radicali entro 2°, XVI, pp.
 *   352-353 e 367-368, i dispositori; `principalPlaces`: sui cinque luoghi principali delle due
 *   figure i signori del domicilio, dell'esaltazione e della triplicità di
 *   Morin, XV.7, gli aspetti che ricevono (`aspects`, negli orbi di XVI, p. 367) e i peregrini; `celestialStates`: nelle due figure il moto
 *   dei sette in gradi al giorno, la combustione coi termini di Morin, XVI, p.
 *   379, e l'orientalità), e niente di Lilly. Solo con l'ora di nascita.
 * - `directionsOn`, solo con `returnSchool=morin`: un giorno `YYYY-MM-DD`
 *   dentro la rivoluzione, nel fuso della figura, con `directionsTime` (`HH:mm`,
 *   facoltativa). Aggiunge `return.morin.directions`: i luoghi raggiunti dai
 *   significatori della rivoluzione e le direzioni che si compiono quel giorno
 *   (libro XXIII, capp. XV-XVI).
 *
 * - il luogo della solare in corso, solo con la lunare e `returnSchool=morin`:
 *   `solarLocationId`, oppure `solarLatitude`, `solarLongitude` e
 *   `solarTimezone`. Per Morin la lunare si giudica con la solare che ha aperto
 *   l'anno (XXIII.9, p. 634), eretta dove il nativo si trovava allora. La
 *   risposta porta `return.solarInForce`: anno, giorno e, col luogo, la figura;
 *   senza, un avviso dice che manca.
 *
 * Senza l'ora di nascita l'istante è incerto di circa dodici ore: la figura
 * ha i corpi e nessuna casa, e le avvertenze lo dicono. La solare porta anche
 * la Parte di Fortuna di Lilly, i signori del radix nelle case della rivoluzione e gli
 * archi dei sette dai luoghi radicali; la lunare no, perché è di Morin.
 *
 * Risponde con il tema natale **e** la rivoluzione; la solare tropicale porta
 * anche `profectionDate`, il giorno da dare a `/api/profections` per l'anno che
 * apre, nel fuso di nascita. Con `format=compact` la
 * tabella di testo che il server MCP dà ai suoi agenti, `text/plain`.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const parameters = url.searchParams;
    const formato = readFormat(parameters);
    const { birth, place } = readBirth(parameters);
    const options = readChartOptions(parameters);
    if (options.zodiac === 'siderale') {
      // La siderale è di Bradley, che conta solo da Fagan/Bradley e domifica in Campano.
      options.ayanamsa ??= 'fagan-bradley';
      options.houseSystem ??= 'campano';
    }
    options.houseSystem ??= 'regiomontano';
    const chart = computeNatalChart(birth, options);

    const kind = parameters.get('kind');
    if (kind !== 'solare' && kind !== 'lunare') {
      throw error(400, 'Parametro "kind" mancante o non valido: attesi "solare" oppure "lunare".', {
        code: 'RIVOLUZIONE_NON_VALIDA',
      });
    }

    const returnPlace = resolveOptionalPlace(parameters, LUOGO_RITORNO);
    const returnTimezone = parameters.get('returnTimezone');
    if (returnTimezone && !returnPlace) {
      throw error(400, '"returnTimezone" vuole anche "returnLatitude" e "returnLongitude".', {
        code: 'LUOGO_INCOMPLETO',
      });
    }
    const request: ReturnRequest = { kind };
    const school = parameters.get('returnSchool');
    if (school !== null && school !== 'lilly' && school !== 'morin') {
      throw error(400, `Scuola "${school}" non valida: attese "lilly" oppure "morin".`, {
        code: 'PARAMETRO_NON_VALIDO',
      });
    }
    // Anche `lilly` scritto per esteso: con la siderale il motore lo rifiuta.
    if (school !== null) request.school = school;
    if (returnPlace) {
      const timezone = returnPlace.timezone ?? returnTimezone;
      if (!timezone) {
        throw error(
          400,
          'Il luogo del ritorno vuole il suo fuso: "returnTimezone" accanto alle coordinate, oppure "returnLocationId".',
          { code: 'LUOGO_INCOMPLETO' },
        );
      }
      request.place = { latitude: returnPlace.latitude, longitude: returnPlace.longitude, timezone };
    }
    const timezone = request.place?.timezone ?? birth.timezone;

    const year = parameters.get('year');
    const from = parameters.get('from');
    if (kind === 'solare') {
      if (from) {
        throw error(400, '"from" vale per la rivoluzione lunare: la solare si chiede con "year".', {
          code: 'PARAMETRO_NON_VALIDO',
        });
      }
      if (year !== null && !/^\d{1,4}$/.test(year)) {
        throw error(400, `Anno "${year}" non valido: atteso un numero, es. 2027.`, { code: 'DATA_NON_VALIDA' });
      }
      request.year = Number(year ?? currentMoment(timezone).date.slice(0, 4));
    } else {
      if (year) {
        throw error(400, '"year" vale per la rivoluzione solare: la lunare si cerca da un giorno, con "from".', {
          code: 'PARAMETRO_NON_VALIDO',
        });
      }
      request.from = from ?? currentMoment(timezone).date;
    }

    const solarPlace = resolveOptionalPlace(parameters, LUOGO_SOLARE);
    if (solarPlace) {
      const suo = solarPlace.timezone ?? parameters.get('solarTimezone');
      if (!suo) {
        throw error(400, 'Il luogo della solare vuole il suo fuso: "solarTimezone", oppure "solarLocationId".', {
          code: 'LUOGO_INCOMPLETO',
        });
      }
      if (kind !== 'lunare' || school !== 'morin') {
        throw error(400, 'Il luogo della solare in corso vale con "kind=lunare" e "returnSchool=morin".', {
          code: 'PARAMETRO_NON_VALIDO',
        });
      }
      request.solarPlace = { latitude: solarPlace.latitude, longitude: solarPlace.longitude, timezone: suo };
    }

    const giorno = parameters.get('directionsOn');
    const ora = parameters.get('directionsTime');
    if (giorno !== null) {
      if (school !== 'morin') {
        throw error(400, '"directionsOn" vale con "returnSchool=morin": le direzioni di una rivoluzione sono di Morin.', {
          code: 'PARAMETRO_NON_VALIDO',
        });
      }
      request.directionsAt = { date: giorno, ...(ora !== null ? { time: ora } : {}), timezone };
    } else if (ora !== null) {
      throw error(400, '"directionsTime" va con "directionsOn".', { code: 'PARAMETRO_NON_VALIDO' });
    }

    const ret = computeReturn(chart, request, options);

    // Come i transiti: un anno o un giorno indicati danno una risposta che è
    // funzione dei parametri; «adesso» cambia a mezzanotte.
    const explicit = kind === 'solare' ? year !== null : from !== null;
    setHeaders({ 'cache-control': explicit ? 'private, max-age=86400' : 'no-store' });

    if (formato === 'compact') {
      return testo(
        formatReturnCompact(chart, ret),
        place.label && `Luogo di nascita: ${place.label}`,
        returnPlace?.label && `Luogo del ritorno: ${returnPlace.label}`,
      );
    }
    return Response.json({
      chart,
      return: ret,
      ...(kind === 'solare' && ret.chart.zodiac === 'tropicale'
        ? { profectionDate: giornoDelleProfezioni(chart, ret) }
        : {}),
      place: placeLabel(place),
      returnPlace: placeLabel(returnPlace),
    });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
