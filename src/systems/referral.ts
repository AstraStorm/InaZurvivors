/**
 * «Trae a un amigo» (author: «algo que incite a invitar amigos»): inazurvivors.com/?amigo=<name>. Someone new who comes with that link gets a
 * prize, and so does whoever brought them, once the new player has won REFERRAL_WINS arenas. The server decides and pays
 * (supabase/migrations/20261229000000_referrals.sql, private.referral_reward): these amounts are its mirror, for the screen.
 */
import type { CodeReward } from './promo';

export const REFERRAL_WINS = 2;
export const REFERRAL_MAX = 10;
export type ReferralPrize = Pick<CodeReward, 'tokens' | 'coins' | 'egTokens' | 'aliusStones' | 'skinTickets'>;
/** for the new player */
export const REFERRAL_WELCOME: ReferralPrize = { tokens: 500, coins: 50000, egTokens: 3 };
/** for each friend brought, and what is added at the 3rd, 5th and 10th */
export const REFERRAL_EACH: ReferralPrize = { tokens: 0, coins: 50000, egTokens: 3 };
export const REFERRAL_EXTRA: Record<number, Partial<ReferralPrize>> = { 3: { aliusStones: 10 }, 5: { skinTickets: 5 }, 10: { skinTickets: 15 } };

export interface ReferralStatus {
  done: number; pending: { name: string; wins: number }[]; from: { name: string; wins: number; done: boolean } | null;
  /** a new account that can still say who brought it */ can: boolean; gifts: { code: string; step: number }[];
}
export const referralLink = (name: string) => `https://inazurvivors.com/?amigo=${encodeURIComponent(name)}`;

const NAME = /^[A-Za-z0-9_]{3,20}$/;
export interface GameLink { /** who brought this player */ friend?: string; /** co-op room to join */ room?: string; /** friend to invite to a new room */ invite?: string }
/** what the address the game was opened with asks for (?amigo=, and the AstralGames Launcher's ?sala= and ?invitar=) */
export function readGameLink(search: string): GameLink {
  const q = new URLSearchParams(search), out: GameLink = {};
  const friend = q.get('amigo') ?? '', room = (q.get('sala') ?? '').toUpperCase(), invite = q.get('invitar') ?? '';
  if (NAME.test(friend)) out.friend = friend;
  if (/^[A-Z2-9]{6}$/.test(room)) out.room = room;
  else if (NAME.test(invite)) out.invite = invite;
  return out;
}
