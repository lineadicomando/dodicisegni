# L'allineamento di dodicicase, versione per versione, fino alla 0.83.0

Il testo di `docs/dodicicase.md` al 25 dicembre 2026, prima che si riducesse allo stato.

dodicicase (progetto chiuso, fuori da questo repo) chiama il motore solo in rete, dal servizio
`motore`, che si ricostruisce a ogni deploy. Si allinea in una sessione sua: l'oraria nel suo
pannello è la voce 23 del suo `TODO.md`.

**Che cosa non usa ancora**, dalla 0.41.0 (le versioni per intero: `docs/storia.md`, *Le versioni*, coi suoi archivi):

- nell'oraria `rays`, `ascensions`, `ascension`, `beyondSign`, la `quality` della collezione, il
  cartiglio della figura, le ascensioni a sud e oltre i 78°30';
- le rotte `/api/returns`, `/api/profections` (con `directions=true` e i quattro angoli di Valente),
  `/api/directions`, `/api/placidus`, `/api/composite`, `/api/synastry` (con `friendship`, 0.77.0), `/api/davison`,
  `/api/horary/wheel`;
- `/api/directions?year=`, le direzioni primarie dell'anno di una rivoluzione solare
  (`directionsOfYear`, 0.54.0);
- i prompt per un'AI con gli indirizzi (0.48.0-0.50.0), il prompt MCP `lettura_rivoluzione` (0.52.0),
  il giudizio dei giorni delle profezioni dirette (0.53.0) e quello delle direzioni, con la loro tavola
  (0.54.0); il prompt delle relazioni, `RELAZIONI` di `lettura` e il prompt MCP `lettura_relazione`
  (0.54.1); il prompt dei transiti, `TRANSITI` e `lettura_transiti` (0.54.2); il giudizio delle
  rivoluzioni di Morin, `returnSchool=morin` su `/api/returns`, `RIVOLUZIONI_MORIN` e l'argomento
  `school` di `lettura_rivoluzione` (0.54.3); `/api/returns` senza `houseSystem` domifica con
  `regiomontano`, non con Placidus (0.55.0); su `/api/profections` l'anno diviso fra due signori di
  p. 727, `lordOfYear.division` (0.56.0); i lotti di Valente (`demone` fra i punti) e il suo mese,
  giorno e ora, `valens.subdivisions` e `monthSign`, `daySign`, `hourSign` (0.57.0); la rivoluzione
  siderale di Bradley, `zodiac=siderale` su `/api/returns`, in Fagan/Bradley e Campano (0.57.1); il
  blocco «DA DOVE VENGONO QUESTI DATI» nei prompt dei transiti e delle relazioni, con `Collegamenti.dati`
  che può essere un elenco di rotte nominate, e la bi-ruota allegata a `lettura_transiti` (0.58.0); la bi-ruota della sinastria,
  `/api/synastry/wheel` (0.58.1); la ruota di Davison, `/api/davison/wheel` (0.58.2); la ruota del
  composito, `/api/composite/wheel` (0.58.3); i tre disegni nel prompt delle relazioni e allegati a
  `lettura_relazione` (0.59.0).

Quando un allineamento si fa, qui si scrive fino a quale versione.

**Dopo la 0.59.0**: `/api/returns` con la solare tropicale dà `profectionDate`, il giorno da chiedere a
`/api/profections`, e `/api/composite` rifiuta `zodiac=siderale` con `ZODIACO_NON_TROPICALE` (0.60.0); lo stesso
`/api/returns` con `zodiac=siderale` e `returnSchool=lilly` (0.61.0); un parametro vuoto vale assente
su ogni rotta (0.62.0); in `/api/placidus` le progressioni danno `figure`, l'istante della figura, e altre
posizioni, e i paralleli portano `regions`, `stessa` od `opposte` (0.64.0); in
`/api/returns` `houseOverlay` ha `radixLords`, `jupiterHouse` e `fortuneHouse` al posto di `radixBodies` (0.66.0);
oltre il circolo polare un avviso dice se il Medio Cielo è rovesciato, in tema, cielo, transiti e direzioni (0.68.0); fra i
promittori di `/api/directions` ci sono i corpi dei Nodi (0.70.0) e la Parte di Fortuna, di specie `fortuna` e senza `body` (0.72.0). Nel confronto
di Morin la `relation` degli angoli non è più `sestile` (0.73.0); in `/api/profections` ci sono `valens.ownTimes`, i mesi e il
giorno di V.4, e `transiting` nei punti di segno vuoto (0.75.0). Nell'oraria
frustra solo una congiunzione (0.80.0) e la Parte di Fortuna conta i Nodi entro 5° (0.81.0). La 0.65.0, 0.67.0, 0.69.0 e 0.71.0 cambiano solo i
testi dei prompt, note e `source`.

**Dopo la 0.81.0**: `school=morin` su `/api/directions` (`morinDirections`) e `directionsOn` su `/api/returns`
(`return.morin.directions`); nessuna risposta che dodicicase legge cambia (0.82.0). Nella lunare di Morin,
che dodicicase non chiama, `return.solarInForce` e i parametri `solar…` (0.83.0). `friendship` è nella sua sinastria dal 25
dicembre 2026.

**Allineato alla 0.81.0** il 25 dicembre 2026: la pagina, il report e la lettura della rivoluzione solare leggono
`radixLords` e `jupiterHouse`, che dalla 0.66.0 l'avevano rotta in produzione; le altre rotte che chiama passano la prova di
contratto senza cambi. Non usa ancora le rotte che l'elenco qui sopra dà per mancanti, salvo
`/api/returns` (solo la solare di Lilly), `/api/profections` (Lilly), `/api/directions`, `/api/synastry`, `/api/composite`
e `/api/davison`, coi loro disegni, che ora chiama.

**Prima di un deploy che muove la seconda cifra** si accende la build nuova sulla 3100 e si lancia `npm run test:contratto` nel
repo di dodicicase: il `motore` di produzione si ricostruisce insieme al sito, e un campo tolto rompe subito il pannello.

**Allineato alla 0.59.0** il 13 dicembre 2026 (voce 24 di dodicicase): la carta del pannello si
chiede con le convenzioni della pagina del tema (case, zodiaco e ayanamsa, orbite, scuola delle
dignità, aspetti minori, antiscia, figura di Lilly) e la nascita porta `clock` e le coordinate
corrette; le rotte nuove dell'elenco qui sopra sono mappate ma non ancora chiamate.
