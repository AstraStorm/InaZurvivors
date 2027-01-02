/**
 * Fix 1.23: the stats a footballer really has in the game, rebuilt from the raw ones so rarity means something, plus the
 * training points the player hands out.
 * Fix 1.31: bands raised at the top (Legendario 81-85, Mítico 88-92, Leyenda 94-98).
 * 1.76: the 95 ceiling of a single stat clipped the Leyendas down to Mítico level (means 90-91): a Leyenda has no ceiling
 * below 99 and its band is centred at 98, so its real mean lands at 94-95.
 *
 * Raw stats (ROM, Great Road, derived) overlapped across rarities: Épicos with a mean of 83, Legendarios of 59, every
 * Mítico at 70-72. Each rarity now has its own band of means that never overlaps the next one; inside it a footballer
 * keeps his own profile (what he is good and bad at) and a little of his raw strength. An ascension moves him to the band
 * of the rarity he reaches (+2 when the rarity doesn't change), HÉROE adds 3 more, and training adds up to 20 points
 * spread by hand, paid with Fichas de entrenamiento (runs, missions, achievements).
 */
import { ALIUS_BY_ID, ALIUS_CONFIG, isAliusId } from '../data/alius';
import { RARITY_ORDER, type Rarity, type RosterEntry } from '../data/manifest';
import type { SaveData } from './save';

