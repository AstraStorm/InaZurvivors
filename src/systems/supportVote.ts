/**
 * (author: «a cada uno le salga como un anuncio al entrar. Celebración del gran apoyo recibido. Una ficha de mejora a héroe
 * y que cada uno pueda enviar 3 jugadores, esos jugadores irán en un banner promocional ... este banner saldrá con los 5
 * más votados»). Once per save: one Moneda de Despertar (ascension.ts awaken: a HÉROE becomes Campeón). The vote itself
 * lives on the server (migration banner_vote): 3 different footballers of the whole roster, event ones included, until
 * SUPPORT_VOTE.to; the menu shows the live top 5 and the admin panel every ballot.
 */
import type { RosterEntry } from '../data/manifest';
import { awakenCoins } from './ascension';
import type { SaveData } from './save';

export const SUPPORT_VOTE = { to: '2026-12-05T12:00:00+01:00', picks: 3, top: 5, coins: 1 };
export const voteOpen = (now: number | Date) => +now < Date.parse(SUPPORT_VOTE.to);

/**
 * (author: «añade el banner de la votación para hoy a las 12 ... con fichas normales, vale 300 la multi ... los 10 primeros»):
 * the 10 most voted (private.banner_vote_top, ties by the first vote) in order, a week, paid with normal fichas. Super
 * Zanark (pass only) and Byron Love Alius (Altar only) were skipped (author: «pasar a los siguientes»): the server would take
 * a copy pulled here away from them; Jaden Evans and Drakul MM came in.
 */
export const COMMUNITY_BANNER = {
  from: '2026-12-07T12:00:00+01:00',
  days: 7,
  cost: 30,
  multiCost: 300,
  players: [1085, 900200, 157, 101722, 900201, 101321, 100234, 101855, 900100, 101652],
  votes: { 1085: 15, 900200: 7, 157: 5, 101722: 5, 900201: 5, 101321: 4, 100234: 3, 101855: 3, 900100: 2, 101652: 2 } as Record<number, number>,
};
const DAY = 86_400_000;
export const communityStart = () => Date.parse(COMMUNITY_BANNER.from);
export const communityEnd = () => communityStart() + COMMUNITY_BANNER.days * DAY;
export const communityActive = (now: number | Date) => +now >= communityStart() && +now < communityEnd();
export const communityUpcoming = (now: number | Date) => +now < communityStart();
export const communityLeftMs = (now: number | Date) => Math.max(0, communityEnd() - +now);
export const voteLeftMs = (now: number | Date) => Math.max(0, Date.parse(SUPPORT_VOTE.to) - +now);

/** once per save: the Moneda de Despertar of the celebration */
export function giveSupportGift(save: SaveData): boolean {
  if (save.supportGift) return false;
  save.awakenCoins = awakenCoins(save) + SUPPORT_VOTE.coins;
  save.supportGift = true;
  return true;
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
/** the footballers whose name or nickname contains what was typed (accents and case ignored), starts of words first */
export function searchPlayers(roster: RosterEntry[], text: string, limit = 8): RosterEntry[] {
  const q = fold(text);
  if (q.length < 2) return [];
  const score = (p: RosterEntry) => {
    const names = [fold(p.name), fold(p.nickname ?? '')];
    if (names.some((n) => n === q)) return 0;
    if (names.some((n) => n.startsWith(q))) return 1;
    if (names.some((n) => n.split(/\s+/).some((w) => w.startsWith(q)))) return 2;
    return names.some((n) => n.includes(q)) ? 3 : -1;
  };
  return roster.map((p) => ({ p, s: score(p) })).filter((x) => x.s >= 0)
    .sort((a, b) => a.s - b.s || a.p.name.localeCompare(b.p.name)).slice(0, limit).map((x) => x.p);
}
