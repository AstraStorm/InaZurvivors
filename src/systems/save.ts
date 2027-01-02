import { sanitizeSkins, type SkinSave } from './skins';
import { sanitizeCoinShop, type CoinShopSave } from './coinShop';
import { sanitizeNy, type NySave } from './newYear';
import { RARITY_ORDER, type Rarity } from '../data/manifest';
import { PENNANT_BY_ID } from '../data/pennants';
import type { AutoPick } from './autoPick';
import { COACH_BY_ID } from '../data/coaches';
import { sanitizeAliusState, syncAliusOwned, trimAliusCap, type AliusSave } from './aliusSave';
/** Local save with schema version + migrations + validation. Pure logic + a thin localStorage adapter.
 *  Never destroys data: an unreadable save is set aside under a recovery key and the last good copy is tried first. */

export const SCHEMA_VERSION = 9;

/** copies counts every pull; `spent` = duplicates consumed by ascensions; ascMitico/hero = ascension (ascension.ts);
 *  ascRarity = rarity reached by the first ascension (Fix 1.23; older saves without it reached Mítico) */
export interface OwnedPlayer { stars: number; copies: number; obtainedAt: string; spent?: number; ascMitico?: boolean; ascRarity?: Rarity; hero?: boolean;
  /** Fix 1.31: hero stars (0..3) a HÉROE earns with more duplicates (ascension.ts) — HÉROE ★, ★★, ★★★ */
  heroStars?: number;
  /** 1.88: the 3 extra stars of a HÉROE or a Campeón, bought with coins once the 5 stars are full (stars.ts) */
  extraStars?: number;
  /** 1.84: +5 to the limit of a stat per star (stars.ts): how many stars went to each stat */
  starCaps?: Partial<Record<string, number>>;
  /** Fix 1.23: training points per stat (training.ts), 20 at most in total (+5 per Campeón level) */
  train?: Partial<Record<string, number>>;
  /** 1.8: a Leyenda's Campeón level (1 Campeón, 2 Campeón+, 3 Campeón++), ascension.ts */
  champion?: number }

