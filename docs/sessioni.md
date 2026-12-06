# Le sessioni

Una voce per sessione, in ordine di tempo: che cosa si è chiuso, le scelte e le
misure. **Non si legge intero**: si cerca per voce, versione o parola. Le scelte che
restano valide stanno in `docs/decisioni.md`, le tavole in `docs/storia.md`. Le più
vecchie, in `docs/archivio/`:

| | |
|---|---|
| `sessioni-fino-al-14-novembre-2026.md` | voci 5, 25, 26, 35-48 e 50 |
| `sessioni-voce-49-riga-1.md` | 14 e 15 novembre: voci 49 (riga 1) e 51 |
| `sessioni-27-30-novembre-2026.md` | voce 33, dalla 0.29.0 alla 0.30.0 |
| `sessioni-30-novembre-2026.md` | voci 52, 53, 49 (riga 1f) e 57, dalla 0.30.1 alla 0.32.0 |
| `sessioni-voce-49-righe-2-9.md` | voci 49 (righe 2-9), 58 e 59, dalla 0.33.0 alla 0.37.1 |
| `sessioni-30-novembre-1-dicembre-2026.md` | voci 54-56, 60, 61 e 63, dalla 0.38.0 alla 0.42.1 |

- **5 dicembre 2026, 0.42.3, voce 64**: il fondo dei disegni scelto da chi li chiede, per dodicicase
  (`background=none` o un esadecimale). La figura, il corso e il quadro avevano già `fondo` per la pagina;
  la ruota lo prende adesso, e il colore passa dalla palette (`disegnoDi` in `lib/server/wheel.ts`). Il
  quadro vedico lo rifiuta. La voce assegnava la seconda cifra, ma un parametro nuovo che non cambia
  nessuna risposta muove la terza.
- **5 dicembre 2026, 0.42.4**, fuori dalle voci: l'indirizzo di contatto nel piè di pagina, da `CONTACT_EMAIL` nel
  `.env`. Provato con la build: senza la variabile nessun `mailto:`, con un valore sbagliato la build si ferma.
- **5 dicembre 2026, pubblicate la 0.42.3 e la 0.42.4**, con `CONTACT_EMAIL` aggiunto al `.env` del server. Cloudflare
  offusca l'indirizzo nell'HTML (`/cdn-cgi/l/email-protection`) e il suo script lo ricompone: nel browser il link è
  `mailto:` giusto, chi non ha JavaScript legge «[email protected]».
- **5 dicembre 2026, voci 62 e 65, 0.43.0.** Lette sull'immagine le fonti della 62 (Sacrobosco e Clavius, *Almagesto*
  II.6-7, Abu Ma'shar): tre criteri con un autore per i segni lunghi e brevi, nessun testo sul sud. Il proprietario sceglie
  il segno contro la sfera retta; Bonatti, Manilius, Gemino e Thorndike lasciati, perché il criterio si calcola a ogni
  latitudine come le case. La 65 lo applica (`classiDiAscensione`): a nord la stessa lista fino al circolo polare (provato
  a 0,2°, 6°, 23,5°, 51,5° e 66°, senza l'eccezione di Clavius), a 70° tacciono i segni attorno ai solstizi. Il fascicolo
  canonico cambia solo nel testo della lettura. Pubblicata; il deploy porta alla 0.43.0 anche `motore`.
- **5 dicembre 2026, voce 71, 0.44.0.** Revisione del codice cambiato da `107737f` (chiusura della 49), in tre letture
  parallele: motore, `apps/web`, `ruota` con `mcp` e `lettura`. Nessun vincolo violato. Corretti: oltre i 78°30' (nessun
  segno sorge intero) l'oraria diceva «all'equatore», perché leggeva l'assenza di `ascensions` come equatore; a −70°
  l'avviso del sud nominava i dodici segni; p. 208 per la Parte di Fortuna nella descrizione MCP e nella lettura; «ad
  vac.» descritto come applicazioni in orbita; `dignitySchool=` vuoto rifiutato dagli antiscia; nella figura della pagina
  il riquadro del corpo scelto spariva dopo un ricalcolo con lo stesso SVG (visto nel browser prima e dopo). Il canonico
  non cambia (nessun caso oltre i 66°), la cifra la muovono il testo compatto e le descrizioni. Le prove dell'oraria
  cadevano per tempo sotto carico: `core`, `ruota` e `mcp` hanno ora un `vitest.config.js` con 20 s di default.
