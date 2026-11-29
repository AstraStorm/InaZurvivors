import { describe, expect, it } from 'vitest';
import { BINGO, BINGO_PRIZES, CELLS, COLS, NUMBERS, PER_ROW, ROWS, bingoActive, bingoDay, bingoOf, calledNumbers, colRange, drawOrder, lineCells, newCard, recordBingoWin, sanitizeBingo, stamp, stampAll, todayNumbers } from '../src/systems/bingo';
import { SUPPORT_VOTE, giveSupportGift, searchPlayers, voteOpen } from '../src/systems/supportVote';
import type { RosterEntry } from '../src/data/manifest';
import type { SaveData } from '../src/systems/save';

const at = (iso: string) => new Date(iso);
const day = (n: number, h = 13) => new Date(Date.parse(BINGO.from) + (n - 1) * 86_400_000 + (h - 12) * 3_600_000);
const blank = () => ({ tokens: 0, coins: 0, owned: {} }) as unknown as SaveData;
const ROSTER = [{ id: 1, rarity: 'mitico' }, { id: 2, rarity: 'leyenda' }, { id: 3, rarity: 'mitico', exclusive: 'evento' }] as RosterEntry[];

describe('Bingo Inazuma', () => {
  it('the same 90 balls in the same order for everyone, BINGO.perDay more each day at 12:00', () => {
    expect([...drawOrder()].sort((a, b) => a - b)).toEqual(Array.from({ length: 90 }, (_, i) => i + 1));
    expect(bingoActive(at('2026-12-01T11:59:00+01:00'))).toBe(false);
    expect(bingoDay(day(1, 12))).toBe(1);
    expect(calledNumbers(day(1))).toHaveLength(BINGO.perDay);
    expect(calledNumbers(day(3))).toHaveLength(3 * BINGO.perDay);
    expect(todayNumbers(day(3))).toEqual(drawOrder().slice(2 * BINGO.perDay, 3 * BINGO.perDay));
    expect(bingoActive(day(BINGO.days + 1, 12))).toBe(false);
  });

  it('a card: 15 numbers, 5 per row, every column with its tens and at least one number, sorted downwards', () => {
    for (let k = 0; k < 300; k++) {
      const card = newCard();
      expect(card).toHaveLength(CELLS);
      expect(card.filter((n) => n)).toHaveLength(NUMBERS);
      expect(new Set(card.filter((n) => n)).size).toBe(NUMBERS);
      for (let r = 0; r < ROWS; r++) expect(lineCells(card, r)).toHaveLength(PER_ROW);
      for (let c = 0; c < COLS; c++) {
        const col = [0, 1, 2].map((r) => card[r * COLS + c]).filter((n) => n);
        expect(col.length).toBeGreaterThan(0);
        expect(col.every((n) => n >= colRange(c)[0] && n <= colRange(c)[1])).toBe(true);
        expect(col).toEqual([...col].sort((a, b) => a - b));
      }
    }
  });

  it('only called numbers stamp; a Comodín stamps any number once; lines and the bingo pay once', () => {
    const s = blank(), now = day(BINGO.days);
    const b = bingoOf(s);
    const called = new Set(calledNumbers(now));
    const missing = b.card.map((n, i) => (n && !called.has(n) ? i : -1)).filter((i) => i >= 0);
    if (missing.length) expect(stamp(s, ROSTER, missing[0], now)).toBeNull();
    expect(stamp(s, ROSTER, b.card.indexOf(0), now)).toBeNull(); // an empty cell
    b.jokers = missing.length;
    for (const i of missing) expect(stamp(s, ROSTER, i, now, true)).not.toBeNull();
    expect(b.jokers).toBe(0);
    const got = stampAll(s, ROSTER, now);
    expect(b.lines.sort()).toEqual([0, 1, 2]);
    expect(b.full).toBe(true);
    const all = Object.values(BINGO_PRIZES);
    expect(s.tokens).toBe(all.reduce((a, p) => a + p.tokens, 0));
    expect(s.coins).toBe(all.reduce((a, p) => a + p.coins, 0));
    expect(s.egTokens).toBe(all.reduce((a, p) => a + p.eg, 0));
    expect(s.awakenCoins).toBe(1);
    expect(s.owned['1']?.copies).toBe(2); // the line-2 Mítico and the bingo's, never the event one
    expect(s.owned['2']?.copies).toBe(1);
    expect(s.owned['3']).toBeUndefined();
    expect(got === null || got.tokens >= 0).toBe(true);
    expect(stampAll(s, ROSTER, now)).toBeNull();
    expect(stamp(s, ROSTER, missing[0] ?? 0, now, true)).toBeNull();
  });

  it('a Comodín a day for winning BINGO.winsPerJoker arenas on rank A+', () => {
    const s = blank(), now = day(2);
    expect(recordBingoWin(s, 'B', now, 'd2')).toBe(false);
    expect(recordBingoWin(s, 'A', now, 'd2')).toBe(false);
    expect(recordBingoWin(s, 'S', now, 'd2')).toBe(true);
    expect(recordBingoWin(s, 'X', now, 'd2')).toBe(false);
    expect(recordBingoWin(s, 'X', day(3), 'd3')).toBe(false);
    expect(recordBingoWin(s, 'X', day(3), 'd3')).toBe(true);
    expect(s.bingo!.jokers).toBe(2);
    s.bingo!.jokerDays = BINGO.maxJokers;
    recordBingoWin(s, 'X', day(4), 'd4');
    expect(recordBingoWin(s, 'X', day(4), 'd4')).toBe(false); // the event's cap
    expect(recordBingoWin(blank(), 'X', at('2026-11-30T12:00:00+01:00'), 'x')).toBe(false);
  });

  it('sanitize keeps a real card and drops a forged one', () => {
    const s = blank();
    const b = bingoOf(s);
    expect(sanitizeBingo(JSON.parse(JSON.stringify(b)))).toEqual(b);
    expect(sanitizeBingo({ ...b, card: b.card.map(() => 5) })).toBeUndefined();
    expect(sanitizeBingo({ ...b, marked: [-1, 999, b.card.indexOf(0)] })!.marked).toEqual([]);
  });

  it('balance: a player who earns every Comodín gets the bingo most of the time; one with none, rarely', () => {
    const called = new Set(calledNumbers(day(BINGO.days)));
    let withJokers = 0, without = 0, lines = 0;
    const N = 4000;
    for (let k = 0; k < N; k++) {
      const card = newCard();
      const miss = card.filter((n) => n && !called.has(n)).length;
      if (miss <= BINGO.maxJokers) withJokers++;
      if (miss === 0) without++;
      if ([0, 1, 2].some((r) => lineCells(card, r).every((i) => called.has(card[i])))) lines++;
    }
    expect(withJokers / N).toBeGreaterThan(0.6);
    expect(without / N).toBeLessThan(0.05);
    expect(lines / N).toBeGreaterThan(0.2);
    console.log('bingo with every Comodín', withJokers / N, 'with none', without / N, 'a line with none', lines / N);
  });
});

