/**
 * Bingo Inazuma (author: «un evento de como un bingo global, como hicieron en Nanatsu»; the card is the author's art,
 * public/art/ui/bingo-carton.webp: Spanish 90-ball bingo, 3 rows × 9 columns). Everyone plays at the same time: from
 * BINGO.from, every day at 12:00 (Madrid) the same BINGO.perDay balls are called for the whole world (a fixed shuffle of
 * 1-90 from BINGO.id, so no server is needed; serverNow() decides the day). Each save gets its own card: 15 numbers,
 * 5 per row, column c holds the tens (1-9, 10-19 … 80-90). A called number on your card is stamped by tapping it; a
 * Comodín stamps any number and is earned by winning BINGO.winsPerJoker arenas on rank A or higher in a day (one a day,
 * BINGO.maxJokers in the whole event). Author: «que se tiren 3 números por día», so it lasts three weeks.
 * Each LÍNEA (a full row) pays at once, by the order it was made (BINGO_PRIZES l1-l3), and the BINGO (the 15) pays big
 * (author: «el que gane se lleva recompensas muy buenas ... muchas monedas, míticos, leyendas, fichas EG»). Coins and
 * fichas are also claimed on the server (migration bingo_prizes) so the cloud save's economy cap lets them through.
 */
import type { Rarity, RosterEntry } from '../data/manifest';
import { awakenCoins } from './ascension';
import { addCopy } from './gacha';
import { RANK_ORDER } from './difficulty';
import type { Rank, SaveData } from './save';

export const BINGO = { id: 'bingo-2026-12', from: '2026-12-01T12:00:00+01:00', days: 21, perDay: 3, max: 90, winsPerJoker: 2, maxJokers: 6, minRank: 'A' as Rank };
export type BingoKind = 'l1' | 'l2' | 'l3' | 'full';
/** the same coins and fichas as private.bingo_prize on the server; players are random ones of that rarity (unowned first) */
export const BINGO_PRIZES: Record<BingoKind, { tokens: number; coins: number; eg: number; awaken?: number; players?: Rarity[] }> = {
  l1: { tokens: 200, coins: 50_000, eg: 3 },
  l2: { tokens: 200, coins: 50_000, eg: 3, players: ['mitico'] },
  l3: { tokens: 200, coins: 50_000, eg: 3 },
  full: { tokens: 1000, coins: 500_000, eg: 15, awaken: 1, players: ['mitico', 'leyenda'] },
};
export const ROWS = 3, COLS = 9, CELLS = ROWS * COLS, PER_ROW = 5, NUMBERS = ROWS * PER_ROW;

const DAY = 86_400_000;
const start = () => Date.parse(BINGO.from);
export const bingoEnd = () => start() + BINGO.days * DAY;
export const bingoActive = (now: number | Date) => +now >= start() && +now < bingoEnd();
export const bingoUpcoming = (now: number | Date) => +now < start();
/** 1 … BINGO.days while it is open (0 before) */
export const bingoDay = (now: number | Date) => (+now < start() ? 0 : Math.min(BINGO.days, Math.floor((+now - start()) / DAY) + 1));
/** until the next draw, or until the end on the last day */
export const nextDrawMs = (now: number | Date) => {
  const d = bingoDay(now);
  return d >= BINGO.days ? Math.max(0, bingoEnd() - +now) : Math.max(0, start() + d * DAY - +now);
};

function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
let order: number[] | null = null;
/** the order in which the numbers are called, the same for everyone */
export function drawOrder(): number[] {
  if (order) return order;
  const r = rng(BINGO.id), out = Array.from({ length: BINGO.max }, (_, i) => i + 1);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return (order = out);
}
export const calledNumbers = (now: number | Date) => drawOrder().slice(0, BINGO.perDay * bingoDay(now));
export const todayNumbers = (now: number | Date) => { const d = bingoDay(now); return d ? drawOrder().slice(BINGO.perDay * (d - 1), BINGO.perDay * d) : []; };

