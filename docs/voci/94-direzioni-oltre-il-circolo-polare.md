# 94. Le direzioni primarie oltre il circolo polare

**Priorità bassa, taglia piccola. Aperta il 24 dicembre 2026**, trovata facendo la voce 89 (punto 5).

Con Regiomontano e Campano, quando l'Ascendente sarebbe a ovest del Medio Cielo, Swiss Ephemeris rovescia
di 180° la figura intera, Medio Cielo compreso. `computePrimaryDirections` (`direzioni.ts`) ricava da quel
Medio Cielo l'ascensione retta del meridiano, e le aggiunge 90° per l'ascensione obliqua dell'Ascendente: il
meridiano è l'opposto di quello vero, e la seconda non è quella dell'Ascendente della figura. Nessun avviso,
né nelle direzioni né nel tema.

**Riprodurre**: 1970-06-10 a 69,65° N 18,95° E (`Europe/Oslo`), le ventiquattro ore, `regiomontano`: in
quattro l'ascensione retta del Medio Cielo dista 180° dal tempo siderale, e l'ascensione obliqua
dell'Ascendente non è quella usata. Lo stesso a 69,65° S. Con Placidus nessuna.

- [ ] Scegliere col proprietario: dirigere dal meridiano vero, dai cardini della figura come sono, o rifiutare
      con un'avvertenza (Lilly non tratta quelle latitudini).
- [ ] L'avvertenza nel tema quando la figura è rovesciata: `computeHouses` oggi tace, perché Swiss Ephemeris
      non lo segnala. Il composito dalla 0.60.0 lo dice (`caseDalMedioCielo`).

**Cifra**: seconda. **Verifica**: la prova delle ventiquattro ore; in `placido.ts`, `cardiniDellaFigura`
riconosce già il rovesciamento.
