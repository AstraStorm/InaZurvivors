/**
 * Navidad y Reyes: the five footballers' moves in a run, their talents, the Kings' chest with «Cabalgata de Oriente» and
 * Jude Relojero's clock (systems/reyes.ts has the numbers, game/fxReyes.ts the drawings). Like navidadEngine.ts, one
 * object per run that the arena feeds:
 *
 *   - `cast` fires one of the ten moves when its slot is ready (the arena keeps cooldowns, types and the auto attack);
 *   - `combined` replaces Robingo Baltasar's next shot with Cabalgata de Oriente once the chest has its three offerings;
 *   - `onCast` hears every field supertechnique really cast (one per launch): it lights the Kings' offerings and moves
 *     Jude's clock; `onTeamCast` the combined techniques (clock only);
 *   - `tick` moves its shots and keeps what they leave on the pitch: the Tió and its present, flowers and buds, Nathan's
 *     guards and golden lanes, the incense clouds and crooked crowns, the drops of myrrh, the golden shield, the Kings' play;
 *   - the arena asks it for the hit on the shared health (`absorb`), the captain's speed on a lane (`speedMult`) and the
 *     extra damage on a crowned rival (`crownHit`).
 *
 * Secondary shots (petals, shards, the Kings' first two touches) never trigger anything again and are no casts: neither
 * the chest nor the clock hear them.
 */
import Phaser from 'phaser';
import type { FxStyle } from './fx';
import { sfx } from './sfx';
import { tr } from '../i18n/i18n';
import { BALTASAR, GASPAR, KINGS, MELCHOR, RN, RT, RTAL } from '../systems/reyes';
import type { XEnemy, XMember, XStats } from './navidadEngine';
import { giftPickup } from './fxNavidad';
import {
  REYES_AIR, amberBreak, amberPlates, censerLand, chimeFlash, crownPlates, drawBud, drawCloud, drawCrookedCrown, drawDrop, drawFlower, drawGoldShield,
  drawLane, drawPresent, drawShot, drawTrunk, feint, goldPassLines, goldenStep, heelSpiral, honeyStep, incenseCurl, kingStepFx, offeringLit, petalBurst,
  rootBloom, tempTio, troncPlant, wallPass, type RShotKind,
  kingScene,
} from './fxReyes';

export type { XEnemy as REnemy, XMember as RMember };
/** Jude Relojero on the bench (data/coaches.ts passive «campanadas») */
export interface ReyesCoach { marks: number; cut: number }

export interface ReyesHost<E extends XEnemy, M extends XMember> {
  scene: Phaser.Scene;
  runTime(): number;
  enemies(): readonly E[];
  /** the footballers on the pitch (never the bench, never an Aura) */
  members(): readonly M[];
  captain(): { x: number; y: number };
  forward(): { x: number; y: number };
  hp(): number; maxHp(): number;
  heal(amount: number): void;
  hit(e: E, dmg: number, kx: number, ky: number, style: FxStyle, by: M | null, secondary: boolean): void;
  /** the rivals' balls in flight (life 0 removes one) */
  shots(): { x: number; y: number; life: number }[];
  techLevel(m: M, techId: number): number;
  /** the field slots of `m` still recharging (ms left); `cut` takes `ms` off one of them */
  recharging(m: M): { techId: number; left: number }[];
  cut(m: M, techId: number, ms: number): void;
  /** Jude's chime: every field slot of the team still recharging loses `share` of what it has left */
  cutAll(share: number): void;
  label(x: number, y: number, text: string, color: string): void;
  ring(x: number, y: number, r: number, color: number, ms: number, w?: number): void;
  shake(intensity: number, ms: number): void;
}

interface Shot<E, M> {
  kind: RShotKind; owner: M | null; x: number; y: number; vx: number; vy: number; speed: number; life: number; dmg: number; pierce: number;
  hits: Set<E>; g: Phaser.GameObjects.Graphics; t: number; lv: number; style: FxStyle; secondary: boolean;
  /** Cometa de Pascua: its petals (Segunda floración counts one kill a comet) */
  comet?: { bud: boolean };
  /** Ámbar imperial: shards it will break into, drops collected */
  shards?: number; lit?: number;
  /** Asistencia: who receives it, whether it drags the cloud */
  to?: M; drag?: boolean;
  /** Cabalgata de Oriente's volley: the shell burst once */
  burst?: boolean;
  /** a lobbed shot (the censer): from, to, how long */
  lob?: { fx: number; fy: number; tx: number; ty: number; ms: number };
}
interface Ground { x: number; y: number; until: number; total: number; g: Phaser.GameObjects.Graphics }
interface Trunk extends Ground { owner: M0; ang: number; side: number; stops: number; dmg: number; caught: Set<unknown>; ribbons: Set<unknown>; bump: number; talent: number }
type M0 = XMember;
interface Lane extends Ground { owner: M0; dx: number; dy: number; entered: boolean; used: boolean }
interface Cloud extends Ground { owner: M0; r: number; inside: Set<unknown>; marked: boolean }
interface Play<M> { t: number; owner: M; dmg: number; lv: number; a: { x: number; y: number }; b: { x: number; y: number }; c: { x: number; y: number }; dir: number; hit: Set<unknown>; g: Phaser.GameObjects.Graphics; stage: number }

const TALENT_K = (lv: number) => 1 + Math.max(0, lv - 1) * 0.25; // talents.ts talentScale
const segDist = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L2));
  return { d: Math.hypot(px - x1 - dx * u, py - y1 - dy * u), u };
};

