/**
 * 3.3 (author: «un evento aparte para año nuevo ... otra moneda especial nueva y única»): el evento de Año Nuevo. Del 31-12
 * a las 12:00 al 4-1 a las 23:59 (Madrid; manda el reloj del servidor) se juega el Partido de Año Nuevo en la plaza de la
 * estación de Inazuma (data/maps.json `estacion`, eventOnly). Solo ese partido da Monedas de Año Nuevo (las sueltan los
 * rivales, los minijefes y el jefe, y la victoria suma más; game/ArenaScene.ts `newYear`), y solo sirven en su tienda, que
 * sigue abierta un día más para gastar lo ganado. No son las Fichas de evento de las colaboraciones.
 *
 * La tienda (author): 30 Piedras Alius, 10 Fichas EG, 1 Moneda de Despertar (un HÉROE pasa a Campeón), 10 veces 25.000
 * monedas, 3 Tickets de evento y los seis banners y seis marcos de festividades del autor (data/pennants.ts `anonuevo-*`,
 * `marco-anonuevo-*`); cada cosa con sus existencias por cuenta. Las monedas y las piedras
 * las apunta también el servidor (newyear_buy, migración 20261231000000_newyear.sql) para que la copia en la nube no las
 * recorte; las Fichas EG, la Moneda de Despertar, los futbolistas y los banderines no tienen tope allí.
 *
 * Los Tickets de evento se gastan en la Pool de colaboraciones: se elige a cualquier futbolista de otra serie (Ataque a los
 * Titanes, Los Siete Pecados Capitales, BlueLock, Desafío Sendokai, GTA VI), uno por ticket; se puede repetir para sumar
 * copias. Un ticket gastado no se devuelve: antes se pide confirmación. Los tickets no caducan.
 */
import { tr } from '../i18n/i18n';
import { aliusState } from './aliusSave';
import { awakenCoins } from './ascension';
import { addCopy } from './gacha';
import { PENNANT_BY_ID } from '../data/pennants';
import { givePennant, hasPennant } from './pennants';
import type { SaveData } from './save';

export const NEWYEAR = {
  id: 'ny-2027',
  from: '2026-12-31T12:00:00+01:00',
  /** el último partido: hasta el final del 4 de enero */
  to: '2027-01-05T00:00:00+01:00',
  /** la tienda, un día más */
  shopUntil: '2027-01-06T00:00:00+01:00',
  /** la arena del partido (data/maps.json) */
  map: 'estacion',
} as const;

export const nyActive = (now: number | Date) => +now >= Date.parse(NEWYEAR.from) && +now < Date.parse(NEWYEAR.to);
export const nyShopOpen = (now: number | Date) => +now >= Date.parse(NEWYEAR.from) && +now < Date.parse(NEWYEAR.shopUntil);
export const nyUpcoming = (now: number | Date) => +now < Date.parse(NEWYEAR.from);
export const nyLeftMs = (now: number | Date) => Math.max(0, Date.parse(NEWYEAR.to) - +now);
export const nyShopLeftMs = (now: number | Date) => Math.max(0, Date.parse(NEWYEAR.shopUntil) - +now);

/** lo que da el partido: probabilidad de que un rival normal suelte una moneda, y lo que valen minijefe, jefe y victoria */
export const NY_DROPS = { killChance: 0.05, kill: 2, miniboss: 20, boss: 40, win: 360 } as const;
/** (autor: «que se pillen en 3-5 partidas») lo máximo de un partido, victoria incluida: la supervivencia infinita daba miles y
 *  vaciaba la tienda (2.270) de una vez, y un partido normal apenas 120. Ganando salen de 450 a 600 */
export const NY_MATCH_MAX = 760;
/** lo que se puede recoger dentro del partido */
export const NY_PICK_MAX = NY_MATCH_MAX - NY_DROPS.win;

export interface NySave { coins: number; tickets: number; bought: Partial<Record<NyItemId, number>> }
export const nyState = (s: SaveData): NySave => (s.ny ??= { coins: 0, tickets: 0, bought: {} });
export const nyCoins = (s: SaveData) => s.ny?.coins ?? 0;
export const nyTickets = (s: SaveData) => s.ny?.tickets ?? 0;

/** las monedas de un partido: las recogidas y el premio de la victoria (nada fuera del evento) */
export function awardNyCoins(s: SaveData, picked: number, victory: boolean, now: number | Date): number {
  if (!nyActive(now)) return 0;
  const n = Math.min(NY_PICK_MAX, Math.max(0, Math.floor(picked))) + (victory ? NY_DROPS.win : 0);
  if (n) nyState(s).coins += n;
  return n;
}

// ---------------------------------------------------------------- tienda

/** los seis juegos de festividades: banner `anonuevo-<k>` y marco `marco-anonuevo-<k>` (tools/anonuevo_pennants.py) */
export const NY_FESTIVIDADES = ['torii', 'fuegos', 'mochi', 'puente', 'hielo', 'feria'] as const;
export type NyItemId = 'alius' | 'eg' | 'awaken' | 'coins' | 'ticket' | `pn:${string}`;
export interface NyItem { id: NyItemId; label: string; desc: string; price: number; stock: number;
  /** lo que el servidor apunta (monedas y piedras, que tienen tope en la nube) */ server?: boolean;
  /** un banner o un marco (su id en data/pennants.ts) */ pennant?: string }
