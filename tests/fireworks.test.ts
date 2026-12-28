import { expect, it } from 'vitest';
import { fireworksOn } from '../src/ui/fireworks';

it('fireworks in the menu only on 31 December and 1 January', () => {
  expect([[2026, 11, 30], [2026, 11, 31], [2027, 0, 1], [2027, 0, 2], [2027, 0, 31]].map(([y, m, d]) => fireworksOn(new Date(y, m, d, 12)))).toEqual([false, true, true, false, false]);
});
