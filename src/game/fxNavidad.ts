/**
 * Temporada 2: how the Christmas techniques look (game/navidadEngine.ts moves them and decides what they hit). Drawn with
 * graphics only, normal blending so reds, golds and browns read over the green pitch, like fxJaden.ts.
 *
 *   shots    drawShot(g, kind, ...) every frame on the shot's own graphics (positioned at the ball): the red comet with its
 *            sparkling tail, the gold stars of Nariz guía, the ice crystals of the waltz, the wrapped gift, the lump of
 *            coal, the striped toy ball, the gingerbread dragon head and Hillman's red and white ball;
 *   on the pitch  the snow trail, the decoy star, the wrapping tape, the gift waiting for the captain, Santa's sack and
 *            the shield over the team (draw* functions the engine calls on graphics it keeps while they last);
 *   one-offs the toy soldiers' march, the cinnamon flame, the blasts (coal, gift, North Pole), the freeze, Rudolph's nose.
 */
import Phaser from 'phaser';

type S = Phaser.Scene;
type G = Phaser.GameObjects.Graphics;
export const XMAS_AIR = 8902;
const RED = 0xd8202a, DEEP_RED = 0x7a0c14, GOLD = 0xffd23f, PALE_GOLD = 0xfff2a8, WHITE = 0xffffff, SNOW = 0xe8f6ff, ICE = 0x9fe4ff,
  DEEP_ICE = 0x3a8fd0, GREEN = 0x1f8a3a, DARK_GREEN = 0x0d4a1f, COAL = 0x1b1820, EMBER = 0xff6a1a, CINNAMON = 0x8a4a1c,
  GINGER = 0xb86a2c, ICING = 0xfff8ee, SACK = 0x8a5a2a, ROPE = 0xe0c080, NAVY = 0x1a2a6a;

/** Draws `frame(g, k, t)` every frame for `ms` (k 0..1) on its own graphics, then removes it. */
export function play(scene: S, x: number, y: number, depth: number, ms: number, frame: (g: G, k: number, t: number) => void) {
  const g = scene.add.graphics({ x, y }).setDepth(depth);
  const t0 = scene.time.now;
  const tick = () => {
    const t = scene.time.now - t0;
    if (t > ms || !g.active) { scene.events.off('update', tick); g.destroy(); return; }
    g.clear();
    frame(g, t / ms, t / 1000);
  };
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => scene.events.off('update', tick));
  tick();
}

function star(g: G, x: number, y: number, r: number, rot: number, color: number, alpha = 1, inner = 0.45) {
  const pts: Phaser.Types.Math.Vector2Like[] = [];
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * inner : r;
    pts.push({ x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr });
  }
  g.fillStyle(color, alpha).fillPoints(pts, true);
}
function snowflake(g: G, x: number, y: number, r: number, rot: number, color = WHITE, alpha = 1) {
  g.lineStyle(1, color, alpha);
  for (let i = 0; i < 3; i++) { const a = rot + (i * Math.PI) / 3; g.lineBetween(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r); }
}

// ================================================================ shots
export type XShotKind = 'cometa' | 'estrella' | 'vals' | 'regalo' | 'carbon' | 'rebote' | 'colmillo' | 'saque';