export interface SaveData {
  schemaVersion: number;
  coins: number;
  owned: Record<string, OwnedPlayer>;
  captainId: number | null;
  clearedMaps: string[];
  stats: { runs: number; wins: number; kills: number; bestTimeSec: number; pulls: number; bestKills: number; bestLevel: number; bestEndless?: number };
  settings: Settings;
  upgrades: Record<string, number>;
  formation: string;
  /** the one-time welcome draft of 5 footballers has been done */
  onboardingDone: boolean;
  profile: Profile;
  /** team chosen when the profile was created; null for profiles older than that step */
  favoriteTeam: string | null;
  missions: MissionState;
  /** technique shop: repertoire techniques bought per player, permanent boosts per technique id */
  shop: { techUnlocks: Record<string, number[]>; techBoosts: Record<string, number> };
  /** equipment owned and what is worn in each slot */
  gear: { owned: string[]; equipped: Record<string, string> };
  introSeen: boolean;
  /** gacha currency; coins pay for upgrades and shops */
  tokens: number;
  /** Fix 1.23: Fichas de entrenamiento, one per training point (training.ts) */
  trainTokens?: number;
  /** rewards already claimed per team */
  teamRewards: Record<string, { crest?: boolean; kit?: boolean; captain?: boolean }>;
  /** kit worn by the squad ('' = Raimon) and crest shown on the profile */
  kit: string;
  crest: string;
  /** today's catalogue is stored when first rolled, so later roster or rarity changes can't reshuffle it */
  daily: { key: string; bought: number[]; offers?: { playerId: number; price: number; discount: number; tag?: string }[]; layout?: number; /** renewals paid today (coinShop.ts) */ rerolls?: number };
  /** the coin counter of the Tienda: weekly exchanges and boosts for the next match (coinShop.ts) */
  coinShop?: CoinShopSave;
  /** 3.9: tickets de skin, the skins bought and the ones worn (skins.ts) */
  skins?: SkinSave;
  /** Fix 1.12: promotional codes redeemed by this save, and those redeemed as a guest still to be linked to an account */
  redeemedCodes?: string[];
  /** 3.3: footballers that only exist in the Modo Duelo (systems/duel/discordPlayer.ts), owned (Discord: linking Discord) */
  duelPlayers?: number[];
  guestCodes?: string[];
  /** Fix 1.12: the weekly special of the shop (one per week, bought once) */
  weeklyShop?: { key: string; offer: { playerId: number; price: number; discount: number; tag?: string } | null; bought: boolean };
  /** per-profile salt of the daily shop */
  shopSeed: number;
  /** lifetime uses per technique id */
  mastery: Record<string, number>;
  /** repertoire index each player starts a run with */
  loadout: Record<string, number>;
  /** v1.5: Auras, carrier id -> Aura id (auras.ts); the roster checks (rarity) run at load in sanitizeAuras */
  auras?: Record<string, number>;
  /** v1.5: Aura milestones that are not run counters (first Aura, first compatible pair), for the achievements */
  achAura?: { equipped?: boolean; bond?: boolean };
  /** v1.5: the explanation of Auras has been shown (first visit to Mi Equipo) */
  auraIntroSeen?: boolean;
  /** 2.0: Fichas EG (they unlock and level warrior spirits, keshin.ts), each footballer's spirit level (1-6) and the launch gift */
  egTokens?: number;
  keshin?: Record<string, number>;
  egGift20?: boolean;
  /** 2.8: Monedas de Despertar (a HÉROE becomes Campeón, ascension.ts awaken) and the gift of the 200 registered players */
  awakenCoins?: number;
  awakenGift200?: boolean;
  /** 3.0: the Desafío del Despertar (awakenEvent.ts): arenas won on rank A+ while it is open, and whether its coin was paid */
  awakenEv30?: { wins: number; done?: boolean };
  /** 3.0: the Reto de la Piedra Alius (aliusEvent.ts): arenas won on rank A+ while it is open, and whether its stones were paid */
  aliusEv?: { id: string; wins: number; done?: boolean };
  /** evento «InaZurvivors × Inazuma Rogue» (rogue.ts): campaña, registro de recursos y compras */
  rogue?: import('./rogue').RogueSave;
  awakenSeen?: boolean;
  /** supportVote.ts: the celebration's Moneda de Despertar was given, its notice seen, and the 3 footballers voted */
  supportGift?: boolean;
  supportSeen?: boolean;
  /** gift events whose window was already shown (systems/giftEvents.ts); what was collected is in the server */ giftSeen?: string[];
  supportVote?: number[];
  /** 3.41 lottery.ts: the Inaz-Lotería ticket (the server keeps the real one) */
  lottery?: { number: number };
  /** 3.0: Piedras Alius, the transformations unlocked at the Altar and the stones earned today (aliusSave.ts) */
  alius?: AliusSave;
  /** (author) Fichas de evento: they only pay the Banner de agradecimiento (thanksEvent.ts) */
  eventTokens?: number;
  /** 3.42: free ×10 of the Victory Road machine left (GRACIAS300, systems/thanks300.ts) */
  vrMultis?: number;
  /** 3.3: el evento de Año Nuevo, su moneda propia, lo comprado en su tienda y los Tickets de evento (newYear.ts) */
  ny?: NySave;
  /** (author) runs won while InaZurvivors x BlueLock is open: 3 give its banner (collabEvent.ts) */
  blWins?: number;
  /** 2.9: the same for InaZurvivors x Desafío Sendokai */
  sdWins?: number;
  /** InaZurvivors x GTA VI: the same, and its mini event «Golpe en Leonida» (wins with the duo on rank A+, done once) */
  gtaWins?: number;
  gtaHeist?: { wins: number; done: boolean };
  /** Navidad y Reyes: the id of the Kings' gift already claimed (systems/reyes.ts REYES_GIFT) */
  reyesGift?: string;
  /** the thank-you notice of the Banner de agradecimiento was closed */
  thanksSeen?: boolean;
  /** v1.5: achievements already announced with the «¡LOGRO!» banner (each one only once) */
  achShown?: string[];
  /** last manifest techRemaps step applied to this save (remapTechSlots) */
  techRev?: number;
  /** Fix 1.31: Míticos/Leyendas ascended the old way were turned into HÉROE (ascension.ts migrateHeroes131) */
  heroes131?: boolean;
  /** 1.85: everyone's stars were reset once for the coin stars (stars.ts resetStars185) */
  stars185?: boolean;
  /** 1.88: hero stars given back (stars.ts restoreHeroStars188) */
  heroes188?: boolean;
  /** Fix 1.53: the Drakul compensation (ascension.ts compensateDrakul153) was already given */
  drakul153?: boolean;
  /** 2.02: the Jadens owed by the new Road rule were already given (road.ts compensateJaden202) */
  jaden202?: boolean;
  /** 2.3: the Jadens owed by «a copy every 3» were already given (road.ts compensateJaden3) */
  jaden3?: boolean;
  /** 2.1: the season pass of the current season (seasonPass.ts); another season's is replaced when it is read */
  season?: SeasonSave;
  /** 2.2: the Sector Quinto event (sector.ts): the side as the server last said, intro seen, weeks already collected */
  sector?: { side?: 'sector' | 'resistencia' | null; introSeen?: boolean; weekSeen?: number; claimed?: number[] };
  /** v1.65: profile banners owned and the one shown (pennants.ts) */
  pennants?: { owned: string[]; equipped?: string; frame?: string };
  /** 3.x: Modo Duelo — tutorial won, matches won against the CPU (ui/duelHub.ts) */
  duel?: { tutorial?: boolean; wins?: number; /** a guest's paid wins of the day (an account's are counted by the server) */ day?: string; paid?: number;
    /** the team set in the duel's team editor: three starters + the bench, and the coach */
    team?: { pids: number[]; coach: string | null };
    /** 3.0: the story mode's chapters won (duel/story.ts ids, «1-1»…) */
    story?: string[] };
  /** pre-2.0: coaches owned and the one on the bench (coaches.ts) */
  coaches?: { owned: string[]; bench?: string };
  /** pre-2.0: Road to Fútbol Frontier — the road in progress and the clears per difficulty (road.ts) */
  road?: { active?: { diff: 'facil' | 'normal' | 'maxima'; level: number; squad: number[] }; clears: Partial<Record<'facil' | 'normal' | 'maxima', number>>; /** 3.2: Máxima clears since Noah is the prize (road.ts) */ prize?: number };
  roadIntroSeen?: boolean;
  /** 2.7: the screens whose tip was shown on their first visit (guide.ts), tips switched off, the menu tour seen */
  helpSeen?: string[];
  tipsOff?: boolean;
  menuTourSeen?: boolean;
  /** 16.5: the shop novelties already seen (SHOP_NEW_KEY), so the menu tile stops saying NUEVO */
  shopNewSeen?: string;
  /** 1.9: the tier list being made (systems/tierlist.ts); published ones live on the server */
  tierDraft?: { topic: string; tiers: Record<string, number[]> };
  /** 1.93: clan items from the Juegos del Clan and this week's clan shop purchases (systems/clans.ts) */
  clanItems?: Partial<Record<'pinchito' | 'galletas' | 'nectar' | 'chapa' | 'artefacto', number>>;
  clanShop?: { week: string; bought: Record<string, number> };
  /** 3.2: the Mejoras del clan bought (clans.ts CLAN_UPGRADES): level of each */
  clanUpg?: Partial<Record<'botin' | 'suerte' | 'almacen' | 'premio', number>>;
  /** 3.2: the news already announced as a special edition over the menu (news.ts announce) */
  newsAnnounced?: string[];
  /** 1.93: the player's clan as last seen (menu chip while the server answers) */
  clanSeen?: { name: string; crest: string; pos: number | null; points: number } | null;
  /** Fix 1.32: ids of the news items already opened (news board) */
  newsRead?: string[];
  /** 1.88: answers to the player's bug reports, kept until he dismisses them (app.ts notiBar) */
  bugInbox?: { code: string; title: string; status: string; reply: string; at: number }[];
  /** Fix 1.11 weekly pass: rewards claimed in the current cycle (0-6) and the last day one was claimed */
  weeklyPass?: { claimed: number; lastDay: string; /** 3.73: days in a row */ streak?: number };
  /** 3.73: the New Year gifts collected (anoNuevoLogin.ts) */
  newYearLogin?: { id: string; claimed: number[] };
  /** "Mi Equipo": up to seven owned candidates for a run, captain first */
  squad: number[];
  /**
   * 1.76 (author): five saved teams to rotate between (squad.ts). The live team is always `squad` + `auras` +
   * `formation`; the slot `activeSquad` holds a copy that is refreshed when switching away from it.
   */
  squads?: SquadPreset[];
  activeSquad?: number;
  /** 1.8: Leyenda HÉROES already turned into Campeón (ascension.ts migrateChampions18) */
  champions18?: boolean;
  /** 1.8: GTS movements already applied to this save (gts.ts) */
  gts?: { applied: string[] };
  /** run difficulty rank chosen last */
  difficulty: Rank;
  /** best rank cleared per arena */
  clearedRanks: Record<string, Rank[]>;
  /** pickups already explained once in a run */
  seenItems: string[];
  /** first-steps tutorial: shown on its own until completed or skipped; Options can replay it */
  tutorial: 'pendiente' | 'hecho' | 'omitido';
  /** last capsule pulls, newest first */
  gachaHistory: { id: number; rarity: string; isNew: boolean; at: string }[];
  /** devlog version the player has already opened */
  devlogSeen: string;
  /** best mark per arena+rank on this device (leaderboard.ts) */
  bests?: Record<string, { map: string; rank: string; time: number; damage: number; captainId: number; at: string }>;
  /** ids of runs already recorded, so a reload can't count one twice */
  seenRuns?: string[];
  /** username is permanent once the profile is created (and once reserved online) */
  nameLocked?: boolean;
  /** online account: reserved global username, if any */
  onlineName?: string;
  /** hall of fame: every victory with its squad (hallOfFame.ts) */
  hall?: { runId: string; at: string; map: string; rank: string; team: number[]; time: number; kills: number; damage: number; endless: number }[];
  /** version of the cloud copy this device last wrote (optimistic lock) */
  cloudVersion?: number;
  /** 3.62: the last uploads of this copy (cloudSync.ts): the cloud holding one of them is an older state of this same copy */
  pushes?: { ids: string[]; base: number };
  /** raised by «Reiniciar progreso»: a copy from an older epoch is stale and can never overwrite a newer one */
  progressEpoch?: number;
}

