/**
 * Navidad y Reyes: how the moves look (game/reyesEngine.ts moves them and decides what they hit). Graphics only, normal
 * blending (golds, crimsons, violets and honey read over the green pitch), like fxNavidad.ts, whose `play` it borrows.
 *
 *   shots    drawShot(g, kind, ...) every frame on the shot's own graphics: Tom's wrapped packets, Xavier's comet with its
 *            two red trails and the petals, Caleb's copper censer and his outside pass, Robingo's ball in amber with its
 *            three-point shell and the shards, the one ball of Cabalgata de Oriente;
 *   on the pitch  the Tió (legs, barretina, blanket that wrinkles on each bump, ribbons), its last present, the
 *            poinsettia and its bud, the golden lane, the incense cloud with its clear centre, the crooked crown over a
 *            marked rival, the drops of myrrh and the golden shield;
 *   one-offs the stomp and splinters, the roots, the petal burst, the five crown plates, the golden first step, the censer
 *            landing, the feint, the wall pass, Robingo's honey steps, the amber shell breaking, the Kings' touches.
 *
 * All of it in pixel art (tools/tec_fx/rey_*.js); the drawings made here with shapes stay for when their sheets aren't loaded.
 */
import Phaser from 'phaser';
import { play } from './fxNavidad';
import { BEHIND, face, fit as fitBehind, fitExact as fit, tecFx, type TecFxName } from './tecFx';

type S = Phaser.Scene;
type G = Phaser.GameObjects.Graphics;
export const REYES_AIR = 8903;
const GOLD = 0xffcf3a, PALE_GOLD = 0xfff0a0, DEEP_GOLD = 0xb8860b, RUBY = 0xc0123a, CRIMSON = 0xc8102e, DEEP_CRIMSON = 0x6e0718,
  LEAF = 0x2f9a3a, DARK_LEAF = 0x14501c, WOOD = 0x8a5a2a, DARK_WOOD = 0x4a2a10, BARK = 0xc08850, RED_CAP = 0xd8202a,
  BLANKET = 0x2a5aa8, WHITE = 0xffffff, COPPER = 0xc8743a, DARK_COPPER = 0x6a3410, VIOLET = 0x9a5ad8, PALE_VIOLET = 0xd8b8ff,
  HONEY = 0xf0a020, AMBER = 0xffb028, DARK_AMBER = 0x9a5a08, BRASS = 0xd8b048, PAPER = 0xf4ead0;

/** the sprite that stands for what a graphics object would draw: born with its first frame, it follows it and goes with it */
function skin(g: G, n: TecFxName, scale: number, o: { rot?: number; alpha?: number; y?: number } = {}): Phaser.GameObjects.Sprite | null {
  let sp = g.getData('px') as Phaser.GameObjects.Sprite | undefined;
  if (!sp) {
    sp = fit(g.scene, n, g.x, g.y, g.depth, scale) ?? undefined;
    if (!sp) return null;
    const own = sp;
    g.setData('px', own);
    g.once('destroy', () => own.destroy());
  }
  sp.setPosition(g.x, g.y + (o.y ?? 0)).setDepth(g.depth).setScale(scale).setAlpha(o.alpha ?? 1);
  if (o.rot !== undefined) face(sp, o.rot);
  return sp;
}

function crownPoints(g: G, x: number, y: number, w: number, h: number, color: number, alpha = 1, points = 3, tilt = 0) {
  const pts: Phaser.Types.Math.Vector2Like[] = [{ x: x - w / 2, y: y + h / 2 }];
  for (let i = 0; i <= points * 2; i++) { const u = i / (points * 2); pts.push({ x: x - w / 2 + u * w, y: y + (i % 2 ? h * 0.05 : -h / 2) + Math.sin(u * Math.PI) * tilt }); }
  pts.push({ x: x + w / 2, y: y + h / 2 });
  g.fillStyle(color, alpha).fillPoints(pts, true);
}
function petal(g: G, x: number, y: number, ang: number, len: number, color: number, alpha = 1) {
  const c = Math.cos(ang), s = Math.sin(ang), w = len * 0.38;
  g.fillStyle(color, alpha).fillTriangle(x - s * w, y + c * w, x + s * w, y - c * w, x + c * len, y + s * len)
    .fillTriangle(x - s * w, y + c * w, x + s * w, y - c * w, x - c * len * 0.2, y - s * len * 0.2);
}
/** the poinsettia of Xavier's mugshot: five crimson leaves, a gold centre */
function poinsettia(g: G, x: number, y: number, r: number, rot: number, alpha = 1) {
  for (let i = 0; i < 5; i++) petal(g, x, y, rot + (i * Math.PI * 2) / 5, r, i % 2 ? CRIMSON : 0xe0243c, alpha);
  for (let i = 0; i < 5; i++) petal(g, x, y, rot + ((i + 0.5) * Math.PI * 2) / 5, r * 0.55, DEEP_CRIMSON, alpha * 0.9);
  g.fillStyle(GOLD, alpha).fillCircle(x, y, r * 0.22);
  g.fillStyle(PALE_GOLD, alpha).fillCircle(x - r * 0.06, y - r * 0.06, r * 0.09);
}
function spiral(g: G, x: number, y: number, r: number, rot: number, color: number, alpha: number, w = 2) {
  g.lineStyle(w, color, alpha).beginPath();
  for (let i = 0; i <= 28; i++) { const u = i / 28, a = rot + u * Math.PI * 3, rr = r * (0.25 + u * 0.75); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.55) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.55); }
  g.strokePath();
}

