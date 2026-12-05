// Un'oraria costa un paio di secondi, e con la macchina carica quattro volte
// tanto: i 5 secondi di default farebbero cadere le prove per tempo
// (`docs/lavorare.md`, *Le prove e il lint*).
import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { testTimeout: 20_000 } });
