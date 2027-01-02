/**
 * 3.9 (author): the Tienda de skins. A skin changes only how a footballer looks (portrait and field head; now and then the
 * colour of the arms), never stats or techniques. Skins cost Tickets de skin, and a ticket costs 100.000 coins in the same
 * shop. Recolours are común, raro or épico; the redesigned ones (drawn by the author) legendario and up.
 * The art is written by tools/skins_assets.py and indexed in the manifest (`skins`, by skin id).
 */
import { tr } from '../i18n/i18n';
import { RARITY_LABEL, type Rarity } from '../data/manifest';
import type { SaveData } from './save';

/** `fundador` is only for skins: no footballer, machine or sum knows it, and it is never sold (only gift events give it) */
export type SkinRarity = Exclude<Rarity, 'alius' | 'superviviente' | 'zombi'> | 'fundador';
export const skinRarityLabel = (r: SkinRarity) => r === 'fundador' ? tr('FUNDADOR') : RARITY_LABEL[r];
/** the shop's slide in the menu's carousel stays until then */
export const SKINS_SLIDE_END = '2027-01-15T00:00:00+01:00';
export const TICKET_PRICE = 100000;
export const SKIN_PRICE: Record<SkinRarity, number> = { comun: 1, raro: 2, epico: 3, legendario: 5, mitico: 8, leyenda: 12, fundador: Infinity };

/**
 * (author: «que duren 1 mes, te pasaré otras, irán en rotación»): what the shop sells changes. Every skin belongs to a set and is on
 * sale only while a rotation with that set is open; whoever bought it keeps it for good. For new skins: add them to SKINS
 * with the next `set` and a line here. For old ones to come back: a line with their set again.
 */
export interface SkinRotation { sets: number[]; from: string; to: string }
export const SKIN_ROTATIONS: SkinRotation[] = [
  { sets: [1], from: '2026-12-28T00:00:00+01:00', to: '2027-01-28T12:00:00+01:00' },
];

