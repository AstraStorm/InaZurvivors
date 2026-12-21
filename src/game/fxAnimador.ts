/**
 * Carnaval centelleante (author: Cedric Freud's spirit in Victory Road; inazuma.fandom «Animador»: a forest spirit, «surge
 * de la unidad y vive para difundir alegría»; its dribble is Sunrise Carnival, «Carnaval del amanecer»). Drawn from the
 * game's portrait: a jester with a green striped hat that curls into a great loop on top and two tails ending in pompoms,
 * a round yellow face with green eyes and a wide purple grin, a golden coat over a striped white shirt with a green
 * ruffled cravat, and green hoops round his hands; green cards float round him.
 * The scene: the pitch warms to a sunrise behind the player, the Animador pops up behind him laughing and juggles his
 * hoops, cards whirl round the player; then he flings a fan of green cards and confetti ahead: everything in it is hit,
 * thrown back and left dazzled.
 */
import Phaser from 'phaser';
import { canvasTex, D, fade, rnd } from './fxKeshin';

type S = Phaser.Scene;
const GREEN = 0x4ee05a, GREEN2 = 0xb8ff8a, SUN = 0xffb84a, SUN2 = 0xfff0a0, PINK = 0xff7ab8;
const OUT = '#14200e', G1 = '#7ad84a', G2 = '#2f9a3a', G3 = '#c8f27a', YEL = '#f6c81e', GOLD = '#e8a020', GOLD2 = '#a86a10', PURP = '#5a3aa8';
const CONFETTI = [0x4ee05a, 0xffd23a, 0xff7ab8, 0x7ad8ff, 0xffffff, 0xff8a2a];

/** a thick striped tube along a path (the hat's loop and tails) */
function stripedTube(c: CanvasRenderingContext2D, path: () => void, w: number) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  path(); c.lineWidth = w + 8; c.strokeStyle = OUT; c.stroke();
  path(); c.lineWidth = w; c.strokeStyle = G2; c.stroke();
  path(); c.lineWidth = w * 0.62; c.strokeStyle = G1; c.setLineDash([w * 0.55, w * 0.55]); c.stroke(); c.setLineDash([]);
  path(); c.lineWidth = w * 0.16; c.strokeStyle = 'rgba(255,255,255,0.45)'; c.stroke();
}
const star4 = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.closePath();
  c.fillStyle = '#fff4a0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#8a6a10'; c.stroke();
};

/** the head and hat: the striped loop on top, the two tails with pompoms, the striped dome, the yellow face with green
 *  eyes and the purple grin; 320×380, the chin at (160, 370) */
