/**
 * Tornado de fuego meteoro (Meteodd Fire Tornado), Harper Evans's shot in Victory Road (author, from its scene:
 * wK6X68ZHMwM, and dY5SBYOQ3JA 0:00-0:05): he leaps, a tornado of orange and gold flame ribbons spirals up round him, he
 * turns upside down and strikes the ball overhead; it leaves as a blazing meteor wrapped in a spiral of fire with
 * blue-white lightning crackling round it and black streaks in the fire, crashes in like a comet trailing the fire tornado
 * along its whole path (author), and leaves a scorched crater smoking on the pitch.
 *
 * Tornado de fuego meteoro V, with Niké, Mágico gigante (dY5SBYOQ3JA 0:13-0:32; inazuma.fandom «Niké, Mágico gigante»):
 * a spiral of fire opens on the ground under Harper and Niké rises out of it — a black demon with red veins, a mane of
 * white flames, two curved black horns, a fanged roar, a red gem burning in the chest and huge black clawed hands, in
 * front of a fire mandala cut by white lightning. Then the same shot, bigger, and the meteor hits like a bomb.
 */
import Phaser from 'phaser';
import { canvasTex, D, fade, rnd } from './fxKeshin';

type S = Phaser.Scene;
const DARK = 0x7a1600, RED = 0xe83a0c, ORANGE = 0xff8a1a, GOLD = 0xffd23f, WHITE = 0xfff4c8, BOLT = 0x4ab8ff, BOLT2 = 0xb8e8ff, BLACK = 0x140604;
const OUT = '#14080a';

// ---------------------------------------------------------------------------- the shot (with or without Niké)
/** the blazing meteor round (x, y): flame tail away from `ang` (its heading), a spiral of fire, lightning; size = radius */
function meteor(g: Phaser.GameObjects.Graphics, x: number, y: number, size: number, ang: number, t: number) {
  const bx = -Math.cos(ang), by = -Math.sin(ang), nx = -by, ny = bx;
  // the comet's tail: overlapping flame tongues, widest at the ball, red at the end
  for (let i = 9; i >= 0; i--) {
    const u = i / 9, w = size * (1.3 - u * 0.9) * (1 + Math.sin(t * 22 + i) * 0.08), d = size * (0.4 + u * 3.6);
    g.fillStyle(u > 0.6 ? RED : u > 0.3 ? ORANGE : GOLD, 0.85 - u * 0.5).fillCircle(x + bx * d + nx * Math.sin(t * 15 + i * 1.7) * size * 0.2, y + by * d + ny * Math.sin(t * 15 + i * 1.7) * size * 0.2, w);
  }
  g.fillStyle(ORANGE, 0.45).fillCircle(x, y, size * 1.5);
  g.fillStyle(GOLD, 1).fillCircle(x, y, size);
  g.fillStyle(WHITE, 1).fillCircle(x, y, size * 0.55);
  // black streaks through the flames, as in the scene: dark tongues licking back along the tail
  for (let i = 0; i < 4; i++) {
    const d0 = size * (0.6 + i * 0.5), wob = Math.sin(t * 18 + i * 2.1) * size * 0.35;
    const sx = x + bx * d0 + nx * wob, sy = y + by * d0 + ny * wob, L = size * (1.6 - i * 0.2);
    g.lineStyle(size * (0.22 - i * 0.03), BLACK, 0.85).lineBetween(sx, sy, sx + bx * L + nx * wob * 0.6, sy + by * L + ny * wob * 0.6);
  }
  // the spiral of fire wrapped round the ball
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 12; i++) {
    const u = i / 11, a = t * 14 + arm * Math.PI + u * 4.2, d = size * (0.7 + u * 0.75);
    g.fillStyle(arm ? RED : ORANGE, 0.9 - u * 0.5).fillCircle(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, size * 0.16 * (1 - u * 0.5));
  }
  // blue-white lightning crackling off it: steady for a tenth of a second at a time (random every frame only flickers)
  const seed = Math.floor(t * 10), h = (n: number) => (Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453 % 1);
  for (let k = 0; k < 5; k++) {
    const a0 = h(k * 5) * Math.PI * 2, pts: [number, number][] = [[x + Math.cos(a0) * size, y + Math.sin(a0) * size]];
    for (let n = 1; n <= 5; n++) { const [qx, qy] = pts[n - 1]; pts.push([qx + Math.cos(a0 + h(k * 5 + n) * 1.4 - 0.7) * size * 0.7, qy + Math.sin(a0 + h(k * 5 + n) * 1.4 - 0.7) * size * 0.7]); }
    bolt(g, pts, Math.max(2, size * 0.14), k % 2 ? BOLT2 : BOLT);
  }
}

