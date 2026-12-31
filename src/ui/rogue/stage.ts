/**
 * Evento Inazuma Rogue: el ESCENARIO de las cinemáticas y del refugio. Un lienzo que dibuja el mapa horneado de una arena
 * (losetas + objetos ordenados por profundidad, como MapBuilder) y encima a los personajes como entidades independientes:
 * cada uno con sus sprites del juego (cuerpo + cabeza original con el mismo rig que en el campo, Footballer.ts / runLoader),
 * 8 direcciones parado y andando, caminar, correr, mirar a otro, caer, saltar y desaparecer. Cámara con centrar, seguir,
 * desplazarse, zoom suave y temblor; capas de ambiente por escenario (fiesta, apocalipsis, noche, alarma, amanecer) y
 * niebla. Sin Phaser: solo DOM + canvas, se destruye al salir.
 *
 * Los minisprites propios del evento (`art.overworld`) sustituirán a estos cuando el autor los proporcione; mientras, los
 * infectados son su futbolista con un filtro de infección.
 */
import type { Manifest, MapInfo, RosterEntry, UnitInfo } from '../../data/manifest';
import { ROGUE_BY_KEY, ROGUE_CHARS, ROGUE_EXTRAS, ROGUE_STAGES, type RogueMood } from '../../data/rogue';
import { recolor, type Skin } from '../../game/skin';
import { ownRunAnim } from '../../game/rig';

const CELL = 32;
const imgCache = new Map<string, Promise<HTMLImageElement | null>>();
export const loadImg = (src: string) => {
  let p = imgCache.get(src);
  if (!p) { p = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); imgCache.set(src, p); }
  return p;
};

type Sheet = { img: (CanvasImageSource & { width: number; height: number }) | null; fw: number; fh: number; ox: number; oy: number; cols: number };
export interface Actor {
  id: string; who: string;
  /** la equipación con la que se pintó (la del mugshot si habla) */
  kitKey?: string;
  x: number; y: number; dir: number;
  path: { x: number; y: number }[]; speed: number; moving: boolean;
  form: 'normal' | 'infectado';
  hidden: boolean; fallen: boolean; jumpT: number; t0: number;
  emote: string; emoteUntil: number; emoteAt?: number;
  tint: string | null;
  /** jugador (rig de cuerpo + cabeza) o unidad (hoja propia) */
  kind: 'player' | 'unit';
  body?: Sheet; head?: Sheet; unit?: Sheet & { anims: UnitInfo['animations'] };
  /** los infectados del evento: la cabeza de su original (sano) y la de zombi (ya con su piel: sin el filtro verde) */
  headSane?: Sheet; headZombie?: Sheet; bodySane?: Sheet; bodyZombie?: Sheet;
  entry?: RosterEntry; done?: () => void;
  /** hoja de cuerpo completo propia del evento (art.overworld): sin cuerpo aparte */
  full?: boolean;
  /** su hoja es un minisprite de Inazuma Rogue (corre con su propio ciclo, rig.ts ownRunAnim) */
  irSheet?: boolean;
  /** (autor) con la equipación que pide la escena (prólogo: Inazuma Japan, Nakata All Stars): su cabeza original sobre ella, no su minisprite entero */
  kitted?: boolean;
  /** los infectados con minisprite propio: solo el de zombi es de cuerpo completo (sano, cuerpo + cabeza de su original) */
  fullZombie?: boolean;
  /** próximo polvo al correr */
  dustT?: number;
}
/** partícula del mundo: polvo, contagio, chispas... (amb: del ambiente, se dibuja encima de la noche) */
type Part = { x: number; y: number; vx: number; vy: number; g: number; life: number; max: number; size: number; color: string;
  shape: 'sq' | 'puff' | 'conf' | 'glow'; rot: number; vr: number; amb?: boolean };
export type Burst = 'dust' | 'thud' | 'infect' | 'spark' | 'heal';
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[(Math.random() * xs.length) | 0];

const MOOD_FILTER: Record<RogueMood, string> = {
  // sin hue-rotate: girar el tono volvía rosa la hierba y azul la hoguera; el color lo pone la capa .rgs-mood
  fiesta: 'saturate(1.1) brightness(1.04)',
  apocalipsis: 'saturate(.5) contrast(1.06) brightness(.86) sepia(.22)',
  noche: 'saturate(.7) contrast(1.05)', // la oscuridad de la noche se pinta en el lienzo (draw), para que las luces brillen
  alarma: 'saturate(.4) brightness(.66) contrast(1.12)',
  amanecer: 'saturate(.9) brightness(.98) sepia(.3)',
};

/** los protagonistas de la escena: ni figurantes ni la horda */
const isCast = (a: Actor) => !/^(extra:|zombi)/.test(a.who ?? '') && !/^(hz|zl|v\d|d\d|g\d|m\d|s\d)/.test(a.id);

export class RogueStageView {
  readonly el: HTMLDivElement;
  readonly cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private map: MapInfo | null = null;
  private tiles: { x: number; y: number; img: HTMLImageElement }[] = [];
  private props: { x: number; y: number; w: number; h: number; base: number; img: HTMLImageElement }[] = [];
  private spawn = { x: 0, y: 0 };
  readonly actors = new Map<string, Actor>();
  /** cámara en coordenadas del mundo (centro) y zoom de pantalla */
  cam = { x: 0, y: 0, zoom: 2 };
  private camTw: { fx: number; fy: number; fz: number; tx: number; ty: number; tz: number; t0: number; ms: number; done?: () => void } | null = null;
  private follow: string | null = null;
  private shakeUntil = 0; private shakeAmp = 0;
  private raf = 0; private last = 0; private alive = true;
  mood: RogueMood = 'apocalipsis';
  /** escena sobre una vista cenital de IE2 (en lugar de una arena): la imagen ampliada, su máscara de suelo y su color de vacío */
  private flat: { img: HTMLImageElement; scale: number; key: string } | null = null;
  private walk: Uint8Array | null = null; private mw = 0; private mh = 0; private voidColor = '#0a0f0c';
  /** rejilla transitable de la arena o de la escena horneada ('0' = suelo), para que nadie quede en una pared */
  private grid: { rows: string[]; w: number; h: number } | null = null;
  private sceneKey: string | null = null;
  /** la cámara sigue al grupo cuando el guion no la dirige (que nadie se salga de la pantalla) */
  autoCam = false;
  /** cámara en mano: un vaivén suave (las cinemáticas lo encienden) */
  sway = 0;
  /** el vehículo en marcha: traqueteo continuo y algún bache (el menú dentro de la Caravana) */
  driving = false;
  /** la cámara automática se coloca de golpe en el grupo en el próximo fotograma (al empezar una escena, aún en negro) */
  camSnap = false;
  /** el que habla: flechita encima y la cámara se le acerca un poco (cinemáticas) */
  talking: string | null = null;
  /** figurantes con vida: se giran y dan algún paso alrededor de su sitio (el refugio y las escenas) */
  private idle = new Map<string, { hx: number; hy: number; next: number }>();
  /** tamaño de los personajes (la Caravana por dentro es grande al lado de ellos: allí van más grandes) */
  actorScale = 1;
  private nextBump = 0;
  /** dibujos extra del refugio (hoguera, zona de contención): en coordenadas de mundo, por encima del suelo */
  overlay: ((ctx: CanvasRenderingContext2D, t: number) => void) | null = null;
  /** luces del mundo (abren la oscuridad de la noche) y lo que se dibuja encima de ella sin apagarse (la hoguera) */
  lights: { x: number; y: number; r: number; color: string; flicker?: number }[] = [];
  glowing: ((ctx: CanvasRenderingContext2D, t: number) => void) | null = null;
  /** partículas: las del mundo (burst, polvo al correr) y las del ambiente de cada estado (confeti, ceniza, luciérnagas...) */
  private parts: Part[] = [];
  private nextAmb = 0;
  /** el ambiente se calla hasta el próximo cambio de estado (el confeti deja de caer cuando empieza el horror) */
  hushed = false;

