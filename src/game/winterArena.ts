/** The winter dressing in a run (systems/winter.ts): snowflakes in front of the camera and where a hat sits on a head. */
import Phaser from 'phaser';
import type { ParticleLevel } from '../systems/save';

export const HAT_KEY = 'wt-hat';
const FLAKE_KEY = 'wt-flake';

export function preloadWinter(scene: Phaser.Scene) {
  if (!scene.textures.exists(HAT_KEY)) scene.load.image(HAT_KEY, 'art/navidad/gorro-mini.png');
}

const AMOUNT: Record<ParticleLevel, number> = { completo: 110, reducido: 40, desactivado: 0 };
const PAD = 12;

/** One draw call (a Blitter). The flakes live in the world, so they stay behind when the captain runs, and come back in by
 *  the opposite edge of the view; soft and small, so they are never taken for a rival's ball. */
export class SnowField {
  private bobs: { b: Phaser.GameObjects.Bob; x: number; y: number; v: number; ph: number }[] = [];
  private t = 0;

  constructor(private scene: Phaser.Scene) {
    if (!scene.textures.exists(FLAKE_KEY)) {
      const c = scene.textures.createCanvas(FLAKE_KEY, 4, 2)!;
      c.context.fillStyle = '#fff';
      c.context.fillRect(0, 0, 1, 1);
      c.context.fillRect(2, 0, 2, 2);
      c.refresh();
      c.add('s', 0, 0, 0, 1, 1);
      c.add('l', 0, 2, 0, 2, 2);
    }
    const bl = scene.add.blitter(0, 0, FLAKE_KEY).setDepth(9000);
    const v = scene.cameras.main.worldView;
    for (let i = 0; i < AMOUNT.completo; i++) {
      const big = i % 4 === 0;
      const b = bl.create(0, 0, big ? 'l' : 's');
      b.alpha = big ? 0.6 : 0.8;
      this.bobs.push({ b, x: v.x + Math.random() * 900, y: v.y + Math.random() * 600, v: (big ? 34 : 22) + Math.random() * 10, ph: Math.random() * 6.28 });
    }
  }

  tick(dtRaw: number, level: ParticleLevel, still: boolean) {
    const dt = Math.min(dtRaw, 50) / 1000, v = this.scene.cameras.main.worldView, n = still ? 0 : AMOUNT[level];
    const w = v.width + PAD * 2, h = v.height + PAD * 2, x0 = v.x - PAD, y0 = v.y - PAD;
    this.t += dt;
    this.bobs.forEach((f, i) => {
      f.b.visible = i < n;
      if (i >= n || !v.width) return;
      f.x += (Math.sin(this.t * 1.3 + f.ph) * 9 - 7) * dt;
      f.y += f.v * dt;
      f.x = x0 + Phaser.Math.Wrap(f.x - x0, 0, w);
      f.y = y0 + Phaser.Math.Wrap(f.y - y0, 0, h);
      f.b.x = Math.round(f.x);
      f.b.y = Math.round(f.y);
    });
  }
}

const crowns = new Map<string, { x: number; y: number }[]>();

/** Top centre of the hair in the head's current frame, from the sprite's origin and before its flip. Every footballer has
 *  his own hair and the head bobs as he runs, so it is read from the sheet's pixels, once per sheet. */
export function crownOf(head: Phaser.GameObjects.Sprite): { x: number; y: number } {
  const f = head.frame, c = crownCell(head.texture.key, head.texture.getSourceImage() as HTMLImageElement, f.width, f.height, Number(f.name));
  return { x: c.x - head.originX * f.width, y: c.y - head.originY * f.height };
}

/** the same, in pixels of the sheet's cell (ui/sprites.ts uses it for the menu's little player) */
export function crownCell(key: string, src: HTMLImageElement, fw: number, fh: number, cell: number): { x: number; y: number } {
  let list = crowns.get(key);
  if (!list) {
    try { list = readCrowns(src, fw, fh); } catch { list = []; } // no memory to read the pixels: the usual height
    crowns.set(key, list);
  }
  return list[cell] ?? { x: fw / 2, y: 5 };
}

function readCrowns(src: HTMLImageElement, fw: number, fh: number): { x: number; y: number }[] {
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(src, 0, 0);
  const cols = Math.floor(src.width / fw), rows = Math.floor(src.height / fh), px = g.getImageData(0, 0, c.width, c.height).data;
  return Array.from({ length: cols * rows }, (_v, i) => {
    const X = (i % cols) * fw, Y = Math.floor(i / cols) * fh;
    let top = -1, l = fw, r = 0;
    for (let y = 0; y < fh && (top < 0 || y < top + 12); y++) {
      let n = 0;
      for (let x = 0; x < fw; x++) if (px[((Y + y) * c.width + X + x) * 4 + 3] > 128) { n++; if (top >= 0 || n >= 5) { l = Math.min(l, x); r = Math.max(r, x + 1); } }
      if (top < 0 && n >= 5) top = y; // a lone spike of hair is not the top of the head
    }
    return top < 0 ? { x: fw / 2, y: 5 } : { x: (l + r) / 2, y: top };
  });
}
