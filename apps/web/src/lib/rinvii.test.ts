import { describe, expect, it } from 'vitest';
import { rinvio } from './rinvii';

const a = (percorso: string): string | null => rinvio(new URL(percorso, 'https://esempio.it'));

describe('rinvio', () => {
  it('manda un tema natale vecchio, condiviso su /, a /natale coi suoi parametri', () => {
    expect(a('/?date=1968-03-12&time=14:30&locationId=3172394')).toBe(
      '/natale?date=1968-03-12&time=14:30&locationId=3172394',
    );
  });

  it("lascia su / un'oraria, che porta la casa", () => {
    expect(a('/?date=2026-11-27&time=10:00&timezone=Europe/Rome&locationId=3172394&house=7')).toBeNull();
  });

  it("lascia su / l'ingresso nudo", () => {
    expect(a('/')).toBeNull();
  });

  it("manda /oraria a /, con o senza parametri", () => {
    expect(a('/oraria')).toBe('/');
    expect(a('/oraria?date=2026-11-27&house=7')).toBe('/?date=2026-11-27&house=7');
  });

  it('non tocca le altre pagine', () => {
    expect(a('/natale?date=1968-03-12')).toBeNull();
    expect(a('/transiti?date=1968-03-12')).toBeNull();
  });
});
