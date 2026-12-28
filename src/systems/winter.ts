/**
 * The winter dressing (author, 2026-12-24): snow over the menu and the runs, piling up on the main buttons, and a Santa
 * hat on JUGAR and on the captain. Drawing only, no rewards. It comes and goes by itself: from 1 December until the
 * 30th, when all of it is gone (author, 2026-12-28; it used to last until 6 January).
 */
import { serverNow } from '../online/serverTime';

export const winterOn = (now: Date = serverNow()) => now.getMonth() === 11 && now.getDate() < 30;