export const STAT_KEYS = ['kick', 'control', 'guard', 'body', 'speed', 'guts', 'stamina'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
/** centre of the band of means of each rarity; a footballer lands within ±BAND of it */
// Fix 1.31 (author's request): Legendarios in the 80s, Míticos around 90; the band narrows to ±2 so rarities still never overlap
export const RARITY_STAT_MEAN: Record<Rarity, number> = { comun: 50, raro: 59, epico: 70, legendario: 83, mitico: 89, leyenda: 98, alius: 98, superviviente: 83, zombi: 83 };
export const BAND = 2;
export const TRAIN_MAX = 20;
export const STAT_MAX = 99;
/** Fix 1.31: no stat goes over 95 on its own; 96-99 are earned with ascension, HÉROE, hero stars and training */
export const BASE_STAT_MAX = 95;
const RAW_CENTER = 62;

const mean = (s: Partial<Record<string, number>>) => { const v = STAT_KEYS.map((k) => s[k] ?? RAW_CENTER); return v.reduce((a, b) => a + b, 0) / v.length; };

/**
 * Fix 1.31 (author's request): each position has its own shape, so a forward doesn't defend like a defender. The offsets
 * add up to zero, so the mean of the rarity band is kept; the footballer's own profile goes on top.
 */
export const POSITION_PROFILE: Record<string, Record<StatKey, number>> = {
  // what doesn't fit the position goes clearly down (author: «bájales stats que no vayan con ellos»)
  FW: { kick: 10, control: 4, guard: -16, body: -1, speed: 6, guts: 3, stamina: -6 },
  MF: { kick: 0, control: 9, guard: -7, body: -5, speed: 3, guts: -3, stamina: 3 },
  DF: { kick: -12, control: -5, guard: 11, body: 7, speed: -2, guts: 2, stamina: -1 },
  GK: { kick: -14, control: -9, guard: 12, body: 7, speed: -8, guts: 7, stamina: 5 },
};

/** The stats of a footballer at a rarity, from his raw ones: band of the rarity, his position, his profile, a little of his raw level. */
export function rebuildStats(raw: Partial<Record<string, number>> | null | undefined, rarity: Rarity, bonus = 0, position?: string, top = STAT_MAX): Record<StatKey, number> {
  const r = raw ?? {}, m = mean(r);
  const target = RARITY_STAT_MEAN[rarity] + Math.max(-BAND, Math.min(BAND, (m - RAW_CENTER) * 0.25)) + bonus;
  const out = {} as Record<StatKey, number>;
  const cap = rarity === 'leyenda' ? top : Math.min(top, BASE_STAT_MAX + bonus);
  const pos = POSITION_PROFILE[position ?? ''];
  for (const k of STAT_KEYS) out[k] = Math.max(25, Math.min(cap, Math.round(target + (pos?.[k] ?? 0) + ((r[k] ?? m) - m) * 0.6)));
  return out;
}

export const trainingOf = (save: SaveData, id: number): Partial<Record<StatKey, number>> => save.owned[String(id)]?.train ?? {};
/**
 * 1.8 (author): Campeón, Campeón+ and Campeón++ (a Leyenda's ascension, ascension.ts). Each level raises his stat limit by
 * 10 (99 → 109 → 119 → 129), his stats by CHAMPION_STATS and his training by 5 points.
 */
export const CHAMPION_CAP = 10;
export const CHAMPION_TRAIN = 5;
export const CHAMPION_STATS = 4;
/** the ten of the Inazuma Rogue event climb too, by less: they are already built above their originals */
export const EVENT_CHAMPION_STATS = 2;
export const championStats = (r: Rarity) => (r === 'superviviente' || r === 'zombi' ? EVENT_CHAMPION_STATS : CHAMPION_STATS);
export const championLevel = (save: SaveData, id: number) => Math.max(0, Math.min(3, save.owned[String(id)]?.champion ?? 0));
/** the highest a stat of this footballer can reach */
/** 1.84 (author): each star lets the player raise the limit of one stat by STAR_CAP_STEP (stars.ts) */
export const STAR_CAP_STEP = 5;
/** the highest a stat of this footballer can reach (`k`: that stat, with its star bonus; without it, the common limit) */
export const statCapOf = (save: SaveData, p: Pick<RosterEntry, 'id' | 'rarity'>, k?: StatKey) => STAT_MAX + CHAMPION_CAP * championLevel(save, p.id) // 2.8: an awakened HÉROE too
  + (k ? STAR_CAP_STEP * (save.owned[String(p.id)]?.starCaps?.[k] ?? 0) : 0);
/** training points this footballer can take */
export const trainMaxOf = (save: SaveData, id: number) => TRAIN_MAX + CHAMPION_TRAIN * championLevel(save, id);
export const trainingUsed = (save: SaveData, id: number) => Object.values(trainingOf(save, id)).reduce((a, b) => a + (b ?? 0), 0);

/**
 * What the game uses: rebuilt stats at the player's effective rarity (ascension included), HÉROE bonus and training.
 * `effective` and `hero` come from ascension.ts (passed in to keep this module free of cycles).
 */
type StatEntry = Pick<RosterEntry, 'id' | 'stats' | 'rarity'> & { position?: string; statFloor?: RosterEntry['statFloor']; baseRarity?: Rarity; statBonus?: number };

/** The stats before training: rarity band, position, ascension, HÉROE and hero stars. */
export function baseStats(save: SaveData, p: StatEntry, effective: Rarity, hero: boolean): Record<StatKey, number> {
  const o = save.owned[String(p.id)];
  // 3.0: an Alius (rarity Alius) is built at his original's rarity, with the original's ascension (his record mirrors it)
  const own = p.baseRarity ?? p.rarity;
  if (effective === 'superviviente' || effective === 'zombi') effective = own; // evento Inazuma Rogue: la de su original
  if (effective === 'alius') effective = o?.ascMitico && RARITY_ORDER.indexOf(o.ascRarity ?? 'mitico') >= RARITY_ORDER.indexOf(own) ? o.ascRarity ?? 'mitico' : own;
  const sameRarityAscended = !!o?.ascMitico && effective === own;
  // Fix 1.31: each hero star adds 1 to every stat
  const out = rebuildStats(p.stats, effective, (p.statBonus ?? 0) + (sameRarityAscended ? 2 : 0) + (hero ? 3 + Math.min(3, o?.heroStars ?? 0) : 0) + championStats(p.rarity) * championLevel(save, p.id), p.position, statCapOf(save, p));
  // 1.83 (author): a stat fixed by hand (Nae's speed 95) is never below that
  for (const k of STAT_KEYS) { const f = p.statFloor?.[k]; if (f !== undefined && out[k] < f) out[k] = Math.min(statCapOf(save, p, k), f); }
  return out;
}

/** Fix 1.31: how many more training points each stat can still take before reaching 99. */
export function trainRoom(save: SaveData, p: StatEntry, effective: Rarity, hero: boolean): Record<StatKey, number> {
  const base = baseStats(save, p, effective, hero), t = trainingOf(save, p.id);
  return Object.fromEntries(STAT_KEYS.map((k) => [k, Math.max(0, statCapOf(save, p, k) - base[k] - (t[k] ?? 0))])) as Record<StatKey, number>;
}

/**
 * Fix 1.31: training points a stat can no longer use (an ascension, HÉROE or hero star raised it close to 99) go back as
 * Fichas de entrenamiento instead of staying stuck. Returns how many came back.
 */
export function trimTraining(save: SaveData, p: StatEntry, effective: Rarity, hero: boolean): number {
  const o = save.owned[String(p.id)];
  if (!o?.train) return 0;
  const base = baseStats(save, p, effective, hero);
  let back = 0;
  const train: Partial<Record<StatKey, number>> = { ...o.train };
  for (const k of STAT_KEYS) {
    const extra = (train[k] ?? 0) - Math.max(0, statCapOf(save, p, k) - base[k]);
    if (extra > 0) { train[k] = (train[k] ?? 0) - extra; back += extra; if (!train[k]) delete train[k]; }
  }
  if (!back) return 0;
  o.train = train;
  if (!Object.keys(train).length) delete o.train;
  save.trainTokens = (save.trainTokens ?? 0) + back;
  return back;
}

export function playerStats(save: SaveData, p: StatEntry, effective: Rarity, hero: boolean): Record<StatKey, number> {
  const out = baseStats(save, p, effective, hero);
  const t = trainingOf(save, p.id);
  for (const k of STAT_KEYS) out[k] = Math.min(statCapOf(save, p, k), out[k] + (t[k] ?? 0));
  // 3.0 (author): each Alius category above the 3ª adds ALIUS_CONFIG.tierStats to every stat (up to the effective 120)
  const al = ALIUS_BY_ID.get(p.id);
  const steps = al ? 3 - (save.alius?.tiers?.[al.key] ?? 3) : 0;
  if (steps > 0) for (const k of STAT_KEYS) out[k] = Math.min(ALIUS_STAT_MAX, out[k] + ALIUS_CONFIG.tierStats * steps);
  return out;
}
/** the most an Alius category can take a stat to: the effective limit of an Aura (auras.ts EFFECTIVE_STAT_MAX) */
const ALIUS_STAT_MAX = 120;

/** Spends one Ficha de entrenamiento on a stat of an owned footballer; false when it isn't possible (`room`: trainRoom of
 *  that stat — Fix 1.31: a stat already at 99 takes no more points). */
export function trainStat(save: SaveData, id: number, key: StatKey, room = Infinity): boolean {
  if (isAliusId(id)) return false; // 3.0: an Alius plays with his original's progress: upgrades go to the original
  const o = save.owned[String(id)];
  if (!o || room <= 0 || (save.trainTokens ?? 0) < 1 || trainingUsed(save, id) >= trainMaxOf(save, id) || !STAT_KEYS.includes(key)) return false;
  o.train = { ...(o.train ?? {}), [key]: (o.train?.[key] ?? 0) + 1 };
  save.trainTokens = (save.trainTokens ?? 0) - 1;
  return true;
}

/** Takes back every training point of a footballer and returns the fichas (free: training is a choice, not a trap). */
export function resetTraining(save: SaveData, id: number): number {
  if (isAliusId(id)) return 0; // 3.0: an Alius plays with his original's progress: upgrades go to the original
  const o = save.owned[String(id)];
  if (!o?.train) return 0;
  const n = trainingUsed(save, id);
  delete o.train;
  save.trainTokens = (save.trainTokens ?? 0) + n;
  return n;
}
