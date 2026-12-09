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
| `sessioni-5-dicembre-2026.md` | voci 62, 64, 65 e 71, dalla 0.42.3 alla 0.44.0, e l'apertura delle 66-73 |
| `sessioni-6-dicembre-2026.md` | voci 66-70 e 74, dalla 0.44.1 alla 0.47.1, e l'apertura delle 75-77 |

- **6-7 dicembre 2026, le fonti delle voci 72, 73 e 77; nessuna versione.** Entrano in `texts/`
  Bradley, *Solar and Lunar Returns* (1948, non 1950: dalle schermate di un prestito), Hand, *Planets in
  Transit* (la scansione di archive.org, da Scribd), Riley 2022 e **Pingree intero**. La copia in
  prestito di Pingree è riservata a chi ha una disabilità visiva; quella usata è la scansione caricata
  su archive.org da un privato (`VettiusValens`), ridotta da 518 a 126 MB con l'OCR greco (la ricetta
  è in `docs/fonti.md`). Letto sull'immagine: Pingree espunge le formule di Eros e Ananke (IV.25, p.
  192), e il mese e il giorno sono citati dalla scuola di Ermeia, non da Ermete. Scartati Fagan 1959
  e alcuni appunti anonimi.
- **9 dicembre 2026, voce 78 passi 1-4 e apertura della 79; 0.48.0 (in rete) e 0.49.0.** Il prompt per
  un'AI porta il blocco «DA DOVE VENGONO QUESTI DATI» (`bloccoCollegamenti` in `lettura`): sul sito
  versione, pagina, JSON e PNG da `lib/collegamenti.ts`, che li toglie su `localhost`, reti private e
  nomi di casa; in MCP i PNG allegati, un messaggio ciascuno dopo il testo (un messaggio di prompt
  porta un contenuto solo), senza indirizzi. La figura natale col sistema di case della tabella e la
  scuola di Lilly; il Jyotisha, congelato, senza disegni. L'oraria dà figura e corso: la sua ruota non
  ha rotta (porta la Parte di Fortuna di Lilly che `/api/chart/wheel` non ha), e diventa la 79. Un
  disegno che non riesce si lascia fuori dal testo. `node_modules` era vuoto: `npm ci`.
- **9 dicembre 2026, voce 78 passi 5-7 e voce 79; dalla 0.49.1 alla 0.51.0.** Il passo 5 cade: la
  figura natale per gli agenti c'era già (`draw_chart_wheel`, `form=figura`, dalla 0.30.1), e lo studio
  iniziale la dava per mancante. `--origine` nella CLI (0.49.1): gli indirizzi passano in `lettura`
  (`collegamenti.ts`), i parametri del tema li scrive `parametriDelTema` di `core`, e una prova di web li
  rilegge con le funzioni delle rotte; `/natale` rilegge un tema solo da `locationId`. Prima prova su
  Claude.ai: le immagini non si scaricano, e l'assistente fa ciò che il blocco chiede; `robots.txt`
  chiudeva `/api/` anche a `Claude-User`, il server risponde 200 a ogni user-agent. Aperte agli agenti
  su richiesta `/api/chart` e `/api/horary` (0.50.0). La ruota dell'oraria (79, 0.51.0): `ruotaOraria`
  in `ruota`, una funzione per pagina, rotta, tool, CLI e prompt; la prova della rotta confronta l'SVG
  con quello della funzione.