/** a lightning bolt through `pts`: a dark edge, the blue glow, a white core, so it reads over fire and over the pitch */
function bolt(g: Phaser.GameObjects.Graphics, pts: [number, number][], w: number, c: number) {
  for (const [lw, col, a] of [[w * 2.4, BLACK, 0.55], [w * 1.6, c, 0.75], [w * 0.6, 0xffffff, 1]] as const) {
    g.lineStyle(lw, col, a).beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let n = 1; n < pts.length; n++) g.lineTo(pts[n][0], pts[n][1]);
    g.strokePath();
  }
}

/**
 * The fire tornado that follows the ball (author): a helix of flame ribbons wrapped round its path from (x0, y0) to where
 * the ball is now (u of the way), widest near the ball, with black streaks and lightning running along it.
 * `wide` scales its girth (Niké's V fills the pitch).
 */
function tornadoTrail(g: Phaser.GameObjects.Graphics, x0: number, y0: number, x1: number, y1: number, u: number, size: number, wide: number, t: number) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, N = 46;
  const at = (s: number) => [x0 + dx * u * s, y0 + dy * u * s] as const;
  for (const front of [false, true]) for (let rib = 0; rib < 3; rib++) for (let i = 0; i <= N; i++) { // back half first, then the front
    const s = i / N, ph = t * 16 - s * 14 * wide + rib * 2.09, c = Math.cos(ph);
    if ((c > 0) !== front) continue;
    const R = size * wide * (0.35 + 0.85 * s), [px, py] = at(s), off = Math.sin(ph) * R, r = size * (0.16 + 0.14 * s) * (0.7 + wide * 0.3);
    const qx = px + nx * off, qy = py + ny * off - c * R * 0.18;
    g.fillStyle(rib === 1 ? BLACK : DARK, (front ? 0.75 : 0.35) * (0.4 + 0.6 * s)).fillCircle(qx, qy + r * 0.3, r * 1.2);
    g.fillStyle(rib === 1 ? RED : rib ? ORANGE : GOLD, (front ? 0.95 : 0.5) * (0.4 + 0.6 * s)).fillCircle(qx, qy, r);
  }
  const seed = Math.floor(t * 12), h = (n: number) => Math.abs(Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453 % 1);
  for (let k = 0; k < 2 + Math.round(wide); k++) { // lightning running along the tornado
    const s0 = h(k) * 0.6, pts: [number, number][] = [];
    for (let n = 0; n <= 5; n++) { const s = Math.min(1, s0 + n * 0.08), [px, py] = at(s), off = (h(k * 9 + n) - 0.5) * size * wide * 1.6; pts.push([px + nx * off, py + ny * off]); }
    bolt(g, pts, Math.max(2, size * 0.06 * Math.min(1.5, wide)), k % 2 ? BOLT2 : BOLT);
  }
}

/**
 * The windup: a tornado of flame ribbons spirals up round the shooter at (x, y) (his feet) and closes over the ball above
 * his head. Visual only; the scene makes him leap. `ms` its length.
 */
