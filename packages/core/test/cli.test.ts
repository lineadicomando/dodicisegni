import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { currentMoment } from '../src/index.js';

/** Lancia la CLI: importarla la esegue, con gli argomenti di `process.argv`. */
async function cli(...argomenti: string[]) {
  vi.resetModules();
  vi.stubEnv('DODICISEGNI_VEDICA', '');
  const { argv, exitCode } = process;
  let out = '';
  let err = '';
  const o = vi.spyOn(process.stdout, 'write').mockImplementation((s) => ((out += String(s)), true));
  const e = vi.spyOn(process.stderr, 'write').mockImplementation((s) => ((err += String(s)), true));
  process.argv = ['node', 'cli', ...argomenti];
  try {
    await import('../src/cli.js');
    return { out, err, codice: process.exitCode };
  } finally {
    o.mockRestore();
    e.mockRestore();
    process.argv = argv;
    process.exitCode = exitCode;
  }
}

const cartella = mkdtempSync(join(tmpdir(), 'dodicisegni-cli-'));
afterAll(() => rmSync(cartella, { recursive: true, force: true }));
afterEach(() => vi.unstubAllEnvs());

const NASCITA = ['--date', '1968-03-12', '--time', '14:30', '--lat', '40.85', '--lon', '14.27', '--tz', 'Europe/Rome'];
const LUOGO = ['--lat', '45', '--lon', '12', '--tz', 'Europe/Rome'];
const ARCO = ['--from', '2026-01-01', '--to', '2026-01-03'];
const ISTANTE = ['--on', '2026-10-27', '--at', '22:15', '--tz', 'Europe/Rome'];
const FIGURA = ['--oraria', '7', '--on', '2026-10-27', '--at', '22:15', ...LUOGO];

