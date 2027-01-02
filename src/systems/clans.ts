/**
 * 1.93 (author): clans. The server keeps the clans, the Juegos del Clan points and the weekly ranking
 * (migration 20261108000000_clans.sql); this file has what the game shows and grants: prizes, missions, the clan items
 * that drop in the Juegos del Clan and the weekly clan shop that spends them.
 */
import type { Rarity, RosterEntry } from '../data/manifest';
import type { SaveData } from './save';
import { tr } from '../i18n/i18n';

export const CLAN_COST = 15000;
export const CLAN_MAX = 30; // (author) 4.02: was 20; the server too (20270102000200_clan_30.sql)
export const CLAN_RUNS_PER_DAY = 1; // (author) was 3; the server limits it too (20261110000000_rank_z.sql)
export const CLAN_ROLE_LABEL = { lider: 'Líder', oficial: 'Oficial', miembro: 'Miembro' } as const;
export const CLAN_MAP = 'clan';
/** (author) with 1 clan match a day it pays like a normal match (it was half when there were 3) */
export const CLAN_REWARD_MULT = 1;

export type ClanTier = 'top1' | 'top3' | 'top8' | 'resto';
/** weekly prizes (author: «muchas más monedas, lo más alto 600k») (the server records coins and fichas for the save's economy cap: same numbers in clan_prize) */
export const CLAN_PRIZES: Record<ClanTier, { label: string; coins: number; tokens: number; /** author: Fichas EG */ eg: number; players: { n: number; odds: Partial<Record<Rarity, number>>; label: string }[] }> = {
  top1: { label: tr('TOP 1'), coins: 600000, tokens: 500, eg: 12, players: [{ n: 2, odds: { mitico: 85, leyenda: 15 }, label: tr('Mítico o más') }] },
  top3: { label: tr('TOP 3'), coins: 300000, tokens: 300, eg: 8, players: [{ n: 2, odds: { legendario: 85, mitico: 13, leyenda: 2 }, label: tr('Legendario o más') }] },
  top8: { label: tr('TOP 8'), coins: 150000, tokens: 300, eg: 5, players: [{ n: 1, odds: { legendario: 85, mitico: 13, leyenda: 2 }, label: tr('Legendario o más') }, { n: 2, odds: { epico: 85, legendario: 13, mitico: 2 }, label: tr('Épico o más') }] },
  resto: { label: tr('Resto'), coins: 60000, tokens: 100, eg: 2, players: [{ n: 1, odds: { epico: 85, legendario: 13, mitico: 2 }, label: tr('Épico o más') }] },
};
export const tierOfPos = (pos: number): ClanTier => (pos === 1 ? 'top1' : pos <= 3 ? 'top3' : pos <= 8 ? 'top8' : 'resto');

/** weekly missions (goals and rewards come from the server; these are the texts) */
export const CLAN_MISSION_TEXT: Record<string, string> = {
  partidas: tr('Jugad partidas de los Juegos del Clan'),
  victorias: tr('Ganad partidas de los Juegos del Clan'),
  rivales: tr('Derrotad rivales entre todos'),
  puntos: tr('Sumad puntos esta semana'),
  todos: tr('Que todo el clan juegue al menos una vez (3 miembros o más)'),
  constancia: tr('Jugad en 5 días distintos de la semana'),
  ganadores: tr('Que 3 miembros distintos ganen su partida'),
};

/** 4.01 (author: «un aliciente para jugar al modo del clan»): the Camino semanal: a prize for the player's OWN clan matches of the
 *  week (1 a day, any days, back to zero on Mondays). Coins and fichas: same numbers as clan_path_def in the server */
export const CLAN_PATH: { step: number; coins: number; tokens: number; eg: number; player?: { odds: Partial<Record<Rarity, number>>; label: string } }[] = [
  { step: 1, coins: 10000, tokens: 100, eg: 0 },
  { step: 3, coins: 30000, tokens: 200, eg: 2 },
  { step: 5, coins: 60000, tokens: 300, eg: 3, player: { odds: { legendario: 85, mitico: 13, leyenda: 2 }, label: tr('Legendario o más') } },
];
export interface ClanPathState { runs: number; claimed: number[] }
/** the steps ready to collect */
export const clanPathDue = (s: ClanPathState | null) => (s ? CLAN_PATH.filter((x) => s.runs >= x.step && !s.claimed.includes(x.step)) : []);
/** the next step still to reach (null = all of them done) */
export const clanPathNext = (s: ClanPathState | null) => (s ? CLAN_PATH.find((x) => s.runs < x.step) ?? null : null);