export function meteorTornadoCharge(scene: S, x: number, y: number, size: number, ms: number, depth = 8900) {
  // normal blending: added onto the light pitch the flames turned white (QA); the outlines below keep them readable
  const g = scene.add.graphics().setPosition(x, y).setDepth(depth);
  const t0 = scene.time.now;
  const draw = () => {
    if (!g.active) { scene.events.off('update', draw); return; }
    const k = Math.min(1, (scene.time.now - t0) / ms), t = (scene.time.now - t0) / 1000, H = size * (1.6 + k * 2.2);
    g.clear();
    g.fillStyle(DARK, 0.35 * Math.min(1, k * 4)).fillEllipse(0, 2, size * 3.2, size * 1.1); // the scorch under his feet
    for (let rib = 0; rib < 5; rib++) for (let i = 0; i < 18; i++) { // the ribbons, wider at the top, turning
      const u = i / 17, a = t * 11 + rib * 1.257 + u * 5.5, rr = size * (0.5 + u * 1.1) * (1 - k * 0.25);
      const front = Math.sin(a) > 0;
      const px = Math.cos(a) * rr, py = -u * H + Math.sin(a) * rr * 0.28, pr = size * (0.13 + u * 0.1), al = (front ? 0.9 : 0.45) * (1 - u * 0.35);
      g.fillStyle(rib % 2 ? RED : DARK, al).fillCircle(px, py + pr * 0.25, pr * 1.15);
      g.fillStyle(rib % 2 ? ORANGE : GOLD, al).fillCircle(px, py, pr);
    }
    const bk = Math.max(0, k - 0.45) / 0.55; // the ball, catching fire at the top
    if (bk > 0) meteor(g, 0, -H - size * 0.3, size * 0.45 * bk, Math.PI / 2, t);
  };
  scene.events.on('update', draw);
  scene.time.delayedCall(ms, () => { scene.events.off('update', draw); fade(scene, g, 0, 160); });
}

/** a scorched crater at (x, y), smoking, with embers; it lies on the pitch and fades away */
function crater(scene: S, x: number, y: number, r: number) {
  const g = scene.add.graphics().setPosition(x, y).setDepth(40);
  g.fillStyle(0x2a1408, 0.55).fillEllipse(0, 0, r * 2.2, r * 1.2);
  g.fillStyle(0x140a04, 0.8).fillEllipse(0, 0, r * 1.5, r * 0.8);
  for (let n = 0; n < 14; n++) { // the cracks running out of it
    const a = n / 14 * Math.PI * 2 + rnd(-0.2, 0.2), L = r * rnd(0.9, 1.35);
    g.lineStyle(2, 0x140a04, 0.8).lineBetween(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.32, Math.cos(a) * L, Math.sin(a) * L * 0.55);
  }
  for (let n = 0; n < 12; n++) g.fillStyle(n % 2 ? ORANGE : GOLD, 0.9).fillCircle(rnd(-r * 0.7, r * 0.7), rnd(-r * 0.35, r * 0.35), rnd(1, 2.5)); // embers
  scene.tweens.add({ targets: g, alpha: 0, delay: 1100, duration: 900, onComplete: () => g.destroy() });
  for (let n = 0; n < 6; n++) { // smoke
    const s = scene.add.circle(x + rnd(-r * 0.6, r * 0.6), y + rnd(-r * 0.2, r * 0.2), rnd(8, 14), 0x3a3030, 0.4).setDepth(41);
    scene.tweens.add({ targets: s, y: s.y - rnd(30, 60), scale: 2, alpha: 0, delay: n * 60, duration: rnd(800, 1200), onComplete: () => s.destroy() });
  }
}

