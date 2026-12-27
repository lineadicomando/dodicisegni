/**
 * Gli elenchi del client contro quelli del motore.
 *
 * `zodiacs.ts`, `house-systems.ts`, `varghe.ts`, `orbite.ts` e
 * `scuole-dignita.ts` ricopiano
 * valori che vivono in `@dodicisegni/core`, perché il client ne importa solo
 * i tipi: un import di valore trascinerebbe le effemeridi nel bundle del
 * browser. Il tipo però
 * non basta a tenerli allineati: un ayanamsa nuovo nel motore resta fuori dal
 * menu senza nessun errore di compilazione, e la pagina che lo riceve in un
 * indirizzo ripiega su Lahiri in silenzio.
 *
 * È la stessa idea di `packages/ruota/test/tipi.test.ts`, ma sui valori: un
 * test, che può importare il motore perché nel bundle non entra, e che cade
 * nominando il file rimasto indietro. L'ordine conta, perché è quello dei
 * menu.
 */

import {
  AYANAMSAS as AYANAMSA_DEFINITIONS,
  DEFAULT_NATAL_ORB_CONVENTION,
  DIGNITY_SCHOOL_NAMES,
  ELECTION_MATTERS,
  HORA_CONVENTIONS,
  HOUSE_SYSTEM_CODES,
  LOCAL_CLOCKS,
  NATAL_ORB_CONVENTIONS,
  VARGA_SCHEMES,
  VARGAS,
} from '@dodicisegni/core';
import { describe, expect, it } from 'vitest';
import { FACCENDE } from './faccende';
import { HOUSE_SYSTEMS } from './house-systems';
import { OROLOGI } from './orologi';
import { DEFAULT_ORB_CONVENTION, ORB_CONVENTIONS } from './orbite';
import { DIGNITY_SCHOOLS } from './scuole-dignita';
import { SCHEMI_VARGA, VARGHE } from './varghe';
import { HORE } from './vedica-opzioni';
import { AYANAMSAS } from './zodiacs';

describe('gli elenchi del client combaciano con il motore', () => {
  it('le hora di vedica-opzioni.ts sono quelle di HORA_CONVENTIONS', () => {
    expect(
      [...HORE],
      'lib/vedica-opzioni.ts è rimasto indietro rispetto a HORA_CONVENTIONS in packages/core/src/hora.ts',
    ).toEqual(HORA_CONVENTIONS.map((convenzione) => convenzione.id));
  });

  it('le faccende di faccende.ts sono quelle di ELECTION_MATTERS', () => {
    expect(
      FACCENDE,
      'lib/faccende.ts è rimasto indietro rispetto a ELECTION_MATTERS in packages/core/src/elezione-ramesey.ts',
    ).toEqual(ELECTION_MATTERS.map(({ id, title }) => ({ value: id, label: title })));
  });

  it('gli orologi di orologi.ts sono quelli di LOCAL_CLOCKS', () => {
    expect(
      OROLOGI.map((orologio) => orologio.value),
      'lib/orologi.ts è rimasto indietro rispetto a LOCAL_CLOCKS in packages/core/src/time.ts',
    ).toEqual([...LOCAL_CLOCKS]);
  });

  it('gli ayanamsa di zodiacs.ts sono quelli di AYANAMSAS', () => {
    expect(
      AYANAMSAS.map((ayanamsa) => ayanamsa.value),
      'lib/zodiacs.ts è rimasto indietro rispetto a AYANAMSAS in packages/core/src/ayanamsa.ts',
    ).toEqual(AYANAMSA_DEFINITIONS.map((ayanamsa) => ayanamsa.id));
  });

  it('i sistemi di case di house-systems.ts sono quelli di HOUSE_SYSTEM_CODES', () => {
    expect(
      HOUSE_SYSTEMS.map((system) => system.value),
      'lib/house-systems.ts è rimasto indietro rispetto a HOUSE_SYSTEM_CODES in packages/core/src/constants.ts',
    ).toEqual(Object.keys(HOUSE_SYSTEM_CODES));
  });

  it('le convenzioni di orbite.ts sono quelle di NATAL_ORB_CONVENTIONS', () => {
    expect(
      ORB_CONVENTIONS.map((convention) => convention.value),
      'lib/orbite.ts è rimasto indietro rispetto a NATAL_ORB_CONVENTIONS in packages/core/src/orbite.ts',
    ).toEqual(NATAL_ORB_CONVENTIONS.map((convention) => convention.id));
    expect(DEFAULT_ORB_CONVENTION).toBe(DEFAULT_NATAL_ORB_CONVENTION);
  });

  it('le scuole di scuole-dignita.ts sono quelle di DIGNITY_SCHOOL_NAMES', () => {
    expect(
      DIGNITY_SCHOOLS.map((school) => school.value),
      'lib/scuole-dignita.ts è rimasto indietro rispetto a DIGNITY_SCHOOL_NAMES in packages/core/src/constants.ts',
    ).toEqual(Object.keys(DIGNITY_SCHOOL_NAMES));
  });

  it('i varga di varghe.ts sono quelli di VARGAS, tranne la D-1', () => {
    expect(
      VARGHE.map((varga) => varga.value),
      'lib/varghe.ts è rimasto indietro rispetto a VARGAS in packages/core/src/varga.ts',
    ).toEqual(VARGAS.map((varga) => varga.id).filter((id) => id !== 'd1'));
  });

  it('i gruppi di varghe.ts sono quelli di VARGA_SCHEMES, senza la D-1', () => {
    expect(
      Object.fromEntries(SCHEMI_VARGA.map((schema) => [schema.value, schema.vargas])),
      'lib/varghe.ts è rimasto indietro rispetto a VARGA_SCHEMES in packages/core/src/varga-buoni.ts',
    ).toEqual(
      Object.fromEntries(
        Object.entries(VARGA_SCHEMES).map(([schema, ids]) => [schema, ids.filter((id) => id !== 'd1')]),
      ),
    );
  });
});
