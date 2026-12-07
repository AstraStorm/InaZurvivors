/**
 * Temporada 2: the Christmas techniques in a run, their talents and Hillman Santa Claus's bench (systems/navidad.ts has
 * the numbers, game/fxNavidad.ts the drawings). Like aliusEngine.ts, one object per run that the arena feeds:
 *
 *   - `cast` fires one of the twelve moves when its slot is ready (the arena keeps the cooldown, types and auto attack);
 *   - `tick` moves its own shots and keeps what they leave on the pitch: snow trails, decoy stars, tape traps, Clear's
 *     present, burns, the shield over the shared health and Santa's sack;
 *   - the arena asks it for the hit on the shared health (`absorb`), the rivals' balls the sack stops (`intercept`), where
 *     a lured rival walks (`lure`) and the coach's damage bonus (`damageMult`).
 *
 * Secondary shots (Nariz guía's stars, Recién horneado's bite, the blasts) never trigger a talent again: a shot carries
 * whether its talent already went off, and the secondary ones are made with it spent.
 */
import Phaser from 'phaser';
import type { FxStyle } from './fx';
import { sfx } from './sfx';
import { tr } from '../i18n/i18n';
import { XN, XT, XTAL } from '../systems/navidad';
import { XMAS_AIR, cinnamonBreath, drawDecoy, drawGift, drawMantle, drawSack, drawShot, drawTape, drawTrail, freezeCrystal, giftPickup, grinchPuff, rudolphNose, soldierMarch, xmasBlast, type XShotKind } from './fxNavidad';

export interface XEnemy {
  pos: { x: number; y: number }; hp: number; kind: string; dead: boolean; radius: number; slowUntil: number; webUntil?: number;
  knockX: number; knockY: number;
}
export interface XMember { entry: { id: number; techniques: { id: number; type: string }[] }; f: { x: number; y: number; hop(scene: Phaser.Scene, h?: number, ms?: number): void } }
/** what a cast needs of the technique's stats (techniques.ts TechStats) */
export interface XStats { damage: number; speed: number; radius: number; knockback: number }
/** Hillman Santa Claus on the bench (data/coaches.ts passive «navidad») */
export interface XmasCoach { sackEvery: number; sackSec: number; kickEvery: number; kickDamage: number; urgent: number; players: number[]; perPlayer: number; maxBonus: number }

export interface XmasHost<E extends XEnemy, M extends XMember> {
  scene: Phaser.Scene;
  runTime(): number;
  enemies(): readonly E[];
  members(): readonly M[];
  /** where the captain stands and where the team is heading (unit vector) */
  captain(): { x: number; y: number };
  forward(): { x: number; y: number };
  hp(): number; maxHp(): number;
  heal(amount: number): void;
  /** a hit with the arena's rules (crits, numbers, kills); `secondary`: no passive answers it */
  hit(e: E, dmg: number, kx: number, ky: number, style: FxStyle, by: M | null, secondary: boolean): void;
  /** the rivals' balls in flight (life 0 removes one) */
  shots(): { x: number; y: number; life: number }[];
  /** level of a technique of `m` in this run (1 when not slotted: talents work from the repertoire, as in the arena) */
  techLevel(m: M, techId: number): number;
  /** the captain's basic damage (Hillman's kick scales with the team) */
  basic(): number;
  label(x: number, y: number, text: string, color: string): void;
  ring(x: number, y: number, r: number, color: number, ms: number, w?: number): void;
  shake(intensity: number, ms: number): void;
}

interface Volley { target: XEnemy; onTarget: number }
interface Shot<E, M> {
  kind: XShotKind; owner: M | null; x: number; y: number; vx: number; vy: number; speed: number; life: number; dmg: number; pierce: number;
  hits: Set<E>; g: Phaser.GameObjects.Graphics; t: number; lv: number; style: FxStyle;
  /** its talent already went off (or it is a secondary shot) */
  spent: boolean;
  target?: E; volley?: Volley; idx?: number; bounces?: number;
  /** falling shots: where they land and the fall's start */
  land?: { x: number; y: number; fromY: number; ms: number };
}
interface Ground { x: number; y: number; until: number; total: number; g: Phaser.GameObjects.Graphics }