/** The meteor flies from (x0, y0) to (x1, y1) and crashes like a comet; `onHit` fires on landing. r: the blast's reach */
export function meteorTornadoShot(scene: S, x0: number, y0: number, x1: number, y1: number, size: number, r: number, ms: number, onHit: () => void, depth = 8901, wide = 1) {
  const g = scene.add.graphics().setDepth(depth), trail = scene.add.graphics().setDepth(depth - 1);
  const ang = Math.atan2(y1 - y0, x1 - x0), t0 = scene.time.now;
  let u = 0;
  // the tornado keeps turning along the path until it fades after the impact
  const spin = () => { if (!trail.active) { scene.events.off('update', spin); return; } trail.clear(); tornadoTrail(trail, x0, y0, x1, y1, u, size * 0.5, wide, (scene.time.now - t0) / 1000); };
  scene.events.on('update', spin);
  scene.tweens.addCounter({ from: 0, to: 1, duration: ms, ease: 'Quad.easeIn', onUpdate: (tw) => {
    u = tw.getValue() ?? 0;
    g.clear();
    meteor(g, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, size * 0.5 * (0.85 + wide * 0.15), ang, (scene.time.now - t0) / 1000);
  }, onComplete: () => {
    g.destroy();
    u = 1;
    scene.tweens.add({ targets: trail, alpha: 0, delay: 150, duration: 450 + wide * 150, onComplete: () => trail.destroy() });
    onHit();
    crater(scene, x1, y1 + 8, r * 0.55);
    const blast = scene.add.graphics().setPosition(x1, y1).setDepth(depth);
    const b0 = scene.time.now;
    const draw = () => {
      const k = Math.min(1, (scene.time.now - b0) / 460);
      if (!blast.active || k >= 1) { scene.events.off('update', draw); if (blast.active) blast.destroy(); return; }
      blast.clear();
      blast.fillStyle(GOLD, 0.8 * (1 - k)).fillCircle(0, 0, r * (0.3 + k * 0.6));
      blast.fillStyle(WHITE, 1 - k).fillCircle(0, 0, r * 0.25 * (1 - k));
      blast.lineStyle(size * 0.35 * (1 - k), ORANGE, 1 - k).strokeEllipse(0, 4, r * 2 * (0.3 + k * 0.8), r * (0.3 + k * 0.8));
      for (let n = 0; n < 12; n++) { // flame tongues thrown out
        const a = n / 12 * Math.PI * 2, d = r * (0.3 + k * 0.85);
        blast.fillStyle(n % 2 ? RED : ORANGE, 1 - k).fillCircle(Math.cos(a) * d, Math.sin(a) * d * 0.6, size * 0.25 * (1 - k));
      }
      for (let n = 0; n < 4; n++) { // lightning running over the ground
        const a = n * 1.6 + 0.4;
        blast.lineStyle(2, BOLT2, 1 - k).beginPath(); blast.moveTo(0, 0);
        for (let s = 1; s <= 4; s++) blast.lineTo(Math.cos(a) * r * s * 0.25 + rnd(-6, 6), Math.sin(a) * r * s * 0.15 + rnd(-6, 6));
        blast.strokePath();
      }
    };
    scene.events.on('update', draw);
  } });
}

// ---------------------------------------------------------------------------- Niké, Mágico gigante
/** the head: the mane of white flames, two curved black horns, the black face with red veins, red eyes and the fanged
 *  roar; 360×340, the chin at (180, 320) */