/** a shot at the graphics' origin; `ang` its heading, `t` its age in seconds, `lv` its technique level */
export function drawShot(g: G, kind: XShotKind, ang: number, t: number, lv: number) {
  const c = Math.cos(ang), s = Math.sin(ang);
  switch (kind) {
    case 'cometa': { // Rudolph's red nose as a ball: glowing red core, a tail of gold sparkles behind
      const r = 6 + lv * 0.3;
      for (let i = 1; i <= 7; i++) { const d = i * 5; g.fillStyle(i % 2 ? GOLD : RED, 0.75 - i * 0.09).fillCircle(-c * d + Math.sin(t * 30 + i) * 1.5, -s * d + Math.cos(t * 27 + i) * 1.5, r * (1 - i * 0.1)); }
      for (let i = 0; i < 4; i++) star(g, -c * (8 + i * 9) + -s * Math.sin(t * 12 + i) * 6, -s * (8 + i * 9) + c * Math.sin(t * 12 + i) * 6, 2.4, t * 8 + i, PALE_GOLD, 0.9);
      g.fillStyle(RED, 0.35).fillCircle(0, 0, r * 1.9);
      g.fillStyle(RED, 1).fillCircle(0, 0, r);
      g.fillStyle(0xff8a8a, 1).fillCircle(-r * 0.3, -r * 0.35, r * 0.4);
      g.fillStyle(WHITE, 0.9).fillCircle(-r * 0.4, -r * 0.45, r * 0.16);
      break;
    }
    case 'estrella':
      g.fillStyle(GOLD, 0.3).fillCircle(0, 0, 8);
      star(g, 0, 0, 6, t * 14, GOLD);
      star(g, 0, 0, 3, t * 14, PALE_GOLD);
      break;
    case 'vals': { // a cut-glass ball of ice: faceted blue, white glints, snowflakes falling off it
      const r = 5.5 + lv * 0.2;
      for (let i = 1; i <= 3; i++) snowflake(g, -c * i * 7 + Math.sin(t * 9 + i) * 3, -s * i * 7 + Math.cos(t * 7 + i) * 3, 2.5, t * 5 + i, SNOW, 0.8 - i * 0.2);
      g.fillStyle(DEEP_ICE, 1).fillCircle(0, 0, r);
      g.fillStyle(ICE, 1).fillTriangle(-r * 0.8, -r * 0.2, 0, -r, r * 0.5, -r * 0.1);
      g.fillStyle(SNOW, 0.9).fillTriangle(-r * 0.2, r * 0.7, r * 0.8, 0, r * 0.3, r * 0.4);
      g.lineStyle(1, WHITE, 0.9).strokeCircle(0, 0, r);
      g.fillStyle(WHITE, 1).fillCircle(-r * 0.35, -r * 0.4, 1.4);
      break;
    }
    case 'regalo': { // a ball wrapped as a present, tumbling: green paper, red ribbon, bow on top
      const h = 6 + lv * 0.25, rot = t * 9, cr = Math.cos(rot), sr = Math.sin(rot);
      const box = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ({ x: (x * cr - y * sr) * h, y: (x * sr + y * cr) * h }));
      g.fillStyle(GREEN, 1).fillPoints(box, true);
      g.lineStyle(2, RED, 1).lineBetween(-cr * h, -sr * h, cr * h, sr * h).lineBetween(sr * h, -cr * h, -sr * h, cr * h);
      g.fillStyle(RED, 1).fillEllipse(-sr * h * 1.1 - 2, -h * 1.05, 5, 3.5).fillEllipse(-sr * h * 1.1 + 2, -h * 1.05, 5, 3.5);
      g.fillStyle(GOLD, 0.9).fillCircle(-sr * h * 1.1, -h * 1.05, 1.3);
      break;
    }
    case 'carbon': { // a lump of coal falling with orange cracks and black smoke trailing up
      const r = 7 + lv * 0.3;
      for (let i = 1; i <= 5; i++) g.fillStyle(0x2a2630, 0.5 - i * 0.08).fillCircle(Math.sin(t * 11 + i) * 3, -i * 7, r * (0.6 + i * 0.12));
      g.fillStyle(COAL, 1).fillPoints([{ x: -r, y: -r * 0.3 }, { x: -r * 0.4, y: -r }, { x: r * 0.6, y: -r * 0.8 }, { x: r, y: r * 0.1 }, { x: r * 0.4, y: r }, { x: -r * 0.7, y: r * 0.7 }], true);
      g.lineStyle(1.5, EMBER, 0.6 + Math.sin(t * 20) * 0.3).lineBetween(-r * 0.5, -r * 0.2, r * 0.1, r * 0.3).lineBetween(r * 0.1, r * 0.3, r * 0.5, -r * 0.3);
      break;
    }
    case 'rebote': { // a striped toy ball, red, white and green, spinning
      const r = 6 + lv * 0.25, rot = t * 16;
      g.fillStyle(WHITE, 1).fillCircle(0, 0, r);
      for (let i = 0; i < 3; i++) { // three wedges as polygons (Graphics.slice left them unfilled)
        const a0 = rot + i * 2.09, pts = [{ x: 0, y: 0 }];
        for (let j = 0; j <= 6; j++) pts.push({ x: Math.cos(a0 + (j / 6) * 0.9) * r, y: Math.sin(a0 + (j / 6) * 0.9) * r });
        g.fillStyle(i === 1 ? GREEN : RED, 1).fillPoints(pts, true);
      }
      g.lineStyle(1, DARK_GREEN, 0.8).strokeCircle(0, 0, r);
      g.fillStyle(GOLD, 1).fillCircle(0, 0, 1.6);
      break;
    }
    case 'colmillo': { // a gingerbread dragon head, jaws opening and closing, white icing, a currant eye
      const L = 12 + lv * 0.4, bite = Math.abs(Math.sin(t * 14)) * 0.45, nx = -s, ny = c;
      const p = (fw: number, sd: number) => ({ x: c * fw + nx * sd, y: s * fw + ny * sd });
      for (let i = 1; i <= 4; i++) g.fillStyle(CINNAMON, 0.5 - i * 0.1).fillCircle(-c * i * 5, -s * i * 5, 3 - i * 0.4);
      g.fillStyle(GINGER, 1).fillPoints([p(-L * 0.5, -L * 0.45), p(L * 0.2, -L * 0.5), p(L, -L * 0.12 - bite * L * 0.4), p(L * 0.25, -L * 0.05), p(L * 0.25, 0.05 * L), p(L * 0.95, L * 0.12 + bite * L * 0.4), p(L * 0.1, L * 0.42), p(-L * 0.5, L * 0.4)], true);
      g.fillStyle(GINGER, 1).fillTriangle(p(-L * 0.3, -L * 0.4).x, p(-L * 0.3, -L * 0.4).y, p(-L * 0.6, -L * 0.85).x, p(-L * 0.6, -L * 0.85).y, p(-L * 0.05, -L * 0.45).x, p(-L * 0.05, -L * 0.45).y);
      const i1 = p(-L * 0.35, L * 0.2), i2 = p(L * 0.5, L * 0.2), i3 = p(-L * 0.3, -L * 0.25), i4 = p(L * 0.5, -L * 0.3);
      g.lineStyle(1.5, ICING, 1).lineBetween(i1.x, i1.y, i2.x, i2.y).lineBetween(i3.x, i3.y, i4.x, i4.y);
      const eye = p(L * 0.05, -L * 0.22);
      g.fillStyle(0x3a1408, 1).fillCircle(eye.x, eye.y, 1.8);
      g.fillStyle(ICING, 1).fillCircle(eye.x - 0.6, eye.y - 0.6, 0.7);
      for (let k = 0; k < 3; k++) { const tt = p(L * (0.45 + k * 0.17), -L * 0.1 - bite * L * 0.2 * k); g.fillStyle(ICING, 1).fillCircle(tt.x, tt.y, 1); }
      break;
    }
    case 'saque': { // Hillman's ball: white with red stripes like a candy cane
      const r = 8, rot = t * 10;
      g.fillStyle(WHITE, 1).fillCircle(0, 0, r);
      g.lineStyle(2.5, RED, 1);
      for (let i = -1; i <= 1; i++) { const a = rot + i * 0.9; g.lineBetween(Math.cos(a) * -r, Math.sin(a) * -r * 0.3 + i * 3, Math.cos(a) * r, Math.sin(a) * r * 0.3 + i * 3); }
      g.lineStyle(1, DEEP_RED, 0.8).strokeCircle(0, 0, r);
      break;
    }
  }
}

