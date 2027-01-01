/**
 * Evento Inazuma Rogue (autor: «haz como que sale sangre de ciertos menús»): sangre pixelada que rezuma del borde de arriba de
 * un panel o un botón, se estira en goterones y suelta gotas. Un lienzo pequeño por elemento (2 px de pantalla por píxel), un solo
 * bucle para todos a 20 fps, y nada recibe clics. Con «menos movimiento» se queda dibujada, quieta.
 */
const PX = 2;
/** alto del lienzo en píxeles de pantalla: lo que puede llegar a caer un goterón */
const TALL = 64;

interface Drip { x: number; w: number; len: number; max: number; v: number; wait: number }
interface Drop { x: number; y: number; v: number; w: number }
interface Edge { el: HTMLElement; cv: HTMLCanvasElement; w: number; h: number; base: number[]; drips: Drip[]; drops: Drop[]; k: number }

const DARK = '#3d0407', MID = '#8c0d12', LIGHT = '#c9262b', SHINE = '#ff7a72';
let edges: Edge[] = [];
let running = false;

/** los goterones largos caen cerca de los lados, donde no tapan el texto; por el centro, cortos */
function newDrip(w: number, h: number, k: number): Drip {
  const side = Math.random() < 0.62, x = side ? (Math.random() < 0.5 ? Math.random() * 0.14 : 0.86 + Math.random() * 0.13) * w : Math.random() * w;
  const top = side ? h * 0.85 : Math.min(7, h * 0.3);
  return { x: Math.max(3, Math.min(w - 4, Math.round(x))), w: Math.random() < 0.35 ? 3 : 2, len: 0, max: (4 + Math.random() * Math.max(1, top - 4)) * k, v: 2 + Math.random() * 5, wait: Math.random() * 7 };
}

function size(e: Edge) {
  const w = Math.floor(e.el.clientWidth / PX), h = Math.floor(Math.min(TALL, e.el.clientHeight) / PX);
  if (w < 20 || h < 8 || (w === e.w && h === e.h)) return;
  e.w = w; e.h = h;
  e.cv.width = w; e.cv.height = h;
  e.cv.style.width = `${w * PX}px`; e.cv.style.height = `${h * PX}px`;
  const a = Math.random() * 9, b = Math.random() * 9;
  e.base = Array.from({ length: w }, (_v, i) => Math.max(0, Math.round((1.1 + Math.sin(i * 0.11 + a) * 1.1 + Math.sin(i * 0.31 + b) * 0.8) * e.k)));
  e.drips = Array.from({ length: Math.max(3, Math.round(w / 26)) }, () => { const d = newDrip(w, h, e.k); d.len = Math.random() * d.max; return d; });
  e.drops = [];
}

function draw(e: Edge) {
  const g = e.cv.getContext('2d')!;
  g.clearRect(0, 0, e.w, e.h);
  for (let i = 0; i < e.w; i++) {
    const v = e.base[i];
    if (!v) continue;
    g.fillStyle = MID; g.fillRect(i, 0, 1, v);
    g.fillStyle = DARK; g.fillRect(i, v, 1, 1);
  }
  for (const d of e.drips) {
    const l = Math.round(d.len);
    if (l < 2) continue;
    const top = e.base[d.x] ?? 0;
    g.fillStyle = MID; g.fillRect(d.x - 1, 0, d.w + 2, Math.min(l, top + 2)); // nace ancho
    g.fillRect(d.x, 0, d.w, l);
    g.fillStyle = DARK; g.fillRect(d.x + d.w - 1, 1, 1, l); g.fillRect(d.x, l, d.w, 1);
    if (l > 6) { g.fillStyle = MID; g.fillRect(d.x - 1, l - 3, d.w + 2, 3); g.fillStyle = DARK; g.fillRect(d.x + d.w, l - 3, 1, 3); } // la gota que se forma en la punta
    g.fillStyle = LIGHT; g.fillRect(d.x, 1, 1, Math.max(1, l - 2));
    if (l > 6) { g.fillStyle = SHINE; g.fillRect(d.x, l - 3, 1, 1); }
  }
  for (const p of e.drops) {
    g.fillStyle = MID; g.fillRect(p.x, p.y | 0, p.w, 3);
    g.fillStyle = LIGHT; g.fillRect(p.x, p.y | 0, 1, 2);
  }
}

function step(e: Edge, dt: number) {
  for (const d of e.drips) {
    if (d.wait > 0) { d.wait -= dt; continue; }
    if (d.len < d.max) { d.len += d.v * dt * (d.len < 3 ? 0.5 : 1); continue; }
    if (d.max > 7) e.drops.push({ x: d.x, y: d.len, v: 12, w: 2 });
    d.len *= 0.55;
    if (Math.random() < 0.4) Object.assign(d, newDrip(e.w, e.h, e.k));
    d.wait = 1 + Math.random() * 5;
  }
  for (const p of e.drops) { p.v += 130 * dt; p.y += p.v * dt; }
  e.drops = e.drops.filter((p) => p.y < e.h);
}

function loop() {
  if (running) return;
  running = true;
  let last = performance.now(), n = 0;
  const frame = (now: number) => {
    edges = edges.filter((e) => e.cv.isConnected);
    if (!edges.length) { running = false; return; }
    requestAnimationFrame(frame);
    if (now - last < 50 || document.hidden) return;
    const dt = Math.min(now - last, 120) / 1000;
    last = now;
    const check = n++ % 10 === 0;
    for (const e of edges) { if (check) size(e); step(e, dt); draw(e); }
  };
  requestAnimationFrame(frame);
}

/** hace sangrar los elementos que casen con `sels`; `k` = cuánta sangre (1 normal) */
export function bleed(root: ParentNode, sels: string[], still: boolean, k = 1) {
  for (const el of root.querySelectorAll<HTMLElement>(sels.join(','))) {
    if (el.querySelector(':scope > canvas.blood')) continue;
    const cv = document.createElement('canvas');
    cv.className = 'blood';
    cv.setAttribute('aria-hidden', 'true');
    el.classList.add('bleeds');
    el.append(cv);
    const e: Edge = { el, cv, w: 0, h: 0, base: [], drips: [], drops: [], k };
    size(e); if (e.w) draw(e);
    if (!still) edges.push(e);
    else if (!e.w) requestAnimationFrame(() => { size(e); if (e.w) draw(e); });
  }
  if (!still) loop();
}
