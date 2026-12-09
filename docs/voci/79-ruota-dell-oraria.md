# 79. La ruota dell'oraria come immagine

**Priorità bassa. Aperta il 9 dicembre 2026**, staccata dalla voce 78.

La pagina dell'oraria disegna la ruota, ma nessuna rotta la dà come immagine: ci sono
`/api/horary/figura` e `/api/horary/corso`, non una `/api/horary/wheel`. Per questo il prompt
dell'oraria (0.48.0) porta la figura di Lilly e il corso, e non la ruota.

`/api/chart/wheel` con lo stesso istante e luogo non la sostituisce: la ruota della pagina porta
la Parte di Fortuna di Lilly (p. 145), che nella risposta dell'oraria sta fra le condizioni e non
nella carta (`cartaRuota` in `routes/+page.svelte`), e le case di Regiomontano con la scuola di Lilly.

**Da fare**: `/api/horary/wheel` con gli stessi parametri di `/api/horary` e quelli del disegno
(`format`, `theme`, `width`, `background`), che disegni la stessa carta della pagina; poi la ruota
fra le immagini di `collegamentiOrari` (`apps/web/src/lib/collegamenti.ts`) e fra quelle allegate dal
prompt MCP `lettura_oraria` (`componiOraria` in `packages/mcp/src/prompts.ts`, dalla 0.49.0); se serve
agli agenti, in `draw_horary_figure` o in un tool. Le superfici: `docs/lavorare.md`, *Le superfici di un disegno*.

**Cifra**: la terza per la rotta; la seconda quando il prompt dell'oraria cambia. **Verifica**: la
ruota della rotta uguale a quella della pagina (stessa Parte di Fortuna, stesse cuspidi), e la prova
di `collegamenti.test.ts` che manda gli indirizzi alle rotte vere.

**Fatta il 9 dicembre 2026 (0.51.0).** `ruotaOraria` in `packages/ruota` (`wheel.ts`) dà la carta della
ruota con la Parte di Fortuna di Lilly, ed `ETICHETTA_RUOTA_ORARIA` la sua etichetta: le usano la pagina,
`/api/horary/wheel` (anche con `antiscia=true`), `draw_horary_figure` con `form=ruota`, il prompt MCP
`lettura_oraria` (tre immagini allegate), `--oraria --ruota` della CLI e gli indirizzi del prompt del sito
(`collegamentiOrari`). La prova della rotta confronta il suo SVG con `ruotaSvg(ruotaOraria(…))`.