/** precio de cada banner y cada marco de festividades */
export const NY_PENNANT_PRICE = 60;
export const NY_SHOP: NyItem[] = [
  { id: 'ticket', label: tr('Ticket de evento'), desc: tr('Elige a un futbolista de las colaboraciones en la Pool.'), price: 150, stock: 3 },
  { id: 'awaken', label: tr('Moneda de Despertar'), desc: tr('Un HÉROE pasa a Campeón (Leyenda).'), price: 250, stock: 1 },
  { id: 'alius', label: tr('10 Piedras Alius'), desc: tr('Para el Altar Alius.'), price: 100, stock: 3, server: true },
  { id: 'eg', label: tr('Ficha EG'), desc: tr('Para despertar y subir Espíritus Guerreros.'), price: 30, stock: 10 },
  { id: 'coins', label: tr('25.000 monedas'), desc: tr('Monedas para el resto del juego.'), price: 25, stock: 10, server: true },
  ...NY_FESTIVIDADES.flatMap((k): NyItem[] => [`anonuevo-${k}`, `marco-anonuevo-${k}`].map((id) => {
    const def = PENNANT_BY_ID.get(id);
    return { id: `pn:${id}`, label: def?.name ?? id, desc: def?.tagline ?? '', price: NY_PENNANT_PRICE, stock: 1, pennant: id };
  })),
];
export const NY_ITEM = new Map(NY_SHOP.map((x) => [x.id, x]));
/** cuántas se han comprado (un banner o un marco también cuenta si ya se tenía) */
export function nyBought(s: SaveData, id: NyItemId): number {
  const n = s.ny?.bought[id] ?? 0, pn = NY_ITEM.get(id)?.pennant;
  return pn && hasPennant(s, pn) ? Math.max(n, 1) : n;
}
export const nyLeft = (s: SaveData, id: NyItemId) => Math.max(0, (NY_ITEM.get(id)?.stock ?? 0) - nyBought(s, id));
export type NyBuyError = 'cerrada' | 'agotado' | 'monedas';
export function nyCanBuy(s: SaveData, id: NyItemId, now: number | Date): NyBuyError | null {
  const it = NY_ITEM.get(id);
  if (!it || !nyShopOpen(now)) return 'cerrada';
  if (nyLeft(s, id) <= 0) return 'agotado';
  if (nyCoins(s) < it.price) return 'monedas';
  return null;
}
/** compra una unidad: cobra, apunta y da lo comprado en una sola llamada síncrona (un doble clic encuentra ya la compra) */
export function nyBuy(s: SaveData, id: NyItemId, now: number | Date): NyBuyError | null {
  const err = nyCanBuy(s, id, now);
  if (err) return err;
  const st = nyState(s), it = NY_ITEM.get(id)!;
  st.coins -= it.price;
  st.bought[id] = (st.bought[id] ?? 0) + 1;
  if (id === 'alius') aliusState(s).stones += 10;
  else if (id === 'eg') s.egTokens = (s.egTokens ?? 0) + 1;
  else if (id === 'awaken') s.awakenCoins = awakenCoins(s) + 1;
  else if (id === 'coins') s.coins += 25000;
  else if (id === 'ticket') st.tickets += 1;
  else if (it.pennant) givePennant(s, it.pennant);
  return null;
}

// ---------------------------------------------------------------- pool de colaboraciones

/** las colaboraciones con otras series (data/special_players.json `exclusive`) */
export const NY_POOL_EXCLUSIVES = ['evento', 'bluelock', 'sendokai', 'gta'] as const;
export const NY_POOL_SERIES: Record<(typeof NY_POOL_EXCLUSIVES)[number], string> = {
  evento: tr('Ataque a los Titanes · Los Siete Pecados Capitales'), bluelock: 'BlueLock', sendokai: tr('Desafío Sendokai'), gta: 'GTA VI',
};
export const inNyPool = (p: { exclusive?: string }) => (NY_POOL_EXCLUSIVES as readonly string[]).includes(p.exclusive ?? '');
/** gasta un ticket en un futbolista de la pool (el ticket no se devuelve; uno repetido suma una copia) */
export function nySpendTicket(s: SaveData, p: { id: number; rarity: string; exclusive?: string }) {
  if (!inNyPool(p) || nyTickets(s) <= 0) return null;
  nyState(s).tickets -= 1;
  return addCopy(s, p as Parameters<typeof addCopy>[1]);
}

/** limpia lo guardado (save.ts) */
export function sanitizeNy(v: unknown): NySave | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>, int = (x: unknown) => Math.max(0, Math.floor(Number(x) || 0));
  const bought: NySave['bought'] = {};
  if (o.bought && typeof o.bought === 'object') for (const it of NY_SHOP) {
    const n = int((o.bought as Record<string, unknown>)[it.id]);
    if (n) bought[it.id] = Math.min(n, it.stock);
  }
  return { coins: int(o.coins), tickets: int(o.tickets), bought };
}
