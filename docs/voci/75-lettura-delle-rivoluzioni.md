# 75. Il prompt per un'AI nelle rivoluzioni

**Priorità media. Aperta il 6 dicembre 2026.** La prima delle tre voci sul prompt fuori dal natale e
dall'oraria; la regola è in `docs/decisioni.md`, *Il sito, la lingua e il progetto* (il registro
attribuito diventa la regola di ogni lettura che giudica).

Oggi `/rivoluzioni` non ha `StrumentiLettura`, e la CLI rifiuta `--lettura` fuori dal tema natale. La
tavola c'è già: `formatReturnCompact` (con la Fortuna di p. 736, le case incrociate di p. 737 e i
ritorni del cap. CLXXIII) e `formatProfectionsCompact`, servite da `/api/returns` e
`/api/profections` con `format=compact`.

## Da fare

1. **Le fonti.** Leggere in Christian Astrology come Lilly giudica la rivoluzione solare e le
   profezioni dell'anno (libro III, i capitoli delle rivoluzioni), con le immagini in `pagine/` e
   le trascrizioni (`docs/fonti.md`). Il documento attribuisce a Lilly solo ciò che ha una pagina.
   Per la lunare di Morin, lo stesso; se il giudizio non si legge, il documento resta descrittivo
   per la lunare.
2. **La prova comune.** In `packages/lettura/test/lettura.test.ts` le clausole che ogni documento
   deve portare girano su `SISTEMI`, e l'oraria le ha a parte. Con tre documenti nuovi che non sono
   sistemi, il blocco «ogni documento di lettura» va fatto girare su un elenco di tutti i
   documenti. «Niente previsioni datate» diventa due prove: il tropicale e il vedico la tengono;
   i documenti che giudicano portano il registro attribuito, le date solo dalla tavola e i divieti
   rimasti (diagnosi, numeri fortunati, gioco).
3. **Il documento** `packages/lettura/src/rivoluzioni.ts`, fuori da `SISTEMI` come l'oraria (legge
   un anno, non una nascita), con una funzione di composizione accanto a
   `letturaOrariaDaIncollare`. Da decidere scrivendolo: se il prompt porta anche la tavola natale
   (la rivoluzione si legge sul radix) e le profezioni sotto la solare, come le mostra la pagina.
4. **Le superfici** (skill `nuova-funzione`): il pulsante in `/rivoluzioni`, con `fetchReturnsCompact`
   e `fetchProfectionsCompact` da aggiungere in `lib/api.ts` accanto a `fetchReturns`; `--lettura` con `--rivoluzione` nella CLI; un
   prompt MCP `lettura_rivoluzione` in `packages/mcp/src/prompts.ts`; il README.
5. **I documenti del progetto.** «Un documento per sistema, più l'oraria» (`CLAUDE.md`, *Mappa* e
   *Vincoli*; `docs/vincoli.md`; il commento di `lettura.ts`) diventa «un documento per sistema o
   per tecnica»; i prompt MCP in `CLAUDE.md` passano da due a tre.

**Cifra**: la **terza** (un prompt e un pulsante che nessun indirizzo dava). Il fascicolo canonico
non dovrebbe cambiare. **Verifica**: le prove del documento; il prompt incollato in un modello su
un tema di prova, guardando che il giudizio sia attribuito con la pagina e che non compaiano date
assenti dalla tavola; il pulsante nel browser.
