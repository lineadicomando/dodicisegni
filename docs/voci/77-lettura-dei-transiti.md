# 77. Il prompt per un'AI nei transiti

**Priorità bassa. Aperta il 6 dicembre 2026**, dopo la 75 e la 76. La regola è in
`docs/decisioni.md`, *Il sito, la lingua e il progetto*. **Con un autore**, scelto dal proprietario il 6 dicembre 2026.

`/transiti` non ha `StrumentiLettura`. Le tavole ci sono: `formatTransitsCompact`,
`formatPassagesCompact` (gli istanti esatti) e `formatActiveTransitsCompact`, servite da
`/api/transits`, `/api/transits/passages` e `/api/transits/active` con `format=compact`.

Il nodo: il registro attribuito vuole un autore fuori dal repo, e i transiti il motore li calcola con
orbite sue, non con un testo. Due strade:

- **un autore**, da leggere prima di scrivere: Hand, *Planets in Transit* (1976), o i transiti di
  Lilly nel giudizio delle rivoluzioni (libro III), se bastano. Con l'autore, il giudizio
  attribuito; le orbite del motore andrebbero confrontate con le sue;
- **senza autore**, il documento resta sul fronte descrittivo: le dinamiche del periodo e la
  formula delle dasha (quando cambia la stagione, non che cosa porterà), con le date prese solo dai
  passaggi esatti della tavola.

Il proprietario ha scelto la prima (6 dicembre 2026). Quale autore resta da leggere: Hand o Lilly,
o entrambi accanto, ciascuno col suo giudizio e mai fusi.

## Da fare

0. **L'autore.** Hand, *Planets in Transit*, è in `texts/occidentale/hand-planets-in-transit-1976`
   dal 6 dicembre 2026 (sulle orbite, per cominciare, la «Rule 2» di p. 18: «there is no such thing
   as an "orb"»); Lilly è già in `texts/`. Leggere come giudica un transito e con quali
   orbite, e confrontarle con quelle del motore. Se divergono, il giudizio attribuito vale solo
   entro le sue, e il documento lo dice.

1. **Il documento** `packages/lettura/src/transiti.ts`, fuori da `SISTEMI`. La tavola dei transiti
   porta solo i punti natali colpiti: il prompt deve portare anche la tavola natale
   (`formatChartCompact`), o il modello inventa il contesto.
2. **Le prove**, come per la 75.
3. **Le superfici**: il pulsante in `/transiti`; `--lettura` con `--transits`, `--passages` e
   `--attivi` (oggi rifiutate da `cli.ts`); un prompt MCP `lettura_transiti`; il README.

**Cifra**: la **terza**. **Verifica**: le prove; il prompt in un modello, guardando che le date
citate siano tutte nella tavola; il pulsante nel browser.
