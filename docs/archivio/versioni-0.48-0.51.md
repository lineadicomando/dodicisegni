# Le versioni dalla 0.48.0 alla 0.51.0

Archiviate da `docs/storia.md` il 10 dicembre 2026.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.48.0 | il prompt per un'AI del Tema natale e dell'Astrologia oraria porta da dove vengono i dati: la versione, la pagina, la rotta JSON e i disegni in PNG (la ruota e, con l'ora nel tropicale e la scuola di Lilly, la figura col sistema di case della tabella; nell'oraria la figura e il corso, con l'istante fissato), con l'avvertenza che i disegni non portano le avvertenze. Niente indirizzi su `localhost` e nelle reti private. L'informativa lo dice | 78 |
| 0.49.0 | i prompt MCP `lettura_del_tema` e `lettura_oraria` allegano i disegni degli stessi dati in PNG, un messaggio ciascuno dopo il testo: la ruota e, con l'ora, la figura di Lilly del tema (col sistema di case della tabella; il Jyotisha, congelato, resta senza); la figura e la linea del corso dell'oraria. Il testo le nomina «allegata a questo messaggio», con l'avvertenza che non portano le avvertenze. Un disegno che non riesce si lascia fuori, e il testo non lo nomina | 78 |
| 0.49.1 | `--lettura --origine <url>` porta nel prompt della riga di comando gli indirizzi dei dati e dei disegni dello stesso tema su un sito dodicisegni (non localhost né reti private; solo tropicale), scritti da `parametriDelTema`. Gli indirizzi si compongono in `@dodicisegni/lettura`, per il sito e per la riga di comando. Nessuna risposta che c'era cambia | 78 |
| 0.50.0 | `robots.txt` apre agli agenti che aprono un link su richiesta (`Claude-User`, `ChatGPT-User`, `Perplexity-User`) le rotte che il prompt per un'AI porta, `/api/chart` e `/api/horary` coi loro disegni; per gli altri `/api/` resta chiuso. Claude non scaricava le immagini del prompt | 78 |
| 0.51.0 | la ruota del tema orario come immagine: `/api/horary/wheel` (anche con `antiscia=true`), `draw_horary_figure` con `form=ruota` e `--oraria --ruota`, con la Parte di Fortuna di Lilly come sulla pagina (`ruotaOraria`). Il prompt dell'oraria la porta: fra gli indirizzi sul sito, allegata in MCP. Cambia il testo dei due prompt dell'oraria | 79 |
