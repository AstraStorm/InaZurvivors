/**
 * Gacha banners (Fix 1.11): one machine per era plus a team machine. Every character belongs to exactly ONE era — the
 * earliest it appears in — so nobody is in two era machines. Odds are computed on each machine's own pool so that a
 * specific player of a higher rarity is always rarer than a specific player of the rarity below (a given Mítico is at most
 * half as likely as a given Legendario, a Leyenda half a Mítico); the share taken away from the top falls to Común.
 */
import { ALIUS_EXCLUSIVE } from '../data/alius';
import type { Rarity, RosterEntry } from '../data/manifest';
import { RARITY_ORDER } from '../data/manifest';
import { sagaOf } from '../data/sagas';
import { RARITY_WEIGHTS } from './gacha';
import { tr } from '../i18n/i18n';
import { NAVIDAD_EXCLUSIVE } from './navidad';
import { REYES_EXCLUSIVE } from './reyes';
import { COMMUNITY_BANNER } from './supportVote';

// Fix 1.31: one machine per SAGA (author's request), priced by how likely its stars are; the eras stay for missions
export type BannerId = 'rogue' | 'evento' | 'bluelock' | 'sendokai' | 'gta' | 'comunidad' | 'ff' | 'alius' | 'ffi' | 'go' | 'chrono' | 'galaxy' | 'ares' | 'orion' | 'vr' | 'fichatron' | 'equipo';
export interface BannerDef { id: BannerId; label: string; tagline: string; cost: number; multiCost: number; color: string }

/** cost/multiCost here are the defaults; the real price of a saga machine comes from bannerPrice() */
export const BANNERS: Record<BannerId, BannerDef> = {
  // (autor) se abre al terminar la historia de Inazuma Rogue: Igno y Volt, con fichas normales
  rogue: { id: 'rogue', label: 'Inazuma Rogue', tagline: tr('Igno y Volt, Leyendas que solo salen aquí'), cost: 15, multiCost: 150, color: '#ff8a5a' },
  // (author) the special banner: every exclusive footballer (data/special_players.json) plus Común/Raro/Épico filler
  // (author) InaZurvivors x BlueLock: Nagi and Isagi, the same Fichas de evento (systems/collabEvent.ts)
  bluelock: { id: 'bluelock', label: tr('InaZurvivors x BlueLock'), tagline: tr('Seishiro Nagi y Yoichi Isagi, solo aquí y por tiempo limitado'), cost: 15, multiCost: 150, color: '#2a5ad8' },
  // 2.9 (author): InaZurvivors x Desafío Sendokai, the five Sen-Kuns, the same Fichas de evento (systems/collabEvent.ts)
  sendokai: { id: 'sendokai', label: tr('InaZurvivors x Desafío Sendokai'), tagline: tr('Zak, Cloe, Kiet, Fenzy y Lon, solo aquí y por tiempo limitado'), cost: 15, multiCost: 150, color: '#ff7a1a' },
  // (author) InaZurvivors x GTA VI: Jason and Lucia, the same Fichas de evento (systems/collabEvent.ts)
  gta: { id: 'gta', label: tr('InaZurvivors x GTA VI'), tagline: tr('Jason y Lucia, solo aquí y por tiempo limitado'), cost: 15, multiCost: 150, color: '#ff4fb4' },
  // (author) Banner de la comunidad: the 10 most voted, normal fichas (systems/supportVote.ts COMMUNITY_BANNER)
  comunidad: { id: 'comunidad', label: tr('Banner de la comunidad'), tagline: tr('Los 10 futbolistas más votados por la comunidad'), cost: 30, multiCost: 300, color: '#ffd23f' },
  evento: { id: 'evento', label: tr('Banner de agradecimiento'), tagline: tr('Ataque a los Titanes, Los Siete Pecados Capitales y Axel Encapuchado'), cost: 15, multiCost: 150, color: '#c45aff' },
  ff: { id: 'ff', label: tr('Fútbol Frontier'), tagline: tr('Inazuma Eleven 1'), cost: 10, multiCost: 100, color: '#ff8a2a' },
  alius: { id: 'alius', label: tr('Invasión Alius'), tagline: tr('Inazuma Eleven 2 y el viaje por Japón'), cost: 10, multiCost: 100, color: '#ff4f6a' },
  ffi: { id: 'ffi', label: tr('Mundial FFI'), tagline: tr('Inazuma Eleven 3 y las selecciones'), cost: 10, multiCost: 100, color: '#4f8bff' },
  go: { id: 'go', label: tr('Inazuma Eleven GO'), tagline: tr('Sector Quinto y la Revolución'), cost: 10, multiCost: 100, color: '#4fd0ff' },
  chrono: { id: 'chrono', label: tr('Chrono Stone'), tagline: tr('El Dorado, Protocolo Omega y los Miximax'), cost: 10, multiCost: 100, color: '#b36bff' },
  galaxy: { id: 'galaxy', label: 'Galaxy', tagline: tr('Earth Eleven y el Grand Celesta'), cost: 10, multiCost: 100, color: '#5af0e0' },
  ares: { id: 'ares', label: 'Ares', tagline: tr('Victory Road: Ares no Tenbin'), cost: 10, multiCost: 100, color: '#ffd84a' },
  orion: { id: 'orion', label: 'Orion', tagline: tr('Victory Road: Orion no Kokuin'), cost: 10, multiCost: 100, color: '#ff9ad8' },
  // 2.4 (author): Victory Road's own footballers (data/special_players.json, exclusive «vr»: South Cirrus, Harper, Victorio
  // and adult Mark) with the morralla as filler, paid with normal fichas
  vr: { id: 'vr', label: 'Victory Road', tagline: tr('South Cirrus, Harper Evans, Victorio y Mark Evans Mayor'), cost: 15, multiCost: 150, color: '#3ad6c4' },
  fichatron: { id: 'fichatron', label: tr('Fichatrón'), tagline: tr('Fichajes sueltos de toda la serie'), cost: 5, multiCost: 50, color: '#9aa8c8' },
  equipo: { id: 'equipo', label: tr('Por equipo'), tagline: tr('Elige un equipo: solo sus futbolistas'), cost: 15, multiCost: 150, color: '#7dff9a' },
};
export const BANNER_ORDER: BannerId[] = ['rogue', 'vr', 'comunidad', 'gta', 'sendokai', 'bluelock', 'evento', 'ff', 'alius', 'ffi', 'go', 'chrono', 'galaxy', 'ares', 'orion', 'fichatron', 'equipo'];