/** the numbers column c may hold: 1-9, 10-19 … 70-79, 80-90 */
export const colRange = (c: number): [number, number] => [c === 0 ? 1 : c * 10, c === COLS - 1 ? 90 : c * 10 + 9];
/** 27 cells by rows (0 = empty): 5 numbers per row, every column with 1 to 3, sorted downwards */
export function newCard(rand: () => number = Math.random): number[] {
  for (;;) {
    const counts = Array(COLS).fill(1);
    while (counts.reduce((x, y) => x + y, 0) < NUMBERS) { const c = Math.floor(rand() * COLS); if (counts[c] < ROWS) counts[c]++; }
    const rows = Array(ROWS).fill(0), grid: boolean[][] = [];
    for (const k of counts) {
      const pick = [0, 1, 2].sort(() => rand() - 0.5).slice(0, k);
      grid.push([0, 1, 2].map((r) => pick.includes(r)));
      for (const r of pick) rows[r]++;
    }
    if (rows.some((n) => n !== PER_ROW)) continue;
    const card = Array(CELLS).fill(0);
    for (let c = 0; c < COLS; c++) {
      const [lo, hi] = colRange(c), pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), nums: number[] = [];
      for (const used of grid[c]) if (used) nums.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
      nums.sort((x, y) => x - y);
      for (let r = 0; r < ROWS; r++) if (grid[c][r]) card[r * COLS + c] = nums.shift()!;
    }
    return card;
  }
}

/** the numbered cells of each row */
export const lineCells = (card: number[], row: number) => card.map((n, i) => (n && Math.floor(i / COLS) === row ? i : -1)).filter((i) => i >= 0);

export interface BingoSave { id: string; card: number[]; marked: number[]; jokers: number; lines: number[]; full?: boolean; day?: string; dayWins?: number; jokerDays?: number }

/** the save's card for this bingo (a new one when the bingo changed) */
export function bingoOf(save: SaveData, rand: () => number = Math.random): BingoSave {
  if (save.bingo?.id !== BINGO.id) save.bingo = { id: BINGO.id, card: newCard(rand), marked: [], jokers: 0, lines: [] };
  return save.bingo;
}
/** cells holding a called number not stamped yet */
export function stampable(b: BingoSave, now: number | Date): number[] {
  const called = new Set(calledNumbers(now));
  return b.card.map((n, i) => (n && called.has(n) && !b.marked.includes(i) ? i : -1)).filter((i) => i >= 0);
}

export interface BingoPrize { kinds: BingoKind[]; lines: number[]; tokens: number; coins: number; eg: number; awaken: number; players: RosterEntry[]; full: boolean }
/** a random footballer of that rarity for a prize: any of the normal machines (never exclusives), unowned ones first */
export function prizePlayer(roster: RosterEntry[], save: SaveData, rarity: Rarity, rand: () => number = Math.random): RosterEntry | undefined {
  const pool = roster.filter((p) => p.rarity === rarity && !p.exclusive);
  const fresh = pool.filter((p) => !save.owned[String(p.id)]);
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rand() * from.length)];
}
function payLines(save: SaveData, b: BingoSave, roster: RosterEntry[]): BingoPrize {
  const got: BingoPrize = { kinds: [], lines: [], tokens: 0, coins: 0, eg: 0, awaken: 0, players: [], full: false };
  const marked = new Set(b.marked);
  const pay = (k: BingoKind) => {
    const pr = BINGO_PRIZES[k];
    got.kinds.push(k);
    got.tokens += pr.tokens;
    got.coins += pr.coins;
    got.eg += pr.eg;
    got.awaken += pr.awaken ?? 0;
    for (const r of pr.players ?? []) { const p = prizePlayer(roster, save, r); if (p) { addCopy(save, p); got.players.push(p); } }
  };
  for (let r = 0; r < ROWS; r++) {
    if (b.lines.includes(r) || !lineCells(b.card, r).every((i) => marked.has(i))) continue;
    b.lines.push(r);
    got.lines.push(r);
    pay((['l1', 'l2', 'l3'] as const)[b.lines.length - 1]);
  }
  if (!b.full && b.lines.length === ROWS) { b.full = got.full = true; pay('full'); }
  save.tokens += got.tokens;
  save.coins += got.coins;
  if (got.eg) save.egTokens = (save.egTokens ?? 0) + got.eg;
  if (got.awaken) save.awakenCoins = awakenCoins(save) + got.awaken;
  return got;
}

