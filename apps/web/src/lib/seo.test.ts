import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAGINE_CONGELATE, VEDICA } from './congelata';
import { SECTIONS } from './navigation';
import { SITE_NAME } from './project';
import {
  DESCRIZIONE_MASSIMA,
  PAGINE_PUBBLICHE,
  AGENTI_SU_RICHIESTA,
  robotsTxt,
  sitemapXml,
  TITOLO_MASSIMO,
  titoloCompleto,
} from './seo';

const ORIGINE = 'https://esempio.it';

/** Gli indirizzi delle pagine sotto `routes/(informativa)`, dal disco. */
function pagineDiProsa(): string[] {
  const radice = new URL('../routes/(informativa)/', import.meta.url);
  return readdirSync(radice, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('+page.svelte'))
    .map((file) => `/${file.replace(/\/?\+page\.svelte$/, '')}`.replace(/\\/g, '/'));
}

/**
 * Tutte le pagine che passano qualcosa a `Meta`, dal disco: le sezioni e le
 * pagine di prosa insieme, ciascuna col sorgente.
 */
function pagineConMeta(): { file: string; sorgente: string }[] {
  const radice = new URL('../routes/', import.meta.url);
  return readdirSync(radice, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('+page.svelte'))
    .map((file) => ({ file, sorgente: readFileSync(new URL(file, radice), 'utf8') }))
    .filter(({ sorgente }) => sorgente.includes('<Meta'));
}

describe('titoloCompleto', () => {
  it('mette la sezione prima e il sito dopo', () => {
    expect(titoloCompleto('Transiti')).toBe(`Transiti — ${SITE_NAME}`);
  });

  it('tiene ogni sezione dentro il troncamento', () => {
    for (const section of SECTIONS) {
      expect(titoloCompleto(section.label).length).toBeLessThanOrEqual(TITOLO_MASSIMO);
    }
  });

  // Le pagine di prosa scrivono il titolo dentro il file, e lì sono lunghi
  // apposta: portano i termini che si cercano.
  it('tiene ogni pagina di prosa dentro il troncamento', () => {
    for (const percorso of pagineDiProsa()) {
      const sorgente = readFileSync(new URL(`../routes/(informativa)${percorso}/+page.svelte`, import.meta.url), 'utf8');
      const titolo = /titolo="([^"]+)"/.exec(sorgente)?.[1];
      expect(titolo, `${percorso} non passa un titolo a Meta`).toBeDefined();
      expect(titoloCompleto(titolo!).length, percorso).toBeLessThanOrEqual(TITOLO_MASSIMO);
    }
  });
});

// La descrizione la scrive ogni pagina dentro il file, e nessuno la conta
// rileggendola: dieci pagine su diciassette passavano il taglio quando questo
// test non c'era. Si leggono dal sorgente come i titoli qui sopra, e la regola
// vuole la stringa scritta per intero, senza espressioni, perché sia contabile.
describe('le descrizioni', () => {
  it('ci sono, una per pagina, e scritte per intero', () => {
    const pagine = pagineConMeta();
    expect(pagine.length).toBeGreaterThanOrEqual(PAGINE_PUBBLICHE.length);
    for (const { file, sorgente } of pagine) {
      expect(/descrizione="([^"]+)"/.exec(sorgente)?.[1], `${file} non passa una descrizione scritta a Meta`).toBeDefined();
    }
  });

  it('stanno dentro il troncamento', () => {
    for (const { file, sorgente } of pagineConMeta()) {
      const descrizione = /descrizione="([^"]+)"/.exec(sorgente)?.[1] ?? '';
      expect([...descrizione].length, file).toBeLessThanOrEqual(DESCRIZIONE_MASSIMA);
    }
  });
});