export interface SkinDef { id: string; player: number; name: string; rarity: SkinRarity; /** its set in SKIN_ROTATIONS; the first one if absent */ set?: number }
export const SKINS: SkinDef[] = [
  // the author's 63 redesigns (portraits in Sprites Inazuma/Skins)
  { id: '100234-rey', player: 100234, name: tr('Rey'), rarity: 'leyenda' },
  { id: '100562-faraon', player: 100562, name: tr('Faraón'), rarity: 'leyenda' },
  { id: '100562-angel', player: 100562, name: tr('Ángel'), rarity: 'leyenda' },
  { id: '100562-demonio', player: 100562, name: tr('Demonio'), rarity: 'leyenda' },
  { id: '100562-dragon', player: 100562, name: tr('Dragón'), rarity: 'leyenda' },
  { id: '101722-solar', player: 101722, name: tr('Rey Sol'), rarity: 'leyenda' },
  { id: '101722-meteoro', player: 101722, name: tr('Meteoro'), rarity: 'leyenda' },
  { id: '101722-fenix', player: 101722, name: tr('Fénix'), rarity: 'leyenda' },
  { id: '101722-vacio', player: 101722, name: tr('Vacío'), rarity: 'leyenda' },
  { id: '101722-supernova', player: 101722, name: tr('Supernova'), rarity: 'leyenda' },
  { id: '101722-serafin', player: 101722, name: tr('Serafín'), rarity: 'leyenda' },
  { id: '101722-cosmico', player: 101722, name: tr('Emperador cósmico'), rarity: 'leyenda' },
  { id: '100797-fuego-hielo', player: 100797, name: tr('Fuego y hielo'), rarity: 'leyenda' },
  { id: '100797-demonio-helado', player: 100797, name: tr('Demonio helado'), rarity: 'leyenda' },
  { id: '100797-lobo-sangre', player: 100797, name: tr('Lobo sangriento'), rarity: 'leyenda' },
  { id: '100797-dragon-azul', player: 100797, name: tr('Dragón azul'), rarity: 'leyenda' },
  { id: '100797-alas-fuego', player: 100797, name: tr('Alas de fuego'), rarity: 'leyenda' },
  { id: '100797-espectro', player: 100797, name: tr('Espectro'), rarity: 'leyenda' },
  { id: '100797-zorro-espiritu', player: 100797, name: tr('Espíritu del zorro'), rarity: 'leyenda' },
  { id: '100234-samurai', player: 100234, name: tr('Samurái dorado'), rarity: 'mitico' },
  { id: '100234-relampago', player: 100234, name: tr('Relámpago'), rarity: 'mitico' },
  { id: '100234-ciber', player: 100234, name: tr('Cíber'), rarity: 'mitico' },
  { id: '100234-gladiador', player: 100234, name: tr('Gladiador'), rarity: 'mitico' },
  { id: '100234-cosmos', player: 100234, name: tr('Cosmos'), rarity: 'mitico' },
  { id: '100234-capitan', player: 100234, name: tr('Capitán solar'), rarity: 'mitico' },
  { id: '100562-ronin', player: 100562, name: tr('Ronin'), rarity: 'mitico' },
  { id: '100562-buzo-neon', player: 100562, name: tr('Buzo neón'), rarity: 'mitico' },
  { id: '100562-paladin', player: 100562, name: tr('Paladín'), rarity: 'mitico' },
  { id: '100562-olimpo', player: 100562, name: tr('Olimpo'), rarity: 'mitico' },
  { id: '100562-hechicero', player: 100562, name: tr('Hechicero'), rarity: 'mitico' },
  { id: '101722-corona-astral', player: 101722, name: tr('Corona astral'), rarity: 'mitico' },
  { id: '101722-cristal', player: 101722, name: tr('Cristal'), rarity: 'mitico' },
  { id: '101722-samurai-rojo', player: 101722, name: tr('Samurái rojo'), rarity: 'mitico' },
  { id: '101722-visor', player: 101722, name: tr('Visor'), rarity: 'mitico' },
  { id: '101722-nebulosa', player: 101722, name: tr('Nebulosa'), rarity: 'mitico' },
  { id: '101722-vampiro', player: 101722, name: tr('Luna roja'), rarity: 'mitico' },
  { id: '100797-lobo-blanco', player: 100797, name: tr('Lobo blanco'), rarity: 'mitico' },
  { id: '100797-leopardo', player: 100797, name: tr('Leopardo de las nieves'), rarity: 'mitico' },
  { id: '100797-principe', player: 100797, name: tr('Príncipe del invierno'), rarity: 'mitico' },
  { id: '100797-samurai-hielo', player: 100797, name: tr('Samurái de hielo'), rarity: 'mitico' },
  { id: '100234-estrellas', player: 100234, name: tr('Cinco estrellas'), rarity: 'legendario' },
  { id: '100234-ejecutivo', player: 100234, name: tr('Ejecutivo'), rarity: 'legendario' },
  { id: '100234-verano', player: 100234, name: tr('Verano'), rarity: 'legendario' },
  { id: '100234-festival', player: 100234, name: tr('Festival'), rarity: 'legendario' },
  { id: '100234-sargento', player: 100234, name: tr('Sargento'), rarity: 'legendario' },
  { id: '100234-vikingo', player: 100234, name: tr('Vikingo'), rarity: 'legendario' },
  { id: '100234-corazon', player: 100234, name: tr('Corazón de fuego'), rarity: 'legendario' },
  { id: '100234-artico', player: 100234, name: tr('Ártico'), rarity: 'legendario' },
  { id: '100562-ninja', player: 100562, name: tr('Ninja'), rarity: 'legendario' },
  { id: '100562-playa', player: 100562, name: tr('Playa'), rarity: 'legendario' },
  { id: '100562-pirata', player: 100562, name: tr('Pirata'), rarity: 'legendario' },
  { id: '100562-urbano', player: 100562, name: tr('Urbano'), rarity: 'legendario' },
  { id: '100562-androide', player: 100562, name: tr('Androide'), rarity: 'legendario' },
  { id: '100562-zorro', player: 100562, name: tr('Zorro blanco'), rarity: 'legendario' },
  { id: '100562-punk', player: 100562, name: tr('Punk'), rarity: 'legendario' },
  { id: '101722-corsario', player: 101722, name: tr('Corsario estelar'), rarity: 'legendario' },
  { id: '101722-comandante', player: 101722, name: tr('Comandante'), rarity: 'legendario' },
  { id: '101722-chatarrero', player: 101722, name: tr('Chatarrero'), rarity: 'legendario' },
  { id: '100797-snowboard', player: 100797, name: tr('Snowboard'), rarity: 'legendario' },
  { id: '100797-maquinista', player: 100797, name: tr('Capitán polar'), rarity: 'legendario' },
  { id: '100797-dj', player: 100797, name: tr('DJ'), rarity: 'legendario' },
  { id: '100797-nordico', player: 100797, name: tr('Nórdico'), rarity: 'legendario' },
  { id: '100797-hockey', player: 100797, name: tr('Hockey'), rarity: 'legendario' },
  // recolours
  { id: '100234-dorado', player: 100234, name: tr('Dorado'), rarity: 'epico' },
  { id: '1085-sombra', player: 1085, name: tr('Sombra'), rarity: 'epico' },
  { id: '157-angel-caido', player: 157, name: tr('Ángel caído'), rarity: 'epico' },
  { id: '100562-infernal', player: 100562, name: tr('Infernal'), rarity: 'epico' },
  { id: '1406-galaxia', player: 1406, name: tr('Galaxia'), rarity: 'epico' },
  { id: '900401-rey-dorado', player: 900401, name: tr('Rey dorado'), rarity: 'epico' },
  { id: '10-llama-azul', player: 10, name: tr('Llama azul'), rarity: 'raro' },
  { id: '29-estratega', player: 29, name: tr('Estratega violeta'), rarity: 'raro' },
  { id: '101722-esmeralda', player: 101722, name: tr('Esmeralda'), rarity: 'raro' },
  { id: '1371-glacial', player: 1371, name: tr('Glacial'), rarity: 'raro' },
  { id: '100739-eclipse', player: 100739, name: tr('Eclipse'), rarity: 'raro' },
  { id: '1513-medianoche', player: 1513, name: tr('Medianoche'), rarity: 'raro' },
  { id: '2-rubi', player: 2, name: tr('Rubí'), rarity: 'comun' },
  { id: '1548-oceano', player: 1548, name: tr('Océano'), rarity: 'comun' },
  { id: '1-banda-azul', player: 1, name: tr('Banda azul'), rarity: 'comun' },
  { id: '100538-noche', player: 100538, name: tr('Noche'), rarity: 'comun' },
  // FUNDADOR: animated (data/skinAnims.ts), from the event «Pioneros de InaZurvivors» (systems/giftEvents.ts). Set 0 is never in a rotation
  { id: '1085-llama-origen', player: 1085, name: tr('Llama del Origen'), rarity: 'fundador', set: 0 },
  { id: '900401-tormenta', player: 900401, name: tr('Tormenta Primordial'), rarity: 'fundador', set: 0 },
  { id: '157-divinidad', player: 157, name: tr('Divinidad Eterna'), rarity: 'fundador', set: 0 },
];
export const SKIN_BY_ID = new Map(SKINS.map((s) => [s.id, s]));
export const skinsOf = (player: number) => SKINS.filter((s) => s.player === player);
/** when this skin leaves the shop (ms), or 0 if it is not on sale now */
export function skinSaleEnd(d: SkinDef, now: number | Date = Date.now()): number {
  if (d.rarity === 'fundador') return 0;
  const open = SKIN_ROTATIONS.filter((r) => r.sets.includes(d.set ?? 1) && +now >= Date.parse(r.from) && +now < Date.parse(r.to));
  return Math.max(0, ...open.map((r) => Date.parse(r.to)));
}

