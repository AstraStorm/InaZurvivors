/**
 * 3.4 (author: «haz que todas tengan animacion propia las que no tengan»): the Victory Road footballers' techniques that
 * had only the generic effect of their type, drawn after their Usage text on the Inazuma Eleven wiki (English). Visual
 * only, like fxNature.ts: damage, reach and behaviour stay those of their type in ArenaScene.
 *
 * Shots (charge on the shooter, then an escort on the first ball):
 *   Remate Pegaso (Pegasus Shot) — dust as the shooter backflips, a bright blue pegasus beats its wings and neighs; a slim
 *     spiralling blue beam.
 *   Chut ancestral (Denrai Houtou) — autumn leaves fall, a katana-like blade of yellow energy on the foot; spiky yellow
 *     energy tears through the field raising dust.
 *   Destello de fuerza (Gou no Issen) — the area goes dark with falling sakura petals, the ball gathers a fuchsia orb; a
 *     concentrated fuchsia beam that bursts in a flash.
 *   Tiro remolino (Guruguru Shoot, no Usage text) — «round and round»: the shooter spins in rings of wind; the ball corkscrews.
 *   Espada Solar (Sunshine Blade, no Usage text) — a sun rises behind the shooter and a blade of sunlight slashes; the ball
 *     flies as a golden blade.
 *   Golpe de Samba (Strike Samba) — bright green swirls round the spinning ball; confetti falls on its way.
 *   Remate Múltiple (Bunshin Shoot) — two clones diagonally in front, bright yellow energy; their balls fold into the shot.
 *   Remate Bahamut (Bahamut Crash, no Usage text) — the dragon king spreads dark wings behind the shooter; its green head
 *     leads the ball.
 *   Trueno celestial (Tenkuu Thunder, no Usage text) — a storm cloud over the shooter and a bolt onto the ball; lightning
 *     crackles along its way.
 * Dribbles (from the player to the rival):
 *   Túnel tornado (Kazaana Drive) — swirls of turquoise wind cluster into a horizontal tornado the player rides through.
 *   Pasos aéreos (Sky Walk) — aerial skips leaving fleeting white clouds, higher with each one.
 *   Imagen Residual (Zanzou) — a still afterimage stays behind while the player slips to the side.
 *   Gran resplandor (Overglow, no Usage text) — a blinding glow of fire that floods the rivals.
 *   Regate Múltiple (Bunshin Feint) — two clones scatter forward passing the ball between them, then draw back.
 *   Súper elástica (Super Elástico) — turquoise trails of aerial elásticos.
 *   Esferas luminosas (Round Spark) — the sky clouds over, the ball splits into four electrified balls that spiral at the rival.
 * Blocks and saves (an area round the player):
 *   Entrada rodante (Rolling Slide) — back handsprings raising small dust clouds, then the slide.
 *   Baile de llamas (Flame Dance) — a handstand spin in veils of flame: a flaming whirlwind that traps the rivals.
 *   Fórmula de bloqueo (The Matrix) — a ring on the ground, equations and cube diagrams in the air, six lines bouncing in
 *     the ring that rise round it.
 *   Gracia Glacial (Hyouketsu no Mai) — a dance turns the area into a snowscape, blue streaks of snowflakes follow the
 *     arms, a pillar of ice rises.
 *   Barrera de cristal (Crystal Barrier) — icy swirls turn into a big snowflake with smaller ones and an icy mist.
 *   Deflectores divinos (God Fingers) — a pillar of ice turns gold, a skeletal golden hand slashes a barrier of scratches
 *     that becomes a rising golden whirl.
 *   Parada Celestial (God Catch) — yellow sparklike energy spikes up, a white-haired Majin appears and both thrust their hands.
 *   Mano Omega (Omega The Hand) — yellow energy in the fist, a huge yellow fist that opens into a giant hand and closes.
 */
import Phaser from 'phaser';
import { canvasTex, fade, rnd } from './fxKeshin';

type S = Phaser.Scene;
type Img = Phaser.GameObjects.Image;
type Pt = { x: number; y: number };
export type VrFx = 'pegaso' | 'ancestral' | 'destello' | 'remolino' | 'espadasolar' | 'samba' | 'remultiple' | 'bahamut' | 'trueno'
  | 'tunel' | 'pasos' | 'imagen' | 'resplandor' | 'regmultiple' | 'elastica' | 'esferas'
  | 'rodante' | 'llamas' | 'formula' | 'gracia' | 'cristal' | 'dedos' | 'godcatch' | 'omega';

const NAMES: Record<string, VrFx> = {
  'remate pegaso': 'pegaso', 'chut ancestral': 'ancestral', 'destello de fuerza': 'destello', 'tiro remolino': 'remolino',
  'espada solar': 'espadasolar', 'golpe de samba': 'samba', 'remate múltiple': 'remultiple', 'remate bahamut': 'bahamut',
  'trueno celestial': 'trueno', 'túnel tornado': 'tunel', 'pasos aéreos': 'pasos', 'imagen residual': 'imagen',
  'gran resplandor': 'resplandor', 'regate múltiple': 'regmultiple', 'súper elástica': 'elastica', 'esferas luminosas': 'esferas',
  'entrada rodante': 'rodante', 'baile de llamas': 'llamas', 'fórmula de bloqueo': 'formula', 'gracia glacial': 'gracia',
  'barrera de cristal': 'cristal', 'deflectores divinos': 'dedos', 'parada celestial': 'godcatch', 'mano omega': 'omega',
};
/** the drawn Victory Road technique of this name (Spanish, as the roster has it), or null */
export const vrfxOf = (name: string): VrFx | null => NAMES[name.normalize('NFC').toLowerCase()] ?? null;

const AIR = 8900;
const put = <T extends Phaser.GameObjects.GameObject & { setDepth(d: number): T }>(o: T, d = AIR) => o.setDepth(d);
const killAfter = (scene: S, objs: Phaser.GameObjects.GameObject[], at: number, dur = 220) => objs.forEach((o) => fade(scene, o, at, dur));

