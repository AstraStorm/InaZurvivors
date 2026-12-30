/**
 * The show of the capsule machine (author: «mejórame las tiradas, más épico, juiced y bonito»): one pixel-art canvas at a
 * third of the screen with every particle of a pull, and the rain of capsules that opens a ×10 or ×100. Only drawing: what
 * came out was decided and saved before any of this (systems/gacha.ts).
 */
import type { Rarity } from '../data/manifest';
import { HAPTIC } from '../game/haptics';
import { gachaSfx } from '../game/sfx';
import { LOW_FX } from '../systems/perf';
import type { Settings } from '../systems/save';

const PX = 3;
const LADDER: Rarity[] = ['comun', 'raro', 'epico', 'legendario', 'mitico', 'leyenda'];
const PAL: Partial<Record<Rarity, string[]>> = {
  comun: ['#c8d6ea', '#9fb0c8', '#8fe0a0'], raro: ['#4fb3ff', '#8fd4ff', '#2a7cf0'], epico: ['#b36bff', '#d9a8ff', '#7c3cf0'],
  legendario: ['#ffb020', '#ffe27a', '#ff7a1a'], mitico: ['#ff4f8b', '#ffa0d0', '#b36bff', '#4fd8ff'],
  leyenda: ['#fff6c8', '#ffd24f', '#ff8ad8', '#7fe9ff', '#8dff9a'],
};
export const gachaPalette = (r: Rarity) => PAL[r] ?? PAL.epico!;
export const isStill = (s: Settings) => s.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The colour a capsule shows before it opens: a good one sometimes comes disguised as a lower one and climbs rarity by
 * rarity in front of the player. Never the other way round: a capsule can't promise more than it holds.
 */
export function disguise(r: Rarity, rng: () => number = Math.random): Rarity {
  const i = LADDER.indexOf(r);
  if (i < 2) return r;
  if (i === 2) return rng() < 0.35 ? 'raro' : r;
  return rng() < 0.65 ? (rng() < 0.5 ? 'raro' : 'epico') : r;
}
/** the rarities the capsule goes through from the colour it shows to its own (empty when it isn't disguised) */
export const climb = (from: Rarity, to: Rarity): Rarity[] => {
  const a = LADDER.indexOf(from), b = LADDER.indexOf(to);
  return a < 0 || b <= a ? [] : LADDER.slice(a + 1, b + 1);
};
export const bestOf = (rs: Rarity[]): Rarity => rs.reduce((a, b) => (LADDER.indexOf(b) > LADDER.indexOf(a) ? b : a), rs[0] ?? 'comun');

type Kind = 'dot' | 'streak' | 'star' | 'flake' | 'suck' | 'img';
interface Bit { x: number; y: number; vx: number; vy: number; t: number; life: number; c: string; s: number; g: number; drag: number; k: Kind; spin: number; img?: HTMLImageElement; floor?: number }
interface Wave { x: number; y: number; r: number; t: number; life: number; c: string; w: number }
interface Bolt { pts: [number, number][]; t: number; life: number; c: string }
/** a place on the layer, 0-1 on each side */
export type Spot = [number, number];

export class GachaFx {
  /** 2 with the ×2 button */
  rate = 1;
  private cv: HTMLCanvasElement | null = null;
  private g!: CanvasRenderingContext2D;
  private bits: Bit[] = [];
  private waves: Wave[] = [];
  private bolts: Bolt[] = [];
  private beam: { x: number; c: string; t: number } | null = null;
  private rays: { x: number; y: number; c: string; t: number; life: number } | null = null;
  private ember: { c: string[]; rate: number; acc: number } | null = null;
  private last = 0;
  private dirty = false;
  private few: number;

  constructor(private host: HTMLElement, s: Settings) {
    this.few = (s.particles === 'reducido' ? 0.45 : 1) * (LOW_FX ? 0.55 : 1);
    if (s.particles === 'desactivado' || isStill(s)) return;
    const cv = document.createElement('canvas');
    cv.className = 'gx-fx';
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const g = cv.getContext('2d');
    if (!g) { cv.remove(); return; }
    this.cv = cv; this.g = g;
    this.fit();
    requestAnimationFrame(this.frame);
  }

