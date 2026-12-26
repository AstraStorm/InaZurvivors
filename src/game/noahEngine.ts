/**
 * 3.2: Noah Froste in a run (systems/noah.ts has the numbers). Like navidadEngine.ts, one object per run that the arena
 * feeds:
 *
 *   - `cast` fires Ventisca del Ocaso: a piercing ball wrapped in cracked ice that slows what it goes through and, at its
 *     full reach, bursts into a big snowflake and six shards;
 *   - `onHit` / `tick` keep Pupilas de Escarcha: every different rival Noah slows or freezes (with any of his moves) is a
 *     charge; `shotMult` gives his shots their bonus and `onShot` sends the second wave when the six are full;
 *   - `hud` is the snowflake next to his portrait.
 *
 * Secondary hits (the burst, the shards, the wave) never charge the talent again.
 */
import Phaser from 'phaser';
import type { FxStyle } from './fx';
import { sfx } from './sfx';
import { tr } from '../i18n/i18n';
import { sceneCharge, hasScene, sceneOf } from './tecScene';
import { ballSize, face, tecFx } from './tecFx';
import { NN, NOAH_ID, NOAH_TALENT, NOAH_TECH } from '../systems/noah';

const AIR = 8902; // fxNavidad.ts XMAS_AIR: over the players, under the HUD
const TURQ = 0x3ee8e0, ORANGE = 0xff8a2a, ICE = 0xd8fbff;

export interface NEnemy { pos: { x: number; y: number }; hp: number; kind: string; dead: boolean; radius: number; slowUntil: number; webUntil?: number }
export interface NMember { entry: { id: number; techniques: { id: number; type: string }[] }; f: { x: number; y: number } }
export interface NStats { damage: number; speed: number }
export interface NoahHost<E extends NEnemy, M extends NMember> {
  scene: Phaser.Scene;
  runTime(): number;
  enemies(): readonly E[];
  members(): readonly M[];
  forward(): { x: number; y: number };
  hit(e: E, dmg: number, kx: number, ky: number, style: FxStyle, by: M | null, secondary: boolean): void;
  label(x: number, y: number, text: string, color: string): void;
  shake(intensity: number, ms: number): void;
}

interface Ball<E> { x: number; y: number; vx: number; vy: number; left: number; dmg: number; lv: number; hits: Set<E>; g: Phaser.GameObjects.Graphics; t: number; trail: { x: number; y: number }[]; /** its pixel art (tools/tec_fx/bola_ocaso.js) */ art?: Phaser.GameObjects.Sprite }
interface Shard<E> { x: number; y: number; vx: number; vy: number; left: number; dmg: number; hits: Set<E>; g: Phaser.GameObjects.Graphics }

/** a six-pointed snowflake (radius r) on `g` at (x, y); `lit` points in turquoise, the others dim; an orange centre when full */
export function snowflake(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, color: number, alpha: number, rot = 0) {
  for (let k = 0; k < 6; k++) {
    const a = rot + (k * Math.PI) / 3, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
    g.lineStyle(Math.max(2, r / 9), color, alpha).lineBetween(x, y, ex, ey);
    // the two little branches of each arm
    for (const s of [-1, 1]) {
      const bx = x + Math.cos(a) * r * 0.6, by = y + Math.sin(a) * r * 0.6, b = a + s * 0.7;
      g.lineBetween(bx, by, bx + Math.cos(b) * r * 0.3, by + Math.sin(b) * r * 0.3);
    }
  }
}

export class NoahEngine<E extends NEnemy, M extends NMember> {
  private balls: Ball<E>[] = [];
  private shards: Shard<E>[] = [];
  private fx: { g: Phaser.GameObjects.Graphics; until: number; total: number }[] = [];
  /** Pupilas de Escarcha: the rivals already counted, and when Noah last hit each one (to tell his slows from others') */
  private charged = new Set<E>();
  private lastHit = new Map<E, number>();
  private seen = new Map<E, number>();
  readonly procs: Record<string, number> = {};

  constructor(private host: NoahHost<E, M>) {}

