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


**Tolomeo letto, 6 dicembre 2026** (*Tetrabiblos* IV.5, ed. Robbins, pp. 396-399, trascritto in
`texts/.../tolomeo-tetrabiblos-robbins-1940`): i matrimoni durano quando nelle due geniture i luminari
sono in aspetto armonico, trigono o sestile, «particularly when this comes about by exchange; and even
more when the husband's moon is in such aspect with the wife's sun»; si dividono quando gli stessi luoghi
sono «in disjunct signs, or in opposition or in quartile». La nota di Robbins (dal commentatore anonimo)
dice che cosa si confronta: Sole con Sole, Luna con Luna, e in scambio Sole con Luna e Luna con Sole fra i
due temi; non uno scambio di domicili (Bouché-Leclercq). Il linguaggio è di segni: le configurazioni
sono **per segno**, senza orbite. Il calcolo che ne viene: le quattro coppie di luminari fra i due temi,
ciascuna con la sua relazione di segno (trigono, sestile; quadrato, opposizione; disgiunti, cioè segni
contigui o a cinque di distanza; lo stesso segno), e quale delle due coppie in scambio è la Luna di uno
col Sole dell'altro; il genere lo dà chi chiede, il motore non lo presume. Benefici e malefici che
«regard the luminaries», Mercurio, e Venere, Marte e Saturno per gli altri matrimoni sono giudizio: si
possono dare i loro aspetti di segno ai luminari, senza leggerli.

**Superfici**: la skill `nuova-funzione`; un disegno probabile, la bi-ruota dei due temi
(`docs/lavorare.md`, *Le superfici di un disegno*). **Cifra**: la terza. **Verifica**: gli
aspetti fra i due temi confrontati con un programma indipendente; un tema senza ora che dice
quali case mancano.

## Le scelte del proprietario (5 dicembre 2026)

- **Tutte e due le scuole**, intere e nominate: la tolemaica (*Tetrabiblos* IV.5, ed. Robbins
  già in `texts/`) e la moderna (tutti i corpi), ciascuna con le sue orbite e un autore.
