# 64. Il fondo della ruota scelto da chi la chiede

**Priorità alta. Aperta il 5 dicembre 2026**, chiesta dal proprietario per dodicicase
(il suo `TODO.md`, voce 21).

`/api/chart/wheel` disegna sotto tutto un rettangolo di fondo col colore `sfondo` della
tavolozza (`packages/ruota/src/palette.ts`: `#faf8f4` in chiaro, `#1a1917` in scuro). È una
scelta voluta (il commento in testa a `packages/ruota/src/svg.ts`: un file trasparente perde
i glifi scuri su un fondo scuro), e per il sito di dodicisegni va bene. Chi mostra la ruota su
una pagina sua, però, la vede come un riquadro di un altro colore: dodicicase ha la carta
`#f7f7f4` in chiaro e `#11141b` in scuro, e in scuro il riquadro caldo si nota molto.

**Come si riproduce**: dodicicase in sviluppo, la pagina di una nascita in tema scuro; oppure
`/api/chart/wheel?date=1975-06-21&time=08:15&locationId=3181928&theme=scuro` messo su una
pagina col fondo `#11141b`.

**Che cosa serve**: un parametro facoltativo, letto in `readWheelOptions` accanto a `theme`,
che cambi solo il fondo e lasci il resto della tavolozza:

- `background=none`: niente rettangolo, file trasparente; la responsabilità del contrasto
  passa a chi lo mostra, e la documentazione della rotta lo dice;
- `background=<esadecimale>` (per esempio `11141b`): il rettangolo col colore dato, così i
  glifi restano su un fondo pieno vicino a quello della pagina.

Senza il parametro la ruota resta com'è oggi. Da decidere: se valga anche per le altre figure
che hanno un fondo (`quadro-svg.ts`, `corso-svg.ts`, la figura di Lilly), per coerenza delle
rotte; e se un colore molto diverso dalla tavolozza del tema vada rifiutato o solo accettato
(i colori dei glifi sono scelti per stare sopra 4,5:1 sul fondo del loro tema).

**Cifra**: la seconda (un parametro nuovo, compatibile). **Verifica**: prove sul parametro
(assente, `none`, un colore, un valore non valido con l'errore della rotta), la pagina della
documentazione della rotta, e la ruota mostrata da dodicicase in chiaro e in scuro senza
riquadro.
