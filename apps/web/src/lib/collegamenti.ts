/**
 * Gli indirizzi del prompt, dall'origine di questa pagina e con la versione
 * che gira qui. Le regole stanno in `@dodicisegni/lettura`, che le divide con
 * la riga di comando.
 */

import {
  collegamentiNatale as natale,
  collegamentiOrari as orari,
  collegamentiRivoluzione as rivoluzione,
  type Collegamenti,
} from '@dodicisegni/lettura';
import { VERSION } from '#lib/version.js';

export { LARGHEZZA_PNG, origineRaggiungibile } from '@dodicisegni/lettura';

export const collegamentiNatale = (origine: string, parametri: URLSearchParams): Collegamenti | undefined =>
  natale(origine, parametri, VERSION);

export const collegamentiOrari = (origine: string, parametri: URLSearchParams): Collegamenti | undefined =>
  orari(origine, parametri, VERSION);

export const collegamentiRivoluzione = (origine: string, parametri: URLSearchParams): Collegamenti | undefined =>
  rivoluzione(origine, parametri, VERSION);
