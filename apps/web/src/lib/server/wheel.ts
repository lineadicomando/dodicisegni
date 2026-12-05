import { error } from '@sveltejs/kit';
import { paletteDi, type Palette } from '@dodicisegni/ruota';

/**
 * I parametri del disegno, comuni al tema e ai transiti.
 *
 * Stanno qui e non nell'endpoint per la stessa ragione degli altri lettori di
 * `lib/server`: due copie della stessa validazione divergono, e a divergere
 * sarebbe il messaggio d'errore — la parte che chi sbaglia legge davvero.
 */
export interface WheelOptions {
  formato: 'svg' | 'png';
  palette: Palette;
  /** Solo per il PNG: l'SVG è vettoriale e si scala da sé. */
  larghezza: number | undefined;
  /**
   * Il fondo del disegno, da `background`: quello del tema (`palette.sfondo`),
   * nessuno, o un colore dato da chi mostra il disegno su una pagina sua.
   */
  fondo: Fondo;
}

/** `#` seguito da tre o sei cifre esadecimali minuscole. */
export type Fondo = 'tema' | 'nessuno' | `#${string}`;

/**
 * Un valore non riconosciuto viene **rifiutato**, non ricondotto al
 * predefinito: chi scrive `theme=dark` deve sapere di aver sbagliato, invece
 * di ricevere un disegno chiaro e credere che il parametro non funzioni.
 */
export function readWheelOptions(parameters: URLSearchParams): WheelOptions {
  const formato = parameters.get('format') ?? 'svg';
  if (formato !== 'svg' && formato !== 'png') {
    throw error(
      400,
      `Formato "${formato}" non riconosciuto: attesi "svg" oppure "png".`,
      { code: 'FORMATO_NON_VALIDO' },
    );
  }

  const tema = parameters.get('theme') ?? 'chiaro';
  if (tema !== 'chiaro' && tema !== 'scuro') {
    throw error(
      400,
      `Tema "${tema}" non riconosciuto: attesi "chiaro" oppure "scuro".`,
      { code: 'TEMA_NON_VALIDO' },
    );
  }

  return {
    formato,
    palette: paletteDi(tema),
    larghezza: readLarghezza(parameters, formato),
    fondo: readFondo(parameters),
  };
}

/**
 * Le opzioni da passare a chi disegna: la palette del tema col fondo scelto, e
 * se dipingerlo. Cambia solo il fondo, e con lui i tasselli che staccano un
 * segno dalle linee; i colori dei glifi restano quelli del tema.
 */
export function disegnoDi({ palette, fondo }: WheelOptions): { palette: Palette; fondo: boolean } {
  if (fondo === 'nessuno') return { palette, fondo: false };
  if (fondo === 'tema') return { palette, fondo: true };
  return { palette: { ...palette, sfondo: fondo }, fondo: true };
}

/**
 * `background=none` o `background=11141b`, per chi mette il disegno su una
 * pagina col fondo di un altro colore. Il `#` si può omettere, ed è meglio:
 * nell'indirizzo va scritto `%23`.
 *
 * Un colore lontano da quello del tema si accetta: i glifi sono scelti per
 * stare sopra 4,5:1 sul fondo del loro tema, e se lo scarto li spegne è chi
 * sceglie il colore a vederlo, non noi.
 */
function readFondo(parameters: URLSearchParams): Fondo {
  const grezzo = parameters.get('background');
  if (grezzo === null) return 'tema';
  if (grezzo === 'none') return 'nessuno';
  const esadecimale = grezzo.startsWith('#') ? grezzo.slice(1) : grezzo;
  if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(esadecimale)) {
    throw error(
      400,
      `Fondo "${grezzo}" non riconosciuto: attesi "none" oppure un colore esadecimale di tre o sei cifre, come "11141b".`,
      { code: 'FONDO_NON_VALIDO' },
    );
  }
  return `#${esadecimale.toLowerCase()}`;
}

/**
 * Gli antiscia sulla ruota: `antiscia=true`. Sono di Lilly, e il tema si
 * calcola allora con la sua scuola; con un'altra, o nel siderale, si rifiuta.
 */
export function readAntiscia(parameters: URLSearchParams): boolean {
  const grezzo = parameters.get('antiscia');
  if (grezzo === null || grezzo === 'false') return false;
  if (grezzo !== 'true') {
    throw error(400, `Valore di "antiscia" non valido: "${grezzo}". Attesi "true" oppure "false".`, {
      code: 'ANTISCIA_NON_VALIDI',
    });
  }
  if (parameters.get('zodiac') === 'siderale') {
    throw error(400, 'Gli antiscia sono della scuola di Lilly, che è tropicale: togli "zodiac=siderale".', {
      code: 'ANTISCIA_NON_VALIDI',
    });
  }
  const scuola = parameters.get('dignitySchool');
  // Vuota è assente, come in `readChartOptions`.
  if (scuola && scuola !== 'lilly') {
    throw error(400, `Gli antiscia sono della scuola di Lilly: togli "dignitySchool=${scuola}".`, {
      code: 'ANTISCIA_NON_VALIDI',
    });
  }
  return true;
}

function readLarghezza(
  parameters: URLSearchParams,
  formato: 'svg' | 'png',
): number | undefined {
  const grezza = parameters.get('width');
  if (grezza === null) return undefined;

  if (formato === 'svg') {
    throw error(
      400,
      'Il parametro "width" vale solo con format=png: un SVG si scala da sé.',
      { code: 'LARGHEZZA_SENZA_PNG' },
    );
  }

  const larghezza = Number(grezza);
  // Il tetto non è un capriccio: la rasterizzazione costa, e chiedere
  // diecimila punti sarebbe un modo economico di tenere occupato il server.
  if (!Number.isFinite(larghezza) || larghezza < 200 || larghezza > 4000) {
    throw error(
      400,
      'Valore di "width" non valido: attesi fra 200 e 4000 punti.',
      { code: 'LARGHEZZA_NON_VALIDA' },
    );
  }

  return larghezza;
}
