import type { RequestEvent } from '@sveltejs/kit';
import type { NatalChart, ReturnChart } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { GET } from '../../routes/api/returns/+server';

/** Chiama la rotta come farebbe SvelteKit, e tiene le intestazioni che fissa. */
function chiama(query: string): { risposta: Response; intestazioni: Record<string, string> } {
  const intestazioni: Record<string, string> = {};
  const event = {
    url: new URL(`http://localhost/api/returns?${query}`),
    setHeaders: (h: Record<string, string>) => Object.assign(intestazioni, h),
  } as unknown as RequestEvent;
  return { risposta: GET(event as never) as Response, intestazioni };
}

function errore(query: string): unknown {
  try {
    chiama(query);
  } catch (sollevato) {
    return sollevato;
  }
  return undefined;
}

const NATO = 'date=1985-09-20&time=08:40&timezone=Europe/Rome&latitude=45.0703&longitude=7.6869';

describe('/api/returns', () => {
  it('nel siderale dà la rivoluzione di Bradley, in Fagan/Bradley e Campano', async () => {
    const corpo = (await chiama(`${NATO}&kind=solare&year=2026&zodiac=siderale`).risposta.json()) as {
      chart: NatalChart;
      return: ReturnChart;
    };
    expect(corpo.chart.ayanamsa?.id).toBe('fagan-bradley');
    expect(corpo.chart.houseSystem).toBe('campano');
    expect(corpo.return.chart.ayanamsa?.id).toBe('fagan-bradley');
    expect(corpo.return.chart.houseSystem).toBe('campano');
    expect(corpo.return.source).toMatch(/Bradley/);
    expect(corpo.return.lillyPartOfFortune).toBeUndefined();
    // Più tardi della tropicale: 1985-2026, circa 34 minuti d'arco di precessione.
    const tropicale = (await chiama(`${NATO}&kind=solare&year=2026`).risposta.json()) as { return: ReturnChart };
    const giorni = corpo.return.chart.time.julianDayUT - tropicale.return.chart.time.julianDayUT;
    expect(giorni).toBeGreaterThan(0.5);
    expect(giorni).toBeLessThan(0.7);
  });

  it('dà il tema e la rivoluzione solare, eretta nel luogo di nascita', async () => {
    const { risposta, intestazioni } = chiama(`${NATO}&kind=solare&year=2026`);
    const corpo = (await risposta.json()) as { chart: NatalChart; return: ReturnChart };

    expect(corpo.chart.input.date).toBe('1985-09-20');
    expect(corpo.return.kind).toBe('solare');
    expect(corpo.return.request).toEqual({ year: 2026 });
    expect(corpo.return.place.convention).toBe('nascita');
    expect(corpo.return.chart.input.date).toMatch(/^2026-09-2\d$/);
    expect(corpo.return.lillyPartOfFortune).toBeDefined();
    expect(intestazioni['cache-control']).toBe('private, max-age=86400');
  });

  it("dà il giorno per le profezioni dell'anno nel fuso di nascita, non in quello del ritorno", async () => {
    const auckland = 'date=1980-05-10&time=08:00&timezone=Pacific/Auckland&latitude=-36.85&longitude=174.76';
    const losAngeles = 'returnLatitude=34.05&returnLongitude=-118.24&returnTimezone=America/Los_Angeles';
    const corpo = (await chiama(`${auckland}&${losAngeles}&kind=solare&year=1990`).risposta.json()) as {
      return: ReturnChart;
      profectionDate?: string;
    };
    // Il ritorno è il 9 maggio a Los Angeles e il 10 ad Auckland: il giorno dopo è l'11.
    expect(corpo.return.chart.input.date).toBe('1990-05-09');
    expect(corpo.profectionDate).toBe('1990-05-11');

    const lunare = (await chiama(`${NATO}&kind=lunare&from=2026-07-01`).risposta.json()) as object;
    expect(lunare).not.toHaveProperty('profectionDate');
  });

  it('domifica tema e rivoluzione con Regiomontano, se non si chiede altro', async () => {
    const senza = (await chiama(`${NATO}&kind=lunare&from=2026-07-01`).risposta.json()) as {
      chart: NatalChart;
      return: ReturnChart;
    };
    expect(senza.chart.houseSystem).toBe('regiomontano');
    expect(senza.return.chart.houseSystem).toBe('regiomontano');

    const placido = (await chiama(`${NATO}&kind=lunare&from=2026-07-01&houseSystem=placidus`).risposta.json()) as {
      chart: NatalChart;
      return: ReturnChart;
    };
    expect(placido.chart.houseSystem).toBe('placidus');
    expect(placido.return.chart.houseSystem).toBe('placidus');
  });

  it('erige la lunare dove il nativo si trova, col fuso che gli si dà', async () => {
    const { risposta } = chiama(
      `${NATO}&kind=lunare&from=2026-07-01&returnLatitude=-33.9&returnLongitude=-70.6&returnTimezone=America/Santiago`,
    );
    const corpo = (await risposta.json()) as { return: ReturnChart };

    expect(corpo.return.place).toMatchObject({ convention: 'presenza', latitude: -33.9, timezone: 'America/Santiago' });
    expect(corpo.return.chart.input.timezone).toBe('America/Santiago');
    expect(corpo.return.planetReturns).toBeUndefined();
  });

  it('con returnSchool=morin dà il confronto di Morin, alla solare e alla lunare, e niente di Lilly', async () => {
    const solare = (await chiama(`${NATO}&kind=solare&year=2026&returnSchool=morin`).risposta.json()) as {
      return: ReturnChart;
    };
    expect(solare.return.morin?.planets).toHaveLength(7);
    expect(solare.return.lillyPartOfFortune).toBeUndefined();
    const lunare = (await chiama(`${NATO}&kind=lunare&from=2026-07-01&returnSchool=morin`).risposta.json()) as {
      return: ReturnChart;
    };
    expect(lunare.return.morin?.partOfFortune.source).toContain('Morin');
    const compatta = await chiama(`${NATO}&kind=solare&year=2026&returnSchool=morin&format=compact`).risposta.text();
    const conSolare = (await chiama(
      `${NATO}&kind=lunare&from=2026-07-01&returnSchool=morin&solarLatitude=41.9&solarLongitude=12.5&solarTimezone=Europe/Rome`,
    ).risposta.json()) as { return: ReturnChart };
    expect(conSolare.return.solarInForce?.return?.kind).toBe('solare');
    const giorno = await chiama(
      `${NATO}&kind=solare&year=2026&returnSchool=morin&directionsOn=2026-12-25&directionsTime=12:00&format=compact`,
    ).risposta.text();
    expect(giorno).toContain('Al 2026-12-25 12:00');
    expect(compatta).toContain('IL CONFRONTO DI MORIN');
    expect(compatta).not.toContain('FORTUNA DI LILLY');
  });

  it('senza anno né giorno calcola il presente e non si fa conservare', () => {
    const { intestazioni } = chiama(`${NATO}&kind=solare`);
    expect(intestazioni['cache-control']).toBe('no-store');
    expect(chiama(`${NATO}&kind=lunare`).intestazioni['cache-control']).toBe('no-store');
  });

  it.each([
    ['', 'RIVOLUZIONE_NON_VALIDA'],
    ['&kind=mensile', 'RIVOLUZIONE_NON_VALIDA'],
    ['&kind=solare&from=2026-01-01', 'PARAMETRO_NON_VALIDO'],
    ['&kind=lunare&year=2026', 'PARAMETRO_NON_VALIDO'],
    ['&kind=solare&year=2026&returnSchool=bonatti', 'PARAMETRO_NON_VALIDO'],
    ['&kind=solare&year=prossimo', 'DATA_NON_VALIDA'],
    ['&kind=solare&year=1900', 'DATA_NON_VALIDA'],
    ['&kind=lunare&from=1900-01-01', 'DATA_NON_VALIDA'],
    ['&kind=solare&returnLatitude=45&returnLongitude=9', 'LUOGO_INCOMPLETO'],
    ['&kind=solare&returnLatitude=45', 'LUOGO_INCOMPLETO'],
    ['&kind=solare&returnTimezone=Europe/Rome', 'LUOGO_INCOMPLETO'],
    ['&kind=solare&returnLatitude=45&returnLongitude=9&returnTimezone=Europe/Milano', 'FUSO_ORARIO_NON_VALIDO'],
    ['&kind=solare&zodiac=siderale&ayanamsa=lahiri', 'AYANAMSA_NON_VALIDO'],
    ['&kind=solare&zodiac=siderale&returnSchool=morin', 'ZODIACO_NON_TROPICALE'],
    ['&kind=solare&year=2026&directionsOn=2026-12-25', 'PARAMETRO_NON_VALIDO'],
    ['&kind=lunare&returnSchool=morin&solarLatitude=41.9&solarLongitude=12.5', 'LUOGO_INCOMPLETO'],
    ['&kind=lunare&solarLatitude=41.9&solarLongitude=12.5&solarTimezone=Europe/Rome', 'PARAMETRO_NON_VALIDO'],
    ['&kind=solare&year=2026&returnSchool=morin&directionsTime=12:00', 'PARAMETRO_NON_VALIDO'],
    ['&kind=solare&zodiac=siderale&returnSchool=lilly', 'ZODIACO_NON_TROPICALE'],
    ['&kind=solare&zodiac=siderale&dignitySchool=lilly', 'ZODIACO_NON_TROPICALE'],
  ])('rifiuta %s con %s', (query, code) => {
    expect(errore(`${NATO}${query}`)).toMatchObject({ status: 400, body: { code } });
  });
});
