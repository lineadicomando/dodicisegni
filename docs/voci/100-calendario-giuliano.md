# 100. Le date nel calendario giuliano

**Priorità alta. Aperta il 2 gennaio 2027**, dal proprietario, dopo avere usato il motore su date del
Quattrocento. Difetto misurato, codice non ancora scritto.

**Il difetto.** Ogni data è letta nel calendario gregoriano, anche prima del 15 ottobre 1582, quando non
esisteva. Chi copia la data da un documento dell'epoca riceve un cielo sbagliato di 6-11 giorni fra il
Mille e il 1752, e **nessun avviso glielo dice**.

**Cifra**: seconda. L'avviso cambia risposte che c'erano già (sotto, *Che cosa fare*).

## Come si riproduce

Il 22 maggio 1453 (giuliano), la sera, ci fu un'eclissi parziale di Luna durante l'assedio di
Costantinopoli: la Luna dev'essere opposta al Sole, a 180°.

```sh
node packages/core/dist/cli.js --date 1453-05-22 --time 20:00 --lat 41.01 --lon 28.97 --tz Europe/Istanbul
```

| `--date` | Sole | Luna | Distanza |
|---|---|---|---|
| `1453-05-22`, come sta scritto nelle fonti | 61,23° | 123,48° | **62,2°**: nessuna eclissi |
| `1453-05-31`, convertita a mano | 69,84° | 250,34° | **180,5°**: eclissi |

Gli avvisi sono due, il tempo medio della città e le effemeridi Moshier. Del calendario non parla nessuno.

Lo scarto, in giorni da aggiungere alla data giuliana:

| Dal (giuliano) | Giorni |
|---|---|
| 1° marzo 1300 | 8 |
| 1° marzo 1400 | 9 |
| 1° marzo 1500 | 10 |
| 1° marzo 1700 | 11 |

Nove giorni sono circa 9° di Sole e quattro segni di Luna; cambiano anche l'Ascendente e le case, perché cambia
il tempo siderale.

## La causa

- `toJulianDay` (`packages/core/src/time.ts`) applica sempre la correzione gregoriana di Meeus, cap. 7
  (il termine `b = 2 - a + a/4`; nel giuliano `b` è 0).
- `resolveTime` e `resolveLocalClock` passano prima da Luxon, che è gregoriano prolettico: non basta
  cambiare `toJulianDay`.
- All'uscita `julianDayToISO` (`roots.ts`) scrive anch'essa nel gregoriano.
- `DATE_PATTERN` in `core` e in `apps/web/src/lib/server` (`moment.ts`, `range.ts`) e le descrizioni
  dei tool MCP («Data di nascita locale, YYYY-MM-DD») non nominano il calendario.

Riguarda quindi CLI, API, MCP e pagine.

## Il vincolo: non convertire di nascosto

**La convenzione gregoriana esiste già ed è voluta**, ma la conosce solo chi legge le prove. Il Mercante
di Lilly, nato il 19 settembre 1616 giuliano, vi entra come `1616-09-29`; così le altre figure di
*Christian Astrology* e quelle di Placido (`rivoluzioni`, `condizioni-lilly`, `oraria-lilly`, `corso`,
`placido`, `profezioni`, `election`).

- Leggere da sé come giuliana ogni data prima del 1582 farebbe cambiare senso alle date già convertite,
  comprese quelle nei collegamenti salvati.
- Una data di taglio unica non c'è: l'Inghilterra passa al gregoriano nel 1752, gli stati protestanti
  tedeschi nel 1700, la Russia nel 1918, la Grecia nel 1923. Le figure inglesi di Lilly sono
  giuliane **dopo** il 1582.

## Che cosa fare

1. **Un parametro esplicito, `calendar`**: `gregoriano` (default, niente si sposta) oppure `giuliano`. In
   `LocalMoment`, `BirthData` e `PassageRange`; nella CLI `--calendario`; in API e MCP; un selettore nei
   campi del momento.
2. **Una conversione sola, all'ingresso**: la data giuliana diventa gregoriana in `resolveTime`, prima di
   Luxon, e di lì in poi non cambia niente. È quello che si fa oggi a mano, e lo strumento esterno che ha
   fatto scoprire il difetto funziona così.
3. **Un avviso quando il parametro manca** e la data è anteriore al 15 ottobre 1582: la data è stata letta
   nel gregoriano, e se viene da un documento dell'epoca va detto `giuliano`. Fra il 1582 e il 1923 un
   avviso più breve, o solo la descrizione del parametro: **lo decide il proprietario**.
4. **La risposta dice il calendario usato** e riporta la data in tutti e due, come `clock` fa con
   l'orologio.
5. **Le date in uscita** (passaggi, rivoluzioni, ingressi, direzioni) restano nel gregoriano, e lo
   dichiarano. Se scriverle anche nel giuliano: **lo decide il proprietario**.
6. **Le descrizioni**: tool e prompt MCP, aiuto della CLI, commenti delle rotte, `/metodo`, `README.md`.

Casi da non dimenticare:

- il 29 febbraio degli anni secolari (1300, 1400, 1500, 1700) esiste solo nel giuliano: Luxon e
  `<input type="date">` lo rifiutano, e va accettato prima di convertire;
- i giorni dal 5 al 14 ottobre 1582 non esistono nel calendario romano, ma esistono nel gregoriano
  prolettico e, dove la riforma arrivò dopo, nel giuliano: non si rifiutano da soli;
- l'inizio dell'anno: nei documenti inglesi fino al 1752, e in quelli veneziani e fiorentini, l'anno poteva
  cominciare in marzo. Non si converte, si avverte nella descrizione;
- la rivoluzione di una nascita giuliana: il compleanno cercato nell'anno è quello convertito.

## Come si verifica

Con `calendar: giuliano`, date come sono scritte nelle fonti:

| Controllo | Atteso |
|---|---|
| 4 ottobre 1582 giuliano + 1 giorno | 15 ottobre 1582 gregoriano |
| 1453-05-22, sera | Luna opposta al Sole (eclissi) |
| 1485-03-16, 14:19 UT circa | Sole e Luna congiunti (eclissi totale di Sole, catalogo NASA) |
| 1504-03-01, 00:40 UT circa | Luna opposta al Sole (l'eclissi di Colombo, la sera del 29 febbraio in Giamaica) |
| novembre 1484 | Giove e Saturno congiunti in Scorpione (trovato: 18 novembre, 23°10') |
| Mercante, `1616-09-19` giuliano | lo stesso tema di `1616-09-29` gregoriano |
| 1500-02-29 giuliano | accettato, 10 marzo 1500 gregoriano |

Il motore astronomico è sano: convertite le date, 1.236 lune nuove e piene fra il 1450 e il 1499 stanno entro
8 minuti dalla formula di Meeus (cap. 49), anche con le effemeridi Moshier.

Le prove che ci sono devono restare verdi **senza toccare le date**. Nel fascicolo canonico cambiano al più gli
avvisi delle date antiche, e questo muove la seconda cifra.

**Finché non è corretto**: chi usa una data giuliana la converte prima, e lo stesso vale per il sito e per
l'MCP.