/** tickets kept, skins bought and the one each footballer wears (by footballer id) */
export interface SkinSave { tickets: number; owned: string[]; on: Record<string, string> }

const state = (s: SaveData): SkinSave => (s.skins ??= { tickets: 0, owned: [], on: {} });
export const skinTickets = (s: SaveData) => s.skins?.tickets ?? 0;
export const hasSkin = (s: SaveData, id: string) => !!s.skins?.owned.includes(id);
/** 4.01: the skin of this footballer in somebody else's list (from the server): only a real skin of that same footballer */
export const skinIn = (on: Record<string, string> | null | undefined, player: number): SkinDef | null => { const d = SKIN_BY_ID.get(on?.[String(player)] ?? ''); return d?.player === player ? d : null; };
export const wornSkin = (s: SaveData, player: number): SkinDef | null => SKIN_BY_ID.get(s.skins?.on[String(player)] ?? '') ?? null;

/** skins given (gift events): kept even without the footballer, and never put on by themselves. True if one was missing */
export function grantSkins(s: SaveData, ids: readonly string[]): boolean {
  const miss = ids.filter((id) => SKIN_BY_ID.has(id) && !hasSkin(s, id));
  if (miss.length) state(s).owned.push(...new Set(miss));
  return miss.length > 0;
}

