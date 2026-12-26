# 98. Le figure che restano cambiando pagina

**Priorità media. Aperta il 26 dicembre 2026**, dal proprietario. Studio di
fattibilità fatto, codice non ancora scritto. La richiesta: passando da
una pagina all'altra e tornando indietro, la figura calcolata deve esserci
ancora.

**Esito: fattibile, con poco rischio.** Riguarda Tema natale, Transiti, Cielo
e le altre sezioni del menù. In dodicicase la figura si ricalcola da sé, e si
perdono solo le scelte (sotto, *In dodicicase*).

**Come si riproduce**: si calcola un tema dal form, si passa al Cielo dal
menù, si torna al Tema natale: c'è il form, senza figura.

**Cifra**: nessuna, se restano fermi API, CLI e MCP. **Verifica**: una prova
per sezione (sotto, *Come farlo*), poi il giro nei browser, desktop compreso.

## Che cosa succede oggi

Provato con la 0.89.2 in locale, Chrome della VM, una nascita inventata.

| Sezione | Tornando dal menù | Con Indietro |
|---|---|---|
| Tema natale | form; resta la nascita, si perdono figura e convenzioni | come dal menù, se la figura è nata dal form |
| Transiti | form; resta la nascita, si perdono figura e istante | non provato dal form; dal codice, come il tema |
| Rivoluzioni | form; resta la nascita, si perdono figura e anno | come sopra |
| Relazioni | dal codice: si perdono figure e seconda nascita | come sopra |
| Oraria | form vuoto: si perdono anche istante, luogo e casa | la figura torna |
| Elezione | form vuoto, senza elenco | l'elenco torna; dal codice, il confronto scelto no |
| Cielo | il cielo di adesso, senza luogo | il cielo torna |

Aprendo tema, transiti o rivoluzioni da un collegamento coi parametri,
Indietro li ricalcola.

**La causa.** Ogni pagina tiene la figura nel proprio componente, che
SvelteKit distrugge quando si cambia pagina. Sopravvive solo la nascita, in
`birth-store.svelte.ts`. Oraria, elezione e cielo scrivono i parametri
nell'indirizzo, ma il menù porta all'indirizzo nudo.

## I vincoli

- **Niente dati di nascita nel browser.** L'informativa di dodicisegni
  promette che stanno solo nella memoria della pagina aperta, e che
  ricaricando spariscono.
- **Niente dati di nascita nell'indirizzo** se non con «copia link».
- **Niente stato di un visitatore sul server**: un modulo è condiviso fra
  tutte le richieste, quindi si scrive solo nel browser.

## Le strade

| Strada | Giudizio |
|---|---|
| **A. Riporre la figura in memoria** uscendo e riprenderla tornando | **consigliata**: rispetta i vincoli, nessuna richiesta in più |
| B. Tenere solo i parametri e ricalcolare | possibile, ma la pagina lampeggia e senza rete la figura non torna; i calcoli a parte (direzioni, passaggi) si rifanno |
| C. Parametri nell'indirizzo e nel menù | no: mette le nascite nella cronologia |
| D. `sessionStorage`, anche con gli `snapshot` di SvelteKit | no: scrive le nascite nel browser; gli `snapshot` valgono per Indietro, non per il menù |
| E. Tenere montate tutte le pagine | no: SvelteKit non lo prevede, e andrebbe riscritta la navigazione |

## La prova della strada A

Fatta sul solo Tema natale, in una copia temporanea poi cancellata: una
variabile di modulo riceve lo stato quando la pagina si smonta e lo
restituisce quando si rimonta. Figura calcolata dal form, case di Koch:

| | Oggi | Prototipo |
|---|---|---|
| Tema → Cielo → Tema, dal menù | form, case di Placido | figura, case di Koch, modulo chiuso |
| richieste di calcolo del tema al ritorno | 0, senza figura | 0, con la figura |
| Tema → Cielo → Indietro | form | figura |
| ricarica | form vuoto | form vuoto |

