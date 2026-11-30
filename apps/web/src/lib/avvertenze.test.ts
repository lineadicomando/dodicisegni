import { describe, expect, it } from 'vitest';
import { avvertenzeColTema } from './avvertenze';

describe('le avvertenze di un quadro di transiti', () => {
  it('portano anche quelle del tema, col loro nome e senza ripetere le comuni', () => {
    expect(avvertenzeColTema(['comune', 'sua'], ['comune', 'ora ambigua'])).toEqual([
      'comune',
      'sua',
      'Tema natale: ora ambigua',
    ]);
  });
});
