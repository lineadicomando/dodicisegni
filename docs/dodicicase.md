# Allineare dodicicase

dodicicase (progetto chiuso, `~/Progetti/it-dodicicase`) chiama il motore solo in rete, dal servizio `motore`, che si
ricostruisce a ogni deploy di dodicisegni. **Allineato alla 0.89.0** il 25 dicembre 2026 (prova di contratto 40 su 40);
dalla 0.89.1 alla 0.89.7 nessuna risposta è cambiata. **La 0.89.7 aggiunge `/api/election/moments`** (Ramesey), fatta per la sua
conversazione: va in rete prima che dodicicase la usi. **La 0.89.8 aggiunge le località vicine a un punto** (`/api/locations?latitude=…&longitude=…`), per
«Usa la mia posizione»: anche questa va in rete prima.

**Prima di un deploy che muove la seconda cifra**: build, `PORT=3187 node apps/web/build/index.js` (porta libera: `docs/lavorare.md`,
*Compilare e avviare*), e nel repo di dodicicase `MOTORE_URL=http://localhost:3187 npm run test:contratto`. Il `motore` di produzione si ricostruisce insieme
al sito, e un campo tolto rompe subito il pannello: è successo con la 0.66.0.

**Che cosa chiama**: tema, ruota e figura; l'oraria coi suoi tre disegni; i transiti attivi; il calendario del cielo; la rivoluzione solare
di Lilly; le profezioni di Lilly con le dirette; le direzioni primarie di Lilly, dell'anno e della vita; sinastria (con
`friendship`), composito e tema di Davison, con le ruote. La mappa, rotta per rotta: la skill `motore-dodicisegni` di quel repo.

**Che cosa il motore dà e là non si usa**:

- `/api/placidus`, `/api/election`, `/api/sky`, `/api/sky/course`, `/api/transits`, i passaggi e la bi-ruota dei transiti;
- le rivoluzioni lunari, quelle di Morin (`returnSchool=morin`, `directionsOn`, `solar…`) e la siderale di Bradley;
- `school=morin` su `/api/directions`; Valente su `/api/profections`;
- nell'oraria `rays`, `ascensions`, `ascension`, `beyondSign`, la `quality` della collezione, il cartiglio della figura;
- gli `aspects` dei luoghi principali di Morin (0.89.0), un campo in più che non lo riguarda finché non usa quelle rivoluzioni;
- i prompt per un'AI di `lettura` e quelli MCP: dodicicase ha i suoi.

Quando una versione cambia o aggiunge qualcosa che lo riguarda si scrive qui, e a che versione è l'allineamento. Il conto versione per versione fino
alla 0.83.0: `docs/archivio/dodicicase-fino-alla-0.83.md`.
