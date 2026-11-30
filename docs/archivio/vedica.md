# L'astrologia vedica, per quando si riprende

Congelata dalla 0.32.0: le regole, e da dove riparte la revisione, in
`docs/decisioni.md`, *Il Jyotisha*. Qui ciò che serve solo a chi la riprende.
I commenti del codice vedico che rimandano a `docs/decisioni.md` intendono le
scelte raccolte qui.

## Le scelte del proprietario

- **Il D-2 si fa con più convenzioni nominate, Parashara predefinita.** Hora
  del Sole e della Luna come nei testi, e Leone-Cancro accanto, dichiarata
  come lettura corrente senza un classico che la enunci. Scelto dal
  proprietario il 27 ottobre 2026 fra quattro strade, fatto il 28 in
  `a828b3f`. Il risultato è un'unione col discriminante `kind`:
  `SignVargaChart` (`'segni'`) e `HoraVargaChart` (`'signori'`, il solo D-2
  di Parashara, che il quadro rifiuta con `VARGA_SENZA_SEGNI`).

- **L'avvertenza sull'ora va anche al D-24 e al D-27.** Scelto dal
  proprietario il 30 ottobre 2026, voce 5. I varga fini sono cinque: i tre
  con parti sotto il grado e i due con parti di poco più (1°15' e
  1°6'40"), che l'Ascendente attraversa in cinque o sei minuti, meno del
  quarto d'ora a cui di solito si dà l'ora. Il D-30 no: tratti da cinque a
  otto gradi. Restano segnati a mano col campo `fine` di `VARGAS`, senza una
  soglia calcolata.

- **Le hora moderne entrano con un autore, e non nei conti del BPHS.**
  Scelto dal proprietario il 30 ottobre 2026, voce 5. Parivritti-dvaya,
  Kashinatha, Raman Suprajarama e Uma-Shambhu sono convenzioni del D-2 accanto
  a Parashara e Leone-Cancro. La parivritti-dvaya è nata anonima, ma Rao
  (2003, tavola 1; 2012, View 4) la descrive e le dà un uso, e si cita lui.
  Con una delle quattro il D-2 mostrato la segue, mentre i varga buoni di
  Santhanam e il vimshopaka contano la hora di Parashara e lo dicono
  (`bphsHoraConvention` in `hora.ts`): un conto del BPHS su una carta di
  Rath sarebbe un ibrido. Il conto di Rao (§6.6) resta col suo Leone-Cancro.

- **Il D-60 si conta dal segno stesso, con una convenzione sola.** Il verso
  6.33 dice *tad-rāśeḥ* e l'esempio di Santhanam lo applica, e P.V.R.
  Narasimha Rao lo legge allo stesso modo (in un'email del 2009 riportata su
  un forum, copia in `texts/tecnica/d60-letture-in-rete-2026`); la lettura
  dall'Ariete, cercata il 28 ottobre 2026, non ha trovato un autore.
  Confermato dal proprietario il 28 ottobre 2026. Le ragioni nella
  trascrizione di 6.33 (`texts/jyotisha/bphs-santhanam-1992-vol1`) e in
  `texts/tecnica/d60-letture-in-rete-2026`. Una seconda convenzione entra
  solo con un autore e un testo.

- **I varga buoni si contano secondo Santhanam, con l'arudha, la hora che
  segue la convenzione e il 6.53 come nota.** Quattro scelte prese dal
  proprietario il 28 ottobre 2026, voce 19: in 6.52 i *segni* di uccha,
  moolatrikona e propri, come traduce Santhanam (l'altra lettura di
  *adhipateḥ* non ha un autore); l'arudha lagna calcolato secondo 29.1-7, e
  non un conto senza (quello di Narasimha Rao è entrato accanto il 29
  ottobre, qui sotto); il 6.53 come giudizio sull'effetto, che non toglie
  varga dal conto; la hora per segno con `leone-cancro`, con la nota di
  Santhanam a p. 90 con `parashara`, dichiarata come sua.

- **Lo Scorpione e l'Acquario hanno due signori nel calcolo dell'arudha.**
  BPHS 29.7 vuole il più forte, 46.157 dà Ketu e Rahu accanto a Marte e
  Saturno, e il più forte si sceglie con la procedura di 46.158-166, che il
  testo dà per la chara dasha. Scelto dal proprietario il 28 ottobre 2026
  contro il signore unico di 4.6-24 e contro il riportare entrambi; vale
  per gli arudha e quindi per i varga buoni. Fuori dall'arudha (dignità,
  relazioni, vimshopaka) i signori restano quelli di 4.6-24. Riletto il 30
  novembre 2026 (voce 49): «chi dà più anni» di 46.163 si conta come vuole
  46.156, all'indietro dall'Acquario. La carta di Santhanam a vol. I, p.
  295, non vista quando si è scelto, conta il quarto pada, l'Acquario, dal
  solo Saturno.

