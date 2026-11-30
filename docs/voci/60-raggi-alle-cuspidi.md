# 60. Gli aspetti alle cuspidi nell'oraria di Lilly

**Priorità bassa; prima una ricerca sul testo, poi semmai il codice.** Aperta il 30
novembre 2026 alla chiusura della 55 (lo speculum, `docs/esaminato.md`).

Nell'oraria Lilly guarda i raggi alle cuspidi: p. 187, «☉ Lord of the eleventh, beholds
⊗ with a □ Sinister, as also, the cusp of the second house». Il motore non dà aspetti con
le cuspidi né, nel libro II, con la Fortuna (il suo conto di p. 145 guarda solo Giove,
Venere, Saturno e Marte). È un buco della scuola che il sito dice di seguire per intero.

**Che cosa manca per scrivere codice**: entro quanto un pianeta «beholds» una cuspide. Le
cuspidi non hanno orbita (p. 107), e il luogo letto non dà una soglia. Una nostra è esclusa
(`CLAUDE.md`, *Vincoli*).

**La ricerca**, col metodo della voce 58:
1. cercare nell'`ocr.txt` di *Christian Astrology* ogni «behold», «casts his», «to the
   cusp», «cusp of», nel libro I (le regole) e nel libro II (gli esempi svolti), e leggere
   i passi sull'immagine, salvata in `pagine/` e trascritta;
2. per le figure datate, ricalcolarle (giuliano + 10 giorni) e misurare la distanza
   dall'esatto, col segno: quanto prima o dopo, destro o sinistro, per cuspide e per
   Fortuna; e contare i raggi altrettanto vicini che Lilly **non** nomina, senza i quali
   un massimo non dice niente;
3. vedere se una regola c'è: la metà dell'orbita del pianeta, come alla Fortuna a p. 145, il
   grado intero, il segno. Se i casi non la danno, la voce si chiude qui, in
   `docs/esaminato.md`, con la tavola delle misure.

**Poi**, solo se la regola c'è: proposta al proprietario con gli esempi, e la voce di codice
(`core`, tutte le superfici).

**Versione**: niente per la ricerca; seconda cifra se entra un campo nella risposta.
**Verifica**: il passo di p. 187 (figura del 26 luglio 1634 gregoriano) ricalcolato, e la
tavola delle misure coi numeri di pagina.
