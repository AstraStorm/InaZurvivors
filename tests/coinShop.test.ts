import { describe, expect, it } from 'vitest';
import type { RosterEntry } from '../src/data/manifest';
import { newSave, validate } from '../src/systems/save';
import { rerollDaily, rollDaily } from '../src/systems/dailyShop';
import { BOOST_STOCK_MAX, EXCHANGE, REROLL_MAX, buyBoost, buyExchange, exchangeLeft, rerollCost, sanitizeCoinShop, takeBoosts, toggleBoost } from '../src/systems/coinShop';

const RAR = ['comun', 'raro', 'epico', 'legendario', 'mitico'] as const;
const mk = (id: number, rarity: string) => ({ id, rarity, teams: ['Raimon'], techniques: [], position: 'FW', element: 'Fuego', name: `P${id}` }) as unknown as RosterEntry;
const roster = Array.from({ length: 120 }, (_, i) => mk(i + 1, RAR[i % 5]));
const mon = new Date(2027, 0, 4, 12), sun = new Date(2027, 0, 10, 12), nextMon = new Date(2027, 0, 11, 12);

describe('coin shop: weekly exchange', () => {
  it('pays the fichas, counts the week and renews on Monday', () => {
    const s = newSave([], null);
    s.coins = 1_000_000;
    const t0 = s.tokens, it = EXCHANGE.find((x) => x.id === 'fichas')!;
    for (let i = 0; i < it.perWeek; i++) expect(buyExchange(s, 'fichas', mon)).toBe(true);
    expect(buyExchange(s, 'fichas', sun)).toBe(false); // same week: sold out
    expect(s.tokens).toBe(t0 + it.give * it.perWeek);
    expect(s.coins).toBe(1_000_000 - it.price * it.perWeek);
    expect(exchangeLeft(s, 'fichas', nextMon)).toBe(it.perWeek);
    expect(buyExchange(s, 'eg', mon)).toBe(true);
    expect(s.egTokens).toBe(1);
    expect(buyExchange(s, 'entreno', mon)).toBe(true);
    expect(s.trainTokens).toBe(3);
  });
  it('never without the coins', () => {
    const s = newSave([], null);
    s.coins = 10;
    expect(buyExchange(s, 'fichas', mon)).toBe(false);
    expect(s.coins).toBe(10);
  });
});

describe('coin shop: boosts for the next match', () => {
  it('stock up to the ceiling, one of each per match, paused ones stay', () => {
    const s = newSave([], null);
    s.coins = 1_000_000;
    for (let i = 0; i < BOOST_STOCK_MAX; i++) expect(buyBoost(s, 'revivir', mon)).toBe(true);
    expect(buyBoost(s, 'revivir', mon)).toBe(false);
    expect(buyBoost(s, 'amuleto', mon)).toBe(true);
    toggleBoost(s, 'amuleto', mon);
    expect([...takeBoosts(s)]).toEqual(['revivir']);
    expect(s.coinShop!.stock.revivir).toBe(BOOST_STOCK_MAX - 1);
    expect(s.coinShop!.stock.amuleto).toBe(1);
    toggleBoost(s, 'amuleto', mon);
    expect([...takeBoosts(s)].sort()).toEqual(['amuleto', 'revivir']);
  });
  it('survives validate and drops what is not known', () => {
    const s = newSave([], null);
    s.coins = 100_000;
    buyBoost(s, 'mejora', mon); buyExchange(s, 'eg', mon);
    const back = validate(JSON.parse(JSON.stringify(s)));
    expect(back.coinShop).toEqual(s.coinShop);
    expect(sanitizeCoinShop({ week: 'x', bought: { fichas: 2, nope: 9 }, stock: { revivir: 99 }, off: ['nope', 'revivir'] }))
      .toEqual({ week: 'x', bought: { fichas: 2 }, stock: { revivir: BOOST_STOCK_MAX }, off: ['revivir'] });
  });
});

describe('coin shop: renewing today\'s offers', () => {
  it('new footballers, the bought ones kept, rising price, a daily ceiling', () => {
    const s = newSave([], null);
    s.coins = 1_000_000;
    const before = rollDaily(s, roster, mon).slice(0, -1).map((o) => o.playerId);
    s.daily.bought.push(before[0]);
    expect(rerollDaily(s, roster, mon)).toBe(true);
    expect(s.coins).toBe(1_000_000 - rerollCost(0));
    const after = rollDaily(s, roster, mon).slice(0, -1).map((o) => o.playerId);
    expect(after).toContain(before[0]);
    expect(after.length).toBe(before.length);
    expect(after.filter((id) => before.includes(id)).length).toBeLessThan(before.length);
    for (let i = 1; i < REROLL_MAX; i++) expect(rerollDaily(s, roster, mon)).toBe(true);
    expect(rerollDaily(s, roster, mon)).toBe(false);
    rollDaily(s, roster, nextMon);
    expect(s.daily.rerolls ?? 0).toBe(0);
  });

  it('every section keeps its slots whatever was bought (featured and favourite team are never lost)', () => {
    const team = roster.find((p) => p.teams.length)!.teams[0];
    for (let at = 0; at < 9; at++) {
      const s = newSave([], null);
      s.coins = 1_000_000; s.favoriteTeam = team;
      const before = rollDaily(s, roster, mon).slice(0, -1);
      s.daily.bought.push(before[at].playerId);
      for (let i = 0; i < REROLL_MAX; i++) {
        expect(rerollDaily(s, roster, mon)).toBe(true);
        const after = rollDaily(s, roster, mon).slice(0, -1);
        expect(after.map((o) => o.tag)).toEqual(before.map((o) => o.tag));
        expect(after[at]).toEqual(before[at]);
        expect(new Set(after.map((o) => o.playerId)).size).toBe(after.length);
      }
    }
  });
});