// ---- clan items: ROM objects (icon codes of the items atlas) that drop only in the Juegos del Clan
export type ClanItemId = 'pinchito' | 'galletas' | 'nectar' | 'chapa' | 'artefacto';
export const CLAN_ITEMS: { id: ClanItemId; name: string; icon: number; rarity: Rarity; weight: number }[] = [
  { id: 'pinchito', name: tr('Pinchito supremo'), icon: 305, rarity: 'comun', weight: 45 },
  { id: 'galletas', name: tr('Galletas de ciervo'), icon: 1110, rarity: 'raro', weight: 30 },
  { id: 'nectar', name: 'Néctar', icon: 1217, rarity: 'epico', weight: 15 },
  { id: 'chapa', name: tr('Chapa vieja'), icon: 1121, rarity: 'legendario', weight: 8 },
  { id: 'artefacto', name: tr('Artefacto raro'), icon: 1213, rarity: 'mitico', weight: 2 },
];
export const CLAN_ITEM_BY_ID = new Map(CLAN_ITEMS.map((x) => [x.id, x]));
export type ClanBag = Partial<Record<ClanItemId, number>>;

/** what a clan match drops: one item per 60 rivals, 3 more for winning, more for a harder rank (at most 20) */
export function clanDrops(r: { kills: number; victory: boolean; rank?: string }, rng: () => number, upg: { botin?: number; suerte?: number } = {}): ClanBag {
  const rankBonus = ({ C: 0, B: 1, A: 2, S: 3, X: 5, Z: 8 } as Record<string, number>)[r.rank ?? 'C'] ?? 0;
  // (author) 1 match a day: three times the items of a match (they were made for 3 a day)
  const base = Math.min(60, 3 * (Math.floor(Math.max(0, r.kills) / 60) + (r.victory ? 3 : 0) + rankBonus));
  // the Botín upgrade: more items on top of the 60 (the cap stays for the base)
  const n = Math.round(base * (1 + 0.1 * (upg.botin ?? 0)));
  const out: ClanBag = {};
  // the Suerte upgrade: the Épico and better weigh more
  const w = (c: (typeof CLAN_ITEMS)[number]) => c.weight * (c.rarity === 'comun' || c.rarity === 'raro' ? 1 : 1 + 0.25 * (upg.suerte ?? 0));
  const total = CLAN_ITEMS.reduce((a, x) => a + w(x), 0);
  for (let i = 0; i < n; i++) {
    let x = rng() * total;
    const it = CLAN_ITEMS.find((c) => (x -= w(c)) < 0) ?? CLAN_ITEMS[0];
    out[it.id] = (out[it.id] ?? 0) + 1;
  }
  return out;
}
export function addBag(save: SaveData, bag: ClanBag) {
  const own = (save.clanItems ??= {});
  for (const [k, v] of Object.entries(bag)) own[k as ClanItemId] = Math.max(0, (own[k as ClanItemId] ?? 0) + (v ?? 0));
}
export const canPay = (save: SaveData, cost: ClanBag) => Object.entries(cost).every(([k, v]) => (save.clanItems?.[k as ClanItemId] ?? 0) >= (v ?? 0));

// ---- weekly clan shop (Monday 00:00 Madrid, like the clan week)
/** the Monday (YYYY-MM-DD, Madrid) of the week of this moment */
export function clanWeekKey(now: Date): string {
  const madrid = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
  const day = (madrid.getDay() + 6) % 7; // Monday 0
  madrid.setDate(madrid.getDate() - day);
  return `${madrid.getFullYear()}-${String(madrid.getMonth() + 1).padStart(2, '0')}-${String(madrid.getDate()).padStart(2, '0')}`;
}
/** milliseconds until the next Monday 00:00 in Madrid */
export function clanWeekLeftMs(now: Date): number {
  const madrid = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
  const next = new Date(madrid); next.setHours(24 * (7 - ((madrid.getDay() + 6) % 7)), 0, 0, 0);
  return next.getTime() - madrid.getTime();
}