// L'anteprima di un collegamento condiviso: la stessa immagine su ogni pagina,
// compresa quella d'errore, che `Meta` non lo usa. Si legge dal sorgente come
// le descrizioni: una pagina che perde il componente perde l'immagine in
// silenzio, e se ne accorge solo chi incolla il collegamento in una chat.
describe("l'anteprima sociale", () => {
  const sorgente = (percorso: string): string => readFileSync(new URL(percorso, import.meta.url), 'utf8');

  it("dichiara l'immagine per Open Graph e per Twitter", () => {
    const componente = sorgente('./components/AnteprimaSociale.svelte');
    for (const tag of ['og:image', 'og:image:type', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card', 'twitter:image', 'twitter:image:alt']) {
      expect(componente, tag).toContain(`"${tag}"`);
    }
  });

  it('sta su ogni pagina, attraverso Meta, e sulla pagina d\'errore', () => {
    expect(sorgente('./components/Meta.svelte')).toContain('<AnteprimaSociale />');
    const errore = sorgente('../routes/+error.svelte');
    expect(errore).toContain('<AnteprimaSociale />');
    expect(errore).toContain('"og:title"');
    // Un indirizzo che non esiste non si dichiara come pagina.
    expect(errore).not.toContain('property="og:url"');
    expect(errore).not.toContain('rel="canonical"');
  });
});

describe('PAGINE_PUBBLICHE', () => {
  it('contiene tutte le sezioni del menù', () => {
    for (const section of SECTIONS) {
      expect(PAGINE_PUBBLICHE).toContain(section.href);
    }
  });

  it('contiene le pagine di prosa, che sezioni non sono', () => {
    expect(PAGINE_PUBBLICHE).toContain('/metodo');
    expect(PAGINE_PUBBLICHE).toContain('/privacy');
  });

  // Le pagine di prosa si elencano a mano, e sono quelle che crescono: il
  // metodo ha messo figlie, il glossario ne ha tre. Una pagina nuova sotto
  // `(informativa)` che non entra nell'elenco non entra nella sitemap, e
  // nessuno se ne accorge leggendo il sito.
  it('contiene ogni pagina sotto routes/(informativa)', () => {
    for (const percorso of pagineDiProsa()) {
      // Le pagine della vedica, congelata, ci sono solo se è accesa.
      if (!VEDICA && PAGINE_CONGELATE.includes(percorso)) continue;
      expect(PAGINE_PUBBLICHE, `${percorso} manca da PAGINE_PUBBLICHE in lib/seo.ts`).toContain(percorso);
    }
  });

  it('non elenca niente due volte', () => {
    expect(new Set(PAGINE_PUBBLICHE).size).toBe(PAGINE_PUBBLICHE.length);
  });

  it('non porta parametri: un tema non è una pagina', () => {
    for (const percorso of PAGINE_PUBBLICHE) {
      expect(percorso).not.toContain('?');
    }
  });
});

describe('sitemapXml', () => {
  it('elenca ogni pagina pubblica con un indirizzo assoluto', () => {
    const xml = sitemapXml(ORIGINE);

    for (const percorso of PAGINE_PUBBLICHE) {
      expect(xml).toContain(`<loc>${new URL(percorso, ORIGINE).href}</loc>`);
    }
  });

  it('conta tante <url> quante sono le pagine', () => {
    const xml = sitemapXml(ORIGINE);
    expect(xml.match(/<url>/g)).toHaveLength(PAGINE_PUBBLICHE.length);
  });

  it('segue l\'origine che gli si dà, senza costanti scritte dentro', () => {
    expect(sitemapXml('http://localhost:3000')).toContain('http://localhost:3000/');
    expect(sitemapXml('http://localhost:3000')).not.toContain('esempio.it');
  });

  it('non dichiara date di modifica né priorità', () => {
    const xml = sitemapXml(ORIGINE);
    expect(xml).not.toContain('lastmod');
    expect(xml).not.toContain('changefreq');
    expect(xml).not.toContain('priority');
  });

  it('è XML ben formato', () => {
    const xml = sitemapXml(ORIGINE);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml.trimEnd().endsWith('</urlset>')).toBe(true);
  });
});

/**
 * Che cosa un agente può aprire, secondo RFC 9309: il gruppo col suo nome, o
 * altrimenti quello `*`; dentro il gruppo vince la regola più lunga, e a pari
 * lunghezza `Allow`. Un interprete piccolo, perché la prova guardi l'effetto
 * delle righe e non il loro testo.
 */
