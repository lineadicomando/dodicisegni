# 66. Le rivoluzioni solari e lunari

**Priorità media. Aperta il 5 dicembre 2026**, su richiesta del proprietario per
dodicicase (la sua voce 10, *Funzioni mancanti nel motore*): il profilo Professionista le
chiede, e arrivano anche al sito pubblico. È uno strumento in più accanto agli altri, non una
scuola in gara con loro.

Da fare: l'istante in cui il Sole (la Luna) torna alla longitudine natale, in un anno (un mese)
dato, e la figura di quell'istante in un luogo scelto da chi chiede, con le sue case e i dati
che il tema già porta. Prima di scrivere codice:

- la dottrina con un autore: Lilly tratta le rivoluzioni nel libro III di *Christian
  Astrology* (da leggere sull'immagine, con la pagina); se la scuola è un'altra va nominata
  intera;
- le scelte da chiedere al proprietario: il luogo (di nascita o di residenza: nessun default
  taciuto), lo zodiaco (la rivoluzione siderale dà un istante diverso: due convenzioni
  nominate, se entrano tutte e due), la precessione.

**Superfici**: la skill `nuova-funzione` (core, CLI, rotta, tool MCP, pagina, lettura se
serve). **Cifra**: la terza, un indirizzo nuovo. **Verifica**: l'istante della rivoluzione
confrontato con un'effemeride indipendente al secondo; il Sole della figura alla longitudine
natale; un caso di nascita senza ora che dice che cosa manca.

## Le scelte del proprietario (5 dicembre 2026)

- **Il luogo**: entrambi, ciascuno col suo nome: il luogo di nascita e il luogo in cui chi
  chiede si trova (o risiede) al ritorno. Nessun default taciuto: la risposta dice quale.
- **Le rivoluzioni lunari entrano, con Morin** (*Astrologia Gallica*, 1661, in `texts/`,
  finora solo OCR): dichiarato come autore della convenzione lunare, che Lilly non tratta.
  Da trovare il libro e la pagina e leggerli sull'immagine.
- **Tropicale e siderale**, tutti e due nominati: il ritorno siderale si calcola con
  l'ayanamsa che il motore già espone, e dà un istante diverso dal tropicale.

## Che cosa dice Lilly (letto sull'immagine il 5 dicembre 2026)

Pp. 734-736, trascritte in `texts/.../lilly-christian-astrology-1647/trascrizioni.md`.

- Cap. CLXXII, p. 734: il ritorno del Sole «to that very poynt wherein at the Radix … he
  was»; un minuto di Sole ne dà 24 di tempo. Il ritorno dei pianeti a p. 738, i transiti a
  p. 741 (da leggere).
- **Il luogo** (p. 735): l'istante trovato per Francoforte (l'effemeride di Origano) è ridotto
  «to our Meridian» perché «we dwell more Westward», con la tavola delle case per 53°, la
  latitudine della natività (p. 500). Nell'esempio nascita e dimora coincidono: Lilly non
  sceglie, e le due convenzioni nominate scelte dal proprietario non tradiscono il testo.
- **Il caso di prova**: il 31° anno del Mercante, sabato 19 settembre 1646 (giuliano), 9h 1m
  P.M. medio, 9h 17m apparente (cartiglio di p. 736); MC 23° ♒, Asc 0°32' ♋. Ricalcolato a
  mano: 0°54' ♋ e 23°24' ♒ con 21h 43m. Lilly usa Origano: al secondo si confronta con
  un'effemeride moderna, non con lui.
- **La ⊗ della rivoluzione** (p. 736): Asc della rivoluzione + ☽ radix − ☉ radix, con la Luna
  del **radix**; col Mercante ≈ 25°39' ♒, in decima come nella figura. Si dichiara accanto a
  quella calcolata coi corpi della rivoluzione, o al suo posto: da chiedere.

## Le scelte del proprietario sulla lettura (5 dicembre 2026)

- **La ⊗ di Lilly accanto** a quella calcolata coi corpi della rivoluzione, ciascuna col suo
  nome e la sua regola (p. 736).

## Che cosa dice Morin (letto sull'immagine il 5 dicembre 2026)

*Astrologia Gallica*, libro XXIII; trascrizioni in `texts/.../morin-astrologia-gallica-1661/`.

- **I due luoghi hanno un autore ciascuno** (cap. IV, p. 600): «Neoterici traditione duntaxat,
  Revolutionis figuram erigunt semper ad latitudinem loci natalitii; ego autem ad latitudinem
  loci in quo reperitur Natus, ipso Revolutionis momento». Il luogo di nascita è l'uso comune
  (e quello dell'esempio di Lilly); il luogo dove il nativo si trova è Morin.
- **Le due correzioni del tempo** (cap. V, p. 602) sono l'equazione del tempo e la differenza
  dei meridiani: un calcolo in UT le contiene. Morin lavora sull'anno tropico e non corregge
  per la precessione: la rivoluzione siderale non è sua, e va nominata a parte.
- **La rivoluzione lunare** (cap. IX, p. 634): la Luna torna al suo luogo radicale «in
  Ecliptica, non habita ratione ejus latitudinis radicalis» (la sola longitudine); la figura si
  erige come la solare, «ad locum in quo est natus initio revolutionis». Vale per ☉ e ☽ soli
  (fine del cap. VIII): niente ritorni degli altri pianeti come figure.
- **Da chiedere**: chi è l'autore della rivoluzione siderale (il ritorno al Sole natale
  siderale). Morin no, Lilly no: è una scuola moderna (Fagan, Bradley), da cercare con la fonte.
