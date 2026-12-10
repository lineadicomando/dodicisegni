# 86. I disegni delle relazioni

**Priorità bassa, da valutare. Aperta il 10 dicembre 2026** su richiesta del proprietario: dare a
`/relazioni` una rappresentazione grafica dei dati, che oggi sono solo tabelle.

## Le due strade da valutare

- **Le carte relazionali in uso comune**, ciascuna con la sua scuola:
  - la **bi-ruota della sinastria**: un tema dentro e l'altro fuori, con gli aspetti di Davison al
    centro. La bi-ruota c'è già per i transiti (`transitWheelPoints` in `ruota/src/wheel.ts`), e
    il secondo tema prenderebbe il posto del cielo in transito; da decidere quale tema sta dentro, o
    se si scambiano;
  - la **ruota del tema di Davison**: è una figura vera, e la ruota natale dovrebbe bastare così com'è;
  - la **ruota del composito di Hand**: punti medi, case solo con la residenza, l'Ascendente medio come
    punto a sé e non come cuspide, i due punti medi oltre i 150°. È la più delicata da disegnare
    senza tradirla.
- **Grafici ispirati ai tradizionali ma rielaborati** per una relazione: per esempio i quattro
  luminari di Tolomeo per segno (Sole e Luna dei due temi e le loro relazioni, armoniche,
  disarmoniche o disgiunte), che nessuna ruota mostra bene, o una vista dei corpi di ciascuno nelle
  case dell'altro. Vanno disegnati da capo, e devono restare dentro la dottrina di una scuola: un
  disegno che mescola le tre è il giudizio fuso che il prompt della 76 vieta.

## Da decidere aprendo la voce

1. Quali disegni, e con quali priorità: le carte comuni prima, i grafici rielaborati dopo, o solo
   alcuni.
2. Per ogni grafico rielaborato, la scuola e la pagina della fonte che lo reggono.

## Vincoli

- Un disegno non sostituisce i dati e non porta le avvertenze (`CLAUDE.md`, *Vincoli*): le superfici
  e le descrizioni MCP lo dicono.
- `packages/ruota` non importa da `core`, nemmeno i tipi.
- Le superfici di un disegno: `docs/lavorare.md`, *Le superfici di un disegno* (ruota, prove, CLI,
  rotta, tool `draw_*`, pagina, conteggi scritti a mano).
- Le rotte dei disegni servono anche alla voce 85 (gli indirizzi dei prompt): oggi né il composito né
  il tema di Davison hanno una rotta del disegno.

**Cifra**: la **terza** se arrivano solo rotte e disegni nuovi; la seconda se cambia una risposta che
c'era (una descrizione MCP, il testo di un prompt). **Verifica**: le prove della procedura dei
disegni; la pagina a 360 punti nei due temi.