- **Rahu e Ketu hanno le dignità di BPHS 47.35-36, solo nella tabella del
  tema, per segno e senza neecha.** Scelto dal proprietario il 29 ottobre
  2026, voce 19. Uccha, moolatrikona e segno proprio come li dà il verso,
  tutte le corrispondenze (per Ketu lo Scorpione è uccha e segno proprio
  insieme); la neecha no, perché il verso non dice il segno e la regola del
  settimo di 3.49 è detta dei sette; Vergine e Pesci, «secondo alcuni»,
  riferiti nella fonte e non usati. Restano ai sette graha le corrispondenze
  dei varga, i varga buoni, il vimshopaka, le relazioni e i signori dei
  segni di 4.6-24.

- **Il 6.53: combustione, guerra e avastha come dati, con letture
  dichiarate.** Scelto dal proprietario il 29 ottobre 2026, voce 19.
  Combustione coi limiti del *Surya Siddhanta* IX.6-9 e X.1; la tavola di
  Santhanam resta fuori. Il 30 ottobre 2026, voce 25, il proprietario ha
  scelto di giudicarla nella misura del testo, i gradi di tempo di IX.4-5:
  la differenza di ascensione obliqua (a est, all'alba) o di discensione (a
  ovest, la sera) fra il Sole e il pianeta, alla latitudine del luogo e col
  pianeta alla sua latitudine eclittica (`timeDegreesFromSun` in
  `stati.ts`); calcolata con la geometria esatta e non con le regole
  approssimate del testo, con la longitudine accanto, che decide solo oltre
  i circoli polari. Su mille nascite per latitudine il giudizio cambia
  rispetto alla longitudine in 81 casi su 6000 all'equatore, 458 a Roma, 772
  a 55° nord, 1404 a 64°. Guerra planetaria fra i
  cinque *tārāgraha*, in coordinate eclittiche geocentriche, a distanza
  angolare sotto un grado, che alla congiunzione è la differenza delle
  latitudini (*Surya Siddhanta* VII.12 e 19), con le sole
  regole di Venere e del nord (BPHS 79.9, SS VII.21 e 23), dichiarando che
  le qualità osservative restano fuori. Avastha *śayanādi* di 45.30-37
  calcolata e mostrata come dato, col navamsa per l'*aṃśa* e la ghati in
  corso come nell'esempio di Santhanam, senza dire quali avastha annullino i
  varga buoni. Il conto dei varga buoni non cambia: il 6.53 resta una nota.

