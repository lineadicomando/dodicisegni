# 54. Gli antiscia sulla ruota

**Priorità bassa, taglia piccola.** Uno strato da accendere sulla ruota
dell'oraria, e del tema con la scuola di Lilly: un segno sul bordo per ogni
antiscion e contrantiscion, e l'asse 0° Cancro - 0° Capricorno. Le posizioni ci
sono già (`conditions.bodies[].antiscion` e `.contrantiscion`); Lilly ne ha solo
tavole (pp. 90-92, 181), il disegno è nostro.

## La scelta: che cosa vuol dire «cade su»

I luoghi, letti sull'immagine (`trascrizioni.md`):

| p. | Lilly | Che cosa dice della misura |
|---|---|---|
| 90 | «in the same degree by Conjunction, or casteth any Aspect unto it» | lo stesso grado |
| 164 | l'antiscion di Giove «in the ninth of ♌, the very Cusp of the second house», quello di Marte «upon the very degree ascending» | lo stesso grado, di una cuspide |
| 186 | «none of them fell exactly either upon the cusp of any materiall house, or with the exact degree of any Planet» | lo stesso grado, altrimenti non si usa |
| 187 | «onely I observe the Contrantiscion of ♄ fals neer to the degree of ♃», e lo usa nel giudizio | «neer», senza soglia |

Misurato il 30 novembre 2026 col motore, sulla figura di pp. 177-187: il «neer»
di p. 187 sono **3°00'** (2°50' sui numeri stampati), e nessun antiscion o
contrantiscion sta a meno di 2° da un pianeta o da una cuspide, che è ciò che p. 186
dice. Su 400 istanti del 2026 a Roma lo «stesso grado intero» capita in 120 figure,
entro 1° in 223: una soglia nostra ne accenderebbe quasi il doppio.

**A. Solo il disegno.** Segni e asse; chi guarda vede la vicinanza e la giudica.
Nessun campo, nessun predicato: terza cifra.

**B. Il disegno, e lo «stesso grado» come predicato.** Il motore dice quali
cadono sullo stesso grado intero di un pianeta o di una cuspide, con le pagine (90,
164, 186), come fa col partile di p. 106. Tre luoghi su quattro lo reggono. È un
fatto nuovo: campo in `core`, tabella, testo compatto, MCP, `/metodo`; seconda cifra.

**C. Una soglia per «neer».** Tre gradi, o le metà delle orbite. Nessun testo la dà.

**Scelta dal proprietario il 30 novembre 2026: A.** C è esclusa dal vincolo («nessun peso senza un autore
fuori dal repo»): tre gradi sarebbero ricavati da un esempio solo. Fra A e B, la
voce chiede un disegno, e A dà tutto ciò che B e il «neer» di p. 187 insieme: il
caso che Lilly usa davvero in quella figura, a tre gradi, B lo tacerebbe, mentre sul
bordo si vede. B inoltre prende una dottrina a metà, perché p. 90 conta anche chi
«casteth any Aspect» all'antiscion, e p. 92 gli dà una natura (sestile o trigono il
buono, quadrato o opposizione il contrantiscion): un predicato onesto dovrebbe
dire anche quelli, e non è più una voce piccola. Se un giorno l'oraria vorrà gli
antiscia fra i fatti, si apre una voce sua che parta da pp. 90-92 intere.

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
