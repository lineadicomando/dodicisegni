import { describe, expect, it } from 'vitest';
import { readAntiscia } from './wheel';

const leggi = (query: string): boolean => readAntiscia(new URLSearchParams(query));

describe('gli antiscia nelle rotte di disegno', () => {
  it('sono spenti se non li si chiede', () => {
    expect(leggi('')).toBe(false);
    expect(leggi('antiscia=false')).toBe(false);
    expect(leggi('antiscia=true')).toBe(true);
    expect(leggi('antiscia=true&dignitySchool=lilly&zodiac=tropicale')).toBe(true);
  });

  it.each(['antiscia=si', 'antiscia=', 'antiscia=true&dignitySchool=bonatti', 'antiscia=true&zodiac=siderale'])(
    'rifiuta %s',
    (query) => {
      let errore: unknown;
      try {
        leggi(query);
      } catch (cause) {
        errore = cause;
      }
      expect(errore).toMatchObject({ status: 400, body: { code: 'ANTISCIA_NON_VALIDI' } });
    },
  );
});