describe('Votación del banner', () => {
  it('the celebration coin once per save; the vote closes on SUPPORT_VOTE.to', () => {
    const s = blank();
    expect(giveSupportGift(s)).toBe(true);
    expect(giveSupportGift(s)).toBe(false);
    expect(s.awakenCoins).toBe(1);
    expect(voteOpen(new Date(Date.parse(SUPPORT_VOTE.to) - 1))).toBe(true);
    expect(voteOpen(new Date(SUPPORT_VOTE.to))).toBe(false);
  });
  it('the search ignores accents and case, whole names first', () => {
    const r = (id: number, name: string, nickname = '') => ({ id, name, nickname }) as RosterEntry;
    const roster = [r(1, 'Mark Evans', 'Mark'), r(2, 'Axel Blaze', 'Axel'), r(3, 'Axel Encapuchado'), r(4, 'Jordan Greenway'), r(5, 'Ángel Díaz')];
    expect(searchPlayers(roster, 'axel').map((p) => p.id)).toEqual([2, 3]);
    expect(searchPlayers(roster, 'ANGEL').map((p) => p.id)).toEqual([5]);
    expect(searchPlayers(roster, 'green').map((p) => p.id)).toEqual([4]);
    expect(searchPlayers(roster, 'a')).toEqual([]);
  });
});