export type ClanOffer =
  | { id: string; kind: 'monedas'; coins: number; cost: ClanBag; stock: number }
  | { id: string; kind: 'fichas'; tokens: number; cost: ClanBag; stock: number }
  | { id: string; kind: 'eg'; egTokens: number; cost: ClanBag; stock: number }
  | { id: string; kind: 'pennant'; pennant: string; cost: ClanBag; stock: number }
  | { id: string; kind: 'jugador'; odds: Partial<Record<Rarity, number>>; label: string; rarity: Rarity; cost: ClanBag; stock: number }
  | { id: string; kind: 'alius'; stones: number; cost: ClanBag; stock: number }
  | { id: string; kind: 'train'; train: number; cost: ClanBag; stock: number }
  | { id: string; kind: 'despertar'; awaken: number; cost: ClanBag; stock: number }
  | { id: string; kind: 'cambio'; give: ClanBag; cost: ClanBag; stock: number };

/**
 * 1.94 (author: «each week I'll tell you»): the clan-exclusive banners and frames (data/pennants.ts, source 'clan') on sale
 * each week, by its Monday (clanWeekKey). A week not listed sells CLAN_SHOP_DEFAULT.
 */
export const CLAN_SHOP_WEEKS: Record<string, string[]> = {
  '2026-11-02': ['marco-cerezo'],
};
export const CLAN_SHOP_DEFAULT: string[] = ['marco-cerezo', 'clan-cerezo', 'clan-fortaleza', 'marco-fortaleza'];
export const clanShopPennants = (week: string) => CLAN_SHOP_WEEKS[week] ?? CLAN_SHOP_DEFAULT;
/** author: a Ficha EG in the clan shop, at most CLAN_EG_STOCK a week */
export const CLAN_EG_STOCK = 6;
export const CLAN_EG_COST: ClanBag = { nectar: 2, chapa: 1 };
/** what they cost: a frame a little more than a banner */
const PENNANT_COST = { banner: { chapa: 2, nectar: 3 }, marco: { chapa: 3, nectar: 2 } };

function seeded(key: string) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
/** 3.2 (author: «añade un montón de cosas a la tienda del clan, como piedras Alius también, pero caras»): Piedras Alius
 *  (one a purchase, CLAN_ALIUS_STOCK a week: the server's save cap lets a few through between two writes), Fichas de
 *  entrenamiento, Monedas de Despertar, more coin bags and exchanges of common items for better ones */