/** 3.3: 'O' is Rango Ω (Omega), above Z; shown as «Ω», stored as O */
export type Rank = 'C' | 'B' | 'A' | 'S' | 'X' | 'Z' | 'O';

/** 2.1: a season pass in the save (systems/seasonPass.ts) */
export interface SeasonSave {
  id: string; xp: number;
  /** keys of this season */
  normal: boolean; gold: boolean;
  /** levels claimed on each row */
  claimedNormal: number[]; claimedPremium: number[];
  /** false until the menu has played the golden key's unlock */
  goldSeen?: boolean;
}
const PASS_LEVELS = 125, PASS_MAX_XP = 125 * 140; // seasonPass.ts LEVELS × LEVEL_XP
/** a save's pass as it came (cloud or local), with sane numbers; seasons are named T1, T2... */
export function sanitizeSeason(v: unknown): SeasonSave | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || !/^T\d{1,3}$/.test(o.id)) return undefined;
  const lv = (a: unknown) => [...new Set((Array.isArray(a) ? a : []).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= PASS_LEVELS))].sort((x, y) => x - y);
  const out: SeasonSave = { id: o.id, xp: Math.max(0, Math.min(PASS_MAX_XP, Math.floor(Number(o.xp) || 0))), normal: o.normal === true, gold: o.gold === true,
    claimedNormal: lv(o.claimedNormal), claimedPremium: lv(o.claimedPremium) };
  if (o.goldSeen === false) out.goldSeen = false;
  return out;
}

export interface MissionState {
  counters: Record<string, number>; // lifetime
  daily: { key: string; counters: Record<string, number> };
  weekly: { key: string; counters: Record<string, number> };
  claimed: string[]; // claim ids (period-stamped for daily/weekly)
  /** last player given as a mission duplicate (for the reward summary) */
  lastDupe?: number;
}

export interface Profile { name: string; icon: { kind: 'emblem' | 'player' | 'coach'; id: number } }
export const DEFAULT_PROFILE: Profile = { name: 'Entrenador', icon: { kind: 'emblem', id: 1 } };