// ================================================================ shots
export type RShotKind = 'paquete' | 'cometa' | 'petalo' | 'incensario' | 'pase' | 'ambar' | 'esquirla' | 'cabalgata';

const SHOTS: Record<RShotKind, [TecFxName, number, boolean]> = {
  paquete: ['rey_paquete', 0.55, false], cometa: ['rey_cometa', 0.62, true], petalo: ['rey_petalo', 0.7, true], incensario: ['rey_incensario', 0.6, false],
  pase: ['rey_pase', 0.5, true], ambar: ['rey_ambar', 0.62, true], esquirla: ['rey_esquirla', 0.7, true], cabalgata: ['rey_bola', 0.52, true],
};
/** a shot at the graphics' origin; `ang` its heading, `t` its age, `lit` the amber points lit (Ofrenda de mirra) */
export function drawShot(g: G, kind: RShotKind, ang: number, t: number, lv: number, lit = 0) {
  const [sheet, size, turns] = SHOTS[kind];
  if (skin(g, sheet, size + lv * 0.02 + lit * 0.06, turns ? { rot: ang } : {})) return;
  const c = Math.cos(ang), s = Math.sin(ang);
  switch (kind) {
    case 'paquete': { // a wrapped present, tumbling, a ribbon cross on top
      const r = 5 + lv * 0.15, a = t * 12;
      const corner = (u: number, v: number) => ({ x: Math.cos(a) * u - Math.sin(a) * v, y: Math.sin(a) * u + Math.cos(a) * v });
      g.fillStyle(0x000000, 0.2).fillEllipse(0, 8, r * 2, 3);
      g.fillStyle(t * 10 % 2 < 1 ? RED_CAP : LEAF, 1).fillPoints([corner(-r, -r), corner(r, -r), corner(r, r), corner(-r, r)], true);
      g.lineStyle(2, GOLD, 1).lineBetween(corner(0, -r).x, corner(0, -r).y, corner(0, r).x, corner(0, r).y).lineBetween(corner(-r, 0).x, corner(-r, 0).y, corner(r, 0).x, corner(r, 0).y);
      g.fillStyle(GOLD, 1).fillCircle(corner(0, -r).x, corner(0, -r).y, 2);
      break;
    }
    case 'cometa': { // two red trails drawing Xavier's lightning lock behind the ball, leaves coming off it
      const r = 6 + lv * 0.3;
      for (const side of [-1, 1]) {
        g.lineStyle(3, side < 0 ? CRIMSON : 0xff4a5a, 0.85).beginPath().moveTo(0, 0);
        for (let i = 1; i <= 5; i++) { const d = i * 7, zig = (i % 2 ? 5 : -3) * side; g.lineTo(-c * d - s * zig, -s * d + c * zig); }
        g.strokePath();
      }
      for (let i = 0; i < 3; i++) petal(g, -c * (10 + i * 9) + -s * Math.sin(t * 10 + i) * 6, -s * (10 + i * 9) + c * Math.sin(t * 10 + i) * 6, t * 9 + i * 2, 4, CRIMSON, 0.8 - i * 0.2);
      g.fillStyle(CRIMSON, 0.35).fillCircle(0, 0, r * 1.8);
      g.fillStyle(WHITE, 1).fillCircle(0, 0, r);
      poinsettia(g, 0, 0, r * 0.9, t * 6, 0.95);
      break;
    }
    case 'petalo':
      petal(g, 0, 0, ang, 7, CRIMSON);
      g.fillStyle(GOLD, 0.8).fillCircle(0, 0, 1.4);
      break;
    case 'incensario': { // a copper censer swinging on its chain, violet smoke behind
      const sw = Math.sin(t * 14) * 0.5;
      for (let i = 1; i <= 3; i++) g.fillStyle(VIOLET, 0.4 - i * 0.1).fillCircle(-c * i * 6 + Math.sin(t * 8 + i) * 2, -s * i * 6 - i * 2, 3 + i);
      g.lineStyle(1, BRASS, 1).lineBetween(0, -9, Math.sin(sw) * 3, -2);
      g.fillStyle(DARK_COPPER, 1).fillEllipse(Math.sin(sw) * 3, 2, 11, 9);
      g.fillStyle(COPPER, 1).fillEllipse(Math.sin(sw) * 3, 1, 9, 7);
      g.fillStyle(PALE_VIOLET, 0.9).fillCircle(Math.sin(sw) * 3, -2, 1.6);
      break;
    }
    case 'pase': { // an outside pass: a curling ball with a stretched violet incense trail
      for (let i = 1; i <= 6; i++) g.fillStyle(i % 2 ? VIOLET : PALE_VIOLET, 0.55 - i * 0.08).fillCircle(-c * i * 5 - s * Math.sin(i * 0.9 + t * 6) * 4, -s * i * 5 + c * Math.sin(i * 0.9 + t * 6) * 4, 3 - i * 0.3);
      g.fillStyle(WHITE, 1).fillCircle(0, 0, 4.5);
      g.lineStyle(1, 0x333333, 1).strokeCircle(0, 0, 4.5);
      break;
    }
    case 'ambar': { // the ball seen inside a resin shell, the shell shaped as Baltasar's three-point crown
      const r = 7 + lv * 0.3;
      for (let i = 1; i <= 4; i++) g.fillStyle(AMBER, 0.45 - i * 0.09).fillCircle(-c * i * 6, -s * i * 6, r * (1 - i * 0.15));
      g.fillStyle(AMBER, 0.55).fillCircle(0, 0, r * 1.35);
      g.fillStyle(WHITE, 1).fillCircle(0, 0, r * 0.7);
      g.lineStyle(1, 0x333333, 0.8).strokeCircle(0, 0, r * 0.7);
      for (let i = 0; i < 3; i++) { // the three points of the crown; a lit one for every drop of myrrh collected
        const a = ang + (i - 1) * 0.7, px = Math.cos(a) * r * 1.35, py = Math.sin(a) * r * 1.35;
        g.fillStyle(i < lit ? PALE_GOLD : DARK_AMBER, 1).fillTriangle(px - Math.sin(a) * 3, py + Math.cos(a) * 3, px + Math.sin(a) * 3, py - Math.cos(a) * 3, px + Math.cos(a) * 6, py + Math.sin(a) * 6);
      }
      for (let i = 3; i < lit; i++) g.fillStyle(PALE_GOLD, 0.9).fillCircle(-c * (r + 4 + (i - 3) * 4), -s * (r + 4 + (i - 3) * 4), 2);
      g.fillStyle(WHITE, 0.7).fillCircle(-r * 0.5, -r * 0.6, 1.8);
      break;
    }
    case 'esquirla':
      g.fillStyle(AMBER, 1).fillTriangle(c * 7, s * 7, -s * 3, c * 3, s * 3, -c * 3);
      g.fillStyle(PALE_GOLD, 0.9).fillCircle(c * 2, s * 2, 1.3);
      break;
    case 'cabalgata': { // the one ball of the three Kings: gold, violet and amber rings turning round it
      const r = 7;
      g.fillStyle(GOLD, 0.25).fillCircle(0, 0, r * 2.4);
      g.lineStyle(2, GOLD, 0.9).strokeEllipse(0, 0, r * 3.2, r * 1.4);
      g.lineStyle(2, VIOLET, 0.8).strokeEllipse(0, 0, r * 1.6, r * 3);
      g.lineStyle(2, AMBER, 0.9).strokeCircle(0, 0, r * 1.3 + Math.sin(t * 20));
      g.fillStyle(WHITE, 1).fillCircle(0, 0, r);
      g.lineStyle(1, 0x333333, 1).strokeCircle(0, 0, r);
      for (let i = 1; i <= 4; i++) g.fillStyle(i % 2 ? GOLD : AMBER, 0.6 - i * 0.12).fillCircle(-c * i * 7, -s * i * 7, r * (1 - i * 0.18));
      break;
    }
  }
}