- **I varga buoni si contano anche secondo Narasimha Rao, e gli arudha dei
  graha sono i suoi.** Scelto dal proprietario il 29 ottobre 2026, voce 19.
  Il conto di Rao (2000, §6.6: uccha, moolatrikona e segno proprio, senza
  l'arudha) sta accanto a quello di Santhanam, sempre tutti e due e col
  nome. Gli arudha dei graha entrano secondo Rao per intero (§9.5 e le
  regole del segno più forte di §15.5.2, con le rasi drishti che
  richiedono), non col BPHS completato da noi: 29.7 non dice come si sceglie
  il segno più forte, e 46.158-166 confronta due signori, non due segni. Gli
  arudha dei bhava restano del BPHS. In 46.164 conta anche l'uccha di Rahu
  e Ketu di 47.35: è lo stesso libro.

- **Gli arudha dei graha nei varga restano indeterminati dove la catena
  guarda il grado.** Scelto dal proprietario il 30 ottobre 2026, voce 25.
  Rao (§9.5, p. 94) li calcola in ogni divisionale, ma due spareggi
  (§15.5.1, 5b; §15.5.2, 6) guardano quanto un graha è avanzato nel segno,
  e nel segno di un varga il grado non è definito. Contro il grado «del
  varga» (gradi × N modulo 30), che è l'uso dei programmi e non di Rao, e
  che non vale per il D-30: quando la catena arriva lì, segno proprio e
  arudha mancano e `ownSignRule` dice dove si è fermata. Succede solo a
  Marte e Saturno, per il co-signore di Scorpione e Acquario: misurato su
  4200 carte, 26 arudha su 37800 (22 dalla 0.31.0, con lo sguardo dei due
  co-signori nella regola 2); dove l'arudha c'è, coincide con quello
  del grado «del varga» (`arudha-graha.test.ts`).

- **Dasha è femminile, con tutti i suoi periodi.** Scelto dal proprietario
  il 30 ottobre 2026: la dasha, la mahadasha, le antardasha, le
  pratyantardasha, come il sanscrito *daśā*. Vale per pagine, CLI,
  documenti, commenti e test; la regola è anche in `CLAUDE.md`, *Stile*.

## Esaminato, e lasciato stare

**Due verifiche sulla hora, senza esito.** Dalla voce 5, chiusa il 30
ottobre 2026. *La Kashinatha su Leone e Cancro*: il motore segue Rao
(2003), «Leo and Cancer form a pair», e manda la hora del Sole al Leone e
quella della Luna al Cancro anche lì; PyJHora manda tutto il Leone al Leone
e tutto il Cancro al Cancro (`planet_hora_dict_for_odd_even_signs`). La
carta 1 di Rao (p. 4 del PDF, trascritta) non distingue le due letture, e
che cosa faccia Jagannatha Hora non si trova in rete (cercato il 30 ottobre
2026); servirebbe il programma, che gira su Windows. Se Rao stesso, in un
testo successivo, la desse come PyJHora, cambiano la riga `source` della
Kashinatha in `hora.ts` e il test della coppia in `varga.test.ts`. *La
parivritti alternata*, che PyJHora chiama «Somanatha» (dispari dall'Ariete in
avanti, pari dai Pesci all'indietro): cercata lo stesso giorno, compare come
voce di menù anche in Deva Guru («D2 Somanath», accanto a un «D2
Samasaptaka»; `texts/tecnica/deva-guru-varga-2026`), dove «Somanath» è il
nome di una famiglia di varga (D-2, D-3, D-9), ma nessuno ne scrive la regola
con un nome. Entra solo con un autore.

**Le relazioni dei nodi e la debolezza del 6.53, nel Jyotisha.** Ferme
senza fonte (voce 19). Santhanam (vol. I, p. 41) dà le relazioni di Rahu e
Ketu secondo altri testi, non secondo 3.55; *durbalāḥ* di 6.53 non ha una
soglia nel verso. Entrano se una fonte con un nome le dà.

**Una seconda fonte per l'esaltazione dei nodi nel Jyotisha.** Chiusa col
BPHS stesso, 47.34-36. Santhanam in nota a 3.50 rimanda alla sua traduzione
dello *Horasara*, p. 20, non trovata su archive.org; l'altra, Subrahmanya
Sastri (1949), è in `texts/jyotisha/horasara-subrahmanya-sastri-1949`,
protetta, e per i nodi non è stata letta.

**Gli esempi di Santhanam che non seguono i versi.** Letti il 30 novembre
2026 (voce 49), e lasciati stare: nella carta dei pada (vol. I, p. 295) il
nono e il decimo restano nel settimo dal bhava, contro 29.4; nella tavola
della chara dasha (vol. II, p. 556) il Capricorno ha 5 anni dove il conto ne
dà 2, e lo Scorpione 6, cioè Marte, mentre Ketu, che la carta stampa nel
Leone e non opposto a Rahu, ne darebbe 9. Gli altri nove segni della tavola
tornano, e l'Acquario pure.

## Gli inciampi

- `computeJyotisha` non è una funzione della sola carta: per l'alba delle
  avastha (`stati.ts`) chiama `initEphemeris` e `lastSunrise` di
  `panchanga.ts`, con `JyotishaOptions.ephemerisPath` se c'è. Resta
  sincrona, e l'alba non usa i flag siderali.
- la tabella compatta si vede con `--zodiaco siderale --lettura --sistema
  jyotisha` (i varga, con `--varga`, si stampano senza `--lettura`).
- `/api/jyotish` si fa memorizzare dal browser per un giorno
  (`private, max-age=86400`): provando la pagina `/vedica` dopo aver
  cambiato il motore, il browser può mostrare la risposta vecchia, e il
  browser di prova di Chrome DevTools la conserva fra una sessione e
  l'altra. Basta cambiare di un minuto l'ora nell'indirizzo. Per la stessa
  ragione i componenti di `/vedica` mettono una guardia sui campi nuovi
  (`{#if jyotisha.arudhas}`) anche dove il tipo li dà per presenti.
- la pagina `/vedica` legge il luogo solo da `locationId`
  (`/vedica?date=1968-03-12&time=14:30&locationId=3172394` è Napoli): con
  `latitude` e `longitude` mostra il modulo vuoto, mentre `/api/jyotish` li
  accetta tutti e due.

## Le superfici di una dottrina

Sono cinque: la tabella compatta (`format.ts`), la
pagina `/vedica` (un componente per sezione), la descrizione di
`compute_jyotisha_chart` (`packages/mcp/src/tools.ts`), il documento di
lettura (`packages/lettura/src/jyotisha.ts`, con le prove in
`lettura.test.ts`) e, quando è una convenzione, `/metodo/varga` o un'altra
sottopagina di `/metodo`. Quest'ultima nessun test la confronta con la prosa,
ed è quella che si dimentica. Chi aggiunge un varga o una convenzione della
hora trova l'elenco dei testi da toccare nei commenti sopra `VARGAS`
(`varga.ts`) e `HORA_CONVENTIONS` (`hora.ts`).
