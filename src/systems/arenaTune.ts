/**
 * Small damage boosts for footballers who come out weak as captains in the arenas (author, 2026-12-28: «bufea a los que lo
 * necesiten, pero sin pasarse ni desequilibrar»). Only the arenas: the duels have their own balance (duel/cards.ts
 * DUEL_TUNE), and raising stats would have moved both (Gazelle Cascanueces already wins 68 % of his duels).
 *
 * How they were chosen, from the online scores of seasons 1 and 2: damage per second of each run against the mean of its map
 * and rank, compared with the SAME player's runs with other captains less than 5 days apart (so neither good players nor
 * accounts with more upgrades count). In: 6 players or more, and at most half of them do better with him. The size goes by
 * the median: under ×0,70 → +10 %, ×0,70-0,80 → +7 %, ×0,80-0,90 → +5 %. Measure again before raising any of them.
 */
export const ARENA_TUNE: Record<number, number> = {
  29: 1.1, // Jude Sharp ×0,43 (7 players)
  900200: 1.1, // Seishiro Nagi ×0,58 (9)
  100242: 1.1, // Zanark Avalonic ×0,62 (6)
  900701: 1.1, // Gazelle Cascanueces Real ×0,63 (6)
  900602: 1.1, // Zak ×0,67 (6)
  900201: 1.07, // Yoichi Isagi ×0,73 (6)
  100303: 1.07, // Tezcat ×0,76 (7)
  100739: 1.07, // Sol Daystar ×0,79 (6)
  1371: 1.07, // Claude Beacons ×0,79 (6)
  900400: 1.05, // Cronus Fourseasons ×0,86 (13)
};
/** damage multiplier of a footballer's own techniques in the arenas */
export const arenaTune = (id: number) => ARENA_TUNE[id] ?? 1;