describe('ogni comando rifiuta ciò che non legge', () => {
  it.each([
    [['--sky', '--date', '2000-01-01', '--time', '12:00'], '--date, --time', '--on e --at'],
    [['--oraria', '7', '--date', '2000-01-01', '--time', '12:00', ...LUOGO], '--date, --time', '--on e --at'],
    [[...FIGURA, '--houses', 'koch'], '--houses', 'Lilly'],
    [[...FIGURA, '--zodiaco', 'siderale'], '--zodiaco', 'Lilly'],
    [[...FIGURA, '--dignita', 'tolomeo'], '--dignita', 'Lilly'],
    [[...FIGURA, '--lettura'], '--lettura', '--oraria'],
    [[...NASCITA, '--ruota', '--svg', join(cartella, 'x.svg')], '--ruota', 'solo con --oraria'],
    [[...FIGURA, '--ruota', '--linea', '--svg', join(cartella, 'x.svg')], '--ruota e --linea', 'chiedine uno'],
    [[...FIGURA, '--ruota'], '--ruota', 'aggiungi --svg'],
    [[...NASCITA, '--origine', 'https://dodicisegni.it'], '--origine', '--lettura'],
    [[...NASCITA, '--lettura', '--origine', 'http://localhost:5173'], '--origine', 'da fuori'],
    [[...NASCITA, '--lettura', '--origine', 'http://192.168.1.20:3000'], '--origine', 'da fuori'],
    [[...NASCITA, '--rivoluzione', 'solare', '--lettura', '--dignita', 'tolomeo'], '--dignita', 'Lilly'],
    [[...NASCITA, '--profezioni', '--lettura'], '--lettura', '--profezioni'],
    [['--elezione', ...LUOGO, '--on', '2000-01-01'], '--on', '--from e --to'],
    [[...NASCITA, '--faccenda', 'studio', '--reggitori', 'giove'], '--reggitori', '--faccenda'],
    [[...NASCITA, '--faccenda', 'studio'], '--presenza-lat', 'il luogo dove si comincia'],
    [[...NASCITA, '--dalle', '08:00'], '--dalle', 'richiede --faccenda'],
    [['--elezione', '--sky', ...LUOGO], '--sky', '--elezione'],
    [[...NASCITA, ...ARCO], '--from, --to', '--passages oppure --attivi'],
    [[...NASCITA, '--senza-vuoti'], '--senza-vuoti', 'tema natale'],
    [[...NASCITA, '--passages', ...ARCO, '--transits', '--on', '2000-01-01'], '--transits', '--passages'],
    [[...NASCITA, '--passages', ...ARCO, '--svg', join(cartella, 'x.svg')], '--svg', 'non ha un disegno'],
    [[...NASCITA, '--transits', ...ARCO], '--from, --to', '--transits'],
    [['--sky', '--passages', ...ARCO, '--png', join(cartella, 'x.png')], '--png', 'non ha un disegno'],
    [['--sky', '--events', ...ARCO, '--minor'], '--minor', '--sky --events'],
    [['--sky', '--corso', 'luna', ...ISTANTE, '--zodiaco', 'siderale'], '--zodiaco', '--sky --corso'],
    [['--sky', '--corso', 'luna', ...ISTANTE, '--dignita', 'lilly'], '--dignita', '--sky --corso'],
    [['--sky', ...ISTANTE, '--fortuna', 'diurna'], '--fortuna', '--sky'],
    [[...NASCITA, '--rivoluzione', 'solare', '--figura', '--svg', join(cartella, 'x.svg')], '--figura', '--rivoluzione'],
    [[...NASCITA, '--rivoluzione', 'lunare', '--at', '12:00'], '--at', '--rivoluzione'],
  ])('%j', async (argomenti, quali, perche) => {
    const { out, err, codice } = await cli(...argomenti);
    expect(codice).toBe(2);
    expect(out).toBe('');
    expect(err).toContain(quali);
    expect(err).toContain(perche);
  });

  it('e accetta ciò che legge', async () => {
    const svg = (nome: string): string[] => ['--svg', join(cartella, nome), '--tema', 'scuro'];
    for (const argomenti of [
      [...NASCITA, '--houses', 'koch', '--minor', '--orbite', 'lilly', '--fortuna', 'diurna', '--dignita', 'lilly', ...svg('a.svg')],
      [...NASCITA, '--figura', ...svg('b.svg')],
      [...NASCITA, '--antiscia', ...svg('f.svg')],
      ['--sky', ...ISTANTE, '--lat', '45', '--lon', '12', '--antiscia', ...svg('g.svg')],
      [...NASCITA, '--lettura', '--repository', 'https://esempio.it'],
      [...NASCITA, '--zodiaco', 'siderale', '--ayanamsa', 'raman', '--json'],
      [...NASCITA, '--orologio', 'tempo-medio-locale'],
      [...NASCITA, '--transits', '--on', '2026-01-01', '--at', '12:00', '--transit-lat', '45', '--transit-lon', '12', '--transit-tz', 'UTC', ...svg('c.svg')],
      [...NASCITA, '--passages', ...ARCO, '--moon', '--minor', '--transit-tz', 'UTC'],
      [...NASCITA, '--attivi', ...ARCO],
      ['--sky', ...ISTANTE, '--lat', '45', '--lon', '12', '--houses', 'koch', '--orbite', 'leo', '--dignita', 'tolomeo', ...svg('d.svg')],
      ['--sky', '--passages', ...ARCO, '--tz', 'UTC', '--moon', '--minor'],
      ['--sky', '--events', ...ARCO, '--tz', 'UTC', '--zodiaco', 'siderale', '--ayanamsa', 'lahiri'],
      ['--sky', '--corso', 'luna', ...ISTANTE, '--json'],
      [...FIGURA, '--derivata', '3', '--linea', ...svg('e.svg')],
      [...FIGURA, '--ruota', ...svg('i.svg')],
      ['--elezione', ...ARCO, ...LUOGO, '--reggitori', 'giove,venere', '--senza-vuoti'],
      [...NASCITA, '--faccenda', 'mestiere', ...ARCO, '--presenza-lat', '45', '--presenza-lon', '-7', '--presenza-tz', 'UTC', '--dalle', '10:00', '--alle', '12:00', '--durata', '20', '--pianeta', 'venere'],
      [...NASCITA, '--rivoluzione', 'solare', '--anno', '2027', '--houses', 'regiomontano', '--dignita', 'lilly', ...svg('h.svg')],
      [...NASCITA, '--rivoluzione', 'lunare', '--on', '2027-01-01', '--presenza-lat', '-33.9', '--presenza-lon', '-74', '--presenza-tz', 'America/Santiago', '--json'],
    ]) {
      const { out, err, codice } = await cli(...argomenti);
      expect(codice, `${argomenti.join(' ')}\n${err}`).toBe(0);
      expect(out).not.toBe('');
    }
    expect(readFileSync(join(cartella, 'e.svg'), 'utf8')).toContain('<svg');
    expect(readFileSync(join(cartella, 'f.svg'), 'utf8')).toContain('data-antiscia');
    expect(readFileSync(join(cartella, 'g.svg'), 'utf8')).toContain('data-antiscia');
    expect(readFileSync(join(cartella, 'a.svg'), 'utf8')).not.toContain('data-antiscia');
  }, 20_000);

  it.each([
    [['--antiscia'], 'aggiungi --svg o --png'],
    [['--antiscia', '--figura', '--svg', 'z.svg'], 'non con --figura'],
    [['--antiscia', '--dignita', 'tolomeo', '--svg', 'z.svg'], "un'altra scuola"],
    [['--antiscia', '--zodiaco', 'siderale', '--svg', 'z.svg'], 'tropicale'],
    [['--antiscia', '--transits', '--svg', 'z.svg'], '--antiscia'],
  ])('gli antiscia, coi limiti loro: %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });

  it('i colori e la larghezza vogliono il disegno che li usa', async () => {
    expect((await cli(...NASCITA, '--tema', 'scuro')).err).toContain('aggiungi --svg o --png');
    expect((await cli(...NASCITA, '--larghezza', '800', '--svg', join(cartella, 'y.svg'))).err).toContain('aggiungi --png');
  });
});

describe('le rivoluzioni', () => {
  it('dicono che cosa torna, dove e secondo chi', async () => {
    const solare = await cli(...NASCITA, '--rivoluzione', 'solare', '--anno', '2027');
    expect(solare.codice).toBe(0);
    expect(solare.out).toMatch(/^RIVOLUZIONE SOLARE — 2027-03-1\d \d{2}:\d{2}:\d{2}/);
    expect(solare.out).toContain('Luogo: nascita');
    expect(solare.out).toContain('FORTUNA DI LILLY');

    const lunare = await cli(...NASCITA, '--rivoluzione', 'lunare', '--on', '2027-01-01', '--presenza-lat', '45.46', '--presenza-lon', '9.19', '--presenza-tz', 'Europe/Rome');
    expect(lunare.codice).toBe(0);
    expect(lunare.out).toContain('RIVOLUZIONE LUNARE');
    expect(lunare.out).toContain('Luogo: presenza');
    expect(lunare.out).toContain('45.4600N');
    expect(lunare.out).not.toContain('FORTUNA DI LILLY');
  });

  it.each([
    [['--rivoluzione', 'mensile'], '"solare" oppure "lunare"'],
    [['--rivoluzione', 'solare', '--on', '2027-01-01'], '--anno'],
    [['--rivoluzione', 'lunare', '--anno', '2027'], '--on'],
    [['--rivoluzione', 'solare', '--presenza-lat', '45'], 'vanno insieme'],
    [['--rivoluzione', 'solare', '--anno', 'prossimo'], 'non è un anno'],
    [['--rivoluzione', 'solare', '--transits'], 'figura a sé'],
    [['--anno', '2027'], 'richiede --rivoluzione'],
    [['--presenza-tz', 'UTC'], 'richiede --rivoluzione'],
  ])('rifiutano %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });

  it('un anno prima della nascita è un errore del motore', async () => {
    const { err, codice } = await cli(...NASCITA, '--rivoluzione', 'solare', '--anno', '1900');
    expect(codice).toBe(1);
    expect(err).toContain('Errore [DATA_NON_VALIDA]');
  });
});

describe('le profezioni', () => {
  it('dicono Lilly e Valente in due sezioni, all\'istante chiesto', async () => {
    const { out, codice } = await cli(...NASCITA, '--profezioni', '--on', '2027-01-01', '--at', '12:00');
    expect(codice).toBe(0);
    expect(out).toMatch(/^PROFEZIONI — 2027-01-01 12:00/);
    expect(out).toContain('Anni compiuti: 58');
    expect(out).toContain('\nLILLY\n');
    expect(out).toContain('\nVALENTE\n');
    expect(out).toContain("Signore dell'anno");
    const dirette = await cli(...NASCITA, '--profezioni', '--dirette', '--on', '2027-01-01');
    expect(dirette.out).toContain('PROFEZIONI DIRETTE (LILLY)');
    expect((await cli(...NASCITA, '--dirette')).err).toContain('--dirette');
    const json = await cli(...NASCITA, '--profezioni', '--json');
    expect(JSON.parse(json.out)).toHaveProperty('profections.lilly');
  });

  it.each([
    [['--profezioni', '--rivoluzione', 'solare'], 'quadro a sé'],
    [['--profezioni', '--transits'], 'quadro a sé'],
    [['--profezioni', '--dignita', 'lilly'], '--dignita'],
  ])('rifiutano %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });
});

describe('le direzioni', () => {
  it('dirigono i due angoli con le tre misure', async () => {
    const { out, codice } = await cli(...NASCITA, '--direzioni', '--arco', '30');
    expect(codice).toBe(0);
    expect(out).toMatch(/^DIREZIONI PRIMARIE \(LILLY\)/);
    expect(out).toContain('MEDIO CIELO (ascensioni rette)');
    expect(out).toContain('ASCENDENTE (ascensioni oblique)');
  });

  it.each([
    [['--direzioni', '--profezioni'], 'elenco a sé'],
    [['--arco', '30'], '--arco vale con --direzioni'],
    [['--direzioni', '--arco', 'tanti'], 'non è un numero'],
  ])('rifiutano %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });

  it('senza ora sono un errore del motore', async () => {
    const { err, codice } = await cli('--date', '1968-03-12', '--lat', '40.85', '--lon', '14.27', '--tz', 'Europe/Rome', '--direzioni');
    expect(codice).toBe(1);
    expect(err).toContain('ora di nascita');
  });
});

describe('le direzioni di Morin', () => {
  const SOLARE = ['--rivoluzione', 'solare', '--anno', '2026'];

  it('danno le direzioni di un anno, e in JSON sotto il loro nome', async () => {
    const { out, codice } = await cli(...NASCITA, '--direzioni', '--scuola', 'morin', '--anno', '2026');
    expect(codice).toBe(0);
    expect(out).toContain("DIREZIONI PRIMARIE (MORIN) — l'anno della rivoluzione solare 2026");
    const json = await cli(...NASCITA, '--direzioni', '--scuola', 'morin', '--anno', '2026', '--json');
    expect(JSON.parse(json.out).morinDirections.year).toBe(2026);
  });

  it('danno quelle della rivoluzione a un istante', async () => {
    const { out, codice } = await cli(...NASCITA, ...SOLARE, '--scuola', 'morin', '--direzioni-al', '2026-12-25T12:00');
    expect(codice).toBe(0);
    expect(out).toContain('Al 2026-12-25 12:00');
  });

  it.each([
    [['--direzioni', '--scuola', 'morin', '--arco', '30'], '--arco vale con Lilly'],
    [['--direzioni', '--anno', '2026'], 'vuole --scuola morin'],
    [['--direzioni', '--scuola', 'morin', '--anno', 'presto'], 'non è un anno'],
    [[...SOLARE, '--direzioni-al', '2026-12-25'], 'vuole --scuola morin'],
    [[...SOLARE, '--scuola', 'morin', '--direzioni-al', 'domani'], 'non è un istante'],
    [['--direzioni', '--direzioni-al', '2026-12-25'], '--direzioni-al'],
    [[...SOLARE, '--scuola', 'morin', '--solare-lat', '45', '--solare-lon', '9', '--solare-tz', 'Europe/Rome'], 'vanno insieme'],
    [['--rivoluzione', 'lunare', '--scuola', 'morin', '--solare-lat', '45'], 'vanno insieme'],
  ])('%j si rifiuta', async (argomenti, atteso) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(atteso);
  });
});

describe('la sinastria', () => {
  const PARTNER = ['--partner-date', '1975-07-20', '--partner-time', '06:15', '--partner-lat', '41.9', '--partner-lon', '12.5', '--partner-tz', 'Europe/Rome'];

  it('salva la bi-ruota, col tema scelto al centro, e stampa lo stesso la tabella', async () => {
    const file = join(cartella, 'sinastria.svg');
    const { out, codice } = await cli(...NASCITA, '--sinastria', ...PARTNER, '--dentro', 'secondo', '--svg', file);
    expect(codice).toBe(0);
    expect(out).toMatch(/^SINASTRIA/);
    const svg = readFileSync(file, 'utf8');
    expect(svg).toContain('<title>Bi-ruota della sinastria: il secondo tema al centro');
    expect(svg).toContain('del primo tema');
  });

  it('dà Tolomeo e Davison, e accetta le orbite di chi consulta', async () => {
    const { out, codice } = await cli(...NASCITA, '--sinastria', ...PARTNER, '--orbita-luminari', '1');
    expect(codice).toBe(0);
    expect(out).toMatch(/^SINASTRIA/);
    expect(out).toContain('TOLOMEO (per segno)');
    expect(out).toContain('Fra i due Ascendenti: ');
    expect(out).toContain("coi luminari +1°00'");
    expect(out).toContain('(dentro Davison)');
  });

  it.each([
    [['--sinastria', '--composito', ...PARTNER], 'due quadri'],
    [['--orbita-maggiori', '4'], 'richiede --composito, --sinastria o --davison'],
    [['--sinastria', ...PARTNER, '--orbita-minori', 'poco'], 'non è un numero'],
    [['--sinastria', ...PARTNER, '--dentro', 'secondo'], 'aggiungi --svg o --png'],
    [['--sinastria', ...PARTNER, '--dentro', 'fuori', '--svg', join(cartella, 'x.svg')], 'primo o secondo'],
    [['--composito', ...PARTNER, '--dentro', 'secondo'], '--dentro'],
  ])('rifiuta %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });
});

describe('il composito', () => {
  const PARTNER = ['--partner-date', '1975-07-20', '--partner-time', '06:15', '--partner-lat', '41.9', '--partner-lon', '12.5', '--partner-tz', 'Europe/Rome'];

  it('salva la ruota del composito, orientata sulla cuspide della prima', async () => {
    const file = join(cartella, 'composito.svg');
    const { codice } = await cli(...NASCITA, '--composito', ...PARTNER, '--residenza-lat', '45', '--svg', file);
    expect(codice).toBe(0);
    const svg = readFileSync(file, 'utf8');
    expect(svg).toContain('<title>Ruota del composito di Hand');
    expect(svg).not.toContain('>ASC<');
  });

  it('dà i punti medi e le case alla residenza', async () => {
    const { out, codice } = await cli(...NASCITA, '--composito', ...PARTNER, '--residenza-lat', '41.9');
    expect(codice).toBe(0);
    expect(out).toMatch(/^COMPOSITO \(HAND\)/);
    expect(out).toContain('Case: koch');
    expect(out).toContain('CUSPIDI');
  });

  it.each([
    [['--composito'], 'mancano'],
    [['--partner-date', '1975-07-20'], 'richiede --composito'],
    [['--composito', ...PARTNER, '--direzioni'], 'quadro a sé'],
  ])('rifiuta %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });
});

describe("l'orologio della seconda nascita", () => {
  const PARTNER = ['--partner-date', '1880-07-20', '--partner-time', '06:15', '--partner-lat', '41.9', '--partner-lon', '12.5', '--partner-tz', 'Europe/Rome'];

  it.each(['--sinastria', '--composito', '--davison'])('%s lo legge, e --orologio resta della prima', async (quadro) => {
    const di = async (...altri: string[]) => {
      const { out, codice } = await cli(...NASCITA, ...PARTNER, quadro, '--json', ...altri);
      expect(codice).toBe(0);
      return (JSON.parse(out) as { charts: { input: { clock?: string }; time: { utc: string } }[] }).charts;
    };
    const [primo, secondo] = await di();
    const [primoCol, secondoCol] = await di('--partner-orologio', 'tempo-medio-locale');
    expect(primoCol).toEqual(primo);
    expect(secondoCol!.input.clock).toBe('tempo-medio-locale');
    expect(secondoCol).not.toEqual(secondo);
  });

  it("passa negli indirizzi del prompt, e senza una seconda nascita si rifiuta", async () => {
    const { out } = await cli(
      ...NASCITA, ...PARTNER, '--sinastria', '--partner-orologio', 'tempo-medio-locale', '--lettura', '--origine', 'https://esempio.it',
    );
    expect(out).toContain('partnerClock=tempo-medio-locale');
    const orfana = await cli(...NASCITA, '--partner-orologio', 'fuso');
    expect(orfana.codice).toBe(2);
    expect(orfana.err).toContain('--partner-orologio richiede');
  });
});

describe('--at senza --on', () => {
  it.each(['--profezioni', '--secondarie', '--progressioni'])("con %s è l'ora di oggi, non adesso", async (quadro) => {
    const { out, codice } = await cli(...NASCITA, quadro, '--at', '03:07', '--json');
    expect(codice).toBe(0);
    const oggi = currentMoment('Europe/Rome').date;
    const alle = async (ora: string): Promise<unknown> =>
      JSON.parse((await cli(...NASCITA, quadro, '--on', oggi, '--at', ora, '--json')).out);
    expect(JSON.parse(out)).toEqual(await alle('03:07'));
    expect(JSON.parse(out)).not.toEqual(await alle('15:07'));
  });

  it('senza un quadro che li legga, dice quali li leggono', async () => {
    const { err, codice } = await cli(...NASCITA, '--at', '03:07');
    expect(codice).toBe(2);
    expect(err).toContain('--at vale con --transits');
    for (const quadro of ['--sky', '--oraria', '--profezioni', '--secondarie', '--progressioni']) expect(err).toContain(quadro);
    expect(err).not.toContain('--rivoluzione');
  });
});

describe('la rivoluzione', () => {
  it('domifica con Regiomontano, se --houses non dice altro', async () => {
    const senza = await cli(...NASCITA, '--rivoluzione', 'lunare', '--on', '2027-01-01');
    expect(senza.codice).toBe(0);
    expect(senza.out).toContain('Case: regiomontano');
    const placido = await cli(...NASCITA, '--rivoluzione', 'lunare', '--on', '2027-01-01', '--houses', 'placidus');
    expect(placido.out).toContain('Case: placidus');
    expect(placido.out).not.toContain('Case: regiomontano');
  });

  it('siderale è quella di Bradley: Fagan/Bradley e Campano, se non si dice altro', async () => {
    const siderale = await cli(...NASCITA, '--rivoluzione', 'solare', '--anno', '2027', '--zodiaco', 'siderale');
    expect(siderale.codice).toBe(0);
    expect(siderale.out).toContain('Bradley, Solar and Lunar Returns');
    expect(siderale.out).toContain('Case: campano');
    expect(siderale.out).toContain('Zodiaco: siderale (Fagan/Bradley');
    expect(siderale.out).not.toContain('FORTUNA DI LILLY');

    const lahiri = await cli(...NASCITA, '--rivoluzione', 'solare', '--anno', '2027', '--zodiaco', 'siderale', '--ayanamsa', 'lahiri');
    expect(lahiri.codice).toBe(1);
    expect(lahiri.err).toContain('AYANAMSA_NON_VALIDO');

    const lettura = await cli(...NASCITA, '--rivoluzione', 'solare', '--zodiaco', 'siderale', '--lettura');
    expect(lettura.codice).toBe(2);
    expect(lettura.err).toContain('non ha un documento di lettura');
  });
});

describe('il tema di Davison', () => {
  const PARTNER = ['--partner-date', '1975-07-20', '--partner-time', '06:15', '--partner-lat', '41.9', '--partner-lon', '12.5', '--partner-tz', 'Europe/Rome'];

  it("dà la figura del punto medio, coi componenti del metodo", async () => {
    const { out, codice } = await cli(...NASCITA, '--davison', ...PARTNER);
    expect(codice).toBe(0);
    expect(out).toMatch(/^TEMA DI DAVISON/);
    expect(out).toContain('Istante medio:');
    expect(out).toContain("Correzione dell'ora:");
    expect(out).toContain('Case: placidus');
  });

  it('salva la sua ruota, e stampa lo stesso la tabella', async () => {
    const file = join(cartella, 'davison.svg');
    const { out, codice } = await cli(...NASCITA, '--davison', ...PARTNER, '--svg', file);
    expect(codice).toBe(0);
    expect(out).toMatch(/^TEMA DI DAVISON/);
    expect(readFileSync(file, 'utf8')).toContain('<title>Ruota del tema di relazione di Davison');
  });

  it.each([
    [['--davison'], 'mancano'],
    [['--davison', '--composito', ...PARTNER], 'due quadri'],
    [['--davison', ...PARTNER, '--transits'], 'quadro a sé'],
    [['--davison', ...PARTNER, '--residenza-lat', '41.9'], '--residenza-lat'],
  ])('rifiuta %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });
});

describe('Placido', () => {
  it('dà le secondarie e le progressioni a un giorno', async () => {
    const sec = await cli(...NASCITA, '--secondarie', '--on', '2026-12-06');
    expect(sec.codice).toBe(0);
    expect(sec.out).toMatch(/^DIREZIONI SECONDARIE \(PLACIDO\)/);
    expect(sec.out).toContain('FAMILIARITÀ');
    const prog = await cli(...NASCITA, '--progressioni', '--on', '2026-12-06');
    expect(prog.codice).toBe(0);
    expect(prog.out).toMatch(/^PROGRESSIONI \(PLACIDO\)/);
  });

  it.each([
    [['--secondarie', '--progressioni'], 'quadro a sé'],
    [['--secondarie', '--direzioni'], 'quadro a sé'],
    [['--progressioni', '--dignita', 'lilly'], '--dignita'],
  ])('rifiuta %j', async (argomenti, perche) => {
    const { err, codice } = await cli(...NASCITA, ...argomenti);
    expect(codice).toBe(2);
    expect(err).toContain(perche);
  });
});

describe('gli argomenti', () => {
  it('una coordinata negativa si scrive anche staccata', async () => {
    const { out, codice } = await cli('--date', '1968-03-12', '--time', '14:30', '--lat', '-33.9', '--lon', '-74', '--tz', 'America/New_York');
    expect(codice).toBe(0);
    expect(out).toContain('33.9000S 74.0000O');
  });

  it.each([
    [['--pippo'], 2, 'Opzione sconosciuta: --pippo.'],
    [['pippo'], 2, 'Argomento inatteso: pippo.'],
    [[...NASCITA, '--svg'], 2, '--svg: il valore manca'],
    [['--date', '1968-03-12', '--time', '', ...LUOGO], 2, '--time è vuota'],
    [['--date', '1968-03-12', '--lat', ' ', '--lon', '12', '--tz', 'UTC'], 2, '--lat è vuota'],
    [[...NASCITA, '--passages', '--from', 'pippo'], 1, 'Errore [DATA_NON_VALIDA]'],
    [[...NASCITA, '--svg', join(cartella, 'manca', 'a.svg')], 1, 'il disegno non si può scrivere'],
  ])('%j si rifiuta con una riga', async (argomenti, atteso, messaggio) => {
    const { err, codice } = await cli(...argomenti);
    expect(codice).toBe(atteso);
    expect(err).toContain(messaggio);
    expect(err).not.toContain('    at ');
  });
});

describe('--lettura con --origine', () => {
  it('porta gli indirizzi dello stesso tema sul sito', async () => {
    const { out, codice } = await cli(...NASCITA, '--houses', 'koch', '--minor', '--lettura', '--origine', 'https://esempio.it');
    expect(codice).toBe(0);
    expect(out).toContain('DA DOVE VENGONO QUESTI DATI');
    const indirizzi = [...out.matchAll(/https:\/\/esempio\.it\S*/g)].map(([url]) => new URL(url));
    // Niente pagina: la pagina rilegge un tema solo da un luogo di GeoNames, e
    // la riga di comando ha le coordinate.
    expect(indirizzi.map((url) => url.pathname)).toEqual([
      '/api/chart',
      '/api/chart/wheel',
      '/api/chart/figura',
    ]);
    for (const url of indirizzi) {
      expect(url.searchParams.get('date')).toBe('1968-03-12');
      expect(url.searchParams.get('time')).toBe('14:30');
      expect(url.searchParams.get('latitude')).toBe('40.85');
      expect(url.searchParams.get('longitude')).toBe('14.27');
      expect(url.searchParams.get('timezone')).toBe('Europe/Rome');
      expect(url.searchParams.get('houseSystem')).toBe('koch');
      expect(url.searchParams.get('minorAspects')).toBe('true');
    }
    // Il blocco viene prima della tabella, come nel prompt del sito.
    expect(out.indexOf('DA DOVE VENGONO')).toBeLessThan(out.indexOf('TEMA NATALE'));
  });

  it('senza --origine il prompt non cambia', async () => {
    const { out } = await cli(...NASCITA, '--lettura');
    expect(out).not.toContain('DA DOVE VENGONO');
  });
});

describe('--scuola con la rivoluzione siderale', () => {
  it.each(['lilly', 'morin'])('%s si rifiuta: la siderale è di Bradley', async (scuola) => {
    const { err, codice } = await cli(
      ...NASCITA, '--rivoluzione', 'solare', '--anno', '2026', '--zodiaco', 'siderale', '--scuola', scuola,
    );
    expect(codice).toBe(1);
    expect(err).toContain('ZODIACO_NON_TROPICALE');
  });
});

describe('--lettura con --rivoluzione', () => {
  it('porta il tema natale, la rivoluzione e le profezioni, con le dignità di Lilly', async () => {
    const { out, codice } = await cli(
      ...NASCITA, '--rivoluzione', 'solare', '--anno', '2026', '--lettura', '--origine', 'https://esempio.it',
    );
    expect(codice).toBe(0);
    const istruzioni = out.indexOf('COME LEGGERE UNA RIVOLUZIONE SOLARE');
    const blocco = out.indexOf('DA DOVE VENGONO');
    const natale = out.indexOf('TEMA NATALE —');
    const rivoluzione = out.indexOf('RIVOLUZIONE SOLARE —');
    const profezioni = out.indexOf('PROFEZIONI —');
    expect(istruzioni).toBeGreaterThan(-1);
    expect(blocco).toBeGreaterThan(istruzioni);
    expect(natale).toBeGreaterThan(blocco);
    expect(rivoluzione).toBeGreaterThan(natale);
    expect(profezioni).toBeGreaterThan(rivoluzione);
    expect(out.slice(natale, rivoluzione)).toContain('CONDIZIONI (LILLY)');
    expect(out.slice(rivoluzione, profezioni)).toContain('CONDIZIONI (LILLY)');
    // Le profezioni dell'anno che la rivoluzione apre, dal giorno dopo il ritorno.
    expect(out).toContain('PROFEZIONI — 2026-03-13');
    expect(out).toContain('PROFEZIONI DIRETTE (LILLY)');

    const indirizzi = [...out.matchAll(/https:\/\/esempio\.it\S*/g)].map(([url]) => new URL(url));
    expect(indirizzi.map((url) => url.pathname)).toEqual(['/api/returns']);
    expect(indirizzi[0]!.searchParams.get('kind')).toBe('solare');
    expect(indirizzi[0]!.searchParams.get('year')).toBe('2026');
    expect(indirizzi[0]!.searchParams.get('dignitySchool')).toBe('lilly');
  });

  it('la lunare non ha profezioni', async () => {
    const { out, codice } = await cli(...NASCITA, '--rivoluzione', 'lunare', '--on', '2026-12-01', '--lettura');
    expect(codice).toBe(0);
    expect(out).toContain('RIVOLUZIONE LUNARE —');
    expect(out).not.toContain('PROFEZIONI —');
  });
});

describe('--lettura con una relazione', () => {
  const PARTNER = [
    '--partner-date', '1975-07-20', '--partner-time', '06:15',
    '--partner-lat', '35.6895', '--partner-lon', '139.6917', '--partner-tz', 'Asia/Tokyo',
  ];

  it('porta i due temi e le tre scuole, da qualunque delle tre la si chieda', async () => {
    const testi: string[] = [];
    for (const quadro of ['--sinastria', '--composito', '--davison']) {
      const { out, codice } = await cli(...NASCITA, ...PARTNER, quadro, '--residenza-lat', '45.46', '--orbita-maggiori', '4', '--lettura');
      expect(codice, quadro).toBe(0);
      testi.push(out);
    }
    expect(new Set(testi).size).toBe(1);
    const out = testi[0]!;
    const ordine = ['\n\nPRIMA NASCITA (I)\n', '\n\nSECONDA NASCITA (II)\n', '\nTOLOMEO (per segno)\n', '\nCOMPOSITO (HAND)\n', '\nTEMA DI DAVISON —'].map(
      (voce) => out.indexOf(voce),
    );
    expect(ordine.every((indice) => indice > -1)).toBe(true);
    expect([...ordine].sort((a, b) => a - b)).toEqual(ordine);
    // Le orbite cambiate arrivano nella tavola, che lo dice.
    expect(out).toContain('maggiori 4°00\'');
    expect(out).not.toContain('(dentro Davison)');
    expect(out).toContain('CUSPIDI');
  });

  it('con --origine porta una rotta dei dati per tavola e i tre disegni, che il sito rilegge uguali', async () => {
    const { out, codice } = await cli(
      ...NASCITA, ...PARTNER, '--davison', '--orbita-maggiori', '4', '--residenza-lat', '45', '--lettura', '--origine', 'https://esempio.it',
    );
    expect(codice).toBe(0);
    const indirizzi = [...out.matchAll(/https:\/\/esempio\.it\S*/g)].map(([url]) => new URL(url));
    expect(indirizzi.map((url) => url.pathname)).toEqual([
      '/api/chart',
      '/api/chart',
      '/api/synastry',
      '/api/composite',
      '/api/davison',
      '/api/synastry/wheel',
      '/api/composite/wheel',
      '/api/davison/wheel',
    ]);
    // I disegni con le stesse scelte dei dati: le orbite, la residenza.
    expect(indirizzi[5]!.searchParams.get('orbMajor')).toBe('4');
    expect(indirizzi[6]!.searchParams.get('residenceLatitude')).toBe('45');
    expect(indirizzi[2]!.searchParams.get('orbMajor')).toBe('4');
    expect(indirizzi[3]!.searchParams.get('residenceLatitude')).toBe('45');
    expect(indirizzi[1]!.searchParams.get('date')).toBe(indirizzi[4]!.searchParams.get('partnerDate'));
    expect(out).not.toContain('La pagina con lo stesso calcolo');
    expect(out.indexOf('DA DOVE VENGONO')).toBeLessThan(out.indexOf('\n\nPRIMA NASCITA (I)\n'));
  });

  it('non porta indirizzi senza --origine, né verso una rete di casa', async () => {
    const senza = await cli(...NASCITA, ...PARTNER, '--sinastria', '--lettura');
    expect(senza.out).not.toContain('DA DOVE VENGONO');
    const casa = await cli(...NASCITA, ...PARTNER, '--sinastria', '--lettura', '--origine', 'http://192.168.1.20:3000');
    expect(casa.codice).toBe(2);
  });
});

describe('--lettura con i transiti', () => {
  it('con --transits porta il tema, il quadro e i passaggi dei dodici mesi', async () => {
    const { out, codice } = await cli(...NASCITA, '--transits', '--on', '2026-12-10', '--lettura');
    expect(codice).toBe(0);
    const ordine = ['\nTEMA NATALE —', '\nTRANSITI — 2026-12-10', '\nPASSAGGI — dal 2026-12-10 al 2027-12-10'].map((voce) =>
      out.indexOf(voce),
    );
    expect(ordine.every((indice) => indice > -1)).toBe(true);
    expect([...ordine].sort((a, b) => a - b)).toEqual(ordine);
  });

  it('con --png scrive anche la bi-ruota, e ne controlla i valori', async () => {
    const file = join(cartella, 'transiti-lettura.png');
    const { out, codice } = await cli(...NASCITA, '--transits', '--on', '2026-12-10', '--lettura', '--png', file, '--larghezza', '400');
    expect(codice).toBe(0);
    expect(out).toContain('\nTRANSITI — 2026-12-10');
    expect(readFileSync(file).subarray(1, 4).toString()).toBe('PNG');
    const stretta = await cli(...NASCITA, '--transits', '--on', '2026-12-10', '--lettura', '--png', file, '--larghezza', '3');
    expect(stretta.codice).toBe(2);
  });

  it('con --passages e con --attivi porta la sua tavola sotto il tema', async () => {
    const passaggi = await cli(...NASCITA, '--passages', '--from', '2027-01-01', '--to', '2027-03-01', '--lettura');
    expect(passaggi.codice).toBe(0);
    expect(passaggi.out.indexOf('\nPASSAGGI — dal 2027-01-01')).toBeGreaterThan(passaggi.out.indexOf('\nTEMA NATALE —'));
    const attivi = await cli(...NASCITA, '--attivi', '--from', '2027-01-01', '--to', '2027-03-01', '--lettura');
    expect(attivi.codice).toBe(0);
    expect(attivi.out.indexOf('\nTRANSITI ATTIVI —')).toBeGreaterThan(attivi.out.indexOf('\nTEMA NATALE —'));
  });

  it("con --origine porta il tema, il quadro con l'istante fissato, i passaggi e la bi-ruota", async () => {
    // Senza --on: l'istante è adesso, e l'indirizzo lo scrive per intero.
    const { out, codice } = await cli(...NASCITA, '--transits', '--lettura', '--origine', 'https://esempio.it');
    expect(codice).toBe(0);
    const indirizzi = [...out.matchAll(/https:\/\/esempio\.it\S*/g)].map(([url]) => new URL(url));
    expect(indirizzi.map((url) => url.pathname)).toEqual([
      '/api/chart',
      '/api/transits',
      '/api/transits/passages',
      '/api/transits/wheel',
    ]);
    expect(indirizzi[1]!.searchParams.get('transitDate')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(indirizzi[1]!.searchParams.get('transitTime')).toMatch(/^\d{2}:\d{2}/);
    expect(indirizzi[2]!.searchParams.get('from')).toBe(indirizzi[1]!.searchParams.get('transitDate'));
    // Le coordinate e non un luogo di GeoNames: la pagina non le rilegge.
    expect(out).not.toContain('La pagina con lo stesso calcolo');
  });

  it('con --passages e --attivi porta la rotta del suo arco, con la Luna se chiesta', async () => {
    const { out } = await cli(...NASCITA, '--attivi', '--from', '2027-01-01', '--to', '2027-03-01', '--moon', '--lettura', '--origine', 'https://esempio.it');
    const indirizzi = [...out.matchAll(/https:\/\/esempio\.it\S*/g)].map(([url]) => new URL(url));
    expect(indirizzi.map((url) => url.pathname)).toEqual(['/api/chart', '/api/transits/active']);
    expect(indirizzi[1]!.searchParams.get('to')).toBe('2027-03-01');
    expect(indirizzi[1]!.searchParams.get('moon')).toBe('true');
    expect(out).not.toContain('PNG');
  });

  it('non si legge nel siderale', async () => {
    const siderale = await cli(...NASCITA, '--transits', '--lettura', '--zodiaco', 'siderale');
    expect(siderale.codice).toBe(2);
  });
});

describe('--oraria con --ruota', () => {
  it('salva la ruota del tema orario, con la Parte di Fortuna di Lilly', async () => {
    const file = join(cartella, 'ruota-oraria.svg');
    const { codice } = await cli(...FIGURA, '--ruota', '--svg', file);
    expect(codice).toBe(0);
    const svg = readFileSync(file, 'utf8');
    expect(svg).toContain('aria-label="Ruota del tema orario');
    expect(svg).toContain('Parte di Fortuna');
  });
});
