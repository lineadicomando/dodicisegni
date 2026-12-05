import { computeNatalChart } from '@dodicisegni/core';
import { readBirth, readChartOptions } from '#lib/server/birth.js';
import { toHttpError } from '#lib/server/errors.js';
import { isHttpError } from '#lib/server/place.js';
import { readAntiscia, readWheelOptions } from '#lib/server/wheel.js';
import { disegnoResponse } from '#lib/server/wheel-response.js';
import type { RequestHandler } from './$types';

/**
 * `GET /api/chart/wheel?date=1968-03-12&time=14:30&locationId=3172394`
 *
 * La ruota, disegnata. È l'unico endpoint che non restituisca JSON, e serve a
 * chi il tema deve **mostrarlo**: l'interfaccia il disegno se lo fa da sé, ma
 * un agente no — e un modello non vede un SVG, lo legge come testo. È per
 * questo che `format=png` esiste e non è un vezzo.
 *
 * Non aggiunge niente al calcolo: gli stessi parametri di `/api/chart` danno
 * gli stessi dati, qui in forma di immagine invece che di numeri. Nessuna
 * avvertenza vi compare — un disegno non ha modo di dirle — quindi chi lo
 * mostra dovrebbe aver chiesto anche il tema.
 *
 * `antiscia=true` segna sul bordo dello zodiaco gli antiscia (pieni) e i
 * contrantiscia (vuoti) dei sette, col loro asse (Lilly, pp. 90-92), e calcola
 * con la sua scuola: con un'altra, o nel siderale, è `ANTISCIA_NON_VALIDI`. Il
 * disegno è nostro, e non dice quali cadono su qualcosa.
 *
 * Il disegno: `format` (`svg`, default, o `png`), `theme` (`chiaro`, default,
 * o `scuro`), `width` (solo col PNG, fra 200 e 4000) e `background`, per chi
 * mostra la ruota su una pagina sua. Senza, il fondo è quello del tema;
 * `background=11141b` (il `#` si omette) lo dipinge di quel colore, e
 * `background=none` lo toglie: il file è trasparente, salvo i tasselli che
 * staccano etichette e glifi dalle linee, che restano del colore del tema, e il
 * contrasto dei glifi passa a chi lo mostra. Cambia solo il fondo, i colori restano quelli del
 * tema, scelti per stare sopra 4,5:1 sul suo fondo: un colore lontano si
 * accetta, ma può spegnerli. Un valore diverso è `FONDO_NON_VALIDO`.
 */
export const GET: RequestHandler = ({ url, setHeaders }) => {
  try {
    const { birth } = readBirth(url.searchParams);
    const options = readChartOptions(url.searchParams);
    const antiscia = readAntiscia(url.searchParams);
    const chart = computeNatalChart(birth, antiscia ? { ...options, dignitySchool: 'lilly' } : options);
    const disegno = readWheelOptions(url.searchParams);

    // Come `/api/chart`: memorizzabile perché funzione pura dei suoi
    // parametri, ma solo dal browser di chi l'ha chiesta — nell'indirizzo c'è
    // una data di nascita.
    setHeaders({ 'cache-control': 'private, max-age=86400' });

    return disegnoResponse(chart, disegno, { aspettiMinori: options.minorAspects ?? false, antiscia });
  } catch (cause) {
    if (isHttpError(cause)) throw cause;
    toHttpError(cause);
  }
};