function drawHead(c: CanvasRenderingContext2D) {
  const cx = 180;
  c.lineJoin = 'round'; c.lineCap = 'round';
  // the mane: white flame spikes fanning up and out, pale pink in their hollows
  const spike = (ax: number, ay: number, ex: number, ey: number, w: number) => {
    c.beginPath(); c.moveTo(ax - w, ay); c.quadraticCurveTo((ax + ex) / 2 - w, (ay + ey) / 2, ex, ey); c.quadraticCurveTo((ax + ex) / 2 + w * 0.6, (ay + ey) / 2 + w * 0.4, ax + w, ay); c.closePath();
    const g = c.createLinearGradient(ax, ay, ex, ey); g.addColorStop(0, '#f2b8c8'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#fff6f0');
    c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7a3a4a'; c.stroke();
  };
  for (const [ex, ey, w] of [[20, 120, 26], [340, 120, 26], [40, 30, 24], [320, 30, 24], [110, 0, 22], [250, 0, 22], [180, 4, 26], [0, 210, 22], [360, 210, 22]] as const) spike(cx + (ex - cx) * 0.25, 170, ex, ey, w);
  // the two horns: black, curving up and in, thick at the root
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(cx + s * 34, 130); c.bezierCurveTo(cx + s * 110, 110, cx + s * 120, 40, cx + s * 70, 6);
    c.bezierCurveTo(cx + s * 92, 60, cx + s * 80, 110, cx + s * 30, 156); c.closePath();
    const g = c.createLinearGradient(0, 0, 0, 156); g.addColorStop(0, '#3a3440'); g.addColorStop(1, '#0a080e');
    c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  }
  // the face: black, narrowing to a heavy jaw
  c.beginPath(); c.moveTo(cx - 66, 140); c.quadraticCurveTo(cx - 76, 250, cx - 30, 312); c.lineTo(cx + 30, 312); c.quadraticCurveTo(cx + 76, 250, cx + 66, 140);
  c.quadraticCurveTo(cx, 108, cx - 66, 140); c.closePath();
  const fg = c.createLinearGradient(0, 120, 0, 320); fg.addColorStop(0, '#3e3844'); fg.addColorStop(1, '#0c0a10');
  c.fillStyle = fg; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  // red veins over it
  c.strokeStyle = '#d0102a'; c.lineWidth = 2.5;
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(cx + s * 10, 150); c.quadraticCurveTo(cx + s * 40, 170, cx + s * 58, 200); c.moveTo(cx + s * 40, 172); c.lineTo(cx + s * 30, 200); c.stroke();
    c.beginPath(); c.moveTo(cx + s * 60, 230); c.quadraticCurveTo(cx + s * 46, 270, cx + s * 30, 300); c.stroke();
  }
  // the eyes: slanted, glowing red
  c.shadowColor = '#ff2a2a'; c.shadowBlur = 16;
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(cx + s * 12, 202); c.lineTo(cx + s * 50, 184); c.lineTo(cx + s * 44, 208); c.closePath();
    c.fillStyle = '#ff3a2a'; c.fill();
  }
  c.shadowBlur = 0;
  // the roar: the mouth open wide, pink inside, white fangs top and bottom
  c.beginPath(); c.moveTo(cx - 40, 238); c.quadraticCurveTo(cx, 226, cx + 40, 238); c.quadraticCurveTo(cx + 30, 300, cx, 304); c.quadraticCurveTo(cx - 30, 300, cx - 40, 238); c.closePath();
  c.fillStyle = '#5a0a1a'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
  c.fillStyle = '#e86a8a'; c.beginPath(); c.ellipse(cx, 286, 18, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffffff';
  for (const [fx, top] of [[-28, 1], [-12, 1], [12, 1], [28, 1], [-20, 0], [20, 0]] as const) {
    c.beginPath();
    if (top) { c.moveTo(cx + fx - 6, 236); c.lineTo(cx + fx + 6, 236); c.lineTo(cx + fx, 258); } else { c.moveTo(cx + fx - 6, 298); c.lineTo(cx + fx + 6, 298); c.lineTo(cx + fx, 278); }
    c.closePath(); c.fill();
  }
}

/** the body: a broad black torso with red veins and the red gem in the chest, heavy shoulders and arms reaching out to
 *  the sides; 900×520, the neck at (450, 70) */