const GO = new Set(['GO', 'Chrono Stones', 'Galaxy']);
const VR = new Set(['Ares', 'Orion', 'Victory Road']);

/** The one era a character belongs to: the original games first, then GO, then Victory Road (missions use it). */
export function eraOf(p: Pick<RosterEntry, 'teams'> & { era?: RosterEntry['era'] }): 'original' | 'go' | 'vr' {
  if (p.era) return p.era; // Fix 1.23: the character's first game (wiki); the teams below are only a fallback
  const sagas = p.teams.map(sagaOf);
  if (sagas.some((s) => !GO.has(s) && !VR.has(s) && s !== 'Otros equipos' && s !== 'Selecciones y leyendas')) return 'original';
  if (sagas.some((s) => GO.has(s))) return 'go';
  if (sagas.some((s) => VR.has(s))) return 'vr';
  return 'original';
}

/** saga of the encyclopedia -> its machine, in story order (a character goes to the earliest one).
 *  The saga names are sagaOf()'s Spanish ids, never tr(): translated, they matched nothing and the FF, Alius and FFI
 *  machines came out empty in every language but Spanish (their players fell to the Fichatrón). */
const SAGA_MACHINE: [string, BannerId][] = [['Fútbol Frontier', 'ff'], ['Invasión Alius', 'alius'], ['Viaje por Japón', 'alius'], ['Mundial FFI', 'ffi'],
  ['GO', 'go'], ['Chrono Stones', 'chrono'], ['Galaxy', 'galaxy'], ['Ares', 'ares'], ['Orion', 'orion'], ['Victory Road', 'vr']];
/** Miximax forms (sync-assets isMixi): «+» in the name or ending in « MM» — they come from Chrono Stone */
export const isMixi = (name: string) => /\+| MM$/.test(name);

/** The one saga machine a character comes out of: his earliest story saga; scouts with no story team go to the Fichatrón. */
export function machineOf(p: Pick<RosterEntry, 'teams' | 'name'> & { era?: RosterEntry['era'] }): Exclude<BannerId, 'equipo' | 'rogue' | 'evento' | 'bluelock' | 'sendokai' | 'gta' | 'comunidad'> {
  if (isMixi(p.name)) return 'chrono';
  const sagas = new Set(p.teams.map(sagaOf));
  const hit = SAGA_MACHINE.find(([s]) => sagas.has(s as never));
  if (hit) return hit[1] as Exclude<BannerId, 'equipo' | 'rogue' | 'evento' | 'bluelock' | 'sendokai' | 'gta' | 'comunidad'>;
  if (p.era === 'go') return 'go';
  if (p.era === 'vr') return 'ares';
  return 'fichatron';
}

