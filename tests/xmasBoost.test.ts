import { describe, expect, it } from 'vitest';
import { boostActive, boostOf } from '../src/systems/xmasBoost';
import { awardAliusStones } from '../src/systems/aliusSave';
import { applyRun } from '../src/systems/economy';
import { newSave } from '../src/systems/save';

describe('3.2: the Christmas boost until 24 December (author)', () => {
  it('open from the 3.2 to the end of the 24th, Madrid', () => {
    expect(boostActive(new Date('2026-12-16T23:59:00+01:00'))).toBe(false);
    expect(boostActive(new Date('2026-12-17T10:00:00+01:00'))).toBe(true);
    expect(boostActive(new Date('2026-12-24T23:59:00+01:00'))).toBe(true);
    expect(boostActive(new Date('2026-12-25T00:00:00+01:00'))).toBe(false);
    const d = new Date('2026-12-20T12:00:00+01:00');
    expect([boostOf('alius', d), boostOf('coins', d), boostOf('eventTokens', d), boostOf('passXp', d)]).toEqual([2, 1.5, 1.25, 1.5]);
    expect(boostOf('coins', new Date('2026-12-26T12:00:00+01:00'))).toBe(1);
  });
  it('×2 Piedras Alius: a win gives twice as many, and the day holds twice as many', () => {
    const s = newSave([], null);
    expect(awardAliusStones(s, { victory: true, rank: 'S' }, '2026-12-20', 2)).toBe(4);
    expect(awardAliusStones(s, { victory: true, rank: 'S' }, '2026-12-20', 2)).toBe(2); // the cap: 3 × 2
    expect(awardAliusStones(s, { victory: true, rank: 'S' }, '2026-12-20', 2)).toBe(0);
  });
  it('×1,5 monedas: one more line, half of all the match\'s coins', () => {
    const r = { mapId: 'raimon', victory: true, kills: 300, timeSec: 600, level: 10, bossDefeated: true, rank: 'A' } as never;
    const plain = applyRun(newSave([], null), r, 1, 1, 0, 0, () => 0.5);
    const boosted = applyRun(newSave([], null), r, 1, 1, 0, 0, () => 0.5, { mult: 1.5, label: 'Navidad' });
    expect(boosted.total).toBe(plain.total + Math.round(plain.total * 0.5));
    expect(boosted.rewards.at(-1)?.label).toBe('Navidad');
  });
});
