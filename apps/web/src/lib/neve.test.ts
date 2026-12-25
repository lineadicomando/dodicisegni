import { beforeEach, describe, expect, it } from 'vitest';
import { sorteggio } from './cielo';
import { cielo, neve } from './cielo.svelte';
import { cadi, nuovoFiocco, quantiFiocchi } from './neve';

describe('i fiocchi', () => {
  it('sono di più su uno schermo più grande', () => {
    expect(quantiFiocchi(360, 640)).toBeLessThan(quantiFiocchi(1440, 900));
  });

  it('nascono dentro la finestra e non superano il tetto di opacità', () => {
    const caso = sorteggio(7);
    for (let i = 0; i < 200; i += 1) {
      const { x, y, luce } = nuovoFiocco(caso);
      for (const valore of [x, y, luce]) {
        expect(valore).toBeGreaterThanOrEqual(0);
        expect(valore).toBeLessThanOrEqual(1);
      }
    }
  });

  it('cadono, e usciti dal fondo rientrano da sopra', () => {
    const caso = sorteggio(7);
    const fiocco = { ...nuovoFiocco(caso), y: 0.5 };
    cadi(fiocco, 0.05, 800, caso);
    expect(fiocco.y).toBeGreaterThan(0.5);
    fiocco.y = 1.1;
    cadi(fiocco, 0.05, 800, caso);
    expect(fiocco.y).toBeLessThan(0);
  });
});

describe('neve e cielo stellato', () => {
  beforeEach(() => {
    cielo.spegni();
    if (!neve.accesa) neve.commuta();
  });

  it('non stanno insieme: accendere uno spegne l’altra', () => {
    cielo.commuta();
    expect([cielo.acceso, neve.accesa]).toEqual([true, false]);
    neve.commuta();
    expect([cielo.acceso, neve.accesa]).toEqual([false, true]);
  });

  it('spento il cielo, la neve non torna da sola', () => {
    cielo.commuta();
    cielo.commuta();
    expect([cielo.acceso, neve.accesa]).toEqual([false, false]);
  });
});