export class ReyesEngine<E extends XEnemy, M extends XMember> {
  private shots: Shot<E, M>[] = [];
  private trunks = new Map<M, Trunk>();
  private presents: (Ground & { heal: number; ribbons: number })[] = [];
  private flowers: (Ground & { owner: M })[] = [];
  private buds: { owner: M; x: number; y: number; comet: Shot<E, M>; born: number; g: Phaser.GameObjects.Graphics }[] = [];
  private guards = new Map<M, { until: number; dmg: number }>();
  private lanes = new Map<M, Lane>();
  private clouds = new Map<M, Cloud>();
  private crowns = new Map<E, { until: number; k: number; g: Phaser.GameObjects.Graphics }>();
  private drops: (Ground & { owner: M; born: number })[] = [];
  private shield: { hp: number; max: number; until: number; g: Phaser.GameObjects.Graphics } | null = null;
  private onLane = false;
  /** the Kings' chest: who has lit his offering (ids) */
  private chest = new Set<number>();
  /** the next onCast is Cabalgata de Oriente's own: it lights nothing */
  private skipOffer = false;
  private play: Play<M> | null = null;
  /** Jude's clock */
  private marks = 0;
  private chimeAt = -99;
  /** procs this run, for the QA and the bug reports */
  readonly procs: Record<string, number> = {};
  readonly hitsBy: Record<string, number> = {};

  constructor(private host: ReyesHost<E, M>, private coach: ReyesCoach | null) {}

