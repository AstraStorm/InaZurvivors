/**
 * <skin-live>: the animated portrait of a skin, anywhere in the menus. Being a custom element, it starts when the screen
 * that holds it is shown and frees everything when it goes, whoever writes the HTML.
 *   skin   its id in data/skinAnims.ts     src   the 64x64 portrait
 *   pad    native pixels of room around it, for effects that go beyond the portrait
 *   mini   small portraits: blink, shine and hair, no particles
 *   solo   its own clock (the prize scene); the rest share one drawing per skin and margin
 * One loop for all of them, at 15 frames a second, only while one is on screen and the tab is in sight. With reduced motion
 * the portrait stays still.
 */
import { skinAnim } from '../data/skinAnims';
import { LOW_FX } from '../systems/perf';
import { SkinPixels } from './skinPixels';

const FPS = LOW_FX ? 10 : 15;
const art = new Map<string, Promise<Uint8ClampedArray>>();
/** the portrait's pixels, read once */
function pixels(src: string) {
  let p = art.get(src);
  if (!p) {
    p = new Promise<Uint8ClampedArray>((ok, no) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const g = c.getContext('2d', { willReadFrequently: true })!;
        g.drawImage(img, 0, 0, 64, 64); ok(g.getImageData(0, 0, 64, 64).data);
      };
      img.onerror = () => { art.delete(src); no(new Error(src)); };
      img.src = src;
    });
    art.set(src, p);
  }
  return p;
}

interface Shared { px: SkinPixels; image: ImageData; users: number; drawn: number }
const shared = new Map<string, Shared>();
const live = new Set<SkinLive>();
let raf = 0, last = 0;
const still = () => document.body.classList.contains('reduced-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

function loop(now: number) {
  raf = 0;
  if (document.hidden || !live.size) return; // visibilitychange or the next element start it again
  raf = requestAnimationFrame(loop);
  if (now - last < 1000 / FPS - 3) return;
  last = now;
  for (const el of live) el.paint(now / 1000);
}
const wake = () => { if (!raf && live.size && !document.hidden) raf = requestAnimationFrame(loop); };
/** how many are moving now (tests and the preview panel) */
export const liveSkins = () => ({ moving: live.size, drawings: shared.size });

const Base = (typeof HTMLElement === 'undefined' ? class {} : HTMLElement) as typeof HTMLElement;
export class SkinLive extends Base {
  private sheet: Shared | null = null; private key = ''; private g: CanvasRenderingContext2D | null = null; private seen: IntersectionObserver | null = null;
  async connectedCallback() {
    const id = this.getAttribute('skin') ?? '', src = this.getAttribute('src') ?? '', def = skinAnim(id), pad = Number(this.getAttribute('pad')) || 0, mini = this.hasAttribute('mini');
    if (!def || !src) return;
    let px: Uint8ClampedArray;
    try { px = await pixels(src); } catch { return; } // the background image stays: a still portrait
    if (!this.isConnected || this.sheet) return;
    this.key = this.hasAttribute('solo') ? `${id}|solo|${Math.random()}` : `${id}|${src}|${pad}|${mini}`;
    let s = shared.get(this.key);
    if (!s) { const p = new SkinPixels(px, def, pad, mini, performance.now() / 1000); shared.set(this.key, s = { px: p, image: new ImageData(p.out, p.size, p.size), users: 0, drawn: -1 }); }
    s.users++; this.sheet = s;
    const c = document.createElement('canvas');
    c.width = c.height = s.px.size;
    this.g = c.getContext('2d');
    this.replaceChildren(c);
    if (s.drawn < 0) s.px.still();
    this.g?.putImageData(s.image, 0, 0);
    this.style.backgroundImage = 'none';
    if (still() || this.closest('#hud')) return; // during a match the portraits of the HUD stay still
    this.seen = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) { live.add(this); wake(); } else live.delete(this); });
    this.seen.observe(this);
  }
  disconnectedCallback() {
    this.seen?.disconnect(); this.seen = null; live.delete(this);
    const s = this.sheet; this.sheet = null; this.g = null;
    if (s && !--s.users) shared.delete(this.key);
  }
  paint(t: number) {
    const s = this.sheet;
    if (!s || this.closest('.m5-slide:not(.on)')) return; // a slide of the carousel that is not the one in front
    if (s.drawn !== t) { s.px.draw(t); s.drawn = t; }
    this.g?.putImageData(s.image, 0, 0);
  }
  /** the special effect, now */
  burst() { this.sheet?.px.burst(performance.now() / 1000); }
}
if (typeof customElements !== 'undefined' && !customElements.get('skin-live')) {
  customElements.define('skin-live', SkinLive);
  document.addEventListener('visibilitychange', wake);
}

/** HTML of an animated portrait of `size` CSS pixels (the portrait itself; `pad` adds its margin); below 40 it uses the light version */
export function skinLiveHtml(id: string, src: string, size: number, o: { pad?: number; solo?: boolean } = {}) {
  const w = size * (64 + (o.pad ?? 0) * 2) / 64;
  return `<skin-live skin="${id}" src="${src}"${o.pad ? ` pad="${o.pad}"` : ''}${size < 40 ? ' mini' : ''}${o.solo ? ' solo' : ''} style="width:${w}px;height:${w}px;background-image:url(${src});background-size:${size}px ${size}px"></skin-live>`;
}
