# 70. I temi compositi

**Priorità bassa. Aperta il 5 dicembre 2026**, su richiesta del proprietario per
dodicicase (la sua voce 10). Dopo la 69, di cui riusa l'ingresso di due nascite.

Da fare: il tema dei punti medi fra due temi (composito) e, se il proprietario lo chiede, il
tema del punto medio di tempo e luogo (Davison). Sono tecniche moderne, del Novecento: entrano
nominate col loro autore e la fonte primaria, come una scuola a sé, senza mescolarle alla
tradizione. Prima di scrivere codice:

- quale punto medio (il più vicino o quello che segue l'ordine dei temi) e come si fanno le
  case del composito: convenzioni con un autore, da dichiarare;
- se entrano tutti e due, composito e Davison, sono due funzioni con due nomi.

**Le fonti, cercate il 6 dicembre 2026**: Hand, *Planets in Composite* (in prestito,
`planetsincomposi00hand`) e Davison, *Synastry* (`synastry00rona`) sono da leggere in prestito;
Townley 1973 non si trova. Astrodienst (`texts/occidentale/sinastria-orbite-2026`) dichiara le
convenzioni che usa: due metodi per le case del composito (punti medi delle cuspidi, oppure MC medio e
case dal luogo di riferimento con l'obliquità media), Mercurio e Venere opposti al Sole lasciati così
(metodo standard) o riportati di 180° (metodo Huber), e quattro varianti del tema di Davison (non
corretto, corretto sul MC del composito, punto medio sferico del luogo, luogo di riferimento). Ciascuna
è una scelta da nominare col suo autore, primario se lo si legge.


**Il composito di Hand è fatto (0.46.1, `composito.ts`), provato sull'esempio di pp. 14-17**; resta
il tema di Davison, che aspetta il libro intero (la copia da Scribd si ferma prima), e la pagina, che
verrà con la sinastria (voce 69).

**Hand letto, 6 dicembre 2026** (`texts/occidentale/hand-planets-in-composite-1975`, pp. 11-19,
trascritte): il punto medio più vicino, e tutti e due oltre i 150° (p. 12); Mercurio e Venere: tutte e due
le serie di punti medi (la preferenza di Hand) oppure il Sole più vicino e Mercurio e Venere dalla sua
parte (p. 12), da scegliere col proprietario; le case dal Medio Cielo composito alla latitudine
geocentrica della residenza della coppia, «any house system», negli esempi Koch (p. 15); l'Ascendente
medio come punto a sé. **Caso di prova**: l'esempio svolto di pp. 14-15 (le posizioni delle due persone e
il composito al primo) e la cuspide I 17°27' ♋ per MC 27°20' ♓ a 41°36' (pp. 16-17). Il composito di Hand è
pronto per il codice. Il tema di Davison aspetta il suo metodo: la copia inglese di *Synastry* da Scribd
(`texts/occidentale/davison-synastry-1977`) lo annuncia nel cap. 4 ma si ferma prima dei capitoli che lo
spiegano; il libro intero è in prestito (`synastry00rona`). Le pagine di Hand si citano dalla copia di
Internet Archive (p. stampata = p. del PDF − 14).


**Superfici**: la skill `nuova-funzione`. **Cifra**: la terza. **Verifica**: un composito
confrontato con un programma indipendente che dichiari la stessa convenzione.

## Le scelte del proprietario (5 dicembre 2026)

- **Tutti e due, due funzioni con due nomi**: il composito dei punti medi (Townley 1973,
  Hand 1975) e il tema di Davison (Davison 1977). Fonti moderne sotto diritti: si salvano in
  `texts/` come protette, ne esce solo il valore con la pagina.