// ================================================================ on the pitch
/** the Tió: a log on two little legs, red barretina (bouncing on each bump), its blanket wrinkled by `bump` (0..1), the
 *  ribbons of El último regalo tied on it */
export function drawTrunk(g: G, left: number, t: number, bump: number, ribbons: number) {
  if (skin(g, 'rey_tio', 0.6 + bump * 0.06, { alpha: Math.min(1, left * 4) })) { for (let i = 0; i < ribbons; i++) { const x = (i - (ribbons - 1) / 2) * 11; g.fillStyle(GOLD, 1).fillTriangle(x, -38, x - 5, -42, x - 5, -34).fillTriangle(x, -38, x + 5, -42, x + 5, -34); } return; }
  const a = Math.min(1, left * 4), sq = bump * 2;
  g.fillStyle(0x000000, 0.25 * a).fillEllipse(0, 6, 34, 8);
  g.fillStyle(DARK_WOOD, a).fillRect(-11, -1, 3, 7).fillRect(8, -1, 3, 7); // legs
  g.fillStyle(WOOD, a).fillRoundedRect(-16, -14 + sq, 32, 14 - sq, 6);
  g.fillStyle(BARK, a).fillEllipse(15, -7 + sq / 2, 6, 13 - sq);
  g.lineStyle(1, DARK_WOOD, a).strokeEllipse(15, -7 + sq / 2, 3, 7);
  g.fillStyle(BLANKET, a).fillPoints([{ x: -14, y: -13 + sq }, { x: 8, y: -13 + sq }, { x: 9, y: -2 }, { x: -15, y: -2 }], true); // blanket
  for (let i = 0; i < 3 + Math.round(bump * 3); i++) g.lineStyle(1, 0x183a78, a).lineBetween(-12 + i * 5, -12 + sq, -10 + i * 5 + Math.sin(t * 20 + i) * bump * 2, -3);
  for (let i = 0; i < ribbons; i++) { g.fillStyle(GOLD, a).fillTriangle(-10 + i * 7, -8, -13 + i * 7, -11, -13 + i * 7, -5).fillTriangle(-10 + i * 7, -8, -7 + i * 7, -11, -7 + i * 7, -5); }
  g.fillStyle(0x222222, a).fillCircle(16, -9 + sq / 2, 1.1).fillCircle(16, -5 + sq / 2, 1.1); // face
  g.lineStyle(1, 0x222222, a).beginPath().arc(17, -5 + sq / 2, 2, 0.3, 1.6).strokePath();
  const hop = Math.abs(Math.sin(t * 8)) * 2 * bump;
  g.fillStyle(RED_CAP, a).fillTriangle(8, -14 + sq - hop, 20, -14 + sq - hop, 22, -24 + sq - hop); // barretina
  g.fillStyle(0xa0101a, a).fillRect(8, -15 + sq - hop, 12, 2);
}
/** the one present the Tió leaves (El último regalo) */
export function drawPresent(g: G, left: number, t: number, ribbons: number) {
  if (skin(g, 'rey_regalo', 0.7, { alpha: Math.min(1, left * 4) })) { for (let i = 0; i < ribbons; i++) { const x = (i - (ribbons - 1) / 2) * 11; g.fillStyle(GOLD, 1).fillTriangle(x, -36, x - 5, -40, x - 5, -32).fillTriangle(x, -36, x + 5, -40, x + 5, -32); } return; }
  const a = Math.min(1, left * 4), b = Math.sin(t * 5) * 1.5;
  g.fillStyle(0x000000, 0.25 * a).fillEllipse(0, 4, 18, 5);
  g.fillStyle(RED_CAP, a).fillRect(-7, -12 + b, 14, 12);
  g.fillStyle(GOLD, a).fillRect(-1.5, -12 + b, 3, 12).fillRect(-7, -7 + b, 14, 3);
  for (let i = 0; i < ribbons; i++) g.fillStyle(PALE_GOLD, a).fillCircle(-4 + i * 4, -15 + b, 2);
}
/** a poinsettia on the pitch (alive, slowly turning) */
export function drawFlower(g: G, left: number, t: number) {
  if (skin(g, 'rey_flor', 0.62, { alpha: Math.min(1, left * 4) })) return;
  const a = Math.min(1, left * 4);
  g.fillStyle(0x000000, 0.2 * a).fillEllipse(0, 3, 20, 5);
  g.lineStyle(2, LEAF, a).lineBetween(-9, 2, 0, -2).lineBetween(9, 3, 0, -2); // the root forks
  poinsettia(g, 0, -4, 9 + Math.sin(t * 3) * 0.6, t * 0.4, a);
}
/** the bud of Segunda floración, waiting for the comet to end */
export function drawBud(g: G, t: number) {
  g.lineStyle(2, LEAF, 1).lineBetween(0, 2, 0, -5);
  g.fillStyle(DARK_LEAF, 1).fillEllipse(0, -7, 6, 8);
  g.fillStyle(CRIMSON, 1).fillEllipse(0, -9 - Math.abs(Math.sin(t * 6)), 4, 5);
}
/** the red carpet rolls out along the lane behind a golden camel */
function carpet(g: G, dx: number, dy: number, w: number, alpha: number, t: number): boolean {
  type Roll = { born: number; tiles: Phaser.GameObjects.Sprite[]; camel: Phaser.GameObjects.Sprite | null };
  let roll = g.getData('roll') as Roll | undefined;
  const len = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(len / 45)), ang = Math.atan2(dy, dx);
  if (!roll) {
    if (!tecFx.has(g.scene, 'rey_carril')) return false;
    const own: Roll = { born: t, camel: fit(g.scene, 'rey_camello', g.x, g.y, REYES_AIR - 6, 0.72),
      tiles: Array.from({ length: n }, (_, i) => fit(g.scene, 'rey_carril', g.x + (dx * i) / n, g.y + (dy * i) / n, g.depth, 1)!.setRotation(ang)) };
    if (own.camel && dx < 0) own.camel.setFlipX(true).setOrigin(1 - own.camel.originX, own.camel.originY);
    roll = own;
    g.setData('roll', own);
    g.once('destroy', () => { own.tiles.forEach((o) => o.destroy()); own.camel?.destroy(); });
  }
  const run = (t - roll.born) / 0.75, k = Math.min(1, run);
  roll.tiles.forEach((o, i) => { const open = Phaser.Math.Clamp(k * n - i, 0, 1); o.setScale((len / n / 48) * open, w / 17).setAlpha(alpha).setVisible(open > 0); });
  if (roll.camel) {
    roll.camel.setPosition(g.x + dx * k, g.y + dy * k + 4).setAlpha(Phaser.Math.Clamp((1.35 - run) * 3, 0, 1));
    if (run > 1.4) { roll.camel.destroy(); roll.camel = null; }
  }
  return true;
}
/** the golden lane: two thin lines on the grass and a little crown at its end */
export function drawLane(g: G, dx: number, dy: number, w: number, left: number, t: number) {
  if (carpet(g, dx, dy, w, Math.min(1, left * 3), t)) return;
  const a = Math.min(1, left * 3), len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  g.fillStyle(GOLD, 0.12 * a).fillPoints([{ x: nx * w, y: ny * w }, { x: dx + nx * w, y: dy + ny * w }, { x: dx - nx * w, y: dy - ny * w }, { x: -nx * w, y: -ny * w }], true);
  for (const k of [-0.55, 0.55]) g.lineStyle(2, GOLD, 0.9 * a).lineBetween(nx * w * k, ny * w * k, dx + nx * w * k, dy + ny * w * k);
  const u = (t * 1.6) % 1; // a glint running along it
  g.fillStyle(PALE_GOLD, 0.9 * a).fillCircle(dx * u, dy * u, 2.5);
  crownPoints(g, dx, dy - 4, 12, 8, GOLD, a);
  g.fillStyle(RUBY, a).fillCircle(dx, dy - 4, 1.6);
}
/** the incense cloud: two violet spirals round a clear centre (the rivals inside stay readable) */
export function drawCloud(g: G, r: number, left: number, t: number) {
  if (skin(g, 'rey_nube', r / 64, { alpha: Math.min(1, left * 3) * 0.85 })) return;
  const a = Math.min(1, left * 3);
  g.lineStyle(2, VIOLET, 0.35 * a).strokeEllipse(0, 0, r * 2, r * 1.1);
  g.fillStyle(VIOLET, 0.08 * a).fillEllipse(0, 0, r * 2, r * 1.1);
  spiral(g, 0, 0, r, t * 1.4, VIOLET, 0.7 * a, 3);
  spiral(g, 0, 0, r * 0.95, t * 1.4 + Math.PI, PALE_VIOLET, 0.55 * a, 2);
  for (let i = 0; i < 6; i++) { const an = t * 0.8 + i * 1.05; g.fillStyle(PALE_VIOLET, 0.35 * a).fillCircle(Math.cos(an) * r * 0.85, Math.sin(an) * r * 0.45 - 4 - (t * 6 + i * 3) % 8, 3); }
}
/** Gaspar's crooked crown over a marked rival */
export function drawCrookedCrown(g: G, t: number) {
  if (skin(g, 'rey_corona', 0.8)) return;
  const b = Math.sin(t * 6) * 1.5;
  crownPoints(g, 0, -4 + b, 14, 9, BARK, 1, 3, 3);
  g.lineStyle(1, DARK_WOOD, 1).strokeRect(-7, -1 + b, 14, 2);
  g.fillStyle(VIOLET, 1).fillCircle(-3, -3 + b, 1.4);
}
/** a drop of myrrh: honey that hardens with a glint */
export function drawDrop(g: G, left: number, t: number, age: number) {
  if (skin(g, 'rey_gota', 0.55 * Math.min(1, 0.4 + age * 3), { alpha: Math.min(1, left * 4) })) return;
  const a = Math.min(1, left * 4), hard = Math.min(1, age / 0.35);
  g.fillStyle(0x000000, 0.2 * a).fillEllipse(0, 2, 12, 4);
  g.fillStyle(hard < 1 ? HONEY : AMBER, 0.9 * a).fillEllipse(0, 0, 10 - hard * 2, 6);
  g.fillStyle(DARK_AMBER, 0.6 * a).fillEllipse(1, 1, 6, 3);
  if (hard >= 1) g.fillStyle(WHITE, (0.5 + Math.sin(t * 5) * 0.4) * a).fillCircle(-2, -1, 1.2);
}
/** Paso de rey: the golden shield over the team */
export function drawGoldShield(g: G, share: number, t: number) {
  if (skin(g, 'rey_escudo', 0.66, { alpha: 0.45 + share * 0.55 })) return;
  const r = 22 + Math.sin(t * 6) * 1;
  g.lineStyle(2, GOLD, 0.35 + share * 0.5).strokeEllipse(0, 0, r * 2, r * 1.5);
  for (let i = 0; i < 5; i++) { const an = t * 1.2 + (i * Math.PI * 2) / 5; crownPoints(g, Math.cos(an) * r, Math.sin(an) * r * 0.75, 7, 5, GOLD, 0.4 + share * 0.5, 1); }
}

