import { describe, expect, it } from 'vitest';
import { stagioneDellaNeve } from './stagione';

const nevica = (iso: string): boolean => stagioneDellaNeve(new Date(iso));

describe('stagioneDellaNeve', () => {
  it('va dal 21 dicembre al 6 gennaio, compresi', () => {
    expect(nevica('2026-12-20T12:00:00Z')).toBe(false);
    expect(nevica('2026-12-21T12:00:00Z')).toBe(true);
    expect(nevica('2026-12-31T12:00:00Z')).toBe(true);
    expect(nevica('2027-01-06T12:00:00Z')).toBe(true);
    expect(nevica('2027-01-07T12:00:00Z')).toBe(false);
    expect(nevica('2027-07-01T12:00:00Z')).toBe(false);
  });

  it('gira a mezzanotte di Roma, da qualunque parte la si chieda', () => {
    expect(nevica('2026-12-20T22:59:59Z')).toBe(false);
    expect(nevica('2026-12-20T23:00:00Z')).toBe(true);
    expect(nevica('2027-01-06T22:59:59Z')).toBe(true);
    expect(nevica('2027-01-06T23:00:00Z')).toBe(false);
  });
});
