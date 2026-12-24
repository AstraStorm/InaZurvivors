/**
 * The winter dressing of the main menu (systems/winter.ts). The flakes are drawn on one small canvas at half the screen's
 * resolution and 30 fps; those that fall on a main button stay there and its snow really grows, column by column. What has
 * piled up is kept while the page is open, so coming back from a run finds the snow where it was.
 */
import { LOW_FX } from '../systems/perf';
import type { Settings } from '../systems/save';

/** css pixels per drawn pixel */
const PX = 2;
/** how high the snow gets, the corner radius of the buttons and the room for the drips, in drawn pixels */
const MAX = 6, ROUND = 5, DRIP = 3;
const TARGETS: [string, string][] = [['play', '.m4-play'], ['team', '.m4-team'], ['duel', '.m4-duel'], ['news', '.m4-news'], ['gacha', '.m4-tile[data-go="gacha"]']];

const piles = new Map<string, number[]>();

/** the snow a button starts with: a thin uneven layer (deeper when nothing is going to fall) */
const seed = (n: number, base: number) => Array.from({ length: n }, (_v, i) => Math.max(1, Math.round(base + Math.sin(i * 0.35) * 0.7 + Math.sin(i * 0.13 + 2) * 0.8)));

class Cap {
  readonly el = document.createElement('canvas');
  private h: number[] = [];

  constructor(private key: string, readonly target: HTMLElement, private base: number) {
    this.el.className = `wt-cap wt-${key}`;
    this.el.setAttribute('aria-hidden', 'true');
    target.parentElement!.classList.add('wt-host');
    target.parentElement!.append(this.el);
  }

  place() {
    const t = this.target, n = Math.floor(t.offsetWidth / PX);
    this.el.hidden = n < 12;
    if (n < 12) return;
    this.el.style.left = `${t.offsetLeft}px`;
    this.el.style.top = `${t.offsetTop - MAX * PX}px`;
    if (n === this.h.length) return;
    const old = piles.get(this.key);
    this.h = old ? Array.from({ length: n }, (_v, i) => old[Math.floor(i * old.length / n)]) : seed(n, this.base);
    piles.set(this.key, this.h);
    this.el.width = n;
    this.el.height = MAX + ROUND + DRIP;
    this.el.style.width = `${n * PX}px`;
    this.el.style.height = `${this.el.height * PX}px`;
    this.draw();
  }

  /** a flake lands at `k` (0..1 of the button's width); it slides down to a lower neighbour, as snow does */
  land(k: number) {
    const h = this.h, n = h.length;
    if (!n) return;
    for (let j = -1; j <= 1; j++) {
      let i = Math.max(0, Math.min(n - 1, Math.floor(k * n) + j));
      for (let s = 0; s < 6; s++) {
        if (i > 0 && h[i - 1] < h[i]) i--;
        else if (i < n - 1 && h[i + 1] < h[i]) i++;
        else break;
      }
      if (h[i] < Math.min(MAX, 1 + Math.min(i, n - 1 - i) / 2)) h[i]++;
    }
    this.draw();
  }

  private draw() {
    const g = this.el.getContext('2d')!, n = this.h.length;
    g.clearRect(0, 0, n, this.el.height);
    this.h.forEach((_v, i) => {
      let v = 0; // the drawn surface is the average of seven columns: soft mounds, not spikes
      for (let j = -3; j <= 3; j++) v += this.h[Math.max(0, Math.min(n - 1, i + j))];
      v = Math.max(1, Math.round(v / 7));
      const e = Math.min(i, n - 1 - i);
      const drop = e < ROUND ? Math.round(ROUND - Math.sqrt(ROUND * ROUND - (ROUND - e - 0.5) ** 2)) : 0; // follows the rounded corner
      const drip = v < 2 ? 0 : Math.max(0, Math.round(Math.sin(i * 0.42) + Math.sin(i * 0.17 + 1) * 0.8 + 0.4));
      const top = MAX + drop - v, bottom = MAX + drop + 1 + Math.min(DRIP - 1, drip);
      g.fillStyle = '#d3e2fb'; g.fillRect(i, top, 1, bottom - top);
      g.fillStyle = '#fff'; g.fillRect(i, top, 1, Math.max(1, Math.ceil((bottom - top) * 0.6)));
      g.fillStyle = '#9db8e6'; g.fillRect(i, bottom - 1, 1, 1);
    });
  }
}

interface Flake { x: number; y: number; v: number; s: number; ph: number; lands: boolean }

