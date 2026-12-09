# 82. Come Lilly giudica i giorni delle profezioni dirette

**Priorità media. Aperta il 9 dicembre 2026**, chiesta dal proprietario guardando una lettura della
0.52.0: il prompt delle rivoluzioni porta i giorni delle profezioni dirette, ma il documento
`RIVOLUZIONI` (`packages/lettura/src/rivoluzioni.ts`) dice solo che si possono citare, e il modello
scrive da sé che «il significato di ciascun incontro non è fra le regole».

Le regole ci sono, già lette per la voce 67 e trascritte in
`texts/occidentale/lilly-christian-astrology-1647/trascrizioni.md` (*Le profezioni*, pp. 715-725):

- **p. 719**: le profezioni servono a trovare il mese e il giorno di una direzione; da sole «are not of
  much validity, or effect little»; una direzione contraddetta da profezioni e transiti contrari è
  più debole; dove non concordano l'effetto è più debole, oscuro o rimandato; i luoghi profetti ai
  segni degli infortuni o della 6, 8, 12 e 4 rendono l'anno cattivo;
- **p. 720**: «You must judge of the effects and force of Profections, as you did in the preceding
  Directions»: il significatore per quello che significa da sé e per accidente, il promittore la
  causa del bene o del male; l'Ascendente per vita, salute, animo, corpo e viaggi, il Medio Cielo per
  onore e uffici; gli anni in ✶ o △ all'Ascendente o al Medio Cielo prosperi, in □ o ☍ infelici;
- **p. 724**: i due giorni che Lilly commenta: l'antiscio di Giove, «an opportune day for the Native
  to doe any businesse in»; il △ destro di Saturno, «a fit day to visit aged persons, or demand
  Moneys, because ♄ is Lord of the second».

Da fare: il punto «Il tempo» del documento diventa un punto sui giorni dell'anno, con queste regole
attribuite e la pagina, e dice che cosa Lilly non commenta (i termini, le cuspidi, il campo di Sole,
Luna e Fortuna, che rimanda ai capitoli delle direzioni: voce 83). Il divieto dei giorni fortunati si
accorda col commento di p. 724: un giorno si descrive come Lilly, per che cosa è adatto e perché.

**Cifra**: la seconda, perché cambia il testo dei prompt delle rivoluzioni. **Verifica**: le prove di
`lettura.test.ts` e il prompt di una solare letto da un modello, guardando che le date abbiano un
giudizio attribuito con la pagina e niente di più.
