# 58. La Luna vuota di Lilly, fra la definizione e gli esempi

**Priorità alta, taglia piccola. Aspetta una scelta del proprietario.** Aperta
il 30 novembre 2026 dalla voce 49, riga 2. Per Lilly è vuoto un pianeta che
«is seperated from a Planet, nor doth forthwith, during his being in that
Signe, apply to any other» (p. 112). Il motore legge «during his being in that
Signe»: non è vuota la Luna che perfeziona qualcosa fino al cambio di segno, o
che all'uscita applica entro le orbite (`classifyVoids` in `corso.ts`). L'altra
lettura è «forthwith»: è vuota la Luna che **adesso** non applica a nessuno
entro le orbite di p. 107, anche se più avanti nel segno lo farà.

Gli esempi, letti sull'immagine e ricalcolati:

| Pagina | La Luna | Lilly | «nel segno» (oggi) | «adesso in orbita» |
|---|---|---|---|---|
| 385-386 | 28°09' ♐, il ☉ a 5°31' ♋ | «a vac: ad ☍ ☉», «separated from voyd of course, and applying to ☍ of ☉» | non vuota | non vuota |
| 439-441 | 13°37' ♎, si separa da ♀ a 4°; ♂ 25°40' e ♃ 28°24' ♋ | «a ☍ ♀ ad vac ad □ ♂ et ♃», «then going to be vacua cursus, afterwards she squares with ♂» | **non vuota** | vuota |
| 399 | 7° ♉, da ♃; poi ☌ ♀ fuori orbita | niente «vac» | non vuota | **vuota** |
| 165 | 10°44' ♍, ♄ 15°05' ♉ a 4°, ☿ a 6° | «at time of the Question voyd of course; but afterwards first applyed to a △ of ♄» | non vuota | non vuota |

Nessuna lettura li riproduce tutti, ma p. 439 esclude «nel segno»: lì c'è una
vuota **prima** di due quadrati dello stesso segno. La Luna ci sta andando
(«going to be»): è ancora a quattro gradi dall'opposizione a Venere. Chiedere
che sia fuori dall'orbita di chi lascia («totally seperated», p. 110) non
torna: uscirebbe da quella di Venere quando è già in quella di Marte, e la
vuota non ci sarebbe mai. P. 165 non torna con nessuna: più sotto la vuota è
raccontata come passata («had been voyd of course»), e l'ultimo aspetto era
nel segno prima (□ ♄ dal Leone). Le altre sette figure (pp. 35, 177, 200, 219,
240, 286, 437) non sono vuote in nessuna delle due, e Lilly non le dice vuote.

La misura, sulla Luna del 2026 ogni sei ore (1460 istanti): vuota il 24,5% del
tempo per la moderna, il 3,4% per «nel segno», il 17,1% per «adesso in orbita»;
le due letture di Lilly divergono nel 13,6% degli istanti.

Cambia la considerazione `luna-vuota` dell'oraria e il verdetto `lilly` di
`voids`. Il cartiglio della figura ha già la regola delle orbite
(`docs/decisioni.md`, *L'oraria*), e oggi può scrivere «ad vac.» accanto a una
considerazione che dice non vuota, come a p. 439.

**Le strade**: (a) lasciare, dichiarando p. 439 nella regola; (b) passare ad
«adesso in orbita»; (c) esporre tutte e due come verdetti nominati e lasciare
la considerazione su una delle due. Proposta: la (b).

**Versione**: seconda cifra. **Verifica**: le pagine qui sopra in
`corso.test.ts`.