// ================================================================ on the pitch (redrawn by the engine while they last)
/** the snow ribbon of Zancada de Rodolfo from (0,0) to (dx,dy); `left` 1..0 */
export function drawTrail(g: G, dx: number, dy: number, w: number, left: number, t: number) {
  const a = Math.min(1, left * 3), len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  g.fillStyle(SNOW, 0.45 * a).fillPoints([{ x: nx * w, y: ny * w }, { x: dx + nx * w * 0.6, y: dy + ny * w * 0.6 }, { x: dx - nx * w * 0.6, y: dy - ny * w * 0.6 }, { x: -nx * w, y: -ny * w }], true);
  g.lineStyle(2, WHITE, 0.7 * a).lineBetween(nx * w * 0.5, ny * w * 0.5, dx + nx * w * 0.3, dy + ny * w * 0.3).lineBetween(-nx * w * 0.5, -ny * w * 0.5, dx - nx * w * 0.3, dy - ny * w * 0.3);
  for (let i = 0; i < 9; i++) { // hoof prints and glittering flakes along it
    const u = i / 8, side = i % 2 ? 1 : -1;
    g.fillStyle(0x9ab8d0, 0.6 * a).fillEllipse(dx * u + nx * side * w * 0.35, dy * u + ny * side * w * 0.35, 4, 2.5);
    snowflake(g, dx * u + nx * Math.sin(t * 3 + i) * w * 0.8, dy * u + ny * Math.sin(t * 3 + i) * w * 0.8 - 3 - Math.abs(Math.sin(t * 4 + i)) * 4, 2, t * 2 + i, WHITE, 0.8 * a);
  }
}