/** runs `tick` every frame while the ball flies, then `end` where it stopped */
function follow(scene: S, ball: Img, tick: (bx: number, by: number, ang: number, t: number) => void, end?: (bx: number, by: number) => void) {
  let px = ball.x, py = ball.y, ang = 0;
  const t0 = scene.time.now;
  const fn = () => {
    if (!ball.active) { scene.events.off('update', fn); end?.(px, py); return; }
    if (Math.hypot(ball.x - px, ball.y - py) > 0.5) ang = Math.atan2(ball.y - py, ball.x - px);
    px = ball.x; py = ball.y;
    tick(px, py, ang, (scene.time.now - t0) / 1000);
  };
  scene.events.on('update', fn);
  scene.time.delayedCall(6000, () => scene.events.off('update', fn));
}
/** a short-lived trail mark at (x, y) */
function mark(scene: S, x: number, y: number, r: number, color: number, alpha: number, dur: number, add = true) {
  const c = put(scene.add.circle(x, y, r, color, alpha));
  if (add) c.setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: c, scale: 0.2, alpha: 0, duration: dur, onComplete: () => c.destroy() });
}
function dust(scene: S, x: number, y: number, n: number, k = 1) {
  for (let i = 0; i < n; i++) {
    const c = put(scene.add.circle(x + rnd(-10, 10) * k, y + rnd(-2, 4), rnd(4, 8) * k, 0xd8c8a8, 0.7));
    scene.tweens.add({ targets: c, x: c.x + rnd(-18, 18) * k, y: c.y - rnd(6, 16) * k, scale: 1.8, alpha: 0, duration: rnd(380, 620), onComplete: () => c.destroy() });
  }
}
function zigzag(g: Phaser.GameObjects.Graphics, x0: number, y0: number, x1: number, y1: number, color: number, w: number, seg = 7, amp = 10) {
  g.lineStyle(w, color, 1).beginPath().moveTo(x0, y0);
  for (let i = 1; i < seg; i++) {
    const u = i / seg, nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1;
    const o = rnd(-amp, amp);
    g.lineTo(x0 + (x1 - x0) * u + nx / nl * o, y0 + (y1 - y0) * u + ny / nl * o);
  }
  g.lineTo(x1, y1).strokePath();
}
function bolt(scene: S, x0: number, y0: number, x1: number, y1: number, k = 1, color = 0x9ee8ff) {
  const g = put(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
  zigzag(g, x0, y0, x1, y1, color, 6 * k, 8, 12 * k);
  zigzag(g, x0, y0, x1, y1, 0xffffff, 2.2 * k, 8, 10 * k);
  scene.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
}

// ------------------------------------------------------------------ textures (drawn once, 2× and shown at half scale)
const tex = (scene: S, key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => canvasTex(scene, `vr-${key}`, w, h, draw);
const OUT = '#10141c';
function leafTex(scene: S) {
  return tex(scene, 'leaf', 40, 28, (c) => {
    c.beginPath(); c.moveTo(3, 14); c.quadraticCurveTo(18, 0, 37, 14); c.quadraticCurveTo(18, 28, 3, 14); c.closePath();
    c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#00000055'; c.stroke();
    c.beginPath(); c.moveTo(5, 14); c.lineTo(34, 14); c.strokeStyle = '#00000044'; c.stroke();
  });
}
function petalTex(scene: S) {
  return tex(scene, 'petal', 26, 22, (c) => {
    c.beginPath(); c.moveTo(13, 2); c.quadraticCurveTo(25, 6, 20, 16); c.quadraticCurveTo(13, 22, 6, 16); c.quadraticCurveTo(1, 6, 13, 2); c.closePath();
    c.fillStyle = '#ffd0e4'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#e07aa8'; c.stroke();
  });
}
function cloudTex(scene: S) {
  return tex(scene, 'cloud', 64, 40, (c) => {
    c.fillStyle = '#ffffff';
    for (const [x, y, r] of [[18, 24, 12], [32, 16, 14], [46, 24, 12], [32, 28, 12]]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  });
}
function flakeTex(scene: S) {
  return tex(scene, 'flake', 64, 64, (c) => {
    c.translate(32, 32); c.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      c.rotate(Math.PI / 3);
      c.strokeStyle = '#e8f8ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -28); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(0, -16); c.lineTo(-8, -24); c.moveTo(0, -16); c.lineTo(8, -24); c.moveTo(0, -8); c.lineTo(-6, -13); c.moveTo(0, -8); c.lineTo(6, -13); c.stroke();
    }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill();
  });
}
/** a pegasus seen from the side, wings up; 220×180 */
function pegasusTex(scene: S) {
  return tex(scene, 'pegasus', 220, 180, (c) => {
    c.lineJoin = 'round';
    const body = '#9fe0ff', wing = '#d8f4ff';
    // wings
    for (const [ox, sc] of [[0, 1], [14, 0.85]] as const) {
      c.beginPath(); c.moveTo(96 + ox, 84); c.quadraticCurveTo(60 + ox, 10, 150 + ox, 4); c.quadraticCurveTo(128 + ox, 30, 160 + ox, 30); c.quadraticCurveTo(132 + ox, 50, 156 + ox, 60); c.quadraticCurveTo(126 + ox, 70, 118 + ox, 90); c.closePath();
      c.globalAlpha = sc; c.fillStyle = wing; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); c.globalAlpha = 1;
    }
    // body and neck, head, legs
    c.beginPath(); c.ellipse(96, 104, 52, 26, -0.1, 0, Math.PI * 2); c.fillStyle = body; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(130, 96); c.quadraticCurveTo(150, 70, 168, 52); c.lineTo(196, 64); c.quadraticCurveTo(200, 76, 190, 80); c.lineTo(170, 76); c.quadraticCurveTo(156, 96, 146, 112); c.closePath();
    c.fillStyle = body; c.fill(); c.stroke();
    c.beginPath(); c.arc(182, 64, 3, 0, Math.PI * 2); c.fillStyle = OUT; c.fill();
    c.beginPath(); c.moveTo(160, 52); c.quadraticCurveTo(140, 50, 126, 78); c.lineWidth = 8; c.strokeStyle = '#ffffff'; c.stroke(); // mane
    for (const [x, d] of [[62, 1], [78, -1], [112, 1], [128, -1]]) { c.beginPath(); c.moveTo(x, 120); c.lineTo(x + d * 10, 160); c.lineWidth = 9; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 5; c.strokeStyle = body; c.stroke(); }
    c.beginPath(); c.moveTo(46, 100); c.quadraticCurveTo(18, 104, 12, 134); c.lineWidth = 10; c.strokeStyle = '#ffffff'; c.stroke(); // tail
  });
}
/** Bahamut's head, jaws open, facing right; 200×140 */
function dragonTex(scene: S) {
  return tex(scene, 'bahamut', 200, 140, (c) => {
    c.lineJoin = 'round';
    c.beginPath(); c.moveTo(10, 50); c.lineTo(110, 30); c.lineTo(190, 52); c.lineTo(120, 64); c.lineTo(130, 74); c.lineTo(186, 96); c.lineTo(104, 104); c.lineTo(14, 92); c.closePath();
    const g = c.createLinearGradient(0, 30, 0, 104); g.addColorStop(0, '#2a6a3a'); g.addColorStop(1, '#0e2a18');
    c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    c.fillStyle = '#ffffff'; for (const x of [130, 146, 162]) { c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 6, 72); c.lineTo(x + 12, 60); c.fill(); c.beginPath(); c.moveTo(x, 92); c.lineTo(x + 6, 80); c.lineTo(x + 12, 92); c.fill(); }
    c.beginPath(); c.moveTo(70, 30); c.lineTo(40, 2); c.lineTo(92, 28); c.fillStyle = '#8af08a'; c.fill(); c.stroke(); // horn
    c.beginPath(); c.ellipse(98, 46, 9, 5, 0, 0, Math.PI * 2); c.fillStyle = '#c8ff4a'; c.fill();
  });
}
/** a giant open hand (God Catch, Omega The Hand), palm towards the viewer; 160×190 */
function handTex(scene: S, key: string, color: string, rim: string) {
  return tex(scene, `hand-${key}`, 160, 190, (c) => {
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(40, 186); c.lineTo(36, 112); c.lineTo(14, 70); c.quadraticCurveTo(10, 58, 22, 58); c.lineTo(46, 92);
    for (const [x, top] of [[48, 16], [74, 6], [100, 14], [124, 34]]) { c.lineTo(x, 92); c.lineTo(x, top + 8); c.quadraticCurveTo(x + 10, top - 6, x + 20, top + 8); c.lineTo(x + 20, 92); }
    c.lineTo(146, 112); c.lineTo(124, 186); c.closePath();
    const g = c.createRadialGradient(84, 120, 10, 84, 120, 110); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, color); g.addColorStop(1, rim);
    c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = rim; c.stroke();
  });
}
/** God Fingers: the skeletal golden hand with clawlike fingers; 160×200 */
function clawTex(scene: S) {
  return tex(scene, 'claw', 160, 200, (c) => {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#7a5200'; c.lineWidth = 16;
    for (const [x0, x1, y1] of [[40, 12, 24], [64, 50, 6], [88, 96, 4], [110, 138, 22]]) { c.beginPath(); c.moveTo(80, 150); c.lineTo(x0, 96); c.lineTo(x1, y1); c.stroke(); }
    c.strokeStyle = '#ffd84a'; c.lineWidth = 9;
    for (const [x0, x1, y1] of [[40, 12, 24], [64, 50, 6], [88, 96, 4], [110, 138, 22]]) { c.beginPath(); c.moveTo(80, 150); c.lineTo(x0, 96); c.lineTo(x1, y1); c.stroke(); }
    c.beginPath(); c.ellipse(80, 158, 30, 22, 0, 0, Math.PI * 2); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#7a5200'; c.stroke();
  });
}