function drawBody(c: CanvasRenderingContext2D) {
  const cx = 450;
  c.lineJoin = 'round'; c.lineCap = 'round';
  const black = (x0: number, x1: number) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#0a080e'); g.addColorStop(0.5, '#3a3440'); g.addColorStop(1, '#0a080e'); return g; };
  // the arms: from the shoulders out and down to the wrists (the hands are their own layer)
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(cx + s * 120, 90); c.quadraticCurveTo(cx + s * 300, 120, cx + s * 380, 300); c.lineTo(cx + s * 330, 340);
    c.quadraticCurveTo(cx + s * 260, 200, cx + s * 130, 210); c.closePath();
    c.fillStyle = black(cx + s * 120, cx + s * 380); c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(cx + s * 180, 130); c.quadraticCurveTo(cx + s * 280, 170, cx + s * 340, 280); c.lineWidth = 2.5; c.strokeStyle = '#d0102a'; c.stroke();
  }
  // the torso: wide shoulders tapering to the waist
  c.beginPath(); c.moveTo(cx - 60, 60); c.lineTo(cx - 170, 100); c.quadraticCurveTo(cx - 170, 320, cx - 90, 516); c.lineTo(cx + 90, 516); c.quadraticCurveTo(cx + 170, 320, cx + 170, 100); c.lineTo(cx + 60, 60); c.closePath();
  c.fillStyle = black(cx - 170, cx + 170); c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  // the muscles: pecs and abs outlined
  c.lineWidth = 3; c.strokeStyle = '#000000';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, 130); c.quadraticCurveTo(cx + s * 90, 120, cx + s * 130, 210); c.quadraticCurveTo(cx + s * 70, 250, cx, 230); c.stroke(); }
  for (const y of [300, 360, 420]) { c.beginPath(); c.moveTo(cx - 50, y); c.quadraticCurveTo(cx, y + 12, cx + 50, y); c.stroke(); }
  c.beginPath(); c.moveTo(cx, 240); c.lineTo(cx, 500); c.stroke();
  // red veins running from the gem
  c.strokeStyle = '#d0102a'; c.lineWidth = 2.5;
  for (const [ex, ey] of [[-140, 120], [140, 120], [-120, 260], [120, 260], [-80, 400], [80, 400], [-40, 90], [40, 90]] as const) {
    c.beginPath(); c.moveTo(cx, 220); c.quadraticCurveTo(cx + ex * 0.4, 220 + (ey - 220) * 0.7 + 20, cx + ex, ey); c.stroke();
  }
  // the gem: a burning red eye in the chest
  c.shadowColor = '#ff2a2a'; c.shadowBlur = 30;
  const gg = c.createRadialGradient(cx, 220, 2, cx, 220, 30); gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.35, '#ff5a3a'); gg.addColorStop(1, '#8a0010');
  c.fillStyle = gg; c.beginPath(); c.arc(cx, 220, 28, 0, Math.PI * 2); c.fill();
  c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
}

/** a hand: a huge black clawed hand, fingers spread; 260×260, the wrist at (130, 250) */
function drawHand(c: CanvasRenderingContext2D) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#3a3440'); g.addColorStop(1, '#0a080e');
  c.beginPath(); c.ellipse(130, 180, 70, 64, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); // the palm
  for (const [a, L] of [[-1.15, 110], [-0.45, 140], [0, 150], [0.45, 140], [1.2, 100]] as const) { // fingers with long red-tipped claws
    c.save(); c.translate(130 + Math.sin(a) * 56, 170 - Math.cos(a) * 50); c.rotate(a);
    c.beginPath(); c.moveTo(-16, 0); c.lineTo(-12, -L * 0.7); c.lineTo(0, -L); c.lineTo(12, -L * 0.7); c.lineTo(16, 0); c.closePath();
    c.fillStyle = g; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(-8, -L * 0.72); c.lineTo(0, -L - 18); c.lineTo(8, -L * 0.72); c.closePath(); c.fillStyle = '#c8102a'; c.fill(); c.stroke();
    c.restore();
  }
}

const headTex = (scene: S) => canvasTex(scene, 'nike-head', 360, 340, (c) => drawHead(c));
const bodyTex = (scene: S) => canvasTex(scene, 'nike-body', 900, 520, (c) => drawBody(c));
const handTex = (scene: S) => canvasTex(scene, 'nike-hand', 260, 260, (c) => drawHand(c));