export type ParticleLevel = 'completo' | 'reducido' | 'desactivado';
export interface Settings {
  volume: number; // sound effects
  musicVolume: number;
  muted: boolean;
  menuTrack: string; // '' = automatic
  battleTrack: string; // '' = automatic rotation
  particles: ParticleLevel;
  shake: number; // 0..1
  flashes: boolean;
  damageNumbers: boolean;
  reducedMotion: boolean;
  uiScale: number;
  quality: 'alta' | 'media' | 'baja';
  moveKeys: 'ambos' | 'wasd' | 'flechas';
  /** 'original' = music generated by the game; 'local' = OST exported from the player's own ROM */
  musicSource: 'original' | 'local';
  /** how much of the pitch the camera shows: 'cerca' frames the squad tightly */
  camera: 'cerca' | 'normal' | 'lejos';
  /** 2.02: finished runs are recorded and sent for the author to watch (signed-in players only); absent = yes */
  shareReplays?: boolean;
  /** 2.3: the language chosen in Ajustes; absent or '' = the browser's (i18n.ts resolveLang) */
  lang?: '' | 'es' | 'en' | 'fr' | 'it' | 'de' | 'ca' | 'pt';
  /** 2.3: vibration on phones at the key moments of a run (game/haptics.ts); absent = yes */
  vibration?: boolean;
  /** 3.0: the level-up cards pick themselves in this order (autoPick.ts); absent = off */
  autoPick?: Partial<AutoPick>;
}

export const DEFAULT_SETTINGS: Settings = { volume: 0.5, musicVolume: 0.45, muted: false, menuTrack: '', battleTrack: '', particles: 'completo',
  shake: 0.35, flashes: true, damageNumbers: true, reducedMotion: false, musicSource: 'local', uiScale: 1, quality: 'alta', moveKeys: 'ambos', camera: 'normal' };

export const emptyMissions = (): MissionState => ({ counters: {}, daily: { key: '', counters: {} }, weekly: { key: '', counters: {} }, claimed: [] });

/** 1.76: one of the five saved teams of Mi Equipo */
export interface SquadPreset { name: string; squad: number[]; auras?: Record<string, number>; formation?: string }
export const SQUAD_SLOTS = 5;

export function newSave(starterIds: number[], captainId: number | null): SaveData {
  const owned: Record<string, OwnedPlayer> = {};
  for (const id of starterIds) owned[String(id)] = { stars: 0, copies: 1, obtainedAt: new Date(0).toISOString() };
  return {
    schemaVersion: SCHEMA_VERSION, coins: 200, owned, captainId, clearedMaps: [],
    stats: { runs: 0, wins: 0, kills: 0, bestTimeSec: 0, pulls: 0, bestKills: 0, bestLevel: 0 },
    settings: { ...DEFAULT_SETTINGS }, upgrades: {}, formation: 'equilibrada',
    onboardingDone: starterIds.length > 0, profile: { ...DEFAULT_PROFILE, icon: { ...DEFAULT_PROFILE.icon } },
    favoriteTeam: null, missions: emptyMissions(), shop: { techUnlocks: {}, techBoosts: {} }, gear: { owned: [], equipped: {} }, introSeen: false,
    tokens: 20, teamRewards: {}, kit: '', crest: '', daily: { key: '', bought: [] }, shopSeed: Math.floor(Math.random() * 1e9),
    mastery: {}, loadout: {}, squad: [], difficulty: 'C', clearedRanks: {}, seenItems: [], tutorial: 'pendiente', gachaHistory: [], devlogSeen: '',
  };
}

type Migration = (s: any) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
/** migrations[n] upgrades a save from version n to n+1. */
export const migrations: Record<number, Migration> = {
  // v1 stored unlocked players as an id list and had no stats.pulls
  1: (s) => {
    const owned: Record<string, OwnedPlayer> = {};
    for (const id of s.unlocked ?? []) owned[String(id)] = { stars: s.stars?.[id] ?? 0, copies: 1, obtainedAt: new Date(0).toISOString() };
    const { unlocked: _u, stars: _s, ...rest } = s;
    return { ...rest, owned, stats: { pulls: 0, ...(s.stats ?? {}) }, schemaVersion: 2 };
  },
  // v2 -> v3: visual/accessibility settings, permanent upgrades, formation, new records (owned/coins untouched)
  2: (s) => ({
    ...s,
    settings: { ...DEFAULT_SETTINGS, ...(s.settings ?? {}) },
    upgrades: s.upgrades ?? {},
    formation: s.formation ?? 'equilibrada',
    stats: { bestKills: 0, bestLevel: 0, ...(s.stats ?? {}) },
    schemaVersion: 3,
  }),
  // v3 -> v4: one-time onboarding flag (already done if the profile owns players), profile, music settings, softer shake
  3: (s) => ({
    ...s,
    onboardingDone: Object.keys(s.owned ?? {}).length > 0,
    profile: s.profile ?? { ...DEFAULT_PROFILE, icon: { ...DEFAULT_PROFILE.icon } },
    settings: { ...DEFAULT_SETTINGS, ...(s.settings ?? {}), shake: Math.min(s.settings?.shake ?? 0.35, 0.35) },
    schemaVersion: 4,
  }),
  // v4 -> v5: favourite team, missions, technique shop, equipment, intro flag. Existing players skip the intro once.
  4: (s) => ({
    ...s,
    favoriteTeam: s.favoriteTeam ?? null,
    missions: s.missions ?? emptyMissions(),
    shop: s.shop ?? { techUnlocks: {}, techBoosts: {} },
    gear: s.gear ?? { owned: [], equipped: {} },
    introSeen: s.introSeen ?? !!s.onboardingDone,
    settings: { ...DEFAULT_SETTINGS, ...(s.settings ?? {}) },
    schemaVersion: 5,
  }),
  // v5 -> v6: the game's own soundtrack becomes the default music
  5: (s) => ({ ...s, settings: { ...(s.settings ?? {}), musicSource: 'local' }, schemaVersion: 6 }),
  // v6 -> v7: gacha tokens (starter grant, coins untouched), team rewards, kits, daily shop. Collection unchanged.
  6: (s) => ({ ...s, tokens: s.tokens ?? 30, teamRewards: s.teamRewards ?? {}, kit: s.kit ?? '', crest: s.crest ?? '',
    daily: s.daily ?? { key: '', bought: [] }, shopSeed: s.shopSeed ?? Math.floor(Math.random() * 1e9), schemaVersion: 7 }),
  // v7 -> v8: technique mastery and starting technique
  7: (s) => ({ ...s, mastery: s.mastery ?? {}, loadout: s.loadout ?? {}, schemaVersion: 8 }),
  // v8 -> v9 (InaZurvivors 3.0): squad of seven, difficulty ranks, tutorial and gacha history. Existing players already
  // know the game, so their tutorial is not forced on them (it stays in Options).
  8: (s) => ({ ...s, squad: s.squad ?? [], difficulty: s.difficulty ?? 'C', clearedRanks: s.clearedRanks ?? {}, seenItems: s.seenItems ?? [],
    tutorial: s.tutorial ?? (s.onboardingDone ? 'omitido' : 'pendiente'), gachaHistory: s.gachaHistory ?? [], devlogSeen: s.devlogSeen ?? '', schemaVersion: 9 }),
};

