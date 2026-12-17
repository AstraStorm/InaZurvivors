/**
 * 3.2 (author: «hasta el día 24 de diciembre hay un ×2 de conseguir piedras Alius, ×1,5 monedas, ×1,25 monedas de evento y
 * un ×1,5 exp del pase»): the Christmas boost, from the 3.2 until the end of 24 December (Madrid). The pass EXP is the
 * server's with an account: migration 20261217000100_xmas_boost.sql multiplies it there with the same dates.
 */
import { tr } from '../i18n/i18n';

export const XMAS_BOOST = {
  from: '2026-12-17T00:00:00+01:00',
  until: '2026-12-25T00:00:00+01:00',
  alius: 2, coins: 1.5, eventTokens: 1.25, passXp: 1.5,
} as const;
export type BoostKind = 'alius' | 'coins' | 'eventTokens' | 'passXp';

export const boostActive = (now: number | Date) => +now >= Date.parse(XMAS_BOOST.from) && +now < Date.parse(XMAS_BOOST.until);
/** the multiplier of one kind of reward now (1 outside the boost) */
export const boostOf = (k: BoostKind, now: number | Date) => (boostActive(now) ? XMAS_BOOST[k] : 1);
export const boostLeftMs = (now: number | Date) => Math.max(0, Date.parse(XMAS_BOOST.until) - +now);
/** the label of the coins' line in the results */
export const boostLabel = () => tr('Navidad (×{x1} monedas)', { x1: String(XMAS_BOOST.coins).replace('.', ',') });