const TALENT_K = (lv: number) => 1 + Math.max(0, lv - 1) * 0.25; // talents.ts talentScale

export class NavidadEngine<E extends XEnemy, M extends XMember> {
  private shots: Shot<E, M>[] = [];
  private trails: (Ground & { dx: number; dy: number; w: number })[] = [];
  private decoys = new Map<M, Ground & { r: number }>();
  private tapes: (Ground & { owner: M; ang: number; hold: number; dmg: number })[] = [];
  private gifts = new Map<M, Ground & { heal: number }>();
  private burns = new Map<E, { until: number; dps: number; acc: number; by: M }>();
  private shield: { hp: number; max: number; until: number; g: Phaser.GameObjects.Graphics } | null = null;
  private sack: (Ground & { urgentDone: boolean }) | null = null;
  private sackCd: number;
  private kickCd: number;
  /** procs this run, for the QA and the bug reports */
  readonly procs: Record<string, number> = {};
  /** hits per kind of shot, for the QA */
  readonly hitsBy: Record<string, number> = {};

  constructor(private host: XmasHost<E, M>, private coach: XmasCoach | null) {
    this.sackCd = coach ? 2 : Infinity;
    this.kickCd = coach ? coach.kickEvery : Infinity;
  }

  private proc(id: string) { this.procs[id] = (this.procs[id] ?? 0) + 1; }
  private has(m: M, talent: number) { return m.entry.techniques.some((t) => t.id === talent); }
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
  private ground(x: number, y: number, sec: number, depth: number): Ground {
    return { x, y, until: this.host.runTime() + sec, total: sec, g: this.host.scene.add.graphics({ x, y }).setDepth(depth) };
  }
  private shoot(kind: XShotKind, owner: M | null, x: number, y: number, ang: number, speed: number, dmg: number, lv: number, style: FxStyle, o: Partial<Shot<E, M>> = {}) {
    const g = this.host.scene.add.graphics({ x, y }).setDepth(XMAS_AIR);
    const s: Shot<E, M> = { kind, owner, x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, speed, life: 1.6, dmg, pierce: 0, hits: new Set(), g, t: 0, lv, style, spent: false, ...o };
    this.shots.push(s);
    return s;
  }
  private area(x: number, y: number, r: number, dmg: number, push: number, style: FxStyle, by: M | null, secondary: boolean, each?: (e: E) => void) {
    for (const e of this.host.enemies()) {
      if (e.dead) continue;
      const d = Math.hypot(e.pos.x - x, e.pos.y - 10 - y);
      if (d >= r + e.radius) continue;
      this.host.hit(e, dmg, (e.pos.x - x) / (d || 1) * push, (e.pos.y - y) / (d || 1) * push, style, by, secondary);
      each?.(e);
    }
  }
  /** hold a rival still; bosses only slow down (the arena's rule for webs and freezes) */
  private hold(e: E, sec: number) {
    const now = this.host.runTime();
    if (e.kind === 'boss') e.slowUntil = Math.max(e.slowUntil, now + XN.bossSlowSec);
    else e.webUntil = Math.max(e.webUntil ?? 0, now + sec);
  }
  private addShield(amount: number) {
    const now = this.host.runTime();
    // the usual renewal: the bigger of the two, never added up, and the time starts again
    if (this.shield) { this.shield.hp = Math.max(this.shield.hp, amount); this.shield.max = Math.max(this.shield.max, amount); this.shield.until = now + XN.mantoSec; return; }
    this.shield = { hp: amount, max: amount, until: now + XN.mantoSec, g: this.host.scene.add.graphics().setDepth(XMAS_AIR - 1) };
  }

