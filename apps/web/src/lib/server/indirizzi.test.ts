/**
 * I parametri che il motore scrive per un tema (`parametriDelTema`, usati
 * dalla riga di comando con `--origine`) sono quelli che le rotte leggono:
 * riletti con le loro funzioni, devono ridare la stessa nascita e le stesse
 * opzioni. Se una rotta cambiasse un nome, gli indirizzi nel prompt della
 * riga di comando rifarebbero sul sito un altro tema, senza nessun errore.
 */

import { parametriDelTema, type BirthData, type ChartOptions } from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { readBirth, readChartOptions } from './birth.js';

const NASCITA: BirthData = {
  date: '1968-03-12',
  time: '14:30',
  latitude: 40.85,
  longitude: 14.27,
  timezone: 'Europe/Rome',
};

describe('parametriDelTema', () => {
  it.each<[string, BirthData, ChartOptions]>([
    ['il minimo', { ...NASCITA }, {}],
    [
      'ogni opzione tropicale',
      { ...NASCITA, clock: 'tempo-medio-locale' },
      {
        houseSystem: 'koch',
        minorAspects: true,
        orbConvention: 'lilly',
        partOfFortuneFormula: 'diurna',
        dignitySchool: 'lilly',
      },
    ],
    ['il siderale', { ...NASCITA }, { zodiac: 'siderale', ayanamsa: 'raman', houseSystem: 'regiomontano' }],
    ['senza ora', { date: NASCITA.date, latitude: 45, longitude: 7.5, timezone: 'Europe/Rome' }, {}],
  ])('si rilegge uguale: %s', (_caso, birth, options) => {
    const parametri = parametriDelTema(birth, options);
    expect(readBirth(parametri).birth).toEqual(birth);
    expect(readChartOptions(parametri)).toEqual({ minorAspects: false, ...options });
  });
});
