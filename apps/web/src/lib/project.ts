import { VEDICA } from '#lib/congelata.js';

/**
 * URL pubblico del repository.
 *
 * Non è un dettaglio di cortesia. L'AGPL, articolo 13, obbliga a offrire il
 * codice sorgente a chi usa il programma **attraverso la rete**: pubblicare
 * l'applicazione senza questo collegamento viola la licenza con cui è
 * distribuita Swiss Ephemeris. Lo stesso indirizzo è il recapito indicato
 * nell'informativa privacy.
 *
 * Finché è vuoto, l'interfaccia scrive il testo senza collegamento invece di
 * produrne uno rotto. **Chi mette in rete una propria copia deve cambiarlo con
 * l'indirizzo della sua**: l'obbligo riguarda il sorgente di ciò che sta
 * girando, e l'informativa dichiara titolare del trattamento chi gestisce
 * l'istanza, non chi ha scritto il programma.
 */
export const REPOSITORY_URL = 'https://github.com/lineadicomando/dodicisegni';

/** Scritto alla build da `vite.config.ts`, da `CONTACT_EMAIL`. */
declare const __DODICISEGNI_CONTATTO__: string | undefined;

/**
 * L'indirizzo di posta di chi gestisce l'istanza, nel piè di pagina.
 *
 * Viene dal `.env` e non sta qui per la stessa ragione per cui chi pubblica
 * una copia deve cambiare `REPOSITORY_URL`: è suo, non del programma. Vuoto,
 * il piè di pagina non scrive nessun contatto.
 */
export const CONTACT_EMAIL: string =
  typeof __DODICISEGNI_CONTATTO__ === 'string' ? __DODICISEGNI_CONTATTO__ : '';

/**
 * Come il sito si chiama, per esteso e in breve.
 *
 * L'abbreviazione non è un vezzo: sotto un'icona installata ci stanno sette
 * caratteri, e «dodicisegni» verrebbe troncato a metà parola. `12segni` ci sta
 * esatta ed è anche il dominio di servizio, quindi non è una terza forma
 * inventata qui. La usano il manifesto — dove è `short_name` — e i dati
 * strutturati, dove è l'`alternateName` con cui il sito si può cercare.
 */
export const SITE_NAME = 'dodicisegni';
export const SITE_SHORT_NAME = '12segni';

/**
 * Che cosa il sito calcola, in poche parole.
 *
 * Non è un motto: è l'elenco delle cose che ci sono, nell'ordine del menù,
 * che apre con l'oraria perché l'oraria è l'ingresso. Le ore planetarie e il
 * cielo del giorno restano fuori: stanno nella descrizione, qui sarebbero
 * un elenco e non più una riga. Un payoff vero — una promessa, un tono — qui
 * non avrebbe niente da promettere, perché il motore non interpreta e chi
 * arrivasse cercando un significato tornerebbe indietro subito.
 *
 * È lo `slogan` dei dati strutturati, che è il campo dove una cosa del
 * genere va dichiarata. Fino alla 0.28 era anche il titolo della pagina
 * d'ingresso, quando l'ingresso era il tema natale; ora l'ingresso è l'oraria
 * e si intitola col suo nome, come ogni altra sezione.
 */
export const SITE_TAGLINE = VEDICA
  ? 'Astrologia oraria, tema natale, transiti e vedica'
  : 'Astrologia oraria, tema natale e transiti';

/**
 * Che cos'è il sito, in una riga.
 *
 * Sta qui perché la dicono in due — il manifesto a chi installa
 * l'applicazione, i dati strutturati a chi la indicizza — e due copie della
 * stessa frase divergono alla prima correzione. Non è la descrizione delle
 * pagine: quella la dà ogni sezione con `components/Meta.svelte`, ed è più
 * stretta apposta.
 */
export const SITE_DESCRIPTION =
  `Astrologia oraria secondo Lilly, temi natali, transiti, ${VEDICA ? 'Jyotisha, ' : ''}cielo e ore planetarie, calcolati con le effemeridi Swiss Ephemeris.`;

/**
 * La licenza, nella forma che i dati strutturati vogliono: un indirizzo, non
 * una sigla. È la stessa che il piè di pagina nomina e che `LICENSE` riporta
 * per esteso — imposta da Swiss Ephemeris, vedi il README.
 */
export const LICENSE_URL = 'https://www.gnu.org/licenses/agpl-3.0.html';