  private fit() {
    const cv = this.cv!, w = Math.max(1, Math.ceil(cv.clientWidth / PX)), h = Math.max(1, Math.ceil(cv.clientHeight / PX));
    if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; this.g.imageSmoothingEnabled = false; }
  }
  /** the centre of an element, as a place on the layer */
  at(el: Element | null | undefined): Spot {
    const a = this.host.getBoundingClientRect(), b = el?.getBoundingClientRect();
    return b && b.width && a.width && a.height ? [(b.x + b.width / 2 - a.x) / a.width, (b.y + b.height / 2 - a.y) / a.height] : [0.5, 0.5];
  }
  private px([x, y]: Spot): Spot { return this.cv ? [x * this.cv.width, y * this.cv.height] : [0, 0]; }
  /** effects are sized for a screen 240 cells tall */
  private get u() { return this.cv ? Math.max(0.55, Math.min(1.3, Math.min(this.cv.width, this.cv.height) / 240)) : 1; }
  private add(b: Partial<Bit> & Pick<Bit, 'x' | 'y' | 'c'>) {
    if (this.bits.length < (LOW_FX ? 260 : 900)) this.bits.push({ vx: 0, vy: 0, t: 0, life: 0.8, s: 1, g: 0, drag: 0, k: 'dot', spin: Math.random() * 6, ...b });
  }

  /** sparks flying out: streaks, squares and little stars */
  burst(at: Spot, colors: string[], n: number, power = 1) {
    if (!this.cv) return;
    const [x, y] = this.px(at), u = this.u * power;
    for (let i = 0; i < n * this.few; i++) {
      const a = Math.random() * Math.PI * 2, v = (30 + Math.random() ** 2 * 230) * u, k: Kind = i % 7 === 0 ? 'star' : i % 2 ? 'streak' : 'dot';
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: colors[i % colors.length], k, s: Math.random() < 0.3 ? 3 : 2, life: 0.45 + Math.random() * 0.75, g: 70 * u, drag: 2.6 });
    }
  }
  /** dust kicked to both sides when something heavy lands */
  dust(at: Spot, color: string, n = 16) {
    if (!this.cv) return;
    const [x, y] = this.px(at);
    for (let i = 0; i < n * this.few; i++) {
      const d = i % 2 ? 1 : -1;
      this.add({ x: x + d * 6, y, vx: d * (20 + Math.random() * 90) * this.u, vy: -Math.random() * 26, c: i % 3 ? color : '#ffffff', s: 2, life: 0.25 + Math.random() * 0.3, drag: 4 });
    }
  }
  ring(at: Spot, color: string, radius = 90, life = 0.5, w = 4) {
    if (!this.cv) return;
    const [x, y] = this.px(at);
    this.waves.push({ x, y, r: radius * this.u, t: 0, life, c: color, w });
  }
  /** energy sucked into a point: what a capsule does while it charges */
  implode(at: Spot, colors: string[], n = 34, life = 0.32) {
    if (!this.cv) return;
    const [x, y] = this.px(at);
    for (let i = 0; i < n * this.few; i++) {
      const a = Math.random() * Math.PI * 2, r = (40 + Math.random() * 70) * this.u, t = life * (0.6 + Math.random() * 0.4);
      this.add({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.cos(a) * r / t, vy: -Math.sin(a) * r / t, c: colors[i % colors.length], k: 'suck', s: 2, life: t });
    }
  }
  /** speed lines closing in on a point */
  lines(at: Spot, color: string, life = 0.5) { if (this.cv) { const [x, y] = this.px(at); this.rays = { x, y, c: color, t: 0, life }; } }
  /** the column of light; it stays until the layer goes */
  pillar(at: Spot, color: string) { if (this.cv) this.beam = { x: this.px(at)[0], c: color, t: 0 }; }
  lightning(at: Spot, color: string, n = 4) {
    if (!this.cv) return;
    const [x, y] = this.px(at);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random(), len = (80 + Math.random() * 90) * this.u, pts: [number, number][] = [[x, y]];
      for (let k = 1; k <= 8; k++) { const d = len * k / 8, j = (Math.random() - 0.5) * 22 * this.u; pts.push([x + Math.cos(a) * d - Math.sin(a) * j, y + Math.sin(a) * d + Math.cos(a) * j]); }
      this.bolts.push({ pts, t: -i * 0.04, life: 0.24, c: color });
    }
  }
  /** motes rising from below, for as long as the layer lives */
  embers(colors: string[], perSecond: number) { this.ember = perSecond ? { c: colors, rate: perSecond * this.few, acc: 0 } : null; }
  /** paper falling from the top */
  confetti(colors: string[], n: number) {
    if (!this.cv) return;
    for (let i = 0; i < n * this.few; i++) this.add({ x: Math.random() * this.cv.width, y: -4 - Math.random() * this.cv.height * 0.7, vx: (Math.random() - 0.5) * 24, vy: 40 + Math.random() * 40, c: colors[i % colors.length], k: 'flake', s: 3, life: 3.4 });
  }
  /** one capsule of the ×100 storm: falls, bounces on the floor and rolls off */
  drop(img: HTMLImageElement) {
    if (!this.cv) return;
    const { width: w, height: h } = this.cv;
    this.add({ x: Math.random() * w, y: -20, vx: (Math.random() - 0.5) * 60, vy: h * (0.7 + Math.random() * 0.7), g: h * 2.4, c: '', k: 'img', img, s: 0.45 + Math.random() * 0.4, life: 2, floor: h * (0.78 + Math.random() * 0.2) });
  }

  private frame = (ms: number) => {
    const cv = this.cv;
    if (!cv?.isConnected) return;
    requestAnimationFrame(this.frame);
    if (document.hidden || (LOW_FX && ms - this.last < 30)) return;
    const dt = Math.min(this.last ? ms - this.last : 16, 60) / 1000 * this.rate;
    this.last = ms;
    const busy = !!(this.bits.length || this.waves.length || this.bolts.length || this.beam || this.rays || this.ember);
    if (!busy && !this.dirty) return;
    this.fit();
    const g = this.g, { width: w, height: h } = cv;
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    this.dirty = busy;
    const B = this.beam;
    if (B) {
      B.t += dt;
      const k = Math.min(1, B.t / 0.22), wide = (B.t < 0.22 ? 60 * k : 26 + 34 * Math.exp(-(B.t - 0.22) * 4)) * this.u * (1 + Math.sin(B.t * 5) * 0.05);
      for (const [m, a] of [[1.9, 0.12], [1.2, 0.16], [0.6, 0.22]]) {
        const q = wide * m, gr = g.createLinearGradient(B.x - q, 0, B.x + q, 0);
        gr.addColorStop(0, `${B.c}00`); gr.addColorStop(0.5, B.c); gr.addColorStop(1, `${B.c}00`);
        g.globalAlpha = a * k; g.fillStyle = gr; g.fillRect(B.x - q, 0, q * 2, h);
      }
    }
    const R = this.rays;
    if (R) {
      R.t += dt;
      const k = R.t / R.life, far = Math.hypot(w, h);
      g.fillStyle = R.c; g.globalAlpha = 0.55 * (1 - k);
      for (let i = 0; i < 34; i++) { // new ones each frame: that flicker is the speed
        const a = Math.random() * Math.PI * 2, r0 = (70 + Math.random() * 60) * this.u, d = 0.006 + Math.random() * 0.014;
        g.beginPath(); g.moveTo(R.x + Math.cos(a) * r0, R.y + Math.sin(a) * r0);
        g.lineTo(R.x + Math.cos(a - d) * far, R.y + Math.sin(a - d) * far); g.lineTo(R.x + Math.cos(a + d) * far, R.y + Math.sin(a + d) * far); g.fill();
      }
      if (k >= 1) this.rays = null;
    }
    for (const v of this.waves) {
      v.t += dt;
      const k = Math.min(1, v.t / v.life), e = 1 - (1 - k) ** 3;
      g.globalAlpha = (1 - k) * 0.9; g.strokeStyle = k < 0.15 ? '#ffffff' : v.c; g.lineWidth = Math.max(1, v.w * (1 - k));
      g.beginPath(); g.arc(v.x, v.y, v.r * e, 0, 7); g.stroke();
    }
    this.waves = this.waves.filter((v) => v.t < v.life);
    for (const b of this.bolts) {
      b.t += dt;
      if (b.t < 0) continue;
      g.globalAlpha = Math.max(0, 1 - b.t / b.life);
      for (const [lw, c] of [[3, b.c], [1, '#ffffff']] as const) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); b.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    }
    this.bolts = this.bolts.filter((b) => b.t < b.life);
    const E = this.ember;
    if (E) for (E.acc += dt * E.rate; E.acc >= 1; E.acc--) this.add({ x: Math.random() * w, y: h + 2, vx: (Math.random() - 0.5) * 14, vy: -(26 + Math.random() * 46), c: E.c[Math.floor(Math.random() * E.c.length)], k: Math.random() < 0.2 ? 'star' : 'dot', s: Math.random() < 0.3 ? 2 : 1, life: 1.6 + Math.random() * 2 });
    for (const b of this.bits) {
      b.t += dt;
      const f = Math.max(0, 1 - b.drag * dt), k = b.t / b.life;
      b.vx *= f; b.vy = b.vy * f + b.g * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      g.globalAlpha = k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1;
      if (b.k === 'img') {
        if (b.y > b.floor! && b.vy > 0) { b.y = b.floor!; b.vy *= -0.45; }
        const q = b.img!, iw = q.naturalWidth * b.s, ih = q.naturalHeight * b.s;
        g.save(); g.translate(Math.round(b.x), Math.round(b.y)); g.rotate(b.t * b.vx * 0.08); g.drawImage(q, -iw / 2, -ih / 2, iw, ih); g.restore();
        continue;
      }
      g.fillStyle = b.k !== 'flake' && k < 0.12 ? '#ffffff' : b.c;
      const x = Math.round(b.x), y = Math.round(b.y);
      if (b.k === 'streak' || b.k === 'suck') for (let i = 0; i < 4; i++) g.fillRect(Math.round(b.x - b.vx * i * 0.012), Math.round(b.y - b.vy * i * 0.012), i ? 1 : b.s, i ? 1 : b.s);
      else if (b.k === 'star') { const a = Math.sin(b.t * 14 + b.spin) > 0 ? 2 : 1; g.fillRect(x - a, y, a * 2 + 1, 1); g.fillRect(x, y - a, 1, a * 2 + 1); }
      else if (b.k === 'flake') { b.x += Math.sin(b.t * 4 + b.spin) * 0.5; g.fillRect(x, y, Math.max(1, Math.round(Math.abs(Math.cos(b.t * 6 + b.spin)) * 3)), 3); }
      else g.fillRect(x, y, b.s, b.s);
    }
    this.bits = this.bits.filter((b) => b.t < b.life);
  };
}

