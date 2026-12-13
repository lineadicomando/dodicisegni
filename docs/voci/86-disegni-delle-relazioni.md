# 86. I disegni delle relazioni

**Priorità bassa, da valutare. Aperta il 10 dicembre 2026** su richiesta del proprietario: dare a
`/relazioni` una rappresentazione grafica dei dati, che oggi sono solo tabelle.

## Le due strade da valutare

- **Le carte relazionali in uso comune**, ciascuna con la sua scuola:
  - la **bi-ruota della sinastria**: un tema dentro e l'altro fuori, con gli aspetti di Davison al
    centro. La bi-ruota c'è già per i transiti (`transitWheelPoints` in `ruota/src/wheel.ts`), e
    il secondo tema prenderebbe il posto del cielo in transito; da decidere quale tema sta dentro, o
    se si scambiano;
  - la **ruota del tema di Davison**: è una figura vera, e la ruota natale dovrebbe bastare così com'è;
  - la **ruota del composito di Hand**: punti medi, case solo con la residenza, l'Ascendente medio come
    punto a sé e non come cuspide, i due punti medi oltre i 150°. È la più delicata da disegnare
    senza tradirla.
- **Grafici ispirati ai tradizionali ma rielaborati** per una relazione: per esempio i quattro
  luminari di Tolomeo per segno (Sole e Luna dei due temi e le loro relazioni, armoniche,
  disarmoniche o disgiunte), che nessuna ruota mostra bene, o una vista dei corpi di ciascuno nelle
  case dell'altro. Vanno disegnati da capo, e devono restare dentro la dottrina di una scuola: un
  disegno che mescola le tre è il giudizio fuso che il prompt della 76 vieta.

## Da decidere aprendo la voce

La voce comincia con uno **studio**, senza codice, che finisce in una proposta al proprietario: i
suoi tre passi (le fonti, ciascun candidato, la valutazione) sono nel `TODO.md`. La proposta
risponde a:

1. Quali disegni, e con quali priorità: le carte comuni prima, i grafici rielaborati dopo, o solo
   alcuni.
2. Per ogni grafico rielaborato, la scuola e la pagina della fonte che lo reggono.

## Vincoli

- Un disegno non sostituisce i dati e non porta le avvertenze (`CLAUDE.md`, *Vincoli*): le superfici
  e le descrizioni MCP lo dicono.
- `packages/ruota` non importa da `core`, nemmeno i tipi.
- Le superfici di un disegno: `docs/lavorare.md`, *Le superfici di un disegno* (ruota, prove, CLI,
  rotta, tool `draw_*`, pagina, conteggi scritti a mano).
- Una rotta del disegno entrerebbe anche nel prompt delle relazioni, che dalla 0.58.0 (voce 85) porta
  solo gli indirizzi dei dati: oggi nessuna delle tre scuole ha una rotta del disegno.

**Cifra**: la **terza** se arrivano solo rotte e disegni nuovi; la seconda se cambia una risposta che
c'era (una descrizione MCP, il testo di un prompt). **Verifica**: le prove della procedura dei
disegni; la pagina a 360 punti nei due temi.

## Lo studio (13 dicembre 2026)

Senza codice. Le pagine sono lette sulle immagini, che stanno in `texts/` con le trascrizioni.

### Le fonti: che cosa disegnano

- **Davison**, *Synastry* (1983): i due temi natali sono **due ruote separate** (pp. 252-253, 273,
  286, 289), il tema di relazione è **una ruota singola**, uguale alle natali (pp. 264, 290). I
  contatti fra i due stanno in **tabelle** (gli angoli associati, pp. 266-267; i contatti fra tre
  colleghi, p. 272; gli interaspetti, p. 273). In tutto il libro non c'è una bi-ruota.