// ------------------------------------------------------------------ shots: the charge on the shooter
export function vrCharge(scene: S, kind: VrFx, x: number, y: number, level: number, ms: number) {
  const k = 1 + level * 0.04;
  const objs: Phaser.GameObjects.GameObject[] = [];
  const keep = <T extends Phaser.GameObjects.GameObject>(o: T) => { objs.push(o); return o; };
  switch (kind) {
    case 'pegaso': {
      dust(scene, x, y + 6, 8, k);
      const p = keep(put(scene.add.image(x - 26, y - 30, pegasusTex(scene)).setScale(0.05 * k).setAlpha(0).setTint(0x8ad8ff), AIR - 2));
      scene.tweens.add({ targets: p, alpha: 0.95, scale: 0.36 * k, y: y - 44, duration: Math.min(380, ms * 0.6), ease: 'Back.easeOut' });
      scene.tweens.add({ targets: p, scaleY: 0.33 * k, yoyo: true, repeat: 3, duration: 110, delay: Math.min(380, ms * 0.6) }); // wingbeats
      break;
    }
    case 'ancestral': {
      for (let i = 0; i < 10; i++) {
        const l = keep(put(scene.add.image(x + rnd(-60, 60), y - rnd(50, 90), leafTex(scene)).setScale(0.35).setTint([0xe8761a, 0xd84a1a, 0xf0b02a][i % 3])));
        scene.tweens.add({ targets: l, y: l.y + rnd(60, 90), x: l.x + rnd(-20, 20), angle: rnd(-240, 240), duration: ms + 300 });
      }
      const blade = keep(put(scene.add.rectangle(x + 10, y + 2, 4, 4, 0xfff27a, 1).setOrigin(0, 0.5).setBlendMode(Phaser.BlendModes.ADD)));
      scene.tweens.add({ targets: blade, width: 46 * k, angle: -20, duration: ms * 0.7, ease: 'Cubic.easeOut' });
      break;
    }
    case 'destello': {
      const dim = keep(put(scene.add.circle(x, y - 10, 46 * k, 0x1a0a20, 0), AIR - 3));
      scene.tweens.add({ targets: dim, fillAlpha: 0.35, duration: ms * 0.5 });
      for (let i = 0; i < 12; i++) {
        const p = keep(put(scene.add.image(x + rnd(-70, 70), y - rnd(40, 100), petalTex(scene)).setScale(0.45)));
        scene.tweens.add({ targets: p, y: p.y + rnd(60, 100), angle: rnd(-200, 200), duration: ms + 400 });
      }
      const orb = keep(put(scene.add.circle(x + 8, y - 30, 3, 0xff3ac8, 0.9).setBlendMode(Phaser.BlendModes.ADD)));
      scene.tweens.add({ targets: orb, radius: 12 * k, duration: ms * 0.8 });
      break;
    }
    case 'remolino': {
      for (let i = 0; i < 3; i++) {
        const r = keep(put(scene.add.ellipse(x, y + 2 - i * 8, (24 + i * 10) * k, (9 + i * 3) * k).setStrokeStyle(3, 0x9af0ff, 0.9).setBlendMode(Phaser.BlendModes.ADD)));
        scene.tweens.add({ targets: r, angle: 360 * (i % 2 ? -1 : 1), scaleX: 1.4, duration: ms, repeat: 0 });
      }
      break;
    }
    case 'espadasolar': {
      const sun = keep(put(scene.add.circle(x, y - 36, 4, 0xffc83a, 0.85).setBlendMode(Phaser.BlendModes.ADD), AIR - 2));
      scene.tweens.add({ targets: sun, radius: 14 * k, duration: ms * 0.6, ease: 'Back.easeOut' });
      const rays = keep(put(scene.add.graphics({ x, y: y - 36 }).setBlendMode(Phaser.BlendModes.ADD), AIR - 3));
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rays.lineStyle(2, 0xffe27a, 0.7).lineBetween(Math.cos(a) * 18 * k, Math.sin(a) * 18 * k, Math.cos(a) * 30 * k, Math.sin(a) * 30 * k); }
      scene.tweens.add({ targets: rays, angle: 40, duration: ms });
      scene.time.delayedCall(ms * 0.6, () => { // the slash of sunlight
        const g = put(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
        g.lineStyle(7 * k, 0xffd23a, 1).beginPath().arc(x, y - 10, 34 * k, -2.4, -0.4).strokePath();
        g.lineStyle(2.5 * k, 0xffffff, 1).beginPath().arc(x, y - 10, 34 * k, -2.4, -0.4).strokePath();
        scene.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
      });
      break;
    }
    case 'samba': {
      for (let i = 0; i < 2; i++) {
        const r = keep(put(scene.add.ellipse(x + 8, y - 14, 30 * k, 12 * k).setStrokeStyle(3, 0x6af04a, 0.95).setBlendMode(Phaser.BlendModes.ADD)));
        r.setAngle(i * 60);
        scene.tweens.add({ targets: r, angle: r.angle + 540, duration: ms });
      }
      break;
    }
    case 'remultiple': {
      for (const s of [-1, 1]) {
        const ghost = keep(put(scene.add.ellipse(x, y - 8, 12, 22, 0xfff27a, 0.55).setBlendMode(Phaser.BlendModes.ADD)));
        scene.tweens.add({ targets: ghost, x: x + 22 * k, y: y - 8 + s * 18 * k, duration: Math.min(260, ms * 0.4), ease: 'Cubic.easeOut' });
      }
      const glow = keep(put(scene.add.circle(x + 10, y - 12, 4, 0xfff27a, 0.8).setBlendMode(Phaser.BlendModes.ADD)));
      scene.tweens.add({ targets: glow, radius: 14 * k, duration: ms });
      break;
    }
    case 'bahamut': {
      const glow = keep(put(scene.add.ellipse(x, y - 24, 30, 20, 0x3adf5a, 0.25).setBlendMode(Phaser.BlendModes.ADD), AIR - 3));
      scene.tweens.add({ targets: glow, scaleX: 2.4 * k, scaleY: 2 * k, alpha: 0.18, duration: ms * 0.6 });
      for (const s of [-1, 1]) {
        const w = keep(put(scene.add.polygon(x, y - 26, [0, 0, s * 70, -50, s * 60, -18, s * 84, -10, s * 54, 6, s * 62, 22, 0, 10], 0x12301c, 0.9).setStrokeStyle(3, 0x6aff8a).setScale(0.1), AIR - 2));
        scene.tweens.add({ targets: w, scale: 0.42 * k, duration: ms * 0.6, ease: 'Back.easeOut' });
      }
      break;
    }
    case 'trueno': {
      const cl = keep(put(scene.add.image(x, y - 96, cloudTex(scene)).setTint(0x46506a).setScale(0.2).setAlpha(0.9), AIR - 2));
      scene.tweens.add({ targets: cl, scaleX: 1.6 * k, scaleY: 1.1 * k, duration: ms * 0.5 });
      scene.time.delayedCall(ms * 0.55, () => bolt(scene, x + 4, y - 90, x + 8, y - 18, k));
      scene.time.delayedCall(ms * 0.8, () => bolt(scene, x - 6, y - 92, x + 8, y - 18, k * 0.7));
      break;
    }
    default: return;
  }
  killAfter(scene, objs, ms, 260);
}

