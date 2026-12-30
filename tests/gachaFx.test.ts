import { describe, expect, it } from 'vitest';
import { RARITY_ORDER } from '../src/data/manifest';
import { bestOf, climb, disguise } from '../src/ui/gachaFx';

describe('the show of the capsule machine', () => {
  it('a capsule never shows a better rarity than it holds, and always climbs to its own', () => {
    for (const r of RARITY_ORDER) for (let i = 0; i < 400; i++) {
      const shown = disguise(r);
      expect(RARITY_ORDER.indexOf(shown)).toBeLessThanOrEqual(RARITY_ORDER.indexOf(r));
      if (shown !== r) expect(climb(shown, r).at(-1)).toBe(r);
      else expect(climb(shown, r)).toEqual([]);
    }
  });
  it('the machine lights up in the best colour in sight', () => {
    expect(bestOf(['comun', 'mitico', 'raro'])).toBe('mitico');
    expect(bestOf(['comun'])).toBe('comun');
  });
});