/** what the show needs from the app: the pieces of the original sheet and the settings */
export interface CapsuleArt { src: (color: string, piece: string) => string; color: (r: Rarity) => string }
const load = (src: string) => { const i = new Image(); i.src = src; return i; };

/**
 * The opening of a big pull. ×10: its ten capsules fall one by one, tremble together and go off in the best colour in
 * sight. ×100: a storm of them. Resolves true when the player asks to skip everything; a tap or Space only hurries it.
 */
export function capsuleRain(root: HTMLElement, s: Settings, art: CapsuleArt, shown: Rarity[], title: string, skipLabel: string, speed: number): Promise<boolean> {
  return new Promise((resolve) => {
    const still = isStill(s), storm = shown.length > 10, best = bestOf(shown), pal = gachaPalette(best);
    const ov = document.createElement('div');
    ov.className = `reveal gx gx-rain${still ? ' gx-still' : ''}`;
    ov.style.setProperty('--gc', pal[0]);
    const box = document.createElement('div');
    box.className = 'gx-lineup';
    if (!storm) box.innerHTML = shown.map((r, i) => `<span class="gx-lc c-${r}" style="--i:${i};--gc:${gachaPalette(r)[0]}"><img src="${art.src(art.color(r), 'spin0')}" alt=""></span>`).join('');
    ov.innerHTML = '<div class="gx-bg"></div>';
    const head = document.createElement('div'); head.className = 'reveal-title'; head.textContent = title;
    const skip = document.createElement('button'); skip.className = 'btn small blue skip'; skip.textContent = skipLabel;
    ov.append(box, head, skip);
    root.appendChild(ov);
    const fx = new GachaFx(ov, s);
    fx.rate = speed;
    let done = false, hurry = false;
    const end = (all: boolean) => { if (done) return; done = true; window.removeEventListener('keydown', keys, true); ov.remove(); resolve(all); };
    const born = performance.now();
    const keys = (e: KeyboardEvent) => {
      if (!['Space', 'Enter', 'NumpadEnter', 'Escape'].includes(e.code)) return;
      e.preventDefault(); e.stopPropagation();
      if (e.repeat || performance.now() - born < 120) return;
      if (e.code === 'Escape') end(true); else hurry = true;
    };
    window.addEventListener('keydown', keys, true);
    skip.addEventListener('click', (e) => { e.stopPropagation(); end(true); });
    ov.addEventListener('click', () => { hurry = true; });
    const pause = async (ms: number) => { for (const to = performance.now() + ms / speed; performance.now() < to && !hurry && !done;) await new Promise((r) => setTimeout(r, Math.min(20, Math.max(1, to - performance.now())))); };
    const run = async () => {
      if (storm) {
        const imgs = [...new Set(shown)].map((r) => load(art.src(art.color(r), 'spin0'))), by = [...new Set(shown)];
        await pause(120);
        for (let i = 0; i < shown.length && !hurry && !done; i++) { const q = imgs[by.indexOf(shown[i])]; if (q.naturalWidth) fx.drop(q); if (i % 7 === 0) gachaSfx('land', i / 10); await pause(16); }
        await pause(350);
      } else {
        const caps = [...box.children];
        const born0 = performance.now() + 260;
        for (let i = 0; i < caps.length && !hurry && !done; i++) { // each one lands on its own beat (the fall is CSS)
          await pause(born0 + i * 85 - performance.now());
          gachaSfx('land', i);
          const b = ov.getBoundingClientRect(), c = box.getBoundingClientRect(), row = Math.floor(i / 5); // its place in the grid: the ball itself is still squashing
          fx.dust([(c.x + c.width * (0.09 + (i % 5) * 0.205) - b.x) / b.width, (c.y + c.height * (row ? 1 : 0.44) - b.y) / b.height], gachaPalette(shown[i])[0], 14);
        }
        await pause(200);
      }
      if (done) return;
      ov.classList.add('gx-tense');
      gachaSfx('riser');
      for (let k = 0; k < 3 && !hurry && !done; k++) { fx.implode([0.5, 0.48], pal, 40, 0.28); fx.ring([0.5, 0.48], pal[0], 60 + k * 30, 0.35, 2); await pause(210); }
      if (done) return;
      if (LADDER.indexOf(best) >= 3) HAPTIC.legend();
      fx.lines([0.5, 0.48], pal[0], 0.4);
      fx.ring([0.5, 0.48], pal[0], 200, 0.5, 8); fx.burst([0.5, 0.48], pal, 90, 1.3);
      gachaSfx('open', LADDER.indexOf(best));
      ov.classList.add('gx-blast');
      await pause(300);
      end(false);
    };
    run().catch((e) => { console.error('capsuleRain', e); end(false); }); // never leaves a paid pull hanging
  });
}
