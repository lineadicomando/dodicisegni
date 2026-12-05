import { describe, expect, it } from 'vitest';
import { disegnoDi, readAntiscia, readWheelOptions } from './wheel';
import { CHIARA, SCURA } from '@dodicisegni/ruota';

const leggi = (query: string): boolean => readAntiscia(new URLSearchParams(query));

describe('gli antiscia nelle rotte di disegno', () => {
  it('sono spenti se non li si chiede', () => {
    expect(leggi('')).toBe(false);
    expect(leggi('antiscia=false')).toBe(false);
    expect(leggi('antiscia=true')).toBe(true);
    expect(leggi('antiscia=true&dignitySchool=lilly&zodiac=tropicale')).toBe(true);
    expect(leggi('antiscia=true&dignitySchool=')).toBe(true);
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

describe('il fondo del disegno', () => {
  const fondo = (query: string) => disegnoDi(readWheelOptions(new URLSearchParams(query)));

  it('senza il parametro è quello del tema', () => {
    expect(fondo('')).toEqual({ palette: CHIARA, fondo: true });
    expect(fondo('theme=scuro')).toEqual({ palette: SCURA, fondo: true });
  });

  it('none lo toglie e lascia la palette', () => {
    expect(fondo('theme=scuro&background=none')).toEqual({ palette: SCURA, fondo: false });
  });

  it('un colore cambia solo il fondo', () => {
    for (const valore of ['11141b', '%2311141B', '%23abc']) {
      const { palette, fondo: dipinto } = fondo(`theme=scuro&background=${valore}`);
      expect(dipinto).toBe(true);
      const atteso = valore === '%23abc' ? '#abc' : '#11141b';
      expect(palette).toEqual({ ...SCURA, sfondo: atteso });
    }
  });

  it.each(['background=', 'background=nero', 'background=11141', 'background=%2311141bff', 'background=transparent'])(
    'rifiuta %s',
    (query) => {
      expect(() => fondo(query)).toThrow(expect.objectContaining({ status: 400, body: expect.objectContaining({ code: 'FONDO_NON_VALIDO' }) }));
    },
  );
});