- **Hand**, *Planets in Composite* (1975): il composito è **una ruota singola** (Figure 4, p. 18;
  i casi, pp. 42, 51, 54), con le due natali separate accanto. **L'Ascendente composito è scritto come
  punto a sé**, dentro una casa e accanto alla cuspide I («Comp. Asc. 17°♋11'» contro la cuspide
  17°♋27', p. 18). Quando gli Ascendenti natali distano più di 150° ne disegna **due**, segnati N e F
  (p. 54, spiegato a p. 55). Le cuspidi sono una serie sola. Le Figures 5-6 (pp. 20-21) servono per i
  compositi di più di due persone, che non facciamo.
- **Tolomeo**, IV.5 (pp. 396-399): niente figure. Il giudizio è a parole e per segno.

Nessuno dei tre disegna una bi-ruota, né i corpi dell'uno nelle case dell'altro. Quello che i tre
disegnano davvero sono le due ruote singole.

### I candidati

| Disegno | Chi lo regge | Che cosa si riusa di `ruota` | Che cosa è nuovo |
|---|---|---|---|
| **Ruota di Davison** | Davison, pp. 264 e 290: la sua figura | tutto: `DavisonChart.chart` è un `NatalChart` e `ruotaSvg` lo disegna così com'è | solo la rotta, il tool, la pagina |
| **Bi-ruota della sinastria** | nessun autore letto la disegna, quindi **è nostra**. I dati sono di Davison: le case dell'altro (cap. 8, pp. 159-160, `overlays`) e gli interaspetti con le sue orbite (cap. 7, `davison.aspects`) | l'anello esterno dei transiti (`transitWheelPoints`, `R.outerBodies`), le linee al centro | il secondo tema al posto del cielo in transito: un tipo strutturale per l'anello esterno, le etichette («di II», non «in transito»), le linee dagli `SynastryAspect`, e la scelta di chi sta dentro |
| **Ruota del composito** | Hand, Figure 4 (p. 18) e p. 54 | lo zodiaco, le case, i corpi, le linee degli aspetti | `ruotaSvg` ruota sull'Ascendente e scrive ASC sulla cuspide I (`hasHouses` vuole gli `angles`), che è proprio ciò che Hand non fa. Servono: la ruota orientata sulla cuspide I, gli assi senza le sigle ASC e DSC, l'Ascendente composito come punto (due, N e F, oltre i 150°), forse il punto medio lontano dei corpi oltre i 150° (p. 12 dice di considerarlo, ma a p. 54 Hand disegna il lontano solo per l'Ascendente: da decidere), i punti senza il segno di retrogrado. Con una sola serie di cuspidi, quella più vicina, come Hand; `housesFarther` resta nelle tabelle |
| **I luminari di Tolomeo** | nessuna figura in IV.5: **sarebbe nostra** | il cerchio dei segni | tutto: quattro luminari per segno e le sei coppie, armoniche, disarmoniche o disgiunte |
| **I corpi nelle case dell'altro** | nessuna figura: sarebbe nostra | — | è già la bi-ruota: i corpi dell'esterno cadono nelle case dell'interno |

Le superfici (`docs/lavorare.md`, *Le superfici di un disegno*) sono le stesse per ciascuno: `ruota`
con i tipi strutturali e `tipi.test.ts`, le prove (i dati stampati: pp. 264 e 290 per Davison, p. 18 e
p. 54 per Hand, e la prova a tappeto), la CLI, una rotta `…/wheel` accanto a `/api/synastry`,
`/api/davison` e `/api/composite`, un tool `draw_*` (un tool solo con la scelta del disegno tiene il
conto a ventuno; tre tool lo portano a ventitré), la pagina `/relazioni` sotto ciascuna tabella, i
conteggi a mano. **Cifra**: la terza, se il prompt delle relazioni resta com'è; la seconda se ci entrano
gli indirizzi dei disegni (`collegamenti.ts`, *Le superfici di un disegno*).

### La valutazione

- **Ruota di Davison.** Aggiunge la figura che Davison stesso legge. Le tabelle danno posizioni e
  case, ma non la forma: emisferi, gruppi, angoli. Rischio nullo: è una sola scuola, ed è disegnata
  come la disegna lui. Costo minimo.
- **Ruota del composito.** Aggiunge la figura di Hand, che legge il composito come un tema (pp. 31-37).
  È delicata come diceva la voce, ma le pagine 18 e 54 dicono come farla. Il rischio vero è uno solo:
  disegnarla con la ruota natale, che metterebbe l'Ascendente composito sulla cuspide I e ne farebbe
  un angolo. Si evita se le sue regole entrano nella ruota, non se si adatta il dato. Costo medio.
- **Bi-ruota della sinastria.** È la carta più diffusa nel software e rende a colpo d'occhio le case
  dell'altro, che in tabella sono un elenco. Ma nessuna delle tre scuole la disegna. Va detta nostra,
  come la figura di Lilly. Le sue linee devono essere solo gli interaspetti di Davison, mai i luminari
  di Tolomeo: le due scuole non stanno nella stessa figura. Lati da decidere: chi sta dentro (proposta:
  un parametro, I dentro di default, perché Davison legge le case nei due versi); se uno dei due non ha
  l'ora, dentro va chi ce l'ha, o non ci sono case. Costo medio: si generalizza l'anello dei transiti.
- **I luminari di Tolomeo.** Sono quattro corpi e sei relazioni, e la tabella le dice già tutte, col
  segno e la testimonianza. Un disegno aggiunge poco e sarebbe un'invenzione nostra su un testo che non
  ne ha. Da lasciare fuori.
- **I corpi nelle case dell'altro.** Li porta la bi-ruota. Da lasciare fuori come disegno a sé.

### La proposta

1. **La ruota di Davison** (terza cifra): `/api/davison/wheel`, il disegno sotto la sua tabella. È
   piccola e apre la strada (rotta, tool, pagina) agli altri due.
2. **La ruota del composito** fedele a Hand (terza cifra), con le regole di p. 18 e p. 54 in `ruota`.
3. **La bi-ruota della sinastria** (terza cifra), dichiarata nostra, con gli interaspetti e le case di
   Davison, e il parametro di chi sta dentro.
4. Fuori: i luminari di Tolomeo e la vista delle case dell'altro come disegno a sé.

Il tool: **uno solo**, `draw_relationship_chart` con la scelta fra `davison`, `composite` e
`synastry`, invece di tre. Il prompt delle relazioni: gli indirizzi dei disegni entrano alla fine, in
un passo solo, che muove la seconda cifra; prima, ogni disegno esce con la terza.

**Da scegliere al proprietario**: quali dei tre e in che ordine; se la bi-ruota, dichiarata nostra, si
fa; un tool o tre; se e quando i disegni entrano nel prompt.

## La scelta del proprietario (13 dicembre 2026)

- L'ordine: **la bi-ruota della sinastria** per prima, poi **la ruota di Davison**, poi **la ruota del
  composito** fedele a Hand. Fuori i luminari di Tolomeo e le case dell'altro come disegno a sé.
- **Tre tool** `draw_*`, uno per disegno.
- I disegni **entrano nel prompt delle relazioni** come per gli altri (`collegamenti.ts`): seconda cifra
  quando ci entrano.
- La ruota del composito mostra **il punto medio lontano anche per i corpi** oltre i 150°, non solo per
  l'Ascendente.