  /** the cooldown (ms) after a cast, or null when there was nothing to aim at (the arena retries soon) */
  cast(m: M, techId: number, s: XStats, lv: number, cooldownMs: number, ox: number, oy: number): number | null {
    const h = this.host, now = h.runTime(), sc = h.scene;
    switch (techId) {
      case XT.zancada: { // a short leap forward; the snow trail slows whoever crosses it. No direct damage (a dribble)
        const fw = h.forward(), len = XN.trailLen(lv);
        m.f.hop(sc, 14, 320);
        rudolphNose(sc, m.f.x, m.f.y - 26);
        const tr = { ...this.ground(m.f.x, m.f.y + 2, XN.trailSec(lv), -9600), dx: fw.x * len, dy: fw.y * len, w: 14 };
        this.trails.push(tr);
        sfx('whoosh');
        return cooldownMs;
      }
      case XT.cometa: {
        const target = this.nearest(ox, oy, 260);
        if (!target) return null;
        const ang = Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox);
        this.shoot('cometa', m, ox, oy, ang, s.speed * 1.5, s.damage * 1.1, lv, 'fuego', { pierce: XN.cometPierce(lv), life: 1.4 });
        sfx('kick');
        return cooldownMs;
      }
      case XT.marcha: { // two rows of toy soldiers push rivals into the corridor between them, slowed: a shot is waiting
        const target = this.nearest(ox, oy, 200);
        const ang = target ? Math.atan2(target.pos.y - 10 - oy, target.pos.x - ox) : Math.atan2(h.forward().y, h.forward().x);
        const side = XN.marchSide(lv), len = XN.marchLen(lv), ms = 700, c = Math.cos(ang), sn = Math.sin(ang);
        soldierMarch(sc, ox, oy + 8, ang, side, len, ms);
        const done = new Set<E>();
        const steps = 6;
        for (let k = 1; k <= steps; k++) sc.time.delayedCall((ms * k) / steps, () => {
          const front = (len * k) / steps;
          for (const e of h.enemies()) {
            if (e.dead) continue;
            const dx = e.pos.x - ox, dy = e.pos.y - 10 - oy, along = dx * c + dy * sn, lat = -dx * sn + dy * c;
            if (along < -10 || along > front + 10 || Math.abs(lat) > side + 16) continue;
            const inward = -Math.sign(lat || 1) * Math.min(1, Math.abs(lat) / side);
            e.knockX += -sn * inward * 90; e.knockY += c * inward * 90;
            e.slowUntil = Math.max(e.slowUntil, h.runTime() + 1.2);
            if (!done.has(e)) { done.add(e); h.hit(e, s.damage * 0.6, -sn * inward * 40, c * inward * 40, 'hielo', m, false); }
          }
        });
        sfx('whoosh');
        return cooldownMs;
      }
      case XT.vals: { // three balls of ice at the same rival: two light ones that slow, the heavy third
        const target = this.nearest(ox, oy, 250);
        if (!target) return null;
        const volley: Volley = { target, onTarget: 0 };
        for (let i = 0; i < 3; i++) sc.time.delayedCall(i * 170, () => {
          if (!sc.sys.isActive()) return;
          const x = m.f.x, y = m.f.y - 10, tx = target.dead ? x + 1 : target.pos.x, ty = target.dead ? y : target.pos.y - 12;
          this.shoot('vals', m, x, y, Math.atan2(ty - y, tx - x), s.speed * 1.3, s.damage * (i < 2 ? XN.valsLight : XN.valsHeavy), lv + (i === 2 ? 3 : 0), 'hielo', { target, volley, idx: i, life: 1.5 });
          sfx('kick');
        });
        return cooldownMs * 1.15;
      }
      case XT.manto: { // a shield over the shared health
        const amount = h.maxHp() * XN.manto(lv);
        this.addShield(amount);
        const c = h.captain();
        h.ring(c.x, c.y - 10, 34, 0xffd23f, 420, 3);
        h.label(c.x, c.y - 40, `+${Math.round(amount)}`, '#ffd23f');
        sfx('evolve');
        return cooldownMs * 1.6;
      }
      case XT.regalos: {
        const target = this.nearest(ox, oy, 240);
        if (!target) return null;
        this.shoot('regalo', m, ox, oy, Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox), s.speed * 1.1, s.damage, lv, 'bosque', { life: 1.6 });
        sfx('kick');
        return cooldownMs;
      }
      case XT.robo: { // the decoy star stays where Shadow was; he slips aside. No damage
        const old = this.decoys.get(m);
        if (old) old.g.destroy();
        const d = { ...this.ground(m.f.x, m.f.y, XN.decoySec(lv), m.f.y + 1), r: XN.decoyR(lv) };
        this.decoys.set(m, d);
        grinchPuff(sc, m.f.x, m.f.y - 10);
        m.f.hop(sc, 10, 260);
        sfx('whoosh');
        return cooldownMs * 1.4;
      }
      case XT.carbon: { // falls on the thickest group near the closest rival, a small blast
        const first = this.nearest(ox, oy, 260);
        if (!first) return null;
        let best = first, bestN = -1;
        for (const e of h.enemies()) {
          if (e.dead || Math.hypot(e.pos.x - ox, e.pos.y - oy) > 260) continue;
          let n = 0;
          for (const o of h.enemies()) if (!o.dead && Math.abs(o.pos.x - e.pos.x) < 50 && Math.abs(o.pos.y - e.pos.y) < 50) n++;
          if (n > bestN) { bestN = n; best = e; }
        }
        const lx = best.pos.x, ly = best.pos.y - 10;
        const sh = this.shoot('carbon', m, lx, ly - 170, Math.PI / 2, 0, s.damage * 1.2, lv, 'sombra', { life: 2, land: { x: lx, y: ly, fromY: ly - 170, ms: 460 } });
        sh.vx = 0; sh.vy = 0;
        sfx('whoosh');
        return cooldownMs;
      }
      case XT.cinta: { // a trap on the way of the closest rival: the first to step on it is held for a moment
        const target = this.nearest(ox, oy, 170);
        const fw = h.forward();
        const tx = target ? ox + (target.pos.x - ox) * 0.55 : ox + fw.x * 50, ty = target ? oy + 10 + (target.pos.y - 10 - oy) * 0.55 : oy + 10 + fw.y * 50;
        const mine = this.tapes.filter((t) => t.owner === m);
        if (mine.length >= XN.tapeMax) { mine[0].g.destroy(); this.tapes.splice(this.tapes.indexOf(mine[0]), 1); }
        this.tapes.push({ ...this.ground(tx, ty, XN.tapeSec, -9550), owner: m, ang: target ? Math.atan2(target.pos.y - oy, target.pos.x - ox) + Math.PI / 2 : 0, hold: XN.tapeHold(lv), dmg: s.damage * 0.5 });
        h.ring(tx, ty, 14, 0xd8202a, 260, 2);
        sfx('whoosh');
        return cooldownMs * 0.9;
      }
      case XT.rebote: {
        const target = this.nearest(ox, oy, 230);
        if (!target) return null;
        this.shoot('rebote', m, ox, oy, Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox), s.speed * 1.2, s.damage * 0.8, lv, 'bosque', { target, bounces: XN.bounces(lv), life: 1.4 });
        sfx('kick');
        return cooldownMs;
      }
      case XT.aliento: { // a short cone of flame that sets the rivals alight
        const R = XN.breathR(lv);
        const target = this.nearest(ox, oy, R);
        if (!target) return null;
        const ang = Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox), half = 0.5;
        cinnamonBreath(sc, ox, oy, ang, R, half);
        m.f.hop(sc, 5, 200);
        const dps = s.damage * XN.burnDps;
        for (const e of h.enemies()) {
          if (e.dead) continue;
          const dx = e.pos.x - ox, dy = e.pos.y - 12 - oy, d = Math.hypot(dx, dy);
          if (d > R + e.radius || Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - ang)) > half + e.radius / Math.max(20, d)) continue;
          h.hit(e, s.damage * 0.55, Math.cos(ang) * 30, Math.sin(ang) * 30, 'fuego', m, false);
          const b = this.burns.get(e);
          if (!b || b.dps * (b.until - now) < dps * XN.burnSec) this.burns.set(e, { until: now + XN.burnSec, dps, acc: 0, by: m });
        }
        sfx('boom');
        return cooldownMs;
      }
      case XT.colmillo: {
        const target = this.nearest(ox, oy, 250);
        if (!target) return null;
        this.shoot('colmillo', m, ox, oy, Math.atan2(target.pos.y - 12 - oy, target.pos.x - ox), s.speed * 1.2, s.damage * 1.5, lv, 'fuego', { life: 1.5 });
        sfx('kick');
        return cooldownMs;
      }
    }
    return null;
  }

  private onHit(sh: Shot<E, M>, e: E) {
    const h = this.host, now = h.runTime(), m = sh.owner;
    this.hitsBy[sh.kind] = (this.hitsBy[sh.kind] ?? 0) + 1;
    const ang = Math.atan2(sh.vy, sh.vx);
    switch (sh.kind) {
      case 'cometa': {
        const slowed = e.slowUntil > now; // anyone's slow counts
        h.hit(e, sh.dmg, Math.cos(ang) * 50, Math.sin(ang) * 50, 'fuego', m, false);
        if (m && !sh.spent && slowed && this.has(m, XTAL.nariz)) { // Nariz guía: once per shot
          sh.spent = true;
          this.proc('nariz');
          const k = this.talentK(m, XTAL.nariz);
          for (const d of [-0.8, 0.8]) {
            const star = this.shoot('estrella', m, e.pos.x, e.pos.y - 12, ang + d, sh.speed * 0.8, sh.dmg * XN.noseStar(k), sh.lv, 'fuego', { life: 0.8, spent: true });
            star.hits.add(e);
          }
        }
        return sh.hits.size > sh.pierce; // spent after hitting pierce + 1 rivals
      }
      case 'estrella':
        h.hit(e, sh.dmg, Math.cos(ang) * 30, Math.sin(ang) * 30, 'fuego', m, true);
        return true;
      case 'vals': {
        const third = sh.idx === 2, v = sh.volley!;
        if (e === v.target) v.onTarget++;
        h.hit(e, sh.dmg, Math.cos(ang) * (third ? 80 : 20), Math.sin(ang) * (third ? 80 : 20), 'hielo', m, false);
        if (!third) e.slowUntil = Math.max(e.slowUntil, now + XN.valsSlowSec);
        else if (m && v.onTarget === 3 && !e.dead && this.has(m, XTAL.compas)) { // Al tercer compás
          this.proc('compas');
          const sec = XN.compasFreeze(this.talentK(m, XTAL.compas));
          this.hold(e, sec);
          freezeCrystal(h.scene, e.pos.x, e.pos.y - 12, (e.kind === 'boss' ? XN.bossSlowSec : sec) * 1000);
          h.label(e.pos.x, e.pos.y - 34, tr('¡Al tercer compás!'), '#bfeaff');
        }
        return true;
      }
      case 'regalo': {
        const r = XN.giftR(sh.lv);
        xmasBlast(h.scene, 'regalo', e.pos.x, e.pos.y - 10, r);
        this.area(e.pos.x, e.pos.y - 10, r, sh.dmg, 60, 'bosque', m, false);
        if (m) { // one present of hers on the pitch at a time
          this.gifts.get(m)?.g.destroy();
          this.gifts.set(m, { ...this.ground(e.pos.x, e.pos.y, XN.giftSec, e.pos.y), heal: XN.giftHeal(h.techLevel(m, XT.regalos)) });
        }
        sfx('boom');
        return true;
      }
      case 'rebote': {
        const held = (e.webUntil ?? 0) > now;
        h.hit(e, sh.dmg, Math.cos(ang) * 40, Math.sin(ang) * 40, 'bosque', m, false);
        if (m && held && !sh.spent && this.has(m, XTAL.yoNo)) { sh.spent = true; sh.bounces = (sh.bounces ?? 0) + 1; this.proc('yoNo'); h.label(e.pos.x, e.pos.y - 34, '+1', '#ffd23f'); } // Yo no he sido: one extra a shot
        if ((sh.bounces ?? 0) <= 0) return true;
        const next = this.nearest(e.pos.x, e.pos.y - 12, 140, sh.hits);
        if (!next) return true;
        sh.bounces!--;
        sh.target = next;
        const a = Math.atan2(next.pos.y - 12 - sh.y, next.pos.x - sh.x);
        sh.vx = Math.cos(a) * sh.speed; sh.vy = Math.sin(a) * sh.speed; sh.life = Math.max(sh.life, 0.8);
        return false;
      }
      case 'colmillo': {
        h.hit(e, sh.dmg, Math.cos(ang) * 70, Math.sin(ang) * 70, 'fuego', m, false);
        const b = this.burns.get(e);
        if (m && b && b.until > now && !e.dead && this.has(m, XTAL.horneado)) { // Recién horneado: the burn left, at once
          this.burns.delete(e);
          this.proc('horneado');
          const left = b.dps * (b.until - now) * XN.baked(this.talentK(m, XTAL.horneado));
          h.hit(e, left, 0, 0, 'fuego', m, true);
          h.label(e.pos.x, e.pos.y - 38, tr('¡Recién horneado!'), '#ff9a3a');
          xmasBlast(h.scene, 'carbon', e.pos.x, e.pos.y - 10, 18, 300);
        }
        return true;
      }
      case 'saque':
      case 'carbon':
        return true;
    }
  }

  /** a falling shot reaches the ground */
  private land(sh: Shot<E, M>) {
    const h = this.host, m = sh.owner, L = sh.land!;
    if (sh.kind === 'carbon') {
      let r = XN.coalR(sh.lv), dmg = sh.dmg;
      const star = m ? this.decoys.get(m) : undefined;
      if (m && star && Math.hypot(star.x - L.x, star.y - 10 - L.y) < r + 40 && this.has(m, XTAL.aguafiestas)) { // Aguafiestas
        this.proc('aguafiestas');
        r *= XN.partyPooper(this.talentK(m, XTAL.aguafiestas)); dmg *= 1.15;
        star.g.destroy(); this.decoys.delete(m);
        h.label(L.x, L.y - 30, tr('¡Aguafiestas!'), '#ffd23f');
      }
      xmasBlast(h.scene, 'carbon', L.x, L.y, r);
      this.area(L.x, L.y, r, dmg, 80, 'sombra', m, false);
      h.shake(0.004, 140);
    } else if (sh.kind === 'saque') { // Hillman's ball clears the ground round the captain
      const c = h.captain(), r = 70;
      xmasBlast(h.scene, 'saque', L.x, L.y, r, 520);
      for (const e of h.enemies()) {
        if (e.dead) continue;
        const d = Math.hypot(e.pos.x - L.x, e.pos.y - 10 - L.y);
        if (d >= r + e.radius) continue;
        const away = Math.hypot(e.pos.x - c.x, e.pos.y - c.y) || 1;
        h.hit(e, sh.dmg, (e.pos.x - c.x) / away * 260, (e.pos.y - c.y) / away * 260, 'hielo', null, true);
      }
      h.shake(0.005, 160);
    }
    sfx('boom');
  }

  tick(dt: number) {
    const h = this.host, now = h.runTime(), s = dt / 1000;
    // ---- shots
    for (const sh of this.shots) {
      sh.t += s; sh.life -= s;
      if (sh.land) {
        const k = Math.min(1, (sh.t * 1000) / sh.land.ms);
        sh.y = sh.land.fromY + (sh.land.y - sh.land.fromY) * k * k;
        if (sh.kind === 'saque') { sh.x = sh.land.x + (sh.vx * (1 - k)); sh.y -= Math.sin(k * Math.PI) * 50; }
        if (k >= 1) { this.land(sh); sh.life = 0; }
      } else {
        if ((sh.kind === 'vals' || sh.kind === 'rebote') && sh.target && !sh.target.dead) { // they follow their rival
          const a = Math.atan2(sh.target.pos.y - 12 - sh.y, sh.target.pos.x - sh.x);
          sh.vx = Math.cos(a) * sh.speed; sh.vy = Math.sin(a) * sh.speed;
        }
        sh.x += sh.vx * s; sh.y += sh.vy * s;
        for (const e of h.enemies()) {
          if (e.dead || sh.hits.has(e) || sh.life <= 0) continue;
          if (Math.hypot(e.pos.x - sh.x, e.pos.y - 12 - sh.y) > e.radius + 7) continue;
          sh.hits.add(e);
          if (this.onHit(sh, e)) { sh.life = 0; break; }
        }
      }
      if (sh.life > 0) {
        sh.g.setPosition(sh.x, sh.y).clear();
        drawShot(sh.g, sh.kind, Math.atan2(sh.vy, sh.vx), sh.t, sh.lv);
      }
    }
    this.shots = this.shots.filter((sh) => { if (sh.life > 0) return true; sh.g.destroy(); return false; });
    // ---- snow trails: whoever crosses one is slowed
    for (const tr of this.trails) {
      tr.g.clear(); drawTrail(tr.g, tr.dx, tr.dy, tr.w, (tr.until - now) / tr.total, now);
      const L2 = tr.dx * tr.dx + tr.dy * tr.dy || 1;
      for (const e of h.enemies()) {
        if (e.dead) continue;
        const px = e.pos.x - tr.x, py = e.pos.y - tr.y, u = Math.max(0, Math.min(1, (px * tr.dx + py * tr.dy) / L2));
        if (Math.hypot(px - tr.dx * u, py - tr.dy * u) < tr.w + e.radius) e.slowUntil = Math.max(e.slowUntil, now + XN.trailSlowSec);
      }
    }
    this.trails = this.trails.filter((tr) => { if (tr.until > now) return true; tr.g.destroy(); return false; });
    // ---- decoys
    for (const [m, d] of this.decoys) {
      if (d.until <= now) { d.g.destroy(); this.decoys.delete(m); continue; }
      d.g.clear(); drawDecoy(d.g, d.r, (d.until - now) / d.total, now);
    }
    // ---- tape traps: the first rival on one is held and the tape is gone
    for (const tp of this.tapes) {
      tp.g.clear(); drawTape(tp.g, tp.ang, (tp.until - now) / tp.total, now);
      for (const e of h.enemies()) {
        if (e.dead || Math.hypot(e.pos.x - tp.x, (e.pos.y - tp.y) * 1.4) > 14 + e.radius) continue;
        this.hold(e, tp.hold);
        h.hit(e, tp.dmg, 0, 0, 'tierra', tp.owner, false);
        h.ring(tp.x, tp.y, 18, 0xffffff, 260, 2);
        tp.until = 0;
        break;
      }
    }
    this.tapes = this.tapes.filter((tp) => { if (tp.until > now) return true; tp.g.destroy(); return false; });
    // ---- Clear's present: the captain picks it up
    const cap = h.captain();
    for (const [m, gf] of this.gifts) {
      if (gf.until <= now) { gf.g.destroy(); this.gifts.delete(m); continue; }
      gf.g.clear(); drawGift(gf.g, (gf.until - now) / gf.total, now);
      if (Math.hypot(cap.x - gf.x, cap.y - gf.y) > 22) continue;
      const full = h.hp() >= h.maxHp() - 0.5;
      if (full && this.has(m, XTAL.reservado)) { // Regalo reservado: the same shield as Manto, weaker
        this.proc('reservado');
        this.addShield(h.maxHp() * XN.manto(h.techLevel(m, XT.manto)) * XN.reserved(this.talentK(m, XTAL.reservado)));
      } else h.heal(h.maxHp() * gf.heal);
      giftPickup(h.scene, gf.x, gf.y - 8, full);
      sfx('evolve');
      gf.g.destroy(); this.gifts.delete(m);
    }
    // ---- burns
    for (const [e, b] of this.burns) {
      if (e.dead || b.until <= now) { this.burns.delete(e); continue; }
      b.acc += b.dps * s;
      if (b.acc >= 1) { const v = Math.floor(b.acc); b.acc -= v; h.hit(e, v, 0, 0, 'fuego', b.by, true); }
    }
    // ---- the shield over the shared health
    if (this.shield) {
      if (this.shield.until <= now || this.shield.hp <= 0) { this.shield.g.destroy(); this.shield = null; }
      else { this.shield.g.setPosition(cap.x, cap.y - 8).clear(); drawMantle(this.shield.g, this.shield.hp / this.shield.max, now); }
    }
    // ---- Hillman Santa Claus
    if (this.coach) this.tickCoach(s, now);
  }

  private tickCoach(s: number, now: number) {
    const h = this.host, c = this.coach!, cap = h.captain(), fw = h.forward();
    if (this.sack && this.sack.until <= now) { this.sack.g.destroy(); this.sack = null; }
    if (!this.sack) {
      this.sackCd -= s;
      if (this.sackCd <= 0) { this.sackCd = c.sackEvery; this.sack = { ...this.ground(cap.x, cap.y, c.sackSec, 0), urgentDone: false }; }
    }
    if (this.sack) { // it stays in front of the captain
      this.sack.x = cap.x + fw.x * 22; this.sack.y = cap.y + fw.y * 22;
      this.sack.g.setPosition(this.sack.x, this.sack.y).setDepth(this.sack.y).clear();
      drawSack(this.sack.g, (this.sack.until - now) / this.sack.total, now);
    }
    this.kickCd -= s;
    if (this.kickCd <= 0) this.northPoleKick();
  }

  /** Saque del Polo Norte: a ball in an arc that lands by the captain, on the rival closest to him */
  private northPoleKick() {
    const h = this.host, c = this.coach!, cap = h.captain();
    const e = this.nearest(cap.x, cap.y, 150);
    if (!e) { this.kickCd = 0.5; return; }
    this.kickCd = c.kickEvery;
    const lx = e.pos.x, ly = e.pos.y - 10, from = (this.sack ?? { x: cap.x, y: cap.y });
    const sh = this.shoot('saque', null, from.x, from.y - 10, -Math.PI / 2, 0, h.basic() * c.kickDamage, 5, 'hielo', { life: 2, spent: true, land: { x: lx, y: ly, fromY: from.y - 10, ms: 520 } });
    sh.vx = from.x - lx; sh.vy = 0;
    sfx('kick');
    this.proc('saque');
  }

  // ------------------------------------------------------------- the arena asks
  /** Saco de Santa: the next rival ball that reaches the sack is caught (true: remove it) */
  intercept() {
    const sack = this.sack;
    if (!sack) return;
    for (const b of this.host.shots()) {
      if (b.life <= 0 || Math.hypot(b.x - sack.x, b.y - (sack.y - 8)) > 16) continue;
      b.life = 0;
      this.proc('saco');
      this.host.ring(sack.x, sack.y - 8, 20, 0xffd23f, 300, 3);
      this.host.label(sack.x, sack.y - 30, tr('¡Saco de Santa!'), '#ffd23f');
      if (!sack.urgentDone) { sack.urgentDone = true; this.kickCd *= 1 - this.coach!.urgent; this.proc('urgente'); } // Entrega urgente, once a sack
      sack.until = 0;
      sack.g.destroy(); this.sack = null;
      return;
    }
  }
  /** a hit on the shared health, after every reduction: what the shield doesn't take */
  absorb(dmg: number): number {
    const sh = this.shield;
    if (!sh || dmg <= 0) return dmg;
    const took = Math.min(sh.hp, dmg);
    sh.hp -= took;
    if (took > 0) { const c = this.host.captain(); this.host.label(c.x, c.y - 44, `-${Math.round(took)}`, '#ffd23f'); }
    return dmg - took;
  }
  /** a decoy star pulling this rival (bosses ignore it) */
  lure(e: E): { x: number; y: number } | null {
    if (e.kind === 'boss' || !this.decoys.size) return null;
    for (const d of this.decoys.values()) if (Math.hypot(e.pos.x - d.x, e.pos.y - d.y) < d.r) return d;
    return null;
  }
  /** Hillman Santa Claus: the Christmas footballers hit harder with every one of them on the pitch */
  damageMult(m: M): number {
    const c = this.coach;
    if (!c || !c.players.includes(m.entry.id)) return 1;
    const n = this.host.members().filter((x) => c.players.includes(x.entry.id)).length;
    return 1 + Math.min(c.maxBonus, c.perPlayer * n);
  }
  /** the shield left (0..1 of its maximum) for the HUD */
  shieldShare() { return this.shield ? this.shield.hp / this.shield.max : 0; }
  destroy() {
    for (const x of [...this.shots, ...this.trails, ...this.decoys.values(), ...this.tapes, ...this.gifts.values()]) x.g.destroy();
    this.shield?.g.destroy(); this.sack?.g.destroy();
    this.shots = []; this.trails = []; this.tapes = []; this.decoys.clear(); this.gifts.clear(); this.burns.clear();
  }
}
