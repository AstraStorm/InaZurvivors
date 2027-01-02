/**
 * Animated skins: what moves in each portrait. The drawing is ui/skinPixels.ts (pixels) and ui/skinLive.ts (the element);
 * here there is only data, in native pixels of the 64x64 portrait.
 *
 * HOW TO ADD ONE: register the skin in systems/skins.ts (SKINS), bake its art with tools/founder_assets.py and add an entry
 * here with the same id. Everything except `energy`, `face` and `reveal` is optional: a skin with just `eyes` only blinks.
 * See PIONEROS.md.
 */
/** x0, y0, x1, y1 (the last ones not included) */
export type Box = readonly [number, number, number, number];
export type Rgb = readonly [number, number, number];
/** which pixels: inside one of the boxes, outside `not`, and with that hue (degrees), saturation and value (0..1) */
export interface Mask { box?: readonly Box[]; not?: readonly Box[]; hue?: readonly [number, number]; sat?: readonly [number, number]; val?: readonly [number, number] }

/** a piece of the portrait that moves by whole pixels: hair, cloth, shoulders */
export interface MoveLayer {
  mask: Mask; axis: 'x' | 'y'; /** pixels */ amp: number; /** seconds */ period: number; phase?: number;
  /** the side that stays still; the far side moves the full amplitude. Without it the piece goes one way and comes back (breathing) */
  pin?: 'top' | 'bottom' | 'left' | 'right';
  /** wave along the piece: turns per pixel */ ripple?: number;
}
/** pixels that light up and down; `flicker` like a fire, without it like breathing */
export interface GlowLayer { mask: Mask; color: Rgb; /** 0..1 */ amount: number; period: number; phase?: number; flicker?: boolean }
export interface EyesDef { boxes: readonly Box[]; /** the pixels of the eye */ pick: Mask; /** eyelid */ lid: Rgb; /** the closed line, at this row */ line: Rgb; row: number; /** seconds between blinks */ every: readonly [number, number] }
/** a shine crossing the metal */
export interface ShineDef { mask: Mask; color: Rgb; every: number; /** seconds it takes to cross */ last: number; phase?: number }
/** a four-pointed star on a gem */
export interface GemDef { x: number; y: number; color: Rgb; every: number; phase?: number; size?: 1 | 2 | 3 }
export type ParticleKind = 'brasa' | 'chispa' | 'luz' | 'pluma';
export interface ParticleDef { kind: ParticleKind; n: number; colors: readonly [Rgb, Rgb, Rgb]; /** where they are born */ from: Box; /** seconds of life */ life: number; behind?: boolean }
/** small discharges running down a mask */
export interface ArcDef { mask: Mask; every: readonly [number, number]; /** seconds */ last: number; len: number }
export type SpecialKind = 'llamas' | 'descarga' | 'halo';
export interface SpecialDef { kind: SpecialKind; /** seconds between two */ every: readonly [number, number]; /** seconds it lasts */ last: number }

export interface SkinAnimDef {
  /** energy colours, light to dark */ energy: readonly [Rgb, Rgb, Rgb];
  /** no effect is drawn over this box */ face: Box;
  eyes?: EyesDef; move?: readonly MoveLayer[]; glow?: readonly GlowLayer[]; shine?: readonly ShineDef[]; gems?: readonly GemDef[];
  particles?: readonly ParticleDef[]; arcs?: readonly ArcDef[]; special?: SpecialDef;
  /** how it comes out in the prize scene, and its sound */ reveal: 'fuego' | 'rayo' | 'luz';
}

const GOLD: Mask = { hue: [30, 62], sat: [.3, 1], val: [.55, 1] };
const WARM: Rgb = [255, 226, 130];

