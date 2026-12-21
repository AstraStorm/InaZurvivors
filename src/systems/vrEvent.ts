/**
 * 3.4 (author: «el gacha sale mañana a las 12h. Los jugadores no se pueden obtener hasta mañana»): the Victory Road machine
 * and its ten footballers (exclusive «vr») don't exist in the game until it opens; then the carousel announces it a week.
 * Server clock (serverTime.ts), like the collabs.
 */
export const VR_OPEN = '2026-12-22T12:00:00+01:00';
/** how long the carousel says «ya disponible» after it opens */
export const VR_NEW_DAYS = 7;

export const vrOpen = (now: number | Date) => +now >= Date.parse(VR_OPEN);
export const vrLeftMs = (now: number | Date) => Math.max(0, Date.parse(VR_OPEN) - +now);
export const vrIsNew = (now: number | Date) => vrOpen(now) && +now < Date.parse(VR_OPEN) + VR_NEW_DAYS * 86_400_000;
