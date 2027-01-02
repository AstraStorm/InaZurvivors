/**
 * Runtime composition: Raimon body sprite + original head sprite in one container.
 * Both sheets are indexed by cell; the rig (extracted animation table) gives body/head cells, durations and mirroring.
 * No drop shadow: the DS sprites already read well on the ground and a generic ellipse looked like it was floating.
 */
import Phaser from 'phaser';
import type { BodyInfo, RigAnimation, RosterEntry } from '../data/manifest';
import { animIndex, directionFromVector, flipsFor, frameAt, ownRunAnim } from './rig';
import { crownOf } from './winterArena';

/** 3.9: the skin each footballer wears (systems/skins.ts): its head sheet has its own key, so taking it off needs no reload */
const headSkins = new Map<number, string>();
export const setHeadSkin = (id: number, skin: string | null) => { if (skin) headSkins.set(id, skin); else headSkins.delete(id); };
export const headKey = (id: number) => { const s = headSkins.get(id); return s ? `head:${id}~${s}` : `head:${id}`; };
export const bodyKey = (kind: 'field' | 'gk') => `body:${kind}`;

export class Footballer {
  readonly container: Phaser.GameObjects.Container;
  readonly body: Phaser.GameObjects.Sprite;
  readonly head: Phaser.GameObjects.Sprite;
  /** winter dressing: the Santa hat over the head, moved with every head frame */
  private hat: Phaser.GameObjects.Image | null = null;
  private anims: Map<number, RigAnimation>;
  private animTime = 0;
  private currentAnim = -1;
  dir = 4;
  moving = false;
  /** animation speed factor: run cycles follow the real ground speed, so feet never slide */
  pace = 1;

  constructor(scene: Phaser.Scene, public readonly entry: RosterEntry, bodyInfo: BodyInfo, x: number, y: number, bodyTexture = bodyKey(entry.body)) {
    this.anims = new Map(bodyInfo.rig.animations.map((a) => [a.index, entry.ownRun ? ownRunAnim(a) : a]));
    this.body = scene.add.sprite(0, 0, bodyTexture, 0)
      .setOrigin(bodyInfo.originX / bodyInfo.frameW, bodyInfo.originY / bodyInfo.frameH);
    this.head = scene.add.sprite(0, 0, entry.headTex ?? headKey(entry.id), 0)
      .setOrigin(entry.head.originX / entry.head.frameW, entry.head.originY / entry.head.frameH);
    // special footballers carry their own body inside the head sheet: the composed body stays hidden (frames still advance)
    if (entry.fullBody) this.body.setVisible(false);
    this.container = scene.add.container(x, y, [this.body, this.head]);
    this.update(0);
  }

  get x() { return this.container.x; }
  get y() { return this.container.y; }

  setVelocity(dx: number, dy: number) {
    this.moving = Math.hypot(dx, dy) > 0.01;
    if (this.moving) this.dir = directionFromVector(dx, dy, this.dir);
  }

  /** Standing still facing a given direction (used by followers so they don't flicker between directions). */
  idle(dir?: number) {
    this.moving = false;
    if (dir !== undefined) this.dir = dir;
  }

  update(deltaMs: number) {
    const idx = animIndex(this.dir, this.moving);
    if (idx !== this.currentAnim) {
      this.currentAnim = idx;
      this.animTime = 0;
    }
    this.animTime += deltaMs * (this.moving ? this.pace : 1);
    const anim = this.anims.get(idx) ?? this.anims.get(4);
    if (!anim || !anim.frames.length) return;
    const { frame } = frameAt(anim.frames, this.animTime);
    const flips = flipsFor(anim, frame);
    // body and head always change together, in the same frame, so the head can never be shown alone
    if (frame.b !== null && frame.h !== null) {
      this.body.setFrame(frame.b).setFlipX(flips.body);
      this.head.setFrame(frame.h).setFlipX(flips.head);
    }
    if (this.hat) {
      const c = crownOf(this.head), side = this.head.flipX ? -1 : 1;
      this.hat.setPosition(c.x * side, this.head.y + c.y + 6).setFlipX(this.head.flipX).setOrigin(this.head.flipX ? 0.59 : 0.41, 0.83);
    }
    this.container.setDepth(this.container.y);
  }

  /** puts a hat (a texture already loaded) on the head */
  wear(texture: string) {
    if (this.entry.fullBody && this.head.texture.key.includes('~')) return; // 3.9: a redesigned skin keeps its crown, horns or hood in sight
    if (this.hat || !this.container.scene.textures.exists(texture)) return;
    this.hat = this.container.scene.add.image(0, 0, texture);
    this.container.add(this.hat);
    this.update(0);
  }

  private hopTween: Phaser.Tweens.Tween | null = null;
  /** Small jump used as anticipation before a shot. A new one cuts the previous at the ground (author: chained ultimates
   *  started a hop mid-air, it came back to that height and the sprite stayed lifted over its bar). */
  hop(scene: Phaser.Scene, height = 6, ms = 160) {
    this.hopTween?.stop();
    this.body.y = this.head.y = 0;
    this.hopTween = scene.tweens.add({ targets: [this.body, this.head], y: { from: 0, to: -height }, duration: ms / 2, yoyo: true, ease: 'Quad.easeOut',
      onComplete: () => { this.body.y = this.head.y = 0; this.hopTween = null; } });
  }

  flash(color = 0xff9090) {
    this.body.setTint(color);
    this.head.setTint(color);
    this.container.scene.time.delayedCall(70, () => {
      this.body.clearTint();
      this.head.clearTint();
    });
  }

  destroy() { this.container.destroy(); }
}
