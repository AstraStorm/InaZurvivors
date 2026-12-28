/**
 * 3.9 (author: «el 31 y el 1 el fondo saldrá fuegos artificiales»): New Year's fireworks in the background of the main menu,
 * behind its buttons, once the snow is gone. Pixel art on one small canvas at a third of the screen and 30 fps: a rocket
 * climbs with its trail and opens as a ball, a ring, a palm, a star or two colours; on the 1st some spell the year.
 */
import { serverNow } from '../online/serverTime';
import { LOW_FX } from '../systems/perf';
import type { Settings } from '../systems/save';

export const fireworksOn = (now: Date = serverNow()) => (now.getMonth() === 11 && now.getDate() === 31) || (now.getMonth() === 0 && now.getDate() === 1);

const PX = 3, G = 26;
const COLORS = [['#fff6c8', '#ffd23f', '#c8641a'], ['#ffe0ea', '#ff4f8b', '#8a1450'], ['#e0fbff', '#4fd0ff', '#1c4cb0'], ['#eaffd8', '#6dff7a', '#1a7a4a'], ['#f4e4ff', '#b36bff', '#4c1c98'], ['#fff0d8', '#ff7a30', '#a01c20']];
const DIGITS: Record<string, string> = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };

interface Spark { x: number; y: number; vx: number; vy: number; t: number; life: number; c: string[]; drag: number; trail: boolean; g: number }
interface Rocket { x: number; y: number; vy: number; top: number; c: string[]; year: boolean }

