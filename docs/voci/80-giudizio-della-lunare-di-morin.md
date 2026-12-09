# 80. Il giudizio della rivoluzione lunare di Morin

**Priorità bassa. Aperta il 9 dicembre 2026**, staccata dalla voce 75. Oggi il documento
`RIVOLUZIONI` (`packages/lettura/src/rivoluzioni.ts`) giudica la solare con Lilly e la lunare la
descrive soltanto, senza attribuirla, perché il giudizio di Morin non è stato letto. Si legge insieme alla
**voce 84** (la solare di Morin scelta accanto a Lilly), sullo stesso libro.

**La fonte**: Morin, *Astrologia Gallica* (1661), libro XXIII, i capitoli dopo il IX (la figura
della lunare è a p. 634, già letta per la 66). In `texts/occidentale/morin-astrologia-gallica-1661`
l'OCR, solo per orientarsi, ne parla fra le righe 96600 e 102150 circa: latino a due colonne, una
ventina di pagine. Le immagini buone vengono da archive.org (`bub_gb_auvbdtmpi0IC`, pagina stampata
*p* = immagine n(*p* + 72)); il PDF locale è a bassa risoluzione. Si leggono tagliate a colonne, come
dice `trascrizioni.md`.

Da fare:

1. Leggere sull'immagine i capitoli sul giudizio della lunare, trascriverli, e dire se Morin ne dà
   uno proprio o rimanda alla solare (la sua, non quella di Lilly: una scuola entra intera).
2. Se c'è, la sezione COME LEGGERE UNA RIVOLUZIONE LUNARE diventa attribuita a Morin con le pagine,
   come la solare a Lilly; le prove di `lettura.test.ts` («lascia la lunare descrittiva») cambiano
   con lei. Se il testo pesa su dati che la tavola della lunare non ha, prima vanno nel motore.
3. Se non c'è, lo si scrive in `docs/esaminato.md` e la lunare resta descrittiva.

**Cifra**: la seconda, perché cambia il testo dei prompt delle rivoluzioni (come la 0.51.0); più su,
se entrano dati nuovi nella tavola. **Verifica**: le prove del documento, e il prompt di una lunare
letto da un modello, guardando che il giudizio sia attribuito a Morin con la pagina.