/**
 * Stamps a cell: a called number, or any number of the card with a Comodín (`joker`). Lines completed by it are paid at once.
 * null when the cell can't be stamped (closed, already stamped, not called and no Comodín).
 */
export function stamp(save: SaveData, roster: RosterEntry[], cell: number, now: number | Date, joker = false): BingoPrize | null {
  if (!bingoActive(now) || cell < 0 || cell >= CELLS) return null;
  const b = bingoOf(save);
  if (!b.card[cell] || b.marked.includes(cell)) return null;
  const called = calledNumbers(now).includes(b.card[cell]);
  if (!called && !(joker && b.jokers > 0)) return null;
  if (!called) b.jokers -= 1;
  b.marked.push(cell);
  return payLines(save, b, roster);
}
/** every called number of the card at once */
export function stampAll(save: SaveData, roster: RosterEntry[], now: number | Date): BingoPrize | null {
  if (!bingoActive(now)) return null;
  const b = bingoOf(save), cells = stampable(b, now);
  if (!cells.length) return null;
  b.marked.push(...cells);
  return payLines(save, b, roster);
}

/** a won arena: counts towards today's Comodín; true when this win earned one */
export function recordBingoWin(save: SaveData, rank: Rank, now: number | Date, today: string): boolean {
  if (!bingoActive(now) || RANK_ORDER.indexOf(rank) < RANK_ORDER.indexOf(BINGO.minRank)) return false;
  const b = bingoOf(save);
  if (b.day !== today) { b.day = today; b.dayWins = 0; }
  if ((b.dayWins ?? 0) >= BINGO.winsPerJoker || (b.jokerDays ?? 0) >= BINGO.maxJokers) return false;
  b.dayWins = (b.dayWins ?? 0) + 1;
  if (b.dayWins < BINGO.winsPerJoker) return false;
  b.jokers += 1;
  b.jokerDays = (b.jokerDays ?? 0) + 1;
  return true;
}

/** the save's bingo, checked (cloud saves come from anywhere) */
export function sanitizeBingo(v: unknown): BingoSave | undefined {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
  if (!o || typeof o.id !== 'string' || !Array.isArray(o.card) || o.card.length !== CELLS) return undefined;
  const card = o.card.map((n) => Math.floor(Number(n)) || 0);
  if (card.some((n, i) => n && (n < colRange(i % COLS)[0] || n > colRange(i % COLS)[1])) || card.filter((n) => n).length !== NUMBERS) return undefined;
  const cells = (a: unknown, ok: (n: number) => boolean) => [...new Set((Array.isArray(a) ? a : []).map((n) => Math.floor(Number(n))).filter((n) => Number.isFinite(n) && ok(n)))];
  const int = (n: unknown) => Math.max(0, Math.floor(Number(n) || 0));
  const out: BingoSave = { id: o.id, card, marked: cells(o.marked, (i) => i >= 0 && i < CELLS && !!card[i]), jokers: int(o.jokers), lines: cells(o.lines, (r) => r >= 0 && r < ROWS) };
  if (o.full === true) out.full = true;
  if (typeof o.day === 'string') { out.day = o.day; out.dayWins = int(o.dayWins); }
  if (int(o.jokerDays)) out.jokerDays = int(o.jokerDays);
  return out;
}