// ================================================================ one-offs
/** Tom stamps, two splinters fly, the Tió falls on its legs */
export function troncPlant(scene: S, x: number, y: number) {
  if (fit(scene, 'rey_tronco', x, y + 4, y + 3, 0.8)) return;
  play(scene, x, y, y + 2, 420, (g, k) => {
    g.lineStyle(2, BARK, 1 - k).strokeEllipse(0, 4, 20 + k * 30, 6 + k * 8);
    for (const d of [-1, 1]) g.fillStyle(BARK, 1 - k).fillRect(d * (6 + k * 26), -8 - Math.sin(k * Math.PI) * 16, 5, 2);
    if (k < 0.3) g.fillStyle(WOOD, 1).fillRoundedRect(-16, -14 - (0.3 - k) * 90, 32, 14, 6);
  });
}
/** no trunk at hand: a short-lived Tió just for the kick (no ribbons, no present) */
export function tempTio(scene: S, x: number, y: number) {
  const tio = fit(scene, 'rey_tio', x, y, y + 1, 0.6);
  if (tio) { scene.tweens.add({ targets: tio, scale: 0.68, yoyo: true, duration: 110 }); scene.tweens.add({ targets: tio, alpha: 0, delay: 420, duration: 180, onComplete: () => tio.destroy() }); return; }
  play(scene, x, y, y + 1, 520, (g, k, t) => { g.setAlpha(k < 0.75 ? 1 : (1 - k) * 4); drawTrunk(g, 1, t, Math.max(0, 1 - k * 3), 0); });
}
/** a green root forks and five crimson leaves open where the branches meet */
export function rootBloom(scene: S, x: number, y: number, r: number) {
  if (fit(scene, 'rey_raiz', x, y, REYES_AIR - 3, r / 58)) return;
  play(scene, x, y, REYES_AIR - 3, 520, (g, k) => {
    const grow = Math.min(1, k * 2.5);
    for (let i = 0; i < 6; i++) { const an = (i * Math.PI) / 3 + 0.3; g.lineStyle(3, i % 2 ? LEAF : DARK_LEAF, 1 - k * 0.6).lineBetween(Math.cos(an) * r * grow, Math.sin(an) * r * 0.5 * grow, 0, 0); }
    g.lineStyle(2, LEAF, (1 - k) * 0.8).strokeEllipse(0, 0, r * 2 * grow, r * grow);
    if (k > 0.35) poinsettia(g, 0, -4, 10 * Math.min(1, (k - 0.35) * 3), k * 2, 1);
  });
}
/** the flower's own leaves come off as the comet goes through it */
export function petalBurst(scene: S, x: number, y: number) {
  if (fit(scene, 'rey_petalos', x, y, REYES_AIR, 0.75)) return;
  play(scene, x, y, REYES_AIR, 360, (g, k) => { for (let i = 0; i < 5; i++) { const an = (i * Math.PI * 2) / 5; petal(g, Math.cos(an) * k * 26, Math.sin(an) * k * 26 - 4, an + k * 4, 6, CRIMSON, 1 - k); } g.fillStyle(GOLD, 1 - k).fillCircle(0, -4, 3 * (1 - k)); });
}
/** five gold plates open like the points of Nathan's crown, take the blow and close round the ruby */
export function crownPlates(scene: S, x: number, y: number, ang: number) {
  if (fit(scene, 'rey_guardia', x, y + 12, REYES_AIR, 0.7)) return;
  play(scene, x, y, REYES_AIR, 460, (g, k) => {
    const open = k < 0.5 ? k * 2 : 1 - (k - 0.5) * 2;
    for (let i = 0; i < 5; i++) {
      const an = ang - Math.PI / 2 + (i - 2) * 0.45 * (0.3 + open * 0.7), r = 6 + open * 12;
      g.fillStyle(i % 2 ? GOLD : DEEP_GOLD, 1 - Math.max(0, k - 0.8) * 5).fillTriangle(Math.cos(an - 0.18) * 5, Math.sin(an - 0.18) * 5, Math.cos(an + 0.18) * 5, Math.sin(an + 0.18) * 5, Math.cos(an) * r, Math.sin(an) * r);
    }
    g.fillStyle(RUBY, 1).fillCircle(0, 0, 3);
    if (k > 0.4 && k < 0.6) g.lineStyle(2, PALE_GOLD, 1).strokeCircle(0, 0, 18);
  });
}
/** Nathan's first golden step */
export function goldenStep(scene: S, x: number, y: number) {
  play(scene, x, y, y + 1, 380, (g, k) => { g.fillStyle(GOLD, 1 - k).fillEllipse(0, 2, 10, 5); g.lineStyle(2, PALE_GOLD, 1 - k).strokeEllipse(0, 2, 10 + k * 26, 5 + k * 10); });
}
/** the shield of Paso de rey appears: a small crown pops over the captain */
export function kingStepFx(scene: S, x: number, y: number) {
  play(scene, x, y, REYES_AIR, 600, (g, k) => { crownPoints(g, 0, -30 - k * 14, 16, 10, GOLD, 1 - k * 0.8); g.fillStyle(RUBY, 1 - k).fillCircle(0, -30 - k * 14, 2); g.lineStyle(2, GOLD, 1 - k).strokeEllipse(0, 0, 30 + k * 20, 22 + k * 14); });
}
/** the censer hits the grass: a short copper arc landing, two violet spirals rising */
export function censerLand(scene: S, x: number, y: number, r: number) {
  if (fit(scene, 'rey_humo', x, y, REYES_AIR - 2, r / 62)) return;
  play(scene, x, y, REYES_AIR - 2, 500, (g, k) => { g.lineStyle(2, COPPER, 1 - k).strokeEllipse(0, 0, r * 2 * k, r * k); spiral(g, 0, -k * 10, r * 0.6 * k, k * 6, VIOLET, 1 - k, 3); spiral(g, 0, -k * 10, r * 0.5 * k, k * 6 + Math.PI, PALE_VIOLET, 1 - k, 2); });
}
/** Caleb's feint: a ghost step to one side */
export function feint(scene: S, x: number, y: number, side: number) {
  play(scene, x, y, y + 1, 300, (g, k) => { g.fillStyle(VIOLET, 0.5 * (1 - k)).fillEllipse(side * (6 + k * 10), -12, 10, 22); g.lineStyle(1, PALE_VIOLET, 1 - k).lineBetween(0, -4, side * 18 * k, -4); });
}
/** the incense trail curls back round the ball when it is received */
export function incenseCurl(scene: S, x: number, y: number) {
  if (fit(scene, 'rey_humo', x, y, REYES_AIR, 0.4, 520)) return;
  play(scene, x, y, REYES_AIR, 420, (g, k) => { spiral(g, 0, -8, 14 * (1 - k * 0.6), k * 8, VIOLET, 1 - k, 2); g.fillStyle(PALE_VIOLET, 1 - k).fillCircle(0, -8, 3); });
}
/** a wall pass of his own: the ball bounces off an invisible wall and comes back */
export function wallPass(scene: S, x: number, y: number, ang: number) {
  play(scene, x, y, REYES_AIR, 420, (g, k) => {
    const d = Math.sin(k * Math.PI) * 34;
    g.fillStyle(WHITE, 1).fillCircle(Math.cos(ang) * d, Math.sin(ang) * d - 6, 3.5);
    g.lineStyle(2, PALE_VIOLET, 0.8 * (1 - k)).lineBetween(Math.cos(ang) * 34 - Math.sin(ang) * 8, Math.sin(ang) * 34 + Math.cos(ang) * 8 - 6, Math.cos(ang) * 34 + Math.sin(ang) * 8, Math.sin(ang) * 34 - Math.cos(ang) * 8 - 6);
  });
}
/** Robingo's touch with the inside of the foot: a honey splash */
export function honeyStep(scene: S, x: number, y: number) {
  if (fit(scene, 'rey_miel', x, y, y + 1, 0.6)) return;
  play(scene, x, y, y + 1, 300, (g, k) => { for (let i = 0; i < 5; i++) { const an = (i * Math.PI) / 2.5; g.fillStyle(HONEY, 1 - k).fillCircle(Math.cos(an) * k * 12, Math.sin(an) * k * 5 - k * 4, 1.6); } });
}
/** the amber shell breaks open in the shape of the three-point crown */
export function amberBreak(scene: S, x: number, y: number, ang: number) {
  if (fit(scene, 'rey_rompe', x, y, REYES_AIR, 0.7)) return;
  play(scene, x, y, REYES_AIR, 380, (g, k) => {
    for (let i = 0; i < 3; i++) { const a = ang + (i - 1) * 0.7, d = 6 + k * 18; g.fillStyle(AMBER, 1 - k).fillTriangle(Math.cos(a) * d - Math.sin(a) * 4, Math.sin(a) * d + Math.cos(a) * 4, Math.cos(a) * d + Math.sin(a) * 4, Math.sin(a) * d - Math.cos(a) * 4, Math.cos(a) * (d + 8), Math.sin(a) * (d + 8)); }
    g.fillStyle(PALE_GOLD, 0.8 * (1 - k)).fillCircle(0, 0, 10 * (1 - k));
  });
}
/** a lit offering of the Kings' chest, over the King who lit it */
export function offeringLit(scene: S, x: number, y: number, which: 0 | 1 | 2) {
  if (fit(scene, 'rey_ofrenda', x, y - 34, REYES_AIR, 0.62)) return;
  const col = [GOLD, VIOLET, AMBER][which];
  play(scene, x, y, REYES_AIR, 700, (g, k) => { g.fillStyle(col, 0.35 * (1 - k)).fillCircle(0, -36 - k * 12, 10); g.fillStyle(col, 1 - k).fillCircle(0, -36 - k * 12, 5); g.lineStyle(2, PALE_GOLD, 1 - k).strokeCircle(0, -36 - k * 12, 5 + k * 10); });
}
/** Cabalgata de Oriente, touch 1: two gold lines along the pass and a small crown print where it bounces */
export function goldPassLines(scene: S, x1: number, y1: number, x2: number, y2: number, ms: number) {
  play(scene, 0, 0, REYES_AIR - 4, ms + 300, (g, k) => {
    const u = Math.min(1, k * (ms + 300) / ms), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len * 5, ny = dx / len * 5, a = k < 0.8 ? 1 : (1 - k) * 5;
    for (const s of [-1, 1]) g.lineStyle(2, GOLD, a).lineBetween(x1 + nx * s, y1 + ny * s, x1 + dx * u + nx * s, y1 + dy * u + ny * s);
    if (u > 0.5) { crownPoints(g, x1 + dx * 0.5, y1 + dy * 0.5 + 4, 10, 6, GOLD, a * 0.8); }
  });
}
/** touch 2: Caleb's heel inside a violet spiral; his crooked crown gives a little hop */
export function heelSpiral(scene: S, x: number, y: number, ms: number) {
  if (fit(scene, 'rey_humo', x, y + 10, REYES_AIR - 1, 0.6, ms)) return;
  play(scene, x, y, REYES_AIR - 1, ms, (g, k) => { spiral(g, 0, 0, 46 * (1 - k * 0.4), k * 10, VIOLET, 1 - k * 0.6, 3); spiral(g, 0, 0, 40 * (1 - k * 0.4), k * 10 + Math.PI, PALE_VIOLET, 1 - k * 0.6, 2); crownPoints(g, 0, -34 - Math.sin(k * Math.PI) * 8, 12, 8, BARK, 1, 3, 3); });
}
/** touch 3: three amber plates close over the ball on Robingo's chest */
export function amberPlates(scene: S, x: number, y: number, ms: number) {
  play(scene, x, y, REYES_AIR, ms, (g, k) => {
    const close = Math.min(1, k * 2);
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 2.1, d = 22 * (1 - close) + 7; g.fillStyle(AMBER, 0.95).fillTriangle(Math.cos(a) * d - Math.sin(a) * 5, Math.sin(a) * d + Math.cos(a) * 5 - 14, Math.cos(a) * d + Math.sin(a) * 5, Math.sin(a) * d - Math.cos(a) * 5 - 14, Math.cos(a) * (d - 6), Math.sin(a) * (d - 6) - 14); }
  });
}
/** Jude's chime: both lenses strike midnight, a short gold flash at the captain */
export function chimeFlash(scene: S, x: number, y: number) {
  play(scene, x, y, REYES_AIR + 1, 650, (g, k) => {
    g.lineStyle(3, GOLD, 1 - k).strokeCircle(0, -20, 14 + k * 50);
    for (const dx of [-9, 9]) { g.fillStyle(PAPER, 1 - k).fillCircle(dx, -44, 7); g.lineStyle(2, BRASS, 1 - k).strokeCircle(dx, -44, 7); g.lineStyle(2, 0x222222, 1 - k).lineBetween(dx, -44, dx, -50); }
  });
}
/** what rises behind the shooter as he strikes: Xavier's giant poinsettia, Robingo's crown of amber, the three Kings under their star */
export function kingScene(scene: S, which: 'florece' | 'trono' | 'oriente', x: number, y: number, lv: number) {
  fitBehind(scene, `rey_${which}`, x, y + 6, BEHIND, which === 'oriente' ? 0.85 : 0.62 + lv * 0.02)?.setAlpha(0.95);
}
