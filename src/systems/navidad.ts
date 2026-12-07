/**
 * Temporada 2 (author): the Christmas footballers. Each one is its own footballer (exclusive «navidad», ids 900700-900705)
 * that keeps the body, field head, torso, skin and stats of the base it comes from (tools/navidad_players.py writes them);
 * only the portrait (C:/Users/axelc/Sprites Inazuma/Custom/Navidad) and the moves are new. Two Christmas techniques and a
 * talent each, from level 1, then one move of the base at 30. What they do in a run: game/navidadEngine.ts; how they look:
 * game/fxNavidad.ts. Hillman Santa Claus is a coach (data/coaches.ts, passive «navidad»).
 *
 * They are kept out of every machine: they come from the second season's pass (author: Clear on the free row, the other
 * five on the premium one; systems/seasonPass.ts season2Draft), and Hillman joins whoever owns the six.
 */
import { tr } from '../i18n/i18n';

export const NAVIDAD_EXCLUSIVE = 'navidad';
/** footballer -> the base it is a variant of (author: Shawn = the Leyenda without scarf) */
export const NAVIDAD_BASE: Record<number, number> = { 900700: 900301, 900701: 1370, 900702: 1364, 900703: 1582, 900704: 1526, 900705: 11 };
export const NAVIDAD_PLAYERS = Object.keys(NAVIDAD_BASE).map(Number);
/** the coach (data/coaches.ts) */
export const NAVIDAD_COACH = 'hillman-navidad';
/** a surprise until the second season opens (like the pass footballers): nowhere in the game unless owned. The first
 *  season ends then; the author still has to set the second one's dates (systems/seasonPass.ts) */
export const NAVIDAD_REVEAL = '2026-12-12T15:00:00+01:00';
export const navidadHidden = (now: number | Date) => +now < Date.parse(NAVIDAD_REVEAL);

/** technique ids (the manifest has them as tools/navidad_players.py TECHS) */
export const XT = {
  zancada: 990101, cometa: 990102, marcha: 990103, vals: 990104, manto: 990105, regalos: 990106,
  robo: 990107, carbon: 990108, cinta: 990109, rebote: 990110, aliento: 990111, colmillo: 990112,
} as const;
export const XTAL = { nariz: 990121, compas: 990122, reservado: 990123, aguafiestas: 990124, yoNo: 990125, horneado: 990126 } as const;
export const isXmasTech = (id: number) => id >= XT.zancada && id <= XT.colmillo;

/** the numbers of every move and talent (k = the talent's scale, talents.ts talentScale) */
export const XN = {
  /** Zancada de Rodolfo: snow trail ahead of Shawn, rivals crossing it slowed */
  trailLen: (lv: number) => 70 + lv * 4, trailSec: (lv: number) => 2.2 + lv * 0.1, trailSlowSec: 1.1,
  /** Cometa de Nochebuena: goes through several rivals in line */
  cometPierce: (lv: number) => 2 + Math.floor((lv - 1) / 3),
  /** Nariz guía: two stars, each this share of the comet's damage */
  noseStar: (k: number) => 0.35 * k,
  /** Marcha de plomo: the rows' distance from Gazelle and how far they march */
  marchSide: (lv: number) => 30 + lv * 2, marchLen: (lv: number) => 110 + lv * 6,
  /** Vals de cristal: the first two balls, the third */
  valsLight: 0.3, valsHeavy: 1.2, valsSlowSec: 1.5,
  /** Al tercer compás: freeze (bosses: slowed, as the game treats control on them) */
  compasFreeze: (k: number) => 0.8 + 0.4 * (k - 1), bossSlowSec: 2,
  /** Manto de Nochebuena: shield on the shared health, share of max health, seconds */
  manto: (lv: number) => 0.06 + 0.008 * (lv - 1), mantoSec: 6,
  /** Reparto de regalos: blast radius, the gift's healing and how long it waits */
  giftR: (lv: number) => 26 + lv * 2, giftHeal: (lv: number) => 0.03 + 0.003 * (lv - 1), giftSec: 12,
  /** Regalo reservado: the shield of a gift picked up at full health, share of Manto's */
  reserved: (k: number) => 0.4 + 0.2 * (k - 1),
  /** Robo de la estrella: the decoy's pull */
  decoyR: (lv: number) => 120 + lv * 6, decoySec: (lv: number) => 2.2 + lv * 0.1,
  /** Carbón de medianoche: a small blast; Aguafiestas widens it */
  coalR: (lv: number) => 30 + lv * 2, partyPooper: (k: number) => 1.7 + 0.2 * (k - 1),
  /** Cinta de envolver: the trap's hold and how many wait on the pitch */
  tapeHold: (lv: number) => 0.9 + lv * 0.06, tapeSec: 10, tapeMax: 3,
  /** Rebote del taller: bounces */
  bounces: (lv: number) => 2 + Math.floor((lv - 1) / 3),
  /** Aliento de canela: the flame's reach and the burn */
  breathR: (lv: number) => 100 + lv * 4, burnSec: 3, burnDps: 0.3,
  /** Recién horneado: the burn left, all at once */
  baked: (k: number) => 1 + 0.4 * (k - 1),
};

/** the talents' own texts (talents.ts TALENTS[..].custom): what they do lives in the engine, not in TalentFx */
const pct = (v: number) => `${Math.round(v * 100)}%`;
const sec = (v: number) => `${(Math.round(v * 10) / 10).toString().replace('.', ',')} s`;
export const XMAS_TALENTS: Record<number, { name: string; text: (k: number) => string }> = {
  [XTAL.nariz]: { name: 'Nariz guía', text: (k) => tr('La primera vez que el Cometa de Nochebuena golpea a un rival ralentizado suelta dos estrellas en diagonal ({x1} de su daño cada una); una vez por tiro', { x1: pct(XN.noseStar(k)) }) },
  [XTAL.compas]: { name: 'Al tercer compás', text: (k) => tr('Si los tres balones del Vals de cristal golpean al mismo rival, el tercero lo congela {x1} (a los jefes los ralentiza)', { x1: sec(XN.compasFreeze(k)) }) },
  [XTAL.reservado]: { name: 'Regalo reservado', text: (k) => tr('Recoger el regalo con la vida llena da un escudo del {x1} del Manto de Nochebuena (no se acumula)', { x1: pct(XN.reserved(k)) }) },
  [XTAL.aguafiestas]: { name: 'Aguafiestas', text: (k) => tr('Si el Carbón de medianoche cae sobre su estrella señuelo, la consume y su explosión es {x1} veces más ancha', { x1: (Math.round(XN.partyPooper(k) * 10) / 10).toString().replace('.', ',') }) },
  [XTAL.yoNo]: { name: 'Yo no he sido', text: () => tr('Si el Rebote del taller golpea a un rival inmovilizado gana un rebote más (uno por disparo)') },
  [XTAL.horneado]: { name: 'Recién horneado', text: (k) => tr('Si el Colmillo de jengibre muerde a un rival en llamas, consume la quemadura y aplica de golpe el {x1} del daño que le quedaba', { x1: pct(XN.baked(k)) }) },
};