export const CLAN_ALIUS_STOCK = 3;
export const CLAN_ALIUS_COST: ClanBag = { artefacto: 1, chapa: 3, nectar: 4 };
export function clanShop(week: string, almacen = 0): ClanOffer[] {
  const rng = seeded(`clan-shop-${week}`);
  const pick = <T,>(a: T[]) => a[Math.floor(rng() * a.length)];
  // the Almacén upgrade: more stock of the plain offers (coins, fichas, training)
  const more = (n: number) => n + almacen;
  return [
    { id: 'monedas-s', kind: 'monedas', coins: pick([5000, 6000, 7500]), cost: { pinchito: 6 }, stock: more(3) },
    { id: 'monedas-l', kind: 'monedas', coins: pick([15000, 20000]), cost: { galletas: 6, pinchito: 4 }, stock: more(2) },
    { id: 'monedas-xl', kind: 'monedas', coins: 15000, cost: { nectar: 4, galletas: 4 }, stock: more(2) },
    { id: 'fichas', kind: 'fichas', tokens: 100, cost: { galletas: 8, nectar: 3 }, stock: more(2) },
    { id: 'fichas-s', kind: 'fichas', tokens: 30, cost: { pinchito: 8, galletas: 2 }, stock: more(3) },
    { id: 'train', kind: 'train', train: pick([2, 3]), cost: { galletas: 5, pinchito: 5 }, stock: more(3) },
    { id: 'alius', kind: 'alius', stones: 1, cost: CLAN_ALIUS_COST, stock: CLAN_ALIUS_STOCK },
    { id: 'despertar', kind: 'despertar', awaken: 1, cost: { artefacto: 3, chapa: 5, nectar: 6 }, stock: 1 },
    // exchanges: the commons, which pile up, turned into the rarer ones
    { id: 'cambio-nectar', kind: 'cambio', give: { nectar: 1 }, cost: { pinchito: 10, galletas: 3 }, stock: 5 },
    { id: 'cambio-chapa', kind: 'cambio', give: { chapa: 1 }, cost: { galletas: 8, nectar: 3 }, stock: 3 },
    // author: Fichas EG, one per purchase, 6 a week at most
    { id: 'eg', kind: 'eg', egTokens: 1, cost: CLAN_EG_COST, stock: CLAN_EG_STOCK },
    ...clanShopPennants(week).map((id): ClanOffer => ({ id: `pn-${id}`, kind: 'pennant', pennant: id, cost: id.startsWith('marco-') ? PENNANT_COST.marco : PENNANT_COST.banner, stock: 1 })),
    { id: 'epico', kind: 'jugador', rarity: 'epico', label: tr('Épico o más'), odds: { epico: 90, legendario: 9, mitico: 1 }, cost: { pinchito: 10, galletas: 5 }, stock: 2 },
    { id: 'legendario', kind: 'jugador', rarity: 'legendario', label: tr('Legendario o más'), odds: { legendario: 90, mitico: 9, leyenda: 1 }, cost: { nectar: 5, chapa: 2 }, stock: 1 },
    { id: 'mitico', kind: 'jugador', rarity: 'mitico', label: tr('Mítico o más'), odds: { mitico: 92, leyenda: 8 }, cost: { artefacto: 2, chapa: 3 }, stock: 1 },
    { id: 'leyenda', kind: 'jugador', rarity: 'leyenda', label: tr('Leyenda'), odds: { leyenda: 100 }, cost: { artefacto: 6, chapa: 8, nectar: 10 }, stock: 1 },
  ];
}
/** how many of an offer were bought this week (the counter starts over with each new week) */
export function boughtThisWeek(save: SaveData, week: string, id: string) {
  return save.clanShop?.week === week ? save.clanShop.bought[id] ?? 0 : 0;
}
export function recordBuy(save: SaveData, week: string, id: string) {
  if (save.clanShop?.week !== week) save.clanShop = { week, bought: {} };
  save.clanShop!.bought[id] = (save.clanShop!.bought[id] ?? 0) + 1;
}
export function payBag(save: SaveData, cost: ClanBag) {
  for (const [k, v] of Object.entries(cost)) save.clanItems![k as ClanItemId] = (save.clanItems![k as ClanItemId] ?? 0) - (v ?? 0);
}

