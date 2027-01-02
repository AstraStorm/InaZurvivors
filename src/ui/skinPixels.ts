/**
 * Draws a frame of an animated skin (data/skinAnims.ts) into a pixel buffer: the author's 64x64 portrait as it is, with its
 * pieces moved by whole pixels and the light on top. No DOM here, so the tests can look at the pixels.
 */
import type { ArcDef, Box, Mask, ParticleDef, Rgb, SkinAnimDef } from '../data/skinAnims';

const S = 64, TAU = Math.PI * 2;
/** 0..1, always the same for the same numbers: the particles need no memory, so they loop without a cut */
const rnd = (a: number, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const between = (r: readonly [number, number]) => r[0] + Math.random() * (r[1] - r[0]);

export function maskOf(px: Uint8ClampedArray, m: Mask): Uint8Array {
  const out = new Uint8Array(S * S), inside = (b: Box, x: number, y: number) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3];
  for (let i = 0; i < S * S; i++) {
    const x = i % S, y = (i / S) | 0;
    if (!px[i * 4 + 3] || (m.box && !m.box.some((b) => inside(b, x, y))) || m.not?.some((b) => inside(b, x, y))) continue;
    if (m.hue || m.sat || m.val) {
      const r = px[i * 4] / 255, g = px[i * 4 + 1] / 255, b = px[i * 4 + 2] / 255, hi = Math.max(r, g, b), d = hi - Math.min(r, g, b), s = hi ? d / hi : 0;
      if (m.val && (hi < m.val[0] || hi > m.val[1])) continue;
      if (m.sat && (s < m.sat[0] || s > m.sat[1])) continue;
      if (m.hue) {
        const h = d ? (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, [lo, top] = m.hue;
        if (![h, h + 360, h - 360].some((v) => v >= lo && v <= top)) continue;
      }
    }
    out[i] = 1;
  }
  return out;
}

const FEATHER = ['..a', '.ab', 'ab.', 'bc.', 'c..'];

export class SkinPixels {
  readonly size: number;
  /** RGBA of the last frame */
  readonly out: Uint8ClampedArray;
  private masks = new Map<Mask, Uint8Array>();
  private top = new Int16Array(S).fill(S);
  private rim: [number, number][] = [];
  private blinkAt: number; private specialAt: number; private specialFrom = -99;
  private arcs: { def: ArcDef; next: number; from: number; path: [number, number][] }[];

  /** `t0`: the clock when it starts, in seconds */
  constructor(private px: Uint8ClampedArray, readonly def: SkinAnimDef, readonly pad = 0, private mini = false, t0 = 0) {
    this.size = S + pad * 2;
    this.out = new Uint8ClampedArray(this.size * this.size * 4);
    this.blinkAt = t0 + 1.5 + Math.random() * 3;
    this.specialAt = def.special ? t0 + between(def.special.every) * .6 : Infinity;
    this.arcs = mini ? [] : (def.arcs ?? []).map((a) => ({ def: a, next: t0 + between(a.every), from: -9, path: [] }));
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < S && y < S && !!px[(y * S + x) * 4 + 3];
    for (let x = 0; x < S; x++) for (let y = 0; y < S; y++) if (solid(x, y)) { this.top[x] = y; break; }
    // the outline, as seen from the middle: the big discharge runs along it
    for (let k = 0; k < 150; k++) {
      const a = k / 150 * TAU - Math.PI / 2;
      for (let r = 46; r > 4; r--) {
        const x = Math.round(32 + Math.cos(a) * r), y = Math.round(34 + Math.sin(a) * r);
        if (solid(x, y)) { if (y < 62) this.rim.push([x, y]); break; }
      }
    }
  }
  private mask(m: Mask) { let v = this.masks.get(m); if (!v) this.masks.set(m, v = maskOf(this.px, m)); return v; }

  /** starts the special effect at once (the prize scene) */
  burst(t: number) { const s = this.def.special; if (s) { this.specialFrom = t; this.specialAt = t + s.last + between(s.every); } }

  private put(x: number, y: number, c: Rgb, a = 1, overFace = false) {
    const f = this.def.face;
    if (!overFace && x >= f[0] && x < f[2] && y >= f[1] && y < f[3]) return;
    const X = x + this.pad, Y = y + this.pad;
    if (X < 0 || Y < 0 || X >= this.size || Y >= this.size || a <= 0) return;
    const i = (Y * this.size + X) * 4, o = this.out, ba = o[i + 3] / 255, na = a + ba * (1 - a);
    for (let k = 0; k < 3; k++) o[i + k] = (c[k] * a + o[i + k] * ba * (1 - a)) / na;
    o[i + 3] = na * 255;
  }

  /** the untouched portrait: for reduced motion */
  still() {
    this.out.fill(0);
    for (let i = 0; i < S * S; i++) if (this.px[i * 4 + 3]) {
      const j = ((((i / S) | 0) + this.pad) * this.size + (i % S) + this.pad) * 4;
      for (let k = 0; k < 4; k++) this.out[j + k] = this.px[i * 4 + k];
    }
    return this.out;
  }

  /** the frame at `t` seconds */
  draw(t: number) {
    const d = this.def, [lite, mid, dark] = d.energy;
    this.out.fill(0);
    // the special effect: how strong it is now, rising and fading softly
    let power = 0;
    if (d.special && !this.mini) {
      if (t >= this.specialAt) this.burst(t);
      const u = (t - this.specialFrom) / d.special.last;
      if (u > 0 && u < 1) power = Math.sin(Math.PI * u) ** .8;
      if (power && d.special.kind === 'halo') this.halo(t, power);
      if (power && d.special.kind === 'llamas') this.flames(t, power);
    }
    if (!this.mini) for (const p of d.particles ?? []) if (p.behind) this.particles(p, t);
    this.portrait(t, power, this.moved(t));
    this.blink(t);
    for (const g of d.gems ?? []) {
      const u = (t + (g.phase ?? 0)) % g.every;
      if (u < .6) this.star(g.x, g.y, g.color, Math.round(Math.sin(u / .6 * Math.PI) * (g.size ?? 2)));
    }
    if (this.mini) return this.out;
    for (const a of this.arcs) this.arc(a, t, lite, mid);
    if (power && d.special!.kind === 'descarga') this.discharge(t, lite, mid, dark);
    for (const p of d.particles ?? []) if (!p.behind) this.particles(p, t, power);
    return this.out;
  }

  /** where each pixel comes from now (-1: nothing): the moving pieces look for theirs a little to the side */
  private moved(t: number) {
    const src = new Int32Array(S * S);
    for (let i = 0; i < src.length; i++) src[i] = this.px[i * 4 + 3] ? i : -1;
    for (const m of this.def.move ?? []) {
      const on = this.mask(m.mask), all = m.mask.box ?? [[0, 0, S, S] as const];
      const b = [Math.min(...all.map((q) => q[0])), Math.min(...all.map((q) => q[1])), Math.max(...all.map((q) => q[2])), Math.max(...all.map((q) => q[3]))];
      for (let y = Math.max(0, b[1] - 2); y < Math.min(S, b[3] + 2); y++) for (let x = Math.max(0, b[0] - 2); x < Math.min(S, b[2] + 2); x++) {
        const far = m.pin === 'top' ? (y - b[1]) / (b[3] - b[1]) : m.pin === 'bottom' ? (b[3] - y) / (b[3] - b[1]) : m.pin === 'left' ? (x - b[0]) / (b[2] - b[0]) : m.pin === 'right' ? (b[2] - x) / (b[2] - b[0]) : 1;
        const w = Math.sin(TAU * (t / m.period + (m.phase ?? 0) - (m.axis === 'x' ? y : x) * (m.ripple ?? 0)));
        const off = Math.round(m.amp * Math.max(0, Math.min(1, far * 1.25)) * (m.pin ? w : (w + 1) / 2));
        const sx = m.axis === 'x' ? x - off : x, sy = m.axis === 'y' ? y - off : y, i = y * S + x, j = sy * S + sx;
        if (!off || sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        if (on[j]) src[i] = j; else if (on[i] && !this.px[j * 4 + 3]) src[i] = -1; // it left this place empty
      }
    }
    return src;
  }

  /** the portrait, with the light that falls on each pixel */
  private portrait(t: number, power: number, src: Int32Array) {
    const d = this.def;
    const glow = (d.glow ?? []).map((g) => {
      const u = t / g.period + (g.phase ?? 0), n = Math.floor(u * 3), f = u * 3 - n;
      const k = g.flicker ? .45 + .55 * (rnd(n, g.period) * (1 - f) + rnd(n + 1, g.period) * f) : (Math.sin(TAU * u) + 1) / 2;
      return { on: this.mask(g.mask), c: g.color, k: Math.round(Math.min(1, k * (1 + power * .8)) * 5) / 5 * g.amount, flick: g.flicker };
    });
    const shine = (d.shine ?? []).map((s) => ({ on: this.mask(s.mask), c: s.color, at: ((t + (s.phase ?? 0)) % s.every) / s.last * 110 - 8 }));
    for (let i = 0; i < src.length; i++) {
      const j = src[i];
      if (j < 0) continue;
      const x = i % S, y = (i / S) | 0, o = ((y + this.pad) * this.size + x + this.pad) * 4;
      const c = [this.px[j * 4], this.px[j * 4 + 1], this.px[j * 4 + 2]], mix = (q: Rgb, k: number) => { for (let n = 0; n < 3; n++) c[n] += (q[n] - c[n]) * k; };
      for (const q of glow) if (q.on[j]) mix(q.c, q.flick ? q.k * (.7 + .3 * rnd((x >> 1) + (y >> 1) * 7, Math.floor(t * 5))) : q.k);
      for (const q of shine) if (q.on[j]) { const e = Math.abs(x + y * .6 - q.at); if (e < 4.5) mix(q.c, e < 2 ? .85 : .4); }
      this.out[o] = c[0]; this.out[o + 1] = c[1]; this.out[o + 2] = c[2]; this.out[o + 3] = 255;
    }
  }

  private blink(t: number) {
    const e = this.def.eyes;
    if (!e || t < this.blinkAt) return;
    const u = t - this.blinkAt;
    if (u > .3) { this.blinkAt = t + between(e.every); return; }
    const shut = u > .07 && u < .22, pick = this.mask(e.pick);
    for (const [x0, y0, x1, y1] of e.boxes) {
      const mid = y0 + Math.ceil((y1 - y0) / 2);
      for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) {
        if (!pick[y * S + x]) continue;
        if (shut) this.put(x, y, y === e.row ? e.line : e.lid, 1, true); else if (y < mid) this.put(x, y, e.lid, 1, true);
      }
    }
  }
  private star(x: number, y: number, c: Rgb, r: number) {
    this.put(x, y, [255, 255, 255], r > 0 ? .95 : .5);
    for (let k = 1; k <= r; k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.put(x + dx * k, y + dy * k, c, 1 - k / (r + 1.4));
  }

  private particles(p: ParticleDef, t: number, power = 0) {
    const n = p.n + Math.round(power * p.n * .5), w = p.from[2] - p.from[0], h = p.from[3] - p.from[1];
    for (let i = 0; i < n; i++) {
      const at = t / (p.life * (.8 + rnd(i, 5) * .5)) + rnd(i, 9), turn = Math.floor(at), u = at - turn;
      const x0 = p.from[0] + rnd(i, turn) * w, y0 = p.from[1] + rnd(i + 40, turn) * h, c = p.colors[u < .3 ? 0 : u < .7 ? 1 : 2];
      const fade = Math.round(Math.min(1, u * 6, (1 - u) * 2.6) * 4) / 4;
      if (p.kind === 'brasa') {
        const x = Math.round(x0 + Math.sin(u * 7 + i) * 2.4), y = Math.round(y0 - u * 34);
        this.put(x, y, c, fade);
        if (u < .35 && i % 2) this.put(x, y + 1, p.colors[2], fade * .7);
      } else if (p.kind === 'chispa') {
        if (rnd(i, Math.floor(t * 14)) < .3) continue; // it crackles
        const dir = x0 < 32 ? -1 : 1, x = Math.round(x0 + dir * u * 9), y = Math.round(y0 - u * 16 + u * u * 12);
        this.put(x, y, c, fade); this.put(x - dir, y + (i % 2 ? 1 : 0), p.colors[2], fade * .8);
      } else if (p.kind === 'luz') {
        const x = Math.round(x0 + Math.sin(u * 5 + i * 2) * 3), y = Math.round(y0 - u * 30);
        if (i % 3 === 0 && u > .25 && u < .6) this.star(x, y, c, 1); else this.put(x, y, c, fade);
      } else {
        const a = u * 8 + i * 3, x = Math.round(x0 + Math.sin(a) * 6), y = Math.round(y0 + u * (S + 8)), flip = Math.cos(a) < 0;
        FEATHER.forEach((row, j) => { for (let k = 0; k < 3; k++) { const q = row[flip ? 2 - k : k]; if (q !== '.') this.put(x + k, y + j, p.colors['abc'.indexOf(q)], fade * .95); } });
      }
    }
  }

  private arc(a: SkinPixels['arcs'][number], t: number, lite: Rgb, mid: Rgb) {
    if (t >= a.next) {
      const on = this.mask(a.def.mask), all: number[] = [];
      on.forEach((v, i) => { if (v) all.push(i); });
      a.from = t; a.next = t + a.def.last + between(a.def.every); a.path = [];
      const used = new Set<number>();
      let i = all[Math.floor(Math.random() * all.length)] ?? 0, dx = Math.random() < .5 ? -1 : 1;
      for (let k = 0; k < a.def.len; k++) {
        a.path.push([i % S, (i / S) | 0]); used.add(i);
        if (Math.random() < .35) dx = -dx;
        const next = [i + S + dx, i + dx, i + S, i - S + dx].find((j) => on[j] && !used.has(j));
        if (next === undefined) break;
        i = next;
      }
    }
    const u = (t - a.from) / a.def.last;
    if (u < 0 || u > 1) return;
    const head = Math.ceil(a.path.length * Math.min(1, u * 2));
    a.path.forEach(([x, y], k) => { if (k < head && (u < .6 || rnd(k, Math.floor(t * 20)) < .5)) this.put(x, y, head - k < 4 ? lite : mid, u < .6 ? 1 : .7); });
  }

  /** the big discharge: it goes round the silhouette once, with a broken tail */
  private discharge(t: number, lite: Rgb, mid: Rgb, dark: Rgb) {
    const u = (t - this.specialFrom) / this.def.special!.last, n = this.rim.length, head = Math.floor(u * (n + 30)), beat = Math.floor(t * 16);
    for (let k = 0; k < 34; k++) {
      const i = head - k;
      if (i < 0 || i >= n || (k > 22 && rnd(i, beat + 3) < .5)) continue;
      const [x, y] = this.rim[i], j = Math.round((rnd(i, beat) - .5) * 3.4), dx = x < 32 ? -1 : 1;
      this.put(x + j, y + Math.round((rnd(i + 9, beat) - .5) * 2), k < 7 ? lite : k < 20 ? mid : dark, k < 20 ? 1 : .7);
      if (k < 16) this.put(x + dx + j, y, dark, .6);
      if (k % 9 === 4) for (let q = 1; q < 4; q++) this.put(x + dx * (q + 1) + j, y - (q >> 1), q < 2 ? lite : mid, .9); // small branches outwards
    }
  }
  /** tongues of fire standing on the silhouette, behind it */
  private flames(t: number, power: number) {
    const [lite, mid, dark] = this.def.energy;
    for (let x = -2; x < S + 2; x++) {
      let y0 = S;
      for (let q = -2; q <= 2; q++) y0 = Math.min(y0, this.top[Math.max(0, Math.min(S - 1, x + q))] + Math.abs(q) * 2);
      if (y0 >= S) continue;
      const tongue = (Math.sin(x * .9 + t * 5) + Math.sin(x * .47 - t * 3.7) + 2) / 4, h = Math.round(power * (2.5 + tongue * 8));
      for (let k = 0; k < h; k++) { const v = k / h; this.put(x + Math.round(Math.sin(t * 6 + k * .5 + x * .2) * v), y0 - k, v < .3 ? lite : v < .68 ? mid : dark, v < .68 ? .92 : .6); }
    }
  }
  /** rings of light behind the head, dithered like on the DS */
  private halo(t: number, power: number) {
    const [lite, gold, sky] = this.def.energy, p = this.pad;
    for (let y = -p; y < S; y++) for (let x = -p; x < S + p; x++) {
      const dx = x - 31.5, dy = y - 24, r = Math.hypot(dx, dy);
      if (r > 42) continue;
      const edge = 1 - r / 42, ray = Math.max(0, Math.sin(Math.atan2(dy, dx) * 12 + t * .4)) ** 3 * Math.min(1, edge * 2.4) * .34, v = edge * .8 + ray + (Math.abs(r - 28) < 1 ? .34 : 0);
      this.put(x, y, r < 24 ? lite : r < 33 ? gold : sky, Math.min(.72, Math.floor(v * power * 5 + ((x + y) & 1) * .5) / 5), true);
    }
  }
}