/** Shadow's decoy star, pulsing, rays turning, the pull shown as a faint ring */
export function drawDecoy(g: G, r: number, left: number, t: number) {
  const a = Math.min(1, left * 4), p = 1 + Math.sin(t * 9) * 0.12;
  g.lineStyle(1, GOLD, 0.25 * a).strokeEllipse(0, 4, r * 2, r * 0.9);
  for (let i = 0; i < 8; i++) { const an = t * 1.5 + (i * Math.PI) / 4; g.lineStyle(2, PALE_GOLD, 0.35 * a).lineBetween(Math.cos(an) * 10, -14 + Math.sin(an) * 10, Math.cos(an) * 22 * p, -14 + Math.sin(an) * 22 * p); }
  g.fillStyle(GOLD, 0.25 * a).fillCircle(0, -14, 15 * p);
  star(g, 0, -14, 11 * p, Math.sin(t * 2) * 0.2, GOLD, a);
  star(g, 0, -14, 5 * p, Math.sin(t * 2) * 0.2, PALE_GOLD, a);
  g.fillStyle(0x000000, 0.25 * a).fillEllipse(0, 4, 18, 5);
}

/** a strip of wrapping tape on the ground (red and white stripes, a bow at one end), along `ang` */
export function drawTape(g: G, ang: number, left: number, t: number) {
  const a = Math.min(1, left * 4), c = Math.cos(ang), s = Math.sin(ang), L = 16, W = 4;
  const corner = (u: number, v: number) => ({ x: c * u - s * v, y: (s * u + c * v) * 0.6 });
  g.fillStyle(WHITE, 0.95 * a).fillPoints([corner(-L, -W), corner(L, -W), corner(L, W), corner(-L, W)], true);
  for (let i = -L + 2; i < L; i += 6) g.fillStyle(RED, 0.95 * a).fillPoints([corner(i, -W), corner(i + 3, -W), corner(i + 1, W), corner(i - 2, W)], true);
  const b = corner(L, 0), wig = Math.sin(t * 6) * 1;
  g.fillStyle(GREEN, a).fillEllipse(b.x - 3, b.y - 2 + wig, 6, 4).fillEllipse(b.x + 3, b.y - 2 - wig, 6, 4);
  g.fillStyle(GOLD, a).fillCircle(b.x, b.y - 2, 1.5);
}

