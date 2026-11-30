# 54. Gli antiscia sulla ruota

**Priorità bassa, taglia piccola.** Uno strato da accendere sulla ruota
dell'oraria, e del tema con la scuola di Lilly: un segno sul bordo per ogni
antiscion e contrantiscion, e l'asse 0° Cancro - 0° Capricorno. Le posizioni ci
sono già (`conditions.bodies[].antiscion` e `.contrantiscion`); Lilly ne ha solo
tavole (pp. 90-92, 181), il disegno è nostro.

**La scelta è presa**: solo il disegno, senza campi né predicati (`docs/decisioni.md`,
*L'oraria*). I luoghi, letti sull'immagine, in `trascrizioni.md`.

## Come

- Strato **spento** all'inizio, un interruttore sotto la ruota accanto a
  `SceltaDisegno`; solo dove ci sono `conditions` (oraria, tema e cielo con Lilly).
  Nel siderale non c'è: senza scuola non ci sono condizioni.
- Segno sul bordo interno dello zodiaco, col glifo del pianeta in piccolo:
  pieno l'antiscion, vuoto il contrantiscion; l'asse tratteggiato. Isolando un corpo
  restano i suoi due segni. Etichetta a parole per chi non vede il disegno.
- Geometria in `packages/ruota` (`wheel.ts`), una sola per pagina, SVG e PNG; nelle
  rotte di disegno e nei tool MCP un parametro `antiscia`, falso se manca.
- Una riga sotto il disegno: «Lilly, pp. 90-92; il disegno è nostro, e non dice quali
  cadono su qualcosa».

**Versione**: terza cifra. **Verifica**: la tavola di p. 181, segno per segno; sulla
figura di p. 187 il contrantiscion di Saturno a 3° da Giove; per p. 164 manca la
figura, a p. 162, da salvare in `pagine/` prima di citarla in una prova.