const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null);

/**
 * Moves players owned under an old id to their current id (manifest idAliases): copies, stars, spent duplicates and
 * ascensions add up; squad, captain, loadout and the hall of fame follow. Returns how many were moved.
 */
export function remapIds(s: SaveData, aliases: Record<string, number> = {}) {
  let moved = 0;
  for (const [from, to] of Object.entries(aliases)) {
    const o = s.owned[from];
    if (!o) continue;
    const t = s.owned[String(to)];
    if (t) {
      t.copies += o.copies; t.stars = Math.min(5, Math.max(t.stars, o.stars)); t.spent = (t.spent ?? 0) + (o.spent ?? 0);
      t.ascMitico ||= o.ascMitico; t.hero ||= o.hero; t.heroStars = Math.max(t.heroStars ?? 0, o.heroStars ?? 0) || undefined; t.ascRarity ??= o.ascRarity; t.train ??= o.train;
    } else s.owned[String(to)] = o;
    delete s.owned[from];
    const map = (id: number) => (String(id) === from ? to : id);
    s.squad = [...new Set((s.squad ?? []).map(map))];
    if (s.captainId !== null) s.captainId = map(s.captainId);
    for (const q of s.squads ?? []) q.squad = [...new Set(q.squad.map(map))]; // 1.76: the saved teams follow too
    if (s.loadout[from] !== undefined && s.loadout[String(to)] === undefined) s.loadout[String(to)] = s.loadout[from];
    for (const h of s.hall ?? []) h.team = h.team.map(map);
    moved++;
  }
  return moved;
}

/**
 * Moves technique purchases and the chosen starting technique to their new slots after a repertoire changed order
 * (manifest techRemaps); an unlocked technique that left the repertoire is refunded. Each step applies once (techRev).
 * Returns the coins refunded, or -1 when nothing changed.
 */
export function remapTechSlots(s: SaveData, steps: { rev: number; players: Record<string, { map: number[]; refund: number[] }> }[] = []) {
  const from = s.techRev ?? 0;
  let refunded = 0, changed = false;
  for (const step of steps) {
    if (step.rev <= from) continue;
    changed = true;
    for (const [pid, { map, refund }] of Object.entries(step.players)) {
      const bought = s.shop.techUnlocks[pid];
      if (bought) {
        for (const i of bought) if ((map[i] ?? i) < 0) refunded += refund[i] ?? 0;
        s.shop.techUnlocks[pid] = [...new Set(bought.map((i) => map[i] ?? i).filter((i) => i >= 0))];
      }
      if (s.loadout[pid] !== undefined) {
        const to = map[s.loadout[pid]] ?? s.loadout[pid];
        if (to < 0) delete s.loadout[pid]; else s.loadout[pid] = to;
      }
    }
    s.techRev = Math.max(s.techRev ?? 0, step.rev);
  }
  s.coins += refunded;
  return changed ? refunded : -1;
}

