/**
 * Gift events: for some days, every account can collect a present once. Who has collected what is decided by the server
 * (supabase/migrations/20270103000000_gift_events.sql); this only keeps its last answer and puts the skins in the save.
 *
 * The dates are in the server too (table private.gift_events): an event without a start date does not exist for the players.
 *
 * HOW TO MAKE ANOTHER ONE: add its entry to GIFT_EVENTS, its row to private.gift_events (same id, same skins) and open it
 * with `select private.gift_event_open('id')`. See PIONEROS.md.
 */
import { tr } from '../i18n/i18n';
import type { SaveData } from './save';
import { SKIN_BY_ID, grantSkins, hasSkin } from './skins';

export interface GiftEventDef {
  id: string; skins: readonly string[];
  /** window */ title: string; subtitle: string; text: readonly string[]; sign: string;
  /** slide of the carousel (1060x336, what matters inside the middle 740) */ banner: { art: string; title: string; text: string; color: string };
  /** after collecting */ done: string; doneText: string;
}
export const GIFT_EVENTS: readonly GiftEventDef[] = [{
  id: 'pioneros', skins: ['1085-llama-origen', '900401-tormenta', '157-divinidad'],
  title: tr('¡GRACIAS POR HACER HISTORIA!'), subtitle: tr('Pioneros de InaZurvivors'),
  text: [
    tr('Lo que empezó como un pequeño proyecto personal ya ha reunido a 559 cuentas registradas y 417 jugadores que han pisado nuestro campo.'),
    tr('Cada partida, cada sugerencia y cada mensaje de apoyo han hecho posible que InaZurvivors siga creciendo.'),
    tr('Por eso queremos regalarte algo que represente estos primeros pasos que hemos dado juntos.'),
    tr('Tres skins animadas exclusivas de Fundador que nunca estarán disponibles en la tienda.'),
    tr('Gracias por formar parte de esta historia desde el principio.'),
    tr('Esto acaba de empezar.')],
  sign: '— Astra',
  banner: { art: 'art/pioneros/fondo.webp', title: tr('PIONEROS DE INAZURVIVORS'), text: tr('¡3 skins animadas GRATIS!'), color: '#ffd568' },
  done: tr('¡YA FORMAS PARTE DE LA HISTORIA!'), doneText: tr('3 skins exclusivas de Fundador obtenidas.'),
}];
export const giftEvent = (id: string) => GIFT_EVENTS.find((e) => e.id === id) ?? null;

/** the server's answer about one event (gift_events_state) */
export interface GiftState { id: string; from: string; to: string; claimed: string | null; seen: string | null; skins: string[] }
let states: GiftState[] = [];

/** keeps the answer and gives the save what the account has already collected: on another device, after losing the save or
 *  if the connection fell right after collecting. True if something was missing. */
export function giftSync(s: SaveData, got: readonly GiftState[]): boolean {
  states = got.filter((g) => giftEvent(g.id));
  let added = false;
  for (const g of states) if (g.claimed && grantSkins(s, g.skins)) added = true;
  return added;
}
export const giftState = (id: string) => states.find((g) => g.id === id) ?? null;

export type GiftPhase = 'cerrado' | 'pendiente' | 'reclamado';
/** where the player is with this event, by the server's clock */
export function giftPhase(id: string, now: number | Date): GiftPhase {
  const g = giftState(id);
  if (!g || +now < Date.parse(g.from) || +now >= Date.parse(g.to)) return 'cerrado';
  return g.claimed ? 'reclamado' : 'pendiente';
}
/** the event on now, if any: its text, its state and the time left */
export function giftNow(now: number | Date): { def: GiftEventDef; state: GiftState; phase: 'pendiente' | 'reclamado'; left: number } | null {
  for (const def of GIFT_EVENTS) { const phase = giftPhase(def.id, now); if (phase !== 'cerrado') { const state = giftState(def.id)!; return { def, state, phase, left: Date.parse(state.to) - +now }; } }
  return null;
}
export const giftSeen = (s: SaveData, id: string) => !!giftState(id)?.seen || !!s.giftSeen?.includes(id);
/** the window has been shown: it does not open by itself again. The server keeps it too, for the other devices */
export function markGiftSeen(s: SaveData, id: string) { if (!s.giftSeen?.includes(id)) s.giftSeen = [...(s.giftSeen ?? []), id]; }

/** collects it: nothing enters the save until the server has said yes, and trying again never gives it twice */
export async function claimGift(s: SaveData, id: string, ask: (id: string) => Promise<{ claimed: string; skins: string[] }>): Promise<string[]> {
  const got = await ask(id), known = got.skins.filter((k) => SKIN_BY_ID.has(k));
  grantSkins(s, known);
  const g = giftState(id);
  if (g) { g.claimed = got.claimed; g.skins = got.skins; }
  markGiftSeen(s, id);
  return known;
}
export const giftComplete = (s: SaveData, id: string) => !!giftEvent(id)?.skins.every((k) => hasSkin(s, k));
