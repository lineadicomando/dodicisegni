# 53. La linea del corso nell'oraria

**Priorità media, taglia media.** Chiesta dal proprietario il 30
novembre 2026. Un disegno nel tempo di ciò che `SignCourseTable.svelte` dà
in righe: a sinistra dell'istante della domanda le separazioni, a destra
applicazioni, stazioni e cambio di segno, una riga per significatore e una
per la Luna. Rende visibile la distinzione che la ruota non fa (applica o
separa) e i modi dell'oraria: traslazione, collezione, proibizione,
frustrazione, refranazione.

**È nostra, non di Lilly**: di suo c'è solo la riga del cartiglio («☽ a …
ad …», voce 52, chiusa: `cartiglioLuna` in `packages/ruota`). La pagina lo dichiara; niente giudizi né colori di buono e
cattivo.

**I dati ci sono**: `courses` (`SignCourse`: `separations`, `events`,
`entered`, `voids`), e `perfections` e `impediments` coi loro `events`, da
legare ai punti della linea (chi trasferisce o proibisce è `by`).

**Le scelte da fare**:

- la scala: il corso della Luna dura due giorni, quello di Saturno anni. Una
  scala per riga, o una scala per eventi e non per tempo;
- il tetto alle separazioni: in una figura di prova (Roma, 30 novembre 2026
  alle 12, casa 7) Saturno ne aveva 106, quasi tutte della Luna. Le
  separazioni con la Luna dalle righe dei pianeti lenti si possono togliere,
  ma va detto sul disegno;
- componente della pagina soltanto, o anche `packages/ruota` con rotta e
  tool (proposta: prima la pagina).

**Versione**: terza cifra. **Verifica**: figure con ciascun modo
(`oraria-lilly.test.ts` ne ha), l'ordine degli eventi contro la tabella, il
disegno a 360 punti, un testo equivalente per chi non lo vede.
