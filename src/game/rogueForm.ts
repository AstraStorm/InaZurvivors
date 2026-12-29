/**
 * Evento Inazuma Rogue: la transformación de Igno y Volt en una partida (data/rogue.ts ROGUE_FORMS). Como noahEngine.ts,
 * un objeto por partida que la arena alimenta:
 *
 *   - `onKill(by)`: cada rival que derriba uno de ellos con su talento cuenta; a los 100 se transforma 30 s (su cabeza
 *     transformada, aura y aviso) y la cuenta vuelve a empezar;
 *   - `onHit(by, e, dmg)`: Igno transformado pega +40 %; cada golpe de Volt transformado salta en rayo verde a dos
 *     rivales cercanos (golpes secundarios: no vuelven a saltar ni cuentan para nada más);
 *   - `cdMult(m)`: Volt transformado carga sus técnicas un 50 % más rápido;
 *   - `tick(dt)`: el aura, los destellos de sol de Igno (cada 2,5 s, quema alrededor) y el final de la transformación.
 */
import Phaser from 'phaser';
import type { FxStyle } from './fx';
import { sfx } from './sfx';
import { headKey } from './Footballer';
import { rogueFx } from './fxRogue';
import { ROGUE_FORMS, type RogueForm } from '../data/rogue';

const AIR = 8902;
export const formHeadKey = (id: number) => `${headKey(id)}:tf`;

export interface FEnemy { pos: { x: number; y: number }; dead: boolean; radius: number }
export interface FMember { entry: { id: number; techniques: { id: number }[] }; f: { x: number; y: number; head: Phaser.GameObjects.Sprite; container?: Phaser.GameObjects.Container } }
export interface FormHost<E extends FEnemy, M extends FMember> {
  scene: Phaser.Scene;
  runTime(): number;
  enemies(): readonly E[];
  members(): readonly M[];
  hit(e: E, dmg: number, kx: number, ky: number, style: FxStyle, by: M | null, secondary: boolean): void;
  label(x: number, y: number, text: string, color: string): void;
  shake(intensity: number, ms: number): void;
}

interface State { form: RogueForm; kills: number; until: number; nextFlare: number; lastDmg: number; aura: Phaser.GameObjects.Graphics | null;
  /** el sol que gira detrás de Igno (pixel art) */
  sol?: Phaser.GameObjects.Sprite | null;
  /** el brillo que sigue la silueta del sprite (WebGL); sin él, el aura dibujada */
  glow: Phaser.FX.Glow | null }

/** carga sus cabezas transformadas (en el preload de la arena) */
export function preloadForms(scene: Phaser.Scene, ids: number[]) {
  for (const id of ids) {
    const f = ROGUE_FORMS[id];
    if (f && !scene.textures.exists(formHeadKey(id))) scene.load.spritesheet(formHeadKey(id), f.head, { frameWidth: 32, frameHeight: 32 });
  }
}

export class RogueFormEngine<E extends FEnemy, M extends FMember> {
  private st = new Map<M, State>();
  readonly procs: Record<string, number> = {};

  constructor(private host: FormHost<E, M>) {}

  /** su estado si es Igno o Volt con el talento de su transformación */
  private of(m: M): State | null {
    const hit = this.st.get(m);
    if (hit) return hit;
    const form = ROGUE_FORMS[m.entry.id];
    if (!form || !m.entry.techniques.some((t) => t.id === form.talent)) return null;
    const s: State = { form, kills: 0, until: 0, nextFlare: 0, lastDmg: 10, aura: null, glow: null };
    this.st.set(m, s);
    return s;
  }
  private active(s: State | null) { return !!s && s.until > this.host.runTime(); }
  isActive(m: M) { return this.active(this.st.get(m) ?? null); }

  /** pruebas: transforma ya a todos los que pueden (Igno y Volt con su talento) */
  debugStart() { for (const m of this.host.members()) { const s = this.of(m); if (s && !this.active(s)) this.start(m, s); } }

