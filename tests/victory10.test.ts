/** (author) VICTORY10: 3 free ×10 of the Victory Road machine and 1.000 fichas, once per account. */
import { describe, expect, it } from 'vitest';
import { newSave } from '../src/systems/save';
import { redeemLocal } from '../src/systems/promo';

describe('VICTORY10', () => {
  it('gives 3 free Victory Road ×10 and 1.000 fichas, once (any case)', () => {
    const s = newSave([], null);
    const t0 = s.tokens, v0 = s.vrMultis ?? 0;
    const r = redeemLocal(s, 'victory10', []);
    expect(r.status).toBe('ok');
    expect(r.reward?.vrMultis).toBe(3);
    expect(s.tokens).toBe(t0 + 1000);
    expect(s.vrMultis).toBe(v0 + 3);
    expect(redeemLocal(s, ' VICTORY10 ', []).status).toBe('used');
    expect(s.tokens).toBe(t0 + 1000);
    expect(s.vrMultis).toBe(v0 + 3);
  });
});
