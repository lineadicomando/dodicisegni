# 81. I due signori dell'anno di p. 727

**Priorità bassa. Aperta il 9 dicembre 2026**, trovata leggendo per la voce 75. Lilly si
contraddice sui due signori dell'anno, e il motore segue una sola delle due pagine.

- **p. 720** (quella che il motore segue, `LILLY_LORD_OF_YEAR_RULE` in `profezioni.ts`): un signore se
  ascende il principio del segno, due se ascende «the middle of a Signe»;
- **p. 727** (cap. CLXVIII): due signori «as usually it will be so», e l'anno si divide fra loro. Il
  signore del segno dell'Ascendente profetto regge per i gradi che mancano alla fine del segno,
  convertiti in giorni con le tavole di p. 721, e poi regge il signore del segno seguente.
  L'esempio: ♓ 6°37' ascendente, 30° − 6°37' = 23°23', 280 g 0 h 27 m + 4 g 16 h 1 m = 284 g 16 h
  28 m, cioè ♃ fino al 29 giugno, poi ♂ fino al 19 settembre, il compleanno (la tavola dei giorni di
  p. 722). La trascrizione è in `texts/occidentale/lilly-christian-astrology-1647/trascrizioni.md`,
  *Il giudizio dell'anno, pp. 726-741*.

Da fare: esporre la regola di p. 727 accanto a quella di p. 720, come due componenti con la pagina
e senza sceglierne una (nessuna scuola è un default taciuto). Per ciascun signore il periodo, con le
date dalla tavola dei giorni di Lilly che le profezioni dirette già usano (pp. 721-723). Poi il
documento `RIVOLUZIONI`, che oggi vieta di ricavare quella data, rimanda alla riga nuova.

**Superfici**: la tavola delle profezioni (`formatProfectionsCompact`, `ProfectionsTable`), il JSON di
`/api/profections` e `compute_profections`, il documento delle rivoluzioni. **Cifra**: la seconda,
perché cambia la risposta delle profezioni e il fascicolo canonico. **Verifica**: l'esempio di p. 727
riprodotto nel test, 284 giorni e il 29 giugno.
