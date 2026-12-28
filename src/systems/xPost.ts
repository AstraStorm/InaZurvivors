/**
 * 3.9 (author: «avise de nuevo post y muy visible que hay un código especial en el post»): the post on X the menu announces.
 * It comes from the server (migration 20261228000100_x_post.sql), so a new one needs no new version of the game.
 */
import { X_URL } from '../data/release';

export interface XPost { id: string; code: boolean; until: string }
/** only a post of the game's own account: the address is built here, never taken from the server */
export const xPostUrl = (p: XPost) => `${X_URL}/status/${p.id}`;
export const xPostOpen = (p: XPost | null | undefined, now: number | Date): p is XPost =>
  !!p && typeof p.id === 'string' && /^\d{1,20}$/.test(p.id) && Date.parse(p.until) > +now;