/** Clear's present waiting for the captain: a bobbing box with a sparkle */
export function drawGift(g: G, left: number, t: number) {
  const blink = left < 0.25 ? (Math.sin(t * 20) > 0 ? 1 : 0.35) : 1, bob = Math.sin(t * 4) * 2;
  g.fillStyle(0x000000, 0.25).fillEllipse(0, 6, 18, 5);
  g.fillStyle(RED, blink).fillRect(-7, -9 + bob, 14, 13);
  g.fillStyle(DEEP_RED, blink).fillRect(-8, -12 + bob, 16, 4);
  g.fillStyle(GOLD, blink).fillRect(-1.5, -12 + bob, 3, 16);
  g.fillStyle(GOLD, blink).fillEllipse(-4, -14 + bob, 7, 4).fillEllipse(4, -14 + bob, 7, 4);
  star(g, 9, -16 + bob, 3 + Math.sin(t * 7), t * 3, PALE_GOLD, 0.9 * blink);
  g.lineStyle(1, 0x8fffa0, 0.4 + Math.sin(t * 5) * 0.2).strokeCircle(0, -3 + bob, 14);
}

/** Santa's sack in front of the captain, its rope swaying; `left` 1..0 */
export function drawSack(g: G, left: number, t: number) {
  const a = left < 0.2 ? (Math.sin(t * 22) > 0 ? 1 : 0.4) : 1, sway = Math.sin(t * 3) * 0.08;
  g.fillStyle(0x000000, 0.3).fillEllipse(0, 7, 24, 6);
  g.fillStyle(SACK, a).fillPoints([{ x: -11, y: 6 }, { x: -13, y: -6 }, { x: -6, y: -15 }, { x: 6, y: -15 }, { x: 13, y: -6 }, { x: 11, y: 6 }], true);
  g.fillStyle(0xa8743a, a).fillEllipse(-4, -5, 8, 12);
  g.lineStyle(2, ROPE, a).lineBetween(-6, -15, 6, -15).lineBetween(0, -15, Math.sin(sway) * 10, -22);
  g.fillStyle(RED, a).fillCircle(Math.sin(sway) * 10, -22, 2.4); // the bow of the toys inside
  star(g, 7, -20, 3, t * 4, GOLD, 0.8 * a);
}

/** the shield over the shared health: a ring of gold and red around the captain, brighter while full */
export function drawMantle(g: G, share: number, t: number) {
  const r = 20 + share * 6;
  g.lineStyle(3, RED, 0.35 + share * 0.4).strokeEllipse(0, 0, r * 2, r * 1.5);
  g.lineStyle(1.5, GOLD, 0.5 + share * 0.4).strokeEllipse(0, 0, r * 2 + 4, r * 1.5 + 3);
  for (let i = 0; i < 4; i++) { const an = t * 2 + (i * Math.PI) / 2; star(g, Math.cos(an) * r, Math.sin(an) * r * 0.75, 2.5, t * 4, PALE_GOLD, 0.6 + share * 0.4); }
}