/** Team machine: only teams with enough players, so a tiny roster can't be farmed for its one star. */
export const TEAM_MIN_PLAYERS = 8;
/**
 * Small machines (a team, Victory Road): highest chance any single player of these rarities may have (%), so a short
 * roster can't hand out its stars; what is trimmed goes to Común and Raro.
 */
/** Fix 1.53 (author): the premium Chrono Stone machine has its own odds, far fewer Raros */
const BANNER_WEIGHTS: Partial<Record<BannerId, Record<Rarity, number>>> = {
  // sus únicas estrellas son dos Leyendas: la parte de Legendario, Mítico y Leyenda que les toca, como los Míticos de las colaboraciones
  rogue: { comun: 50, raro: 33.1, epico: 15.6, legendario: 0, mitico: 0, leyenda: 1.3, alius: 0, superviviente: 0, zombi: 0 },
  chrono: { comun: 0, raro: 55, epico: 30, legendario: 11, mitico: 4, leyenda: 0, alius: 0, superviviente: 0, zombi: 0 },
};

const SMALL_CAP: Partial<Record<BannerId, Partial<Record<Rarity, number>>>> = {
  equipo: { epico: 2.5, legendario: 1.2, mitico: 0.5, leyenda: 0.15 },
  ares: { legendario: 1.2, mitico: 0.5, leyenda: 0.15 },
  orion: { legendario: 1.2, mitico: 0.5, leyenda: 0.15 },
  vr: { legendario: 1.2, mitico: 0.5, leyenda: 0.15 },
  // the Fichatrón is loose scouts: its few stars must not come out every few pulls
  fichatron: { epico: 1, legendario: 0.3, mitico: 0.1, leyenda: 0.05 },
};

/** rarities that fill the special banner around its exclusive stars */
export const EVENT_FILLER: Rarity[] = ['comun', 'raro', 'epico'];
/** (author) 18 of each: Comunes, Raros and Épicos of the original saga, picked by hand (the rest of the roster stays out) */
export const EVENT_FILLER_IDS = [
  1454, 1472, 1467, 1453, 1459, 1495, 1606, 1470, 112, 46, 33, 130, 188, 100, 100437, 100579, 101602, 100465, // Comunes
  1368, 1366, 1364, 45, 155, 1387, 1393, 126, 1458, 1380, 152, 1605, 1401, 1462, 1573, 1481, 1378, 36, // Raros
  1585, 1582, 1586, 1588, 1372, 68, 1367, 148, 1025, 25, 133, 28, 1515, 6, 1399, 1501, 1490, 1373, // Épicos
];

/** (author: «rellénalo con morralla») InaZurvivors x BlueLock's filler: the weakest footballers of the game by stat
 *  average — a few Épicos stay so the ×10's guaranteed Épico never turns into a guaranteed Nagi or Isagi */
export const BLUELOCK_FILLER: Partial<Record<Rarity, number>> = { comun: 30, raro: 20, epico: 8 };
const statAvg = (p: RosterEntry) => (p.stats ? Object.values(p.stats).reduce((a, b) => a + b, 0) / Object.values(p.stats).length : Infinity);
const morrallaCache = new WeakMap<RosterEntry[], RosterEntry[]>();
export function bluelockFiller(roster: RosterEntry[]): RosterEntry[] {
  const hit = morrallaCache.get(roster);
  if (hit) return hit;
  const out = Object.entries(BLUELOCK_FILLER).flatMap(([r, n]) => roster.filter((p) => !p.exclusive && p.rarity === r && p.stats)
    .sort((a, b) => statAvg(a) - statAvg(b) || a.id - b.id).slice(0, n));
  morrallaCache.set(roster, out);
  return out;
}

