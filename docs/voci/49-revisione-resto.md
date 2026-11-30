# 49. La revisione di ciò che non è stato guardato

**Priorità media, in corso.** La revisione del 13 novembre 2026 ha letto a
fondo le rotte, `lib/server`, il nucleo del motore, `packages/mcp`, `geo`,
`lettura`, il disegno della ruota e `main.ts` del desktop (che cosa ha
trovato a posto è in `docs/esaminato.md`, *La revisione del 13 novembre
2026*, e non si rifà). Il resto l'ha scorso o saltato: questa voce lo
rilegge, **una riga dell'elenco per sessione**. Un difetto vale quando è
riprodotto con un input scritto; ciò che si trova si corregge subito o
diventa una voce sua. La vedica è congelata e non si rivede.

**Versione**: niente, finché non trova qualcosa.

**Verifica**: la voce si chiude quando ogni riga ha in `docs/sessioni.md`
che cosa è stato letto e che cosa ne è uscito, non quando non si trova più
niente. Chiusa una riga, la si toglie dall'elenco e la si segna qui sotto.

## Le righe, in ordine di quanto può costare un errore

Chiuse il 30 novembre 2026, e i numeri restano: la **1**, tavole e regole di
dottrina (0.27.0, 0.28.0, 0.31.0), la **2**, corso, aspetti, orbite e
distribuzione (0.33.0; ne è uscita la voce 58, 0.34.0), la **3**,
`format.ts` (0.35.0), la **4**, `cli.ts`, `types.ts` e `index.ts` (0.36.0), la
**5**, l'interfaccia (0.37.0), la **6**, `packages/ruota`, e la **9**, la produzione (ne
è uscita la voce 59, chiusa). Il racconto in `docs/sessioni.md` e `docs/archivio/`.
La prossima è la **7**.

I file senza cartella stanno in `packages/core/src/`. Una lettura che il
codice segue senza dirlo si dichiara nel commento; se il testo non la regge,
è un difetto. Di una regola si leggono anche gli esempi svolti, cercando la
parola in tutto l'`ocr.txt`: in Rao e in Lilly smentivano la regola come
l'aveva presa il motore. Un sospetto si riproduce con uno script usa e getta
su `packages/core/dist`, contando i casi, prima di correggere.

7. **`apps/desktop` eseguito davvero**: la revisione non aveva un binario
   di Electron. Compresa la correzione del 14 novembre in `importaDatabase`
   (`main.ts`), scritta sulla sola lettura: chiudere la finestra durante
   l'importazione deve dare «L'importazione non è andata a buon fine…» e
   non `Object has been destroyed`.
8. **Le prove stesse**, mai lette: che cosa affermano e che cosa no. Tre
   dei quattro difetti del 13 novembre avevano accanto una prova che
   guardava altro. Da cercare: prove che controllano solo che un avviso
   esista, e casi di bordo che il nome promette e il corpo non tocca.

Lasciato com'è, da non riaprire qui: il tetto di mille righe della voce 43
è nostro e non viene da una misura d'uso (`docs/decisioni.md`).
