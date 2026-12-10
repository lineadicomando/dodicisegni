# 85. Gli indirizzi in tutti i prompt

**Priorità bassa. Aperta il 10 dicembre 2026**, dopo la 76 e la 77, che hanno lasciato i loro prompt
senza indirizzi per non toccare `robots.txt`. La regola è in `docs/decisioni.md`, *I prompt per
un'AI* (il blocco «DA DOVE VENGONO QUESTI DATI», voce 78).

**Il comportamento accettato** (il proprietario, 10 dicembre 2026, dopo averlo provato): gli agenti non
aprono gli indirizzi del prompt, ma li danno a chi legge perché li apra lui. Va bene così: la voce non
deve farli aprire, deve farli esserci in ogni prompt che ha una rotta da dare.

## Dove mancano

- **Transiti** (77): `/transiti` rilegge il proprio indirizzo (`date`, `locationId`, `transitDate`…),
  quindi ci sono la pagina, `/api/transits` in JSON e la bi-ruota `/api/transits/wheel`; i passaggi
  (`/api/transits/passages`) e gli attivi (`/api/transits/active`) per la CLI. Serve una
  `collegamentiTransiti` in `lettura/src/collegamenti.ts`, sul modello di `collegamentiRivoluzione`.
- **Relazioni** (76): `/relazioni` non legge il proprio indirizzo, quindi oggi non c'è una pagina da
  dare. I dati sì: `/api/synastry`, `/api/composite`, `/api/davison`; il tema di Davison non ha una rotta
  del disegno (al 10 dicembre 2026), e il composito nemmeno. Portano la nascita di **due** persone: la riga accanto al
  pulsante (decisa il 6 dicembre 2026) va riletta perché dica anche degli indirizzi. Se la pagina deve
  rileggere il proprio indirizzo, è un lavoro in più, da decidere aprendo la voce.
- **Rivoluzioni** (75): pagina e JSON ci sono, i disegni no (la figura di un ritorno non ha una rotta).
  Da guardare se valga una rotta del disegno, o se resta così.

## Da fare

1. `collegamenti.ts` di `lettura` per transiti e relazioni, coi tagli già in uso: niente `localhost`,
   reti private e nomi di casa; sul sito dall'origine della pagina, nella CLI con `--origine`.
2. Il blocco nei prompt: `letturaTransitiDaIncollare` e `letturaRelazioneDaIncollare` prendono
   `collegamenti` come le altre; in MCP i disegni allegati, dove ce ne sono.
3. `robots.txt`: `ROTTE_DEL_PROMPT` in `seo.ts` apre agli agenti su richiesta le rotte nuove, con la
   prova di `seo.test.ts`.
4. I testi accanto ai pulsanti, l'informativa (oggi dice che Relazioni e Transiti non portano
   indirizzi), il README, l'aiuto della CLI (`--origine` oggi è rifiutata con relazioni e transiti).

**Cifra**: la **seconda** (cambia `robots.txt` e cambia il testo di prompt che c'erano, come nella
0.52.0). **Verifica**: le prove; gli indirizzi aperti a mano dal prompt copiato; un agente che li
propone a chi legge.
