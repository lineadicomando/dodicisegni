import type { ElectionMatterId } from '@dodicisegni/core';

/** Le faccende di Ramesey, come le nomina il motore. Le tiene allineate `elenchi.test.ts`. */
export const FACCENDE: readonly { value: ElectionMatterId; label: string }[] = [
  { value: 'trasloco-casa-propria', label: 'Traslocare in una casa propria' },
  { value: 'trasloco-in-affitto', label: 'Traslocare in una casa in affitto' },
  { value: 'viaggio-breve', label: 'Partire per un viaggio di un giorno o due' },
  { value: 'viaggio-lungo', label: 'Partire per un viaggio lungo' },
  { value: 'riconciliazione', label: 'Fare pace con qualcuno' },
  { value: 'comprare-casa', label: 'Comprare una casa o un terreno' },
  { value: 'prendere-in-affitto', label: 'Prendere in affitto una casa' },
  { value: 'comprare', label: 'Comprare qualcosa' },
  { value: 'vendere', label: 'Vendere qualcosa' },
  { value: 'accordo', label: 'Firmare un accordo o una società' },
  { value: 'matrimonio', label: 'Sposarsi' },
  { value: 'studio', label: 'Cominciare uno studio' },
  { value: 'mestiere', label: 'Cominciare un mestiere o impararlo' },
  { value: 'favore', label: 'Chiedere un favore a chi sta più in alto' },
  { value: 'progetto', label: 'Dare inizio a qualcosa in cui si spera' },
  { value: 'richiesta', label: 'Fare una richiesta o ottenere una promessa' },
  { value: 'lettera', label: 'Scrivere o spedire qualcosa di importante' },
];
