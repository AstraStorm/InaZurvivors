/**
 * (author: «mucha gente pregunta: un buscador de jugadores que te dicen en qué gacha sale») where a footballer can be got
 * right now: the open machines whose pool holds him (with his real chance), the shop, the pass, the Road... Everything
 * comes from the machines' own pools, so a new banner or a moved footballer shows up here by itself.
 */
import { ALIUS_EXCLUSIVE } from '../data/alius';
import type { RosterEntry } from '../data/manifest';
import { BANNER_ORDER, bannerPool, bannerPrice, featuredMachine, perPlayerOdds, teamChoices, type BannerId } from './banners';
import { PRICE } from './dailyShop';
import { reyesGiftDue, reyesGiftOpen } from './reyesGift';
import { ROAD_PRIZE_ID } from './road';
import { activeSeason } from './seasonPass';

export interface WhereMachine { banner: BannerId; team?: string; /** % of him in one pull */ odds: number; cost: number; hot: boolean }
export interface Where {
  machines: WhereMachine[];
  /** closed machines he was a star of (only for the exclusive ones with no other way today) */
  past: BannerId[];
  /** price in the coin shop, where he may show up some day */
  shop: number | null;
  pass: boolean; road: boolean; altar: boolean; kings: boolean;
  /** su máquina se abre al terminar la historia de Inazuma Rogue */ rogue: boolean;
}

/** A finder over this roster: the pools are built once, so typing stays quick. */
export function whereFinder(roster: RosterEntry[], mainTeams: string[], open: (b: BannerId) => boolean, now: number) {
  const hotNow = featuredMachine(now);
  const cache = new Map<string, { ids: Set<number>; odds: ReturnType<typeof perPlayerOdds>; cost: number }>();
  const machine = (b: BannerId, team?: string) => {
    const key = `${b}|${team ?? ''}`;
    let m = cache.get(key);
    if (!m) {
      const pool = bannerPool(roster, b, team);
      m = { ids: new Set(pool.map((p) => p.id)), odds: perPlayerOdds(pool, b, hotNow === b), cost: bannerPrice(pool, b).cost };
      cache.set(key, m);
    }
    return m;
  };
  const teams = new Set(teamChoices(roster, mainTeams).map((t) => t.team));
  return (p: RosterEntry): Where => {
    const machines: WhereMachine[] = [];
    const add = (b: BannerId, team?: string) => {
      const m = machine(b, team);
      if (m.ids.has(p.id) && m.odds[p.rarity] > 0) machines.push({ banner: b, team, odds: m.odds[p.rarity], cost: m.cost, hot: hotNow === b });
    };
    for (const b of BANNER_ORDER) if (b !== 'equipo' && open(b)) add(b);
    if (!p.exclusive) for (const t of p.teams) if (teams.has(t)) add('equipo', t);
    const season = activeSeason(now);
    const w: Where = {
      machines, past: [],
      shop: !p.exclusive && PRICE[p.rarity] > 0 ? PRICE[p.rarity] : null,
      pass: !!season && [...season.normal, ...season.premium].some((r) => r.kind === 'jugador' && r.id === p.id),
      road: p.id === ROAD_PRIZE_ID,
      altar: p.exclusive === ALIUS_EXCLUSIVE,
      kings: reyesGiftOpen(now) && reyesGiftDue(now).includes(p.id),
      rogue: !open('rogue') && machine('rogue').ids.has(p.id) && p.exclusive === 'rogue',
    };
    if (p.exclusive && !machines.length && !w.pass && !w.road && !w.altar && !w.kings && !w.rogue)
      w.past = BANNER_ORDER.filter((b) => b !== 'equipo' && !open(b) && machine(b).ids.has(p.id));
    return w;
  };
}