/** sits the hat on the hair of the captain's portrait: each one has its own height, read from the drawing */
function hatOnPortrait(mug: HTMLElement) {
  const st = getComputedStyle(mug), url = /url\("?(.*?)"?\)/.exec(st.backgroundImage)?.[1];
  if (!url) return;
  const k = parseFloat(mug.style.width) / 64, [bx, by] = (mug.style.backgroundPosition || '0 0').split(' ').map((v) => -parseFloat(v) / k || 0);
  const whole = mug.style.backgroundSize.startsWith('100%');
  const im = new Image();
  im.onload = () => {
    if (!mug.isConnected) return;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    if (whole) g.drawImage(im, 0, 0, 64, 64); else g.drawImage(im, bx, by, 64, 64, 0, 0, 64, 64);
    const px = g.getImageData(0, 0, 64, 64).data;
    let top = 0;
    for (; top < 24; top++) { let n = 0; for (let x = 20; x < 44; x++) if (px[(top * 64 + x) * 4 + 3] > 128) n++; if (n >= 10) break; }
    const band = Math.max(20, Math.min(27, top + 16)); // row of the portrait where the fur ends
    const hat = document.createElement('img');
    hat.src = 'art/navidad/gorro-grande.png'; hat.alt = ''; hat.className = 'wt-hat-hero';
    hat.style.top = `${(band - 41) / 64 * 100}%`;
    mug.append(hat);
  };
  im.src = url;
}

export function dressMenu(root: HTMLElement, s: Settings) {
  const menu = root.querySelector<HTMLElement>('.menu-root');
  if (!menu) return;
  const still = s.reducedMotion || s.particles === 'desactivado' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const caps = TARGETS.flatMap(([key, sel]) => { const t = menu.querySelector<HTMLElement>(sel); return t ? [new Cap(key, t, still ? 3 : 1.4)] : []; });
  const play = menu.querySelector<HTMLElement>('.m4-play'), hat = document.createElement('img');
  const place = () => {
    caps.forEach((c) => c.place());
    if (play) hat.style.left = `${play.offsetLeft + play.offsetWidth - (play.offsetWidth === play.parentElement!.offsetWidth ? 84 : 62)}px`; // its top right corner; on phones it is as wide as the screen and the pompom must not leave it
  };
  place();
  // the menu's texts, news and rankings arrive later and move the buttons
  const watch = new ResizeObserver(place);
  for (const c of caps) { watch.observe(c.target); watch.observe(c.target.parentElement!); }

  if (play) {
    hat.src = 'art/navidad/gorro.png'; hat.alt = ''; hat.className = 'wt-hat-play';
    play.parentElement!.append(hat);
  }
  const mug = menu.querySelector<HTMLElement>('.m4-hero-art > .mug');
  if (mug) hatOnPortrait(mug);
  const little = menu.querySelector<HTMLElement>('.m4-hero-sprite canvas.char');
  if (little) little.dataset.hat = '1';
  if (still) return;

  const sky = document.createElement('canvas');
  sky.className = 'wt-sky';
  sky.setAttribute('aria-hidden', 'true');
  menu.append(sky);
  const g = sky.getContext('2d')!;
  const flakes: Flake[] = [];
  const density = (LOW_FX || s.particles === 'reducido' ? 0.5 : 1) / 3200; // per drawn pixel
  let spots: { cap: Cap; l: number; r: number; y: number }[] = [];
  const measure = () => {
    const w = Math.ceil(sky.clientWidth / PX), h = Math.ceil(sky.clientHeight / PX);
    if (w !== sky.width || h !== sky.height) { sky.width = w; sky.height = h; }
    const want = Math.min(180, Math.round(w * h * density));
    while (flakes.length < want) {
      const near = Math.random() < 0.35;
      flakes.push({ x: Math.random() * w, y: Math.random() * h, v: (near ? 26 : 15) + Math.random() * 9, s: near ? 2 : 1, ph: Math.random() * 6.28, lands: Math.random() < 0.6 });
    }
    flakes.length = want;
    const b = sky.getBoundingClientRect(), k = w / (b.width || 1); // both already carry the interface's zoom
    spots = caps.filter((c) => !c.el.hidden).map((cap) => { const r = cap.target.getBoundingClientRect(); return { cap, l: (r.left - b.left) * k, r: (r.right - b.left) * k, y: (r.top - b.top) * k }; });
  };
  let last = 0, t = 0, n = 0;
  const frame = (now: number) => {
    if (!sky.isConnected) { watch.disconnect(); return; }
    requestAnimationFrame(frame);
    if (now - last < 32) return;
    const dt = Math.min(now - last, 80) / 1000;
    last = now; t += dt;
    if (n++ % 6 === 0) measure();
    const w = sky.width, h = sky.height;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#fff';
    for (const f of flakes) {
      const y0 = f.y;
      f.y += f.v * dt;
      f.x = (f.x + (Math.sin(t * 1.1 + f.ph) * 7 - 4) * dt + w) % w;
      const hit = f.lands ? spots.find((q) => f.x > q.l && f.x < q.r && y0 < q.y - 2 && f.y >= q.y - 2) : undefined;
      if (hit) hit.cap.land((f.x - hit.l) / (hit.r - hit.l));
      if (hit || f.y > h) { f.y = -2; f.x = Math.random() * w; f.lands = Math.random() < 0.6; continue; }
      g.globalAlpha = f.s === 2 ? 0.85 : 0.6;
      g.fillRect(f.x | 0, f.y | 0, f.s, f.s);
    }
  };
  requestAnimationFrame(frame);
}
