/**
 * Author: «mejora muchas supertécnicas que no lo estaban; animaciones viendo cómo son en realidad». The most used moves that
 * still had the generic recipe (by element and words of the name), each redrawn after its Usage / description on the
 * Inazuma Eleven wiki (inazuma-eleven.fandom.com, read 2026-12-09). Graphics only, normal blending (fxNavidad.ts `play`),
 * nothing stays on the pitch. Only the look: damage, reach and statuses stay the arena's.
 *
 *   blocks    Barrido defensivo (Killer Slide), Ciclón (Cyclone), Paisaje helado (Ice Ground), Gravedad (Onryou),
 *             Sorpresa (Ushiro no Shoumen), Bola falsa (Fake Ball), Embestida (Horn Train), Corte giratorio (Spinning
 *             Cut), Olor embriagador (Good Smell), Campo torbellino (Senpuujin), Placaje extremo (Power Charge)
 *   dribbles  Confusión (Gorimuchuu), Entrada huracán (Shippuu Dash), Pompa de chicle (Fuusen Gum), Zigzag explosivo
 *             (Zigzag Spark), Regate topo (Mogura Feint), Entrada de llamas (Heat Tackle), Equilibrismo (Tamanori
 *             Pierrot), Niebla venenosa (Dokugiri no Jutsu), Superaceleración (Dash Accel), Maldición (Noroi)
 *   shots     Tiro cegador (Shine Drive), Bola de fango (Tsuchi Daruma)
 */
import Phaser from 'phaser';
import { play } from './fxNavidad';

type S = Phaser.Scene;
type G = Phaser.GameObjects.Graphics;
type Pt = { x: number; y: number };
const AIR = 8904;
/** ground decals: just under the footballers standing at y (sprites are sorted by y) */
const under = (y: number) => y - 40;

export type Clasica =
  | 'barrido' | 'ciclon' | 'helado' | 'gravedad' | 'sorpresa' | 'bolafalsa' | 'embestida' | 'cortegiratorio' | 'olor' | 'torbellino' | 'placaje'
  | 'confusion' | 'huracan' | 'chicle' | 'zigzag' | 'topo' | 'llamas' | 'equilibrismo' | 'niebla' | 'aceleracion' | 'maldicion'
  | 'cegador' | 'fango';

const NAMES: [RegExp, Clasica][] = [
  [/^barrido defensivo$|killer slide/i, 'barrido'], [/^cicl[oó]n$|^cyclone$/i, 'ciclon'], [/^paisaje helado$|ice ground|land of ice/i, 'helado'],
  [/^gravedad$|ghost pull|onryou/i, 'gravedad'], [/^sorpresa$|about face/i, 'sorpresa'], [/^bola falsa$|fake ball/i, 'bolafalsa'],
  [/^embestida$|horn train/i, 'embestida'], [/^corte giratorio$|spinning cut/i, 'cortegiratorio'], [/^olor embriagador$|sleeping dust|good smell/i, 'olor'],
  [/^campo torbellino$|whirlwind force|senpuujin/i, 'torbellino'], [/^placaje extremo$|power charge/i, 'placaje'],
  [/^confusi[oó]n$|bewildered/i, 'confusion'], [/^entrada hurac[aá]n$|flurry dash/i, 'huracan'], [/^pompa de chicle$|bubble gum/i, 'chicle'],
  [/^zigzag explosivo$|zigzag spark/i, 'zigzag'], [/^regate topo$|mole fake/i, 'topo'], [/^entrada de llamas$|heat tackle/i, 'llamas'],
  [/^equilibrismo$|rodeo clown/i, 'equilibrismo'], [/^niebla venenosa$|poison fog/i, 'niebla'], [/^superaceleraci[oó]n$|dash accel/i, 'aceleracion'],
  [/^maldici[oó]n$|black magic/i, 'maldicion'], [/^tiro cegador$|shine drive/i, 'cegador'], [/^bola de fango$|dirt ball/i, 'fango'],
];
export function clasicaOf(name: string): Clasica | null {
  const n = name.trim();
  return NAMES.find(([r]) => r.test(n))?.[1] ?? null;
}

