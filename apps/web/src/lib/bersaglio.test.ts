import { describe, expect, it } from 'vitest';
import { piuVicino } from './bersaglio.js';

const RIGHE = [
  { left: 0, top: 0, right: 50, bottom: 10 },
  { left: 0, top: 12, right: 50, bottom: 22 },
];

describe('la voce più vicina al tocco', () => {
  it('è quella sotto il dito, anche se la vicina è entro la tolleranza', () => {
    expect(piuVicino(10, 9, RIGHE, 22)).toBe(0);
    expect(piuVicino(10, 13, RIGHE, 22)).toBe(1);
  });

  it('fra due righe è la meno lontana', () => {
    expect(piuVicino(10, 11.5, RIGHE, 22)).toBe(1);
  });

  it('oltre la tolleranza non è nessuna', () => {
    expect(piuVicino(60, 5, RIGHE, 4)).toBeNull();
    expect(piuVicino(60, 5, RIGHE, 22)).toBe(0);
    expect(piuVicino(0, 0, [], 22)).toBeNull();
  });
});