  onKill(by: M) {
    const s = this.of(by);
    if (!s || this.active(s)) return;
    if (++s.kills >= s.form.kills) this.start(by, s);
  }

  private start(m: M, s: State) {
    const now = this.host.runTime();
    s.kills = 0; s.until = now + s.form.sec; s.nextFlare = now + 1;
    this.procs[s.form.key] = (this.procs[s.form.key] ?? 0) + 1;
    if (this.host.scene.textures.exists(formHeadKey(m.entry.id))) m.f.head.setTexture(formHeadKey(m.entry.id), Number(m.f.head.frame.name) || 0);
    this.host.label(m.f.x, m.f.y - 50, `¡${s.form.name.toUpperCase()}!`, s.form.color);
    this.host.shake(0.006, 260);
    sfx('powerup');
    // estallido de la transformación: el amanecer rompe sobre Igno, un rayo esmeralda cae sobre Volt
    rogueFx(this.host.scene, s.form.key === 'volt' ? 'esmeralda' : 'amanecer_fin', m.f.x, m.f.y, AIR);
    if (s.form.key !== 'volt') s.sol = rogueFx(this.host.scene, 'albor', m.f.x, m.f.y, m.f.y - 2);
    s.aura ??= this.host.scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    // (autor: «que se vea alrededor del sprite») Volt: un brillo verde que envuelve el contorno de su cabeza y su cuerpo
    // y a Igno, el mismo brillo en dorado (la luz del amanecer)
    if (!s.glow) {
      const pfx = (m.f.container as unknown as { postFX?: { addGlow(c: number, o: number, i: number, k: boolean, q: number, d: number): Phaser.FX.Glow } } | undefined)?.postFX;
      // (autor: «demasiado extensa, solo el contorno unos pocos píxeles») Volt: un borde fino de 3 px pegado a la silueta
      s.glow = (s.form.key === 'volt' ? pfx?.addGlow(0x3effa0, 2, 0, false, 0.2, 3) : pfx?.addGlow(0xffc23a, 4, 0, false, 0.1, 14)) ?? null;
    }
  }

  private end(m: M, s: State) {
    s.until = 0;
    if (this.host.scene.textures.exists(headKey(m.entry.id))) m.f.head.setTexture(headKey(m.entry.id), Number(m.f.head.frame.name) || 0);
    s.aura?.destroy(); s.aura = null; s.sol?.destroy(); s.sol = null;
    if (s.glow) { (m.f.container as unknown as { postFX?: { remove(fx: Phaser.FX.Controller): void } } | undefined)?.postFX?.remove(s.glow); s.glow = null; }
  }

