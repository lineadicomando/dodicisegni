# 61. Gli aspetti nei segni di ascensione lunga e breve

**Priorità media. La ricerca sul testo è fatta; il proprietario ha scelto la (a) il 1° dicembre
2026, e per il sud di tacere il dato con un avviso, per il momento (la ricerca è la voce 62).**
Aperta il 1° dicembre 2026, ricerca dello stesso giorno. I passi sono in `texts/`,
`trascrizioni.md` di Lilly, tutti letti sull'immagine.

Lilly cambia il valore di certi aspetti secondo l'ascensione dei segni. Il motore ha la
lista dei segni brevi (`ASCENSIONE_BREVE` in `oraria-lilly.ts`) ma la usa solo per i primi
gradi (p. 122); aspetti e raggi non la guardano.

## La divisione: p. 92

Lunghi (o retti) ♋ ♌ ♍ ♎ ♏ ♐, brevi (o obliqui) ♑ ♒ ♓ ♈ ♉ ♊: la stessa a pp. 339 e 361.
È una lista fissa, e vale per il nord: Lilly la spiega col tempo che il segno resta
all'Ascendente, «as you may experiment by the table of Houses», e a sud quel tempo si
rovescia. Di latitudini australi non parla.

## Gli esempi

Non c'è una regola generale: un capitolo che dica «ogni quadrato…» non si è trovato. Il più
vicino è p. 181, «which □ in signes of long ascensions, **we usually repute** a △».

| Pagina | Aspetto | Segni | Che cosa dice |
|---|---|---|---|
| 157 | ☿ □ ♃ | ♋ ♎ lunghi | «equivalent to a △» |
| 181 | ♃ □ Asc | ♋ ♎ lunghi | «we usually repute a △» |
| 220 | ☽ □ ♄ | ♍ ♐ lunghi | «much facilitate», ma «slowly, because of the □» |
| 754 (III) | ☉ ♀ □ VII | ♎ ♋ lunghi | «equivalent to a △ in the Æquator» |
| 814 (III) | ♃ □ ♀ ☽ | ♌ ♏ lunghi | «equivalent to a △» |
| 290 | ☽ ✶ ☿ | ♍ ♋ lunghi | «more properly a □» |
| 401 | ☽ ✶ ♂ | ♌ ♋ lunghi | «equivalent to a □» |
| 530 (III) | ✶ di ♄ e ♂ (regola) | lunghi | «malevolent aspects»; Montulmo dissente |
| 759 (III) | ♂ ✶ ♀ | ♌ ♎ lunghi | può minacciare |
| 196 | ☽ □ Asc (regola) | brevi | a favore, accanto al ✶ |
| 201 | ☽ □ ♀ | ♊ ♓ brevi | a favore, «concord and unity» |
| 355 | ☽ □ ☉ (regola) | brevi | a favore, solo se brevi (in margine) |

Quindi, di scritto: **□ lungo → △**, **✶ lungo → □**, **□ breve → a favore**, senza che
Lilly nomini l'equivalente. **Il △ breve non ha nessun luogo**: dirlo un □ sarebbe simmetria
nostra. Dove i segni si conoscono, tutti e due sono della stessa classe (p. 157 lo scrive:
«both of them being in Signes of long ascensions»); il solo caso misto, la ☽ in ♊ col ♂ in
♌ di p. 759, sta nella stessa frase di ♂ ✶ ♀ e non si può attribuire. L'orizzonte conta: a
pp. 181, 196 e 754 l'altro termine è una cuspide o il segno che sorge.

## I controesempi

Cercati fra i raggi e i quadrati delle figure già lette, non in tutto il libro.

- **p. 187**: ☉ ♌ □ ⊗ e II ♏, tutti lunghi, e il Sole «afflicting». È la **stessa figura** di
  p. 181, sei pagine dopo.
- **p. 473**: ♃ ♉ □ Asc ♒, tutti e due brevi, fra gli argomenti contrari.
- **p. 400**: ♄ ♈ □ VII ♑, tutti e due brevi, «arguing losse» (il raggio è fuori dalla metà
  dell'orbita).
- **p. 402**: lo stesso ✶ che a p. 401 valeva un □ torna ✶, e a favore.

Dunque è un argomento che Lilly chiama quando gli serve, non una conversione che fa
sempre. Il motore può dire il fatto e il luogo; il valore lo dà chi legge.

## La proposta (scelta la (a))

- **(a) Un dato accanto all'aspetto**, sui raggi alle cuspidi e sugli aspetti fra i
  significatori: l'ascensione comune («lunga» o «breve») quando i due segni sono della stessa
  classe, per □ e ✶ lunghi e □ brevi, con la pagina e, per i lunghi, l'aspetto nominato da
  Lilly. `aspect` non cambia, perfezioni e impedimenti nemmeno; i controesempi nei `readings`.
  **Consigliata**.
- **(b) Solo l'ascensione dei segni**, senza l'equivalente: più neutra, ma perde ciò che Lilly
  scrive in sei luoghi.
- **(c) Cambiare l'aspetto** nei classificatori (un ✶ lungo conta come □ in
  `nessun-aspetto-malevolo`): p. 187 e p. 402 la smentiscono. Sconsigliata.
- **(d) Non farla**, con queste tavole in `docs/esaminato.md`.

Da scegliere anche, con la (a) o la (b), **le latitudini australi**: tacere il dato e
dirlo in un avviso (consigliata: Lilly non ne parla), tenere la lista di p. 92, o
rovesciarla, che è una regola senza un autore. La considerazione di p. 122 oggi usa la
lista a ogni latitudine, e va allineata alla scelta o dichiarata diversa.

**Come si legge il segno**: negli eventi del corso all'istante esatto, quando i segni
dell'aspetto sono quelli giusti; nei raggi quello del pianeta e quello della cuspide. A p.
401 la Luna è in ♌ alla domanda e in ♍ all'esatto: lunghi tutti e due, quindi l'esempio
non decide.

**Dopo la scelta**: skill `nuova-funzione`. **Versione**: la seconda cifra, perché entra un
campo in una risposta che c'era (come la voce 60). **Verifica**: un test per figura datata:
pp. 152/157 (30 luglio 1638, 11:45), 177/181 e 187 (26 luglio 1634), 200/201 (21 aprile
1643, 16:31), 219/220 (10 aprile 1634, 18:00), 289/290 (26 luglio 1645, 7:22), 401 (27
aprile 1643, 18:50). Le date sono gregoriane; i segni dei pianeti ricalcolati col motore tornano
per pp. 152, 200, 289, 401 e 814.