  constructor(private m: Manifest, parent: HTMLElement) {
    if (import.meta.env.DEV) (window as unknown as { __rgStage?: RogueStageView }).__rgStage = this; // pruebas: posiciones y cámara
    this.el = document.createElement('div');
    this.el.className = 'rgs';
    this.el.innerHTML = '<canvas></canvas><i class="rgs-fog"></i><i class="rgs-mood"></i><i class="rgs-vig"></i><i class="rgs-fade"></i>';
    parent.appendChild(this.el);
    this.cv = this.el.querySelector('canvas')!;
    this.ctx = this.cv.getContext('2d')!;
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  destroy() { this.alive = false; cancelAnimationFrame(this.raf); this.el.remove(); }

  /** carga el escenario: la arena horneada y su ambiente */
  /** turno de la última petición de escenario: una carga más lenta que llegue después (el menú de la Caravana montándose
   *  mientras empieza una escena) no pisa la escena; devuelve false si otra petición la adelantó */
  stageReq = 0;
  async setStage(stageId: string, mood?: RogueMood): Promise<boolean> {
    const req = ++this.stageReq, stale = () => req !== this.stageReq;
    this.parts = [];
    const st = ROGUE_STAGES[stageId] ?? ROGUE_STAGES.refugio;
    const map = this.m.maps.find((x) => x.id === st.arena) ?? this.m.maps[0];
    this.setMood(mood ?? st.mood);
    this.actorScale = st.id === 'caravana' ? 2.3 : 1;
    if (st.scene) {
      const key = `scene:${st.scene}`;
      if (this.sceneKey === key) return true;
      const base = `art/rogue/scenes/${st.scene}/`;
      const info = await fetch(`${base}bake.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null) as
        { rows: string[]; w: number; h: number; spawn: [number, number]; tiles: { x: number; y: number; src: string }[]; props: { x: number; y: number; w: number; h: number; src: string; base: number }[] } | null;
      if (stale()) return false;
      if (info) {
        this.map = null; this.flat = null; this.walk = null; this.sceneKey = key; this.actors.clear(); this.idle.clear();
        this.overlay = null; this.lights = []; this.glowing = null;
        this.grid = { rows: info.rows, w: info.w, h: info.h };
        // el centro de la escena: la zona despejada más amplia cerca del punto de aparición (el grupo cabe sin rodeos)
        const [ax, ay] = openSpot(info.rows, info.w, info.h, info.spawn[0], info.spawn[1]);
        this.spawn = { x: ax * CELL + CELL / 2, y: ay * CELL + CELL / 2 };
        this.cam.x = this.spawn.x; this.cam.y = this.spawn.y;
        const [tiles, props] = await Promise.all([
          Promise.all(info.tiles.map(async (t) => ({ x: t.x, y: t.y, img: await loadImg(base + t.src) }))),
          Promise.all(info.props.map(async (p) => ({ ...p, img: await loadImg(base + p.src) }))),
        ]);
        if (stale()) return false;
        this.tiles = tiles.filter((t): t is { x: number; y: number; img: HTMLImageElement } => !!t.img);
        this.props = props.filter((p): p is typeof p & { img: HTMLImageElement } => !!p.img);
        return true;
      }
    }
    if (st.map) {
      if (this.flat?.key === st.map.src) return true;
      const img = await loadImg(st.map.src);
      if (stale()) return false;
      if (img) {
        this.map = null; this.tiles = []; this.props = []; this.actors.clear(); this.idle.clear(); this.sceneKey = null; this.grid = null;
        this.overlay = null; this.lights = []; this.glowing = null;
        this.flat = { img, scale: st.map.scale, key: st.map.src };
        this.buildWalk(img);
        this.cam.x = this.spawn.x; this.cam.y = this.spawn.y;
        return true;
      }
    }
    if (this.map?.id === map.id && !this.flat && !this.sceneKey) return true;
    this.flat = null; this.walk = null; this.sceneKey = null;
    this.map = map;
    this.actors.clear(); this.idle.clear();
    // otro mapa: fuera la decoración del anterior (la hoguera y la valla del refugio)
    this.overlay = null; this.lights = []; this.glowing = null;
    const bp = map.blueprint as unknown as { spawn: [number, number]; rows: string[]; w: number; h: number };
    this.grid = { rows: bp.rows, w: bp.w, h: bp.h };
    this.spawn = { x: bp.spawn[0] * CELL + CELL / 2, y: bp.spawn[1] * CELL + CELL / 2 };
    this.cam.x = this.spawn.x; this.cam.y = this.spawn.y;
    const bk = map.baked;
    if (!bk) { this.tiles = []; this.props = []; return true; }
    const [tiles, props] = await Promise.all([
      Promise.all(bk.tiles.map(async (t) => ({ x: t.x, y: t.y, img: await loadImg(bk.base + t.src) }))),
      Promise.all(bk.props.map(async (p) => ({ ...p, img: await loadImg(bk.base + p.src) }))),
    ]);
    if (stale()) return false;
    this.tiles = tiles.filter((t): t is { x: number; y: number; img: HTMLImageElement } => !!t.img);
    this.props = props.filter((p): p is typeof p & { img: HTMLImageElement } => !!p.img);
    return true;
  }
  setMood(mood: RogueMood) {
    this.mood = mood;
    this.el.dataset.mood = mood;
    this.hushed = false;
    this.cv.style.filter = MOOD_FILTER[mood];
  }
  /** celdas relativas al punto de aparición -> mundo */
  w(at: [number, number]) { return this.snap({ x: this.spawn.x + at[0] * CELL, y: this.spawn.y + at[1] * CELL }); }
  /** la máscara de suelo de una vista cenital: todo lo que no es el color de vacío del fondo; el punto de aparición es el
   *  sitio más amplio (el más lejos de cualquier pared) */
  private buildWalk(img: HTMLImageElement) {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height;
    const vr = d[0], vg = d[1], vb = d[2];
    this.voidColor = `rgb(${vr},${vg},${vb})`;
    const walk = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const o = i * 4;
      walk[i] = d[o + 3] > 0 && Math.abs(d[o] - vr) + Math.abs(d[o + 1] - vg) + Math.abs(d[o + 2] - vb) > 40 ? 1 : 0;
    }
    // distancia a la pared más cercana (BFS desde todo lo que no es suelo)
    const dist = new Int32Array(W * H).fill(-1), q: number[] = [];
    for (let i = 0; i < W * H; i++) if (!walk[i]) { dist[i] = 0; q.push(i); }
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % W, y = (i / W) | 0;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx; if (dist[j] >= 0) continue; dist[j] = dist[i] + 1; q.push(j);
      }
    }
    let best = 0, bi = (H >> 1) * W + (W >> 1);
    for (let i = 0; i < W * H; i++) if (dist[i] > best) { best = dist[i]; bi = i; }
    this.walk = walk; this.mw = W; this.mh = H;
    const s = this.flat!.scale;
    this.spawn = { x: (bi % W + 0.5) * s, y: (((bi / W) | 0) + 0.5) * s };
  }
  /** en una vista cenital, el punto de suelo más cercano (nadie se queda dentro de una pared) */
  snap(p: { x: number; y: number }) {
    if (!this.flat && this.grid) { // arena o escena horneada: la celda de suelo más cercana
      const g = this.grid, cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL);
      const ok = (x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h && g.rows[y][x] === '0';
      if (ok(cx, cy)) return p;
      for (let r = 1; r < 30; r++) for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[cx + k, cy - r], [cx + k, cy + r], [cx - r, cy + k], [cx + r, cy + k]]) if (ok(x, y)) return { x: (x + 0.5) * CELL, y: (y + 0.5) * CELL };
      }
      return p;
    }
    if (!this.flat || !this.walk) return p;
    const s = this.flat.scale, W = this.mw, H = this.mh;
    const mx = Math.max(0, Math.min(W - 1, Math.floor(p.x / s))), my = Math.max(0, Math.min(H - 1, Math.floor(p.y / s)));
    const ok = (x: number, y: number) => x >= 2 && y >= 2 && x < W - 2 && y < H - 2 && this.walk![y * W + x] && this.walk![(y - 2) * W + x] && this.walk![y * W + x - 2] && this.walk![y * W + x + 2];
    if (ok(mx, my)) return p;
    for (let r = 1; r < 80; r++) {
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[mx + k, my - r], [mx + k, my + r], [mx - r, my + k], [mx + r, my + k]]) if (ok(x, y)) return { x: (x + 0.5) * s, y: (y + 0.5) * s };
      }
    }
    return p;
  }
  /** vuelve a encuadrar el escenario (al empezar una escena) */
  resetCam(zoom = 2) { this.finishCam(); this.follow = null; this.cam = { x: this.spawn.x, y: this.spawn.y, zoom }; }
  get stageName() { return this.map?.name ?? ''; }

  // ---------------------------------------------------------------- personajes

  /** `kit`: equipación del juego (manifest.kits, p. ej. Inazuma_Japan_A) en lugar del cuerpo del Raimon, con la piel del jugador */
  async spawnActor(id: string, who: string, at: [number, number], face = 4, form: 'normal' | 'infectado' = 'normal', kit?: string, raw = false) {
    // raw: tal cual (sentado en un banco o un asiento, que no son suelo transitable)
    const p = raw ? { x: this.spawn.x + at[0] * CELL, y: this.spawn.y + at[1] * CELL } : this.w(at);
    const a: Actor = { id, who, x: p.x, y: p.y, dir: face, path: [], speed: 70, moving: false, form, hidden: false, fallen: false, jumpT: -1, t0: performance.now() + Math.random() * 400, emote: '', emoteUntil: 0, tint: null, kind: 'player' };
    if (kit) a.kitKey = kit;
    this.idle.delete(id); // un figurante nuevo con el mismo id vuelve a tomar su sitio
    this.actors.set(id, a);
    const roster = (rid: number) => this.m.roster.find((x) => x.id === rid);
    let entry: RosterEntry | undefined, unit: UnitInfo | undefined;
    // el original de un infectado (prólogo: id:1024 Erik…) es su personaje del evento: igual mientras está sano, y al
    // infectarse (paso swap) su minisprite de zombi en vez del filtro verde
    const zc = who.startsWith('id:') ? ROGUE_CHARS.find((c) => c.side === 'infectado' && c.base === Number(who.slice(3))) : undefined;
    if (zc) entry = roster(zc.id) ?? roster(zc.base);
    else if (who.startsWith('id:')) entry = roster(Number(who.slice(3)));
    else if (who.startsWith('extra:')) {
      const ex = ROGUE_EXTRAS[who.slice(6)];
      a.tint = ex?.tint ?? null;
      // hoja propia del evento (tools/rogue_extras_sprites.py), con el formato de las unidades
      if (ex?.full) {
        const img = await loadImg(ex.full);
        const body = this.m.bodies.field!;
        a.body = { img: null, fw: body.frameW, fh: body.frameH, ox: body.originX, oy: body.originY, cols: body.columns };
        a.head = { img, fw: 32, fh: 32, ox: 16, oy: 31, cols: 16 }; a.full = true;
        return a;
      }
      if (ex?.sheet) unit = await fetch(ex.sheet).then((r) => (r.ok ? r.json() as Promise<UnitInfo> : undefined)).catch(() => undefined);
      if (!unit && ex?.unit) unit = this.m.units.find((u) => u.id === ex.unit);
      else if (ex?.roster) entry = roster(ex.roster);
      if (who === 'extra:zombi') {
        // (autor: «que sean sprites diferentes») cada infectado es un futbolista distinto con la equipación de otro equipo,
        // con el tono de infectado (verdoso, apagado) en lugar de un tinte plano que se come el detalle
        a.form = 'infectado'; a.tint = null;
        const h = [...id].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
        const pool = this.zombiePool();
        if (pool.people.length) entry = pool.people[h % pool.people.length];
        if (!kit && pool.kits.length) kit = pool.kits[(h >>> 5) % pool.kits.length];
      }
    } else {
      const c = ROGUE_BY_KEY.get(who);
      // su variante del evento (con su minisprite propio si lo tiene) o, si faltara, el original
      if (c) entry = roster(c.id) ?? roster(c.base);
    }
    if (unit) {
      a.kind = 'unit';
      a.unit = { img: await loadImg(unit.texture), fw: unit.frameW, fh: unit.frameH, ox: unit.originX, oy: unit.originY, cols: unit.columns, anims: unit.animations };
    } else if (entry) {
      a.entry = entry;
      const body = this.m.bodies[entry.body] ?? this.m.bodies.field!;
      // cuerpo: la equipación pedida o la del Raimon, y siempre con los tonos de piel del jugador (como skin.ts en el campo)
      const k = kit ? this.m.kits?.[kit] : null, gk = entry.body === 'gk';
      const src = (k && (gk ? k.gk : k.field)) || body.texture;
      const from = (k ? (gk ? k.gkSkin : k.fieldSkin) : body.skin) as Skin | null | undefined;
      const raw = await loadImg(src);
      const img = raw && from && entry.skin && JSON.stringify(from) !== JSON.stringify(entry.skin) ? recolor(`rg:${src}`, raw, from, entry.skin as Skin) : raw;
      a.body = { img, fw: body.frameW, fh: body.frameH, ox: body.originX, oy: body.originY, cols: body.columns };
      const h = entry.head;
      a.head = { img: await loadImg(h.texture), fw: h.frameW, fh: h.frameH, ox: h.originX, oy: h.originY, cols: h.columns };
      const rc = ROGUE_BY_KEY.get(who) ?? zc;
      if (rc?.side === 'infectado' && (rc.art.head || rc.art.overworld)) { // las dos cabezas: se cambia sola al infectarse (paso swap)
        a.headZombie = a.head; a.bodyZombie = a.body;
        const orig = roster(rc.base), base = orig?.head;
        if (base) a.headSane = { img: await loadImg(base.texture), fw: base.frameW, fh: base.frameH, ox: base.originX, oy: base.originY, cols: base.columns };
        // sano, con la piel de su original
        const img2 = raw && from && orig?.skin && JSON.stringify(from) !== JSON.stringify(orig.skin) ? recolor(`rg:${src}:${rc.base}`, raw, from, orig.skin as Skin) : raw;
        a.bodySane = { img: img2, fw: body.frameW, fh: body.frameH, ox: body.originX, oy: body.originY, cols: body.columns };
      }
      // su minisprite del evento con la ropa incluida, en lugar de cabeza + cuerpo (los infectados, solo ya infectados)
      const ow = rc?.art.overworld;
      if (ow && kit && rc?.side !== 'infectado') { // la escena pide equipación: el minisprite del autor lleva la del Raimon
        const base = roster(rc!.base)?.head;
        if (base) { a.head = { img: await loadImg(base.texture), fw: base.frameW, fh: base.frameH, ox: base.originX, oy: base.originY, cols: base.columns }; a.kitted = true; }
      } else if (ow) {
        const img2 = await loadImg(ow);
        if (img2) {
          const s: Sheet = { img: img2, fw: 32, fh: 32, ox: 16, oy: 31, cols: 16 };
          if (a.headZombie) { a.headZombie = s; a.fullZombie = true; } else { a.head = s; a.full = true; }
          a.irSheet = true;
        }
      }
    }
    return a;
  }
  /** futbolistas y equipaciones para los infectados genéricos (variados, siempre los mismos para el mismo id) */
  private zombies: { people: RosterEntry[]; kits: string[] } | null = null;
  private zombiePool() {
    if (this.zombies) return this.zombies;
    const people = this.m.roster.filter((p) => !p.exclusive && (p.rarity === 'comun' || p.rarity === 'raro') && p.body !== 'gk' && p.head?.texture);
    const step = Math.max(1, Math.floor(people.length / 48));
    this.zombies = { people: people.filter((_, i) => i % step === 0).slice(0, 48), kits: Object.keys(this.m.kits ?? {}).filter((k) => !/Japan|Raimon/i.test(k)) };
    return this.zombies;
  }
  /** camina (o corre) hasta una celda relativa; resuelve al llegar */
  moveTo(id: string, at: [number, number], run = false): Promise<void> {
    const a = this.actors.get(id);
    if (!a) return Promise.resolve();
    const p = this.w(at);
    a.path = this.route(a, p); a.speed = run ? 150 : 72; a.moving = true; a.hidden = false;
    return new Promise((res) => { a.done?.(); a.done = res; });
  }
  /** camino por la rejilla transitable (escenas horneadas y arenas), en tramos rectos; sin rejilla, en línea recta */
  private route(from: { x: number; y: number }, to: { x: number; y: number }) {
    const g = this.grid;
    if (this.flat || !g) return [to];
    const W = g.w, H = g.h, ok = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && g.rows[y][x] === '0';
    const sx = Math.floor(from.x / CELL), sy = Math.floor(from.y / CELL), tx = Math.floor(to.x / CELL), ty = Math.floor(to.y / CELL);
    if (!ok(sx, sy) || !ok(tx, ty) || (sx === tx && sy === ty)) return [to];
    const prev = new Int32Array(W * H).fill(-1), q = [sy * W + sx];
    prev[sy * W + sx] = sy * W + sx;
    const N = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (let h = 0; h < q.length && q.length < 60000; h++) {
      const c = q[h], cx = c % W, cy = (c / W) | 0;
      if (cx === tx && cy === ty) break;
      for (const [dx, dy] of N) {
        const nx = cx + dx, ny = cy + dy, k = ny * W + nx;
        if (!ok(nx, ny) || prev[k] >= 0 || (dx && dy && (!ok(cx + dx, cy) || !ok(cx, cy + dy)))) continue;
        prev[k] = c; q.push(k);
      }
    }
    if (prev[ty * W + tx] < 0) return [to];
    const cells: number[] = [];
    for (let c = ty * W + tx; c !== sy * W + sx; c = prev[c]) cells.push(c);
    cells.reverse();
    // solo los giros: tramos rectos, sin pasos de celda en celda
    const pts: { x: number; y: number }[] = [];
    let ld = -1;
    for (let i = 0; i < cells.length - 1; i++) {
      const d = cells[i + 1] - cells[i];
      if (d !== ld && i) pts.push({ x: (cells[i] % W + 0.5) * CELL, y: (((cells[i] / W) | 0) + 0.5) * CELL });
      ld = d;
    }
    pts.push(to);
    return pts;
  }
  face(id: string, dir: number) { const a = this.actors.get(id); if (a) a.dir = ((dir % 8) + 8) % 8; }
  faceTo(id: string, other: string) {
    const a = this.actors.get(id), b = this.actors.get(other);
    if (a && b && a !== b) a.dir = dirOf(b.x - a.x, b.y - a.y);
  }
  /** salta todos los movimientos en curso a su destino (saltar escena) */
  finishMoves() {
    for (const a of this.actors.values()) if (a.moving && a.path.length) { const p = a.path[a.path.length - 1]; a.x = p.x; a.y = p.y; a.moving = false; a.path = []; a.done?.(); a.done = undefined; }
  }

  // ---------------------------------------------------------------- cámara

  camTo(pt: { x: number; y: number }, zoom = this.cam.zoom, ms = 800): Promise<void> {
    this.follow = null;
    // un movimiento nuevo cierra el anterior: quien lo esperaba sigue (si no, la escena se quedaba parada para siempre)
    const old = this.camTw; this.camTw = null; old?.done?.();
    if (ms <= 0) { this.cam = { x: pt.x, y: pt.y, zoom }; return Promise.resolve(); }
    return new Promise((res) => { this.camTw = { fx: this.cam.x, fy: this.cam.y, fz: this.cam.zoom, tx: pt.x, ty: pt.y, tz: zoom, t0: performance.now(), ms, done: res }; });
  }
  /** termina de golpe el movimiento de cámara en curso (saltar escena) */
  finishCam() { const w = this.camTw; if (!w) return; this.camTw = null; this.cam = { x: w.tx, y: w.ty, zoom: w.tz }; w.done?.(); }
  followActor(id: string | null) { this.follow = id; }
  /** (autor: «la cámara ha de seguir al que habla o hacerle zoom; Erik sale tapado») si el que habla queda fuera de la zona
   *  visible por encima del cuadro de diálogo (`boxTop`, px del lienzo), la cámara va hacia él; en un grito se acerca un poco */
  frameSpeaker(id: string, boxTop: number, push = false) {
    const a = this.actors.get(id);
    if (!a || a.hidden || this.follow || this.camTw) return;
    const W = this.cv.clientWidth, H = this.cv.clientHeight, z = this.cam.zoom;
    const sx = (a.x - this.cam.x) * z + W / 2, feet = (a.y - this.cam.y) * z + H / 2, head = feet - 44 * this.actorScale * z;
    const top = Math.min(boxTop, H) - 12;
    const ok = sx > W * 0.12 && sx < W * 0.88 && head > H * 0.08 && feet < top;
    if (ok && !push) return;
    const tz = push ? Math.min(3.6, z * 1.18) : z;
    // sus pies a media altura de la zona libre, centrado en horizontal
    const ty = a.y - (top * 0.55 - H / 2) / tz;
    // con la cámara automática basta con decirle que mire al que habla, subiendo el encuadre por encima del cuadro
    this.boxLift = H / 2 - top * 0.55;
    if (this.autoCam && !push) { this.talkFocus = true; return; }
    void this.camTo({ x: a.x, y: ty }, tz, push ? 380 : 650);
  }
  /** cámara automática: el que habla pesa más que el grupo, y el encuadre sube por encima del cuadro de diálogo */
  private talkFocus = false;
  private boxLift = 0;
  shake(ms = 400, amp = 2) { this.shakeUntil = performance.now() + ms; this.shakeAmp = amp; }
  /** un bocadillo encima de alguien (!, ?, …, ♪) que aparece con un pequeño rebote */
  emote(id: string, text: string, ms = 1400) {
    const a = this.actors.get(id);
    if (a) { a.emote = text; a.emoteAt = performance.now(); a.emoteUntil = a.emoteAt + ms; }
  }

  // ---------------------------------------------------------------- partículas

  /** un estallido de partículas en un punto del mundo (los pies o el pecho de alguien) */
  burst(x: number, y: number, kind: Burst) {
    if (REDUCED && kind !== 'infect') return;
    const add = (n: number, f: () => Omit<Part, 'x' | 'y' | 'rot' | 'vr'> & { dx?: number; dy?: number }) => {
      for (let i = 0; i < n; i++) { const p = f(); this.parts.push({ ...p, x: x + (p.dx ?? 0), y: y + (p.dy ?? 0), rot: rnd(0, 6.3), vr: rnd(-8, 8) }); }
    };
    const dust = ['#cfc3a4', '#b5a88a', '#e2d8bd'];
    if (kind === 'dust') add(3, () => ({ vx: rnd(-22, 22), vy: rnd(-22, -8), g: 0, life: 0, max: rnd(0.35, 0.55), size: rnd(2.5, 4), color: pick(dust), shape: 'puff', dx: rnd(-4, 4) }));
    if (kind === 'thud') add(12, () => { const s = Math.random() < 0.5 ? -1 : 1; return { vx: s * rnd(25, 70), vy: rnd(-26, -4), g: 30, life: 0, max: rnd(0.45, 0.75), size: rnd(3, 5.5), color: pick(dust), shape: 'puff', dx: s * rnd(2, 10) }; });
    if (kind === 'infect') add(22, () => ({ vx: rnd(-80, 80), vy: rnd(-140, -40), g: 300, life: 0, max: rnd(0.5, 0.9), size: rnd(1.5, 3), color: pick(['#7fd040', '#4f9a2a', '#b8f070', '#2f6a1a']), shape: 'sq', dy: rnd(-6, 6) }));
    if (kind === 'spark') add(14, () => { const a = rnd(0, 6.3), v = rnd(60, 150); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, life: 0, max: rnd(0.22, 0.4), size: rnd(1.5, 2.5), color: pick(['#fff6c0', '#ffe24a', '#ffb020']), shape: 'sq' }; });
    if (kind === 'heal') add(16, () => ({ vx: rnd(-18, 18), vy: rnd(-60, -25), g: -10, life: 0, max: rnd(0.7, 1.2), size: rnd(1.5, 2.5), color: pick(['#ffffff', '#c8ffd8', '#ffe9a0']), shape: 'glow', dx: rnd(-10, 10), dy: rnd(-4, 8) }));
  }
  /** el ambiente: unas pocas partículas por la vista, según el estado (nada dentro de la Caravana en marcha) */
  private ambient(t: number) {
    if (REDUCED || this.driving || this.hushed || t < this.nextAmb) return;
    const n = this.parts.reduce((k, p) => k + (p.amb ? 1 : 0), 0);
    const cap = { fiesta: 70, apocalipsis: 45, noche: 22, alarma: 30, amanecer: 30 }[this.mood];
    this.nextAmb = t + (this.mood === 'fiesta' ? 45 : 110);
    if (n >= cap) return;
    const hw = this.cv.clientWidth / 2 / this.cam.zoom, hh = this.cv.clientHeight / 2 / this.cam.zoom;
    const x = this.cam.x + rnd(-hw, hw), y = this.cam.y + rnd(-hh, hh), top = this.cam.y - hh - 6;
    const base = { life: 0, rot: rnd(0, 6.3), vr: rnd(-3, 3), amb: true };
    switch (this.mood) {
      case 'fiesta': // confeti que cae dando vueltas
        this.parts.push({ ...base, x, y: top, vx: rnd(-14, 14), vy: rnd(28, 52), g: 0, max: 9, size: rnd(1.6, 2.6), color: pick(['#ffe24a', '#ff5a5a', '#4fb3ff', '#7fe08a', '#ff9de0', '#ffffff']), shape: 'conf', vr: rnd(-9, 9) });
        break;
      case 'apocalipsis': // ceniza que cae despacio con el viento
        this.parts.push({ ...base, x: x - 40, y: top, vx: rnd(6, 16), vy: rnd(7, 16), g: 0, max: 14, size: rnd(0.8, 1.7), color: pick(['#c9c4b4', '#9c978a', '#ddd8c8']), shape: 'conf', vr: rnd(-2, 2) });
        break;
      case 'noche': // luciérnagas que parpadean
        this.parts.push({ ...base, x, y, vx: rnd(-6, 6), vy: rnd(-6, 6), g: 0, max: rnd(3, 5.5), size: rnd(1.2, 1.9), color: '#d8ff7a', shape: 'glow' });
        break;
      case 'alarma': // brasas que suben
        this.parts.push({ ...base, x, y: this.cam.y + hh + 4, vx: rnd(-8, 8), vy: rnd(-34, -18), g: 0, max: rnd(5, 8), size: rnd(1, 1.8), color: pick(['#ff7a3a', '#ffb020', '#ff4a2a']), shape: 'glow' });
        break;
      case 'amanecer': // motas doradas al sol
        this.parts.push({ ...base, x, y, vx: rnd(-3, 5), vy: rnd(-5, 2), g: 0, max: rnd(4, 7), size: rnd(0.8, 1.5), color: '#ffe7a8', shape: 'glow' });
        break;
    }
  }
  private stepParts(dt: number, t: number) {
    // polvo a los pies de quien corre
    for (const a of this.actors.values()) {
      if (a.hidden || !a.moving || a.speed < 120 || t < (a.dustT ?? 0)) continue;
      a.dustT = t + 110; this.burst(a.x, a.y, 'dust');
    }
    this.ambient(t);
    let w = 0;
    for (const p of this.parts) {
      p.life += dt;
      if (p.life >= p.max) continue;
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.shape === 'conf' && p.amb) p.x += Math.sin(t / 400 + p.rot) * 0.25; // vaivén al caer
      this.parts[w++] = p;
    }
    this.parts.length = w;
  }
  private drawParts(c: CanvasRenderingContext2D, amb: boolean, t: number) {
    for (const p of this.parts) {
      if (!!p.amb !== amb) continue;
      const k = p.life / p.max;
      // aparece y se va suave (el ambiente), se apaga al final (los estallidos)
      c.globalAlpha = p.amb ? Math.min(1, k * 6, (1 - k) * 4) : 1 - k * k;
      c.fillStyle = p.color;
      if (p.shape === 'puff') { const r = p.size * (0.6 + k * 1.2); c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill(); }
      else if (p.shape === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size, -p.size * 0.45 * Math.abs(Math.cos(p.rot * 2)) - 0.3, p.size * 2, p.size * 0.9 * Math.abs(Math.cos(p.rot * 2)) + 0.6); c.restore(); }
      else if (p.shape === 'glow') {
        if (p.amb && this.mood === 'noche') c.globalAlpha *= 0.35 + 0.65 * Math.abs(Math.sin(t / 260 + p.rot * 3)); // parpadeo
        c.save(); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3); g.addColorStop(0, p.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(p.x - p.size * 3, p.y - p.size * 3, p.size * 6, p.size * 6); c.restore();
        c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    c.globalAlpha = 1;
  }
  fade(to: 'black' | 'clear', ms = 600): Promise<void> {
    const f = this.el.querySelector<HTMLElement>('.rgs-fade')!;
    f.style.transition = `opacity ${ms}ms`;
    f.style.opacity = to === 'black' ? '1' : '0';
    return new Promise((res) => window.setTimeout(res, ms));
  }
  /** pantalla -> mundo (para tocar objetos del refugio) */
  toWorld(cx: number, cy: number) {
    const r = this.cv.getBoundingClientRect();
    return { x: this.cam.x + (cx - r.left - r.width / 2) / this.cam.zoom, y: this.cam.y + (cy - r.top - r.height / 2) / this.cam.zoom };
  }

  // ---------------------------------------------------------------- bucle

  private frame(t: number) {
    if (!this.alive) return;
    this.raf = requestAnimationFrame((n) => this.frame(n));
    const dt = Math.min(0.05, (t - (this.last || t)) / 1000); this.last = t;
    this.step(dt, t);
    this.draw(t);
  }
  private step(dt: number, t: number) {
    for (const a of this.actors.values()) {
      if (!a.moving || !a.path.length) continue;
      const p = a.path[0], dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy);
      a.dir = dirOf(dx, dy);
      const s = a.speed * dt;
      if (d <= s) { a.x = p.x; a.y = p.y; a.path.shift(); if (!a.path.length) { a.moving = false; a.done?.(); a.done = undefined; } }
      else { a.x += (dx / d) * s; a.y += (dy / d) * s; }
    }
    if (this.camTw) {
      const k = Math.min(1, (t - this.camTw.t0) / this.camTw.ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      this.cam.x = this.camTw.fx + (this.camTw.tx - this.camTw.fx) * e;
      this.cam.y = this.camTw.fy + (this.camTw.ty - this.camTw.fy) * e;
      this.cam.zoom = this.camTw.fz + (this.camTw.tz - this.camTw.fz) * e;
      if (k >= 1) { const d = this.camTw.done; this.camTw = null; d?.(); }
    }
    // figurantes: cada pocos segundos se giran o dan unos pasos alrededor de donde aparecieron; los zombis se tambalean
    for (const a of this.actors.values()) {
      if (a.hidden || a.moving || !/^(v\d|d\d|g\d|m\d|s\d|zl\d)/.test(a.id)) continue;
      let st = this.idle.get(a.id);
      if (!st) { st = { hx: a.x, hy: a.y, next: t + 800 + Math.random() * 2500 }; this.idle.set(a.id, st); }
      if (t < st.next) continue;
      const zombie = a.id.startsWith('zl');
      st.next = t + (zombie ? 1200 : 2200) + Math.random() * 3200;
      if (Math.random() < (zombie ? 0.75 : 0.45)) {
        const r = (zombie ? 1.6 : 1.1) * CELL, to = this.snap({ x: st.hx + (Math.random() - 0.5) * 2 * r, y: st.hy + (Math.random() - 0.5) * 2 * r });
        a.path = this.route(a, to); a.speed = zombie ? 22 : 34; a.moving = true;
      } else a.dir = (a.dir + (Math.random() < 0.5 ? 1 : 7)) % 8;
    }
    if (this.autoCam && !this.camTw && !this.follow) {
      let n = 0, sx = 0, sy = 0;
      // el grupo, no los figurantes ni la horda (si solo hay figurantes, todos)
      const cast = [...this.actors.values()].filter((a) => !a.hidden && isCast(a));
      for (const a of cast.length ? cast : [...this.actors.values()].filter((x) => !x.hidden)) { n++; sx += a.x; sy += a.y; }
      if (n) {
        let tx = sx / n, ty = sy / n;
        const sp = this.talking ? this.actors.get(this.talking) : null; // un tercio del camino hacia el que habla
        if (sp && !sp.hidden) { const w = this.talkFocus ? 0.85 : 0.35; tx += (sp.x - tx) * w; ty += (sp.y - ty) * w; ty += this.boxLift / this.cam.zoom; }
        else this.talkFocus = false;
        const k = this.camSnap ? 1 : Math.min(1, dt * 1.6); this.camSnap = false; this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - 16 - this.cam.y) * k;
      }
    }
    const f = this.follow ? this.actors.get(this.follow) : null;
    if (f) { this.cam.x += (f.x - this.cam.x) * Math.min(1, dt * 5); this.cam.y += (f.y - 16 - this.cam.y) * Math.min(1, dt * 5); }
    this.stepParts(dt, t);
  }
  private draw(t: number) {
    const cv = this.cv, dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(1, Math.round(cv.clientWidth * dpr)), H = Math.max(1, Math.round(cv.clientHeight * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.fillStyle = this.flat ? this.voidColor : '#0a0f0c'; c.fillRect(0, 0, W, H);
    const z = this.cam.zoom * dpr;
    let sx = 0, sy = 0;
    if (t < this.shakeUntil) { sx = (Math.random() - 0.5) * this.shakeAmp * 2; sy = (Math.random() - 0.5) * this.shakeAmp * 2; }
    if (this.sway) { sx += Math.sin(t / 1300) * this.sway + Math.sin(t / 470) * this.sway * 0.3; sy += Math.cos(t / 1700) * this.sway * 0.8; }
    if (this.driving) {
      sx += Math.sin(t / 61) * 0.35 + Math.sin(t / 23) * 0.2; sy += Math.sin(t / 37) * 0.45;
      if (t > this.nextBump) { this.nextBump = t + 2500 + Math.random() * 4000; this.shake(260, 1.6); }
    }
    const ox = Math.round(W / 2 - (this.cam.x + sx) * z), oy = Math.round(H / 2 - (this.cam.y + sy) * z);
    c.setTransform(z, 0, 0, z, ox, oy);
    const vx0 = -ox / z, vy0 = -oy / z, vx1 = vx0 + W / z, vy1 = vy0 + H / z;
    if (this.flat) c.drawImage(this.flat.img, 0, 0, this.flat.img.width * this.flat.scale, this.flat.img.height * this.flat.scale);
    for (const tl of this.tiles) if (tl.x < vx1 && tl.x + 1024 > vx0 && tl.y < vy1 && tl.y + 1024 > vy0) c.drawImage(tl.img, tl.x, tl.y);
    if (this.sceneKey === 'scene:lab-room') this.drawLabFloor(c, vx0, vy0, vx1, vy1);
    this.overlay?.(c, t);
    // objetos y personajes ordenados por profundidad
    const list: { y: number; draw: () => void }[] = [];
    for (const p of this.props) if (p.x < vx1 && p.x + p.w > vx0 && p.y < vy1 && p.y + p.h > vy0) list.push({ y: p.y + p.base, draw: () => c.drawImage(p.img, p.x, p.y) });
    for (const a of this.actors.values()) if (!a.hidden) list.push({ y: a.y, draw: () => this.drawActor(c, a, t) });
    list.sort((p, q) => p.y - q.y);
    for (const it of list) it.draw();
    this.drawParts(c, false, t);
    // noche: oscuridad azulada sobre todo y las luces la abren; lo que brilla va encima, sin apagarse
    if (this.mood === 'noche') this.drawNight(c, t, W, H, z, ox, oy);
    this.glowing?.(c, t);
    this.drawParts(c, true, t);
    const sp = this.talking ? this.actors.get(this.talking) : null;
    if (sp && !sp.hidden) { // flechita amarilla que bota encima del que habla
      const by = sp.y - 44 - Math.abs(Math.sin(t / 180)) * 4;
      c.fillStyle = '#000'; c.beginPath(); c.moveTo(sp.x - 6, by - 1); c.lineTo(sp.x + 6, by - 1); c.lineTo(sp.x, by + 7); c.closePath(); c.fill();
      c.fillStyle = '#ffe24a'; c.beginPath(); c.moveTo(sp.x - 4, by); c.lineTo(sp.x + 4, by); c.lineTo(sp.x, by + 5); c.closePath(); c.fill();
    }
    // bocadillos: aparecen con un rebote, flotan un poco y se encogen al irse
    for (const a of this.actors.values()) if (!a.hidden && a.emote && t < a.emoteUntil) {
      const age = t - (a.emoteAt ?? a.emoteUntil - 1400), left = a.emoteUntil - t;
      const k = Math.min(1, age / 160), s = (k < 1 ? 0.4 + 0.75 * Math.sin(k * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1) * Math.min(1, left / 140);
      const bx = Math.round(a.x + 10), by = Math.round(a.y - (a.fallen ? 22 : 46) * this.actorScale + Math.sin(t / 220) * 1.2); // tumbado, más bajo
      c.save(); c.translate(bx, by); c.scale(s, s);
      c.font = 'bold 9px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = Math.max(16, c.measureText(a.emote).width + 9), h = 15;
      c.fillStyle = '#000'; c.fillRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2); c.beginPath(); c.moveTo(-6, h / 2); c.lineTo(-11, h / 2 + 7); c.lineTo(-1, h / 2); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-w / 2, -h / 2, w, h); c.beginPath(); c.moveTo(-5.5, h / 2 - 1); c.lineTo(-9, h / 2 + 4.5); c.lineTo(-2, h / 2 - 1); c.fill();
      c.fillStyle = /[!¡]/.test(a.emote) ? '#d42a1a' : '#1a2230'; c.fillText(a.emote, 0, 1);
      c.restore();
    }
  }
  /** la sala del laboratorio tiene el suelo negro puro en su modelo: losas metálicas tenues, para que se vea dónde pisan */
  private drawLabFloor(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
    const g = this.grid;
    if (!g) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let y = Math.max(0, Math.floor(y0 / CELL)); y < Math.min(g.h, y1 / CELL); y++) for (let x = Math.max(0, Math.floor(x0 / CELL)); x < Math.min(g.w, x1 / CELL); x++) {
      if (g.rows[y][x] !== '0') continue;
      const px = x * CELL, py = y * CELL;
      c.fillStyle = (x + y) % 2 ? '#26343a' : '#2e3e44'; c.fillRect(px, py, CELL, CELL);
      c.fillStyle = '#1c2a2e'; c.fillRect(px, py, CELL, 1); c.fillRect(px, py, 1, CELL);
      if ((x * 7 + y * 13) % 11 === 0) { c.fillStyle = '#16242a'; c.fillRect(px + 8, py + 8, 16, 16); }
    }
    c.restore();
  }
  private dark: HTMLCanvasElement | null = null;
  /** la noche: una capa de oscuridad azulada a un cuarto de resolución en la que las luces abren huecos de verdad (se ve lo
   *  que hay debajo, no una mancha), multiplicada sobre la escena. Cada uno del grupo lleva su farol. */
  private drawNight(c: CanvasRenderingContext2D, t: number, W: number, H: number, z: number, ox: number, oy: number) {
    const d = (this.dark ??= document.createElement('canvas')), q = 4, w = Math.ceil(W / q), h = Math.ceil(H / q);
    if (d.width !== w || d.height !== h) { d.width = w; d.height = h; }
    const g = d.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = this.flat ? '#8a96c8' : '#5a68a0'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    const light = (x: number, y: number, r: number, color: string) => {
      const sx = (x * z + ox) / q, sy = (y * z + oy) / q, sr = (r * z) / q;
      if (sx < -sr || sy < -sr || sx > w + sr || sy > h + sr) return;
      const gr = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
      gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    };
    for (const l of this.lights) light(l.x, l.y, l.r * (1 + Math.sin(t / 110 + l.x) * (l.flicker ?? 0.04)), l.color);
    for (const a of this.actors.values()) if (!a.hidden && !a.fallen && a.form !== 'infectado' && isCast(a)) light(a.x, a.y - 14, 84 * this.actorScale, 'rgba(255,205,140,.3)');
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = true;
    c.drawImage(d, 0, 0, W, H);
    c.restore();
    c.imageSmoothingEnabled = false;
  }
  /** la hoguera del refugio de noche (public/art/rogue/fogata.png: 9×5 fotogramas) */
  async campfire(at: [number, number]) {
    const img = await loadImg('art/rogue/fogata.png');
    if (!img) return;
    const x = this.spawn.x + at[0] * CELL, y = this.spawn.y + at[1] * CELL;
    this.lights = [{ x, y: y - 14, r: 330, color: 'rgba(255,170,90,.85)', flicker: 0.05 }, { x, y: y - 14, r: 120, color: 'rgba(255,220,150,.6)', flicker: 0.07 }];
    this.glowing = (c, t) => {
      if (this.mood !== 'noche') return;
      const f = Math.floor(t / 66) % 45;
      c.drawImage(img, (f % 9) * 69, Math.floor(f / 9) * 94, 69, 94, Math.round(x - 35), Math.round(y - 82), 69, 94);
    };
  }
  private drawActor(c: CanvasRenderingContext2D, a: Actor, t: number) {
    const ticks = (t - a.t0) / (1000 / 60);
    let jumpY = 0;
    if (a.jumpT >= 0) { const k = (t - a.jumpT) / 420; if (k >= 1) { a.jumpT = -1; this.burst(a.x, a.y, 'dust'); } else jumpY = -Math.sin(k * Math.PI) * 12; }
    c.save();
    c.translate(Math.round(a.x), Math.round(a.y + jumpY));
    if (this.actorScale !== 1) c.scale(this.actorScale, this.actorScale);
    // sombra
    c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(0, 0, 9, 3.5, 0, 0, Math.PI * 2); c.fill();
    if (a.fallen) c.rotate(a.dir >= 4 ? -Math.PI / 2 : Math.PI / 2), c.translate(-6, 6);
    const filters: string[] = [];
    // la cabeza según su estado; con su minisprite de zombi no hace falta teñirlo
    if (a.headZombie) { const z = a.form === 'infectado' || !a.headSane; a.head = z ? a.headZombie : a.headSane; a.body = z ? a.bodyZombie : a.bodySane ?? a.bodyZombie; }
    if (a.form === 'infectado' && !a.headZombie) filters.push('hue-rotate(70deg) saturate(.55) brightness(.85) contrast(1.15)');
    if (a.tint) filters.push(`drop-shadow(0 0 0 ${a.tint})`);
    if (filters.length) c.filter = filters.join(' ');
    const idx = (a.moving ? 8 : 0) + a.dir;
    if (a.kind === 'unit' && a.unit?.img) {
      const u = a.unit, an = u.anims.find((x) => x.index === idx) ?? u.anims.find((x) => x.index === a.dir) ?? u.anims[0];
      const fr = frameAt(an?.frames.map((f) => ({ d: f.d, v: f.f })) ?? [{ d: 1, v: 0 }], ticks);
      if (an?.mirror) c.scale(-1, 1);
      c.drawImage(u.img!, (fr % u.cols) * u.fw, Math.floor(fr / u.cols) * u.fh, u.fw, u.fh, -u.ox, -u.oy, u.fw, u.fh);
    } else if (a.body) {
      const body = this.m.bodies[a.entry?.body ?? 'field'] ?? this.m.bodies.field!;
      const an0 = body.rig.animations.find((x) => x.index === idx) ?? body.rig.animations.find((x) => x.index === a.dir);
      const ir = a.irSheet && (a.headZombie ? a.fullZombie && a.head === a.headZombie : a.full && !a.kitted);
      const an = an0 && ir ? ownRunAnim(an0) : an0;
      const frames = an?.frames ?? [];
      let k = ticks % Math.max(1, frames.reduce((n, f) => n + f.d, 0)), f = frames[0];
      for (const fr of frames) { if (k < fr.d) { f = fr; break; } k -= fr.d; }
      if (f) {
        if (an?.mirror) c.scale(-1, 1);
        const b = a.body;
        const full = a.headZombie ? a.fullZombie && a.head === a.headZombie : !a.kitted && (a.full || a.entry?.fullBody);
        if (f.b !== null && b.img && !full) c.drawImage(b.img, (f.b % b.cols) * b.fw, Math.floor(f.b / b.cols) * b.fh, b.fw, b.fh, -b.ox, -b.oy, b.fw, b.fh);
        const h = a.head;
        if (h?.img && f.h !== null) {
          if (f.hf) c.scale(-1, 1);
          c.drawImage(h.img, (f.h % h.cols) * h.fw, Math.floor(f.h / h.cols) * h.fh, h.fw, h.fh, -h.ox, -h.oy, h.fw, h.fh);
        }
      }
    }
    c.restore();
  }
}

/** dirección 0-7 (0 arriba, 2 derecha, 4 abajo, 6 izquierda) de un vector */
export function dirOf(dx: number, dy: number) {
  const a = Math.atan2(dx, -dy); // 0 = arriba, sentido horario
  return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
}
function frameAt(frames: { d: number; v: number }[], ticks: number) {
  const total = Math.max(1, frames.reduce((n, f) => n + f.d, 0));
  let k = ticks % total;
  for (const f of frames) { if (k < f.d) return f.v; k -= f.d; }
  return frames[0]?.v ?? 0;
}

/** la celda más alejada de paredes (distancia a lo no transitable) a menos de 30 celdas de (sx, sy), algo penalizada por la lejanía */
function openSpot(rows: string[], W: number, H: number, sx: number, sy: number): [number, number] {
  const d = new Int16Array(W * H).fill(-1), q: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (rows[y][x] !== '0' || !x || !y || x === W - 1 || y === H - 1) { d[y * W + x] = 0; q.push(y * W + x); }
  for (let h = 0; h < q.length; h++) {
    const c = q[h], cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || d[ny * W + nx] >= 0) continue;
      d[ny * W + nx] = d[c] + 1; q.push(ny * W + nx);
    }
  }
  let best: [number, number] = [sx, sy], bs = -1e9;
  for (let y = Math.max(0, sy - 30); y < Math.min(H, sy + 31); y++) for (let x = Math.max(0, sx - 30); x < Math.min(W, sx + 31); x++) {
    const v = Math.min(d[y * W + x], 8) - Math.hypot(x - sx, y - sy) * 0.08;
    if (d[y * W + x] > 0 && v > bs) { bs = v; best = [x, y]; }
  }
  return best;
}