export function bannerPool(roster: RosterEntry[], banner: BannerId, team?: string): RosterEntry[] {
  // pre-2.0: «road» exclusives (Jaden Evans) come only from Road to Fútbol Frontier, never from a machine
  // 2.02: «proximamente» footballers can't be got anywhere yet; 2.1: «pase» ones only from the season pass
  if (banner === 'evento') return roster.filter((p) => (p.exclusive && p.exclusive !== 'road' && p.exclusive !== 'bluelock' && p.exclusive !== 'sendokai' && p.exclusive !== 'proximamente' && p.exclusive !== 'pase' && p.exclusive !== 'vr' && p.exclusive !== 'vinculo' && p.exclusive !== ALIUS_EXCLUSIVE && p.exclusive !== NAVIDAD_EXCLUSIVE && p.exclusive !== REYES_EXCLUSIVE && p.exclusive !== 'gta' && p.exclusive !== 'rogue') || (EVENT_FILLER_IDS.includes(p.id) && EVENT_FILLER.includes(p.rarity)));
  // (author) InaZurvivors x BlueLock: its two footballers and the morralla
  if (banner === 'bluelock') return [...roster.filter((p) => p.exclusive === 'bluelock'), ...bluelockFiller(roster)];
  // 2.9: InaZurvivors x Desafío Sendokai, the same way
  if (banner === 'sendokai') return [...roster.filter((p) => p.exclusive === 'sendokai'), ...bluelockFiller(roster)];
  if (banner === 'gta') return [...roster.filter((p) => p.exclusive === 'gta'), ...bluelockFiller(roster)];
  if (banner === 'rogue') return [...roster.filter((p) => p.exclusive === 'rogue' && p.rarity === 'leyenda'), ...bluelockFiller(roster)];
  // the 10 most voted (any machine, event ones included) and the same filler as the collabs
  if (banner === 'comunidad') { const voted = COMMUNITY_BANNER.players.map((id) => roster.find((p) => p.id === id)).filter((p): p is RosterEntry => !!p); return [...voted, ...bluelockFiller(roster).filter((p) => !voted.includes(p))]; }
  // 3.4 (author): Victory Road's own footballers (exclusive «vr») and the same filler as the collabs
  if (banner === 'vr') return [...roster.filter((p) => p.exclusive === 'vr'), ...bluelockFiller(roster)];
  // special footballers (data/special_players.json) only come out of their own banner
  roster = roster.filter((p) => !p.exclusive);
  if (banner === 'equipo') return team ? roster.filter((p) => p.teams.includes(team)) : [];
  return roster.filter((p) => machineOf(p) === banner);
}

export function teamChoices(roster: RosterEntry[], mainTeams: string[]): { team: string; size: number }[] {
  return mainTeams.map((t) => ({ team: t, size: roster.filter((p) => p.teams.includes(t)).length }))
    .filter((x) => x.size >= TEAM_MIN_PLAYERS).sort((a, b) => a.team.localeCompare(b.team));
}

/**
 * Fix 1.31: round, easy prices by what a machine holds, as the author asked — the more Míticos, the dearer:
 *   no Legendario or better: 5 fichas · no Mítico: 10 · 1 to 5 Míticos (or a Leyenda): 15 · 6 or more Míticos: 20.
 * The Fichatrón (loose scouts) is always 5 and a team 15. The ×10 is always ten times the single pull.
 * Fix 1.53 (author): Chrono Stone is the premium machine, 100 a pull and 1000 the ×10.
 */
export const CHRONO_PRICE = 100;
export function bannerPrice(pool: RosterEntry[], banner: BannerId): { cost: number; multiCost: number; mythics: number } {
  const n = (r: Rarity) => pool.filter((p) => p.rarity === r).length;
  const mythics = n('mitico'), stars = n('legendario') + mythics + n('leyenda');
  // (author) the Banner de agradecimiento: 15 / 150 Fichas de evento
  const cost = banner === 'evento' || banner === 'bluelock' || banner === 'sendokai' || banner === 'gta' || banner === 'rogue' || banner === 'comunidad' ? BANNERS[banner].cost : banner === 'fichatron' ? 5 : banner === 'equipo' ? 15 : banner === 'chrono' ? CHRONO_PRICE
    : !stars ? 5 : mythics >= 6 ? 20 : mythics || n('leyenda') ? 15 : 10;
  return { cost, multiCost: cost * 10, mythics };
}

/**
 * Percent chance of each rarity on this pool. Empty rarities pass their share down; then, from Legendario up, each
 * rarity is trimmed so its per-player chance is at most half the per-player chance of the rarity below; on the team
 * machine the top rarities are also capped per player. Everything trimmed goes to Común (or the lowest non-empty rarity).
 */
/**
 * (author: «que los banners destacados den más probabilidad de mejores jugadores») the saga machine in the spotlight
 * changes every day (UTC day, by the server's clock); that day its good rarities are likelier: Épico ×1.25, Legendario,
 * Mítico and Leyenda ×1.6. What they gain comes out of Común (then Raro), so the odds still add up to 100%.
 */