/** Repairs wrong field types without dropping valid progress. */
export function validate(s: SaveData): SaveData {
  s.coins = Math.max(0, Math.floor(num(s.coins, 0)));
  s.tokens = Math.max(0, Math.floor(num(s.tokens, 0)));
  s.trainTokens = Math.max(0, Math.floor(num(s.trainTokens, 0)));
  s.eventTokens = Math.max(0, Math.floor(num(s.eventTokens, 0)));
  s.egTokens = Math.max(0, Math.floor(num(s.egTokens, 0)));
  if (s.vrMultis !== undefined) s.vrMultis = Math.max(0, Math.floor(num(s.vrMultis, 0)));
  const season = sanitizeSeason(s.season);
  if (season) s.season = season; else delete s.season;
  // 2.2: the Sector Quinto side (only the two names), weeks collected as small integers
  if (s.sector && typeof s.sector === 'object') {
    const o = s.sector as Record<string, unknown>;
    s.sector = { side: o.side === 'sector' || o.side === 'resistencia' ? o.side : null, introSeen: o.introSeen === true,
      weekSeen: Number.isInteger(o.weekSeen) ? (o.weekSeen as number) : undefined,
      claimed: (Array.isArray(o.claimed) ? o.claimed : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 10) };
  } else delete s.sector;
  s.blWins = Math.max(0, Math.floor(num(s.blWins, 0)));
  if (!s.blWins) delete s.blWins;
  s.sdWins = Math.max(0, Math.floor(num(s.sdWins, 0)));
  if (!s.sdWins) delete s.sdWins;
  s.gtaWins = Math.max(0, Math.floor(num(s.gtaWins, 0)));
  if (!s.gtaWins) delete s.gtaWins;
  if (s.gtaHeist && typeof s.gtaHeist === 'object') s.gtaHeist = { wins: Math.max(0, Math.min(5, Math.floor(num(s.gtaHeist.wins, 0)))), done: s.gtaHeist.done === true };
  else delete s.gtaHeist;
  if (typeof s.reyesGift !== 'string' || !s.reyesGift) delete s.reyesGift;
  if (s.newYearLogin && typeof s.newYearLogin.id === 'string' && Array.isArray(s.newYearLogin.claimed)) s.newYearLogin = { id: s.newYearLogin.id, claimed: [...new Set(s.newYearLogin.claimed.filter((n) => Number.isInteger(n) && n >= 0 && n < 7))] };
  else delete s.newYearLogin;
  // 2.0: spirit levels 1-6 by footballer id (which footballers really have one is checked where it is used, keshin.ts)
  const ks: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj(s.keshin) ?? {})) { const lv = Math.min(6, Math.max(0, Math.floor(num(v, 0)))); if (/^\d+$/.test(k) && lv) ks[k] = lv; }
  s.keshin = ks;
  if (s.egGift20 !== true) delete s.egGift20;
  s.awakenCoins = Math.max(0, Math.floor(num(s.awakenCoins, 0)));
  if (!s.awakenCoins) delete s.awakenCoins;
  if (s.awakenGift200 !== true) delete s.awakenGift200;
  if (s.awakenEv30 && typeof s.awakenEv30 === 'object') {
    s.awakenEv30 = { wins: Math.max(0, Math.floor(num(s.awakenEv30.wins, 0))), ...(s.awakenEv30.done === true ? { done: true } : {}) };
  } else delete s.awakenEv30;
  if (s.aliusEv && typeof s.aliusEv === 'object' && typeof s.aliusEv.id === 'string') {
    s.aliusEv = { id: s.aliusEv.id, wins: Math.max(0, Math.floor(num(s.aliusEv.wins, 0))), ...(s.aliusEv.done === true ? { done: true } : {}) };
  } else delete s.aliusEv;
  if (s.awakenSeen !== true) delete s.awakenSeen;
  if (s.supportGift !== true) delete s.supportGift;
  if (s.supportSeen !== true) delete s.supportSeen;
  if (s.giftSeen !== undefined) s.giftSeen = Array.isArray(s.giftSeen) ? s.giftSeen.filter((x) => typeof x === 'string').slice(0, 50) : undefined;
  if (Array.isArray(s.supportVote)) s.supportVote = s.supportVote.map((n) => Math.floor(num(n, 0))).filter((n) => n > 0).slice(0, 3);
  if (!s.supportVote?.length) delete s.supportVote;
  if (s.lottery && typeof s.lottery === 'object' && Number.isInteger(s.lottery.number) && s.lottery.number >= 0 && s.lottery.number <= 99999) s.lottery = { number: s.lottery.number };
  else delete s.lottery;
  const owned: Record<string, OwnedPlayer> = {};
  for (const [k, v] of Object.entries(obj(s.owned) ?? {})) {
    const o = obj(v);
    if (!o || !/^\d+$/.test(k)) continue;
    const copies = Math.max(1, Math.floor(num(o.copies, 1)));
    owned[k] = { stars: Math.max(0, Math.floor(num(o.stars, 0))), copies, obtainedAt: String(o.obtainedAt ?? new Date(0).toISOString()) };
    // ascension survives validation; spent duplicates can never exceed the duplicates there are
    const spent = Math.min(copies - 1, Math.max(0, Math.floor(num(o.spent, 0))));
    if (spent) owned[k].spent = spent;
    if (o.ascMitico === true) owned[k].ascMitico = true;
    if (o.ascMitico === true && typeof o.ascRarity === 'string' && (RARITY_ORDER as string[]).includes(o.ascRarity)) owned[k].ascRarity = o.ascRarity as Rarity;
    if (o.hero === true) owned[k].hero = true;
    // 1.8: Campeón level of a Leyenda (1-3)
    const ch = Math.min(3, Math.max(0, Math.floor(num(o.champion, 0))));
    if (ch) owned[k].champion = ch;
    if (o.hero === true && num(o.heroStars, 0) > 0) owned[k].heroStars = Math.min(3, Math.max(0, Math.floor(num(o.heroStars, 0))));
    // 1.88: the coin extra stars of a HÉROE or a Campeón
    if ((o.hero === true || ch) && num(o.extraStars, 0) > 0) owned[k].extraStars = Math.min(3, Math.max(0, Math.floor(num(o.extraStars, 0))));
    // 1.84: stat limits raised by stars, never more picks than stars
    const sc = obj(o.starCaps);
    if (sc) {
      let left = Math.min(5, owned[k].stars) + (owned[k].extraStars ?? 0);
      const caps: Record<string, number> = {};
      for (const key of ['kick', 'control', 'guard', 'body', 'speed', 'guts', 'stamina']) {
        const v = Math.min(left, Math.max(0, Math.floor(num(sc[key], 0))));
        if (v) { caps[key] = v; left -= v; }
      }
      if (Object.keys(caps).length) owned[k].starCaps = caps;
    }
    // training: known stats, whole points, 20 at most in total (+5 per Campeón level; a forged save can't go beyond)
    const tr = obj(o.train);
    if (tr) {
      let left = 20 + 5 * ch;
      const train: Record<string, number> = {};
      for (const key of ['kick', 'control', 'guard', 'body', 'speed', 'guts', 'stamina']) {
        const v = Math.min(left, Math.max(0, Math.floor(num(tr[key], 0))));
        if (v) { train[key] = v; left -= v; }
      }
      if (Object.keys(train).length) owned[k].train = train;
    }
  }
  s.owned = owned;
  // 3.0: the Alius state, and the Alius footballers owned as mirrors of their originals (before the squad is checked)
  const cshop = sanitizeCoinShop(s.coinShop);
  if (cshop) s.coinShop = cshop; else delete s.coinShop;
  const sk = sanitizeSkins(s.skins);
  if (sk) s.skins = sk; else delete s.skins;
  const ny = sanitizeNy(s.ny);
  if (ny) s.ny = ny; else delete s.ny;
  const al = sanitizeAliusState(s.alius);
  if (al) s.alius = al; else delete s.alius;
  syncAliusOwned(s);
  if (!Array.isArray(s.clearedMaps)) s.clearedMaps = [];
  if (!obj(s.upgrades)) s.upgrades = {};
  if (!Array.isArray(s.missions?.claimed)) s.missions = emptyMissions();
  s.squad = Array.isArray(s.squad) ? [...new Set(s.squad.filter((id) => Number.isInteger(id) && owned[String(id)]))].slice(0, 7) : [];
  if (!['C', 'B', 'A', 'S', 'X', 'Z', 'O'].includes(s.difficulty)) s.difficulty = 'C';
  if (!Array.isArray(s.seenItems)) s.seenItems = [];
  if (!Array.isArray(s.gachaHistory)) s.gachaHistory = [];
  if (!obj(s.clearedRanks)) s.clearedRanks = {};
  if (s.progressEpoch !== undefined) s.progressEpoch = Math.max(0, Math.floor(num(s.progressEpoch, 0)));
  // v1.65: banners — known ids only, no repeats; the equipped one must be owned
  const pn = obj(s.pennants);
  if (pn) {
    // 1.81: the code's banner and frame were first called ina483 / marco-ina483; 1.94 (author): the clan's own banner
    // and frame are gone, whoever had them keeps the cherry ones
    const renamed: Record<string, string> = { ina483: 'inazuma', 'marco-ina483': 'marco-inazuma', 'clan-estandarte': 'clan-cerezo', 'marco-clan': 'marco-cerezo' };
    const re = (x: unknown) => (typeof x === 'string' ? renamed[x] ?? x : x);
    if (Array.isArray(pn.owned)) pn.owned = pn.owned.map(re);
    pn.equipped = re(pn.equipped); pn.frame = re(pn.frame);
    const ownedP = Array.isArray(pn.owned) ? [...new Set(pn.owned.filter((x): x is string => typeof x === 'string' && PENNANT_BY_ID.has(x)))] : [];
    s.pennants = { owned: ownedP };
    if (typeof pn.equipped === 'string' && ownedP.includes(pn.equipped) && PENNANT_BY_ID.get(pn.equipped)!.kind !== 'marco') s.pennants.equipped = pn.equipped;
    if (typeof pn.frame === 'string' && ownedP.includes(pn.frame) && PENNANT_BY_ID.get(pn.frame)!.kind === 'marco') s.pennants.frame = pn.frame;
  } else delete s.pennants;
  const co = obj(s.coaches); // pre-2.0
  if (co && Array.isArray(co.owned)) {
    const ownedC = [...new Set((co.owned as unknown[]).filter((x): x is string => typeof x === 'string' && COACH_BY_ID.has(x)))];
    s.coaches = { owned: ownedC };
    if (typeof co.bench === 'string' && ownedC.includes(co.bench)) s.coaches.bench = co.bench;
  } else delete s.coaches;
  const rd = obj(s.road); // pre-2.0
  if (rd) {
    const DIFFS = ['facil', 'normal', 'maxima'] as const, cl = obj(rd.clears) ?? {};
    s.road = { clears: Object.fromEntries(DIFFS.filter((d) => num(cl[d], 0) > 0).map((d) => [d, Math.floor(num(cl[d], 0))])) };
    // 3.2 fix (player report: «al salir del juego se reinicia el contador»): the Máxima clears toward Noah survive a reload
    if (num(rd.prize, 0) > 0) s.road.prize = Math.floor(num(rd.prize, 0));
    const ac = obj(rd.active);
    if (ac && DIFFS.includes(ac.diff as never) && Array.isArray(ac.squad)) s.road.active = { diff: ac.diff as never, level: Math.max(0, Math.floor(num(ac.level, 0))), squad: (ac.squad as unknown[]).filter((id): id is number => Number.isInteger(id) && !!owned[String(id)]).slice(0, 5) };
  } else delete s.road;
  // v1.5: Auras — owned on both sides, never oneself, one carrier per Aura, no chains (a carrier is nobody's Aura)
  const cleanAuras = (au: Record<string, unknown>) => {
    // read in numeric key order: the first legal link stays, a later one that would repeat an Aura or chain is dropped
    const clean: Record<string, number> = {};
    const auras = new Set<number>(), carriers = new Set<number>();
    for (const k of Object.keys(au).filter((x) => /^\d+$/.test(x)).sort((x, y) => Number(x) - Number(y))) {
      const c = Number(k), a = Math.floor(num(au[k], -1));
      if (!owned[k] || !owned[String(a)] || c === a || auras.has(a) || carriers.has(a) || auras.has(c)) continue;
      clean[k] = a; auras.add(a); carriers.add(c);
    }
    return clean;
  };
  const au = obj(s.auras);
  if (au) s.auras = cleanAuras(au);
  else delete s.auras;
  // 1.76: the five saved teams, cleaned the same way as the live one
  if (Array.isArray(s.squads)) {
    s.squads = (s.squads as unknown[]).slice(0, SQUAD_SLOTS).map((q, i) => {
      const o = obj(q) ?? {};
      const ids = Array.isArray(o.squad) ? [...new Set((o.squad as unknown[]).filter((id): id is number => Number.isInteger(id) && !!owned[String(id)]))].slice(0, 7) : [];
      const pa = obj(o.auras);
      const name = typeof o.name === 'string' && o.name.trim() ? o.name.trim().slice(0, 16) : `Equipo ${i + 1}`;
      return { name, squad: ids, ...(pa ? { auras: cleanAuras(pa) } : {}), ...(typeof o.formation === 'string' ? { formation: o.formation.slice(0, 24) } : {}) };
    });
    while (s.squads.length < SQUAD_SLOTS) s.squads.push({ name: `Equipo ${s.squads.length + 1}`, squad: [] });
    s.activeSquad = Math.max(0, Math.min(SQUAD_SLOTS - 1, Math.floor(num(s.activeSquad, 0))));
  } else { delete s.squads; delete s.activeSquad; }
  syncAliusOwned(s); // 3.0: once more, now that the coaches are clean (Lina)
  trimAliusCap(s); // 3.0: never more Alius in the team than the limit
  // 1.8: GTS ledger marks: short strings only
  const gt = obj(s.gts);
  if (gt && Array.isArray(gt.applied)) s.gts = { applied: (gt.applied as unknown[]).filter((x): x is string => typeof x === 'string' && /^[dwrt]:\d{1,12}$/.test(x)).slice(-400) };
  else delete s.gts;
  return s;
}

