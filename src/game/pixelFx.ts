/**
 * Pixel art effects of the collabs' own moves (drawn by tools/pixel_fx, one atlas each in public/art/<set>/fx). The arena
 * loads only the sheets of the footballers that can be in the match; while one is missing `play` returns null and the
 * engine falls back to its Graphics.
 */
import Phaser from 'phaser';
import { SMALL_SHEETS } from '../systems/perf';

interface Meta { fps: number; loop: boolean; pivot: [number, number] }

/**
 * A half-size sheet that keeps the measures of the full one: WebGL finds each frame by its share of the sheet, so with the
 * full size written on the source every frame, pivot and scale stays as it was. `full` is an even size (tools/pixel_fx/movil.py).
 */
export function readAsFull(tex: Phaser.Textures.Texture, full: { w: number; h: number }) {
  const src = tex.source[0];
  src.width = full.w; src.height = full.h;
  for (const name of tex.getFrameNames()) tex.get(name).updateUVs();
}
const even = (n: number) => Math.ceil(n / 2) * 2;

export function pixelFxSet<N extends string>(set: string, all: readonly N[], needed: (ids: Set<number>) => Iterable<N>) {
  const key = (n: N, skin?: string | null) => `${set}:${n}${skin ? `@${skin}` : ''}`;
  let forced: string | null = null;
  return {
    keyOf: key,
    /** another set of colours for a drawing about to be born (aliusTec.ts), when that sheet is painted */
    skin: null as ((scene: Phaser.Scene, n: N) => string | null) | null,
    /** the colours a sprite was born with */
    skinOf: (o: Phaser.GameObjects.Sprite): string | null => o.texture.key.split('@')[1] ?? null,
    /** what is born inside keeps those colours */
    withSkin<T>(skin: string | null, f: () => T): T { const prev = forced; forced = skin; try { return f(); } finally { forced = prev; } },
    load(scene: Phaser.Scene, ids: Iterable<number>) { this.loadNames(scene, needed(new Set(ids))); },
    loadNames(scene: Phaser.Scene, names: Iterable<N>) {
      const need = new Set(names);
      // the ones of an earlier run that nobody uses now give their memory back (phones)
      for (const n of all) if (!need.has(n) && scene.textures.exists(key(n))) { scene.anims.remove(key(n)); scene.textures.remove(key(n)); }
      const small = SMALL_SHEETS && scene.game.renderer.type === Phaser.WEBGL; // the canvas renderer reads real pixels
      for (const n of need) {
        const k = key(n), ev = Phaser.Textures.Events.ADD_KEY + k;
        if (scene.textures.exists(k)) continue;
        if (small) {
          scene.textures.off(ev); // one left by a load that was cut short
          scene.textures.once(ev, (tex: Phaser.Textures.Texture) => {
            const size = (tex.customData as { meta?: { size?: { w: number; h: number } } }).meta?.size;
            if (size) readAsFull(tex, { w: even(size.w), h: even(size.h) });
          });
        }
        scene.load.atlas(k, `art/${set}/fx/${small ? 'm/' : ''}${n}.webp`, `art/${set}/fx/${n}.json`);
      }
    },
    has: (scene: Phaser.Scene, n: N) => scene.textures.exists(key(n)),
    /** a sprite playing this effect with its origin on x, y; one-shots destroy themselves. null while its sheet isn't loaded */
    play(scene: Phaser.Scene, n: N, x: number, y: number, depth: number): Phaser.GameObjects.Sprite | null {
      const skin = forced ?? this.skin?.(scene, n), own = skin ? key(n, skin) : '';
      const k = own && scene.textures.exists(own) ? own : key(n);
      if (!scene.textures.exists(k)) return null;
      const tex = scene.textures.get(k), meta = (tex.customData as { meta?: Meta }).meta;
      if (!meta) return null;
      if (!scene.anims.exists(k)) {
        const total = tex.frameTotal - 1; // without __BASE
        scene.anims.create({ key: k, frames: Array.from({ length: total }, (_, i) => ({ key: k, frame: String(i) })), frameRate: meta.fps, repeat: meta.loop ? -1 : 0 });
      }
      const s = scene.add.sprite(x, y, k, '0').setDepth(depth);
      s.setOrigin(meta.pivot[0] / s.width, meta.pivot[1] / s.height).play(k);
      if (!meta.loop) s.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => s.destroy());
      return s;
    },
  };
}
