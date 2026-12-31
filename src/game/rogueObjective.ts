/**
 * Evento Inazuma Rogue: el objetivo de cada partida (data/rogue.ts ROGUE_MATCHES.objective) y las mecánicas propias de
 * los jefes infectados. Como rogueForm.ts, un objeto por partida que la arena alimenta:
 *
 *   - sobrevivir: nada propio (gana el reloj);
 *   - despejar: derribar `goal` infectados; al llegar, victoria;
 *   - proteger: un aliado quieto en el centro con su vida; uno de cada seis infectados va a por él y solo esos le muerden
 *     (los que persiguen al capitán no, así que quedarse a su lado ayuda); a cada mordisco se lo quita de encima de un empujón;
 *     el capitán a su lado lo cura; si cae, derrota; si aguanta el reloj, victoria;
 *   - mantener: una zona en el punto de partida que se llena mientras el capitán está dentro (y se vacía despacio fuera);
 *     llena, victoria;
 *   - escapar: `goal` puntos de paso, uno detrás de otro y lejos del anterior; el último, victoria; la horda aprieta más;
 *   - jefes: Blasi (El Acechador) desaparece cada pocos segundos (casi invisible, más rápido, recibe la mitad) y Bobby
 *     (El Acorazado) lleva una armadura que se come los golpes; rota, se queda aturdido y se vuelve a blindar al cambiar
 *     de fase.
 */
import Phaser from 'phaser';
import { sfx } from './sfx';
import type { RogueObjective } from '../data/rogue';

export interface RogueObjectiveCfg {
  kind: RogueObjective;
  /** despejar: derribos; proteger: vida del aliado; mantener: segundos dentro; escapar: puntos de paso */
  goal: number;
  /** la línea corta del HUD («Protege a Jude») */
  label: string;
  /** proteger: a quién (su hoja de cuerpo entero 32 × 32 del evento) y cuánto muerde cada infectado */
  vip?: { name: string; sheet: string; bite: number };
  /** el jefe de la partida: armadura (fracción de su vida) y sigilo (cada cuántos segundos y cuánto dura) */
  boss?: { armor?: number; stealth?: { every: number; dur: number } };
}

export interface OEnemy { pos: { x: number; y: number }; dead: boolean; radius: number; kind: string; id?: number; sprite: Phaser.GameObjects.Sprite;
  hp: number; maxHp: number; phase?: number; speed: number; slowUntil: number; patternCd?: number; knockX?: number; knockY?: number }
export interface ObjectiveHost<E extends OEnemy> {
  scene: Phaser.Scene;
  runTime(): number;
  durationSec(): number;
  kills(): number;
  captain(): { x: number; y: number };
  start(): { x: number; y: number };
  enemies(): readonly E[];
  boss(): E | null;
  /** una casilla andable y alcanzable a esa distancia del punto (null si no hay) */
  cellAround(x: number, y: number, min: number, max: number): { x: number; y: number } | null;
  walkable(x: number, y: number, r: number): boolean;
  /** el objetivo ya está cumplido: nadie cae mientras se celebra */
  safe(): void;
  win(): void;
  lose(by: string, attack: string): void;
  banner(text: string, color: string): void;
  label(x: number, y: number, text: string, color: string): void;
  ring(x: number, y: number, r: number, color: number, ms: number, w: number): void;
  shake(intensity: number, ms: number): void;
  heal(frac: number): void;
}

export interface ObjectiveHud { label: string; text: string; frac: number; danger: boolean; kind: RogueObjective }

const VIP_KEY = 'rogue:vip';
const ZONE_R = 96;
const REACH_R = 44;
/** proteger: segundos de calma al empezar, pausa de cada infectado tras morder y tiempo mínimo entre dos mordiscos cualesquiera */
const VIP_GRACE = 12, BITE_CD = 2.2, BITE_GAP = 3;

/** la hoja del aliado a proteger (en el preload de la arena) */
export function preloadObjective(scene: Phaser.Scene, cfg: RogueObjectiveCfg | undefined) {
  if (!cfg?.vip) return;
  if (scene.textures.exists(VIP_KEY)) scene.textures.remove(VIP_KEY); // cada partida trae el suyo
  scene.load.spritesheet(VIP_KEY, cfg.vip.sheet, { frameWidth: 32, frameHeight: 32 });
}