- **5 dicembre 2026, pubblicata la 0.44.0**: in rete l'oraria a 80° dice «a questa latitudine»; `motore` alla 0.44.0.
- **5-6 dicembre 2026, voci 66-73, nessuna versione.** Esaminate le richieste di dodicicase (voci 66-70) e prese le
  scelte del proprietario (`docs/decisioni.md`, *Le tecniche del tema natale*). Lette sull'immagine: Lilly pp. 715-725
  (profezioni e profezioni dirette, la tavola del Mercante) e 734-741 (rivoluzioni, ritorni, transiti); Valente IV.11 e
  IV.28-29 su Kroll; Morin XXIII.4, 5 e 9 dalle immagini di archive.org. Trovate in Lilly due sviste stampate (p. 724,
  37' per 23'; l'OCR del Medio Cielo, 14°37' per 14°39'). Le mensili di Valente (Kroll guasto, serve Pingree) e la
  rivoluzione siderale (nessun autore) sono uscite nelle voci 72 e 73; le profezioni dirette sono passate alla 68. La 66
  e la 67 sono pronte per il codice.
- **6 dicembre 2026, voce 66, 0.44.1.** Le rivoluzioni (`rivoluzioni.ts`): l'istante col metodo di Newton fino al
  millisecondo, la figura da `computeChartAt`, che `computeNatalChart` ora avvolge e che prende un istante già risolto
  (ripassare dall'ora da parete lo spostava nell'ora ripetuta dell'autunno). Misurato sul Mercante: il Sole radicale
  moderno è 6°43' ♎, quello di Origano che Lilly usa 6°37', e il ritorno moderno cade alle 20:39 UT contro le 21:01 di
  Lilly; con il suo istante la figura ha Asc 29°12' ♊ e MC 21°32' ♒ contro 0°32' ♋ e 23° ♒, perché Lilly entra nella
  tavola delle case a 21h 41m di tempo siderale e il calcolo moderno dà 21h 35m 40s. La voce chiedeva «a meno di un
  grado»: le prove tengono due gradi, con la ragione scritta. L'effemeride indipendente è Moshier contro i file del JPL:
  stesso ritorno a meno di un minuto. Il canonico ha due file nuovi e nessuno cambiato. Sezione `/rivoluzioni`, la sesta:
  il menù sta in riga da 617 punti, e la soglia passa a 39rem. `congelata.test.ts` non vedeva la pagina nuova per la
  cache dei moduli di vitest (`docs/lavorare.md`).
- **6 dicembre 2026, voce 67, 0.44.2.** Le profezioni (`profezioni.ts`), Lilly e Valente accanto. Provate coi valori
  stampati del Mercante (riga 0, 24 e 25 anni compiuti, pp. 717-718), coi due signori a 15°00' e non a 14°59', e
  sull'esempio di IV.11 (il 35° anno: oroscopo e ♂ a ♄, ☽ a ♂, ♀ alla ☽). La nota della voce diceva che il tredicesimo
  mese torna al segno dell'anno seguente: contando un segno per mese dal primo, il tredicesimo ha lo stesso segno del
  primo, ed è il primo dell'anno dopo a stare un segno avanti; il codice fa così, e la prova lo dice. I lotti di
  Valente oltre gli angoli e i sette non entrano: le formule non sono lette (aggiunto alla 72). Sul sito, un pulsante
  sotto la rivoluzione solare.
- **6 dicembre 2026, voce 68 (strumenti 1 e 3), 0.44.3 e 0.45.0.** Le profezioni dirette di Lilly, provate sulle tavole
  di pp. 723 e 725; poi le direzioni primarie, lette sull'immagine (pp. 509-511, 515, 651-652, 708-714, trascritte).
  Il ricalcolo delle ascensioni di Lilly ha deciso i termini: 15°0' ♏ dà l'AR 222°31' di p. 515, 20°0' ♑ l'AO 324°5' di
  p. 709, quindi il termine sta al grado dopo la fine del precedente; nelle profezioni dirette della 0.44.3 li avevo
  messi a 19° e 25° per far tornare i giorni di p. 723, e sono passati alla regola di Lilly (il fascicolo canonico
  cambia, da qui la 0.45.0). Misurato: archi del Medio Cielo e dell'Ascendente entro due primi da Lilly, Magini
  moderno 54'26" contro la tavola (54'25"), Naibod sull'esempio di p. 714. Due sviste di Lilly a p. 712 (i minuti della
  riga della tavola presi per il resto) e la Bilancia di p. 510 col termine di Mercurio, che la tavola di p. 104 dà a
  Venere. Le secondarie (strumento 2) aspettano Placido e le scelte del proprietario.
- **6 dicembre 2026, ricerca delle fonti per le voci 68-73, nessuna versione.** Scaricato Placido, *Tabulae primi
  mobilis* (1657, archive.org): per le secondarie i cardini sono quelli del cielo all'istante (pp. 66-67), e le sue
  «progressioni» sono una lunazione per anno. Lette in Kroll le formule dei lotti di Valente: Eros e Ananke sono
  note marginali secondo Riley/Pingree, e la Fortuna di Valente ha una regola notturna sua. Salvate le FAQ di
  Astrodienst su sinastria, compositi e Davison (convenzioni dichiarate da un servizio). Non libere, in prestito su
  archive.org: Hand, Davison, Bradley, Fagan, Pingree; Townley non trovato. Un caricamento non autorizzato di Pingree
  non è stato scaricato. Trovato che la 67 profetta due angoli invece dei quattro di Valente (in voce 72).
- **6 dicembre 2026, voce 68 chiusa, 0.46.0.** Placido: misura del tempo, direzioni secondarie, progressioni
  (`placido.ts`). Provati su Filippo III, l'esempio III: la misura dà 42,86 anni all'arco di 42°14' (Placido «diebus
  43»), il Sole secondario 15°38' ♊ (15°40'), l'istante entro mezz'ora del suo, l'avanzare del Medio Cielo entro un
  grado (il Medio Cielo natale moderno non è il suo: 7°35' ♐ contro 14°30'), la lunazione del 43° anno il 15 ottobre
  1581 con la Luna a 21° ♑ e i 24° tolti alla Luna a 42 anni e 11 mesi. Il proprietario ha scaricato da Scribd Hand,
  *Planets in Composite*, e Davison, *Synastry*: il secondo è una traduzione automatica in bulgaro, non una fonte.
- **6 dicembre 2026, voci 70 (in parte) e 69, 0.46.1 e 0.46.2.** Il composito di Hand rifà al primo l'esempio di pp.
  14-17 (cuspide I 17°27' ♋ con Koch alla latitudine geocentrica 41°36'). Davison in inglese arrivato da Scribd, ma
  incompleto: le orbite sì (cap. 6), il «Relationship Horoscope» no. Il proprietario sceglie 3° ai maggiori e affida
  il supplemento dei luminari a chi consulta, con +2° predefinito. Tolomeo IV.5 letto: la sinastria tolemaica è per
  segno, sui luminari. La sezione Relazioni porta il menù a sette voci: la griglia a tre colonne lasciava la settima
  sola, quella a dodici colonne fa due righe di tre e quattro senza voci a capo da 340 a 720 punti; in riga si sta da
  710. `BirthForm` prende un prefisso degli id per stare due volte nella stessa pagina.
