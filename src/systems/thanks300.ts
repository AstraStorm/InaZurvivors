/**
 * 3.42 (author: «gracias por los 300 jugadores y más de 400 cuentas, y que si le das click te dan 5 multis gratis del victory
 * road, 5 piedras alius, 5 fichas EG y 10k monedas de evento»): a gift from the menu carousel, once per account. It is the
 * code GRACIAS300 redeemed by tapping the slide (online the server records it, as every code: migration
 * 20261222000200_gracias300.sql; guests through LOCAL_CODES). «Monedas de evento» = the Fichas de evento (save.eventTokens).
 * The free ×10 of Victory Road are a counter of their own (save.vrMultis), spent only on the «vr» machine.
 */
import type { SaveData } from './save';

export const THANKS300 = {
  code: 'GRACIAS300',
  /** the slide and the code, until the end of January */
  until: '2027-02-01T00:00:00+01:00',
  vrMultis: 5, aliusStones: 5, egTokens: 5, eventTokens: 10000,
} as const;

export const thanks300Open = (now: number | Date) => +now < Date.parse(THANKS300.until);
export const thanks300Claimed = (s: SaveData) => (s.redeemedCodes ?? []).includes(THANKS300.code);
/** free ×10 of the Victory Road machine still to spend */
export const vrMultisLeft = (s: SaveData) => Math.max(0, Math.floor(s.vrMultis ?? 0));
/** spends one free ×10; false when there is none */
export function spendVrMulti(s: SaveData): boolean {
  if (vrMultisLeft(s) < 1) return false;
  s.vrMultis = vrMultisLeft(s) - 1;
  return true;
}
