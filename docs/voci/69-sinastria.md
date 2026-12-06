# 69. La sinastria

**Priorità media. Aperta il 5 dicembre 2026**, su richiesta del proprietario per
dodicicase (la sua voce 10).

Da fare: due temi a confronto, gli aspetti fra i corpi e i punti dell'uno e quelli
dell'altro, e i corpi dell'uno nelle case dell'altro. Il motore li calcola, non dice la
compatibilità (nessun punteggio senza un autore; il kuta della vedica resta congelato).
Prima di scrivere codice:

- la dottrina con un autore: Tolomeo (*Tetrabiblos* IV, sul matrimonio) e la tradizione che
  ne discende confrontano luminari e Ascendenti; la sinastria moderna tutti i corpi: due
  scuole, ciascuna intera e nominata, da scegliere col proprietario;
- le orbite fra due temi, con un autore;
- l'interfaccia: due nascite in un indirizzo (dati personali di due persone: la pagina non
  li conserva, come oggi).

**Le fonti, cercate il 6 dicembre 2026**: la tolemaica ha *Tetrabiblos* IV.5 in `texts/`
(Robbins e Ashmand). Per le orbite moderne nessun autore libero: Davison, *Synastry* (1977; in
prestito su archive.org, `synastry00rona`) è da leggere per vedere se ne dà; Astrodienst dichiara di
disegnare la sinastria con **metà delle orbite natali** e di dare nella griglia le orbite intere
(`texts/occidentale/sinastria-orbite-2026`): è una convenzione di un servizio, non di un autore, e
il motore usa già la tavola di Greene come «predefinita di Astrodienst». Da scegliere col proprietario.


**Davison, letto il 6 dicembre 2026** (`texts/occidentale/davison-synastry-1977`, copia inglese da
Scribd, senza numeri di pagina): cap. 6 (p. 56 del PDF), «not to allow more than about two or three
degrees of orb for the conjunction, sextile, square, trine and opposition adding perhaps a degree or two
more if the luminaries are involved. All other aspects should be within about a degree and a half». È
una regola approssimata, con due intervalli: per farne un'orbita del motore serve scegliere un valore
dentro ciascuno (2° o 3°; uno o due in più coi luminari), e la scelta è del proprietario.
**Scelta il 6 dicembre 2026**: la convenzione «Davison» con predefiniti 3° per i cinque aspetti
maggiori, **+2° coi luminari (5°)** e 1°30' per i minori; ogni valore è un parametro che l'astrologo
può cambiare, come le `orbs` dei transiti, e la risposta dice i valori usati e se sono quelli di
Davison o modificati (un valore fuori dagli intervalli del testo, 2-3° e +1-2°, è una scelta di chi
consulta, non di Davison). Restano: leggere *Tetrabiblos* IV.5 per la scuola
tolemaica; gli aspetti minori di Davison (un grado e mezzo); la pagina con due nascite, che porterà
anche il composito della voce 70.


**Superfici**: la skill `nuova-funzione`; un disegno probabile, la bi-ruota dei due temi
(`docs/lavorare.md`, *Le superfici di un disegno*). **Cifra**: la terza. **Verifica**: gli
aspetti fra i due temi confrontati con un programma indipendente; un tema senza ora che dice
quali case mancano.

## Le scelte del proprietario (5 dicembre 2026)

- **Tutte e due le scuole**, intere e nominate: la tolemaica (*Tetrabiblos* IV.5, ed. Robbins
  già in `texts/`) e la moderna (tutti i corpi), ciascuna con le sue orbite e un autore.