/** True when the value looks like one of our saves at all. */
function isSaveShape(raw: unknown) {
  const o = obj(raw);
  return !!o && (typeof o.schemaVersion === 'number' || 'coins' in o || 'owned' in o || 'unlocked' in o);
}

export function migrate(raw: any, starterIds: number[], captainId: number | null): SaveData { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!raw || typeof raw !== 'object') return newSave(starterIds, captainId);
  let s = { ...raw };
  if (typeof s.schemaVersion !== 'number') s.schemaVersion = 1;
  while (s.schemaVersion < SCHEMA_VERSION) {
    const m = migrations[s.schemaVersion];
    if (!m) throw new Error(`sin migración desde v${s.schemaVersion}`);
    s = m(s);
  }
  const base = newSave(starterIds, captainId);
  return validate({ ...base, ...s, stats: { ...base.stats, ...s.stats }, settings: { ...base.settings, ...s.settings },
    profile: { ...base.profile, ...(s.profile ?? {}) } });
}

const KEY = 'ie-survivors-save';
const BACKUP = `${KEY}.bak`;

function parse(txt: string | null, starterIds: number[], captainId: number | null): SaveData | null {
  if (!txt) return null;
  const raw = JSON.parse(txt);
  if (!isSaveShape(raw)) throw new Error('no es un guardado');
  return migrate(raw, starterIds, captainId);
}

