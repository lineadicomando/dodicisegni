# 57. L'astrologia vedica si congela

**Priorità alta.** Deciso dal proprietario il 30 novembre 2026: il progetto si
concentra sull'occidentale, e su Lilly. La vedica esce dalla pubblicazione e
il codice resta, compilato e provato, dietro un interruttore solo,
`DODICISEGNI_VEDICA=1`, spento di fabbrica. La 0.31.0 è l'ultima che la
pubblica, coi tre difetti della voce 49 corretti.

**Versione**: seconda cifra (0.32.0): spariscono indirizzi, tool e opzioni.

## Che cosa si spegne

| Superficie | Da spento |
|---|---|
| `/vedica`, `/metodo/{nakshatra,dasha,varga,drishti,panchanga}`, `/glossario/jyotisha` | 404, con la pagina che spiega; fuori da menù, sitemap e manifesto |
| `/api/jyotish`, `/api/jyotish/quadro` | 404 con codice `SISTEMA_CONGELATO` |
| Prosa di `/metodo`, `/glossario`, `/privacy`, slogan e descrizione del sito | non la nominano |
| MCP: `compute_jyotisha_chart`, `draw_jyotisha_chart`, il `sistema` di `lettura_del_tema`, le istruzioni del server | non registrati, non nominati |
| CLI: `--nakshatra`, `--dasha`, `--livelli`, `--anno-dasha`, `--varga`, `--hora`, `--drishti`, `--drishti-nodi`, `--quadro`, `--panchanga`, `--sistema jyotisha` | rifiutate (uscita 2) e fuori da `--help` |

Sul sito l'interruttore si legge **alla build** (anche il client lo deve
sapere); nella CLI e nel server MCP all'avvio.

## Che cosa resta

Motore, disegni, documento di lettura, tabelle Svelte, rotte e prove. Lo
zodiaco siderale di tema, cielo e transiti, che non passa dai moduli Jyotisha.

## Verifica

- Da spento, nessuna pagina, descrizione MCP, aiuto della CLI, sitemap o
  manifesto nomina la vedica: una prova, guardata cadere.
- Da acceso, tutto com'era nella 0.31.0: il fascicolo canonico non cambia.
- Provato a mano sul server compilato, nei due stati.
