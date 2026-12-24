/**
 * The winter dressing (author, 2026-12-24): snow over the menu and the runs, piling up on the main buttons, and a Santa
 * hat on JUGAR and on the captain. Drawing only, no rewards. It comes and goes by itself: 1 December to 6 January.
 */
import { serverNow } from '../online/serverTime';

export const winterOn = (now: Date = serverNow()) => now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
