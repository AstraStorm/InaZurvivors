/**
 * Evento Inazuma Rogue (autor: «tematízame el menú»): mientras dura el evento el menú principal es el Raimon destruido de noche,
 * con los cinco infectados rondando por el camino, niebla, el foco que parpadea y la sangre (ui/blood.ts) en los botones
 * principales. Solo dibujo: se va solo en ROGUE_EVENT.themeTo.
 */
import type { Manifest } from '../data/manifest';
import type { Settings } from '../systems/save';
import { ROGUE_EVENT, ROGUE_INFECTED, rogueVisible } from '../data/rogue';
import { ownRunAnim } from '../game/rig';
import { LOW_FX } from '../systems/perf';
import { tr } from '../i18n/i18n';
import { bleed } from './blood';

export const rogueTheme = (dev: boolean, qa: string | null, now: Date) => rogueVisible(dev, qa, now) && +now < Date.parse(ROGUE_EVENT.themeTo);

/** el lienzo de los infectados: el fondo (1600 × 900) a un tercio, así un sprite de 32 px ocupa 96 */
const W = 533, H = 300;
/** el camino de tierra del fondo, en píxeles del lienzo */
const ROAD = [214, 262] as const;

/** filas vacías bajo los pies de cada casilla: en las de zancada el sprite va en el aire, y andando despacio parecía flotar */
function feet(img: HTMLImageElement): number[] {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const n = Math.floor(c.width / 32) * Math.floor(c.height / 32), out: number[] = [];
  for (let i = 0; i < n; i++) {
    const d = g.getImageData((i % 16) * 32, Math.floor(i / 16) * 32, 32, 32).data;
    let y = 31;
    for (; y > 0; y--) { let on = false; for (let x = 0; x < 32 && !on; x++) on = d[(y * 32 + x) * 4 + 3] > 128; if (on) break; }
    out.push(31 - y);
  }
  return out;
}

interface Walker { feet?: number[]; img: HTMLImageElement; x: number; y: number; dir: 1 | -1; v: number; t: number; pause: number }

export const stillFx = (s: Settings) => s.reducedMotion || s.particles === 'desactivado' || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function dressRogueMenu(root: HTMLElement, m: Manifest, s: Settings, trailer: () => void) {
  const menu = root.querySelector<HTMLElement>('.menu-root');
  if (!menu) return;
  menu.classList.add('rgm');
  const still = stillFx(s), low = LOW_FX || s.particles === 'reducido';
  const bg = document.createElement('div');
  bg.className = 'rgm-bg'; bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = `<div class="rgm-stage"><img src="art/rogue/menu-bg.webp" alt=""><canvas width="${W}" height="${H}"></canvas></div><i class="rgm-lamp"></i>${low ? '' : '<i class="rgm-fog"></i><i class="rgm-fog f2"></i>'}<i class="rgm-vig"></i>`;
  menu.prepend(bg);

  // la tarjeta del evento, lo primero bajo el logo, y el botón del tráiler a su lado
  const main = menu.querySelector('.m4-main'), card = menu.querySelector('.m4-rogue');
  if (main && card) {
    main.before(card);
    const b = document.createElement('button');
    b.className = 'rgm-trailer';
    b.innerHTML = `<i>▶</i><span>${tr('Ver el tráiler')}</span>`;
    b.addEventListener('click', trailer);
    menu.querySelector('.menu-logo')?.append(b);
  }
  bleed(menu, ['.m4-top', '.m4-play', '.m4-team', '.m4-rogue', '.m4-news', '.m4-right > .m4-card', '.m4-group > h4'], still, low ? 0.8 : 1);
  walkers(bg.querySelector('canvas')!, m, still, low ? 3 : 5);
}

function walkers(cv: HTMLCanvasElement, m: Manifest, still: boolean, n: number) {
  const g = cv.getContext('2d')!, rig = m.bodies.field?.rig.animations;
  const an = (i: number) => { const a = rig?.find((x) => x.index === i); return a ? ownRunAnim(a) : undefined; };
  const right = an(10), left = an(14);
  if (!right || !left) return;
  const list: Walker[] = ROGUE_INFECTED.slice(0, n).map((c, i) => {
    const img = new Image(); img.src = c.art.overworld ?? '';
    const dir = i % 2 ? -1 : 1;
    return { img, x: W * (0.4 + 0.12 * i), y: ROAD[0] + (ROAD[1] - ROAD[0]) * ((i * 0.37 + 0.1) % 1), dir, v: 7 + (i % 3) * 2.5, t: i * 7, pause: 0 };
  });
  const draw = (w: Walker) => {
    const a = w.dir > 0 ? right : left;
    if (!w.img.naturalWidth) return;
    let k = Math.floor(w.t) % Math.max(1, a.frames.reduce((q, f) => q + f.d, 0)), f = a.frames[0];
    for (const fr of a.frames) { if (k < fr.d) { f = fr; break; } k -= fr.d; }
    w.feet ??= feet(w.img);
    const h = f.h ?? 0, x = Math.round(w.x), y = Math.round(w.y);
    g.fillStyle = '#0007'; g.fillRect(x - 7, y - 1, 14, 3);
    g.save(); g.translate(x, y);
    if (a.mirror) g.scale(-1, 1);
    if (f.hf) g.scale(-1, 1);
    g.drawImage(w.img, (h % 16) * 32, Math.floor(h / 16) * 32, 32, 32, -16, -31 + (w.feet[h] ?? 0), 32, 32);
    g.restore();
  };
  const all = () => { g.clearRect(0, 0, W, H); for (const w of [...list].sort((p, q) => p.y - q.y)) draw(w); };
  if (still) { for (const w of list) w.img.addEventListener('load', all); return; }
  let last = performance.now();
  const frame = (now: number) => {
    if (!cv.isConnected) return;
    requestAnimationFrame(frame);
    if (now - last < 50 || document.hidden) return;
    const dt = Math.min(now - last, 120) / 1000;
    last = now;
    for (const w of list) {
      if (w.pause > 0) { w.pause -= dt; continue; } // se paran a mirar
      w.x += w.dir * w.v * dt; w.t += dt * 16;
      if (Math.random() < dt * 0.06) w.pause = 1 + Math.random() * 3;
      if (w.x > W + 20 || w.x < -20) { w.dir = w.dir > 0 ? -1 : 1; w.y = ROAD[0] + Math.random() * (ROAD[1] - ROAD[0]); }
    }
    all();
  };
  requestAnimationFrame(frame);
}