/** the fire mandala behind Niké, with white lightning bolts radiating out of it */
function mandala(g: Phaser.GameObjects.Graphics, x: number, y: number, R: number, t: number, alpha: number) {
  g.fillStyle(ORANGE, 0.35 * alpha).fillCircle(x, y, R);
  for (const [rr, w, col] of [[1, 10, GOLD], [0.82, 6, ORANGE], [0.62, 8, RED], [0.42, 5, GOLD]] as const) g.lineStyle(w, col, 0.9 * alpha).strokeCircle(x, y, R * rr);
  for (let n = 0; n < 16; n++) { // the petals between the rings, turning slowly
    const a = t * 0.6 + n / 16 * Math.PI * 2;
    g.fillStyle(n % 2 ? RED : GOLD, 0.8 * alpha).fillTriangle(x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, x + Math.cos(a + 0.12) * R * 0.82, y + Math.sin(a + 0.12) * R * 0.82, x + Math.cos(a - 0.12) * R * 0.82, y + Math.sin(a - 0.12) * R * 0.82);
  }
  const seed = Math.floor(t * 8), h = (n: number) => (Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453 % 1);
  for (let k = 0; k < 6; k++) { // white lightning, steady for an eighth of a second at a time
    const a0 = -Math.PI / 2 + (k - 2.5) * 0.45 + h(k) * 0.2;
    let px = x + Math.cos(a0) * R * 0.5, py = y + Math.sin(a0) * R * 0.5;
    g.lineStyle(k % 2 ? 4 : 7, k % 2 ? BOLT2 : 0xffffff, alpha).beginPath(); g.moveTo(px, py);
    for (let n = 1; n <= 5; n++) { px += Math.cos(a0 + h(k * 7 + n) * 1.2 - 0.6) * R * 0.22; py += Math.sin(a0 + h(k * 7 + n) * 1.2 - 0.6) * R * 0.22; g.lineTo(px, py); }
    g.strokePath();
  }
}

export interface NikeHooks {
  /** the meteor lands on (x, y): the scene hits the rivals within r */
  onImpact: (x: number, y: number, r: number) => void;
  /** where the shooter stands now */
  at: () => { x: number; y: number };
}
/** times of the scene, ms */
export const NIKE_MS = { spiral: 120, rise: 420, roar: 1100, leap: 1500, kick: 2300, land: 2700, total: 3400 };
/** the meteor's reach, by level */
export const nikeR = (level: number) => 110 + level * 10;