// ---- 3.2 (author: «mejora todo el funcionamiento del clan, añade mejoras»): the Mejoras del clan. Each member buys
// his own with the clan items; they stay with him (in his save) and work in his Juegos del Clan and the clan shop.
export type ClanUpgId = 'botin' | 'suerte' | 'almacen' | 'premio';
export interface ClanUpgDef { id: ClanUpgId; name: string; icon: number; max: number; text: (lv: number) => string; cost: (lv: number) => ClanBag }
export const CLAN_UPGRADES: ClanUpgDef[] = [
  { id: 'botin', name: tr('Botín'), icon: 305, max: 5, text: (lv) => tr('+{p} % de objetos en los Juegos del Clan', { p: lv * 10 }),
    cost: (lv) => ({ pinchito: 8 + lv * 6, galletas: 3 + lv * 3, ...(lv >= 3 ? { nectar: lv } : {}) }) },
  { id: 'suerte', name: tr('Suerte'), icon: 1217, max: 4, text: (lv) => tr('Los objetos Épicos o mejores caen un {p} % más', { p: lv * 25 }),
    cost: (lv) => ({ galletas: 6 + lv * 4, nectar: 2 + lv * 2, ...(lv >= 2 ? { chapa: lv - 1 } : {}) }) },
  { id: 'almacen', name: tr('Almacén'), icon: 1110, max: 3, text: (lv) => tr('+{n} de existencias en monedas, fichas y entrenamiento de la tienda', { n: lv }),
    cost: (lv) => ({ galletas: 10 + lv * 5, nectar: 3 + lv * 3, chapa: 1 + lv }) },
  { id: 'premio', name: tr('Premio'), icon: 1121, max: 5, text: (lv) => tr('+{p} % de monedas y fichas en los Juegos del Clan', { p: lv * 5 }),
    cost: (lv) => ({ pinchito: 10 + lv * 6, nectar: 2 + lv * 2, ...(lv >= 2 ? { chapa: lv } : {}), ...(lv >= 4 ? { artefacto: 1 } : {}) }) },
];
export const CLAN_UPG_BY_ID = new Map(CLAN_UPGRADES.map((u) => [u.id, u]));
export const clanUpg = (save: SaveData, id: ClanUpgId) => Math.max(0, Math.min(CLAN_UPG_BY_ID.get(id)!.max, Math.floor(save.clanUpg?.[id] ?? 0)));
/** buys the next level; false when it is at the top or the items are short */
export function buyClanUpg(save: SaveData, id: ClanUpgId): boolean {
  const d = CLAN_UPG_BY_ID.get(id)!, lv = clanUpg(save, id);
  if (lv >= d.max) return false;
  const cost = d.cost(lv);
  if (!canPay(save, cost)) return false;
  payBag(save, cost);
  (save.clanUpg ??= {})[id] = lv + 1;
  return true;
}

// ---- names (the server decides; this only spares a round trip for the obvious cases)
export const CLAN_NAME_RE = /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ _.-]{3,20}$/;
export function clanNameProblem(name: string): string | null {
  const n = name.trim().replace(/\s+/g, ' ');
  if (!CLAN_NAME_RE.test(n) || !/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(n)) return tr('De 3 a 20 letras, números, espacios, puntos o guiones');
  return null;
}
export const CLAN_ERRORS: Record<string, string> = {
  invalid_clan_name: tr('Nombre no válido: de 3 a 20 letras, números, espacios, puntos o guiones.'),
  banned_clan_name: tr('Ese nombre no está permitido. Elige otro.'),
  clan_name_taken: tr('Ya hay un clan con ese nombre.'),
  already_in_clan: tr('Ya estás en un clan.'),
  clan_full: tr('Ese clan está lleno (30 miembros).'),
  clan_not_found: tr('Ese clan ya no existe.'),
  not_leader: tr('Tu rango en el clan no permite hacer eso.'),
  no_username: tr('Reserva tu nombre en Perfil antes de entrar en un clan.'),
  clan_daily_limit: tr('Ya has jugado tu partida del clan de hoy: vuelve mañana.'),
  not_in_clan: tr('No estás en ningún clan.'),
  play_first: tr('Juega al menos una partida del clan esta semana para cobrar las misiones.'),
  mission_not_done: tr('Esa misión aún no está completa.'),
  already_claimed: tr('Ya cobraste esa misión.'),
  too_many_requests: tr('Ya tienes 3 solicitudes pendientes: cancela alguna.'),
  invalid_role: tr('Rango no válido.'),
};
export const clanError = (m: string) => Object.entries(CLAN_ERRORS).find(([k]) => m.includes(k))?.[1] ?? tr('No se pudo hacer ahora. Prueba otra vez.');

/** a random footballer for a clan prize or shop offer (never exclusives) */
export function clanPlayer(roster: RosterEntry[], odds: Partial<Record<Rarity, number>>, rng: () => number): RosterEntry | null {
  const pool = (r: Rarity) => roster.filter((p) => p.rarity === r && !p.exclusive);
  const open = (Object.entries(odds) as [Rarity, number][]).filter(([r]) => pool(r).length);
  if (!open.length) return null;
  let x = rng() * open.reduce((a, [, w]) => a + w, 0), rarity = open[0][0];
  for (const [r, w] of open) { rarity = r; if ((x -= w) < 0) break; }
  const list = pool(rarity);
  return list[Math.floor(rng() * list.length)] ?? null;
}
