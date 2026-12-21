/**
 * 3.41 (author: «en españa mañana es la loteria nacional ... los que canjeen el codigo "LOTERIA" reciben un ticket, se genera
 * un numero aleatorio del 00000-99999 ... los ganadores iran vinculados a la loteria nacional española»): the Inaz-Lotería.
 * The server picks the number and pays the prizes (supabase/migrations/20261222000000_loteria.sql: these prizes must be
 * the same as private.lottery_rewards). The draw is the Sorteo Extraordinario de Navidad of 22-12-2026.
 */
import { tr } from '../i18n/i18n';

export const LOTTERY_CODE = 'LOTERIA';
/** the code can be redeemed until then (author: «durará hoy y mañana») */
export const LOTTERY_CODE_UNTIL = '2026-12-23T00:00:00+01:00';
/** the menu shows the Inaz-Lotería until then (time to check the ticket and claim) */
export const LOTTERY_SHOW_UNTIL = '2027-01-07T00:00:00+01:00';

export type LotteryCategory = 'gordo' | 'segundo' | 'tercero' | 'cuarto' | 'quinto' | 'dos_cifras' | 'reintegro';
export interface LotteryPrize { tokens: number; coins: number; egTokens?: number; aliusStones?: number }
export const LOTTERY_PRIZES: Record<LotteryCategory, LotteryPrize> = {
  gordo: { tokens: 2000, coins: 1_000_000, egTokens: 15, aliusStones: 10 },
  segundo: { tokens: 1000, coins: 500_000, egTokens: 8, aliusStones: 5 },
  tercero: { tokens: 600, coins: 250_000, egTokens: 5, aliusStones: 3 },
  cuarto: { tokens: 300, coins: 150_000, egTokens: 3 },
  quinto: { tokens: 150, coins: 75_000, egTokens: 2 },
  dos_cifras: { tokens: 50, coins: 20_000 },
  reintegro: { tokens: 15, coins: 0 },
};
export const LOTTERY_ORDER: LotteryCategory[] = ['gordo', 'segundo', 'tercero', 'cuarto', 'quinto', 'dos_cifras', 'reintegro'];
export const lotteryLabel = (c: LotteryCategory) => ({
  gordo: tr('El Gordo'), segundo: tr('Segundo premio'), tercero: tr('Tercer premio'), cuarto: tr('Cuarto premio'), quinto: tr('Quinto premio'),
  dos_cifras: tr('Dos últimas cifras del Gordo'), reintegro: tr('Reintegro'),
}[c]);

export interface LotteryDraw { gordo: number; segundo: number; tercero: number; cuartos: number[]; quintos: number[] }
export interface LotteryStatus { ticket: number | null; draw: LotteryDraw | null; prize: LotteryCategory | null; claimed: boolean; code?: string | null }

/** 00000-99999 */
export const lotteryNumber = (n: number) => String(n).padStart(5, '0');
/** the same rule as private.lottery_category (the best prize of a number) */
export function lotteryCategory(n: number, d: LotteryDraw): LotteryCategory | null {
  if (n === d.gordo) return 'gordo';
  if (n === d.segundo) return 'segundo';
  if (n === d.tercero) return 'tercero';
  if (d.cuartos.includes(n)) return 'cuarto';
  if (d.quintos.includes(n)) return 'quinto';
  if (n % 100 === d.gordo % 100) return 'dos_cifras';
  if (n % 10 === d.gordo % 10) return 'reintegro';
  return null;
}
export const lotteryCodeOpen = (now: number | Date) => +now < Date.parse(LOTTERY_CODE_UNTIL);
export const lotteryShown = (now: number | Date) => +now < Date.parse(LOTTERY_SHOW_UNTIL);
