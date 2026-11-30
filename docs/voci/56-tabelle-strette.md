# 56. Le tabelle larghe sul telefono

**Priorità bassa, taglia piccola; la sola delle tre che corregge qualcosa che si vede.**
Trovata il 30 novembre 2026 con la voce 52: su uno schermo stretto alcune tabelle escono
dal bordo, e l'intera pagina si scorre in orizzontale.

**Misurato** il 30 novembre 2026 a 360 punti, sul server compilato (lo spazio di una
tabella è 320). `/metodo` sta nei 360; le pagine di calcolo no:

| Pagina | La pagina si allarga a | Tabelle troppo larghe |
|---|---|---|
| oraria | 526 | dignità di Lilly 506, condizioni 423, conto 349 |
| natale, Lilly | 515 | distribuzione 458, dignità 495, condizioni 419, conto 334 |
| natale, Bonatti | 581 | distribuzione 458, dignità (9 colonne) 561 |
| transiti | 478 | distribuzione 458, aspetti 330 |
| cielo, Lilly | 530 | distribuzione 458, dignità 510, condizioni 423, conto 345 |
| elezione | 488 | ore planetarie 420, Luna vuota 468 |

La **distribuzione** non era nella voce, e c'è in ogni tema: con lei il difetto tocca
tutte le pagine, anche senza una scuola.

## La scelta

**A. Scorre la sola tabella**, in un contenitore con `overflow-x`.
**B. Meno colonne**, o abbreviate, sotto una certa larghezza.
**C. Una riga diventa una scheda** (`display: block` sotto i 30rem).

**Scelta dal proprietario il 30 novembre 2026: A per tutte, e in più B per la sola
distribuzione.**

- **A non toglie dati**, ed è la ragione che decide: in una tabella di dignità ogni
  colonna è una regola della scuola, e nasconderne una su un telefono mostrerebbe una
  dottrina a metà a chi non sa che manca. B in generale fa proprio questo.
- **C** rompe il confronto fra righe, che è ciò per cui una tabella di signori si
  guarda, e va riscritta per ciascuna delle sette.
- **La distribuzione** invece ha sette numeri di una cifra: è larga per le parole in
  testa («cardinale», «mutevole»). Sotto i 38rem, la soglia del menù, le intestazioni si
  abbreviano alla vista (`fuo`, `ter`, `car`, `mut`…) e restano intere per chi ascolta;
  nessun dato si perde, e la tabella più frequente non si scorre affatto.

## Come

- Un componente solo, `TabellaLarga.svelte`, che avvolge la tabella: `overflow-x: auto`,
  e **solo quando trabocca** `tabindex="0"`, `role="region"` e il nome preso dal titolo
  della sezione (`aria-labelledby`), perché si scorra da tastiera senza aggiungere
  fermate dove non serve. Un'ombra al bordo dice che c'è dell'altro.
- La prima colonna, col nome del corpo, resta ferma (`position: sticky`): scorrendo si
  deve sapere di chi è la riga.
- Il ruolo della tabella non si tocca: niente `display: block` su `<table>`, che lo
  toglie ai lettori di schermo.
- In stampa nessuno scorrimento: `overflow: visible`.

**Fuori dalla voce**: le scritte della figura di Lilly (circa 7 punti a 360) e della linea
del corso (circa 9). Il testo è in un SVG che si ingrandisce con le dita e si scarica, e
accanto c'è la ruota; ingrandirlo vuol dire ridisegnare la figura (`TETTO` e
`postaMigliore`), che è un'altra voce se qualcuno se ne lamenta.

**Versione**: nessuna risposta cambia e non arriva niente di nuovo; nessuna cifra.
**Verifica**: `document.documentElement.scrollWidth` uguale a 360 su `/`, `/natale`
(senza scuola e con le quattro), `/transiti`, `/cielo`, `/elezione`; scorrimento da
tastiera; Lighthouse a 100; la stampa di un tema; le tabelle a 1280 come prima.
