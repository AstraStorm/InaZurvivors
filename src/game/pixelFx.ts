/**
 * Pixel art effects of the collabs' own moves (drawn by tools/pixel_fx, one atlas each in public/art/<set>/fx). The arena
 * loads only the sheets of the footballers that can be in the match; while one is missing `play` returns null and the
 * engine falls back to its Graphics.
 */
import Phaser from 'phaser';

interface Meta { fps: number; loop: boolean; pivot: [number, number] }

export function pixelFxSet<N extends string>(set: string, all: readonly N[], needed: (ids: Set<number>) => Iterable<N>) {
  const key = (n: N) => `${set}:${n}`;
  return {
    load(scene: Phaser.Scene, ids: Iterable<number>) { this.loadNames(scene, needed(new Set(ids))); },
    loadNames(scene: Phaser.Scene, names: Iterable<N>) {
      const need = new Set(names);
      // the ones of an earlier run that nobody uses now give their memory back (phones)
      for (const n of all) if (!need.has(n) && scene.textures.exists(key(n))) { scene.anims.remove(key(n)); scene.textures.remove(key(n)); }
      for (const n of need) if (!scene.textures.exists(key(n))) scene.load.atlas(key(n), `art/${set}/fx/${n}.webp`, `art/${set}/fx/${n}.json`);
    },
    has: (scene: Phaser.Scene, n: N) => scene.textures.exists(key(n)),
    /** a sprite playing this effect with its origin on x, y; one-shots destroy themselves. null while its sheet isn't loaded */
    play(scene: Phaser.Scene, n: N, x: number, y: number, depth: number): Phaser.GameObjects.Sprite | null {
      const k = key(n);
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