const ease = (k: number) => 1 - (1 - k) ** 3;
function swirl(g: G, x: number, y: number, r: number, rot: number, color: number, alpha: number, w = 2, turns = 2.2, flat = 0.5) {
  g.lineStyle(w, color, alpha).beginPath();
  for (let i = 0; i <= 30; i++) { const u = i / 30, a = rot + u * Math.PI * 2 * turns, rr = r * (0.2 + u * 0.8), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * flat; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.strokePath();
}
function puff(g: G, x: number, y: number, r: number, color: number, alpha: number) {
  g.fillStyle(color, alpha).fillCircle(x, y, r).fillCircle(x - r * 0.7, y + r * 0.2, r * 0.75).fillCircle(x + r * 0.7, y + r * 0.25, r * 0.7);
}
function leg(g: G, x: number, y: number, ang: number, len: number, color: number, alpha: number) { // a leg with its boot, from the hip (x, y)
  const c = Math.cos(ang), s = Math.sin(ang);
  g.lineStyle(5, color, alpha).lineBetween(x, y, x + c * len, y + s * len);
  g.fillStyle(0x1a1a1a, alpha).fillEllipse(x + c * (len + 3), y + s * (len + 3), 9, 6);
}
function star4(g: G, x: number, y: number, r: number, color: number, alpha: number) {
  g.fillStyle(color, alpha).fillTriangle(x - r, y, x + r, y, x, y - r * 0.25).fillTriangle(x - r, y, x + r, y, x, y + r * 0.25)
    .fillTriangle(x, y - r, x, y + r, x - r * 0.25, y).fillTriangle(x, y - r, x, y + r, x + r * 0.25, y);
}
function iceBlock(g: G, x: number, y: number, h: number, alpha: number) {
  g.fillStyle(0xbfeaff, 0.55 * alpha).fillPoints([{ x: x - 11, y }, { x: x - 13, y: y - h * 0.6 }, { x: x - 6, y: y - h }, { x: x + 9, y: y - h * 0.95 }, { x: x + 13, y: y - h * 0.4 }, { x: x + 10, y }], true);
  g.lineStyle(1.5, 0xffffff, 0.9 * alpha).strokePoints([{ x: x - 11, y }, { x: x - 13, y: y - h * 0.6 }, { x: x - 6, y: y - h }, { x: x + 9, y: y - h * 0.95 }, { x: x + 13, y: y - h * 0.4 }, { x: x + 10, y }], true);
  g.lineStyle(1, 0xffffff, 0.7 * alpha).lineBetween(x - 6, y - h * 0.8, x - 2, y - h * 0.45);
}
function watermelon(g: G, x: number, y: number, r: number, alpha: number) {
  g.fillStyle(0x1f7a2a, alpha).fillCircle(x, y, r);
  g.lineStyle(2, 0x0d4a12, alpha);
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(x + i * r * 0.32, y, r * 0.95, -1.2, 1.2); g.strokePath(); }
  g.fillStyle(0xffffff, 0.35 * alpha).fillEllipse(x - r * 0.35, y - r * 0.45, r * 0.5, r * 0.25);
}
function spiritHand(g: G, x: number, y: number, h: number, sway: number, alpha: number) { // a purple hand rising from the swamp
  g.lineStyle(5, 0x3a0d5a, alpha).lineBetween(x, y, x + sway, y - h);
  const hx = x + sway, hy = y - h;
  g.fillStyle(0x7a2ab8, alpha).fillEllipse(hx, hy, 9, 8);
  for (let i = 0; i < 4; i++) g.lineStyle(2.5, 0xa86ae8, alpha).lineBetween(hx - 3 + i * 2, hy - 2, hx - 5 + i * 3.4, hy - 9 + Math.abs(i - 1.5));
}
function zzz(g: G, x: number, y: number, k: number, alpha: number) {
  for (let i = 0; i < 3; i++) {
    const s = 3 + i * 1.6, px = x + i * 6 + Math.sin(k * 6 + i) * 2, py = y - i * 8 - k * 10;
    g.lineStyle(1.6, 0xff9ad8, alpha).lineBetween(px - s, py - s, px + s, py - s).lineBetween(px + s, py - s, px - s, py + s).lineBetween(px - s, py + s, px + s, py + s);
  }
}