export const SKIN_ANIMS: Record<string, SkinAnimDef> = {
  /** Axel Blaze Encapuchado: fire held back under the hood */
  '1085-llama-origen': {
    energy: [[255, 240, 170], [255, 168, 48], [214, 70, 20]], face: [19, 31, 45, 53], reveal: 'fuego',
    eyes: { boxes: [[20, 35, 27, 40], [37, 35, 44, 40]], pick: { sat: [0, .2], val: [.14, .75] }, lid: [56, 29, 12], line: [22, 14, 10], row: 38, every: [3, 6] },
    move: [
      { mask: { box: [[0, 48, 27, 64], [37, 48, 64, 64]] }, axis: 'y', amp: -1, period: 3.8 }, // the shoulders breathe
      { mask: { box: [[18, 0, 46, 13]] }, axis: 'x', amp: 1, period: 5.2, pin: 'bottom' }, // the tip of the hood
      { mask: { box: [[16, 36, 21, 47], [43, 36, 48, 47]], sat: [0, .2], val: [.55, 1] }, axis: 'x', amp: 1, period: 3.1, pin: 'top', phase: .3 }, // the white locks
    ],
    glow: [
      { mask: { box: [[13, 26, 51, 53]], hue: [30, 62], sat: [.3, 1], val: [.4, 1], not: [[22, 42, 42, 53]] }, color: [255, 190, 80], amount: .34, period: 1.3, flicker: true }, // inner edge of the hood
      { mask: { box: [[14, 40, 50, 53]], hue: [330, 372], sat: [.5, 1], val: [.1, .5] }, color: [226, 84, 30], amount: .38, period: 1.1, flicker: true, phase: .4 }, // the red lining
      { mask: { box: [[28, 15, 36, 23], [27, 53, 37, 62]], hue: [8, 32], sat: [.6, 1], val: [.5, 1] }, color: [255, 214, 120], amount: .5, period: 2.4 }, // the embers of the crown and the brooch
    ],
    shine: [
      { mask: { ...GOLD, box: [[12, 8, 52, 32]] }, color: [255, 250, 214], every: 5.2, last: .9 },
      { mask: { ...GOLD, box: [[24, 50, 40, 64]] }, color: [255, 250, 214], every: 5.2, last: .5, phase: 1.1 },
    ],
    gems: [{ x: 31, y: 19, color: WARM, every: 4.4, size: 2 }, { x: 32, y: 57, color: WARM, every: 5.6, phase: 2.1, size: 1 }],
    particles: [{ kind: 'brasa', n: 11, colors: [[255, 214, 110], [255, 150, 44], [232, 92, 28]], from: [2, 44, 62, 62], life: 2.6 }],
    special: { kind: 'llamas', every: [7, 10], last: 2.2 },
  },
  /** Super Zanark (Zanark Zeta): emerald electricity */
  '900401-tormenta': {
    energy: [[226, 255, 236], [64, 232, 142], [16, 140, 92]], face: [25, 27, 47, 52], reveal: 'rayo',
    eyes: { boxes: [[26, 36, 31, 39], [41, 36, 46, 39]], pick: { sat: [0, .2], val: [.34, 1] }, lid: [122, 70, 52], line: [26, 20, 22], row: 37, every: [3, 6] },
    move: [
      { mask: { box: [[0, 54, 24, 64], [40, 54, 64, 64]] }, axis: 'y', amp: -1, period: 3.2 },
      { mask: { box: [[17, 0, 31, 9]] }, axis: 'x', amp: 1, period: 2.3, pin: 'bottom' }, // each tuft at its own pace
      { mask: { box: [[33, 0, 50, 7]] }, axis: 'x', amp: 1, period: 2.9, pin: 'bottom', phase: .45 },
      { mask: { box: [[52, 7, 64, 18]] }, axis: 'y', amp: -1, period: 2.6, pin: 'left', phase: .2 }, // the right spike
      { mask: { box: [[6, 20, 18, 31]] }, axis: 'y', amp: -1, period: 3.4, pin: 'right', phase: .6 }, // the white ears
      { mask: { box: [[52, 18, 64, 28]] }, axis: 'y', amp: -1, period: 3.1, pin: 'left', phase: .1 },
    ],
    glow: [
      { mask: { hue: [125, 165], sat: [.45, 1], val: [.3, 1] }, color: [150, 255, 190], amount: .42, period: 1.9 }, // every emerald
      { mask: { ...GOLD, not: [[24, 30, 48, 46]] }, color: [214, 255, 190], amount: .2, period: 1.9, phase: .5 },
    ],
    shine: [
      { mask: { ...GOLD, box: [[20, 14, 52, 29]] }, color: [255, 255, 226], every: 4.6, last: .7 },
      { mask: { ...GOLD, box: [[0, 40, 64, 64]], not: [[24, 27, 48, 52]] }, color: [255, 255, 226], every: 4.6, last: .9, phase: .9 },
    ],
    gems: [{ x: 33, y: 21, color: [190, 255, 216], every: 3.8, size: 2 }, { x: 34, y: 59, color: [190, 255, 216], every: 4.7, phase: 1.6, size: 1 }],
    particles: [{ kind: 'chispa', n: 9, colors: [[214, 255, 226], [64, 232, 142], [22, 170, 108]], from: [2, 52, 62, 62], life: 1.1 }],
    arcs: [
      { mask: { box: [[16, 1, 56, 20]], hue: [165, 205], sat: [.3, 1], val: [.15, 1] }, every: [.9, 2.4], last: .26, len: 15 },
      { mask: { box: [[10, 52, 54, 64]] }, every: [1.6, 3.6], last: .2, len: 7 },
    ],
    special: { kind: 'descarga', every: [6, 9], last: 1.1 },
  },
  /** Byron Love: light from above */
  '157-divinidad': {
    energy: [[255, 255, 246], [255, 232, 150], [168, 222, 255]], face: [25, 30, 48, 51], reveal: 'luz',
    eyes: { boxes: [[26, 34, 32, 38], [42, 34, 48, 38]], pick: { hue: [-12, 24], sat: [.68, 1], val: [0, .75] }, lid: [252, 224, 176], line: [92, 46, 22], row: 37, every: [3.4, 6] },
    move: [
      { mask: { box: [[22, 53, 42, 62]] }, axis: 'y', amp: -1, period: 4.4 },
      { mask: { box: [[3, 26, 21, 62]], hue: [40, 80], sat: [.1, .5], val: [.3, 1] }, axis: 'x', amp: -1.3, period: 4.8, pin: 'top', ripple: .03 }, // the long hair, like in water
      { mask: { box: [[47, 26, 62, 62]], hue: [40, 80], sat: [.1, .5], val: [.3, 1] }, axis: 'x', amp: 1.3, period: 5.3, pin: 'top', ripple: .03, phase: .35 },
    ],
    glow: [
      { mask: { box: [[36, 13, 42, 21]], hue: [170, 225], sat: [.15, 1], val: [.3, 1] }, color: [236, 252, 255], amount: .5, period: 3 },
      { mask: { ...GOLD, sat: [.5, 1], box: [[12, 4, 62, 27]] }, color: [255, 250, 210], amount: .16, period: 3.6, phase: .5 },
    ],
    shine: [
      { mask: { ...GOLD, sat: [.48, 1], box: [[12, 4, 62, 27]] }, color: [255, 255, 240], every: 5.6, last: 1.2 },
      { mask: { ...GOLD, sat: [.48, 1], box: [[10, 49, 62, 62]] }, color: [255, 255, 240], every: 5.6, last: 1, phase: 1.5 },
    ],
    gems: [{ x: 38, y: 16, color: [214, 246, 255], every: 4.2, size: 2 }, { x: 20, y: 12, color: [255, 250, 214], every: 6.4, phase: 2.6, size: 1 }, { x: 57, y: 14, color: [255, 250, 214], every: 6.4, phase: 4.2, size: 1 }],
    particles: [
      { kind: 'luz', n: 9, colors: [[255, 246, 196], [255, 226, 128], [214, 240, 255]], from: [3, 34, 61, 62], life: 4.2 },
      { kind: 'pluma', n: 2, colors: [[255, 255, 255], [226, 240, 255], [176, 206, 236]], from: [4, -6, 60, 2], life: 6.5 },
    ],
    special: { kind: 'halo', every: [8, 12], last: 3.2 },
  },
};
export const skinAnim = (id: string | null | undefined): SkinAnimDef | null => (id && SKIN_ANIMS[id]) || null;