/** Tornado de fuego meteoro V. (x, y) the shooter's feet, (tx, ty) the crowd. Visual only: the scene deals the damage. */
export function nikeMeteor(scene: S, x: number, y: number, tx: number, ty: number, level: number, hooks: NikeHooks) {
  const cam = scene.cameras.main, view = () => cam.worldView;
  const live: Phaser.GameObjects.GameObject[] = [];
  const keep = <T extends Phaser.GameObjects.GameObject>(o: T) => { live.push(o); return o; };
  const dim = keep(scene.add.rectangle(view().centerX, view().centerY, view().width * 2, view().height * 2, 0x2a0800, 1).setDepth(D.dim).setAlpha(0));
  scene.tweens.add({ targets: dim, alpha: 0.6, duration: 240 });
  const back = keep(scene.add.graphics().setDepth(D.vortex).setBlendMode(Phaser.BlendModes.ADD)); // speed lines, ground spiral, mandala
  // ---- Niké rises out of the spiral of fire behind the shooter
  // sized and placed for the view after the cinematic's zoom (×1.22): the crown of flames stays on screen
  const H = 860, gs = (view().height * 0.62) / H, wx = x, wy = Math.max(y + 10, view().top + view().height * 0.12 + H * gs);
  const spirit = keep(scene.add.container(wx, wy).setDepth(D.giant).setScale(gs * 0.25).setAlpha(0));
  const body = scene.add.image(0, 0, bodyTex(scene)).setOrigin(0.5, 1);
  const head = scene.add.image(0, -450, headTex(scene)).setOrigin(0.5, 320 / 340);
  const hands = [-1, 1].map((s) => scene.add.image(s * 400, -230, handTex(scene)).setOrigin(0.5, 250 / 260).setAngle(s * 40).setFlipX(s < 0));
  spirit.add([body, ...hands, head]);
  try { spirit.postFX?.addGlow(ORANGE, 3, 0, false, 0.1, 10); } catch { /* canvas renderer: no glow */ }
  scene.tweens.add({ targets: spirit, alpha: 1, scaleX: gs, scaleY: gs, delay: NIKE_MS.rise, duration: 520, ease: 'Back.easeOut' });
  const t0 = scene.time.now;
  let mandalaA = 0;
  const tick = () => {
    if (!spirit.active) { scene.events.off('update', tick); return; }
    const t = (scene.time.now - t0) / 1000, ms = scene.time.now - t0, v = view();
    dim.setPosition(v.centerX, v.centerY);
    head.setAngle(Math.sin(t * 2.4) * 2);
    hands.forEach((h, n) => h.setAngle((n ? 1 : -1) * (40 + Math.sin(t * 3 + n) * 5)));
    back.clear();
    for (let n = 0; n < 24; n++) { // white and orange speed lines rushing in to the middle
      const a = n / 24 * Math.PI * 2 + n * 0.37, r0 = Math.max(v.width, v.height) * 0.75, r1 = r0 * (0.35 + ((t * 2.6 + n * 0.13) % 1) * 0.4);
      back.lineStyle(n % 3 ? 3 : 6, n % 2 ? 0xffffff : ORANGE, 0.25).lineBetween(v.centerX + Math.cos(a) * r0, v.centerY + Math.sin(a) * r0, v.centerX + Math.cos(a) * r1, v.centerY + Math.sin(a) * r1);
    }
    if (ms > NIKE_MS.spiral && ms < NIKE_MS.leap) { // the spiral of fire on the ground the spirit climbs out of
      const k = Math.min(1, (ms - NIKE_MS.spiral) / 300), R = 70 * k;
      for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 18; i++) {
        const u = i / 17, a = t * 9 + arm * 2.094 + u * 5;
        back.fillStyle(arm % 2 ? GOLD : ORANGE, 0.9 - u * 0.4).fillCircle(x + Math.cos(a) * R * u, y + Math.sin(a) * R * u * 0.45, 3 + u * 6);
      }
    }
    if (mandalaA > 0) { const sc = spirit.scaleX; mandala(back, spirit.x, spirit.y - 420 * sc, 380 * sc, t, mandalaA); }
  };
  scene.events.on('update', tick);
  scene.tweens.addCounter({ from: 0, to: 1, delay: NIKE_MS.rise + 200, duration: 400, onUpdate: (tw) => { mandalaA = tw.getValue() ?? 0; } });
  // the roar: the camera shakes, the hands open wide
  scene.time.delayedCall(NIKE_MS.roar, () => {
    if (!spirit.active) return;
    cam.shake(260, 0.008); cam.flash(120, 255, 140, 40);
    hands.forEach((h, n) => scene.tweens.add({ targets: h, x: (n ? 1 : -1) * 440, y: -260, duration: 220, ease: 'Back.easeOut' }));
  });
  // the shooter leaps into the tornado, strikes overhead, and the meteor leaves
  scene.time.delayedCall(NIKE_MS.leap, () => {
    if (!spirit.active) return;
    const p = hooks.at();
    meteorTornadoCharge(scene, p.x, p.y, 30 + level * 2, NIKE_MS.kick - NIKE_MS.leap, D.fx);
  });
  scene.time.delayedCall(NIKE_MS.kick, () => {
    if (!spirit.active) return;
    const p = hooks.at(), r = nikeR(level);
    cam.flash(140, 255, 220, 160);
    meteorTornadoShot(scene, p.x, p.y - 90, tx, ty, 46 + level * 3, r, NIKE_MS.land - NIKE_MS.kick, () => {
      cam.shake(360, 0.016);
      hooks.onImpact(tx, ty, r);
    }, D.fx, 3.2);
    scene.tweens.add({ targets: spirit, alpha: 0, y: spirit.y - 30, delay: 200, duration: 600, ease: 'Cubic.easeIn' });
    scene.tweens.addCounter({ from: mandalaA, to: 0, delay: 200, duration: 600, onUpdate: (tw) => { mandalaA = tw.getValue() ?? 0; } }); // the mandala goes with him
  });
  const end = NIKE_MS.total;
  scene.time.delayedCall(end - 420, () => { for (const o of live) if (o !== dim && o.active) fade(scene, o, 0, 400); });
  scene.tweens.add({ targets: dim, alpha: 0, delay: end - 400, duration: 380, onComplete: () => dim.destroy() });
  scene.time.delayedCall(end, () => scene.events.off('update', tick));
}
