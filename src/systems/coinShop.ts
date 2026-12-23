/**
 * (author: «añade en la tienda cosas que se puedan comprar con las monedas y darles más usos») the coin counter of the
 * Tienda, beside the footballers, the pass key and the banners:
 *   - Intercambio semanal: fichas de Fichaje, de entrenamiento and EG for coins, a few a week (renews on Monday, like
 *     the weekly missions). None of these has a ceiling in the cloud except the fichas de Fichaje, and theirs
 *     (economy_cap_base: +2.000 + 1.000 an hour) is far above 50 a week. Piedras Alius are NOT sold: their cloud ceiling
 *     (alius_cap) would take them back.
 *   - Para tu próxima partida: one-use boosts kept in stock and spent by themselves at the start of the next plain match
 *     (not training, co-op, Road, clan or New Year matches), one of each kind per match, each one can be paused.
 *   - Renovar ofertas del día: a new roll of today's footballers (dailyShop.ts rerollDaily).
 */
import { tr } from '../i18n/i18n';
import { weekKey } from './missions';
import type { SaveData } from './save';

export type ExchangeId = 'fichas' | 'entreno' | 'eg';
export type BoostId = 'revivir' | 'mejora' | 'amuleto';

export interface ExchangeItem { id: ExchangeId; label: string; desc: string; price: number; perWeek: number; give: number }
export const EXCHANGE: ExchangeItem[] = [
  { id: 'fichas', label: tr('10 Fichas de Fichaje'), desc: tr('Una tirada en la máquina de cápsulas.'), price: 3000, perWeek: 5, give: 10 },
  { id: 'entreno', label: tr('3 fichas de entrenamiento'), desc: tr('3 puntos de estadística para quien elijas.'), price: 4000, perWeek: 3, give: 3 },
  { id: 'eg', label: tr('1 Ficha EG'), desc: tr('Para despertar y subir Espíritus Guerreros.'), price: 12000, perWeek: 2, give: 1 },
];

export interface BoostItem { id: BoostId; label: string; desc: string; price: number }
/** most of one kind kept in stock */
export const BOOST_STOCK_MAX = 5;
/** the Amuleto: extra share of the match's coins */
export const AMULET_BONUS = 0.5;
export const BOOSTS: BoostItem[] = [
  { id: 'revivir', label: tr('Revivir de reserva'), desc: tr('Empiezas la partida con una carga de Revivir.'), price: 2500 },
  { id: 'mejora', label: tr('Cofre de técnica inicial'), desc: tr('Una elección de mejora gratis nada más empezar.'), price: 1500 },
  { id: 'amuleto', label: tr('Amuleto de la fortuna'), desc: tr('+50 % de monedas en esa partida.'), price: 1500 },
];

/** today's footballers rolled again: the n-th renewal of the day costs this, at most REROLL_MAX a day */
export const REROLL_MAX = 3;
export const rerollCost = (n: number) => 1000 * (n + 1);

export interface CoinShopSave { week: string; bought: Partial<Record<ExchangeId, number>>; stock: Partial<Record<BoostId, number>>; off?: BoostId[] }

const state = (s: SaveData, now: Date): CoinShopSave => {
  const wk = weekKey(now);
  const cs = (s.coinShop ??= { week: wk, bought: {}, stock: {} });
  if (cs.week !== wk) { cs.week = wk; cs.bought = {}; }
  return cs;
};

export const exchangeLeft = (s: SaveData, id: ExchangeId, now: Date) => {
  const it = EXCHANGE.find((x) => x.id === id);
  return it ? Math.max(0, it.perWeek - ((s.coinShop?.week === weekKey(now) ? s.coinShop.bought[id] : 0) ?? 0)) : 0;
};

export function buyExchange(s: SaveData, id: ExchangeId, now: Date): boolean {
  const it = EXCHANGE.find((x) => x.id === id);
  if (!it || s.coins < it.price || exchangeLeft(s, id, now) <= 0) return false;
  const cs = state(s, now);
  s.coins -= it.price;
  cs.bought[id] = (cs.bought[id] ?? 0) + 1;
  if (id === 'fichas') s.tokens += it.give;
  else if (id === 'entreno') s.trainTokens = (s.trainTokens ?? 0) + it.give;
  else s.egTokens = (s.egTokens ?? 0) + it.give;
  return true;
}

export const boostStock = (s: SaveData, id: BoostId) => s.coinShop?.stock[id] ?? 0;
export const boostOn = (s: SaveData, id: BoostId) => !(s.coinShop?.off ?? []).includes(id);

export function buyBoost(s: SaveData, id: BoostId, now: Date): boolean {
  const it = BOOSTS.find((x) => x.id === id);
  if (!it || s.coins < it.price || boostStock(s, id) >= BOOST_STOCK_MAX) return false;
  const cs = state(s, now);
  s.coins -= it.price;
  cs.stock[id] = (cs.stock[id] ?? 0) + 1;
  return true;
}

export function toggleBoost(s: SaveData, id: BoostId, now: Date) {
  const cs = state(s, now);
  const off = new Set(cs.off ?? []);
  if (off.has(id)) off.delete(id); else off.add(id);
  cs.off = [...off];
  if (!cs.off.length) delete cs.off;
}

/** the boosts this match takes: one of each kind in stock and not paused, spent now */
export function takeBoosts(s: SaveData): Set<BoostId> {
  const out = new Set<BoostId>();
  const cs = s.coinShop;
  if (!cs) return out;
  for (const b of BOOSTS) {
    if ((cs.stock[b.id] ?? 0) > 0 && boostOn(s, b.id)) { cs.stock[b.id] = (cs.stock[b.id] ?? 0) - 1; out.add(b.id); }
  }
  return out;
}

const EX_IDS: ExchangeId[] = ['fichas', 'entreno', 'eg'];
const BOOST_IDS: BoostId[] = ['revivir', 'mejora', 'amuleto'];
/** the save's coin shop, cleaned (known ids, whole non-negative counts, the stock within its ceiling) */
export function sanitizeCoinShop(v: unknown): CoinShopSave | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  const n = (x: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(x) || 0)));
  const b = (o.bought && typeof o.bought === 'object' ? o.bought : {}) as Record<string, unknown>;
  const st = (o.stock && typeof o.stock === 'object' ? o.stock : {}) as Record<string, unknown>;
  const out: CoinShopSave = {
    week: typeof o.week === 'string' ? o.week : '',
    bought: Object.fromEntries(EX_IDS.filter((k) => n(b[k], 99) > 0).map((k) => [k, n(b[k], 99)])),
    stock: Object.fromEntries(BOOST_IDS.filter((k) => n(st[k], BOOST_STOCK_MAX) > 0).map((k) => [k, n(st[k], BOOST_STOCK_MAX)])),
  };
  const off = Array.isArray(o.off) ? [...new Set(o.off.filter((k): k is BoostId => BOOST_IDS.includes(k as BoostId)))] : [];
  if (off.length) out.off = off;
  return out;
}
