/**
 * 3.0 (author: «añade un mini evento que otorgue otras 10 piedras alius»): the Reto de la Piedra Alius. From 1-12 12:00
 * to 8-12 12:00 (Madrid; the server's clock decides), every arena won on rank A or higher counts; at 5 the save gets
 * 10 Piedras Alius. Once per save, like the Desafío del Despertar (awakenEvent.ts): training and the Juegos del Clan
 * don't count. Online the stones are also claimed on the server (migration alius_gifts, alius_event_claim) so the cloud
 * save's Alius cap lets them through.
 */
import { RANK_ORDER } from './difficulty';
import { aliusState } from './aliusSave';
import type { Rank, SaveData } from './save';

export const ALIUS_EVENT = { id: 'alius-reto-2026-12', from: '2026-12-01T12:00:00+01:00', to: '2026-12-08T12:00:00+01:00', wins: 5, minRank: 'A' as Rank, stones: 10 };
export const aliusEventActive = (now: number | Date) => +now >= Date.parse(ALIUS_EVENT.from) && +now < Date.parse(ALIUS_EVENT.to);
export const aliusEventLeftMs = (now: number | Date) => Math.max(0, Date.parse(ALIUS_EVENT.to) - +now);
const state = (s: SaveData) => (s.aliusEv?.id === ALIUS_EVENT.id ? s.aliusEv : undefined);
export const aliusEventWins = (s: SaveData) => Math.min(ALIUS_EVENT.wins, state(s)?.wins ?? 0);
export const aliusEventDone = (s: SaveData) => !!state(s)?.done;

/** a won arena: counts while the challenge is open; true when this win completes it (the stones are paid here) */
export function recordAliusEventWin(s: SaveData, rank: Rank, now: number | Date): boolean {
  if (!aliusEventActive(now) || aliusEventDone(s) || RANK_ORDER.indexOf(rank) < RANK_ORDER.indexOf(ALIUS_EVENT.minRank)) return false;
  const wins = aliusEventWins(s) + 1;
  s.aliusEv = { id: ALIUS_EVENT.id, wins };
  if (wins < ALIUS_EVENT.wins) return false;
  s.aliusEv.done = true;
  aliusState(s).stones += ALIUS_EVENT.stones;
  return true;
}