/** tickets given (codes) */
export const giveTickets = (s: SaveData, n: number) => { state(s).tickets += n; };

export function buyTickets(s: SaveData, n: number): boolean {
  if (!Number.isInteger(n) || n < 1 || s.coins < n * TICKET_PRICE) return false;
  s.coins -= n * TICKET_PRICE;
  state(s).tickets += n;
  return true;
}

export type SkinBlock = 'tuya' | 'fuera' | 'tickets' | null;
/** why a skin can't be bought now, or null */
export function skinBlock(s: SaveData, id: string, now: number | Date = Date.now()): SkinBlock {
  const d = SKIN_BY_ID.get(id);
  if (!d || hasSkin(s, id)) return 'tuya';
  if (!skinSaleEnd(d, now)) return 'fuera';
  return skinTickets(s) < SKIN_PRICE[d.rarity] ? 'tickets' : null;
}

/** buys it and puts it on; without the footballer it waits in the wardrobe */
export function buySkin(s: SaveData, id: string, now: number | Date = Date.now()): boolean {
  if (skinBlock(s, id, now)) return false;
  const d = SKIN_BY_ID.get(id)!, st = state(s);
  st.tickets -= SKIN_PRICE[d.rarity];
  st.owned.push(id);
  if (s.owned[String(d.player)]) st.on[String(d.player)] = id;
  return true;
}

/** id null: the usual look */
export function wearSkin(s: SaveData, player: number, id: string | null): boolean {
  if (id === null) { if (s.skins) delete s.skins.on[String(player)]; return true; }
  if (!hasSkin(s, id) || SKIN_BY_ID.get(id)?.player !== player || !s.owned[String(player)]) return false;
  state(s).on[String(player)] = id;
  return true;
}

export function sanitizeSkins(v: unknown): SkinSave | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  // an unknown skin id is kept: a save from a newer version must not lose what was bought
  const owned = Array.isArray(o.owned) ? [...new Set(o.owned.filter((k): k is string => typeof k === 'string' && /^\d+-[a-z0-9-]{1,40}$/.test(k)))] : [];
  const on: Record<string, string> = {};
  for (const [k, id] of Object.entries((o.on && typeof o.on === 'object' ? o.on : {}) as Record<string, unknown>)) if (typeof id === 'string' && owned.includes(id) && id.startsWith(`${k}-`)) on[k] = id;
  const tickets = Math.max(0, Math.min(9999, Math.floor(Number(o.tickets) || 0)));
  return tickets || owned.length ? { tickets, owned, on } : undefined;
}
