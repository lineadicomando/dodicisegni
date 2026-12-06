# Le sessioni del 5 dicembre 2026

Voci 62, 64, 65 e 71, dalla 0.42.3 alla 0.44.0, e l'apertura delle voci 66-73. Archiviate da
`docs/sessioni.md` il 6 dicembre 2026.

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
