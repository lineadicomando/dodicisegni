# 65. Le ascensioni lunghe e brevi calcolate a ogni latitudine

**Priorità bassa. Aperta il 5 dicembre 2026**, dalla chiusura della 62: il proprietario ha
scelto il criterio del segno contro la sfera retta (`docs/decisioni.md`, *L'oraria*, «Le
ascensioni a sud»).

Oggi la classe del segno è la lista fissa di p. 92 (♋-♐ lunghi, ♑-♊ brevi), e
`ascensioniNote` in `packages/core/src/oraria-lilly.ts` la tace dall'equatore in giù, con un
avviso. Da fare: la classe si calcola, ascensione obliqua del segno alla latitudine di chi
chiede contro la sua ascensione retta (minore: breve; maggiore: lungo), con la fonte al-Biruni
§378 e Lilly p. 754.

- A nord deve dare la lista di p. 92 a ogni latitudine sotto il circolo polare: le prove della
  61 non cambiano.
- A sud la lista si rovescia, e il dato lo dice: il rovesciamento viene dal criterio, nessun
  testo lo scrive.
- All'equatore nessun segno è lungo o breve: il dato si tace, con un avviso.
- Oltre i circoli polari un segno che non sorge non ha classe: da vedere che cosa fa oggi il
  codice a nord, e fare lo stesso a sud.

**Superfici**: `oraria-lilly.ts` (`ascensioniNote`, le regole e l'avviso), `types.ts` (il
commento del campo `ascensions`), `format.ts`, la descrizione del tool in
`packages/mcp/src/tools.ts`, `packages/lettura/src/oraria.ts`, e sul web
`HoraryAscensionTable.svelte`, `lib/ascensione.ts` e la rotta `api/horary`.

**Cifra**: la seconda, perché cambia la risposta a sud (0.43.0). **Verifica**: un'oraria a
Sydney con la lista rovesciata, una a Quito (0°13' S) con i segni ♊, ♑, ♍ e ♎ ancora nella
classe del criterio, una a 0° senza classe; le prove della 61 a nord intatte; il fascicolo
canonico riscritto se ha un caso a sud.
