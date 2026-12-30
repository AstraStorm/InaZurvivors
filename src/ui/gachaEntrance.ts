/**
 * How a good footballer comes out of his capsule (author: «cada uno una entrada mejor que el otro dependiendo de la rareza»,
 * only Legendario, Mítico and Leyenda). Legendario: golden slashes and a dash that stops dead. Mítico: lightning, close-ups
 * of his face, and the screen breaks like glass. Leyenda: darkness, a heartbeat, the sky opens, wings, crown, supernova.
 */
import type { Rarity } from '../data/manifest';
import { entranceSfx } from '../game/sfx';
import type { GachaFx } from './gachaFx';

export type StarRarity = Extract<Rarity, 'legendario' | 'mitico' | 'leyenda'>;
export interface Entrance {
  rarity: StarRarity; name: string; sub: string; pal: string[];
  /** the portrait at a size in px */
  mug: (size: number) => string;
  fx: GachaFx; pause: (ms: number) => Promise<void>; jolt: (hard?: boolean) => void; skipped: () => boolean; rate: number;
}

const pixels = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); if (g) draw(g);
  return c.toDataURL();
};
let wing = '', crown = '';
/** the right wing: three rows of feathers, the long ones behind (the left one is its mirror) */
const wingUrl = () => (wing ||= pixels(96, 84, (g) => {
  for (const [n, len, wide, c1, c2] of [[8, 84, 5, '#a8480e', '#ffe08a'], [7, 58, 5, '#c8782a', '#fff2c0'], [5, 34, 5, '#e0a040', '#ffffff']] as [number, number, number, string, string][]) for (let i = 0; i < n; i++) {
    const a = -1.12 + (i / (n - 1)) * 1.75, L = len * (1 - 0.5 * (i / n) ** 1.4);
    for (const [grow, c] of [[1, c1], [0, c2]] as [number, string][]) for (let d = 0; d < L; d++) { // the whole outline first, then its white; stamped square by square: hard pixels
      const k = d / L, bend = a + k * 0.32, r = Math.round(wide * Math.sin(Math.PI * Math.min(1, 0.2 + k * 0.72)) * 0.7);
      const x = Math.round(4 + Math.cos(bend) * d), y = Math.round(52 + Math.sin(bend) * d);
      if (!grow && d > L - 2) continue;
      g.fillStyle = c; g.fillRect(x - r - grow, y - r - grow, (r + grow) * 2 + 1, (r + grow) * 2 + 1);
    }
  }
}));
const crownUrl = () => (crown ||= pixels(17, 12, (g) => {
  ['........o........', '.o.....oyo.....o.', 'oyo....oyo....oyo', '.oyo..oywyo..oyo.', '.oyyooywwyyooyyo.', '.oywyyywwyyyywyo.', '.oywwyywwyywwyyo.', '.oyyyyyyyyyyyyyo.', '.orryybbyybbyrro.', '.oyyyyyyyyyyyyyo.', '.ooooooooooooooo.', '.................']
    .forEach((row, y) => [...row].forEach((c, x) => { const f = ({ o: '#7a3a00', y: '#ffc62e', w: '#fff6c8', r: '#ff4f6a', b: '#4fd0ff' } as Record<string, string>)[c]; if (f) { g.fillStyle = f; g.fillRect(x, y, 1, 1); } }));
}));

