# Le versioni, dalla 0.1.0 alla 0.41.0

Archivio di `docs/storia.md`, *Le versioni*, dove continua. Si cerca per
numero o per parola.

| Versione | Che cosa | Voce |
|---|---|---|
| 0.1.0 | il numero unico (`f6026fa`) | 27 |
| 0.1.1 | la pagina web dell'oraria | 17 |
| 0.2.0 | le condizioni di qualità di Lilly, p. 125 | 17 |
| 0.3.0 | la Parte di Fortuna nel conto di Lilly | 17 |
| 0.4.0 | la Luna cosignificatrice che non proibisce | 17 |
| 0.5.0 | chi si avvicina negli incontri del corso | 17 |
| 0.5.1 | la scuola delle dignità sul cielo (`/api/sky`, `compute_sky`, la pagina Cielo) | 17 |
| 0.5.2 | il corso come superficie a sé (`find_sign_course`, `GET /api/sky/course`) | 17 |
| 0.6.0 | i nomi dei sessanta shashtiamsa del D-60 | 5 |
| 0.7.0 | l'avvertenza sull'ora anche nel D-24 e nel D-27 | 5 |
| 0.8.0 | gli arudha dei graha in ogni varga | 25 |
| 0.8.1 | le quattro convenzioni moderne della hora | 5 |
| 0.9.0 | la combustione del Jyotisha nei gradi di tempo | 25 |
| 0.10.0 | la riga delle ricezioni di Valente: lui non ne definisce una | 26 |
| 0.11.0 | le ricezioni di Bonatti, dall'applicazione entro sei gradi | 26 |
| 0.12.0 | i termini di Valente dall'ed. Pingree (cambia la Bilancia) | 26 |
| 0.13.0 | dasha, mahadasha e antardasha al femminile (cambia un'avvertenza) | — |
| 0.14.0 | la terza modalità è `mutevole`, non `mobile` (cambia il campo della distribuzione e quattro regole dei varga) | 30 |
| 0.15.0 | le case oltre il circolo polare, l'ora ambigua, Moshier dichiarato fuori copertura, le coordinate mancanti (il fascicolo canonico non le vede) | — |
| 0.16.0 | un corpo o un varga chiesto due volte è una domanda sola; `bodies` e `vargas` più lunghi dei valori ammessi sono rifiutati (il fascicolo canonico non chiede doppioni) | 35 |
| 0.17.0 | il reggitore del giorno planetario dal tempo medio locale del luogo, non dal fuso della richiesta (il fascicolo canonico chiede luogo e fuso concordi) | 38 |
| 0.18.0 | gli elenchi vuoti nei tool MCP, un bersaglio natale sconosciuto e il vuoto di corso senza corpi sono errori; il prompt dell'oraria tiene l'ora senza la data (il fascicolo canonico non li chiede) | 39 |
| 0.19.0 | gli ingressi, i passaggi e gli incontri che si fanno e si disfano dentro un passo accanto a un'inversione del moto; la finestra con orbite sostituite oltre i quattro gradi (il fascicolo canonico non ne contiene) | 37 |
| 0.19.1 | l'intestazione `X-Dodicisegni-Version` su tutte le risposte di `/api` | 31 |
| 0.20.0 | `format=compact` sulle sei rotte di calcolo che non l'avevano; `/api/horary` e `/api/sky/course` rifiutano un formato sconosciuto invece di servire il JSON | 32 |
| 0.21.0 | l'oraria con un significatore non calcolabile dà `DATA_NON_VALIDA` invece di un `TypeError` | 41 |
| 0.22.0 | `draw_chart_wheel` accetta le larghezze da 200 a 4000 come il quadro e le rotte (prima 400–2000); quattro descrizioni MCP legate al codice | 44 |
| 0.23.0 | un fuso sconosciuto è sempre 400; i messaggi non portano percorsi del server; `/api/jyotish` fuori copertura dà `DATA_NON_VALIDA`; l'arco dell'elezione a estremi compresi; le 24:00 con l'avviso | 40 |
| 0.24.0 | un'ora data prima dell'ora unica porta l'avvertenza che è stata letta come tempo medio della città del fuso; `/metodo#tempo-medio` | 42 |
| 0.25.0 | oltre mille righe `find_transit_passages`, `find_active_transits`, `find_sky_events` e il testo compatto delle tre rotte gemelle rispondono `RISPOSTA_TROPPO_LUNGA`; il JSON delle rotte resta senza tetto | 43 |
| 0.26.0 | il corso nel segno cerca gli ingressi con le effemeridi chieste e non con quelle predefinite (un minuto di differenza nel fascicolo, `oraria.json`); orbite non finite o negative, ordini di dasha fuori da 1–3 e giorni giuliani non finiti si rifiutano; `normalize360` non rende più 360; la riga di comando ha il tetto di tre anni | 47 |
| 0.26.1 | l'ora di nascita si può leggere sul tempo medio o sul tempo vero del luogo: `clock` su rotte e MCP, `--orologio` sulla riga di comando, un interruttore nel modulo | 50 |
| 0.27.0 | l'oraria di Lilly riporta per sestile e trigono la terza condizione di p. 125: nessun quadrato o opposizione di un altro pianeta a un significatore prima della perfezione, la Luna cosignificatrice esclusa (una lettura in più in `oraria.json`) | 51 |
| 0.28.0 | la riga dei termini di Bonatti (`termsSource`) cita per il Leone la fine del cap. XIV, dove il passo sta, e non il cap. XV | 49 |
| 0.29.0 | l'oraria è la pagina d'ingresso e il tema natale passa su `/natale`; `/?date=…` senza `house` e `/oraria` rinviano (301) agli indirizzi nuovi. Slogan e descrizione del sito aprono con l'oraria | — |
| 0.29.1 | la pagina d'ingresso e la sua voce nel menù si chiamano «Astrologia oraria»; `twitter:image` e `og:image:type` su ogni pagina, e l'anteprima sociale anche sulla pagina d'errore; il menù va su due righe sotto i 38rem invece dei 34 | — |
| 0.29.2 | l'informativa (`/privacy`) dichiara l'IP abbreviato, il solo user agent fra le intestazioni, il log degli errori, il conteggio delle richieste per percorso e per giorno e quattordici giorni di conservazione invece di sette; l'oraria e la vedica fra le pagine che scrivono o no i dati nell'indirizzo | — |
| 0.29.3 | il menù mette Elezione dopo Transiti, poi Cielo e Vedica; lo stesso ordine nella pagina d'errore, nelle scorciatoie del manifesto e nella sitemap | — |
| 0.30.0 | il documento dell'oraria (prompt `lettura_oraria`, prompt da copiare della pagina) non rifiuta più le domande su salute, morte, cause e denaro: le giudica con l'avviso del footer, che la lettura non sostituisce il parere di professionisti; lo stesso nelle descrizioni di `compute_horary` e `lettura_oraria`. I documenti del tema natale e vedico portano lo stesso avviso al posto del divieto di consulenze mediche, psichiatriche, legali o finanziarie | — |
| 0.30.1 | la figura quadrata di Lilly: accanto alla ruota nell'oraria e, con la scuola di Lilly, nel tema natale; rotte `/api/horary/figura` e `/api/chart/figura`, tool `draw_horary_figure`, `form=figura` in `draw_chart_wheel`, `--figura` e `--oraria` con `--svg`/`--png` nella CLI. La Parte di Fortuna di Lilly sulla ruota dell'oraria. Nessuna risposta cambia. Su una colonna il disegno non esce più dallo schermo con le tabelle larghe | 52 |
| 0.30.2 | la linea del corso di una domanda oraria: nella pagina, in `/api/horary/corso`, col tool `draw_horary_course` e con `--oraria --linea` nella CLI. Nessuna risposta cambia | 53 |
| 0.30.3 | la figura di Lilly, il quadro vedico e la linea del corso dentro la pagina non dipingono il fondo: a larghezze dispari lasciavano una riga verticale sul bordo destro. I file scaricati e le rotte lo tengono | — |
| 0.31.0 | tre correzioni nel Jyotisha: il pada dell'Acquario quando decide «chi dà più anni» (46.163, all'indietro); i nomi di Narasimha Rao nel suo conto dei varga buoni (Airavata, Nagapurusha, Indrasana); gli arudha dei graha contano lo sguardo di tutti e due i co-signori nella regola 2 | 49 |
| 0.32.0 | l'astrologia vedica è congelata: senza `DODICISEGNI_VEDICA=1` spariscono `/vedica`, le pagine indiane di metodo e glossario, `/api/jyotish`, due tool MCP, la lettura vedica e le opzioni della CLI. Il codice resta; nessun calcolo cambia | 57 |
| 0.33.0 | un aspetto resta applicativo fino all'esatto (prima diventava separativo nell'ultima mezz'ora); il corso chiesto al minuto di un ingresso sta nel segno in cui il corpo è, e l'aspetto di quel minuto non si perde; la vuota di Lilly conta solo l'applicazione del corpo (p. 108), e guarda i sette e solo loro | 49 |
| 0.34.0 | la Luna vuota di Lilly guarda l'istante (p. 112, «forthwith», come a p. 439): cambiano il verdetto `lilly` del corso e la considerazione `luna-vuota` dell'oraria; nuovo campo `applyingNow` | 58 |
| 0.35.0 | il testo compatto dice ciò che taceva: le avvertenze anche senza righe e quelle del tema natale sotto i transiti, i vuoti di corso anche senza ore planetarie, lo zodiaco di ingressi, passaggi, corso ed elezione, lo scarto da Greenwich del corso e, al secondo, dei tempi medi; `find_sky_events` non scrive più vuoto un elenco non chiesto; `natalWarnings` nel JSON MCP di passaggi e transiti attivi | 49 |
| 0.35.1 | `/privacy` descrive il server com'è: il passaggio da Cloudflare e il trasferimento che comporta, l'ospitalità a Francoforte, nessun registro degli accessi né conteggio delle visite, il solo registro degli errori; il service worker si registra con la build nell'indirizzo | 59 |
| 0.35.2 | `/privacy` dichiara i rapporti d'errore che Cloudflare chiede ai browser (*Network Error Logging*) | 59 |
| 0.36.0 | la CLI rifiuta le opzioni che un comando non legge, che prima ignorava (`--oraria 7 --date …` dava la figura di adesso), e quelle vuote; accetta le coordinate negative staccate (`--lon -74`); gli errori d'uso sono una riga e non una traccia. `/metodo`: la Luna vuota dura fino a due giorni e mezzo | 49 |
| 0.37.0 | `partOfFortune.formula` nel tema, e nel testo compatto. Sul sito: l'oraria non resta vuota quando un'avvertenza c'è due volte; ore e finestre dei calendari nel fuso chiesto e non in quello del browser; le avvertenze del tema sotto i transiti e quelle delle ricerche; l'ayanamsa nel calendario del cielo; passaggi e calendario del quadro a schermo; case, ayanamsa ed equazione del tempo nelle righe di testa; niente prompt tropicale sotto un tema siderale; `-0°30'` è a Sud | 49 |
| 0.37.1 | il desktop dice la ragione di un'importazione fallita, cancella i 205 MB scaricati quando è riuscita, e non promette più che senza località si lavori per coordinate; `/privacy` dice che il desktop calcola sul computer | 49 |
| 0.38.0 | `rays` nell'oraria: i raggi dei sette alle dodici cuspidi (p. 208) e alla Parte di Fortuna (p. 145) entro la metà dell'orbita, con lato, scarto e moto; nel JSON, nel testo compatto, sulla pagina e nelle istruzioni di lettura | 60 |
| 0.38.1 | gli antiscia sulla ruota, spenti se non chiesti: un interruttore su oraria, tema e cielo con Lilly, `antiscia` in `/api/chart/wheel` e in `draw_chart_wheel`, `--antiscia` nella CLI; le tabelle larghe scorrono da sole sul telefono | 54, 56 |
| 0.39.0 | le ascensioni lunghe e brevi nell'oraria (p. 92): `ascensions`, gli aspetti in orbita fra i significatori, e `ascension` nei raggi e nella perfezione per aspetto; a sud dell'equatore tace con un avviso, anche nella considerazione di p. 122; nel JSON, nel testo compatto, sulla pagina e nelle istruzioni di lettura | 61 |
| 0.40.0 | le letture dell'oraria sulle ascensioni dicono i controesempi di pp. 390 e 416 e il sestile fuori segno di p. 401; il documento di lettura li nomina | 63 |
| 0.41.0 | il cartiglio della figura di Lilly scrive le separazioni e le applicazioni in orbita anche oltre il segno: tornano 18 cartigli stampati su 28, erano 9 | 63 |
