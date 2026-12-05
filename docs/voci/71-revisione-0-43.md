# 71. La revisione del codice cambiato dalla 0.38 alla 0.43

**Priorità alta. Aperta il 5 dicembre 2026**, da una revisione chiesta dal proprietario:
letto tutto il codice cambiato da `107737f` (chiusura della voce 49) in `core`, `apps/web`,
`ruota`, `mcp` e `lettura`. Nessun vincolo di `CLAUDE.md` violato; i difetti:

1. **Oltre i 78,5° l'oraria dice «all'equatore».** `computeHoraryLilly` toglie `ascensions`
   quando nessun segno ha classe, e `formatHoraryCompact` e `HoraryAscensionTable.svelte`
   leggono l'assenza come equatore; ma oltre 90° − 11,47° nemmeno ♈ ♍ ♎ ♓ sorgono interi.
   Riprodurre: `dodicisegni --oraria 7 --lat 80 --lon 15 --on 2026-12-05 --at 12:00 --tz UTC`
   (anche `-80`). L'equatore si riconosce dalla latitudine.
2. **A sud del circolo polare l'avviso del sud contraddice quello polare**
   (`avvisiDelleAscensioni`): a −70° nomina i due gruppi di sei segni, mentre la classe resta
   a ♈ ♍ ♎ ♓.
3. **La Parte di Fortuna a p. 208** nella descrizione di `compute_horary` e in
   `lettura/src/oraria.ts`: è p. 145, come dicono motore e testo compatto.
4. **«ad vac.» nella descrizione di `draw_horary_figure`**: dice «ad» le applicazioni in
   orbita, ma dopo «ad vac.» il cartiglio porta le prime due del segno, fuori orbita (p. 439).
5. **`FiguraLilly.svelte` perde il riquadro del corpo scelto** dopo un ricalcolo che dà lo
   stesso SVG (scelto Marte, si accendono gli aspetti minori): l'effetto delle classi non
   dipende dai rettangoli rifatti.
6. Minori: il commento della rotta `api/chart/wheel` su `background=none` promette un file
   trasparente, ma i tasselli restano del colore del tema; il commento di `CartiglioLuna.da`
   dice «l'ultima separazione» e il codice prende la più stretta in orbita; `readAntiscia`
   rifiuta `dignitySchool=` vuoto, che `readChartOptions` tratta come assente.
7. **Le prove dell'oraria cadono per tempo sotto carico**: in `core/test/oraria-lilly.test.ts`,
   `ruota/test/figura.test.ts` (il cartiglio) e `ruota/test/antiscia.test.ts` ogni caso chiama
   `computeHoraryLilly` coi 5 s di default; quella delle 24 figure ha toccato 45 s su 30.

**Superfici**: `oraria-lilly.ts`, `format.ts`, `HoraryAscensionTable.svelte`,
`FiguraLilly.svelte`, `lib/server/wheel.ts`, la rotta `api/chart/wheel`, `ruota/src/figura.ts`,
`mcp/src/tools.ts`, `lettura/src/oraria.ts`, le prove nominate.

**Cifra**: la seconda se cambia il testo compatto o una descrizione (1-4); la dice il
fascicolo canonico. **Verifica**: un'oraria a ±80° che non nomina l'equatore, una a −70° il
cui avviso del sud nomina solo i segni con classe, le prove verdi anche rilanciate sotto carico.
