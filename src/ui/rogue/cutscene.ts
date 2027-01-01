/**
 * Evento Inazuma Rogue: reproduce una escena del guion (data/rogueScript.ts) sobre el escenario (stage.ts). Los pasos se
 * ejecutan en orden; caminar no bloquea salvo `wait`, para que varios se muevan a la vez. Diálogos como en el modo
 * historia: mugshot del que habla (izquierda o derecha), el que escucha atenuado al otro lado, nombre, texto escrito poco
 * a poco, ▼ para seguir, «Saltar escena» y ×2. Tipos: conversación, narración, pensamiento, grito, radio, emergencia,
 * texto de transición y silencio dramático. Saltar resuelve todo al instante: las escenas solo muestran, el progreso lo
 * aplica el flujo del evento (ui/rogue/flow.ts), así que saltar nunca rompe nada.
 */
import { ROGUE_BY_KEY, ROGUE_CHAPTERS, ROGUE_EXTRAS, ROGUE_MATCHES, ROGUE_STAGES, type RogueExpr } from '../../data/rogue';
import { sceneMusic, type Scene, type Step, type Who } from '../../data/rogueScript';
import { ROGUE_FIRE, ROGUE_TECHS } from '../../data/rogue';
import { setMusicContext } from '../../game/music';
import type { MusicContext } from '../../systems/compositions';
import { sfx } from '../../game/sfx';
import { RogueStageView } from './stage';

export interface CutsceneHost {
  /** el mugshot de un futbolista del roster (html) */
  mug(id: number, size: number): string;
  /** el retrato con la equipación `kit` (data URL), o null */
  kitMug?(id: number, kit: string): Promise<string | null>;
  rosterName(id: number): string;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
type Sfx = Parameters<typeof sfx>[0];
/** sonidos del guion -> efectos del juego (sustituibles por propios) */
/** los nombres de las técnicas del evento: si alguien nombra una, sale su corte */
const TECH_NAMES = Object.values(ROGUE_TECHS).flatMap((t) => t.techs);
const SFX: Record<string, Sfx> = { gate: 'click', roar: 'bossdrop', alarm: 'alarm', bite: 'hurt', growl: 'thunder', unlock: 'buy', radio: 'zap', stomp: 'boom' };

export function speakerOf(h: CutsceneHost, who: Who, form: 'normal' | 'infectado' = 'normal', expr?: RogueExpr): { name: string; mug: string } {
  if (who === 'narrador') return { name: '', mug: '' };
  if (who === '???') return { name: '???', mug: '<span class="rgd-sil">?</span>' };
  if (who.startsWith('id:')) { const id = Number(who.slice(3)); return { name: h.rosterName(id), mug: h.mug(id, 96) }; }
  if (who.startsWith('extra:')) return { name: ROGUE_EXTRAS[who.slice(6)]?.label ?? '', mug: '' };
  const c = ROGUE_BY_KEY.get(who);
  if (!c) return { name: who, mug: '' };
  const src = (expr && c.art.expressions?.[expr]) || (form === 'infectado' ? c.art.mugInfected : null) || c.art.mug;
  return { name: c.name, mug: `<img class="rgd-art" src="${src}" alt="" onerror="this.style.display='none'">` };
}

export class CutscenePlayer {
  private box: HTMLDivElement;
  private skipping = false;
  private fast = false;
  private advance: (() => void) | null = null;
  private typing: { full: string; el: HTMLElement; timer: number } | null = null;
  private lastSide: 'l' | 'r' = 'l';
  private speakers: string[] = [];
  /** se está reproduciendo una escena (el menú no monta la Caravana debajo) */
  busy = false;
  /** retratos con equipación ya dibujados (`kit:id` -> data URL) */
  private kitMugs = new Map<string, string>();