  private noah(): M | undefined { return this.host.members().find((m) => m.entry.id === NOAH_ID); }
  private talented(m: M) { return m.entry.techniques.some((t) => t.id === NOAH_TALENT.pupilas); }
  private proc(id: string) { this.procs[id] = (this.procs[id] ?? 0) + 1; }
  private slowed(e: E) { const now = this.host.runTime(); return e.slowUntil > now || (e.webUntil ?? 0) > now; }

  /** a rival slowed or frozen by Noah: a charge (one per rival), the sixth lights the flake's centre */
  private charge(e: E) {
    const m = this.noah();
    if (!m || !this.talented(m) || this.charged.has(e) || this.charged.size >= NN.maxCharges) return;
    this.charged.add(e);
    this.proc('carga');
    if (this.charged.size === NN.maxCharges) { this.host.label(m.f.x, m.f.y - 46, tr('¡Pupilas de Escarcha!'), '#3ee8e0'); sfx('powerup'); }
  }
  /** the arena tells every first-hand hit of a footballer: Noah's are remembered for a moment */
  onHit(by: M, e: E) { if (by.entry.id === NOAH_ID) this.lastHit.set(e, this.host.runTime()); }
  /** his shots, +3 % per charge */
  shotMult(m: M, type: string) { return m.entry.id === NOAH_ID && type === 'tiro' && this.talented(m) ? 1 + NN.perCharge * this.charged.size : 1; }
  /** one of Noah's shots was fired: with the six charges, a second wave of ice of half its damage, then they are spent */
  onShot(m: M, type: string, damage: number, ox: number, oy: number) {
    if (m.entry.id !== NOAH_ID || type !== 'tiro' || this.charged.size < NN.maxCharges) return;
    this.charged.clear();
    this.proc('onda');
    const target = this.nearest(ox, oy, 320);
    const ang = target ? Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox) : Math.atan2(this.host.forward().y, this.host.forward().x);
    this.host.scene.time.delayedCall(260, () => this.wave(ox, oy, ang, damage * NN.wave));
  }

  cast(m: M, techId: number, s: NStats, lv: number, cooldownMs: number, ox: number, oy: number): number | null {
    if (techId !== NOAH_TECH.ocaso) return null;
    const target = this.nearest(ox, oy, NN.range(lv));
    if (!target) return null;
    const ang = Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox), speed = s.speed * 1.4;
    // the turquoise snowflake under him as he shoots
    this.flake(m.f.x, m.f.y + 6, 22, 520, TURQ, 0.9);
    const g = this.host.scene.add.graphics({ x: ox, y: oy }).setDepth(AIR);
    const esc = sceneOf('Ventisca del Ocaso'), own = hasScene(this.host.scene, esc);
    if (own) sceneCharge(this.host.scene, esc, ox, oy, lv, 500);
    const art = own && esc ? tecFx.play(this.host.scene, esc.ball, ox, oy, AIR) ?? undefined : undefined;
    if (art && esc) face(art, ang).setScale(ballSize(esc.size + lv * esc.grow));
    this.balls.push({ x: ox, y: oy, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, left: NN.range(lv), dmg: s.damage, lv, hits: new Set(), g, t: 0, trail: [], art });
    sfx('kick');
    return cooldownMs;
  }

  tick(dt: number) {
    const sec = dt / 1000, now = this.host.runTime(), m = this.noah();
    // Pupilas de Escarcha: a rival whose slow or freeze just got longer right after one of Noah's hits counts as his
    if (m && this.talented(m)) for (const e of this.host.enemies()) {
      if (e.dead) { this.seen.delete(e); this.lastHit.delete(e); continue; }
      const st = Math.max(e.slowUntil, e.webUntil ?? 0), prev = this.seen.get(e) ?? 0;
      if (st > prev + 0.05 && now - (this.lastHit.get(e) ?? -9) < 0.12) this.charge(e);
      this.seen.set(e, st);
    }
    for (const b of this.balls) {
      const step = Math.hypot(b.vx, b.vy) * sec;
      b.x += b.vx * sec; b.y += b.vy * sec; b.left -= step; b.t += sec;
      b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 12) b.trail.shift();
      for (const e of this.host.enemies()) {
        if (e.dead || b.hits.has(e) || Math.hypot(e.pos.x - b.x, e.pos.y - 12 - b.y) > e.radius + 9) continue;
        b.hits.add(e);
        const sp = Math.hypot(b.vx, b.vy) || 1;
        this.host.hit(e, b.dmg * NN.ball, (b.vx / sp) * 70, (b.vy / sp) * 70, 'hielo', m ?? null, false);
        this.slow(e);
      }
      this.drawBall(b);
      if (b.left <= 0) this.burst(b);
    }
    this.balls = this.balls.filter((b) => { if (b.left > 0) return true; b.g.destroy(); b.art?.destroy(); return false; });
    for (const s of this.shards) {
      s.x += s.vx * sec; s.y += s.vy * sec; s.left -= Math.hypot(s.vx, s.vy) * sec;
      for (const e of this.host.enemies()) {
        if (e.dead || s.hits.has(e) || Math.hypot(e.pos.x - s.x, e.pos.y - 12 - s.y) > e.radius + 6) continue;
        s.hits.add(e);
        this.host.hit(e, s.dmg * (this.slowed(e) ? 1 + NN.vsSlowed : 1), s.vx * 0.2, s.vy * 0.2, 'hielo', m ?? null, true);
      }
      const a = Math.atan2(s.vy, s.vx);
      s.g.clear().setPosition(s.x, s.y);
      s.g.fillStyle(ICE, 0.95).fillTriangle(Math.cos(a) * 7, Math.sin(a) * 7, Math.cos(a + 2.5) * 4, Math.sin(a + 2.5) * 4, Math.cos(a - 2.5) * 4, Math.sin(a - 2.5) * 4);
      s.g.lineStyle(1, TURQ, 0.9).strokeTriangle(Math.cos(a) * 7, Math.sin(a) * 7, Math.cos(a + 2.5) * 4, Math.sin(a + 2.5) * 4, Math.cos(a - 2.5) * 4, Math.sin(a - 2.5) * 4);
    }
    this.shards = this.shards.filter((s) => { if (s.left > 0) return true; s.g.destroy(); return false; });
    for (const f of this.fx) f.g.setAlpha(Math.max(0, (f.until - now) / f.total));
    this.fx = this.fx.filter((f) => { if (f.until > now) return true; f.g.destroy(); return false; });
  }

  /** the slow of Ventisca del Ocaso (bosses too: it is a slow, not a hold) */
  private slow(e: E) {
    e.slowUntil = Math.max(e.slowUntil, this.host.runTime() + NN.slowSec);
    this.charge(e); // his own slow: counted at once
  }
  /** the end of the ball's reach: a big snowflake that breaks into six shards */
  private burst(b: Ball<E>) {
    const m = this.noah() ?? null, r = NN.burstR(b.lv);
    this.proc('estallido');
    for (const e of this.host.enemies()) {
      if (e.dead) continue;
      const d = Math.hypot(e.pos.x - b.x, e.pos.y - 10 - b.y);
      if (d >= r + e.radius) continue;
      this.host.hit(e, b.dmg * NN.burst * (this.slowed(e) ? 1 + NN.vsSlowed : 1), (e.pos.x - b.x) / (d || 1) * 120, (e.pos.y - b.y) / (d || 1) * 120, 'hielo', m, true);
    }
    for (let k = 0; k < NN.shards; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 6, sp = 320;
      this.shards.push({ x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, left: NN.shardRange, dmg: b.dmg * NN.shard, hits: new Set(), g: this.host.scene.add.graphics().setDepth(AIR) });
    }
    this.flake(b.x, b.y, r, 480, TURQ, 1, ORANGE);
    this.host.shake(0.004, 140);
    sfx('sweep');
  }
  /** Pupilas de Escarcha's second wave: a band of ice that runs ahead and hits each rival once */
  private wave(ox: number, oy: number, ang: number, dmg: number) {
    const m = this.noah() ?? null, sc = this.host.scene, c = Math.cos(ang), s = Math.sin(ang), hit = new Set<E>();
    const g = sc.add.graphics({ x: ox, y: oy }).setDepth(AIR).setRotation(ang);
    g.fillStyle(TURQ, 0.35).fillRoundedRect(0, -NN.waveW / 2, 26, NN.waveW, 10).lineStyle(3, ICE, 0.9).strokeRoundedRect(0, -NN.waveW / 2, 26, NN.waveW, 10);
    sc.tweens.add({ targets: g, x: ox + c * NN.waveRange, y: oy + s * NN.waveRange, alpha: 0.2, duration: 420, onUpdate: () => {
      for (const e of this.host.enemies()) {
        if (e.dead || hit.has(e)) continue;
        const dx = e.pos.x - g.x, dy = e.pos.y - 10 - g.y, along = dx * c + dy * s, side = Math.abs(-dx * s + dy * c);
        if (along > -16 && along < 26 && side < NN.waveW / 2 + e.radius) { hit.add(e); this.host.hit(e, dmg, c * 140, s * 140, 'hielo', m, true); }
      }
    }, onComplete: () => g.destroy() });
    this.host.label(ox, oy - 40, tr('¡Onda de Escarcha!'), '#9be7ff');
    sfx('whoosh');
  }
  private nearest(x: number, y: number, range: number): E | null {
    let best: E | null = null, bd = range * range;
    for (const e of this.host.enemies()) {
      if (e.dead) continue;
      const d = (e.pos.x - x) ** 2 + (e.pos.y - 12 - y) ** 2;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  private flake(x: number, y: number, r: number, ms: number, color: number, alpha: number, centre?: number) {
    const g = this.host.scene.add.graphics({ x, y }).setDepth(AIR - 1);
    snowflake(g, 0, 0, r, color, alpha);
    if (centre !== undefined) g.fillStyle(centre, 0.95).fillCircle(0, 0, Math.max(3, r / 6));
    this.host.scene.tweens.add({ targets: g, rotation: 0.5, scale: 1.15, duration: ms });
    this.fx.push({ g, until: this.host.runTime() + ms / 1000, total: ms / 1000 });
  }
  /** the ball: ice with orange cracks, a turquoise and an orange trail */
  private drawBall(b: Ball<E>) {
    if (b.art) { b.art.setPosition(b.x, b.y); return; }
    const g = b.g.clear().setPosition(0, 0);
    for (const [k, col] of [[0, TURQ], [1, ORANGE]] as const) {
      for (let i = 1; i < b.trail.length; i++) {
        const p = b.trail[i - 1], q = b.trail[i], off = (k ? 3 : -3) * Math.sin(i * 0.9 + b.t * 14);
        g.lineStyle(3 - k, col, (i / b.trail.length) * 0.8).lineBetween(p.x, p.y + off, q.x, q.y + off);
      }
    }
    g.fillStyle(ICE, 1).fillCircle(b.x, b.y, 7).lineStyle(2, TURQ, 1).strokeCircle(b.x, b.y, 7);
    const r = b.t * 9;
    g.lineStyle(1.5, ORANGE, 1).lineBetween(b.x + Math.cos(r) * 2, b.y + Math.sin(r) * 2, b.x + Math.cos(r) * 6, b.y + Math.sin(r) * 6)
      .lineBetween(b.x + Math.cos(r + 2.2) * 1, b.y + Math.sin(r + 2.2) * 1, b.x + Math.cos(r + 2.6) * 6, b.y + Math.sin(r + 2.6) * 6);
  }
  /** the snowflake next to his portrait: how many points are lit */
  hud(): { id: number; charges: number; max: number } | null {
    const m = this.noah();
    return m && this.talented(m) ? { id: NOAH_ID, charges: this.charged.size, max: NN.maxCharges } : null;
  }
  state() { return { charges: this.charged.size, balls: this.balls.length, shards: this.shards.length, procs: { ...this.procs } }; }
  destroy() {
    for (const x of [...this.balls, ...this.shards, ...this.fx]) x.g.destroy();
    for (const b of this.balls) b.art?.destroy();
    this.balls = []; this.shards = []; this.fx = []; this.charged.clear(); this.lastHit.clear(); this.seen.clear();
  }
}