export class RogueObjectiveEngine<E extends OEnemy> {
  private done = false;
  private kills0: number;
  // proteger
  private vip: { x: number; y: number; hp: number; max: number; img: Phaser.GameObjects.Sprite | null; bar: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text;
    bites: WeakMap<E, number>; warned: boolean; hurtAt: number; healAcc: number; nextBite: number } | null = null;
  // mantener
  private zone: { x: number; y: number; fill: number; g: Phaser.GameObjects.Graphics; inside: boolean; half: boolean } | null = null;
  // escapar
  private way: { x: number; y: number; n: number; g: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text } | null = null;
  // jefes
  private armor = { left: 0, max: 0, phase: 0, boss: null as E | null };
  private stealth = { next: 0, until: 0, on: false, boss: null as E | null };
  private halfShown = false;

  constructor(private host: ObjectiveHost<E>, readonly cfg: RogueObjectiveCfg) {
    this.kills0 = host.kills();
    const s = host.start(), sc = host.scene;
    if (cfg.kind === 'proteger' && cfg.vip) {
      // un poco por encima del capitán (que no se tapen); si ahí hay pared, por debajo, o en el mismo punto
      const vy = [s.y - 50, s.y + 50, s.y].find((y) => host.walkable(s.x, y, 12)) ?? s.y;
      const img = sc.textures.exists(VIP_KEY) ? sc.add.sprite(s.x, vy, VIP_KEY, 0).setOrigin(16 / 32, 31 / 32).setScale(1.25).setDepth(vy) : null;
      if (img) { // la animación global se rehace cada partida: guardaría los frames de la textura de la anterior (ver event-robot)
        sc.anims.remove('rogue-vip-idle');
        sc.anims.create({ key: 'rogue-vip-idle', frames: sc.anims.generateFrameNumbers(VIP_KEY, { frames: [0, 1] }), frameRate: 2, repeat: -1 });
        img.play('rogue-vip-idle');
      }
      const tag = sc.add.text(s.x, vy - 48, cfg.vip.name, { fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#bfffb0', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setDepth(9400);
      this.vip = { x: s.x, y: vy, hp: cfg.goal, max: cfg.goal, img, bar: sc.add.graphics().setDepth(9400), tag, bites: new WeakMap(), warned: false, hurtAt: -10, healAcc: 0, nextBite: 0 };
    }
    if (cfg.kind === 'mantener') this.zone = { x: s.x, y: s.y, fill: 0, g: sc.add.graphics().setDepth(1), inside: false, half: false };
  }

  /** el reloj solo da la victoria en sobrevivir, proteger y jefe; en el resto manda el objetivo */
  timerWins() { return this.cfg.kind === 'sobrevivir' || this.cfg.kind === 'proteger' || this.cfg.kind === 'jefe'; }
  /** escapar: la horda aprieta más */
  densityMult() { return this.cfg.kind === 'escapar' ? 1.5 : 1; }
  /** la partida se ha ganado por otro lado (el reloj): el objetivo ya no puede perderse */
  close() { this.done = true; }
  private hunts(e: E) { return e.kind !== 'boss' && (e.id ?? 0) % 6 === 0; }

  /** parte de la horda (uno de cada seis) va a por el aliado mientras esté a su alcance */
  lure(e: E): { x: number; y: number } | null {
    const v = this.vip;
    if (!v || this.done || !this.hunts(e) || this.host.runTime() < VIP_GRACE) return null;
    return Math.hypot(e.pos.x - v.x, e.pos.y - v.y) < 520 ? { x: v.x, y: v.y + 6 } : null;
  }

  /** golpe a un jefe: el sigilo de Blasi le quita la mitad; la armadura de Bobby se lo come entero. Lo que llega a la vida */
  bossHit(e: E, dmg: number): number {
    if (e.kind !== 'boss') return dmg;
    if (this.stealth.on) dmg *= 0.5;
    const a = this.armor;
    if (a.boss === e && a.left > 0) {
      a.left -= dmg;
      if (a.left <= 0) {
        a.left = 0;
        const t = this.host.runTime();
        e.slowUntil = t + 3.5; e.patternCd = Math.max(e.patternCd ?? 0, 3.5);
        this.host.ring(e.pos.x, e.pos.y - 16, 60, 0xd8d8e0, 500, 5);
        this.host.shake(0.008, 260);
        this.host.banner('¡ARMADURA ROTA!', '#e6e6f0');
        sfx('boom');
      }
      return 0;
    }
    return dmg;
  }

  tick(dt: number) {
    const s = dt / 1000, h = this.host, t = h.runTime();
    this.bosses(t);
    if (this.done) return;
    const c = h.captain();
    if (this.cfg.kind === 'escapar' && !this.way) this.nextWaypoint(0); // el equipo aún no existe al crear el motor
    if (this.cfg.kind === 'despejar') {
      const n = h.kills() - this.kills0;
      if (!this.halfShown && n >= this.cfg.goal / 2) { this.halfShown = true; h.banner('¡La mitad!', '#bfffb0'); }
      if (n >= this.cfg.goal) this.finish('¡ZONA DESPEJADA!');
    }
    const v = this.vip;
    if (v) {
      for (const e of h.enemies()) {
        if (t < v.nextBite) break;
        if (e.dead || !this.hunts(e) || Math.hypot(e.pos.x - v.x, (e.pos.y - v.y) * 1.2) > 13 + e.radius) continue;
        const next = v.bites.get(e) ?? 0;
        if (t < next) continue;
        v.bites.set(e, t + BITE_CD); v.nextBite = t + BITE_GAP;
        const bite = this.cfg.vip!.bite * (e.kind === 'miniboss' ? 2 : 1);
        // se lo quita de encima: el infectado sale despedido y hay un hueco para llegar a tiempo
        const bx = e.pos.x - v.x, by = e.pos.y - v.y, bd = Math.hypot(bx, by) || 1, push = e.kind === 'miniboss' ? 160 : 420;
        if (e.knockX !== undefined) e.knockX += (bx / bd) * push;
        if (e.knockY !== undefined) e.knockY += (by / bd) * push;
        h.ring(v.x, v.y - 10, 30, 0xff8a8a, 260, 3);
        v.hp -= bite; v.hurtAt = t;
        v.img?.setTint(0xff7070);
        h.scene.time.delayedCall(90, () => v.img?.active && v.img.clearTint());
        h.label(v.x, v.y - 44, `-${bite}`, '#ff8a8a');
        sfx('hurt', 1.25);
      }
      // el capitán a su lado lo va curando
      if (Math.hypot(c.x - v.x, c.y - v.y) < 80 && v.hp < v.max) {
        v.healAcc += s * v.max * 0.03;
        if (v.healAcc >= 1) { const k = Math.floor(v.healAcc); v.healAcc -= k; v.hp = Math.min(v.max, v.hp + k); }
      }
      if (!v.warned && v.hp < v.max * 0.35) { v.warned = true; h.banner(`¡${this.cfg.vip!.name} está en peligro!`, '#ff8a8a'); sfx('alarm'); }
      if (v.hp > v.max * 0.6) v.warned = false;
      this.drawVip(t);
      if (v.hp <= 0) { this.done = true; v.hp = 0; this.drawVip(t); h.lose('Los infectados', `${this.cfg.vip!.name} ha caído`); return; }
    }
    const z = this.zone;
    if (z) {
      z.inside = Math.hypot(c.x - z.x, (c.y - z.y) * 1.25) < ZONE_R;
      z.fill = Math.max(0, Math.min(this.cfg.goal, z.fill + (z.inside ? s : -s * 0.3)));
      if (!z.half && z.fill >= this.cfg.goal / 2) { z.half = true; h.banner('¡Media señal!', '#bfffb0'); }
      this.drawZone(t);
      if (z.fill >= this.cfg.goal) this.finish('¡POSICIÓN ASEGURADA!');
    }
    const w = this.way;
    if (w) {
      this.drawWay(t);
      if (Math.hypot(c.x - w.x, c.y - w.y) < REACH_R) {
        h.ring(w.x, w.y - 10, 60, 0x8fff8a, 500, 4);
        h.heal(0.1);
        sfx('powerup');
        if (w.n >= this.cfg.goal) { w.g.clear(); w.tag.setVisible(false); this.finish('¡HABÉIS ESCAPADO!'); }
        else { h.banner(`Punto ${w.n} de ${this.cfg.goal}`, '#bfffb0'); this.nextWaypoint(w.n); }
      }
    }
  }

  private finish(text: string) {
    this.done = true;
    this.host.safe();
    this.host.banner(text, '#8fff8a');
    sfx('legend');
    this.host.scene.time.delayedCall(1100, () => this.host.win());
  }

  private nextWaypoint(n: number) {
    const h = this.host, c = h.captain(), sc = h.scene;
    let at: { x: number; y: number } | null = null;
    for (let i = 0; i < 30 && !at; i++) {
      const p = h.cellAround(c.x, c.y, 430 - i * 6, 640 - i * 6);
      if (p && h.walkable(p.x, p.y, 18)) at = p;
    }
    at ??= h.cellAround(c.x, c.y, 200, 400) ?? { x: c.x + 300, y: c.y };
    if (!this.way) this.way = { x: at.x, y: at.y, n: n + 1, g: sc.add.graphics().setDepth(2), tag: sc.add.text(at.x, at.y - 70, '', { fontFamily: '"Press Start 2P"', fontSize: '8px', color: '#bfffb0', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setDepth(9400) };
    else Object.assign(this.way, { x: at.x, y: at.y, n: n + 1 });
    this.way.tag.setPosition(at.x, at.y - 70).setText(n + 1 >= this.cfg.goal ? 'SALIDA' : `PUNTO ${n + 1}/${this.cfg.goal}`);
  }

  private drawVip(t: number) {
    const v = this.vip!, g = v.bar, w = 40, f = Math.max(0, v.hp / v.max);
    g.clear();
    const ring = v.hp < v.max * 0.35 ? 0xff5a5a : 0x8fff8a;
    g.lineStyle(2, ring, 0.55 + Math.sin(t * 6) * 0.25).strokeEllipse(v.x, v.y + 1, 46, 18);
    g.lineStyle(1, 0x8fff8a, 0.25).strokeEllipse(v.x, v.y + 1, 160, 64); // dónde cura el capitán
    const y = v.y - 56;
    g.fillStyle(0x000000, 0.75).fillRect(v.x - w / 2 - 1, y - 1, w + 2, 6);
    g.fillStyle(f < 0.35 ? 0xff4a4a : f < 0.6 ? 0xffc84a : 0x6fff6a, 1).fillRect(v.x - w / 2, y, w * f, 4);
    if (t - v.hurtAt < 0.15) g.fillStyle(0xffffff, 0.6).fillRect(v.x - w / 2, y, w * f, 4);
  }

  private drawZone(t: number) {
    const z = this.zone!, g = z.g, f = z.fill / this.cfg.goal;
    g.clear();
    const col = z.inside ? 0x8fff8a : 0xffd24a;
    g.fillStyle(col, z.inside ? 0.16 : 0.1).fillEllipse(z.x, z.y, ZONE_R * 2, ZONE_R * 1.6);
    g.lineStyle(2, col, 0.6 + Math.sin(t * 4) * 0.2).strokeEllipse(z.x, z.y, ZONE_R * 2, ZONE_R * 1.6);
    // el anillo de progreso, por dentro
    if (f > 0) {
      g.lineStyle(5, 0x8fff8a, 0.9).beginPath();
      const steps = Math.max(2, Math.ceil(48 * f));
      for (let i = 0; i <= steps; i++) {
        const a = -Math.PI / 2 + (i / steps) * f * Math.PI * 2;
        const x = z.x + Math.cos(a) * (ZONE_R - 6), y = z.y + Math.sin(a) * (ZONE_R - 6) * 0.8;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.strokePath();
    }
  }

  private drawWay(t: number) {
    const w = this.way!, g = w.g;
    g.clear();
    const p = 0.5 + Math.sin(t * 5) * 0.5;
    g.fillStyle(0x8fff8a, 0.12 + p * 0.08).fillEllipse(w.x, w.y, 64, 26);
    g.lineStyle(2, 0x8fff8a, 0.8).strokeEllipse(w.x, w.y, 64, 26);
    g.fillStyle(0x8fff8a, 0.18).fillRect(w.x - 7, w.y - 140, 14, 140); // columna de luz, visible desde lejos
    g.fillStyle(0xe8ffe0, 0.35).fillRect(w.x - 2, w.y - 140, 4, 140);
    w.tag.setY(w.y - 70 - p * 4);
  }

  private bosses(t: number) {
    const b = this.host.boss(), cfg = this.cfg.boss;
    if (!b || b.dead || !cfg) return;
    if (cfg.armor) {
      const a = this.armor;
      if (a.boss !== b) { a.boss = b; a.max = Math.round(b.maxHp * cfg.armor); a.left = a.max; a.phase = b.phase ?? 0; }
      if ((b.phase ?? 0) > a.phase) {
        a.phase = b.phase ?? 0; a.left = a.max;
        this.host.ring(b.pos.x, b.pos.y - 16, 50, 0xc8c8d8, 500, 4);
        this.host.banner('¡Se vuelve a blindar!', '#d8d8e8');
      }
    }
    const st = cfg.stealth;
    if (st) {
      const s = this.stealth;
      if (s.boss !== b) { s.boss = b; s.on = false; s.next = t + st.every; } // cuenta desde su entrada
      if (!s.on && t >= s.next) {
        s.on = true; s.until = t + st.dur;
        b.speed *= 1.35;
        this.host.scene.tweens.add({ targets: b.sprite, alpha: 0.12, duration: 380 });
        this.host.label(b.pos.x, b.pos.y - 40, 'Se esconde...', '#c9b0ff');
      } else if (s.on && t >= s.until) {
        s.on = false; s.next = t + st.every;
        b.speed /= 1.35;
        this.host.scene.tweens.add({ targets: b.sprite, alpha: 1, duration: 160 });
        this.host.ring(b.pos.x, b.pos.y - 16, 46, 0xff3a3a, 420, 4);
        this.host.label(b.pos.x, b.pos.y - 40, '¡Ojos rojos!', '#ff6a6a');
        sfx('reveal');
      }
    }
  }

  /** la armadura del jefe (0..1) para su barra, o null si no tiene */
  armorFrac() { const a = this.armor; return a.boss && !a.boss.dead && a.max ? a.left / a.max : null; }

  hud(): ObjectiveHud | null {
    const c = this.cfg, k = c.kind;
    if (k === 'sobrevivir' || k === 'jefe') return null;
    if (k === 'despejar') { const n = Math.min(c.goal, this.host.kills() - this.kills0); return { kind: k, label: c.label, text: `${n} / ${c.goal}`, frac: n / c.goal, danger: false }; }
    if (k === 'proteger' && this.vip) { const v = this.vip; return { kind: k, label: c.label, text: `${Math.max(0, Math.ceil(v.hp / v.max * 100))}%`, frac: v.hp / v.max, danger: v.hp < v.max * 0.35 }; }
    if (k === 'mantener' && this.zone) { const z = this.zone; return { kind: k, label: c.label, text: z.inside ? `${Math.floor(z.fill / c.goal * 100)}%` : '¡Vuelve a la zona!', frac: z.fill / c.goal, danger: !z.inside }; }
    if (k === 'escapar' && this.way) { const w = this.way; const d = Math.round(Math.hypot(this.host.captain().x - w.x, this.host.captain().y - w.y) / 32); return { kind: k, label: c.label, text: `${w.n >= c.goal ? 'Salida' : `Punto ${w.n}/${c.goal}`} · ${d} m`, frac: (w.n - 1) / c.goal, danger: false }; }
    return null;
  }

  /** para el minimapa y la flecha fuera de pantalla */
  poi(): { x: number; y: number; label: string; icon: string } | null {
    if (this.done) return null;
    if (this.vip) return { x: this.vip.x, y: this.vip.y, label: this.cfg.vip!.name, icon: '✚' };
    if (this.zone) return { x: this.zone.x, y: this.zone.y, label: 'Zona', icon: '◎' };
    if (this.way) return { x: this.way.x, y: this.way.y, label: this.way.n >= this.cfg.goal ? 'Salida' : `Punto ${this.way.n}`, icon: '➜' };
    return null;
  }

  destroy() {
    for (const o of [this.vip?.img, this.vip?.bar, this.vip?.tag, this.zone?.g, this.way?.g, this.way?.tag]) o?.destroy();
    this.vip = null; this.zone = null; this.way = null;
  }
}