// ================================================================ blocks
/** a block at (x, y) with reach `r`, aimed at `ang` (the closest rival); `hits` are the rivals it reaches */
export function clasicaBlock(scene: S, kind: Clasica, x: number, y: number, r: number, ang: number, lv: number, hits: Pt[]) {
  const c = Math.cos(ang), s = Math.sin(ang), big = 1 + lv * 0.04;
  switch (kind) {
    case 'barrido': // a slide so fast it looks like many legs: a fan of kicking legs and boots along the ground, dust behind
      play(scene, x, y, y + 2, 520, (g, k) => {
        const d = ease(Math.min(1, k * 1.6)) * r * 1.1, hx = c * d, hy = s * d, a = 1 - Math.max(0, k - 0.7) * 3;
        for (let i = 0; i < 10; i++) g.fillStyle(0xc8a87a, 0.45 * (1 - k)).fillCircle(hx * (i / 10) - s * Math.sin(i * 2.3) * 6, hy * (i / 10) + 8 + c * Math.sin(i * 1.7) * 3, 4 + i * 0.9);
        g.fillStyle(0xffffff, 0.35 * a).fillEllipse(hx + c * 10, hy + s * 10 + 2, 46 * big, 24 * big); // the blur of the kicking legs
        for (let i = 0; i < 10; i++) leg(g, hx, hy - 4, ang + Math.sin(k * 60 + i * 0.7) * 1.1 - 0.15, 22 * big, i % 2 ? 0x2b4aa8 : 0xf2d3a8, (1 - i * 0.07) * a);
        g.lineStyle(2, 0xffffff, 0.6 * (1 - k)).lineBetween(hx - c * 30 - s * 8, hy - s * 30 + c * 8, hx - s * 8, hy + c * 8).lineBetween(hx - c * 26 + s * 8, hy - s * 26 - c * 8, hx + s * 8, hy - c * 8);
      });
      break;
    case 'ciclon': // swirls of wind from the kicking leg run to the rival, rise from the field and become a cyclone that lifts them
      play(scene, x, y, AIR, 760, (g, k, t) => {
        const run = Math.min(1, k * 2.4);
        for (let i = 0; i < 3; i++) swirl(g, c * r * run * (0.4 + i * 0.25), s * r * run * (0.4 + i * 0.25) + 4, 8 + i * 3, t * 14 + i, 0xbff4ff, (1 - k) * 0.8, 2, 1.4);
        if (k > 0.35) for (const h of hits.length ? hits : [{ x: x + c * r, y: y + s * r }]) {
          const u = (k - 0.35) / 0.65, hx = h.x - x, hy = h.y - y + 8;
          for (let j = 0; j < 6; j++) { const wy = hy - j * 9 * u * big, w = (8 + j * 4) * big; g.lineStyle(2.5, j % 2 ? 0xe8fbff : 0x9fe4ff, 0.85 * (1 - Math.max(0, u - 0.75) * 4)); g.strokeEllipse(hx + Math.sin(t * 20 + j) * 3, wy, w * 2, w * 0.55); }
        }
      });
      break;
    case 'helado': // a captivating ice-skating display: a skate trail curls on a sheet of ice and the rivals freeze in blocks
      play(scene, x, y, under(y), 820, (g, k) => {
        const R = r * ease(Math.min(1, k * 2)) * 1.1;
        const fade = 1 - Math.max(0, k - 0.7) * 3;
        g.fillStyle(0x9fdcff, 0.55 * fade).fillEllipse(0, 6, R * 2, R * 1.05);
        g.fillStyle(0xe8fbff, 0.5 * fade).fillEllipse(-R * 0.25, 2, R * 1.1, R * 0.45);
        g.lineStyle(2, 0xffffff, 0.9 * fade).strokeEllipse(0, 6, R * 2, R * 1.05);
        for (let i = 0; i < 6; i++) star4(g, Math.cos(i * 1.1) * R * 0.7, 6 + Math.sin(i * 1.1) * R * 0.35, 3 + (i % 2) * 2, 0xffffff, fade);
        g.lineStyle(2, 0x9fe4ff, 0.9 * (1 - k)).beginPath();
        for (let i = 0; i <= 40 * Math.min(1, k * 1.8); i++) { const a = i * 0.35, rr = R * (0.15 + i / 55); i ? g.lineTo(Math.cos(a) * rr, 6 + Math.sin(a) * rr * 0.5) : g.moveTo(0, 6); }
        g.strokePath();
      });
      for (const h of hits) play(scene, h.x, h.y + 8, h.y + 9, 900, (g, k) => { if (k > 0.3) iceBlock(g, 0, 0, 30 * Math.min(1, (k - 0.3) * 5), 1 - Math.max(0, k - 0.8) * 5); });
      break;
    case 'gravedad': // a black and purple sphere set on the field, waves run out and a swamp of spirit hands grabs the rivals
      play(scene, x, y, under(y), 900, (g, k, t) => {
        g.fillStyle(0x2a0a3a, 0.9 * (1 - k)).fillCircle(0, 2, 6 + k * 4);
        g.lineStyle(2, 0xb86ae8, 0.8 * (1 - k)).strokeCircle(0, 2, 7 + k * 4);
        for (let i = 0; i < 3; i++) { const w = ((k * 2.2 + i / 3) % 1) * r; g.lineStyle(3, 0x5a1a8a, 0.6 * (1 - w / r)).strokeEllipse(0, 6, w * 2, w); }
        void t;
      });
      for (const h of hits.length ? hits : [{ x: x + c * r * 0.7, y: y + s * r * 0.7 }]) play(scene, h.x, h.y + 8, h.y + 9, 900, (g, k, t) => {
        if (k < 0.25) return;
        const u = Math.min(1, (k - 0.25) * 4), a = 1 - Math.max(0, k - 0.85) * 6;
        g.fillStyle(0x1a0628, 0.75 * a).fillEllipse(0, 0, 34, 12);
        g.fillStyle(0x5a1a8a, 0.5 * a).fillEllipse(0, 0, 26, 8);
        for (let i = 0; i < 4; i++) spiritHand(g, -12 + i * 8, 0, (10 + i % 2 * 6) * u, Math.sin(t * 8 + i) * 3, a);
      });
      break;
    case 'sorpresa': // a burst of gale where he was, the same burst behind the rival and a knee strike
      play(scene, x, y, AIR, 620, (g, k) => {
        const tx = (hits[0]?.x ?? x + c * r) - x + c * 14, ty = (hits[0]?.y ?? y + s * r) - y + s * 14 - 4;
        if (k < 0.45) for (let i = 0; i < 6; i++) { const a = i * 1.05; g.lineStyle(2, 0xe8fbff, 1 - k * 2).lineBetween(Math.cos(a) * 6, Math.sin(a) * 4, Math.cos(a) * (10 + k * 40), Math.sin(a) * (6 + k * 24)); }
        if (k > 0.3) { const u = (k - 0.3) / 0.7; for (let i = 0; i < 6; i++) { const a = i * 1.05; g.lineStyle(2, 0xffffff, 1 - u).lineBetween(tx + Math.cos(a) * 5, ty + Math.sin(a) * 3, tx + Math.cos(a) * (8 + u * 30), ty + Math.sin(a) * (5 + u * 18)); }
          if (u > 0.25 && u < 0.7) { g.fillStyle(0xfff2a8, 0.9).fillCircle(tx - c * 10, ty - s * 10, 7); star4(g, tx - c * 10, ty - s * 10, 14, 0xffffff, 0.9); } }
      });
      break;
    case 'bolafalsa': // he runs past and swaps the ball for a watermelon: the rival is left with a watermelon on his foot
      for (const h of hits.length ? hits.slice(0, 3) : [{ x: x + c * r, y: y + s * r }]) play(scene, h.x, h.y + 4, AIR, 900, (g, k) => {
        if (k < 0.2) { g.lineStyle(2, 0xffffff, 0.8).lineBetween(-20 + k * 100, -6, -4 + k * 100, -6); return; }
        const pop = Math.min(1, (k - 0.2) * 6), a = 1 - Math.max(0, k - 0.8) * 5;
        watermelon(g, 6, -2, 7 * pop, a);
        if (k > 0.35) { g.fillStyle(0xffffff, a).fillCircle(-2, -34, 5); g.lineStyle(2, 0x222222, a).lineBetween(-2, -37, -2, -33); g.fillStyle(0x222222, a).fillCircle(-2, -31, 0.8); }
      });
      break;
    case 'embestida': // arms out like horns, a sprint with a dust cloud behind and a head-on charge that throws the rival up
      play(scene, x, y, y + 1, 640, (g, k) => {
        const d = ease(Math.min(1, k * 1.7)) * r, hx = c * d, hy = s * d - 8;
        for (let i = 0; i < 5; i++) puff(g, hx - c * (8 + i * 9), hy + 12 - s * (8 + i * 9), 4 + i * 1.4, 0xc8a87a, 0.45 * (1 - k));
        for (const sd of [-1, 1]) { const bx = hx - s * sd * 6, by = hy + c * sd * 6; g.lineStyle(4, 0xf2e8d0, 1 - Math.max(0, k - 0.75) * 4).beginPath().moveTo(bx, by).lineTo(bx + c * 12 - s * sd * 5, by + s * 12 + c * sd * 5).lineTo(bx + c * 16 - s * sd * 1, by + s * 16 + c * sd * 1).strokePath(); }
        if (k > 0.55) star4(g, hx + c * 14, hy + s * 14, 12 * (1 - k) * 2.5, 0xffe066, 0.9);
      });
      break;
    case 'cortegiratorio': // a spinning kick that raises an arc-shaped wall of blue energy across the rival's way
      play(scene, x, y, y + 3, 700, (g, k) => {
        const u = ease(Math.min(1, k * 2.2)), a = 1 - Math.max(0, k - 0.7) * 3.3, R = r * 0.9, h = 30 * big * u;
        for (let i = -6; i <= 6; i++) {
          const a0 = ang + (i / 6) * 1.1, px = Math.cos(a0) * R, py = Math.sin(a0) * R * 0.6 + 6, hh = h * (1 - Math.abs(i) / 9);
          g.lineStyle(4, 0x6ad8ff, 0.75 * a).lineBetween(px, py, px, py - hh);
          g.lineStyle(1.5, 0xffffff, 0.9 * a).lineBetween(px, py - hh * 0.3, px, py - hh);
        }
        g.lineStyle(2, 0xbff4ff, 0.8 * a).beginPath().arc(0, 6, R, ang - 1.1, ang + 1.1).strokePath();
        if (k < 0.35) g.lineStyle(3, 0xffffff, 0.8).strokeEllipse(0, -6, 30 * (1 - k * 2), 10);
      });
      break;
    case 'olor': // a spin in shining dust, then a pink mist that spreads to the rivals and sends them to sleep
      play(scene, x, y, AIR, 980, (g, k, t) => {
        if (k < 0.4) for (let i = 0; i < 10; i++) { const a = t * 8 + i * 0.63, rr = 12 + i % 3 * 4; star4(g, Math.cos(a) * rr, -10 + Math.sin(a) * rr * 0.5, 3, 0xfff2ff, 0.9); }
        const u = Math.max(0, (k - 0.25) / 0.75), a = 1 - Math.max(0, k - 0.8) * 5;
        for (let i = 0; i < 8; i++) { const an = ang + (i - 3.5) * 0.25, d = u * r * (0.5 + (i % 3) * 0.25); puff(g, Math.cos(an) * d, Math.sin(an) * d - 4, 8 + u * 6, i % 2 ? 0xffb8e8 : 0xff8ad0, 0.35 * a); }
      });
      for (const h of hits) play(scene, h.x + 6, h.y - 30, AIR, 1100, (g, k) => { if (k > 0.45) zzz(g, 0, 0, k, 1 - Math.max(0, k - 0.85) * 6); });
      break;
    case 'torbellino': // a handstand spin wrapped in veils of wind: a whirlwind that draws the ball in and blows the rival away
      play(scene, x, y, AIR, 760, (g, k, t) => {
        const a = 1 - Math.max(0, k - 0.75) * 4, R = r * (0.5 + ease(Math.min(1, k * 2)) * 0.6);
        for (let j = 0; j < 5; j++) g.lineStyle(2.5, j % 2 ? 0xe8fbff : 0x9fe4ff, 0.7 * a).strokeEllipse(Math.sin(t * 18 + j) * 2, 4 - j * 7, (R - j * 4) * 2 * 0.6, (R - j * 4) * 0.4);
        for (let i = 0; i < 4; i++) { const an = t * 16 + i * 1.57; leg(g, 0, -10, an, 13, 0x2b4aa8, 0.8 * a); }
        swirl(g, 0, 6, R, t * 10, 0xffffff, 0.5 * a, 1.5, 2);
      });
      break;
    case 'placaje': // fists punched together, yellow energy gathers while rocks rise from the field, then the shoulder charge
      play(scene, x, y, y + 2, 820, (g, k) => {
        if (k < 0.5) {
          const u = k / 0.5;
          g.fillStyle(0xffe066, 0.35 + u * 0.4).fillCircle(0, -12, 8 + u * 10);
          for (let i = 0; i < 6; i++) { const a = i * 1.05, d = 18 + i % 2 * 6, hy = Math.min(1, u * 2) * 8; g.fillStyle(0x8a6a4a, 1).fillPoints([{ x: Math.cos(a) * d - 4, y: Math.sin(a) * d * 0.5 + 8 }, { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.5 + 8 - hy }, { x: Math.cos(a) * d + 5, y: Math.sin(a) * d * 0.5 + 8 }], true); }
        } else {
          const u = (k - 0.5) / 0.5, d = ease(u) * r;
          for (let i = 0; i < 6; i++) { const a = i * 1.05 + u * 3; g.fillStyle(0x8a6a4a, 1 - u).fillRect(c * d + Math.cos(a) * (10 + u * 40), s * d - 6 + Math.sin(a) * (6 + u * 24), 5, 5); }
          g.fillStyle(0xffe066, 0.8 * (1 - u)).fillEllipse(c * d, s * d - 10, 26, 18);
          g.lineStyle(3, 0xfff2a8, 1 - u).strokeEllipse(c * d, s * d - 10, 30 + u * 20, 20 + u * 12);
        }
      });
      break;
  }
}

