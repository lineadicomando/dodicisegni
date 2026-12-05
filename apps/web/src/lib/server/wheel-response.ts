import {
  corsoSvg,
  figuraSvg,
  quadroSvg,
  ruotaSvg,
  type Figura,
  type LineaCorso,
  type OpzioniDisegno,
  type OpzioniQuadro,
  type SquareChart,
  type WheelChart,
} from '@dodicisegni/ruota';
import { corsoPng, figuraPng, quadroPng, ruotaPng } from '@dodicisegni/ruota/png';
import { error } from '@sveltejs/kit';
import { disegnoDi, type WheelOptions } from './wheel';

/**
 * Il disegno come risposta HTTP.
 *
 * Sta a parte perché è l'unico punto in cui `@dodicisegni/ruota/png` viene
 * importato dall'applicazione, e quell'import porta con sé un modulo nativo:
 * tenerlo in un file di `lib/server` lo mette fuori dalla portata del bundle
 * del browser per costruzione, non per attenzione.
 */
export function disegnoResponse(
  chart: WheelChart,
  opzioni: WheelOptions,
  extra: OpzioniDisegno = {},
): Response {
  const { formato, larghezza } = opzioni;
  const disegno: OpzioniDisegno = { ...extra, ...disegnoDi(opzioni) };

  if (formato === 'png') {
    const png = ruotaPng(chart, { ...disegno, ...(larghezza ? { larghezza } : {}) });
    // `Uint8Array` e non il `Buffer`: il corpo di una `Response` vuole un
    // BodyInit, e un Buffer ci arriva solo perché ne è una sottoclasse.
    return new Response(new Uint8Array(png), {
      headers: { 'content-type': 'image/png' },
    });
  }

  return new Response(ruotaSvg(chart, disegno), {
    headers: { 'content-type': 'image/svg+xml; charset=utf-8' },
  });
}

/**
 * Il quadro vedico come risposta HTTP.
 *
 * Sta accanto alla ruota e non in un file suo per la ragione scritta sopra:
 * questo è **l'unico punto** in cui l'applicazione importa il modulo nativo
 * del PNG, e vale la pena che resti uno.
 */
export function quadroResponse(
  chart: SquareChart,
  { formato, palette, larghezza, fondo }: WheelOptions,
  extra: Omit<OpzioniQuadro, 'palette'> = {},
): Response {
  // La vedica è congelata (`congelata.ts`): il fondo scelto è venuto dopo, e
  // al quadro non arriva.
  if (fondo !== 'tema') {
    throw error(400, 'Il parametro "background" non vale per il quadro.', { code: 'FONDO_NON_VALIDO' });
  }
  const disegno: OpzioniQuadro = { ...extra, palette };

  if (formato === 'png') {
    const png = quadroPng(chart, { ...disegno, ...(larghezza ? { larghezza } : {}) });
    return new Response(new Uint8Array(png), {
      headers: { 'content-type': 'image/png' },
    });
  }

  return new Response(quadroSvg(chart, disegno), {
    headers: { 'content-type': 'image/svg+xml; charset=utf-8' },
  });
}

/** La figura di Lilly come risposta HTTP, accanto agli altri disegni per la stessa ragione. */
export function figuraResponse(figura: Figura, opzioni: WheelOptions): Response {
  const { formato, larghezza } = opzioni;
  const disegno = disegnoDi(opzioni);
  if (formato === 'png') {
    const png = figuraPng(figura, { ...disegno, ...(larghezza ? { larghezza } : {}) });
    return new Response(new Uint8Array(png), {
      headers: { 'content-type': 'image/png' },
    });
  }

  return new Response(figuraSvg(figura, disegno), {
    headers: { 'content-type': 'image/svg+xml; charset=utf-8' },
  });
}

/** La linea del corso come risposta HTTP. L'altezza non è quella della larghezza. */
export function corsoResponse(linea: LineaCorso, opzioni: WheelOptions): Response {
  const { formato, larghezza } = opzioni;
  const disegno = disegnoDi(opzioni);
  if (formato === 'png') {
    const png = corsoPng(linea, { ...disegno, ...(larghezza ? { larghezza } : {}) });
    return new Response(new Uint8Array(png), {
      headers: { 'content-type': 'image/png' },
    });
  }

  return new Response(corsoSvg(linea, disegno), {
    headers: { 'content-type': 'image/svg+xml; charset=utf-8' },
  });
}