function permesso(robots: string, agente: string, percorso: string): boolean {
  const gruppi: { agenti: string[]; regole: { allow: boolean; prefisso: string }[] }[] = [];
  let aperto = false;
  for (const riga of robots.split('\n')) {
    const [chiave = '', ...resto] = riga.split(':');
    const valore = resto.join(':').trim();
    const nome = chiave.trim().toLowerCase();
    if (nome === 'user-agent') {
      if (!aperto) gruppi.push({ agenti: [], regole: [] });
      gruppi.at(-1)!.agenti.push(valore.toLowerCase());
      aperto = true;
    } else if (nome === 'allow' || nome === 'disallow') {
      gruppi.at(-1)!.regole.push({ allow: nome === 'allow', prefisso: valore });
      aperto = false;
    }
  }
  const gruppo =
    gruppi.find((g) => g.agenti.includes(agente.toLowerCase())) ?? gruppi.find((g) => g.agenti.includes('*'));
  const regole = (gruppo?.regole ?? [])
    .filter((regola) => regola.prefisso !== '' && percorso.startsWith(regola.prefisso))
    .sort((a, b) => b.prefisso.length - a.prefisso.length || Number(b.allow) - Number(a.allow));
  return regole[0]?.allow ?? true;
}

describe('robotsTxt', () => {
  const robots = robotsTxt('https://esempio.it');
  const DISEGNI = [
    '/api/chart?date=1985-09-20',
    '/api/chart/wheel?date=1985-09-20&format=png',
    '/api/chart/figura?date=1985-09-20&format=png',
    '/api/horary?date=2026-12-09&house=1',
    '/api/horary/figura?date=2026-12-09&format=png',
    '/api/horary/corso?date=2026-12-09&format=png',
    '/api/returns?date=1985-09-20&kind=solare&year=2026',
    '/api/transits?date=1985-09-20&transitDate=2026-12-13',
    '/api/transits/wheel?date=1985-09-20&transitDate=2026-12-13&format=png',
    '/api/transits/passages?date=1985-09-20&from=2026-12-13',
    '/api/transits/active?date=1985-09-20&from=2026-12-13',
    '/api/synastry?date=1985-09-20&partnerDate=1987-01-02',
    '/api/composite?date=1985-09-20&partnerDate=1987-01-02',
    '/api/davison?date=1985-09-20&partnerDate=1987-01-02',
  ];

  it("chiude /api a chi indicizza, e nient'altro", () => {
    for (const agente of ['Googlebot', 'ClaudeBot', 'GPTBot', 'Bingbot']) {
      for (const percorso of DISEGNI) {
        expect(permesso(robots, agente, percorso), `${agente} ${percorso}`).toBe(false);
      }
      expect(permesso(robots, agente, '/natale')).toBe(true);
    }
  });

  it('apre agli agenti su richiesta le rotte che il prompt porta', () => {
    for (const agente of AGENTI_SU_RICHIESTA) {
      for (const percorso of DISEGNI) {
        expect(permesso(robots, agente, percorso), `${agente} ${percorso}`).toBe(true);
      }
    }
  });

  it('e agli stessi agenti non apre le altre rotte', () => {
    for (const agente of AGENTI_SU_RICHIESTA) {
      for (const percorso of ['/api/locations?q=Roma', '/api/sky', '/api/election', '/api/profections', '/api/directions']) {
        expect(permesso(robots, agente, percorso), `${agente} ${percorso}`).toBe(false);
      }
      expect(permesso(robots, agente, '/natale')).toBe(true);
    }
  });

  it('non lascia fuori nessuna pagina pubblica', () => {
    const chiuse = robotsTxt(ORIGINE)
      .split('\n')
      .filter((riga) => riga.startsWith('Disallow: '))
      .map((riga) => riga.slice('Disallow: '.length));

    for (const percorso of PAGINE_PUBBLICHE) {
      expect(chiuse.some((chiusa) => percorso.startsWith(chiusa))).toBe(false);
    }
  });

  it('indica la sitemap con un indirizzo assoluto', () => {
    expect(robotsTxt(ORIGINE)).toContain(`Sitemap: ${ORIGINE}/sitemap.xml`);
    expect(robotsTxt('http://localhost:3000')).toContain(
      'Sitemap: http://localhost:3000/sitemap.xml',
    );
  });

  it('vale per tutti i crawler', () => {
    expect(robotsTxt(ORIGINE).startsWith('User-agent: *\n')).toBe(true);
  });
});