  private proc(id: string) { this.procs[id] = (this.procs[id] ?? 0) + 1; }
  private has(m: M0, talent: number) { return m.entry.techniques.some((t) => t.id === talent); }
  private talentK(m: M, talent: number) { return TALENT_K(this.host.techLevel(m, talent)); }
  private nearest(x: number, y: number, range: number, skip?: Set<E>): E | null {
    let best: E | null = null, bd = range * range;
    for (const e of this.host.enemies()) {
      if (e.dead || skip?.has(e)) continue;
      const d = (e.pos.x - x) ** 2 + (e.pos.y - 12 - y) ** 2;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  /** the rival with the most others round it, among those within `range` */
  private densest(x: number, y: number, range: number): E | null {
    let best: E | null = null, bestN = -1;
    for (const e of this.host.enemies()) {
      if (e.dead || Math.hypot(e.pos.x - x, e.pos.y - y) > range) continue;
      let n = 0;
      for (const o of this.host.enemies()) if (!o.dead && Math.abs(o.pos.x - e.pos.x) < 50 && Math.abs(o.pos.y - e.pos.y) < 50) n++;
      if (n > bestN) { bestN = n; best = e; }
    }
    return best;
  }
  private ground(x: number, y: number, sec: number, depth: number): Ground {
    return { x, y, until: this.host.runTime() + sec, total: sec, g: this.host.scene.add.graphics({ x, y }).setDepth(depth) };
  }
  private shoot(kind: RShotKind, owner: M | null, x: number, y: number, ang: number, speed: number, dmg: number, lv: number, style: FxStyle, o: Partial<Shot<E, M>> = {}) {
    const g = this.host.scene.add.graphics({ x, y }).setDepth(REYES_AIR);
    const s: Shot<E, M> = { kind, owner, x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, speed, life: 1.6, dmg, pierce: 0, hits: new Set(), g, t: 0, lv, style, secondary: false, ...o };
    this.shots.push(s);
    return s;
  }
  /** hold a rival still; bosses only slow down (the arena's rule for webs and freezes) */
  private hold(e: E, sec: number) {
    const now = this.host.runTime();
    if (e.kind === 'boss') e.slowUntil = Math.max(e.slowUntil, now + RN.bossSlowSec);
    else e.webUntil = Math.max(e.webUntil ?? 0, now + sec);
  }
  private addShield(amount: number, sec: number) {
    const now = this.host.runTime();
    if (this.shield) { this.shield.hp = Math.max(this.shield.hp, amount); this.shield.max = Math.max(this.shield.max, amount); this.shield.until = now + sec; return; }
    this.shield = { hp: amount, max: amount, until: now + sec, g: this.host.scene.add.graphics().setDepth(REYES_AIR - 1) };
  }
  private addFlower(m: M, x: number, y: number) {
    const mine = this.flowers.filter((f) => f.owner === m);
    if (mine.length >= RN.flowerMax) { mine[0].g.destroy(); this.flowers.splice(this.flowers.indexOf(mine[0]), 1); }
    this.flowers.push({ ...this.ground(x, y, RN.flowerSec, y), owner: m });
  }
  private addDrop(m: M, x: number, y: number) {
    const mine = this.drops.filter((d) => d.owner === m);
    if (mine.length >= RN.dropMax) { mine[0].g.destroy(); this.drops.splice(this.drops.indexOf(mine[0]), 1); }
    this.drops.push({ ...this.ground(x, y, RN.dropSec, y - 2), owner: m, born: this.host.runTime() });
  }
  /** a Tió that goes away leaves its present (El último regalo) */
  private endTrunk(m: M, tr: Trunk) {
    tr.g.destroy();
    this.trunks.delete(m);
    if (tr.ribbons.size && this.has(m, RTAL.ultimRegal)) {
      this.presents.push({ ...this.ground(tr.x, tr.y, RN.regalSec, tr.y), heal: RN.ribbonHeal(tr.talent) * tr.ribbons.size, ribbons: tr.ribbons.size });
      this.proc('regal');
    }
  }

  // ------------------------------------------------------------- the Kings
  /** the three Kings' variants on the pitch at once (their bases, the bench and Auras don't count) */
  trio(): boolean {
    const ids = this.host.members().map((m) => m.entry.id);
    return KINGS.every((id) => ids.includes(id));
  }
  /** Robingo Baltasar's shot becomes Cabalgata de Oriente */
  wantsCombined(m: M, techType: string): boolean {
    return m.entry.id === BALTASAR && techType === 'tiro' && this.chest.size === 3 && this.trio();
  }
  /** Cabalgata de Oriente: one launch, one ball, three touches in about 1.5 s; null with nobody in reach (the chest waits) */
  combined(m: M, s: XStats, lv: number, cooldownMs: number): number | null {
    const h = this.host, c = { x: m.f.x, y: m.f.y - 10 };
    const target = this.nearest(c.x, c.y, 300);
    if (!target) return null;
    const ms = h.members(), nathan = ms.find((x) => x.entry.id === MELCHOR)!, caleb = ms.find((x) => x.entry.id === GASPAR)!;
    this.chest.clear(); // the three offerings, once, when the play starts
    this.skipOffer = true;
    this.proc('cabalgata');
    const dir = Math.atan2(target.pos.y - 12 - c.y, target.pos.x - c.x);
    this.play = { t: 0, owner: m, dmg: s.damage, lv, a: { x: nathan.f.x, y: nathan.f.y - 8 }, b: { x: caleb.f.x, y: caleb.f.y - 8 }, c, dir, hit: new Set(), stage: 0,
      g: h.scene.add.graphics().setDepth(REYES_AIR) };
    goldPassLines(h.scene, this.play.a.x, this.play.a.y, this.play.b.x, this.play.b.y, RN.cabalgataMs[0]);
    nathan.f.hop(h.scene, 8, 260);
    kingScene(h.scene, 'oriente', m.f.x, m.f.y, lv);
    h.label(c.x, c.y - 46, tr('¡Cabalgata de Oriente!'), '#ffcf3a');
    sfx('kick');
    return cooldownMs; // the usual cooldown of the shot it replaces
  }
  private tickPlay(s: number) {
    const p = this.play!, h = this.host, sc = h.scene, [t1, t2] = RN.cabalgataMs, now = h.runTime();
    p.t += s * 1000;
    const ms = h.members(), caleb = ms.find((x) => x.entry.id === GASPAR);
    let bx: number, by: number;
    if (p.t < t1) { // ORO: Nathan's low pass from the wing pushes the rivals on its way aside
      const k = p.t / t1; bx = p.a.x + (p.b.x - p.a.x) * k; by = p.a.y + (p.b.y - p.a.y) * k;
      const ang = Math.atan2(p.b.y - p.a.y, p.b.x - p.a.x);
      for (const e of h.enemies()) {
        if (e.dead || p.hit.has(e) || Math.hypot(e.pos.x - bx, e.pos.y - 12 - by) > e.radius + 14) continue;
        p.hit.add(e);
        const side = Math.sign(-(e.pos.x - bx) * Math.sin(ang) + (e.pos.y - 12 - by) * Math.cos(ang)) || 1;
        h.hit(e, p.dmg * RN.passHit, -Math.sin(ang) * side * 160, Math.cos(ang) * side * 160, 'rayo', p.owner, true);
      }
    } else if (p.t < t1 + t2) { // INCIENSO: Caleb's heel, inside a violet spiral that draws the group to the shooting point
      if (p.stage === 0) { p.stage = 1; heelSpiral(sc, p.b.x, p.b.y, t2); caleb?.f.hop(sc, 6, 220); }
      const k = (p.t - t1) / t2; bx = p.b.x + (p.c.x - p.b.x) * k; by = p.b.y + (p.c.y - p.b.y) * k;
      const px = p.c.x + Math.cos(p.dir) * 40, py = p.c.y + Math.sin(p.dir) * 40;
      for (const e of h.enemies()) {
        if (e.dead || e.kind === 'boss') continue;
        const d = Math.hypot(e.pos.x - px, e.pos.y - 12 - py);
        if (d > 110 || d < 8) continue;
        e.knockX += (px - e.pos.x) / d * 9; e.knockY += (py - e.pos.y + 12) / d * 9;
        e.slowUntil = Math.max(e.slowUntil, now + 0.3);
      }
    } else { // MIRRA: chest control, three amber plates, the volley: the main damage, then the resin bursts and it goes on
      if (p.stage === 1) { p.stage = 2; amberPlates(sc, p.c.x, p.c.y + 8, 160); p.owner.f.hop(sc, 6, 180); }
      bx = p.c.x; by = p.c.y;
      if (p.t >= t1 + t2 + 120) {
        this.shoot('cabalgata', p.owner, p.c.x, p.c.y, p.dir, 420, p.dmg * RN.volley, p.lv, 'fuego', { pierce: 99, life: 0.62, burst: false });
        h.shake(0.006, 160);
        sfx('boom');
        p.g.destroy(); this.play = null;
        return;
      }
    }
    p.g.setPosition(bx, by).clear();
    drawShot(p.g, 'cabalgata', p.dir, p.t / 1000, p.lv);
  }

  // ------------------------------------------------------------- casts
  /** the cooldown (ms) after a cast, or null when there was nothing to aim at (the arena retries soon) */
  cast(m: M, techId: number, s: XStats, lv: number, cooldownMs: number, ox: number, oy: number): number | null {
    const h = this.host, now = h.runTime(), sc = h.scene;
    switch (techId) {
      case RT.tronc: { // a Tió in front of the captain: it stops the first rivals that run into it and sets them aside
        const c = h.captain(), fw = h.forward(), x = c.x + fw.x * 34, y = c.y + fw.y * 34;
        const old = this.trunks.get(m);
        if (old) this.endTrunk(m, old);
        const near = this.nearest(x, y, 160), ang = Math.atan2(fw.y, fw.x);
        const side = near ? Math.sign(-(near.pos.x - x) * fw.y + (near.pos.y - y) * fw.x) || 1 : 1; // to the side they already come from
        this.trunks.set(m, { ...this.ground(x, y, RN.troncSec(lv), y), owner: m, ang, side, stops: RN.troncStops(lv), dmg: s.damage * 0.4, caught: new Set(), ribbons: new Set(), bump: 0,
          talent: this.has(m, RTAL.ultimRegal) ? this.talentK(m, RTAL.ultimRegal) : 1 });
        troncPlant(sc, x, y);
        m.f.hop(sc, 6, 200);
        sfx('boom');
        return cooldownMs;
      }
      case RT.cagaTio: { // the ball against the trunk: three presents in a fan clear the way
        const target = this.nearest(ox, oy, 240);
        if (!target) return null;
        const tr = this.trunks.get(m), fromTrunk = !!tr && Math.hypot(tr.x - m.f.x, tr.y - m.f.y) <= RN.cagaReach;
        const x = fromTrunk ? tr!.x : m.f.x + 14, y = fromTrunk ? tr!.y - 8 : m.f.y - 8;
        if (fromTrunk) { tr!.bump = 1; this.proc('cagaTronco'); } else tempTio(sc, x, y + 8); // the short-lived one heals nothing
        const ang = Math.atan2(target.pos.y - 12 - y, target.pos.x - x);
        for (const d of [-RN.cagaFan, 0, RN.cagaFan]) this.shoot('paquete', m, x, y, ang + d, s.speed * 1.1, s.damage * 0.7, lv, 'tierra', { life: 1 });
        sfx('kick');
        return cooldownMs;
      }
      case RT.raiz: { // roots hold a group for a moment and leave a poinsettia
        const first = this.nearest(ox, oy, 220);
        if (!first) return null;
        const best = this.densest(ox, oy, 220) ?? first, x = best.pos.x, y = best.pos.y - 10, r = RN.raizR(lv);
        rootBloom(sc, x, y, r);
        for (const e of h.enemies()) {
          if (e.dead || Math.hypot(e.pos.x - x, (e.pos.y - 10 - y) * 1.3) >= r + e.radius) continue;
          this.hold(e, RN.raizHold(lv));
          h.hit(e, s.damage * 0.5, 0, 0, 'bosque', m, false);
        }
        this.addFlower(m, x, y + 10);
        sfx('whoosh');
        return cooldownMs;
      }
      case RT.cometa: { // through several rivals; the AI prefers a line that crosses one of his flowers and still reaches someone
        const mine = this.flowers.filter((f) => f.owner === m);
        let target: E | null = null, bd = Infinity;
        for (const e of h.enemies()) {
          const d = Math.hypot(e.pos.x - ox, e.pos.y - 12 - oy);
          if (e.dead || d > 280) continue;
          const crosses = mine.some((f) => { const q = segDist(f.x, f.y - 6, ox, oy, e.pos.x, e.pos.y - 12); return q.d < 20 && q.u > 0 && q.u < 1; });
          const score = d - (crosses ? 10000 : 0);
          if (score < bd) { bd = score; target = e; }
        }
        if (!target) return null;
        const ang = Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox);
        kingScene(sc, 'florece', m.f.x, m.f.y, lv);
        this.shoot('cometa', m, ox, oy, ang, s.speed * 1.5, s.damage * 1.15, lv, 'fuego', { pierce: RN.cometPierce(lv), life: 1.4, comet: { bud: false } });
        sfx('kick');
        return cooldownMs;
      }
      case RT.guardia: { // Nathan steps in front of what is coming at the captain: one intervention a cast
        const c = h.captain();
        const threat = h.shots().some((b) => b.life > 0 && Math.hypot(b.x - c.x, b.y - c.y) < RN.guardReach)
          || h.enemies().some((e) => !e.dead && Math.hypot(e.pos.x - c.x, e.pos.y - c.y) < RN.guardReach);
        if (!threat) return null;
        this.guards.set(m, { until: now + RN.guardWait, dmg: s.damage * 0.6 });
        m.f.hop(sc, 8, 220);
        sfx('whoosh');
        return cooldownMs;
      }
      case RT.cabalgata: { // a burst into free space; the lane left behind speeds up the captain. No damage (a dribble)
        const fw = h.forward(), len = RN.laneLen(lv), x = m.f.x, y = m.f.y + 2;
        let best = Math.atan2(fw.y, fw.x), bestScore = Infinity;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4, dx = Math.cos(a), dy = Math.sin(a);
          let n = 0;
          for (const e of h.enemies()) {
            if (e.dead) continue;
            const q = segDist(e.pos.x, e.pos.y, x, y, x + dx * len, y + dy * len);
            if (q.d < 34) n++;
          }
          const score = n - (dx * fw.x + dy * fw.y) * 0.6;
          if (score < bestScore) { bestScore = score; best = a; }
        }
        this.lanes.get(m)?.g.destroy();
        this.lanes.set(m, { ...this.ground(x, y, RN.laneSec(lv), -9580), owner: m, dx: Math.cos(best) * len, dy: Math.sin(best) * len, entered: false, used: false });
        goldenStep(sc, x, y);
        m.f.hop(sc, 8, 260);
        sfx('whoosh');
        return cooldownMs;
      }
      case RT.incensario: { // a lobbed censer on the thickest group: the cloud slows whoever is inside
        const first = this.nearest(ox, oy, 220);
        if (!first) return null;
        const best = this.densest(ox, oy, 220) ?? first;
        const sh = this.shoot('incensario', m, ox, oy, 0, 0, s.damage * 0.5, lv, 'sombra', { life: 2, lob: { fx: ox, fy: oy, tx: best.pos.x, ty: best.pos.y - 10, ms: 420 } });
        sh.vx = best.pos.x - ox; sh.vy = best.pos.y - 10 - oy;
        sfx('whoosh');
        return cooldownMs;
      }
      case RT.asistencia: { // a feint and an outside pass to a team mate; alone, a wall pass of his own. No damage
        const side = Math.random() < 0.5 ? -1 : 1;
        feint(sc, m.f.x, m.f.y, side);
        const mates = h.members().filter((x) => x !== m);
        if (!mates.length) { // autopared: the head start goes to another of his own actives still recharging
          wallPass(sc, m.f.x, m.f.y, Math.atan2(h.forward().y, h.forward().x));
          const other = h.recharging(m).filter((r) => r.techId !== RT.asistencia).sort((a, b) => a.left - b.left)[0];
          if (other) h.cut(m, other.techId, RN.assist(lv));
          this.proc('autopared');
          sfx('kick');
          return cooldownMs;
        }
        const to = mates.reduce((a, b) => (Math.hypot(b.f.x - m.f.x, b.f.y - m.f.y) < Math.hypot(a.f.x - m.f.x, a.f.y - m.f.y) ? b : a));
        const cl = this.clouds.get(m);
        const drag = !!cl && segDist(cl.x, cl.y, m.f.x, m.f.y - 6, to.f.x, to.f.y - 6).d < cl.r;
        const ang = Math.atan2(to.f.y - m.f.y, to.f.x - m.f.x) + side * 0.5; // from the outside of the boot: it curls in
        this.shoot('pase', m, m.f.x, m.f.y - 6, ang, 320, 0, lv, 'sombra', { to, drag, life: 1.6 });
        sfx('kick');
        return cooldownMs;
      }
      case RT.ginga: { // two changes of direction with the ball; every footing leaves a drop of myrrh. No damage
        const step = (k: number) => { if (!sc.sys.isActive()) return; const x = m.f.x + (k ? 9 : -9), y = m.f.y + 2; this.addDrop(m, x, y); honeyStep(sc, x, y); m.f.hop(sc, 7, 200); };
        step(0);
        sc.time.delayedCall(220, () => step(1));
        sfx('whoosh');
        return cooldownMs;
      }
      case RT.ambar: { // the first rival breaks the resin into shards; with Ofrenda de mirra the AI prefers a line through his drops
        const mine = this.has(m, RTAL.mirra) ? this.drops.filter((d) => d.owner === m) : [];
        let target: E | null = null, bd = Infinity;
        for (const e of h.enemies()) {
          const d = Math.hypot(e.pos.x - ox, e.pos.y - 12 - oy);
          if (e.dead || d > 260) continue;
          const crossed = mine.filter((dr) => { const q = segDist(dr.x, dr.y, ox, oy, e.pos.x, e.pos.y - 12); return q.d < 16 && q.u > 0 && q.u < 1; }).length;
          const score = d - crossed * 10000;
          if (score < bd) { bd = score; target = e; }
        }
        if (!target) return null;
        kingScene(sc, 'trono', m.f.x, m.f.y, lv);
        this.shoot('ambar', m, ox, oy, Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox), s.speed * 1.25, s.damage * 1.3, lv, 'fuego', { life: 1.4, shards: RN.shards, lit: 0 });
        sfx('kick');
        return cooldownMs;
      }
    }
    return null;
  }

  /** a field supertechnique really cast by `m` (one per launch: never its petals, shards or touches) */
  onCast(m: M, techType: string) {
    if (this.skipOffer) this.skipOffer = false; // Cabalgata de Oriente's own cast lights nothing
    else if (techType !== 'talento' && (KINGS as readonly number[]).includes(m.entry.id) && this.trio() && !this.chest.has(m.entry.id)) {
      this.chest.add(m.entry.id);
      this.proc('ofrenda');
      offeringLit(this.host.scene, m.f.x, m.f.y, KINGS.indexOf(m.entry.id as typeof KINGS[number]) as 0 | 1 | 2);
      if (this.chest.size === 3) { const c = this.host.captain(); this.host.label(c.x, c.y - 52, tr('¡Cofre de los Reyes lleno!'), '#ffcf3a'); sfx('powerup'); }
    }
    this.tickClock();
  }
  /** a combined technique of the team: one more mark */
  onTeamCast() { this.tickClock(); }
  /** La duodécima campanada: one mark a launch; at twelve, the chime (it adds no mark itself) */
  private tickClock() {
    const c = this.coach;
    if (!c) return;
    this.marks++;
    if (this.marks < c.marks) return;
    this.marks = 0;
    this.chimeAt = this.host.runTime();
    this.host.cutAll(c.cut);
    this.proc('campanada');
    const cap = this.host.captain();
    chimeFlash(this.host.scene, cap.x, cap.y);
    this.host.label(cap.x, cap.y - 60, tr('¡La duodécima campanada!'), '#ffcf3a');
    sfx('evolve');
  }

  private onHit(sh: Shot<E, M>, e: E): boolean {
    const h = this.host, m = sh.owner, ang = Math.atan2(sh.vy, sh.vx);
    this.hitsBy[sh.kind] = (this.hitsBy[sh.kind] ?? 0) + 1;
    switch (sh.kind) {
      case 'paquete': { // pushes hard and the small burst opens the space round it
        h.hit(e, sh.dmg, Math.cos(ang) * RN.cagaPush, Math.sin(ang) * RN.cagaPush, 'tierra', m, false);
        for (const o of h.enemies()) {
          if (o === e || o.dead || o.kind === 'boss') continue;
          const d = Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y);
          if (d < RN.cagaBlast + o.radius) { o.knockX += (o.pos.x - e.pos.x) / (d || 1) * 90; o.knockY += (o.pos.y - e.pos.y) / (d || 1) * 90; }
        }
        return true;
      }
      case 'cometa':
        h.hit(e, sh.dmg, Math.cos(ang) * 50, Math.sin(ang) * 50, 'fuego', m, false);
        return sh.hits.size > sh.pierce;
      case 'petalo': {
        h.hit(e, sh.dmg, Math.cos(ang) * 20, Math.sin(ang) * 20, 'fuego', m, true);
        const comet = sh.comet!;
        if (e.dead && m && !comet.bud && this.has(m, RTAL.floracion)) { // Segunda floración: the first kill of a comet's petals
          comet.bud = true;
          this.proc('capullo');
          const parent = this.shots.find((x) => x.comet === comet && x.kind === 'cometa');
          this.buds.push({ owner: m, x: e.pos.x, y: e.pos.y, comet: parent ?? sh, born: h.runTime(), g: h.scene.add.graphics({ x: e.pos.x, y: e.pos.y }).setDepth(e.pos.y) });
        }
        return true;
      }
      case 'ambar': {
        h.hit(e, sh.dmg, Math.cos(ang) * 60, Math.sin(ang) * 60, 'fuego', m, false);
        const n = Math.min(RN.shardMax, sh.shards ?? RN.shards);
        amberBreak(h.scene, e.pos.x, e.pos.y - 12, ang);
        for (let i = 0; i < n; i++) {
          const sp = this.shoot('esquirla', m, e.pos.x, e.pos.y - 12, ang + (i - (n - 1) / 2) * 0.28, sh.speed * 0.9, sh.dmg * RN.shard, sh.lv, 'fuego', { life: 0.6, secondary: true });
          sp.hits.add(e);
        }
        sfx('boom');
        return true;
      }
      case 'esquirla':
        h.hit(e, sh.dmg, Math.cos(ang) * 25, Math.sin(ang) * 25, 'fuego', m, true);
        return true;
      case 'cabalgata': { // the volley goes on straight; the resin bursts once into three shards
        h.hit(e, sh.dmg, Math.cos(ang) * 120, Math.sin(ang) * 120, 'fuego', m, false);
        if (!sh.burst) {
          sh.burst = true;
          amberBreak(h.scene, e.pos.x, e.pos.y - 12, ang);
          for (let i = 0; i < RN.shards; i++) {
            const sp = this.shoot('esquirla', m, e.pos.x, e.pos.y - 12, ang + (i - 1) * 0.45, sh.speed * 0.8, sh.dmg / RN.volley * RN.cabShard, sh.lv, 'fuego', { life: 0.5, secondary: true });
            sp.hits.add(e);
          }
        }
        return false;
      }
      default:
        return true;
    }
  }

  tick(dt: number) {
    const h = this.host, now = h.runTime(), s = dt / 1000, cap = h.captain();
    // ---- the chest: gone with the trio
    if (this.chest.size && !this.trio()) this.chest.clear();
    if (this.play) this.tickPlay(s);
    // ---- shots
    for (const sh of this.shots) {
      sh.t += s; sh.life -= s;
      if (sh.lob) { // the censer's arc
        const k = Math.min(1, (sh.t * 1000) / sh.lob.ms);
        sh.x = sh.lob.fx + (sh.lob.tx - sh.lob.fx) * k; sh.y = sh.lob.fy + (sh.lob.ty - sh.lob.fy) * k - Math.sin(k * Math.PI) * 40;
        if (k >= 1) { this.landCenser(sh); sh.life = 0; }
      } else if (sh.kind === 'pase') { // it curls towards the receiver
        const to = sh.to!, tx = to.f.x, ty = to.f.y - 6, d = Math.hypot(tx - sh.x, ty - sh.y);
        const want = Math.atan2(ty - sh.y, tx - sh.x), cur = Math.atan2(sh.vy, sh.vx), turn = Phaser.Math.Angle.Wrap(want - cur);
        const a = cur + Math.max(-6 * s, Math.min(6 * s, turn)) * (1 + sh.t * 4);
        sh.vx = Math.cos(a) * sh.speed; sh.vy = Math.sin(a) * sh.speed;
        sh.x += sh.vx * s; sh.y += sh.vy * s;
        const cl = sh.owner ? this.clouds.get(sh.owner) : undefined;
        if (d < 12 || sh.life <= 0) { this.receive(sh); sh.life = 0; }
        else if (sh.drag && cl) { cl.x += (sh.x - cl.x) * Math.min(1, s * 8); cl.y += (sh.y - cl.y) * Math.min(1, s * 8); }
      } else {
        sh.x += sh.vx * s; sh.y += sh.vy * s;
        if (sh.kind === 'cometa' && sh.owner) for (const f of this.flowers) { // crossing a flower of his: five petals
          if (f.owner !== sh.owner || f.until <= now || Math.hypot(f.x - sh.x, f.y - 6 - sh.y) > 16) continue;
          f.until = 0;
          this.proc('flor');
          petalBurst(h.scene, f.x, f.y - 4);
          for (let i = 0; i < RN.petals; i++) this.shoot('petalo', sh.owner, f.x, f.y - 6, (i * Math.PI * 2) / RN.petals + sh.t, sh.speed * 0.8, sh.dmg * RN.petal, sh.lv, 'fuego', { life: 0.6, secondary: true, comet: sh.comet });
        }
        if (sh.kind === 'ambar' && sh.owner && this.has(sh.owner, RTAL.mirra)) for (const d of this.drops) { // Ofrenda de mirra
          if (d.owner !== sh.owner || d.until <= now || Math.hypot(d.x - sh.x, d.y - 4 - sh.y) > 14 || (sh.shards ?? 0) >= RN.shardMax) continue;
          d.until = 0;
          sh.shards = (sh.shards ?? RN.shards) + 1; sh.lit = (sh.lit ?? 0) + 1;
          this.proc('mirra');
        }
        for (const e of h.enemies()) {
          if (e.dead || sh.hits.has(e) || sh.life <= 0) continue;
          if (Math.hypot(e.pos.x - sh.x, e.pos.y - 12 - sh.y) > e.radius + 7) continue;
          sh.hits.add(e);
          if (this.onHit(sh, e)) { sh.life = 0; break; }
        }
      }
      if (sh.life > 0) { sh.g.setPosition(sh.x, sh.y).clear(); drawShot(sh.g, sh.kind, Math.atan2(sh.vy, sh.vx), sh.t, sh.lv, sh.lit ?? 0); }
    }
    this.shots = this.shots.filter((sh) => { if (sh.life > 0) return true; sh.g.destroy(); return false; });
    // ---- the Tió: the first rivals that bump into it are stopped and set aside; each distinct one ties a ribbon
    for (const [m, tr] of this.trunks) {
      if (tr.until <= now) { this.endTrunk(m, tr); continue; }
      tr.bump = Math.max(0, tr.bump - s * 3);
      const px = -Math.sin(tr.ang) * tr.side, py = Math.cos(tr.ang) * tr.side;
      for (const e of h.enemies()) {
        if (e.dead || Math.hypot(e.pos.x - tr.x, e.pos.y - 6 - tr.y) > RN.troncR + e.radius) continue;
        if (!tr.caught.has(e)) {
          if (tr.caught.size >= tr.stops) continue; // the rest go round it
          tr.caught.add(e); tr.bump = 1;
          h.hit(e, tr.dmg, 0, 0, 'tierra', m, false);
          if (tr.ribbons.size < RN.ribbons && this.has(m, RTAL.ultimRegal)) { tr.ribbons.add(e); this.proc('lazada'); }
        }
        e.slowUntil = Math.max(e.slowUntil, now + 0.5);
        if (e.kind !== 'boss') { e.knockX += (px * 120 - Math.cos(tr.ang) * 40) * s * 10; e.knockY += (py * 120 - Math.sin(tr.ang) * 40) * s * 10; }
      }
      tr.g.setDepth(tr.y).clear(); drawTrunk(tr.g, (tr.until - now) / tr.total, now, tr.bump, tr.ribbons.size);
    }
    // ---- the present of El último regalo: the captain picks it up
    for (const p of this.presents) {
      if (p.until <= now) continue;
      p.g.clear(); drawPresent(p.g, (p.until - now) / p.total, now, p.ribbons);
      if (Math.hypot(cap.x - p.x, cap.y - p.y) > 22) continue;
      h.heal(h.maxHp() * p.heal);
      giftPickup(h.scene, p.x, p.y - 8, false);
      this.proc('regalo');
      sfx('evolve');
      p.until = 0;
    }
    this.presents = this.presents.filter((p) => { if (p.until > now) return true; p.g.destroy(); return false; });
    // ---- flowers and buds (a bud opens once its comet has ended)
    for (const f of this.flowers) if (f.until > now) { f.g.clear(); drawFlower(f.g, (f.until - now) / f.total, now); }
    this.flowers = this.flowers.filter((f) => { if (f.until > now) return true; f.g.destroy(); return false; });
    for (const b of this.buds) {
      b.g.clear(); drawBud(b.g, now);
      if (b.comet.life > 0 && this.shots.includes(b.comet) || now - b.born < 0.5) continue;
      this.addFlower(b.owner, b.x, b.y);
      this.proc('floracion');
      b.born = -1;
    }
    this.buds = this.buds.filter((b) => { if (b.born >= 0) return true; b.g.destroy(); return false; });
    // ---- Nathan's guards: the first ball or rival that reaches the captain
    for (const [m, gd] of this.guards) {
      if (gd.until <= now) { this.guards.delete(m); continue; }
      const ball = h.shots().find((b) => b.life > 0 && Math.hypot(b.x - cap.x, b.y - (cap.y - 8)) < 60);
      if (ball) {
        crownPlates(h.scene, ball.x, ball.y, Math.atan2(ball.y - cap.y, ball.x - cap.x));
        ball.life = 0;
        this.proc('corta');
        this.guards.delete(m);
        continue;
      }
      const e = h.enemies().find((x) => !x.dead && Math.hypot(x.pos.x - cap.x, x.pos.y - cap.y) < 34 + x.radius);
      if (e) {
        const d = Math.hypot(e.pos.x - cap.x, e.pos.y - cap.y) || 1;
        crownPlates(h.scene, (e.pos.x + cap.x) / 2, (e.pos.y + cap.y) / 2 - 10, Math.atan2(e.pos.y - cap.y, e.pos.x - cap.x));
        h.hit(e, gd.dmg, (e.pos.x - cap.x) / d * RN.guardPush, (e.pos.y - cap.y) / d * RN.guardPush, 'rayo', m, false);
        this.proc('aparta');
        this.guards.delete(m);
      }
    }
    // ---- golden lanes: the captain is faster on one; run end to end with Paso de rey, a shield
    this.onLane = false;
    for (const [m, ln] of this.lanes) {
      if (ln.until <= now) { ln.g.destroy(); this.lanes.delete(m); continue; }
      ln.g.clear(); drawLane(ln.g, ln.dx, ln.dy, RN.laneW, (ln.until - now) / ln.total, now);
      const q = segDist(cap.x, cap.y + 2, ln.x, ln.y, ln.x + ln.dx, ln.y + ln.dy), on = q.d < RN.laneW + 8;
      if (on) this.onLane = true;
      if (ln.used || !this.has(m, RTAL.pasoRey)) continue;
      if (!on) ln.entered = false;
      else if (q.u < 0.3) ln.entered = true;
      else if (ln.entered && q.u > 0.92) {
        ln.used = true;
        this.addShield(h.maxHp() * RN.kingStep(this.talentK(m, RTAL.pasoRey)), RN.kingStepSec);
        kingStepFx(h.scene, cap.x, cap.y);
        this.proc('pasoRey');
      }
    }
    // ---- incense clouds: slowed inside; the first to walk out is crowned (Juego sucio de Gaspar)
    for (const [m, cl] of this.clouds) {
      if (cl.until <= now) { cl.g.destroy(); this.clouds.delete(m); continue; }
      cl.g.setPosition(cl.x, cl.y).clear(); drawCloud(cl.g, cl.r, (cl.until - now) / cl.total, now);
      for (const e of h.enemies()) {
        if (e.dead) { cl.inside.delete(e); continue; }
        const inside = Math.hypot(e.pos.x - cl.x, (e.pos.y - 6 - cl.y) * 1.6) < cl.r;
        if (inside) { cl.inside.add(e); e.slowUntil = Math.max(e.slowUntil, now + 0.3); continue; }
        if (!cl.inside.has(e)) continue;
        cl.inside.delete(e);
        if (cl.marked || !this.has(m, RTAL.juegoSucio)) continue;
        cl.marked = true;
        this.crowns.get(e)?.g.destroy();
        this.crowns.set(e, { until: now + RN.crookedSec, k: this.talentK(m, RTAL.juegoSucio), g: h.scene.add.graphics().setDepth(REYES_AIR) });
        this.proc('marca');
      }
    }
    for (const [e, c] of this.crowns) {
      if (e.dead || c.until <= now) { c.g.destroy(); this.crowns.delete(e); continue; }
      c.g.setPosition(e.pos.x, e.pos.y - 40).clear(); drawCrookedCrown(c.g, now);
    }
    // ---- drops of myrrh: they slow whoever steps on them and stay for the shot
    for (const d of this.drops) {
      if (d.until <= now) continue;
      d.g.clear(); drawDrop(d.g, (d.until - now) / d.total, now, now - d.born);
      for (const e of h.enemies()) if (!e.dead && Math.hypot(e.pos.x - d.x, e.pos.y - d.y) < 10 + e.radius) e.slowUntil = Math.max(e.slowUntil, now + RN.dropSlow);
    }
    this.drops = this.drops.filter((d) => { if (d.until > now) return true; d.g.destroy(); return false; });
    // ---- the golden shield
    if (this.shield) {
      if (this.shield.until <= now || this.shield.hp <= 0) { this.shield.g.destroy(); this.shield = null; }
      else { this.shield.g.setPosition(cap.x, cap.y - 8).clear(); drawGoldShield(this.shield.g, this.shield.hp / this.shield.max, now); }
    }
  }

  private landCenser(sh: Shot<E, M>) {
    const h = this.host, m = sh.owner!, L = sh.lob!, r = RN.cloudR(sh.lv);
    censerLand(h.scene, L.tx, L.ty, r);
    for (const e of h.enemies()) if (!e.dead && Math.hypot(e.pos.x - L.tx, (e.pos.y - 6 - L.ty) * 1.6) < r * 0.6 + e.radius) h.hit(e, sh.dmg, 0, 0, 'sombra', m, false);
    this.clouds.get(m)?.g.destroy(); // one cloud a footballer: the new one replaces it
    this.clouds.set(m, { ...this.ground(L.tx, L.ty, RN.cloudSec(sh.lv), -9560), owner: m, r, inside: new Set(), marked: false });
    sfx('boom');
  }
  /** the pass arrives: the receiver's next active comes sooner; a dragged cloud stays at his feet */
  private receive(sh: Shot<E, M>) {
    const h = this.host, to = sh.to!, m = sh.owner!;
    const next = h.recharging(to).sort((a, b) => a.left - b.left)[0];
    if (next) h.cut(to, next.techId, RN.assist(sh.lv));
    const cl = this.clouds.get(m);
    if (sh.drag && cl) { cl.x = to.f.x; cl.y = to.f.y - 4; this.proc('arrastra'); }
    incenseCurl(h.scene, to.f.x, to.f.y);
    this.proc('asistencia');
  }

  // ------------------------------------------------------------- the arena asks
  /** a hit on the shared health, after every reduction: what the golden shield doesn't take */
  absorb(dmg: number): number {
    const sh = this.shield;
    if (!sh || dmg <= 0) return dmg;
    const took = Math.min(sh.hp, dmg);
    sh.hp -= took;
    return dmg - took;
  }
  /** the captain's speed: faster on a golden lane */
  speedMult() { return this.onLane ? RN.laneSpeed : 1; }
  /** Juego sucio de Gaspar: an allied technique's hit on a crowned rival consumes the crown and hits harder */
  crownHit(e: E, dmg: number): number {
    const c = this.crowns.get(e);
    if (!c) return dmg;
    c.g.destroy(); this.crowns.delete(e);
    this.proc('juegoSucio');
    this.host.label(e.pos.x, e.pos.y - 44, tr('¡Juego sucio!'), '#d8b8ff');
    return dmg * (1 + RN.crooked(c.k));
  }
  /** the HUD: the Kings' chest while the trio is on the pitch, Jude's clock while he is on the bench */
  hud(): { chest: { lit: boolean[]; ready: boolean } | null; clock: { marks: number; max: number; chimeAt: number } | null } {
    return {
      chest: this.trio() ? { lit: KINGS.map((id) => this.chest.has(id)), ready: this.chest.size === 3 } : null,
      clock: this.coach ? { marks: this.marks, max: this.coach.marks, chimeAt: this.chimeAt } : null,
    };
  }
  /** for the QA: the clock's marks and the chest */
  state() { return { marks: this.marks, chest: [...this.chest], trio: this.trio(), playing: !!this.play, shield: this.shield ? this.shield.hp : 0, flowers: this.flowers.length, drops: this.drops.length, clouds: this.clouds.size, crowns: this.crowns.size }; }
  destroy() {
    for (const x of [...this.shots, ...this.trunks.values(), ...this.presents, ...this.flowers, ...this.buds, ...this.lanes.values(), ...this.clouds.values(), ...this.crowns.values(), ...this.drops]) x.g.destroy();
    this.shield?.g.destroy(); this.play?.g.destroy();
    this.shots = []; this.presents = []; this.flowers = []; this.buds = []; this.drops = [];
    this.trunks.clear(); this.lanes.clear(); this.clouds.clear(); this.crowns.clear(); this.guards.clear(); this.chest.clear(); this.play = null;
  }
}