Il peso è trascurabile: le risposte misurate vanno da 8 KB (cielo) a 66 KB
(oraria), e se ne tiene una per sezione. Restano da provare le altre sezioni,
Firefox e WebKit, e l'applicazione desktop.

## Come farlo

1. **Un modulo comune** (`lib/riposte.ts`), con uno scomparto per sezione. Si
   scrive nella funzione di pulizia di `onMount`, che gira solo nel browser;
   non in `onDestroy`, che gira anche sul server.
2. **Che cosa si ripone**: risultato, parametri mostrati (`mostrati`),
   convenzioni, istante e luoghi, disegno scelto, calcoli a parte già fatti,
   modulo aperto o chiuso. Non il corpo evidenziato né gli errori.
3. **Precedenza**: un indirizzo coi parametri vince sulla figura riposta, o
   un collegamento ricevuto mostrerebbe la figura sbagliata.
4. **Oraria, elezione e cielo**: al ritorno si riscrive l'indirizzo della
   figura ripresa, così ricarica e segnalibro restano giusti.
5. **Uscita durante un calcolo**: la risposta in arrivo si scarta e resta la
   figura precedente.
6. **Un modo per ripartire**: un pulsante «Nuova», perché ricliccare il menù
   non svuota più la pagina.
7. **`/privacy`**: il passo sui dati di nascita e sulle opzioni va esteso alle
   figure. Resta tutto in memoria.

**Dimensione**: sette pagine, un modulo con le sue prove, il testo della
privacy. Nessuna modifica a motore, API o MCP. La sezione Vedica, congelata,
non si tocca. Si può partire da tema, transiti e cielo, e poi passare alle
altre quattro.

**Il rischio vero** è dimenticare un campo in una pagina: la figura
tornerebbe con un'opzione sbagliata nel form. Serve una prova per sezione:
calcola con valori non predefiniti, esci, torna, confronta.

## Da decidere

1. **Se nel frattempo la nascita è cambiata** (tema di Anna, poi nei Transiti
   si scrive Bruno, poi si torna al tema). Proposta: ricalcolare per la
   nascita nuova con le stesse convenzioni. In locale tema, transiti e
   rivoluzioni rispondono in 4-7 ms a server caldo. Lasciare la figura di Anna
   sopra il form di Bruno farebbe confondere le due.
2. **Il Cielo al ritorno**: l'istante lasciato o adesso? Proposta: quello
   lasciato, se è stato scelto; adesso, se non è mai stato toccato.
3. **La domanda dell'oraria** (il testo per il prompt). Proposta: resta in
   memoria come il resto; non va né al server né nell'indirizzo.
4. **Un passo in più, facoltativo**: con la nascita già scritta, aprire
   Transiti per la prima volta potrebbe calcolare subito. Proposta: dopo, come
   scelta separata.

## In dodicicase

La carta di una nascita sta al suo indirizzo e il server la ricalcola a ogni
apertura: il form al posto della figura non compare. Si perde altro (letto nel
codice, non provato nel browser):

- **il posto**: «Nascite» nel menù porta all'elenco, non alla carta aperta;
- **le scelte**: i collegamenti fra carta, rivoluzione, profezioni, direzioni
  e sinastria non portano le convenzioni, e tornando valgono i predefiniti;
  l'anno passa solo in alcuni;
- **la bozza di una domanda** in `oraria/nuova`, se si esce prima di porla.

Il rimedio: ricordare in memoria, per ogni nascita, l'ultima query di ciascuna
pagina e usarla nei collegamenti interni, più «Riprendi: *nome*» accanto al
menù. Da svuotare cambiando spazio, uscendo o passando a un utente demo. È un
lavoro più piccolo e indipendente dall'altro; prima di scriverlo, la skill
`dati-personali`.

## Da dove si comincia

Dalle scelte di *Da decidere*, poi la strada A su tema, transiti e cielo, e
infine le altre quattro sezioni.