// ================================================================ one-offs
/** two rows of toy soldiers marching from (x, y) along `ang` for `len`, `side` px each side, in `ms` */
export function soldierMarch(scene: S, x: number, y: number, ang: number, side: number, len: number, ms: number) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  play(scene, x, y, y + 2, ms + 260, (g, k, t) => {
    const go = Math.min(1, k * (ms + 260) / ms), a = k > 0.82 ? 1 - (k - 0.82) / 0.18 : 1;
    g.fillStyle(PALE_GOLD, 0.12 * a).fillPoints([{ x: nx * side * 0.6, y: ny * side * 0.6 }, { x: c * len * go + nx * side * 0.6, y: s * len * go + ny * side * 0.6 }, { x: c * len * go - nx * side * 0.6, y: s * len * go - ny * side * 0.6 }, { x: -nx * side * 0.6, y: -ny * side * 0.6 }], true);
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
      const fw = len * go - i * 16; // the row marches as a file, the leader in front
      if (fw < 0) continue;
      const px = c * fw + nx * side * sd, py = s * fw + ny * side * sd, step = Math.sin(t * 24 + i * 1.3) * 1.5;
      g.fillStyle(0x000000, 0.25 * a).fillEllipse(px, py + 2, 9, 3);
      g.fillStyle(0xf2f2f2, a).fillRect(px - 2.5, py - 4 + Math.abs(step), 2, 5).fillRect(px + 0.5, py - 4 - Math.abs(step) * 0.5 + 1, 2, 5); // white trousers
      g.fillStyle(RED, a).fillRect(px - 3.5, py - 11, 7, 7); // red jacket
      g.fillStyle(GOLD, a).fillRect(px - 3.5, py - 8, 7, 1.2);
      g.fillStyle(0xf5c8a0, a).fillCircle(px, py - 13, 2.6); // face
      g.fillStyle(0xd84a4a, a).fillCircle(px - 1.3, py - 12.6, 0.7).fillCircle(px + 1.3, py - 12.6, 0.7);
      g.fillStyle(NAVY, a).fillRect(px - 2.8, py - 21, 5.6, 7); // the tall shako
      g.fillStyle(GOLD, a).fillCircle(px, py - 17, 1);
      g.fillStyle(0x9a9a9a, a).fillRect(px + 4, py - 16, 1, 12); // the rifle on the shoulder
    }
  });
}

/** Kevin's cinnamon flame: a short cone of orange and brown fire with sugar sparks */
export function cinnamonBreath(scene: S, x: number, y: number, ang: number, R: number, half: number, ms = 420) {
  play(scene, x, y, XMAS_AIR, ms, (g, k, t) => {
    const reach = R * Math.min(1, k * 3), a = 1 - Math.max(0, k - 0.6) / 0.4;
    for (let i = 0; i < 26; i++) {
      const u = ((i * 37) % 26) / 26, d = reach * (0.15 + u * 0.85), an = ang + (((i * 53) % 13) / 12 - 0.5) * half * 2 * (0.4 + u * 0.6) + Math.sin(t * 20 + i) * 0.05;
      const col = u < 0.3 ? 0xfff2b0 : u < 0.65 ? EMBER : i % 3 ? CINNAMON : DEEP_RED;
      g.fillStyle(col, (0.9 - u * 0.4) * a).fillCircle(Math.cos(an) * d, Math.sin(an) * d - u * 6, 3 + u * 7);
    }
    for (let i = 0; i < 8; i++) { const an = ang + Math.sin(i * 7.1) * half, d = reach * (0.4 + ((i * 29) % 10) / 16); g.fillStyle(ICING, a).fillCircle(Math.cos(an) * d, Math.sin(an) * d - 8 - k * 10, 1.2); }
  });
}

