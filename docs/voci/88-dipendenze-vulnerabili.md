# 88. Le dipendenze con vulnerabilità note

**Priorità alta, taglia piccola. Aperta il 24 dicembre 2026** dalla revisione della 0.59.0. Può
stare nella stessa sessione della 89, in un commit suo.

**Riprodurre**: `npm audit` dà 18 avvisi (2 critici, 1 alto, 14 moderati, 1 basso);
`npm audit --omit=dev` ne dà due, `cross-spawn` e `hono`, tutti e due sotto l'SDK MCP.

- [x] `npm audit fix`, **senza `--force`**. Provato a vuoto: `vite` 8.3.4 → 8.4.6 (critico: esecuzione
      di codice dal server di sviluppo esposto in rete, che è ciò che fa il servizio `dev` di
      `compose.yaml` con `--host 0.0.0.0`), `cross-spawn` 7.0.6 → 7.1.2 (critico, solo Windows), `tar`,
      `hono`, `minimatch`, `postcss-selector-parser`, `typescript-eslint`.
- [x] Nel servizio `dev` di `compose.yaml` pubblicare la porta solo su `127.0.0.1`: scelta
      del proprietario (24 dicembre 2026), sapendo che da un altro apparecchio in casa non si apre più.
- [x] Restano gli avvisi moderati sotto `electron-builder` (`app-builder-lib`, `semver`, `minimatch`):
      il rimedio proposto è la 25.1.0, un ritorno indietro. Non si segue; scriverlo in
      `docs/esaminato.md`, *Le dipendenze e l'interfaccia*.

**Trovato facendo**: resta anche un avviso alto, `tar`, che la prova a vuoto dava per corretto: il
rimedio sta solo nella 8, e la catena chiede la 7 (`docs/esaminato.md`).

**Cifra**: nessuna. **Verifica**: `npm audit` senza critici né alti; prove, tipi e lint verdi;
`npm run build` e il server compilato che risponde. `vite` porta con sé `rolldown` 1.2 → 1.6: la
build si guarda, non basta che finisca (vedi la 92).
