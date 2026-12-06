# 76. Il prompt per un'AI nelle relazioni

**Priorità media. Aperta il 6 dicembre 2026**, dopo la 75, che porta la prova comune e la forma dei
documenti che giudicano. La regola è in `docs/decisioni.md`, *Il sito, la lingua e il progetto*.

`/relazioni` non ha `StrumentiLettura`. Le tavole ci sono: `formatSynastryCompact` (Tolomeo e Davison
in due sezioni) e `formatCompositeCompact` (Hand), servite da `/api/synastry` e `/api/composite` con
`format=compact`. Gli autori sono tre, e il motore ne segue i testi (`docs/decisioni.md`, *Le
tecniche del tema natale*, *Relazioni*). Dalla 0.47.1 c'è anche il tema di relazione di Davison
(`formatDavisonCompact`, `/api/davison`), una figura intera, che Davison legge nel cap. 10 (pp. 249-313, `texts/occidentale/davison-synastry-1983`):
il documento deve dire come si legge accanto alla sinastria e al composito.

## Da fare

1. **Il documento** `packages/lettura/src/relazioni.ts`, fuori da `SISTEMI`. Deve dire:
   - le tre scuole stanno separate anche nella lettura: Tolomeo per segno sui luminari, Davison con
     le sue orbite, Hand sul composito. Nessun giudizio fuso e **nessun punteggio di
     compatibilità**: il motore non ne dà e la decisione delle Relazioni lo esclude;
   - che cosa si legge al posto del verdetto: le dinamiche fra i due temi (fronte descrittivo) e,
     attribuito, ciò che ciascun autore dice della configurazione, con la pagina;
   - se le orbite di Davison sono state cambiate da chi consulta (la tavola lo dice), il giudizio
     su quegli aspetti non è più di Davison.
   Il documento tropicale vieta la compatibilità perché «il secondo non ce l'hai»: qui il secondo
   tema c'è, e il divieto diventa la regola di sopra.
2. **Una riga accanto al pulsante** (deciso dal proprietario il 6 dicembre 2026): il prompt porta
   i dati di nascita di due persone. Il sito non li trattiene; chi copia ne fa quello che vuole e ne
   risponde. La riga lo dice, senza altri ostacoli.
3. **Le prove**, come per la 75, più quelle proprie: tre scuole non fuse, niente punteggio.
4. **Le superfici**: il pulsante in `/relazioni` (sinastria e composito, quello che la pagina
   mostra); `--lettura` con `--sinastria` e `--composito`; un prompt MCP `lettura_relazione`; il
   README.

**Cifra**: la **terza**. **Verifica**: le prove; il prompt in un modello su due temi di prova,
guardando che le scuole restino separate e che non esca un voto; il pulsante nel browser.
