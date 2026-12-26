import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { NEW_YEAR_GIFTS, claimNewYear, newYearDue, newYearOpen } from '../src/systems/anoNuevoLogin';
import { claimPass, passStreak, streakBonus } from '../src/systems/weeklyPass';
import { newSave } from '../src/systems/save';
import type { RosterEntry } from '../src/data/manifest';

const RAR = ['comun', 'raro', 'epico', 'legendario', 'mitico', 'leyenda'];
const roster = Array.from({ length: 60 }, (_, i) => ({ id: i + 1, rarity: RAR[i % 6], teams: ['Raimon'], techniques: [], position: 'FW', element: 'Fuego', name: `P${i}` }) as unknown as RosterEntry);
const at = (d: string) => new Date(`${d}T12:00:00+01:00`);

describe('3.73: the New Year gifts', () => {
  it('open one a day in Madrid until the 1st of January, and wait until the end', () => {
    const s = newSave([], null);
    expect(newYearOpen(at('2026-12-25'))).toBe(false);
    expect(newYearDue(s, at('2026-12-26'))).toEqual([0]);
    expect(newYearDue(s, at('2027-01-01'))).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(newYearOpen(new Date('2027-01-01T23:59:00+01:00'))).toBe(true);
    expect(newYearDue(s, new Date('2027-01-02T00:00:00+01:00'))).toEqual([]);
  });
  it('each is given once, and never before its day', () => {
    const s = newSave([], null), t = s.tokens;
    expect(claimNewYear(s, roster, 3, at('2026-12-26'))).toBeNull();
    expect(claimNewYear(s, roster, 0, at('2026-12-26'))).not.toBeNull();
    expect(claimNewYear(s, roster, 0, at('2026-12-26'))).toBeNull();
    expect(s.tokens).toBe(t + 100);
  });
  it('all seven at once stay under what the server lets one write add, and leave the banner and the frame', () => {
    const s = newSave([], null), sum = (k: 'monedas' | 'fichas' | 'alius') => NEW_YEAR_GIFTS.reduce((a, g) => a + (g[k] ?? 0), 0);
    expect(sum('monedas')).toBeLessThan(16000); expect(sum('fichas')).toBeLessThan(2000); expect(sum('alius')).toBeLessThanOrEqual(6);
    NEW_YEAR_GIFTS.forEach((g, i) => { const r = claimNewYear(s, roster, i, at('2027-01-01'))!; expect(!!r.player).toBe(!!g.jugador); });
    expect(s.pennants!.owned).toEqual(expect.arrayContaining(['ano-nuevo-2027', 'marco-ano-nuevo']));
  });
  it('every gift has its drawing', () => {
    for (const g of NEW_YEAR_GIFTS) if (g.art !== 'alius') expect(existsSync(`public/art/tienda/${g.art}.webp`)).toBe(true);
  });
});

describe('3.73: days in a row', () => {
  it('grow with each day, stop at the top and start again after a missed day', () => {
    const s = newSave([], null), d = (n: number) => new Date(2026, 10, n, 12);
    expect(claimPass(s, roster, d(1))!.bonus).toBe(0);
    expect(claimPass(s, roster, d(2))!.bonus).toBe(5);
    expect(passStreak(s, d(2))).toBe(2);
    expect(passStreak(s, d(3))).toBe(3);
    expect(passStreak(s, d(4))).toBe(1);
    expect(streakBonus(99)).toBe(50);
  });
});