/** the pieces of the broken screen: wedges from the point of the blow to the edges, each cut in two */
function shards(): string {
  const n = 11, out: string[] = [], edge = (a: number): [number, number] => [50 + Math.cos(a) * 95, 45 + Math.sin(a) * 95];
  const cut = Array.from({ length: n }, (_, i) => ({ a: (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.35, r: 0.2 + Math.random() * 0.22 }));
  for (let i = 0; i < n; i++) {
    const p = cut[i], q = cut[(i + 1) % n], [ax, ay] = edge(p.a), [bx, by] = edge(q.a), mid = p.a + 0.28;
    const at = (x: number, y: number, r: number) => `${(50 + (x - 50) * r).toFixed(1)}% ${(45 + (y - 45) * r).toFixed(1)}%`;
    for (const [poly, far] of [[`50% 45%, ${at(ax, ay, p.r)}, ${at(bx, by, q.r)}`, 0.6], [`${at(ax, ay, p.r)}, ${at(ax, ay, 1)}, ${at(bx, by, 1)}, ${at(bx, by, q.r)}`, 1]] as [string, number][]) {
      out.push(`<i style="clip-path:polygon(${poly});--x:${Math.round(Math.cos(mid) * 70 * far)}vw;--y:${Math.round(Math.sin(mid) * 70 * far + 18)}vh;--r:${Math.round((Math.random() - 0.5) * 160)}deg;--s:${(i % 4) * 0.05}"></i>`);
    }
  }
  return out.join('');
}
/** the cracks: jagged lines out of the same point */
function cracks(): string {
  const lines = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 13) * Math.PI * 2 + Math.random() * 0.3; let x = 50, y = 45, d = `M50 45`;
    for (let k = 0; k < 5; k++) { const b = a + (Math.random() - 0.5) * 0.9; x += Math.cos(b) * 13; y += Math.sin(b) * 13; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    return `<path d="${d}"/>`;
  });
  return `<svg class="en-cracks" viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Plays it over `ov` and leaves its scenery, dimmed, behind the card. */
export async function starEntrance(ov: HTMLElement, o: Entrance): Promise<void> {
  const { fx, pal, pause } = o, w = ov.clientWidth || innerWidth, h = ov.clientHeight || innerHeight;
  // whole multiples of the 64 px portrait, so its pixels stay square
  const big = Math.max(2, Math.min(6, Math.floor(Math.min(w * 0.72, h * (o.rarity === 'leyenda' ? 0.46 : 0.52)) / 64))) * 64;
  const font = Math.round(Math.min(o.rarity === 'leyenda' ? 60 : 50, w * 0.86 / Math.max(6, o.name.length)));
  const en = document.createElement('div');
  en.className = `en en-${o.rarity}`;
  en.style.cssText = `--s:${big}px;--k:${1 / o.rate};--p0:${pal[0]};--p1:${pal[1]}`;
  const letters = [...o.name].map((c, i) => `<i style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('');
  const face = o.mug(big);
  const who = `<div class="en-who">${o.rarity === 'leyenda' ? `<span class="en-wing l" style="background-image:url(${wingUrl()})"></span><span class="en-wing r" style="background-image:url(${wingUrl()})"></span>` : `<span class="en-ghost a">${face}</span><span class="en-ghost b">${face}</span>`}
    <span class="en-face">${face}</span>${o.rarity === 'leyenda' ? `<img class="en-crown" src="${crownUrl()}" alt="">` : ''}</div>`;
  const name = `<div class="en-name" style="font-size:${font}px"><b>${letters}</b><span>${esc(o.sub)}</span></div>`;
  const deco = o.rarity === 'legendario' ? '<i class="en-slash s1"></i><i class="en-slash s2"></i><i class="en-slash s3"></i>'
    : o.rarity === 'mitico' ? `<div class="en-panels">${[0, 1, 2].map((i) => `<div class="en-panel p${i}"><span>${o.mug(big + 128)}</span></div>`).join('')}</div>${cracks()}<div class="en-glass">${shards()}</div>`
      : '<i class="en-star"></i><i class="en-gate up"></i><i class="en-gate down"></i>';
  en.innerHTML = `<div class="en-sky"></div>${o.rarity === 'leyenda' ? `${who}${deco}` : `${deco}${who}`}${name}<div class="en-flash"></div>`;
  ov.appendChild(en);
  const C: [number, number] = [0.5, 0.42];
  const play: typeof entranceSfx = (kind, i) => { if (!o.skipped()) entranceSfx(kind, i); }; // skipped: not every sound at once
  const say = (...c: string[]) => en.classList.add(...c);

  if (o.rarity === 'legendario') {
    for (const k of [1, 2, 3]) { say(`t${k}`); play('slash', k); await pause(110); }
    say('dash'); fx.lines(C, pal[1], 0.4); play('dash');
    await pause(250);
    say('stop'); o.jolt(true); play('hero');
    fx.ring(C, '#ffffff', 90, 0.3, 7); fx.ring(C, pal[0], 210, 0.6, 7); fx.burst(C, pal, 130, 1.3);
    await pause(170);
    say('named'); fx.confetti(pal, 60);
    await pause(950);
  } else if (o.rarity === 'mitico') {
    for (const k of [0, 1, 2]) { // each bolt lights a close-up
      if (o.skipped()) break;
      say(`p${k}`); play('strike', k); o.jolt();
      const at: [number, number] = [[0.28, 0.24], [0.72, 0.46], [0.4, 0.72]][k] as [number, number];
      fx.lightning(at, pal[k % pal.length], 5); fx.burst(at, pal, 26, 0.7);
      await pause(330);
    }
    say('crack'); play('crack'); o.jolt();
    await pause(170);
    say('crack2'); play('crack'); o.jolt(true);
    await pause(260);
    say('shatter'); play('shatter'); o.jolt(true);
    fx.ring(C, '#ffffff', 120, 0.35, 9); fx.ring(C, pal[0], 230, 0.6, 7); fx.ring(C, pal[3], 320, 0.9, 5);
    fx.burst(C, pal, 220, 1.7); fx.lightning(C, pal[0], 7);
    await pause(380);
    say('named'); play('hero', 1);
    for (let i = 0; i < 4 && !o.skipped(); i++) { fx.lightning([0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.5], pal[i % pal.length], 3); await pause(290); }
  } else {
    fx.embers(pal, 0); // everything stops
    await pause(420);
    for (const k of [0, 1]) { say(`beat${k}`); play('heart', k); fx.ring(C, pal[1], 40 + k * 45, 0.55, 3); await pause(480); }
    say('line'); play('gates');
    await pause(300);
    say('gates'); fx.embers(pal, 60); o.jolt();
    await pause(520);
    say('rise'); play('choir');
    for (let i = 0; i < 6 && !o.skipped(); i++) { fx.implode(C, pal, 26, 0.5); await pause(150); }
    say('wings'); fx.ring(C, pal[1], 170, 0.8, 4); play('dash');
    await pause(560);
    say('crowned'); // it falls for 380 ms
    await pause(380);
    say('nova'); play('nova'); o.jolt(true);
    fx.lines(C, '#ffffff', 0.7);
    pal.forEach((c, i) => fx.ring(C, c, 130 + i * 65, 0.55 + i * 0.16, 9 - i));
    fx.burst(C, pal, 320, 2);
    await pause(420);
    say('named');
    for (let i = 0; i < 6 && !o.skipped(); i++) { // fireworks at both sides
      const at: [number, number] = [i % 2 ? 0.8 + Math.random() * 0.12 : 0.08 + Math.random() * 0.12, 0.15 + Math.random() * 0.45];
      fx.burst(at, [pal[i % pal.length], '#ffffff'], 46, 0.75); fx.ring(at, pal[i % pal.length], 46, 0.4, 3); play('firework', i);
      await pause(230);
    }
    await pause(350);
  }
  // skipped halfway: go straight to the scenery the card stands on
  if (o.skipped()) say('gates', 'wings', 'shatter', 'stop', 'cut');
  say('out');
}
