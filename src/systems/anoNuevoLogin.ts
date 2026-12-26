/**
 * Regalos de Año Nuevo (author: «añade otro login diario nuevo que dura hasta el 1 de enero»): seven gifts, one opening each
 * day from the 26th of December to the 1st of January (Madrid time, the server's clock). A gift waits until the end once its
 * day has come, so whoever comes in late loses nothing, and none is given twice.
 * Totals are kept under what the server lets one write add (16.000 coins, 2.000 fichas, 6 Piedras Alius: economy_cap_base and
 * alius_cap), so that somebody who collects the seven at once keeps them all.
 */
import type { Rarity, RosterEntry } from '../data/manifest';
import { aliusState } from './aliusSave';
import { grantCopy } from './gacha';
import { givePennant } from './pennants';
import type { SaveData } from './save';
import { rollPassPlayer } from './weeklyPass';
import { tr } from '../i18n/i18n';

export interface NewYearGift {
  label: string;
  fichas?: number; monedas?: number; eg?: number; alius?: number; despertar?: number;
  jugador?: Partial<Record<Rarity, number>>;
  pennant?: string;
  /** its drawing (public/art/tienda/<art>.webp) */
  art: string;
}
export const NEW_YEAR_LOGIN = { id: 'ano-nuevo-2027', from: '2026-12-26T00:00:00+01:00', to: '2027-01-02T00:00:00+01:00' } as const;
export const NEW_YEAR_GIFTS: NewYearGift[] = [
  { art: 'fichas', fichas: 100, monedas: 2027, label: tr('Tirada ×10 y 2.027 monedas') },
  { art: 'carta-epico', jugador: { epico: 70, legendario: 25, mitico: 5 }, label: tr('Futbolista Épico o superior') },
  { art: 'alius', alius: 3, monedas: 2000, label: tr('3 Piedras Alius y 2.000 monedas') },
  { art: 'eg', eg: 5, fichas: 100, label: tr('5 Fichas EG y una tirada ×10') },
  { art: 'despertar', despertar: 1, fichas: 100, label: tr('Moneda de Despertar y una tirada ×10') },
  { art: 'carta-legendario', jugador: { legendario: 85, mitico: 13, leyenda: 2 }, pennant: 'ano-nuevo-2027', label: tr('Futbolista Legendario o superior y el Banner 2027') },
  { art: 'carta-mitico', jugador: { mitico: 92, leyenda: 8 }, pennant: 'marco-ano-nuevo', fichas: 300, monedas: 10000, label: tr('Futbolista Mítico o superior, el Marco 2027, tres tiradas ×10 y 10.000 monedas') },
];

const DAY = 86_400_000;
export const newYearOpen = (now: number | Date) => +now >= Date.parse(NEW_YEAR_LOGIN.from) && +now < Date.parse(NEW_YEAR_LOGIN.to);
export const newYearLeftMs = (now: number | Date) => Math.max(0, Date.parse(NEW_YEAR_LOGIN.to) - +now);
/** the moment a gift opens (0-6) */
export const newYearOpensAt = (i: number) => Date.parse(NEW_YEAR_LOGIN.from) + i * DAY;
export const newYearClaimed = (s: SaveData): number[] => (s.newYearLogin?.id === NEW_YEAR_LOGIN.id ? s.newYearLogin.claimed : []);
/** the gifts that can be collected now */
export const newYearDue = (s: SaveData, now: number | Date) => (newYearOpen(now) ? NEW_YEAR_GIFTS.map((_, i) => i).filter((i) => +now >= newYearOpensAt(i) && !newYearClaimed(s).includes(i)) : []);

/** Collects one gift; null when its day hasn't come, it is closed or it was collected before. */
export function claimNewYear(s: SaveData, roster: RosterEntry[], i: number, now: number | Date, rng: () => number = Math.random): { gift: NewYearGift; player?: RosterEntry } | null {
  if (!newYearDue(s, now).includes(i)) return null;
  const gift = NEW_YEAR_GIFTS[i];
  s.newYearLogin = { id: NEW_YEAR_LOGIN.id, claimed: [...newYearClaimed(s), i] };
  s.tokens += gift.fichas ?? 0;
  s.coins += gift.monedas ?? 0;
  if (gift.eg) s.egTokens = (s.egTokens ?? 0) + gift.eg;
  if (gift.alius) aliusState(s).stones += gift.alius;
  if (gift.despertar) s.awakenCoins = (s.awakenCoins ?? 0) + gift.despertar;
  if (gift.pennant) givePennant(s, gift.pennant);
  const player = gift.jugador ? rollPassPlayer(roster, gift.jugador, rng) ?? undefined : undefined;
  if (player) grantCopy(s, player.id, player.rarity);
  return { gift, player };
}