// ================================================================ dribbles
/** a dribble from (x, y) towards (tx, ty) */
export function clasicaDribble(scene: S, kind: Clasica, x: number, y: number, tx: number, ty: number, lv: number) {
  const dx = tx - x, dy = ty - y, ang = Math.atan2(dy, dx), c = Math.cos(ang), s = Math.sin(ang), dist = Math.hypot(dx, dy) || 1, big = 1 + lv * 0.04;
  switch (kind) {
    case 'confusion': // a cloud of dust kicked up round the rival: he loses sight of the ball
      play(scene, tx, ty + 6, AIR, 900, (g, k, t) => {
        const u = ease(Math.min(1, k * 2.5)) * big, a = 1 - Math.max(0, k - 0.7) * 3.3;
        for (let i = 0; i < 9; i++) { const an = i * 0.7 + t * 1.5, d = 10 + (i % 3) * 9; puff(g, Math.cos(an) * d * u, Math.sin(an) * d * 0.5 * u - 8, 9 * u, i % 2 ? 0xd8c8a8 : 0xbfa880, 0.6 * a); }
        if (k > 0.3) { g.lineStyle(2, 0x555555, 0.8 * a); for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(-6 + i * 12, -34, 4, 0, Math.PI * 1.6); g.strokePath(); } }
      });
      break;
    case 'huracan': // he runs like the wind: green-white wind lines and after-images along the dash
      play(scene, x, y, AIR, 520, (g, k) => {
        const u = ease(Math.min(1, k * 1.6)), a = 1 - Math.max(0, k - 0.6) * 2.5;
        for (let i = 0; i < 4; i++) { const p = u - i * 0.12; if (p <= 0) continue; g.fillStyle(0xbff4ff, 0.35 * a * (1 - i * 0.2)).fillEllipse(dx * p, dy * p - 12, 12, 22); }
        for (let i = 0; i < 7; i++) { const o = (i - 3) * 5, p0 = Math.max(0, u - 0.5), p1 = u; g.lineStyle(i % 2 ? 1.5 : 2.5, i % 2 ? 0xffffff : 0x9fffd0, 0.8 * a).lineBetween(dx * p0 - s * o, dy * p0 - 10 + c * o, dx * p1 - s * o, dy * p1 - 10 + c * o); }
      });
      break;
    case 'chicle': // the ball on his mouth blown into a huge pink bubblegum that grows at the rival and pops in his face
      play(scene, x, y, AIR, 900, (g, k) => {
        const mx = dx * 0.55, my = dy * 0.55 - 16;
        if (k < 0.7) {
          const u = k / 0.7, R = 4 + u * u * 22;
          g.fillStyle(0xff7ad0, 0.85).fillCircle(mx * u, my * u - 4, R);
          g.fillStyle(0xffffff, 0.6).fillEllipse(mx * u - R * 0.35, my * u - 4 - R * 0.4, R * 0.5, R * 0.3);
          g.lineStyle(1.5, 0xd8409a, 0.9).strokeCircle(mx * u, my * u - 4, R);
        } else {
          const u = (k - 0.7) / 0.3;
          for (let i = 0; i < 10; i++) { const a = i * 0.63; g.fillStyle(0xff7ad0, 1 - u).fillEllipse(mx + Math.cos(a) * (14 + u * 26), my - 4 + Math.sin(a) * (10 + u * 18), 7, 4); }
          star4(g, mx, my - 4, 22 * (1 - u), 0xffffff, 1 - u);
        }
      });
      break;
    case 'zigzag': // leaps left and right raising blue sparks, they gather into one spark that zigzags into the rival
      play(scene, x, y, AIR, 760, (g, k, t) => {
        if (k < 0.45) for (let i = 0; i < 8; i++) { const a = t * 20 + i * 0.8, d = 8 + Math.sin(t * 40 + i) * 6; g.lineStyle(1.5, 0x6ad8ff, 0.9).lineBetween(Math.cos(a) * d, -12 + Math.sin(a) * d, Math.cos(a) * (d + 5), -12 + Math.sin(a) * (d + 5)); }
        if (k > 0.3) {
          const u = Math.min(1, (k - 0.3) / 0.5), a = 1 - Math.max(0, k - 0.85) * 6;
          g.lineStyle(3, 0x6ad8ff, a).beginPath().moveTo(0, -12);
          for (let i = 1; i <= 8; i++) { const p = (i / 8) * u, z = (i % 2 ? 1 : -1) * 12 * (i < 8 ? 1 : 0); g.lineTo(dx * p - s * z, dy * p - 12 + c * z); }
          g.strokePath();
          g.lineStyle(1.2, 0xffffff, a).beginPath().moveTo(0, -12);
          for (let i = 1; i <= 8; i++) { const p = (i / 8) * u, z = (i % 2 ? 1 : -1) * 12 * (i < 8 ? 1 : 0); g.lineTo(dx * p - s * z, dy * p - 12 + c * z); }
          g.strokePath();
          if (u >= 1) star4(g, dx, dy - 12, 14, 0xbff4ff, a);
        }
      });
      break;
    case 'topo': // the ball tunnels like a mole: a line of molehills runs under the rival and the ball pops out behind him
      play(scene, x, y, under(y), 900, (g, k) => {
        const reach = dist + 30, u = Math.min(1, k * 1.5), n = Math.floor(u * 9);
        for (let i = 0; i < n; i++) { const p = (i / 9) * reach, mx = c * p + Math.sin(i * 1.7) * 4, my = s * p + 8; g.fillStyle(0x7a5a3a, 0.9 * (1 - Math.max(0, k - 0.8) * 5)).fillEllipse(mx, my, 12, 6); g.fillStyle(0x5a3e22, 0.9 * (1 - Math.max(0, k - 0.8) * 5)).fillEllipse(mx, my - 2, 8, 4); }
        if (k > 0.68) { const v = (k - 0.68) / 0.32, ex = c * reach, ey = s * reach + 8; g.fillStyle(0xffffff, 1 - v * 0.3).fillCircle(ex, ey - 6 - Math.sin(v * Math.PI) * 18, 4.5); for (let i = 0; i < 6; i++) g.fillStyle(0x7a5a3a, 1 - v).fillRect(ex + Math.cos(i) * v * 18, ey - v * 10 + Math.sin(i) * 6, 3, 3); }
      });
      break;
    case 'llamas': // a hard-hitting tackle wrapped in fire that scorches whoever is near
      play(scene, x, y, AIR, 560, (g, k, t) => {
        const u = ease(Math.min(1, k * 1.8)), hx = dx * u, hy = dy * u - 10, a = 1 - Math.max(0, k - 0.7) * 3.3;
        for (let i = 0; i < 9; i++) { const p = u - i * 0.06, fx = dx * p, fy = dy * p - 10 + Math.sin(t * 30 + i) * 3; g.fillStyle(i % 2 ? 0xff9a2a : 0xff4a1a, 0.75 * a * (1 - i / 10)).fillCircle(fx, fy, 10 - i * 0.7); }
        g.fillStyle(0xfff2a8, 0.8 * a).fillCircle(hx, hy, 6);
        if (k > 0.6) for (let i = 0; i < 6; i++) { const an = i * 1.05; g.fillStyle(0xff6a1a, 1 - k).fillTriangle(hx + Math.cos(an) * 10, hy + Math.sin(an) * 6, hx + Math.cos(an) * 22, hy + Math.sin(an) * 12 - 6, hx + Math.cos(an + 0.3) * 12, hy + Math.sin(an + 0.3) * 7); }
      });
      break;
    case 'equilibrismo': // balanced on top of the ball like a clown dodging a bull, rolling aside with a trail of dust
      play(scene, x, y, AIR, 700, (g, k, t) => {
        const side = -1, u = ease(k), px = dx * u * 0.8 + -s * side * 26 * Math.sin(u * Math.PI), py = dy * u * 0.8 + c * side * 26 * Math.sin(u * Math.PI) + 4;
        for (let i = 1; i < 6; i++) { const p = Math.max(0, u - i * 0.07); puff(g, dx * p * 0.8 + -s * side * 26 * Math.sin(p * Math.PI), dy * p * 0.8 + c * side * 26 * Math.sin(p * Math.PI) + 8, 3 + i, 0xd8c8a8, 0.4 * (1 - i / 6)); }
        g.fillStyle(0xffffff, 1).fillCircle(px, py, 6);
        g.lineStyle(1, 0x222222, 1).strokeCircle(px, py, 6).lineBetween(px - 6 * Math.cos(t * 20), py - 6 * Math.sin(t * 20), px + 6 * Math.cos(t * 20), py + 6 * Math.sin(t * 20));
        g.lineStyle(2, 0xffd23f, 0.9).lineBetween(px - 12 + Math.sin(t * 9) * 3, py - 24, px + 12 + Math.sin(t * 9) * 3, py - 22); // the arms out for balance
      });
      break;
    case 'niebla': // a ninja hand sign, a jump, then a poison breath that turns into a purple-green mist over the rival
      play(scene, x, y, AIR, 980, (g, k) => {
        if (k < 0.3) { star4(g, 0, -20, 6 + k * 20, 0xd8ffd0, 1 - k * 2); g.lineStyle(2, 0x5aa83a, 1 - k * 3).strokeCircle(0, -20, 4 + k * 30); return; }
        const u = (k - 0.3) / 0.7, a = 1 - Math.max(0, u - 0.75) * 4;
        for (let i = 0; i < 10; i++) { const p = Math.min(1, u * 1.4) * (0.3 + (i / 10) * 0.8), w = (i - 4.5) * 4 * p; puff(g, dx * p - s * w, dy * p - 14 + c * w - p * 6, 6 + p * 10, i % 2 ? 0x8a4ac8 : 0x5aa83a, 0.4 * a); }
      });
      break;
    case 'aceleracion': // a burst of speed: the ground cracks at the first step and speed lines stretch to the rival
      play(scene, x, y, AIR, 480, (g, k) => {
        const u = ease(Math.min(1, k * 2)), a = 1 - Math.max(0, k - 0.6) * 2.5;
        g.lineStyle(2, 0x8a6a4a, a).lineBetween(-8, 8, 8, 6).lineBetween(-4, 10, 2, 4);
        for (let i = 0; i < 9; i++) { const o = (i - 4) * 4, l0 = Math.max(0, u - 0.35 - (i % 3) * 0.05); g.lineStyle(i === 4 ? 3 : 1.5, i === 4 ? 0xffe066 : 0xffffff, 0.85 * a).lineBetween(dx * l0 - s * o, dy * l0 - 10 + c * o, dx * u - s * o, dy * u - 10 + c * o); }
        g.fillStyle(0xffe066, 0.5 * a).fillEllipse(dx * u, dy * u - 10, 14, 20);
      });
      break;
    case 'maldicion': // four small dark spirits come out behind him, the area goes crimson and purple swirls bind the rival
      play(scene, x, y, AIR, 980, (g, k, t) => {
        const a = 1 - Math.max(0, k - 0.8) * 5;
        g.fillStyle(0xa8102a, 0.18 * a).fillEllipse(dx * 0.5, dy * 0.5 + 6, dist + 60, (dist + 60) * 0.5);
        for (let i = 0; i < 4; i++) {
          const p = Math.min(1, k * 1.6), sx = -c * 14 - s * (i - 1.5) * 10, sy = -s * 14 + c * (i - 1.5) * 10 - 14, px = sx + (dx - sx) * p + Math.sin(t * 10 + i) * 4, py = sy + (dy - 14 - sy) * p + Math.cos(t * 9 + i) * 3;
          g.fillStyle(0x1a0628, 0.9 * a).fillCircle(px, py, 6).fillTriangle(px - 6, py, px + 6, py, px - c * 12, py - s * 12 + 6);
          g.fillStyle(0xff3a5a, a).fillCircle(px - 2, py - 1, 1.2).fillCircle(px + 2, py - 1, 1.2);
        }
        if (k > 0.55) for (let j = 0; j < 3; j++) swirl(g, dx, dy - 10 - j * 6, 14 - j * 2, t * 10 + j * 2, 0x8a3ad8, 0.8 * a, 2, 1.5);
      });
      break;
    default:
  }
}

