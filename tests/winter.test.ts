import { expect, it } from 'vitest';
import { winterOn } from '../src/systems/winter';

it('the snow and the Santa hats are there from 1 December and gone on the 30th', () => {
  const on = (m: number, d: number, h = 12) => winterOn(new Date(2026, m - 1, d, h));
  expect([on(11, 30), on(12, 1), on(12, 29, 23), on(12, 30, 0), on(12, 31), winterOn(new Date(2027, 0, 3))]).toEqual([false, true, true, false, false, false]);
});