export function menuFireworks(root: HTMLElement, s: Settings, now: Date = serverNow()) {
  const menu = root.querySelector<HTMLElement>('.menu-root');
  if (!menu || s.reducedMotion || s.particles === 'desactivado' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const few = LOW_FX || s.particles === 'reducido', newYear = now.getMonth() === 0;
  const sky = document.createElement('canvas');
  sky.className = 'fw-sky';
  sky.setAttribute('aria-hidden', 'true');
  menu.prepend(sky);
  const g = sky.getContext('2d')!;
  const rockets: Rocket[] = [], sparks: Spark[] = [];
  let glow = 0, glowAt = [0, 0], glowC = '#fff', next = 0.2, shot = 0;
  const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];
  const add = (x: number, y: number, vx: number, vy: number, c: string[], life: number, o: Partial<Spark> = {}) => { if (sparks.length < (few ? 260 : 700)) sparks.push({ x, y, vx, vy, c, t: 0, life, drag: 1.6, trail: false, g: G, ...o }); };

  /** where to open: of a few random points, the one with most of the background in sight around it (not under a card) */
  const spot = (w: number, h: number): [number, number] => {
    const b = sky.getBoundingClientRect(), kx = b.width / w, ky = b.height / h, seen = new Map<Element, boolean>();
    const free = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return 0;
      let e = document.elementFromPoint(b.left + x * kx, b.top + y * ky);
      if (!e || !menu.contains(e)) return 0;
      for (const first = e; e && e !== menu; e = e.parentElement) {
        let solid = seen.get(e);
        if (solid === undefined) { const c = getComputedStyle(e); solid = c.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor); seen.set(e, solid); }
        if (solid || first.tagName === 'IMG') return 0;
      }
      return 1;
    };
    let best: [number, number] = [w / 2, h * 0.3], top = -1;
    for (let i = 0; i < 14; i++) {
      const x = w * (0.05 + Math.random() * 0.9), y = h * (0.1 + Math.random() * 0.65);
      let n = free(x, y) * 2;
      for (let a = 0; a < 6.2; a += Math.PI / 4) n += free(x + Math.cos(a) * 26, y + Math.sin(a) * 26);
      n += Math.random() * 2.5; // not always in the same place
      if (n > top) { top = n; best = [x, y]; }
    }
    return best;
  };

  const burst = (r: Rocket) => {
    const { x, y, c } = r, k = Math.min(1.25, sky.height / 260), kind = Math.floor(Math.random() * 5), n = few ? 26 : 52;
    glow = 1; glowAt = [x, y]; glowC = c[1];
    if (r.year) { // the year, in dots that hang in the sky and then fall
      const text = String(now.getFullYear()), w = text.length * 4 - 1, u = Math.max(3, Math.min(5, sky.width / 46));
      [...text].forEach((d, i) => [...DIGITS[d]].forEach((b, j) => {
        if (b !== '1') return;
        const px = (i * 4 + (j % 3) - (w - 1) / 2) * u, py = (Math.floor(j / 3) - 2) * u;
        for (const o of [0, u / 2]) add(x, y, (px + o) * 2.4, py * 2.4, c, 2.4 + Math.random() * 0.3, { drag: 2.4, g: 2 });
      }));
      return;
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, v = (kind === 1 ? 62 : 22 + Math.sqrt(Math.random()) * 48) * k;
      if (kind === 2) { if (i % 4 === 0) for (let j = 0; j < 4; j++) add(x, y, Math.cos(a) * (34 + j * 9) * k, Math.sin(a) * (34 + j * 9) * k - 12, c, 1.7 + Math.random() * 0.3, { trail: true, g: 34 }); } // palm
      else if (kind === 3) { const q = 30 + 34 * Math.abs(Math.cos(a * 2.5)); add(x, y, Math.cos(a - Math.PI / 2) * q * k, Math.sin(a - Math.PI / 2) * q * k, c, 1.3); } // star
      else add(x, y, Math.cos(a) * v, Math.sin(a) * v, kind === 4 && i % 2 ? COLORS[(COLORS.indexOf(c) + 2) % COLORS.length] : c, 1 + Math.random() * 0.5, { trail: kind === 0 && i % 3 === 0 });
    }
  };

  let last = 0;
  const frame = (ms: number) => {
    if (!sky.isConnected) return;
    requestAnimationFrame(frame);
    if (ms - last < 32 || document.hidden) return;
    const dt = Math.min(ms - last, 80) / 1000;
    last = ms;
    const w = Math.ceil(sky.clientWidth / PX), h = Math.ceil(sky.clientHeight / PX);
    if (w !== sky.width || h !== sky.height) { sky.width = w; sky.height = h; }
    if ((next -= dt) <= 0) {
      const finale = !few && ++shot % 9 === 0; // now and then, several at once
      for (let i = 0; i < (finale ? 4 : 1); i++) {
        const [x, top] = spot(w, h), year = newYear && !finale && shot % 5 === 2;
        rockets.push({ x, y: h + i * 14, vy: -Math.sqrt(2 * 60 * (h - top)), top, c: pick(), year });
      }
      next = (few ? 1.5 : 0.75) + Math.random() * 0.9 + (finale ? 1.4 : 0);
    }
    g.clearRect(0, 0, w, h);
    if (glow > 0) { // the sky lights up for a moment
      const r = Math.max(w, h) * 0.45, gr = g.createRadialGradient(glowAt[0], glowAt[1], 0, glowAt[0], glowAt[1], r);
      gr.addColorStop(0, glowC); gr.addColorStop(1, 'transparent');
      g.globalAlpha = glow * 0.2; g.fillStyle = gr; g.fillRect(0, 0, w, h); glow -= dt * 2.2;
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.vy += 60 * dt; r.y += r.vy * dt;
      g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(r.x | 0, r.y | 0, 1, 2);
      for (let j = 1; j < 7; j++) { g.globalAlpha = 0.8 - j * 0.11; g.fillStyle = j < 3 ? '#ffd23f' : '#ff7a30'; g.fillRect((r.x + Math.sin(r.y * 0.4 + j) * 0.7) | 0, (r.y + 1 + j * 2) | 0, 1, 1); }
      if (r.y <= r.top || r.vy > -6) { rockets.splice(i, 1); burst(r); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i], u = (p.t += dt) / p.life;
      if (u >= 1) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      const f = Math.exp(-p.drag * dt);
      p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (u > 0.65 && Math.random() < 0.35) continue; // they crackle as they go out
      g.globalAlpha = u < 0.7 ? 1 : 0.7; g.fillStyle = p.c[u < 0.22 ? 0 : u < 0.68 ? 1 : 2];
      const z = u < 0.7 ? 2 : 1;
      g.fillRect(p.x | 0, p.y | 0, z, z);
      if (p.trail) { g.globalAlpha = 0.5; g.fillStyle = p.c[2]; g.fillRect((p.x - p.vx * 0.05) | 0, (p.y - p.vy * 0.05) | 0, 1, 1); g.fillRect((p.x - p.vx * 0.1) | 0, (p.y - p.vy * 0.1) | 0, 1, 1); }
    }
    g.globalAlpha = 1;
  };
  requestAnimationFrame(frame);
}