export const FEATURED_MACHINES: BannerId[] = ['ff', 'alius', 'ffi', 'go', 'chrono', 'galaxy', 'ares', 'orion'];
export const FEATURED_BOOST: Partial<Record<Rarity, number>> = { epico: 1.25, legendario: 1.6, mitico: 1.6, leyenda: 1.6 };
export const featuredMachine = (now: number | Date): BannerId => FEATURED_MACHINES[Math.floor(+now / 86_400_000) % FEATURED_MACHINES.length];
function boostOdds(out: Record<Rarity, number>): Record<Rarity, number> {
  const res = { ...out };
  let extra = 0;
  for (const [r, m] of Object.entries(FEATURED_BOOST) as [Rarity, number][]) { const add = res[r] * (m - 1); res[r] += add; extra += add; }
  for (const r of ['comun', 'raro'] as Rarity[]) { const take = Math.min(res[r], extra); res[r] -= take; extra -= take; }
  if (extra > 0) { const tot = RARITY_ORDER.reduce((a, r) => a + res[r], 0); for (const r of RARITY_ORDER) res[r] *= 100 / tot; } // a machine with almost no Comunes/Raros
  return res;
}

export function rarityOdds(pool: RosterEntry[], banner: BannerId = 'ff', featuredToday = false): Record<Rarity, number> {
  if (featuredToday) return boostOdds(rarityOdds(pool, banner));
  const count = Object.fromEntries(RARITY_ORDER.map((r) => [r, pool.filter((p) => p.rarity === r).length])) as Record<Rarity, number>;
  const out = Object.fromEntries(RARITY_ORDER.map((r) => [r, 0])) as Record<Rarity, number>;
  const at = (i: number) => RARITY_ORDER[i];
  // an empty rarity hands its share to the nearest rarity that has players, lower first (never wrapping to the top)
  for (let i = 0; i < RARITY_ORDER.length; i++) {
    let to: Rarity | undefined;
    for (let d = 0; d < RARITY_ORDER.length && !to; d++) to = [at(i - d), at(i + d)].find((x) => x && count[x]);
    if (to) out[to] += (BANNER_WEIGHTS[banner] ?? RARITY_WEIGHTS)[at(i)];
  }
  // low rarities with very few players (one Común in the GO machine) can't each be far likelier than the rarity above:
  // at most 3x a player of the next rarity up; the excess moves up
  const low: Rarity[] = ['comun', 'raro', 'epico'];
  for (const r of low) {
    if (!count[r]) continue;
    const up = RARITY_ORDER.slice(RARITY_ORDER.indexOf(r) + 1).find((x) => count[x]);
    if (!up) continue;
    const cap = (out[up] / count[up]) * 3 * count[r];
    if (out[r] > cap) { out[up] += out[r] - cap; out[r] = cap; }
  }
  let spare = 0;
  const caps = SMALL_CAP[banner] ?? {};
  for (const r of ['epico', 'legendario', 'mitico', 'leyenda'] as Rarity[]) {
    if (!count[r]) continue;
    const below = RARITY_ORDER.slice(0, RARITY_ORDER.indexOf(r)).reverse().find((x) => count[x]);
    let per = out[r] / count[r];
    if (below && (r === 'mitico' || r === 'leyenda')) per = Math.min(per, (out[below] / count[below]) * 0.5);
    if (caps[r] !== undefined) per = Math.min(per, caps[r]!);
    const keep = per * count[r];
    spare += out[r] - keep;
    out[r] = keep;
  }
  // what the top rarities gave up goes to Común and Raro (Épico too on the big machines), in proportion to their share
  const base = (caps.epico !== undefined ? low.slice(0, 2) : low).filter((r) => count[r]);
  const sum = base.reduce((a, r) => a + out[r], 0);
  for (const r of base) out[r] += sum ? spare * out[r] / sum : spare / base.length;
  return out;
}

/** Percent chance of one specific player of each rarity on this pool. */
export function perPlayerOdds(pool: RosterEntry[], banner: BannerId = 'ff', featuredToday = false): Record<Rarity, number> {
  const odds = rarityOdds(pool, banner, featuredToday);
  return Object.fromEntries(RARITY_ORDER.map((r) => {
    const n = pool.filter((p) => p.rarity === r).length;
    return [r, n ? odds[r] / n : 0];
  })) as Record<Rarity, number>;
}

/** Picks a rarity with these odds (percent). */
export function rollWith(odds: Record<Rarity, number>, rng: () => number, minRarity?: Rarity): Rarity {
  const allowed = RARITY_ORDER.filter((r) => odds[r] > 0 && (!minRarity || RARITY_ORDER.indexOf(r) >= RARITY_ORDER.indexOf(minRarity)));
  const total = allowed.reduce((a, r) => a + odds[r], 0);
  let x = rng() * total;
  for (const r of allowed) { x -= odds[r]; if (x < 0) return r; }
  return allowed[allowed.length - 1] ?? 'comun';
}

/** Players shown on the banner: the rarest of its pool. */
export const featured = (pool: RosterEntry[], n = 4) =>
  [...pool].sort((a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)).slice(0, n);