// ================================================================ shots
/** the charge before the kick, at the kicker */
export function clasicaCharge(scene: S, kind: Clasica, x: number, y: number, lv: number, ms: number) {
  if (kind === 'cegador') // he hops with the ball; a harsh shine gathers on his foot
    play(scene, x, y + 6, AIR, ms, (g, k, t) => {
      const r = 6 + k * (10 + lv);
      g.fillStyle(0xffffff, 0.25 + k * 0.5).fillCircle(0, 0, r * 1.6);
      g.fillStyle(0xfff6c8, 0.9).fillCircle(0, 0, r * 0.6);
      for (let i = 0; i < 8; i++) { const a = t * 3 + i * 0.785; g.lineStyle(2, 0xffffff, 0.7 * k).lineBetween(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r * 2.4, Math.sin(a) * r * 2.4); }
    });
  if (kind === 'fango') // a sphere of bright yellow energy gathers round him
    play(scene, x, y - 4, AIR, ms, (g, k, t) => {
      g.fillStyle(0xffe066, 0.25 + k * 0.4).fillCircle(0, 0, 10 + k * 14);
      g.lineStyle(2, 0xfff2a8, 0.8).strokeCircle(0, 0, 10 + k * 14 + Math.sin(t * 20) * 2);
    });
}
/** the ball in flight (followed until it is gone) */
export function clasicaShot(scene: S, kind: Clasica, ball: Phaser.GameObjects.Image, lv: number) {
  let px = ball.x, py = ball.y, travel = 0;
  const g = scene.add.graphics().setDepth(AIR);
  const t0 = scene.time.now;
  const tick = () => {
    if (!ball.active) {
      scene.events.off('update', tick); g.destroy();
      if (kind === 'cegador') play(scene, px, py, AIR + 1, 420, (h, k) => { h.fillStyle(0xffffff, 0.85 * (1 - k)).fillCircle(0, 0, 20 + k * 70); star4(h, 0, 0, 40 * (1 - k), 0xfff6c8, 1 - k); });
      else play(scene, px, py, AIR + 1, 460, (h, k) => { for (let i = 0; i < 10; i++) { const a = i * 0.63; h.fillStyle(i % 2 ? 0x7a5a3a : 0x5a3e22, 1 - k).fillCircle(Math.cos(a) * (8 + k * 34), Math.sin(a) * (6 + k * 22), 4 + (i % 3)); } h.fillStyle(0xffe066, 0.7 * (1 - k)).fillCircle(0, 0, 10 + k * 20); });
      return;
    }
    travel += Math.hypot(ball.x - px, ball.y - py);
    const ang = Math.atan2(ball.y - py, ball.x - px), t = (scene.time.now - t0) / 1000;
    px = ball.x; py = ball.y;
    g.clear();
    if (kind === 'cegador') { // the ball shines like the sun
      g.fillStyle(0xffffff, 0.35).fillCircle(px, py, 16 + lv);
      g.fillStyle(0xfff6c8, 0.6).fillCircle(px, py, 10 + lv * 0.5);
      for (let i = 0; i < 6; i++) { const a = t * 6 + i * 1.05; g.lineStyle(2, 0xffffff, 0.8).lineBetween(px + Math.cos(a) * 10, py + Math.sin(a) * 10, px + Math.cos(a) * 26, py + Math.sin(a) * 26); }
      for (let i = 1; i <= 4; i++) g.fillStyle(0xffffff, 0.4 - i * 0.08).fillCircle(px - Math.cos(ang) * i * 9, py - Math.sin(ang) * i * 9, 8 - i);
    } else { // it ploughs the field and gathers earth round it, bigger the further it goes, wrapped in yellow energy
      const R = Math.min(22, 7 + travel / 14);
      g.fillStyle(0xffe066, 0.3).fillCircle(px, py, R + 6);
      g.fillStyle(0x7a5a3a, 1).fillCircle(px, py, R);
      g.fillStyle(0x5a3e22, 1).fillCircle(px - R * 0.3, py + R * 0.2, R * 0.45).fillCircle(px + R * 0.35, py - R * 0.25, R * 0.3);
      g.lineStyle(2, 0xffe066, 0.8).strokeCircle(px, py, R + 1);
      for (let i = 1; i <= 3; i++) g.fillStyle(0x7a5a3a, 0.6 - i * 0.15).fillCircle(px - Math.cos(ang) * (R + i * 7), py - Math.sin(ang) * (R + i * 7) + 6, 3);
    }
  };
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => { scene.events.off('update', tick); g.destroy(); });
}