  /** su golpe: el multiplicador de Igno y el rayo verde de Volt */
  onHit(by: M, e: E, dmg: number): number {
    const s = this.st.get(by) ?? null;
    if (!this.active(s)) return dmg;
    s!.lastDmg = dmg;
    if (s!.form.key === 'igno') return dmg * 1.4;
    // Volt: el golpe salta a los dos rivales más cercanos
    const near = this.host.enemies().filter((o) => o !== e && !o.dead && Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y) < 90)
      .sort((a, b) => Math.hypot(a.pos.x - e.pos.x, a.pos.y - e.pos.y) - Math.hypot(b.pos.x - e.pos.x, b.pos.y - e.pos.y)).slice(0, 2);
    for (const o of near) {
      this.bolt(e.pos.x, e.pos.y - 12, o.pos.x, o.pos.y - 12);
      this.host.hit(o, dmg * 0.5, 0, 0, 'rayo', by, true);
    }
    if (near.length) this.procs.chain = (this.procs.chain ?? 0) + 1;
    return dmg;
  }

  /** un rayo verde quebrado a píxeles, un instante, y su chispazo en el rival al que salta */
  private bolt(x1: number, y1: number, x2: number, y2: number) {
    const sc = this.host.scene, g = sc.add.graphics().setDepth(AIR), n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / 9));
    const pts = Array.from({ length: n + 1 }, (_, i) => { const j = i === 0 || i === n ? 0 : 7; return [x1 + (x2 - x1) * i / n + Phaser.Math.Between(-j, j), y1 + (y2 - y1) * i / n + Phaser.Math.Between(-j, j)]; });
    for (const [w, c] of [[5, 0x129a6c], [3, 0x2ee69c], [1, 0xffffff]] as const) {
      g.fillStyle(c, 1);
      for (let i = 1; i <= n; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let k = 0; k <= L; k++) g.fillRect(Math.round(ax + (bx - ax) * k / L) - (w >> 1), Math.round(ay + (by - ay) * k / L) - (w >> 1), w, w); }
    }
    sc.time.delayedCall(70, () => g.setAlpha(0.6)); sc.time.delayedCall(140, () => g.destroy());
    rogueFx(sc, 'salto', x2, y2, AIR);
  }

  /** Volt transformado: sus técnicas cargan más rápido */
  cdMult(m: M) { const s = this.st.get(m) ?? null; return this.active(s) && s!.form.key === 'volt' ? 1.5 : 1; }

  tick(_dt: number) {
    const now = this.host.runTime(), t = this.host.scene.time.now / 1000;
    for (const [m, s] of this.st) {
      if (s.until && now >= s.until) { this.end(m, s); continue; }
      if (!this.active(s) || !s.aura) continue;
      const left = s.until - now, blink = left < 3 ? (Math.sin(t * 20) > 0 ? 1 : 0.35) : 1;
      const g = s.aura.clear().setDepth(m.f.y - 1);
      if (s.form.key === 'volt') {
        // (autor) solo el contorno: un borde verde fino que late un poco (y parpadea en los últimos 3 s); sin llamas ni chispas
        if (s.glow) {
          s.glow.outerStrength = (2 + Math.sin(t * 7) * 0.5) * blink;
          s.glow.color = Math.sin(t * 11) > 0.6 ? 0xb8ffd8 : 0x3effa0;
        } else g.lineStyle(1, 0x3effa0, 0.6 * blink).strokeEllipse(m.f.x, m.f.y - 14, 18, 32); // sin WebGL: un óvalo ceñido al cuerpo
      } else { // Igno, El Albor: un sol naciente detrás de él, su contorno dorado y llamas del amanecer
        if (s.glow) { s.glow.outerStrength = (4.5 + Math.sin(t * 5) * 1.8) * blink; s.glow.color = Math.sin(t * 9) > 0.7 ? 0xfff4b0 : 0xffc23a; }
        s.sol?.setPosition(m.f.x, m.f.y).setDepth(m.f.y - 2).setAlpha(blink); // el sol naciente y las llamas (tools/rogue_fx/albor.js)
        if (now >= s.nextFlare) { s.nextFlare = now + 2.5; this.flare(m, s); }
      }
    }
  }

  /** Igno: destello de sol que quema a los rivales de alrededor */
  private flare(m: M, s: State) {
    const x = m.f.x, y = m.f.y - 10, r = 80, dmg = Math.max(8, s.lastDmg * 0.8);
    rogueFx(this.host.scene, 'destello', x, y, AIR);
    for (const e of this.host.enemies()) {
      if (e.dead) continue;
      const d = Math.hypot(e.pos.x - x, e.pos.y - 10 - y);
      if (d < r + e.radius) this.host.hit(e, dmg, (e.pos.x - x) / (d || 1) * 60, (e.pos.y - y) / (d || 1) * 60, 'fuego', m, true);
    }
    this.procs.flare = (this.procs.flare ?? 0) + 1;
  }

  destroy() { for (const s of this.st.values()) { s.aura?.destroy(); s.sol?.destroy(); } this.st.clear(); }
}