  constructor(private h: CutsceneHost, private stage: RogueStageView, parent: HTMLElement) {
    if (import.meta.env.DEV) (window as unknown as { __rgPlayer?: CutscenePlayer }).__rgPlayer = this; // pruebas
    this.box = document.createElement('div');
    this.box.className = 'rgc';
    this.box.innerHTML = `<div class="rgc-bars"><i></i><i></i></div>
      <div class="rgc-tech"></div><div class="rgc-title"></div><div class="rgc-flash"></div><div class="rgc-shout"></div><div class="rgc-loc"></div><div class="rgc-chap"></div><div class="rgc-sting"></div>
      <div class="rgc-dlg" hidden><span class="rgc-mug l"></span><span class="rgc-mug r"></span>
        <div class="rgc-panel"><b class="rgc-name"></b><p class="rgc-text"></p><i class="rgc-next">▼</i></div></div>
      <div class="rgc-ctl"><button type="button" class="rgc-fast">×2</button><button type="button" class="rgc-skip">SALTAR ESCENA ›</button></div>`;
    parent.appendChild(this.box);
    this.box.querySelector('.rgc-skip')!.addEventListener('click', (e) => { e.stopPropagation(); this.skip(); });
    this.box.querySelector('.rgc-fast')!.addEventListener('click', (e) => { e.stopPropagation(); this.fast = !this.fast; (e.currentTarget as HTMLElement).classList.toggle('on', this.fast); });
    this.box.addEventListener('pointerdown', () => this.tap());
    window.addEventListener('keydown', this.onKey);
  }
  private onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.skip();
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.tap(); }
  };
  destroy() { window.removeEventListener('keydown', this.onKey); this.box.remove(); }

  private tap() {
    if (this.typing) { this.finishTyping(); return; }
    const a = this.advance; this.advance = null; a?.();
  }
  skip() {
    this.skipping = true;
    this.finishTyping();
    this.stage.finishMoves();
    this.stage.finishCam();
    for (const f of [...this.pending]) f();
    const a = this.advance; this.advance = null; a?.();
  }
  private finishTyping() {
    if (!this.typing) return;
    window.clearInterval(this.typing.timer);
    this.typing.el.textContent = this.typing.full;
    this.typing = null;
    this.quiet();
  }
  /** el mugshot deja de «hablar» cuando acaba el texto */
  private quiet() { this.box.querySelectorAll('.rgc-mug.talk').forEach((m) => m.classList.remove('talk')); }
  /** lo que se está esperando ahora mismo (pausas, fundidos): al saltar la escena se suelta todo a la vez */
  private pending = new Set<() => void>();
  private wait(ms: number) { return this.until(new Promise<void>((r) => window.setTimeout(r, this.fast ? ms / 2 : ms))); }
  private until(p: Promise<unknown>): Promise<void> {
    if (this.skipping) return Promise.resolve();
    return new Promise<void>((res) => { const done = () => { this.pending.delete(done); res(); }; this.pending.add(done); void p.then(done, done); });
  }

  private kit: string | undefined;
  async play(scene: Scene) {
    this.busy = true;
    try { await this.playInner(scene); } finally { this.busy = false; }
  }
  private async playInner(scene: Scene) {
    this.skipping = false; this.speakers = []; this.kit = scene.kit;
    // los retratos con equipación de los que hablan en la escena, dibujados antes de empezar (no aparecen a destiempo)
    if (this.h.kitMug) {
      const want = new Map<string, [number, string]>();
      for (const s of scene.steps) if (s.do === 'say' && s.who.startsWith('id:')) {
        const id = Number(s.who.slice(3)), sp = scene.steps.find((x) => x.do === 'spawn' && x.who === s.who) as Extract<Step, { do: 'spawn' }> | undefined;
        const k = sp?.kit ?? scene.kit;
        if (k && !this.kitMugs.has(`${k}:${id}`)) want.set(`${k}:${id}`, [id, k]);
      }
      await Promise.all([...want].map(async ([key, [id, k]]) => { const url = await this.h.kitMug!(id, k); if (url) this.kitMugs.set(key, url); }));
    }
    // cada escena empieza limpia: sin los personajes de la anterior, encuadrada y con un fundido corto (sin saltos)
    void this.stage.fade('black', 0);
    await this.stage.setStage(scene.stage, scene.mood);
    if (scene.stage === 'refugio') await this.stage.campfire(ROGUE_FIRE);
    this.stage.actors.clear();
    // dentro de la Caravana los personajes van grandes (actorScale): la cámara más abierta para ver a todos
    this.stage.resetCam(scene.stage === 'caravana' ? 1.05 : ROGUE_STAGES[scene.stage]?.map && !ROGUE_STAGES[scene.stage]?.scene ? 1.7 : 2);
    this.stage.autoCam = true;
    this.stage.camSnap = true;
    this.stage.driving = scene.stage === 'caravana';
    setMusicContext(`rogue-${sceneMusic(scene)}` as MusicContext);
    void this.stage.fade('clear', 450);
    this.box.classList.add('on');
    this.stage.sway = 1.4;
    // cartel de capítulo al empezar cada uno, y de lugar en todas las escenas
    const pm = /^p(\d+)-antes$/.exec(scene.id), n = pm ? Number(pm[1]) : 0;
    const ch = n ? ROGUE_CHAPTERS.find((c) => ROGUE_MATCHES.find((m) => m.chapter === c.n)!.n === n) ?? null : null;
    if (ch) void this.chapterCard(ch.n, ch.title, ch.narrator, ch.color);
    else void this.locCard(ROGUE_STAGES[scene.stage]?.name ?? '', scene.title);
    for (const [i, st0] of scene.steps.entries()) {
      // un infectado que aparece ya derrotado (le sigue su caída) no se presenta con el cartel rojo
      const nx = scene.steps[i + 1], st = st0.do === 'spawn' && nx?.do === 'fall' && nx.id === st0.id ? { ...st0, quiet: true } : st0;
      try { await this.run(st); } catch (err) { console.warn('[rogue] paso de escena', st, err); }
    }
    this.stage.talking = null;
    // (autor: «que no se corten las escenas») la escena se cierra con un fundido corto, no de golpe; los que aún caminan
    // llegan a su sitio ya en negro (antes se teletransportaban a la vista justo antes del fundido)
    if (!this.skipping) await this.until(this.stage.fade('black', 380));
    this.stage.finishMoves();
    this.stage.sway = 0;
    // si la escena acabó en negro (prólogo, epílogo...), el refugio o la pantalla siguiente se ven: se deshace el fundido
    void this.stage.fade('clear', 500);
    this.box.querySelector<HTMLElement>('.rgc-dlg')!.hidden = true;
    this.box.querySelectorAll('.rgc-loc, .rgc-chap, .rgc-sting, .rgc-shout').forEach((e) => e.classList.remove('on'));
    this.box.classList.remove('on');
  }

  private async run(st: Step) {
    const S = this.stage, sk = this.skipping;
    switch (st.do) {
      case 'stage': await S.setStage(st.stage, st.mood); if (st.stage === 'refugio') await S.campfire(ROGUE_FIRE); break;
      case 'mood': S.setMood(st.mood); break;
      case 'spawn':
        if (!sk && !st.quiet && ROGUE_BY_KEY.get(st.who)?.side === 'infectado' && st.form !== 'normal') void this.sting(st.who);
        await S.spawnActor(st.id, st.who, st.at, st.face ?? 4, st.form ?? (ROGUE_BY_KEY.get(st.who)?.side === 'infectado' ? 'infectado' : 'normal'), st.kit ?? (st.who.startsWith('extra:') ? undefined : this.kit), st.raw); break;
      case 'walk': case 'run': { const p = S.moveTo(st.id, st.to, st.do === 'run'); if (sk) S.finishMoves(); else if (st.wait) await p; break; }
      case 'group': {
        const ps = st.ids.map((id, i) => S.moveTo(id, [st.to[0] - (i % 3), st.to[1] + ((i % 2) ? 1 : -1) * Math.ceil(i / 2) * 0.5 + (i ? 0 : 0)], st.run));
        if (sk) S.finishMoves(); else if (st.wait !== false) await Promise.all(ps);
        break;
      }
      case 'face': if (st.to) S.faceTo(st.id, st.to); else if (st.dir !== undefined) S.face(st.id, st.dir); break;
      case 'look': for (const id of st.ids) S.faceTo(id, st.to); break;
      case 'cam': {
        S.autoCam = false; // el guion dirige la cámara desde aquí
        const a = st.on ? S.actors.get(st.on) : null;
        if (st.follow !== undefined) { S.followActor(st.follow); break; }
        const pt = a ? { x: a.x, y: a.y - 16 } : S.w(st.to ?? [0, 0]);
        const p = S.camTo(pt, st.zoom ?? S.cam.zoom, sk ? 0 : st.ms ?? 800);
        if (!sk) await p;
        break;
      }
      case 'shake': if (!sk) S.shake(st.ms, st.amp); break;
      case 'fade': if (sk && st.to === 'black') break; if (st.to === 'black' && (st.ms ?? 600) === 0 && S.actors.size === 0) break; await this.until(S.fade(st.to, sk ? 0 : st.ms ?? 600)); break;
      case 'title': if (!sk) await this.title(st.text, st.ms ?? 2200); break;
      case 'wait': await this.wait(st.ms); break;
      case 'sfx': if (!sk) sfx(SFX[st.name] ?? 'click'); break;
      case 'hide': { const a = S.actors.get(st.id); if (a) a.hidden = true; break; }
      case 'fall': { const a = S.actors.get(st.id); if (a) { a.fallen = true; if (!sk) { S.burst(a.x, a.y, 'thud'); S.shake(180, 1.4); } } break; }
      case 'jump': { const a = S.actors.get(st.id); if (a) a.jumpT = performance.now(); break; }
      case 'swap': {
        const a = S.actors.get(st.id);
        if (!a) break;
        a.form = st.form;
        if (sk) break;
        // infectarse: estallido verde, destello y un golpe de cámara; curarse: chispas claras que suben
        if (st.form === 'infectado') { if (S.mood === 'fiesta') S.hushed = true; S.burst(a.x, a.y - 14, 'infect'); this.flash('#7fd04066', 320); S.shake(320, 2.5); sfx('hurt'); S.emote(a.id, '!!'); }
        else { S.burst(a.x, a.y - 10, 'heal'); this.flash('#ffffff55', 400); S.shake(200, 1); sfx('buy'); }
        break;
      }
      case 'emote': S.emote(st.id, st.text); break;
      case 'say': if (!sk) await this.say(st); break;
      case 'music': setMusicContext(`rogue-${st.mood}` as MusicContext); break;
      case 'card': if (!sk) await this.locCard(st.title, st.sub ?? '', 2600); break;
      case 'flash': if (!sk) this.flash(st.color ?? '#fff', st.ms ?? 260); break;
      case 'punch': if (!sk) { const z = S.cam.zoom; await S.camTo({ x: S.cam.x, y: S.cam.y }, z * (st.zoom ?? 1.25), 120); void S.camTo({ x: S.cam.x, y: S.cam.y }, z, st.ms ?? 500); } break;
      case 'shout': if (!sk) await this.shout(st.text, st.color); break;
      case 'tech': if (!sk) await this.tech(st.who, st.name, st.color); break;
      case 'horde': if (!sk) await this.horde(st.n, st.from, st.near ?? 6); break;
    }
  }

  private flash(color: string, ms: number) {
    const f = this.box.querySelector<HTMLElement>('.rgc-flash')!;
    f.style.background = color; f.style.animationDuration = `${ms}ms`;
    f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  }
  /** cartel de lugar: se desliza desde la izquierda con una interferencia */
  private locCard(place: string, sub: string, ms = 2400) {
    const el = this.box.querySelector<HTMLElement>('.rgc-loc')!;
    el.innerHTML = `<small>📍 ${esc(place)}</small><b>${esc(sub)}</b>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    return this.wait(ms).then(() => el.classList.remove('on'));
  }
  /** cartel de capítulo: cinta de peligro, número, título y el mugshot de quien narra */
  private chapterCard(n: number, title: string, narrator: string, color: string) {
    const el = this.box.querySelector<HTMLElement>('.rgc-chap')!, sp = speakerOf(this.h, narrator);
    el.style.setProperty('--cc', color);
    el.innerHTML = `<i class="tape"></i><div><small>CAPÍTULO ${n}</small><b>${esc(title)}</b><em>Narra: ${esc(sp.name)}</em></div><span class="m">${sp.mug}</span><i class="tape b"></i>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    sfx('thunder');
    return this.wait(3200).then(() => el.classList.remove('on'));
  }
  /** presentación de un infectado: banda roja con su nombre y apodo, temblor y destello */
  private sting(key: string) {
    const c = ROGUE_BY_KEY.get(key)!, el = this.box.querySelector<HTMLElement>('.rgc-sting')!;
    el.innerHTML = `<span class="m"><img src="${c.art.mugInfected ?? c.art.mug}" alt=""></span><div><small>☣ INFECTADO</small><b>${esc(c.name)}</b><em>${esc(c.apodo)}</em></div>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    this.flash('#c0201a', 420); this.stage.shake(500, 3); sfx('bossdrop');
    return this.wait(2600).then(() => el.classList.remove('on'));
  }
  /** corte de técnica: franja en diagonal con el mugshot y el nombre, líneas de velocidad, destello */
  private tech(who: Who, name: string, color = '#ffb020') {
    const el = this.box.querySelector<HTMLElement>('.rgc-tech')!;
    const sp = speakerOf(this.h, who);
    el.style.setProperty('--tc', color);
    el.innerHTML = `<div class="band"><div class="mug">${sp.mug}</div><div class="tx"><small>${esc(sp.name)}</small><b>${esc(name)}</b></div></div>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    this.flash('#fff', 160); this.stage.shake(380, 3); sfx('bossdrop');
    const ac = [...this.stage.actors.values()].find((a) => a.who === who);
    if (ac) this.stage.burst(ac.x, ac.y - 16, 'spark');
    return this.wait(1500).then(() => el.classList.remove('on'));
  }
  /** (autor) se ve llegar a la horda: la cámara va hacia el lado del que vienen, les acompaña y vuelve al grupo */
  private async horde(n: number, from: 'e' | 'w' | 'n' | 's', near: number) {
    const S = this.stage, [dx, dy] = { e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1] }[from];
    const far = 14, ids: string[] = [];
    await Promise.all(Array.from({ length: n }, (_, i) => {
      const side = ((i % 5) - 2) * 1.3, back = Math.floor(i / 5) * 1.6 + (i % 2) * 0.5, id = `hz${i}`;
      ids.push(id);
      return S.spawnActor(id, 'extra:zombi', [dx * (far + back) - dy * side, dy * (far + back) + dx * side], 4, 'infectado');
    }));
    // fuera del suelo, varios caían en el mismo punto (apilados): se separan un poco
    const placed: { x: number; y: number }[] = [];
    for (const id of ids) {
      const a = S.actors.get(id);
      if (!a) continue;
      for (let k = 0; k < 12 && placed.some((p) => Math.hypot(p.x - a.x, p.y - a.y) < 10); k++) { a.x += Math.cos(k * 2.4) * (8 + k * 2); a.y += Math.sin(k * 2.4) * (6 + k * 1.5); }
      placed.push({ x: a.x, y: a.y });
    }
    this.box.querySelector<HTMLElement>('.rgc-dlg')!.hidden = true;
    const auto = S.autoCam, z = S.cam.zoom, home = { x: S.cam.x, y: S.cam.y };
    if (this.skipping) return;
    S.autoCam = false;
    const there = S.w([dx * far, dy * far]);
    await S.camTo(there, z * 0.85, 1000);
    if (this.skipping) return;
    sfx(SFX.growl); S.shake(600, 2);
    void this.shout('¡HORDA!', '#7fd040');
    ids.forEach((id, i) => { const side = ((i % 5) - 2) * 1.1, back = Math.floor(i / 5) * 1.2; void S.moveTo(id, [dx * (near + back) - dy * side, dy * (near + back) + dx * side]); });
    await S.camTo(S.w([dx * (near + 2), dy * (near + 2)]), z * 0.9, 2600);
    if (this.skipping) return;
    await S.camTo(home, z, 800);
    S.autoCam = auto;
  }
  /** texto cinético: las letras golpean la pantalla una a una, con temblor */
  private shout(text: string, color = '#ffe24a') {
    const el = this.box.querySelector<HTMLElement>('.rgc-shout')!;
    el.style.setProperty('--sc', color);
    el.innerHTML = [...text].map((ch, i) => `<span style="--i:${i};--r:${((i * 37) % 11) - 5}deg">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    this.stage.shake(450, 3.5); this.flash(color === '#ffe24a' ? '#fff8' : color, 200); sfx('boom');
    return this.wait(1100 + text.length * 40).then(() => el.classList.remove('on'));
  }

  private title(text: string, ms: number) {
    const t = this.box.querySelector<HTMLElement>('.rgc-title')!;
    t.textContent = ''; t.classList.remove('on'); void t.offsetWidth;
    t.innerHTML = [...text].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
    t.classList.add('on');
    return this.wait(ms).then(() => t.classList.remove('on'));
  }

  private say(st: Extract<Step, { do: 'say' }>): Promise<void> {
    const dlg = this.box.querySelector<HTMLElement>('.rgc-dlg')!;
    dlg.hidden = false;
    const kind = st.kind ?? 'normal';
    dlg.className = `rgc-dlg k-${kind}${st.prov ? ' prov' : ''}`;
    dlg.classList.remove('pop'); void dlg.offsetWidth; dlg.classList.add('pop');
    // el que habla con su mugshot; si ya hablaba otro, se queda al otro lado atenuado (el que escucha)
    const actor = [...this.stage.actors.values()].find((a) => a.who === st.who);
    const sp = speakerOf(this.h, st.who, actor?.form ?? (ROGUE_BY_KEY.get(st.who)?.side === 'infectado' ? 'infectado' : 'normal'), st.expr);
    this.stage.talking = actor && kind !== 'narracion' && kind !== 'tiempo' ? actor.id : null;
    // (autor) los que hablan con equipación (Inazuma Japón en el prólogo) la llevan también en el mugshot
    const kitId = st.who.startsWith('id:') ? Number(st.who.slice(3)) : 0, kitKey = actor?.kitKey ?? this.kit;
    const kitUrl = kitId && kitKey ? this.kitMugs.get(`${kitKey}:${kitId}`) : undefined;
    if (kitUrl) sp.mug = `<img class="rgd-art" src="${kitUrl}" alt="">`;
    const prev = this.speakers[this.speakers.length - 1];
    if (prev && prev !== st.who) this.lastSide = this.lastSide === 'l' ? 'r' : 'l';
    if (!this.speakers.includes(st.who)) this.speakers.push(st.who); else { this.speakers = this.speakers.filter((x) => x !== st.who); this.speakers.push(st.who); }
    const side = this.lastSide, other = side === 'l' ? 'r' : 'l';
    const mugEl = dlg.querySelector<HTMLElement>(`.rgc-mug.${side}`)!, otherEl = dlg.querySelector<HTMLElement>(`.rgc-mug.${other}`)!;
    const listener = st.with ?? (prev && prev !== st.who ? prev : null);
    const narr = kind === 'narracion' || kind === 'tiempo' || kind === 'silencio';
    mugEl.innerHTML = sp.mug; mugEl.className = `rgc-mug ${side} on${sp.mug ? ' talk' : ' empty'}`; // habla mientras escribe
    if (listener && !narr && listener !== st.who) { const ls = speakerOf(this.h, listener); otherEl.innerHTML = ls.mug; otherEl.className = `rgc-mug ${other} dim${ls.mug ? '' : ' empty'}`; }
    else { otherEl.innerHTML = ''; otherEl.className = `rgc-mug ${other} empty`; }
    if (actor) for (const a of this.stage.actors.values()) if (a !== actor && a.who && !a.hidden && Math.hypot(a.x - actor.x, a.y - actor.y) < 90 && kind === 'normal') this.stage.faceTo(actor.id, a.id), this.stage.faceTo(a.id, actor.id);
    // (juice) el que habla reacciona en el mundo: un grito le hace saltar con «!!» y los de al lado se sobresaltan; una
    // pregunta, «?»; unos puntos suspensivos al empezar, «…» (si el guion no le ha puesto ya su propio bocadillo)
    if (actor && !narr && !(actor.emote && performance.now() < actor.emoteUntil)) {
      const tx = st.text.trim();
      if (kind === 'grito') {
        this.stage.emote(actor.id, '!!'); actor.jumpT = performance.now();
        for (const a of this.stage.actors.values()) if (a !== actor && !a.hidden && a.kind === 'player' && Math.hypot(a.x - actor.x, a.y - actor.y) < 110 && !/^(hz|zl)/.test(a.id)) this.stage.emote(a.id, '!', 1000);
      } else if (/^(\.\.\.|…)/.test(tx)) this.stage.emote(actor.id, '…');
      else if (/\?[»"]?$/.test(tx) && kind === 'normal') this.stage.emote(actor.id, '?', 1100);
      else if (/!$/.test(tx) && kind === 'normal' && tx.length < 40) this.stage.emote(actor.id, '!', 1000);
    }
    if (actor && !narr && !this.skipping) { // que se le vea por encima del cuadro (y un poco más cerca si grita)
      const cr = this.stage.cv.getBoundingClientRect(), br = dlg.getBoundingClientRect();
      this.stage.frameSpeaker(actor.id, br.top - cr.top, kind === 'grito');
    }
    dlg.querySelector('.rgc-name')!.textContent = narr && sp.name ? `${sp.name} · ${kind === 'tiempo' ? 'NARRADOR' : 'NARRA'}` : sp.name;
    const text = dlg.querySelector<HTMLElement>('.rgc-text')!;
    const full = kind === 'pensamiento' ? `(${st.text})` : st.text;
    text.textContent = '';
    // (autor) el grito no se repite en grande: tiembla el propio cuadro de texto
    if (kind === 'grito') { this.stage.shake(320, 2.5); sfx('boom'); dlg.classList.add('quake'); }
    // si alguien nombra una de sus técnicas, sale su corte
    const tn = TECH_NAMES.find((n) => st.text.toLowerCase().includes(n.toLowerCase()));
    if (tn && kind !== 'narracion') void this.tech(st.who, tn);
    if (kind === 'radio' || kind === 'emergencia') sfx('zap');
    let i = 0, hold = 0;
    const cps = this.fast ? 90 : 45;
    const timer = window.setInterval(() => {
      // (juice) se respira en la puntuación: algo más en el punto, la exclamación o los puntos suspensivos que en la coma
      if (hold > 0) { hold--; return; }
      i += 1; text.textContent = full.slice(0, i);
      const ch = full[i - 1], nx = full[i];
      if (nx === ' ' || nx === undefined || nx === '\n') hold = /[.!?…]/.test(ch) ? 7 : ch === ',' || ch === ';' || ch === ':' ? 3 : 0;
      if (i % 4 === 0) sfx('click', 1.6);
      if (i >= full.length) { window.clearInterval(timer); this.typing = null; this.quiet(); }
    }, 1000 / cps);
    this.typing = { full, el: text, timer };
    return new Promise<void>((res) => { this.advance = res; });
  }
}
