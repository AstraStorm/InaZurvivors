/**
 * 3.3 (author: «si hago streams de twitch si lo vinculan al juego ... en los directos obtengan pequeñas recompensas en el
 * juego y el entrenador Twitch», «que hayan drops muy raros», «vinculan con el codigo»). The game asks for a code
 * (migration twitch, twitch_code), the player writes «!vincular CODE» in the stream's chat, and the edge function
 * twitch-bot pays the linked ones who are in the chat while the stream is live: coins every 10 minutes and very rare
 * drops, the rarest the Entrenador Twitch. Everything arrives as gifts redeemed like codes (twitch_sync).
 */
import type { Manifest } from '../data/manifest';

export const TWITCH_CHANNEL = 'astrastorm_';
export const TWITCH_URL = `https://www.twitch.tv/${TWITCH_CHANNEL}`;
/** Simple Icons' Twitch glyph (24×24) */
export const TWITCH_PATH = 'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0 1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z';

/** the coach no machine gives: only a Twitch drop (the author's portrait, Custom/discord/Twitch.png) */
export const TWITCH_COACH = 'twitch';
export const TWITCH_COACH_ART = 'art/twitch/entrenador-twitch.png';

/** what the server pays (supabase/migrations/20261221000200_twitch.sql keeps the same numbers) */
export const TWITCH_REWARDS = {
  linkCoins: 10000, tickMinutes: 10, tickCoins: 1500, ticksPerStream: 12, coachSure: 36,
  drops: { tokens: { n: 10, pct: 4 }, alius: { n: 2, pct: 2 }, eg: { n: 3, pct: 0.8 }, coach: { pct: 0.4 } },
};

/** his portrait among the coaches' (coachesScreen and the profile read manifest.coaches) */
export function addTwitchCoach(m: Manifest) {
  if (m.coaches && !m.coaches.some((c) => c.id === TWITCH_COACH)) m.coaches.push({ id: TWITCH_COACH, name: 'Entrenador Twitch', texture: TWITCH_COACH_ART, source: 'Twitch: retrato del autor (Twitch.png)' });
}