/** a blast at (x, y) of radius r: 'carbon' black smoke and embers, 'regalo' confetti and ribbon, 'saque' snow ring */
export function xmasBlast(scene: S, kind: 'carbon' | 'regalo' | 'saque', x: number, y: number, r: number, ms = 480) {
  play(scene, x, y, XMAS_AIR, ms, (g, k, t) => {
    const a = 1 - k, R = r * (0.4 + Math.min(1, k * 2.2) * 0.6);
    if (kind === 'carbon') {
      g.fillStyle(0x1a1620, 0.55 * a).fillCircle(0, 0, R);
      for (let i = 0; i < 12; i++) { const an = i * 0.52 + t; g.fillStyle(i % 2 ? 0x2a2630 : 0x3a3440, 0.6 * a).fillCircle(Math.cos(an) * R * 0.8, Math.sin(an) * R * 0.6 - k * 12, 5 + (i % 3) * 3); }
      for (let i = 0; i < 14; i++) { const an = i * 0.45, d = R * (0.3 + k); g.fillStyle(i % 2 ? EMBER : GOLD, a).fillCircle(Math.cos(an) * d, Math.sin(an) * d * 0.7 - k * 8, 1.6); }
      g.lineStyle(2, EMBER, 0.7 * a).strokeCircle(0, 0, R);
    } else if (kind === 'regalo') {
      g.lineStyle(3, RED, 0.8 * a).strokeCircle(0, 0, R);
      for (let i = 0; i < 18; i++) { const an = i * 0.35, d = R * (0.2 + k * 0.9); g.fillStyle([RED, GREEN, GOLD, WHITE][i % 4], a).fillRect(Math.cos(an) * d, Math.sin(an) * d * 0.8 + k * k * 10, 3, 2); }
    } else {
      g.fillStyle(SNOW, 0.35 * a).fillEllipse(0, 0, R * 2, R * 1.3);
      g.lineStyle(4, WHITE, 0.9 * a).strokeEllipse(0, 0, R * 2, R * 1.3);
      g.lineStyle(2, RED, 0.7 * a).strokeEllipse(0, 0, R * 1.6, R * 1.04);
      for (let i = 0; i < 10; i++) snowflake(g, Math.cos(i * 0.63) * R * 0.9, Math.sin(i * 0.63) * R * 0.6, 3, t * 3 + i, WHITE, a);
    }
  });
}

/** Al tercer compás: an ice crystal closes over the rival (x, y) for `ms` */
export function freezeCrystal(scene: S, x: number, y: number, ms: number) {
  play(scene, x, y, XMAS_AIR, ms, (g, k, t) => {
    const grow = Math.min(1, k * 6), a = k > 0.85 ? 1 - (k - 0.85) / 0.15 : 0.85;
    g.fillStyle(ICE, 0.45 * a).fillPoints([{ x: 0, y: -22 * grow }, { x: 11 * grow, y: -8 }, { x: 9 * grow, y: 8 }, { x: 0, y: 12 * grow }, { x: -9 * grow, y: 8 }, { x: -11 * grow, y: -8 }], true);
    g.lineStyle(1.5, WHITE, 0.9 * a).strokeTriangle(0, -22 * grow, 11 * grow, -8, -11 * grow, -8);
    snowflake(g, 0, -6, 6 * grow, t * 2, WHITE, a);
  });
}

/** Rudolph's nose lights up over Shawn as he leaps */
export function rudolphNose(scene: S, x: number, y: number) {
  play(scene, x, y, XMAS_AIR, 360, (g, k) => {
    g.fillStyle(RED, 0.35 * (1 - k)).fillCircle(0, 0, 6 + k * 18);
    g.fillStyle(RED, 1 - k).fillCircle(0, 0, 3.5);
    g.fillStyle(WHITE, 1 - k).fillCircle(-1, -1, 1);
  });
}

/** Robo de la estrella: Shadow's dark puff as he slips away */
export function grinchPuff(scene: S, x: number, y: number) {
  play(scene, x, y, XMAS_AIR, 420, (g, k, t) => {
    for (let i = 0; i < 9; i++) { const an = i * 0.7 + t * 2, d = 6 + k * 18; g.fillStyle(i % 3 ? 0x2a3a20 : 0x4a8a2a, 0.6 * (1 - k)).fillCircle(Math.cos(an) * d, Math.sin(an) * d * 0.6 - k * 8, 4 + k * 4); }
  });
}

/** a ribbon of light from Clear's gift to the captain when it is picked up */
export function giftPickup(scene: S, x: number, y: number, shield: boolean) {
  play(scene, x, y, XMAS_AIR, 520, (g, k, t) => {
    for (let i = 0; i < 8; i++) { const an = (i * Math.PI) / 4 + t * 3; star(g, Math.cos(an) * (6 + k * 26), Math.sin(an) * (6 + k * 26) * 0.7 - k * 10, 3, t * 6, shield ? GOLD : 0x8fffa0, 1 - k); }
  });
}
