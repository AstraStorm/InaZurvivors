/**
 * Navidad y Reyes: the Kings' gift (author: «Nathan Melchor, Caleb Gaspar y Robingo Baltasar, los tres personajes gratuitos
 * de Reyes del 6 de enero»). Apart from systems/reyes.ts so the coach table (data/coaches.ts) never imports the gacha.
 */
import { addCopy } from './gacha';
import type { SaveData } from './save';
import { BALTASAR, GASPAR, KINGS, MELCHOR } from './reyes';
import { NAVIDAD_REVEAL } from './navidad';

/** The Kings' gift (author: «prefiero los reyes el 5, 6 y 7»): one King a day, Melchor on the 5th, Gaspar on the 6th, Baltasar
 *  on the 7th (Madrid time; the server's clock decides). A King appears and can be collected from his day until `to`, so a
 *  missed day is never lost. Tom and Xavier come from the second season's pass: hidden until it opens, like the other
 *  Christmas ones. */
export const REYES_GIFT = {
  id: 'reyes-2027', to: '2027-01-13T00:00:00+01:00',
  days: [{ id: MELCHOR, from: '2027-01-05T00:00:00+01:00' }, { id: GASPAR, from: '2027-01-06T00:00:00+01:00' }, { id: BALTASAR, from: '2027-01-07T00:00:00+01:00' }],
  players: [...KINGS] as number[],
};
export const REYES_CONFIG = { tomXavierFrom: NAVIDAD_REVEAL as string | null };
const dayOf = (id: number) => REYES_GIFT.days.find((d) => d.id === id)!;
/** the Kings whose day has come */
export const reyesGiftDue = (now: number | Date) => REYES_GIFT.days.filter((d) => +now >= Date.parse(d.from)).map((d) => d.id);
export const reyesGiftOpen = (now: number | Date) => reyesGiftDue(now).length > 0 && +now < Date.parse(REYES_GIFT.to);
/** the next King still to come (for the modal), or null */
export const reyesGiftNext = (now: number | Date) => REYES_GIFT.days.find((d) => +now < Date.parse(d.from)) ?? null;
/** a footballer of the family that nobody may see yet (unless owned) */
export function reyesHidden(id: number, now: number | Date): boolean {
  if ((KINGS as readonly number[]).includes(id)) return +now < Date.parse(dayOf(id).from);
  return REYES_CONFIG.tomXavierFrom === null || +now < Date.parse(REYES_CONFIG.tomXavierFrom);
}
/** all three collected */
export const reyesGiftClaimed = (s: SaveData) => s.reyesGift === REYES_GIFT.id;
/** what the gift would add now: the Kings whose day has come and who aren't owned yet */
export const reyesGiftMissing = (s: SaveData, now: number | Date) => reyesGiftDue(now).filter((id) => !s.owned[String(id)]);
/**
 * Claims the gift. Idempotent: the flag and the copies are written in one synchronous call (a double click finds the flag),
 * and a King already owned never gets a second copy (a reload, a retry or an older cloud save that lost the flag claim
 * again without duplicating). Only the Kings whose day has come; the flag once all three are owned. Returns the ones added.
 */
export function claimReyesGift(s: SaveData, now: number | Date, rarity: (id: number) => string = () => 'leyenda'): number[] {
  if (!reyesGiftOpen(now)) return [];
  const add = reyesGiftMissing(s, now);
  for (const id of add) addCopy(s, { id, rarity: rarity(id) as never });
  if (KINGS.every((id) => s.owned[String(id)])) s.reyesGift = REYES_GIFT.id;
  return add;
}
