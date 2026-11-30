# 56. Le tabelle larghe sul telefono

**Priorità bassa, taglia piccola.** Trovata il 30 novembre 2026 con la voce
52. A 360 punti `DignityTable` (526 punti) e due tabelle di
`LillyConditionsTable` (443 e 369) escono dallo schermo, e la pagina si
scorre in orizzontale. Dalla 0.30.1 il disegno e i testi non si allargano più
con loro (`.griglia` in `app.css`).

**Come riprodurre**: `/?date=2026-10-27&time=22:15&house=7&locationId=3169070&timezone=Europe/Rome`
a 360 punti, `document.documentElement.scrollWidth`.

Da guardare insieme: a 360 punti le voci della figura di Lilly sono alte circa
7 punti (`TETTO` e `postaMigliore`, `packages/ruota`), e quelle della linea
del corso circa 9.

**La scelta da fare**: far scorrere la sola tabella (un contenitore con
`overflow-x`, raggiungibile da tastiera) o ridurne le colonne. Da guardare
anche le altre pagine.

**Versione**: nessuna risposta cambia e non arriva niente di nuovo; nessuna
cifra, o la terza se si aggiunge un comando. **Verifica**: nessuno scorrimento
della pagina a 360 punti su `/`, `/natale`, `/cielo` (`/vedica` è congelata).