function drawHead(c: CanvasRenderingContext2D) {
  const cx = 160;
  // the tails drooping either side, ending in yellow pompoms
  for (const s of [-1, 1]) {
    stripedTube(c, () => { c.beginPath(); c.moveTo(cx + s * 70, 200); c.bezierCurveTo(cx + s * 150, 190, cx + s * 150, 280, cx + s * 118, 312); }, 26);
    c.beginPath(); c.arc(cx + s * 114, 318, 15, 0, Math.PI * 2); c.fillStyle = YEL; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke();
  }
  // the great loop curling up out of the crown
  stripedTube(c, () => { c.beginPath(); c.moveTo(cx - 20, 150); c.bezierCurveTo(cx - 120, 20, cx + 110, -10, cx + 80, 90); c.bezierCurveTo(cx + 62, 140, cx + 10, 120, cx + 18, 150); }, 40);
  // the dome of the hat, in green stripes with golden stars
  c.save();
  c.beginPath(); c.moveTo(cx - 92, 222); c.quadraticCurveTo(cx - 96, 120, cx, 112); c.quadraticCurveTo(cx + 96, 120, cx + 92, 222); c.closePath();
  c.clip();
  for (let n = -6; n < 7; n++) { c.beginPath(); c.moveTo(cx + n * 26 - 40, 240); c.lineTo(cx + n * 26 + 20, 100); c.lineTo(cx + n * 26 + 33, 100); c.lineTo(cx + n * 26 - 27, 240); c.closePath(); c.fillStyle = n % 2 ? G1 : G2; c.fill(); }
  c.restore();
  c.beginPath(); c.moveTo(cx - 92, 222); c.quadraticCurveTo(cx - 96, 120, cx, 112); c.quadraticCurveTo(cx + 96, 120, cx + 92, 222); c.closePath();
  c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke();
  for (const [x, y] of [[-46, 160], [0, 140], [46, 160], [-22, 196], [24, 196]]) star4(c, cx + x, y, 9);
  // the face: a round yellow ball under the brim
  c.beginPath(); c.ellipse(cx, 280, 78, 86, 0, 0, Math.PI * 2);
  const fg = c.createRadialGradient(cx - 24, 250, 10, cx, 280, 90); fg.addColorStop(0, '#fff07a'); fg.addColorStop(1, YEL);
  c.fillStyle = fg; c.fill(); c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke();
  // the brim of the hat over the brow, light green
  c.beginPath(); c.moveTo(cx - 100, 226); c.quadraticCurveTo(cx, 196, cx + 100, 226); c.quadraticCurveTo(cx + 96, 244, cx + 84, 240); c.quadraticCurveTo(cx, 218, cx - 84, 240); c.quadraticCurveTo(cx - 96, 244, cx - 100, 226); c.closePath();
  c.fillStyle = G3; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke();
  // the green eyes: tall ovals, a dark pupil and a white sparkle
  for (const s of [-1, 1]) {
    c.beginPath(); c.ellipse(cx + s * 30, 270, 13, 19, 0, 0, Math.PI * 2); c.fillStyle = '#1e6a2a'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.ellipse(cx + s * 30, 273, 7, 11, 0, 0, Math.PI * 2); c.fillStyle = '#0a1a0a'; c.fill();
    c.beginPath(); c.arc(cx + s * 30 - 4, 264, 4, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill();
  }
  // the wide purple grin, a lighter inside and a row of teeth
  c.beginPath(); c.moveTo(cx - 50, 300); c.quadraticCurveTo(cx, 292, cx + 50, 300); c.quadraticCurveTo(cx + 40, 352, cx, 356); c.quadraticCurveTo(cx - 40, 352, cx - 50, 300); c.closePath();
  c.fillStyle = PURP; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.ellipse(cx, 336, 26, 12, 0, 0, Math.PI * 2); c.fillStyle = '#a88ae8'; c.fill();
  c.beginPath(); c.moveTo(cx - 44, 302); c.quadraticCurveTo(cx, 296, cx + 44, 302); c.lineTo(cx + 40, 310); c.quadraticCurveTo(cx, 304, cx - 40, 310); c.closePath(); c.fillStyle = '#ffffff'; c.fill();
  // rosy cheeks
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * 56, 304, 11, 7, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(255,140,90,0.55)'; c.fill(); }
}

/** the body: the golden coat with puffed shoulders, the striped white shirt and the green ruffled cravat; 380×300, the
 *  waist at (190, 296) */
function drawBody(c: CanvasRenderingContext2D) {
  const cx = 190;
  c.lineJoin = 'round';
  // the coat
  c.beginPath(); c.moveTo(cx - 92, 40); c.quadraticCurveTo(cx, 18, cx + 92, 40); c.quadraticCurveTo(cx + 116, 190, cx + 86, 296); c.lineTo(cx - 86, 296); c.quadraticCurveTo(cx - 116, 190, cx - 92, 40); c.closePath();
  const cg = c.createLinearGradient(0, 30, 0, 296); cg.addColorStop(0, '#ffc84a'); cg.addColorStop(1, GOLD2);
  c.fillStyle = cg; c.fill(); c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke();
  // the striped white shirt down the middle, with buttons
  c.beginPath(); c.moveTo(cx - 34, 40); c.lineTo(cx + 34, 40); c.lineTo(cx + 26, 296); c.lineTo(cx - 26, 296); c.closePath();
  c.fillStyle = '#fbf6e8'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
  c.lineWidth = 3; c.strokeStyle = '#c8b890';
  for (const x of [-16, 0, 16]) { c.beginPath(); c.moveTo(cx + x, 110); c.lineTo(cx + x * 0.8, 292); c.stroke(); }
  for (const y of [150, 196, 242]) { c.beginPath(); c.arc(cx, y, 5, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill(); c.lineWidth = 1.5; c.strokeStyle = OUT; c.stroke(); }
  // the coat's lapels, trimmed in green
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(cx + s * 34, 40); c.lineTo(cx + s * 70, 48); c.lineTo(cx + s * 40, 170); c.lineTo(cx + s * 30, 120); c.closePath();
    c.fillStyle = G2; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
  }
  // the green ruffled cravat: three tiers of frills
  for (const [y, w, col] of [[44, 46, G1], [70, 38, G3], [94, 28, G1]] as const) {
    c.beginPath(); c.moveTo(cx - w, y);
    for (let n = 0; n <= 6; n++) { const x = cx - w + (w * 2) * n / 6; c.quadraticCurveTo(x - w / 6, y + 30, x, y + 22); }
    c.lineTo(cx + w, y); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
  }
  // the puffed shoulders, golden with green stripes
  for (const s of [-1, 1]) {
    c.beginPath(); c.ellipse(cx + s * 112, 62, 52, 40, s * 0.25, 0, Math.PI * 2); c.fillStyle = '#ffc84a'; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
    c.lineWidth = 5; c.strokeStyle = G2;
    for (const d of [-20, 0, 20]) { c.beginPath(); c.ellipse(cx + s * 112 + d, 62, 6, 34, s * 0.25, 0, Math.PI * 2); c.stroke(); }
  }
}

/** an arm from the shoulder at (55, 14) on 120×250: a golden sleeve, a green frilled cuff, a white glove and two green
 *  hoops round the hand */
function drawArm(c: CanvasRenderingContext2D) {
  const sx = 60;
  c.lineJoin = 'round';
  c.beginPath(); c.moveTo(sx - 24, 14); c.quadraticCurveTo(sx - 30, 90, sx - 22, 140); c.lineTo(sx + 22, 140); c.quadraticCurveTo(sx + 30, 90, sx + 24, 14); c.closePath();
  c.fillStyle = GOLD; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.moveTo(sx - 30, 132);
  for (let n = 0; n <= 5; n++) c.quadraticCurveTo(sx - 30 + n * 12 - 6, 160, sx - 30 + n * 12, 150);
  c.lineTo(sx + 30, 132); c.closePath(); c.fillStyle = G1; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.ellipse(sx, 178, 22, 24, 0, 0, Math.PI * 2); c.fillStyle = '#fbf6e8'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke();
  // the two hoops
  for (const [dy, r] of [[192, 40], [206, 32]] as const) {
    c.beginPath(); c.ellipse(sx, dy, r, r * 0.42, 0, 0, Math.PI * 2); c.lineWidth = 14; c.strokeStyle = OUT; c.stroke();
    c.lineWidth = 9; c.strokeStyle = '#3ac84a'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#c8ff9a'; c.stroke();
  }
}

/** a green playing card with a white clover; 44×60 */
function drawCard(c: CanvasRenderingContext2D) {
  c.lineJoin = 'round';
  c.beginPath(); c.roundRect(3, 3, 38, 54, 6); c.fillStyle = '#3ac84a'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.roundRect(8, 8, 28, 44, 4); c.lineWidth = 2; c.strokeStyle = '#d8ffb8'; c.stroke();
  c.fillStyle = '#ffffff';
  for (const [x, y] of [[22, 24], [16, 32], [28, 32]]) { c.beginPath(); c.arc(x, y, 5.5, 0, Math.PI * 2); c.fill(); }
  c.fillRect(20.5, 32, 3, 10);
}

const headTex = (scene: S) => canvasTex(scene, 'animador-head', 320, 380, (c) => drawHead(c));
const bodyTex = (scene: S) => canvasTex(scene, 'animador-body', 380, 300, (c) => drawBody(c));
const armTex = (scene: S) => canvasTex(scene, 'animador-arm', 120, 250, (c) => drawArm(c));
const cardTex = (scene: S) => canvasTex(scene, 'animador-card', 44, 60, (c) => drawCard(c));

export interface CarnivalHooks {
  /** the hoops' flash when he appears: it pushes back the rivals round the player within `r` */
  onPop: (x: number, y: number, r: number) => void;
  /** the cards sweep a fan in front: centre (x, y), reach `r`, towards `ang`, `spread` radians either side */
  onCarnival: (x: number, y: number, r: number, ang: number, spread: number) => void;
  /** where the player is now */
  at: () => { x: number; y: number };
}
/** times of the scene, ms */
export const CARNIVAL_MS = { sun: 0, rise: 380, juggle: 820, throw: 1650, total: 2900 };
/** the fan's reach and spread, and the pop, by level */
export const carnivalSize = (level: number) => ({ r: 180 + level * 14, spread: 0.9 + level * 0.03, pop: 70 + level * 6 });

/** Carnaval centelleante. (x, y) the player's feet, (tx, ty) the rival. Visual only: the scene deals the damage in the hooks. */
export function sunriseCarnival(scene: S, x: number, y: number, tx: number, ty: number, level: number, hooks: CarnivalHooks) {
  const k = 1 + level * 0.05, side = tx >= x ? 1 : -1, cam = scene.cameras.main, view = () => cam.worldView;
  const ang = Math.atan2(ty - y, tx - x), size = carnivalSize(level);
  const live: Phaser.GameObjects.GameObject[] = [];
  const keep = <T extends Phaser.GameObjects.GameObject>(o: T) => { live.push(o); return o; };
  // the pitch warms to a sunrise: a rosy dusk and a golden sun swelling up behind the player
  const dim = keep(scene.add.rectangle(view().centerX, view().centerY, view().width * 2, view().height * 2, 0x3a1430, 1).setDepth(D.dim).setAlpha(0));
  scene.tweens.add({ targets: dim, alpha: 0.55, duration: 260 });
  const sun = keep(scene.add.graphics().setDepth(D.aura).setBlendMode(Phaser.BlendModes.ADD));
  const whirl = keep(scene.add.graphics().setDepth(D.fx - 2).setBlendMode(Phaser.BlendModes.ADD));
  // ---- the Animador, popping up behind the player: body, arms with hoops, the head and hat
  const H = 680, gs = (view().height * 0.6) / H, wx = x - side * 6, wy = Math.max(y + 12, view().top + H * gs + 4);
  const spirit = keep(scene.add.container(wx, wy + 40).setDepth(D.giant).setScale(gs * 0.2).setAlpha(0));
  const body = scene.add.image(0, 0, bodyTex(scene)).setOrigin(0.5, 296 / 300);
  const arms = [-1, 1].map((s) => scene.add.image(s * 118, -250, armTex(scene)).setOrigin(0.5, 14 / 250).setAngle(s * -28).setScale(1.3));
  const head = scene.add.image(0, -262, headTex(scene)).setOrigin(0.5, 370 / 380).setScale(1.05);
  spirit.add([body, ...arms, head]);
  try { spirit.postFX?.addGlow(GREEN, 3, 0, false, 0.1, 10); } catch { /* canvas renderer: no glow */ }
  scene.tweens.add({ targets: spirit, alpha: 1, scaleX: gs, scaleY: gs, y: wy, delay: CARNIVAL_MS.rise, duration: 420, ease: 'Back.easeOut' });
  // the cards floating round the player while he juggles
  const cards = Array.from({ length: 8 }, () => keep(scene.add.image(x, y - 30, cardTex(scene)).setDepth(D.fx - 1).setScale(0.55 * k).setAlpha(0)));
  const t0 = scene.time.now;
  let orbit = true;
  const tick = () => {
    if (!spirit.active) { scene.events.off('update', tick); return; }
    const t = (scene.time.now - t0) / 1000, v = view();
    dim.setPosition(v.centerX, v.centerY);
    body.setScale(1, 1 + Math.sin(t * 6) * 0.02);
    head.setAngle(Math.sin(t * 5) * 4); // he sways, laughing
    // the sun rising behind him, its rays turning slowly
    sun.clear();
    const sa = t < 2.2 ? Math.min(1, t * 3) : Math.max(0, 1 - (t - 2.2) * 2), sy = y - 40 - Math.min(1, t * 1.5) * 90 * k;
    for (let n = 0; n < 14; n++) {
      const a = t * 0.6 + n / 14 * Math.PI * 2, r0 = 50 * k, r1 = 240 * k;
      sun.fillStyle(n % 2 ? SUN : PINK, 0.16 * sa).fillTriangle(x + Math.cos(a - 0.09) * r0, sy + Math.sin(a - 0.09) * r0, x + Math.cos(a + 0.09) * r0, sy + Math.sin(a + 0.09) * r0, x + Math.cos(a) * r1, sy + Math.sin(a) * r1);
    }
    sun.fillStyle(SUN, 0.35 * sa).fillCircle(x, sy, 60 * k).fillStyle(SUN2, 0.5 * sa).fillCircle(x, sy, 34 * k);
    // cards circling the player at waist height, and a ring of sparkles
    if (orbit) cards.forEach((cd, n) => {
      const a = t * 4 + n / cards.length * Math.PI * 2, r = 46 * k;
      cd.setPosition(x + Math.cos(a) * r, y - 24 + Math.sin(a) * r * 0.4).setAngle(Math.cos(a) * 30).setScale(0.55 * k * Math.abs(Math.cos(a * 0.5)) + 0.08, 0.55 * k).setAlpha(t * 1000 > CARNIVAL_MS.juggle ? 1 : 0);
    });
    whirl.clear();
    if (t * 1000 > CARNIVAL_MS.juggle && orbit) for (let n = 0; n < 12; n++) {
      const a = -t * 3 + n / 12 * Math.PI * 2, r = 64 * k;
      whirl.fillStyle(n % 2 ? GREEN2 : 0xffffff, 0.8).fillCircle(x + Math.cos(a) * r, y - 24 + Math.sin(a) * r * 0.4, 2.5 * k);
    }
  };
  scene.events.on('update', tick);
  // he pops up: the hoops flash, a ring of light pushes the rivals back, the arms start juggling
  scene.time.delayedCall(CARNIVAL_MS.juggle, () => {
    if (!spirit.active) return;
    hooks.onPop(x, y, size.pop);
    cam.shake(200, 0.006);
    for (const [d, col] of [[0, 0xffffff], [90, GREEN]] as const) {
      const ring = scene.add.ellipse(x, y, size.pop * 0.6, size.pop * 0.3).setStrokeStyle(5, col, 0.9).setDepth(D.fx - 1);
      scene.tweens.add({ targets: ring, scale: 3, alpha: 0, delay: d, duration: 460, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
    }
    arms.forEach((a, n) => scene.tweens.add({ targets: a, angle: (n ? -1 : 1) * 70, yoyo: true, repeat: 2, duration: 160, ease: 'Sine.easeInOut' }));
    scene.tweens.add({ targets: head, scaleY: 1.12, scaleX: 1.1, yoyo: true, repeat: 2, duration: 140 });
  });
  // the carnival: he flings both arms forward, the cards fly out in a fan and burst into confetti and stars
  scene.time.delayedCall(CARNIVAL_MS.throw, () => {
    if (!spirit.active) return;
    orbit = false;
    arms.forEach((a, n) => scene.tweens.add({ targets: a, angle: (n ? -1 : 1) * -20 + side * 30, duration: 180, ease: 'Back.easeOut' }));
    cam.flash(90, 200, 255, 160); cam.shake(300, 0.012);
    const p = hooks.at();
    hooks.onCarnival(p.x, p.y - 10, size.r, ang, size.spread);
    cards.forEach((cd, n) => {
      const a = ang + (n / (cards.length - 1) - 0.5) * 2 * size.spread, q = size.r * rnd(0.75, 1);
      const ex = p.x + Math.cos(a) * q, ey = p.y - 10 + Math.sin(a) * q * 0.8;
      cd.setPosition(p.x, p.y - 24).setScale(0.6 * k).setAlpha(1);
      scene.tweens.add({ targets: cd, x: ex, y: ey, angle: rnd(360, 720) * side, duration: 300, ease: 'Cubic.easeOut', onComplete: () => {
        // each card bursts into a star and a shower of confetti
        const st = scene.add.star(ex, ey, 5, 6 * k, 18 * k, 0xfff4a0, 1).setDepth(D.fx + 1).setBlendMode(Phaser.BlendModes.ADD);
        scene.tweens.add({ targets: st, scale: 2.2, angle: 90, alpha: 0, duration: 380, onComplete: () => st.destroy() });
        for (let m = 0; m < 6; m++) {
          const cf = scene.add.rectangle(ex, ey, 5 * k, 9 * k, CONFETTI[(n + m) % CONFETTI.length], 1).setDepth(D.fx + 1).setAngle(rnd(0, 180));
          scene.tweens.add({ targets: cf, x: ex + rnd(-40, 40) * k, y: ey + rnd(-50, 10) * k, angle: cf.angle + rnd(-360, 360), alpha: 0, duration: rnd(420, 700), ease: 'Cubic.easeOut', onComplete: () => cf.destroy() });
        }
        cd.destroy();
      } });
    });
    // a sparkling sweep across the fan, from one edge to the other
    const sweep = scene.add.graphics().setDepth(D.fx).setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.addCounter({ from: 0, to: 1, duration: 300, ease: 'Cubic.easeOut', onUpdate: (tw) => {
      const u = tw.getValue() ?? 0;
      sweep.clear();
      for (const [w, col, al] of [[26, GREEN, 0.35], [12, GREEN2, 0.7], [4, 0xffffff, 1]] as const) {
        sweep.lineStyle(w * k, col, al).beginPath();
        const a0 = ang - side * size.spread, a1 = a0 + side * size.spread * 2 * u;
        for (let v = 0; v <= 1.001; v += 0.08) { const a = a0 + (a1 - a0) * v, q = size.r * 0.8; const px = p.x + Math.cos(a) * q, py = p.y - 10 + Math.sin(a) * q * 0.8; if (v === 0) sweep.moveTo(px, py); else sweep.lineTo(px, py); }
        sweep.strokePath();
      }
    }, onComplete: () => fade(scene, sweep, 220, 300) });
    scene.time.delayedCall(480, () => { if (spirit.active) scene.tweens.add({ targets: spirit, alpha: 0, y: spirit.y - 20, duration: 520, ease: 'Cubic.easeIn' }); });
  });
  const end = CARNIVAL_MS.total;
  for (const o of live) if (o !== dim && !cards.includes(o as Phaser.GameObjects.Image)) fade(scene, o, end - 420, 400);
  scene.tweens.add({ targets: dim, alpha: 0, delay: end - 400, duration: 380, onComplete: () => dim.destroy() });
  scene.time.delayedCall(end, () => scene.events.off('update', tick));
}