export function loadSave(starterIds: number[], captainId: number | null): SaveData {
  let txt: string | null = null;
  try { txt = localStorage.getItem(KEY); } catch { return newSave(starterIds, captainId); }
  try {
    return parse(txt, starterIds, captainId) ?? newSave(starterIds, captainId);
  } catch {
    // unreadable: keep it for manual recovery, then fall back to the last good copy
    try { localStorage.setItem(`${KEY}.recovery-${Date.now()}`, txt ?? ''); } catch { /* storage full */ }
    try {
      const prev = parse(localStorage.getItem(BACKUP), starterIds, captainId);
      if (prev) return prev;
    } catch { /* backup unusable too */ }
    return newSave(starterIds, captainId);
  }
}

export function storeSave(s: SaveData): boolean {
  syncAliusOwned(s); // 3.0: the Alius mirrors always follow their originals
  try {
    const prev = localStorage.getItem(KEY);
    if (prev) localStorage.setItem(BACKUP, prev);
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

/** The id stays the pre-rename one, so backups made before and after the InaZurvivors rename import into each other. */
export const exportSave = (s: SaveData) => JSON.stringify({ game: 'inazuma-eleven-survivors', title: 'InaZurvivors', exportedAt: new Date().toISOString(), save: s }, null, 1);

/** Parses an exported backup; throws with a readable message and leaves the current save alone when it is not valid. */
export function importSave(text: string): SaveData {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new Error('El archivo no es JSON válido.'); }
  const o = obj(raw);
  const inner = o?.game === 'inazuma-eleven-survivors' ? o.save : raw;
  if (!isSaveShape(inner)) throw new Error('El archivo no es una copia de InaZurvivors.');
  return migrate(inner, [], null);
}