// ------------------------------------------------------------------ shots: what goes with the ball
export function vrShot(scene: S, kind: VrFx, ball: Img, level: number, target: Pt) {
  const k = 1 + level * 0.04;
  let n = 0;
  switch (kind) {
    case 'pegaso': follow(scene, ball, (bx, by, a, t) => { n++; mark(scene, bx - Math.cos(a) * 6 + Math.cos(t * 30) * 5, by - Math.sin(a) * 6 + Math.sin(t * 30) * 5, 4 * k, 0x6ac8ff, 0.8, 300); if (n % 2) mark(scene, bx, by, 6 * k, 0xd8f4ff, 0.5, 200); }); break;
    case 'ancestral': follow(scene, ball, (bx, by) => { n++; mark(scene, bx, by, 5 * k, 0xfff27a, 0.9, 260); if (n % 3 === 0) { dust(scene, bx, by + 12, 1, k); const sp = put(scene.add.triangle(bx, by, 0, 0, 6, -14 * k, 12, 0, 0xffe04a, 0.9).setBlendMode(Phaser.BlendModes.ADD)); scene.tweens.add({ targets: sp, alpha: 0, y: sp.y - 8, duration: 300, onComplete: () => sp.destroy() }); } }); break;
    case 'destello': follow(scene, ball, (bx, by) => { mark(scene, bx, by, 7 * k, 0xff3ac8, 0.8, 320); mark(scene, bx, by, 3 * k, 0xffffff, 1, 200); },
      (bx, by) => { const f = put(scene.add.circle(bx, by, 10, 0xffc8f0, 1).setBlendMode(Phaser.BlendModes.ADD)); scene.tweens.add({ targets: f, radius: 46 * k, alpha: 0, duration: 320, onComplete: () => f.destroy() }); }); break;
    case 'remolino': follow(scene, ball, (bx, by, _a, t) => { for (const s of [0, Math.PI]) mark(scene, bx + Math.cos(t * 24 + s) * 9 * k, by + Math.sin(t * 24 + s) * 5 * k, 3 * k, 0x9af0ff, 0.9, 340); }); break;
    case 'espadasolar': follow(scene, ball, (bx, by, a) => { const b = put(scene.add.ellipse(bx, by, 30 * k, 7 * k, 0xffd23a, 0.85).setRotation(a).setBlendMode(Phaser.BlendModes.ADD)); scene.tweens.add({ targets: b, alpha: 0, scaleX: 0.4, duration: 220, onComplete: () => b.destroy() }); }); break;
    case 'samba': follow(scene, ball, (bx, by) => { n++; mark(scene, bx, by, 5 * k, 0x6af04a, 0.7, 260); if (n % 2) { const cf = put(scene.add.rectangle(bx + rnd(-14, 14), by - rnd(10, 30), 4, 7, [0xffd23a, 0xff5a8a, 0x4ad8ff, 0x6af04a][n % 4], 1).setAngle(rnd(0, 180))); scene.tweens.add({ targets: cf, y: cf.y + 34, angle: cf.angle + 200, alpha: 0, duration: 700, onComplete: () => cf.destroy() }); } }); break;
    case 'remultiple': {
      const ghosts = [-1, 1].map((s) => put(scene.add.circle(ball.x, ball.y + s * 16, 5 * k, 0xfff27a, 0.7).setBlendMode(Phaser.BlendModes.ADD)));
      follow(scene, ball, (bx, by, a, t) => { const f = Math.max(0, 1 - t * 3); ghosts.forEach((g, i) => g.setPosition(bx - Math.cos(a) * 8 + Math.cos(a + Math.PI / 2) * (i ? 1 : -1) * 16 * f, by - Math.sin(a) * 8 + Math.sin(a + Math.PI / 2) * (i ? 1 : -1) * 16 * f).setAlpha(0.7 * f)); mark(scene, bx, by, 5 * k, 0xfff27a, 0.8, 240); },
        () => ghosts.forEach((g) => g.destroy()));
      break;
    }
    case 'bahamut': {
      const head = put(scene.add.image(ball.x, ball.y, dragonTex(scene)).setScale(0.22 * k).setOrigin(0.65, 0.5));
      follow(scene, ball, (bx, by, a) => { head.setPosition(bx, by).setRotation(a).setFlipY(Math.cos(a) < 0); mark(scene, bx - Math.cos(a) * 14, by - Math.sin(a) * 14, 7 * k, 0x3adf5a, 0.7, 340); },
        () => { scene.tweens.add({ targets: head, alpha: 0, scale: head.scale * 1.4, duration: 220, onComplete: () => head.destroy() }); });
      break;
    }
    case 'trueno': follow(scene, ball, (bx, by, a) => { n++; mark(scene, bx, by, 5 * k, 0x9ee8ff, 0.8, 240); if (n % 4 === 0) bolt(scene, bx - Math.cos(a) * 26, by - Math.sin(a) * 26 + rnd(-8, 8), bx, by, 0.6 * k); }); break;
    default: break;
  }
  void target;
}

// ------------------------------------------------------------------ dribbles: from (x, y) towards the rival at (tx, ty)
export function vrDribble(scene: S, kind: VrFx, x: number, y: number, tx: number, ty: number, level: number) {
  const k = 1 + level * 0.04, ang = Math.atan2(ty - y, tx - x), dist = Math.min(110, Math.hypot(tx - x, ty - y) + 20);
  const ex = x + Math.cos(ang) * dist, ey = y + Math.sin(ang) * dist;
  switch (kind) {
    case 'tunel': { // swirls of turquoise wind cluster into a horizontal tornado along the path
      const g = put(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
      scene.tweens.addCounter({ from: 0, to: 1, duration: 560, onUpdate: (tw) => {
        const u = tw.getValue() ?? 0, len = Math.min(1, u * 2.2), fadeA = u < 0.7 ? 1 : (1 - u) / 0.3;
        g.clear();
        for (let w = 0; w < 2; w++) { // two strands of wind coiling along the path, wider towards its end
          g.lineStyle((4 - w * 1.5) * k, w ? 0xd8fff8 : 0x4ae8d8, 0.9 * fadeA).beginPath();
          for (let i = 0; i <= 40; i++) {
            const v = i / 40 * len, rr = (6 + v * 12) * k, ph = v * 26 + u * 18 + w * Math.PI;
            const px = x + (ex - x) * v + Math.cos(ang + Math.PI / 2) * Math.cos(ph) * rr, py = y - 8 + (ey - y) * v + Math.sin(ang + Math.PI / 2) * Math.cos(ph) * rr - Math.sin(ph) * rr * 0.35;
            if (i) g.lineTo(px, py); else g.moveTo(px, py);
          }
          g.strokePath();
        }
      }, onComplete: () => g.destroy() });
      break;
    }
    case 'pasos': { // aerial skips, a cloud under each one, higher every time
      for (let i = 0; i < 4; i++) {
        const u = (i + 1) / 4, cx = x + (ex - x) * u, cy = y + (ey - y) * u - Math.sin(u * Math.PI) * 26 * k;
        scene.time.delayedCall(i * 80, () => {
          const c = put(scene.add.image(cx, cy + 6, cloudTex(scene)).setScale(0.35 * k).setAlpha(0.95));
          scene.tweens.add({ targets: c, scale: 0.55 * k, alpha: 0, y: cy + 12, duration: 500, onComplete: () => c.destroy() });
        });
      }
      break;
    }
    case 'imagen': { // a still afterimage where the player was
      const g = put(scene.add.ellipse(x, y - 9, 13, 24, 0x7ae87a, 0.55), AIR - 1);
      const arms = put(scene.add.rectangle(x, y - 14, 22, 3, 0x7ae87a, 0.55), AIR - 1);
      scene.tweens.add({ targets: [g, arms], alpha: 0, delay: 420, duration: 300, onComplete: () => { g.destroy(); arms.destroy(); } });
      const s = put(scene.add.rectangle((x + ex) / 2, (y + ey) / 2 - 8, dist, 3, 0xffffff, 0.6).setRotation(ang).setBlendMode(Phaser.BlendModes.ADD));
      scene.tweens.add({ targets: s, alpha: 0, scaleY: 3, duration: 260, onComplete: () => s.destroy() });
      break;
    }
    case 'resplandor': { // a blinding glow of fire
      const f = put(scene.add.circle(ex, ey - 8, 8, 0xfff0c0, 1).setBlendMode(Phaser.BlendModes.ADD));
      scene.tweens.add({ targets: f, radius: 42 * k, alpha: 0, duration: 420, onComplete: () => f.destroy() });
      const rays = put(scene.add.graphics({ x: ex, y: ey - 8 }).setBlendMode(Phaser.BlendModes.ADD));
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; rays.lineStyle(4, i % 2 ? 0xffa02a : 0xfff27a, 0.9).lineBetween(Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * 70 * k, Math.sin(a) * 70 * k); }
      rays.setScale(0.2);
      scene.tweens.add({ targets: rays, scale: 1, alpha: 0, angle: 30, duration: 460, onComplete: () => rays.destroy() });
      break;
    }
    case 'regmultiple': { // two clones scatter forward passing the ball, then fold back into the player
      for (const s of [-1, 1]) {
        const c = put(scene.add.ellipse(x, y - 9, 12, 22, 0x6ad86a, 0.5), AIR - 1);
        const ox = Math.cos(ang + Math.PI / 2) * 24 * s, oy = Math.sin(ang + Math.PI / 2) * 24 * s;
        scene.tweens.add({ targets: c, x: (x + ex) / 2 + ox, y: (y + ey) / 2 - 9 + oy, duration: 200, yoyo: false, onComplete: () => scene.tweens.add({ targets: c, x: ex, y: ey - 9, alpha: 0, duration: 200, onComplete: () => c.destroy() }) });
      }
      const b = put(scene.add.circle(x, y - 6, 4, 0xffffff, 1));
      scene.tweens.add({ targets: b, x: [x + (ex - x) * 0.3 + 18, x + (ex - x) * 0.6 - 18, ex], y: [y - 20, y - 4, ey - 26], duration: 420, onComplete: () => b.destroy() });
      break;
    }
    case 'elastica': { // turquoise trails of aerial elásticos
      const g = put(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
      g.lineStyle(4 * k, 0x4ae8d8, 0.9).beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24, w = Math.sin(u * Math.PI * 3) * 18 * k; const px = x + (ex - x) * u + Math.cos(ang + Math.PI / 2) * w, py = y - 14 + (ey - y) * u + Math.sin(ang + Math.PI / 2) * w - Math.sin(u * Math.PI) * 14; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
      g.strokePath();
      scene.tweens.add({ targets: g, alpha: 0, duration: 520, onComplete: () => g.destroy() });
      break;
    }
    case 'esferas': { // the sky clouds over, the ball splits into four electrified balls that spiral at the rival
      const cl = put(scene.add.image(x + (ex - x) / 2, y - 70, cloudTex(scene)).setTint(0x5a6078).setScale(1.2 * k).setAlpha(0));
      scene.tweens.add({ targets: cl, alpha: 0.85, duration: 160, yoyo: true, hold: 400, onComplete: () => cl.destroy() });
      for (let i = 0; i < 4; i++) {
        const o = put(scene.add.circle(x, y - 50, 5 * k, 0x6ad8ff, 1).setBlendMode(Phaser.BlendModes.ADD));
        const a0 = i / 4 * Math.PI * 2;
        scene.tweens.addCounter({ from: 0, to: 1, duration: 480, delay: 120, onUpdate: (tw) => { const u = tw.getValue() ?? 0, r = (1 - u) * 22 * k; o.setPosition(x + (tx - x) * u + Math.cos(a0 + u * 9) * r, y - 50 + (ty - 4 - (y - 50)) * u + Math.sin(a0 + u * 9) * r); if (Math.random() < 0.3) mark(scene, o.x, o.y, 3, 0xd8f8ff, 0.9, 200); },
          onComplete: () => { bolt(scene, o.x, o.y - 18, o.x, o.y, 0.6); o.destroy(); } });
      }
      break;
    }
    default: break;
  }
}

// ------------------------------------------------------------------ blocks and saves: the area round (x, y) of radius r
export function vrArea(scene: S, kind: VrFx, x: number, y: number, r: number, level: number, targets: Pt[] = []) {
  const k = 1 + level * 0.04, t0 = targets[0] ?? { x: x + r * 0.6, y };
  switch (kind) {
    case 'rodante': { // back handsprings raising dust, then the slide into the rival
      for (let i = 0; i < 4; i++) scene.time.delayedCall(i * 70, () => dust(scene, x + (t0.x - x) * (i / 4), y + (t0.y - y) * (i / 4) + 4, 3, k));
      const s = put(scene.add.rectangle((x + t0.x) / 2, (y + t0.y) / 2 + 4, Math.hypot(t0.x - x, t0.y - y), 6, 0xff8a2a, 0.8).setRotation(Math.atan2(t0.y - y, t0.x - x)).setBlendMode(Phaser.BlendModes.ADD));
      scene.tweens.add({ targets: s, alpha: 0, scaleY: 2.5, delay: 260, duration: 260, onComplete: () => s.destroy() });
      break;
    }
    case 'llamas': { // a whirlwind of flame veils that traps the rivals
      const g = put(scene.add.graphics({ x, y }).setBlendMode(Phaser.BlendModes.ADD));
      scene.tweens.addCounter({ from: 0, to: 1, duration: 620, onUpdate: (tw) => {
        const u = tw.getValue() ?? 0; g.clear();
        for (let i = 0; i < 3; i++) { g.lineStyle((6 - i * 1.5) * k, [0xff5a1a, 0xffa02a, 0xfff27a][i], 0.85 * (1 - u * 0.6)); g.beginPath(); for (let j = 0; j <= 30; j++) { const a = j / 30 * Math.PI * 2 * 1.6 + u * 10 + i, rr = r * (0.3 + 0.7 * u) * (0.5 + j / 60); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.55 - j * 0.6; if (j) g.lineTo(px, py); else g.moveTo(px, py); } g.strokePath(); }
      }, onComplete: () => g.destroy() });
      targets.slice(0, 4).forEach((p) => { const f = put(scene.add.ellipse(p.x, p.y + 6, 26, 10).setStrokeStyle(3, 0xff7a2a, 0.9).setBlendMode(Phaser.BlendModes.ADD)); scene.tweens.add({ targets: f, scaleX: 1.4, scaleY: 3, alpha: 0, duration: 520, onComplete: () => f.destroy() }); });
      break;
    }
    case 'formula': { // a ring, equations and cube diagrams in the air, six lines that bounce and rise
      const ring = put(scene.add.ellipse(x, y + 4, r * 2, r * 0.9).setStrokeStyle(3, 0x6aff9a, 0.9).setBlendMode(Phaser.BlendModes.ADD));
      const lines = put(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
      const eqs = ['x²+y²=r²', '∑ aₙ', 'f(x)=ax+b', 'π r²', '∫ dx', 'Δv/Δt'].map((s, i) => put(scene.add.text(x + Math.cos(i) * r * 0.8, y - 20 - (i % 3) * 12, s, { fontFamily: 'monospace', fontSize: '10px', color: '#aaffc8' }).setOrigin(0.5).setAlpha(0)));
      eqs.forEach((e, i) => scene.tweens.add({ targets: e, alpha: 0.95, y: e.y - 14, delay: i * 40, duration: 260, yoyo: true, hold: 300, onComplete: () => e.destroy() }));
      const cube = put(scene.add.graphics({ x: x - r * 0.5, y: y - 30 }));
      cube.lineStyle(2, 0xaaffc8, 0.9).strokeRect(-7, -7, 14, 14).strokeRect(-2, -12, 14, 14).lineBetween(-7, -7, -2, -12).lineBetween(7, -7, 12, -12).lineBetween(7, 7, 12, 2).lineBetween(-7, 7, -2, 2);
      scene.tweens.add({ targets: cube, angle: 90, alpha: 0, duration: 700, onComplete: () => cube.destroy() });
      scene.tweens.addCounter({ from: 0, to: 1, duration: 560, onUpdate: (tw) => {
        const u = tw.getValue() ?? 0; lines.clear();
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + u * 2, b = a + Math.PI * 0.8; lines.lineStyle(2, 0x6aff9a, 1 - u * 0.5).lineBetween(x + Math.cos(a) * r, y + 4 + Math.sin(a) * r * 0.45 - u * 20, x + Math.cos(b) * r, y + 4 + Math.sin(b) * r * 0.45 - u * 20); }
      }, onComplete: () => lines.destroy() });
      scene.tweens.add({ targets: ring, alpha: 0, delay: 400, duration: 260, onComplete: () => ring.destroy() });
      break;
    }
    case 'gracia': { // a snowscape, blue streaks of snowflakes following the dance, a pillar of ice
      const mist = put(scene.add.ellipse(x, y, r * 2.2, r, 0xd8f4ff, 0.35), AIR - 2);
      scene.tweens.add({ targets: mist, alpha: 0, delay: 500, duration: 300, onComplete: () => mist.destroy() });
      for (let i = 0; i < 2; i++) {
        const g = put(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
        g.lineStyle(4, 0x8ad8ff, 0.9).beginPath().arc(x, y - 16, (20 + i * 10) * k, i ? 0.4 : 3.5, i ? 2.6 : 5.8).strokePath();
        scene.tweens.add({ targets: g, alpha: 0, duration: 520, onComplete: () => g.destroy() });
      }
      for (let i = 0; i < 6; i++) { const f = put(scene.add.image(x + rnd(-r, r), y - rnd(0, 40), flakeTex(scene)).setScale(0.18)); scene.tweens.add({ targets: f, y: f.y + 20, angle: 90, alpha: 0, duration: 700, onComplete: () => f.destroy() }); }
      const p = put(scene.add.rectangle(t0.x, t0.y + 6, 16 * k, 4, 0xbfeaff, 0.85).setOrigin(0.5, 1).setStrokeStyle(2, 0xffffff));
      scene.tweens.add({ targets: p, height: 46 * k, delay: 280, duration: 180, ease: 'Back.easeOut', onComplete: () => scene.tweens.add({ targets: p, alpha: 0, delay: 260, duration: 220, onComplete: () => p.destroy() }) });
      break;
    }
    case 'cristal': { // icy swirls into a big snowflake, smaller ones and an icy mist
      const big = put(scene.add.image(x + r * 0.3, y - 14, flakeTex(scene)).setScale(0.1).setAlpha(0.95));
      scene.tweens.add({ targets: big, scale: 0.9 * k, angle: 60, duration: 360, ease: 'Back.easeOut', onComplete: () => scene.tweens.add({ targets: big, alpha: 0, delay: 240, duration: 260, onComplete: () => big.destroy() }) });
      for (let i = 0; i < 8; i++) { const f = put(scene.add.image(x + rnd(-r, r), y + rnd(-r * 0.5, r * 0.3), flakeTex(scene)).setScale(0.14).setAlpha(0)); scene.tweens.add({ targets: f, alpha: 0.9, angle: 120, delay: 120 + i * 30, duration: 300, yoyo: true, onComplete: () => f.destroy() }); }
      const mist = put(scene.add.ellipse(x, y, r * 2, r * 0.9, 0xe8faff, 0.3), AIR - 2);
      scene.tweens.add({ targets: mist, alpha: 0, delay: 600, duration: 300, onComplete: () => mist.destroy() });
      break;
    }
    case 'dedos': { // a pillar of ice turning gold, the skeletal golden hand slashes, a rising golden whirl
      const pillar = put(scene.add.rectangle(x - 10, y + 4, 18 * k, 4, 0xbfeaff, 0.9).setOrigin(0.5, 1), AIR - 1);
      scene.tweens.add({ targets: pillar, height: 56 * k, duration: 200, onComplete: () => { pillar.setFillStyle(0xffd84a, 0.9); scene.tweens.add({ targets: pillar, alpha: 0, delay: 200, duration: 200, onComplete: () => pillar.destroy() }); } });
      const claw = put(scene.add.image(x, y - 30, clawTex(scene)).setScale(0.05).setAlpha(0));
      scene.tweens.add({ targets: claw, alpha: 1, scale: 0.42 * k, delay: 200, duration: 200, ease: 'Back.easeOut', onComplete: () => scene.tweens.add({ targets: claw, angle: 24, x: claw.x + 10, duration: 140, yoyo: true, hold: 120, onComplete: () => fade(scene, claw, 120, 200) }) });
      scene.time.delayedCall(360, () => {
        const g = put(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
        for (let i = 0; i < 4; i++) { const ox = t0.x - 18 + i * 12; g.lineStyle(3, 0xffe27a, 1).lineBetween(ox, t0.y - 24, ox + 10, t0.y + 14); }
        scene.tweens.add({ targets: g, alpha: 0, duration: 400, onComplete: () => g.destroy() });
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const s = put(scene.add.circle(t0.x + Math.cos(a) * 14, t0.y + 6, 3, 0xffd84a, 1).setBlendMode(Phaser.BlendModes.ADD)); scene.tweens.add({ targets: s, y: t0.y - 50, x: t0.x + Math.cos(a + 3) * 20, alpha: 0, duration: 520, onComplete: () => s.destroy() }); }
      });
      break;
    }
    case 'godcatch': { // yellow sparks spike up, a white-haired Majin rises and both thrust their hands
      for (let i = 0; i < 10; i++) { const sp = put(scene.add.triangle(x + rnd(-r * 0.6, r * 0.6), y + 6, 0, 0, 4, -18, 8, 0, 0xfff27a, 1).setBlendMode(Phaser.BlendModes.ADD)); scene.tweens.add({ targets: sp, y: sp.y - 20, scaleY: 2, alpha: 0, delay: i * 25, duration: 320, onComplete: () => sp.destroy() }); }
      const fxs = (scene as unknown as { fx?: { entity?: (kind: string, x: number, y: number, ms: number, big: boolean, tint?: { main: number; light: number; dark: number }) => void } }).fx;
      if (fxs?.entity) fxs.entity('majin', x, y + 6, 900, level >= 5, { main: 0xffe27a, light: 0xfff6c8, dark: 0xc8901a }); // the white-haired Majin, golden
      else {
        const majin = put(scene.add.container(x, y - 10), AIR - 2).setAlpha(0).setScale(0.6);
        majin.add([scene.add.ellipse(0, -10, 44, 60, 0xffe8a0, 0.5), scene.add.ellipse(0, -46, 30, 20, 0xffffff, 0.9), scene.add.ellipse(0, -36, 20, 22, 0xffe0b0, 0.8)]);
        scene.tweens.add({ targets: majin, alpha: 1, scale: 1.2 * k, y: y - 26, duration: 280, ease: 'Back.easeOut', onComplete: () => scene.tweens.add({ targets: majin, alpha: 0, delay: 360, duration: 240, onComplete: () => majin.destroy() }) });
      }
      for (const s of [-1, 1]) {
        const h = put(scene.add.image(x + s * 18, y - 18, handTex(scene, 'gold', '#ffd23a', '#a86a10')).setScale(0.05).setAlpha(0));
        scene.tweens.add({ targets: h, alpha: 0.95, scale: 0.3 * k, x: x + s * 8 + (t0.x - x) * 0.4, y: y - 18 + (t0.y - y) * 0.4, delay: 260, duration: 220, ease: 'Back.easeOut', onComplete: () => scene.tweens.add({ targets: h, alpha: 0, delay: 220, duration: 200, onComplete: () => h.destroy() }) });
      }
      break;
    }
    case 'omega': { // yellow energy in the fist, a huge fist opening into a giant hand that closes on the ball
      const fist = put(scene.add.circle(x + 8, y - 16, 4, 0xffe04a, 0.95).setBlendMode(Phaser.BlendModes.ADD));
      scene.tweens.add({ targets: fist, radius: 18 * k, duration: 240 });
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const s = put(scene.add.circle(x + 8 + Math.cos(a) * 34, y - 16 + Math.sin(a) * 34, 3, 0xfff27a, 1).setBlendMode(Phaser.BlendModes.ADD)); scene.tweens.add({ targets: s, x: x + 8, y: y - 16, alpha: 0.2, duration: 260, onComplete: () => s.destroy() }); }
      const hand = put(scene.add.image((x + t0.x) / 2, (y + t0.y) / 2 - 20, handTex(scene, 'omega', '#ffe04a', '#c89000')).setScale(0.05).setAlpha(0));
      scene.tweens.add({ targets: hand, alpha: 0.95, scale: 0.5 * k, delay: 240, duration: 240, ease: 'Back.easeOut',
        onComplete: () => scene.tweens.add({ targets: hand, scaleY: 0.22 * k, scaleX: 0.36 * k, duration: 140, onComplete: () => scene.tweens.add({ targets: [hand, fist], alpha: 0, delay: 200, duration: 220, onComplete: () => { hand.destroy(); fist.destroy(); } }) }) });
      break;
    }
    default: break;
  }
}
