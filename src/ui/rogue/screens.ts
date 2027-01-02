/**
 * Evento Inazuma Rogue: las pantallas y el FLUJO de la campaña. Una capa a pantalla completa sobre el juego con el
 * escenario vivo (stage.ts) detrás:
 *  - Refugio (Ribera del río): hoguera, mapa de operaciones, radio, caja de suministros, supervivientes, zona de contención
 *    con los infectados recuperados y la caravana; también como botones para móvil.
 *  - Mapa de capítulos (25 nodos), preparación de la partida, resultados (con los objetos volando a sus contadores),
 *    pantalla de «superviviente recuperado», Tienda de supervivencia, información del evento y herramientas de desarrollo.
 * Flujo: escena -> preparación -> partida -> resultados -> escena -> preparación de la siguiente. El punto exacto se guarda
 * en `rogue.resume`, así que entrar en la tienda, volver al refugio o cerrar el juego nunca pierde el hilo.
 */
import {
  ROGUE_BOXES, ROGUE_CHAPTERS, ROGUE_GOODS, type RoguePrize,
  CARAVAN_SEATS, IZ_LOGO_HTML, ROGUE_BIO, ROGUE_BOSSES, ROGUE_MUSIC, ROGUE_BY_ID, ROGUE_BY_KEY, ROGUE_EVENT, ROGUE_PLACES, ROGUE_REGIONS, ROGUE_TRAVEL_ART, ROGUE_ZOMBIES, ROGUE_INFECTED, ROGUE_ITEMS, ROGUE_MATCHES, rogueNo, ROGUE_MATCH_SEC, rogueMatchSec, roguePaceSec,
  ROGUE_PER_CHAPTER, ROGUE_PRICES, ROGUE_SHOP_ORDER, ROGUE_STAGES, ROGUE_SURVIVORS, type RogueCurrency,
} from '../../data/rogue';
import { ROGUE_SCENES, SCENE_BY_ID } from '../../data/rogueScript';
import type { Manifest, RosterEntry } from '../../data/manifest';
import type { SaveData } from '../../systems/save';
import {
  buyGood, canBuyGood, goodsLeft, noteLoss, rogueHelp, takeBoxes,
  ROGUE_COPIES, buyCopy, buyRogue, chapterOf, copiesBought, copyState, ensureBoughtOwned, grantWin, matchOf, matchOpen, matchReward, mergeRogue, nextMatch, wonCount, rogueBalance,
  rogueOf, rogueRecovered, rogueSamples, shopState, type BuyState, type RogueAmounts, type RogueResume, type RogueSave,
} from '../../systems/rogue';
import type { IrState } from '../../online/client';
import { sfx } from '../../game/sfx';
import { CutscenePlayer } from './cutscene';
import { setMusicContext } from '../../game/music';
import type { MusicContext } from '../../systems/compositions';
import { RogueStageView } from './stage';


export interface RogueMatchEnd { victory: boolean; timeSec: number; kills: number; runId: string; bossDefeated: boolean; cause?: { by: string; attack: string } }
export interface RogueHost {
  m: Manifest; save: SaveData; dev: boolean;
  persist(): void;
  /** el estado del evento guardado en disco (otra pestaña pudo cambiarlo) */
  diskRogue(): RogueSave | undefined;
  mug(id: number, size: number): string;
  /** el retrato con una equipación (la de la escena: Inazuma Japón en el prólogo), o null */
  kitMug?(id: number, kit: string): Promise<string | null>;
  rosterName(id: number): string;
  itemIcon(code: number, scale: number): string;
  toast(msg: string): void;
  /** cierra el evento y abre la máquina de Igno y Volt */
  gacha(): void;
  /** entrega un personaje a la colección (una copia) */
  give(id: number): void;
  /** lanza la partida n con ese equipo (capitán primero); `end` vuelve al evento */
  startMatch(n: number, team: RosterEntry[], end: (r: RogueMatchEnd) => void, opt?: { hard?: boolean; help?: number }): void;
  /** entrega un premio que vale fuera del evento (fichas, monedas, Fichas EG, banner o marco) */
  prize(p: RoguePrize): void;
  /** el dibujo y el nombre de un banner o marco */
  pennantArt(id: string): { html: string; name: string };
  /** el vínculo con Inazuma Rogue; `state` devuelve null sin conexión */
  link?: { available(): 'ok' | 'invitado' | 'sin-servidor'; state(): Promise<IrState | null>; code(): Promise<{ code: string; expires_at: string }>; unlink(): Promise<unknown> };
  /** herramientas de desarrollo dentro de una partida */
  arenaDebug?(what: 'boss' | 'win' | 'phase2' | 'phase3'): void;
  exit(): void;
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const CUR: RogueCurrency[] = ['bebida', 'vendaje', 'medicina'];
const OBJ_LABEL: Record<string, string> = { sobrevivir: 'Supervivencia', despejar: 'Despejar la zona', proteger: 'Protección', escapar: 'Huida', mantener: 'Mantener la posición', jefe: 'JEFE' };
const DIFF = (n: number) => ['Fácil', 'Normal', 'Difícil', 'Muy difícil', 'Extremo'][Math.min(4, Math.floor((n - 1) / ROGUE_PER_CHAPTER))];

/** el consejo tras una derrota, según el objetivo */
const LOSE_TIP: Record<string, string> = {
  sobrevivir: 'No te quedes quieto: rodea a la horda y elige cartas de área cuanto antes.',
  despejar: 'Busca los grupos grandes y elige técnicas de área: cuentan los infectados derrotados, no el tiempo.',
  mantener: 'Entra y sal de la zona marcada: el tiempo se acumula, no hace falta estar dentro todo el rato.',
  escapar: 'Ve directo a cada punto marcado y no te pares a pelear.',
  proteger: 'Quédate cerca de tu aliado: a tu lado recupera vida, y derriba primero a los que vayan a por él.',
  jefe: 'Guarda espacio para esquivar cuando aparezca el jefe y aléjate de las zonas marcadas en el suelo.',
};

let current: RogueEvent | null = null;
/** abre el evento (refugio, o continúa la historia directamente) */
export function openRogue(h: RogueHost, go: 'hub' | 'story' | 'shop' | 'info' = 'hub') {
  current?.close();
  current = new RogueEvent(h);
  if (go === 'story') void current.continueStory(); else if (go === 'shop') current.shop(); else if (go === 'info') { current.hub(); current.info(); } else current.hub();
  return current;
}

class RogueEvent {
  private root: HTMLDivElement;
  private stage: RogueStageView;
  private player: CutscenePlayer;
  private ui: HTMLDivElement;
  private hubTimer = 0;
  private busy = false;
  /** el lugar del mapa de viaje donde está el grupo (guardado en la partida: el viaje sale de ahí) */
  private get lastPlace() { return this.r.place ?? 'refugio'; }
  private set lastPlace(v: string) { if (this.r.place !== v) { this.r.place = v; this.save(); } }

  constructor(private h: RogueHost) {
    this.root = document.createElement('div');
    this.root.className = 'rg';
    document.body.appendChild(this.root);
    this.stage = new RogueStageView(h.m, this.root);
    this.player = new CutscenePlayer({ mug: (id, s) => h.mug(id, s), kitMug: h.kitMug ? (id, k) => h.kitMug!(id, k) : undefined, rosterName: (id) => h.rosterName(id) }, this.stage, this.root);
    this.ui = document.createElement('div');
    this.ui.className = 'rg-ui';
    this.root.appendChild(this.ui);
    if (h.dev) this.devBar();
  }
  get r(): RogueSave { return rogueOf(this.h.save); }
  close() { window.clearInterval(this.hubTimer); this.player.destroy(); this.stage.destroy(); this.root.remove(); if (current === this) current = null; }
  private save() { this.h.persist(); }

  // ---------------------------------------------------------------- piezas comunes

  private itemIco(k: RogueCurrency | 'muestra', scale = 2) {
    const it = ROGUE_ITEMS[k];
    const base = it.icon !== null ? this.h.itemIcon(it.icon, scale) : `<span class="rg-ph rg-ph-${k}" style="--s:${scale}"></span>`;
    return `<span class="rg-ico rg-ico-${k}" title="${esc(it.name)}">${base}</span>`;
  }
  private counters(b = rogueBalance(this.r)) {
    const samples = rogueSamples(this.r);
    return `<div class="rg-wallet">${CUR.map((c) => `<span class="rg-cnt" data-c="${c}">${this.itemIco(c)}<b>${b[c]}</b></span>`).join('')}
      <span class="rg-cnt" data-c="muestra">${this.itemIco('muestra')}<b>${samples.length}</b></span></div>`;
  }
  private mugOf(key: string, size = 64) {
    const c = ROGUE_BY_KEY.get(key)!;
    return `<span class="rg-mug${c.side === 'infectado' ? ' inf' : ''}" style="--z:${size}px"><img src="${c.art.mug}" alt="${esc(c.name)}"></span>`;
  }
  private price(key: string, copy = false) {
    const p = ROGUE_PRICES[key];
    return `<span class="rg-price">${CUR.filter((c) => p[c]).map((c) => `<i>${this.itemIco(c, 1)}${p[c]}</i>`).join('')}${p.muestra && !copy ? `<i>${this.itemIco('muestra', 1)}1</i>` : ''}</span>`;
  }
  /** un premio en iconos: 🎟 fichas, 🪙 monedas, 🔮 Fichas EG, 🎫 fichas de evento y el banner o marco */
  private prizeHtml(p: RoguePrize) {
    const n = (v: number) => v.toLocaleString('es-ES');
    const one = (ic: string, v: number, t: string) => `<span class="rg-pz"><i>${ic}</i><b>+${n(v)}</b><small>${t}</small></span>`;
    return `<div class="rg-pzs">${p.tokens ? one('🎟', p.tokens, 'fichas') : ''}${p.coins ? one('🪙', p.coins, 'monedas') : ''}${p.egTokens ? one('🔮', p.egTokens, p.egTokens > 1 ? 'Fichas EG' : 'Ficha EG') : ''}${p.eventTokens ? one('🎫', p.eventTokens, 'fichas de evento') : ''}${(p.pennants ?? []).map((id) => { const a = this.h.pennantArt(id); return `<span class="rg-pz pen"><i>${a.html}</i><small>${esc(a.name)}</small></span>`; }).join('')}</div>`;
  }
  private panel(cls: string, html: string) {
    window.clearInterval(this.hubTimer);
    this.ui.innerHTML = `<div class="rg-panel ${cls}">${html}</div>`;
    return this.ui.firstElementChild as HTMLElement;
  }
  /** cabecera con «‹» (data-back: cada pantalla decide adónde vuelve), título y contadores */
  private head(title: string, _back: () => void, sub = '') {
    return `<header class="rg-head"><button type="button" class="rg-back" data-back>‹</button><div><small>${esc(ROGUE_EVENT.name)}</small><h2>${esc(title)}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${this.counters()}</header>`;
  }
  private wire(el: HTMLElement, map: Record<string, (b: HTMLElement) => void>) {
    for (const [sel, fn] of Object.entries(map)) el.querySelectorAll<HTMLElement>(sel).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); sfx('click'); fn(b); }));
  }
  private team(): RosterEntry[] {
    const by = new Map(this.h.m.roster.map((p) => [p.id, p]));
    const ok = new Set(this.pool().map((p) => p.id));
    const ids = (this.r.team ?? []).filter((id) => ok.has(id));
    return (ids.length ? ids : ROGUE_SURVIVORS.map((c) => c.id)).map((id) => by.get(id)).filter((p): p is RosterEntry => !!p);
  }

  // ---------------------------------------------------------------- refugio

  private music(m: string) { setMusicContext(`rogue-${m}` as MusicContext); }

  hub() {
    const r = this.r;
    this.music(ROGUE_MUSIC.hub);
    const started = !!r.started, rec = rogueRecovered(r), next = nextMatch(r);
    void this.buildRefuge();
    const m = next ? matchOf(next)! : null, ch = m ? chapterOf(m.chapter)! : null;
    const narr = ch ? ROGUE_BY_KEY.get(ch.narrator)! : null;
    const buyable = ROGUE_SHOP_ORDER.filter((k) => shopState(r, k) === 'disponible').length;
    const chNodes = ch ? ROGUE_MATCHES.filter((x) => x.chapter === ch.n).map((x) => `<i class="${r.wins.includes(x.n) ? 'won' : x.n === next ? 'cur' : ''}${x.boss ? ' boss' : ''}"></i>`).join('') : '';
    const tile = (go: string, ic: string, t: string, sub: string, hot = false) => `<button type="button" class="rg-tile${hot ? ' hot' : ''}" data-${go}><span class="ic">${ic}</span><b>${t}</b><small>${sub}</small></button>`;
    const el = this.panel('rg-hub', `
      <header class="rg-head rg-hubhead"><button type="button" class="rg-back" data-exit>‹</button>
        <span class="rg-logos">${IZ_LOGO_HTML}<b>×</b><img class="rg-logo" src="${ROGUE_EVENT.art.logoRogue}" alt="Inazuma Rogue"></span><div><small>${esc(ROGUE_EVENT.name)}</small><h2>La Caravana</h2><p>Caravana Inazuma · en ruta · ${wonCount(r)}/${ROGUE_MATCHES.length} partidas</p></div>${this.counters()}</header>
      <section class="rg-diary">
        <header><small>DIARIO DE OPERACIONES</small><b>${!started ? 'Prólogo · El incidente' : m ? `Capítulo ${ch!.n} · ${esc(ch!.title)}` : '¡Campaña completada!'}</b></header>
        ${m ? `<div class="rg-diary-body">${narr ? `<span class="nm">${this.mugOf(narr.key, 72)}</span>` : ''}<div>
            <p class="mis"><em>PARTIDA ${rogueNo(m.n)}/${ROGUE_MATCHES.length}</em> ${esc(m.title)}</p>
            <p class="obj">🎯 ${esc(m.boss ? 'Sobrevive tres minutos y derrota al infectado.' : m.goal)}</p>
            <p class="loc">📍 ${esc(ROGUE_STAGES[m.stage].name)}${narr ? ` · narra ${esc(narr.name)}` : ''}</p>
            <div class="rg-mini">${chNodes}</div></div>
            ${m.boss ? `<span class="bs">${this.mugOf(m.boss, 64)}<small>JEFE</small></span>` : ''}</div>` : '<p class="obj">Los cinco amigos han sido recuperados. Mira el final cuando quieras.</p>'}
        <button type="button" class="rg-big" data-story><b>${!started ? '▶ COMENZAR HISTORIA' : r.done && !r.resume ? '▶ VER EL FINAL' : '▶ CONTINUAR HISTORIA'}</b><small>${!started ? 'Cinemática del prólogo' : r.done && !r.resume ? 'El epílogo: un año después' : r.resume?.kind === 'scene' ? 'Hay una escena pendiente' : 'Preparar la siguiente partida'}</small></button>
        ${this.h.dev && started ? '<button type="button" class="rg-restart" data-restart>↺ Repetir historia <small>(DEV · empieza desde el prólogo)</small></button>' : ''}
        <div class="rg-recbar"><small>INFECTADOS RECUPERADOS</small><div>${ROGUE_INFECTED.map((c) => `<i class="${r.recovered.includes(c.key) ? 'on' : ''}" title="${esc(c.name)}">${this.mugOf(c.key, 36)}</i>`).join('')}</div><b>${rec}/5</b></div>
      </section>
      <nav class="rg-dock">
        ${tile('chapters', '🗺', 'Mapa', `${wonCount(r)}/${ROGUE_MATCHES.length} partidas`)}
        ${tile('team', '🚐', 'Caravana', esc(ROGUE_BY_ID.get(this.team()[0]?.id)?.baseName?.split(' ')[0] ?? 'Tu equipo'))}
        ${tile('shop', '🛒', 'Tienda', buyable ? `${buyable} a tu alcance` : 'Intercambios', buyable > 0)}
        ${tile('survivors', '🔥', 'Grupo', '5 expedientes')}
        ${tile('contain', '⛓', 'Contención', `${rec}/5 a salvo`)}
        ${tile('supplies', '📦', 'Cajas', `${(r.boxes ?? []).length}/5 premios`)}
        ${tile('gacha', '🎰', 'Máquina', r.done ? 'Igno y Volt' : 'Acaba la historia', !!r.done)}
        ${tile('info', '📻', 'Radio', 'El evento')}
        ${this.h.link ? tile('link', '🔗', 'Vincular', 'Otro premio') : ''}
      </nav>`);
    this.wire(el, {
      // DEV: repetir la historia desde el prólogo (borra solo el progreso del evento; la primera pulsación pide confirmar)
      '[data-restart]': (b) => {
        if (!b.classList.contains('arm')) { b.classList.add('arm'); b.innerHTML = '¿Seguro? Toca otra vez <small>(se borra el progreso del evento)</small>'; return; }
        this.h.save.rogue = undefined; this.save();
        this.h.toast('Historia reiniciada: empieza el prólogo');
        void this.continueStory();
      },
      '[data-exit]': () => this.exit(), '[data-gacha]': () => { if (r.done) { this.close(); this.h.gacha(); } else this.h.toast('La máquina de Igno y Volt se abre al terminar la historia'); }, '[data-story]': () => void this.continueStory(), '[data-chapters]': () => this.chapters(), '[data-shop]': () => this.shop(),
      '[data-team]': () => this.teamScreen(), '[data-survivors]': () => this.survivors(), '[data-contain]': () => this.containment(), '[data-supplies]': () => this.supplies(), '[data-info]': () => this.info(), '[data-link]': () => void this.linkScreen(),
    });
  }
  private exit() { this.close(); this.h.exit(); }
  /** el campamento vivo: hoguera, supervivientes paseando, infectados recuperados en la zona de contención */
  /**
   * El menú del evento (autor): el interior de la Caravana Inazuma en marcha. Dash al volante, los supervivientes sentados,
   * los infectados recuperados atados al fondo; todo traquetea como si se condujera. Tocar a alguien abre su expediente.
   */
  private async buildRefuge() {
    const r = this.r, S = this.stage;
    if (this.player.busy) return; // una escena en curso (p. ej. la barra de pruebas encadenando escenas): no se pisa
    if (!(await S.setStage('caravana', 'fiesta')) || !this.root.isConnected || this.player.busy) return; // empezó otra escena o una partida mientras cargaba
    // y si mientras cargan los personajes empieza una escena o se deja el menú (otro panel, el viaje en furgoneta)
    const req = S.stageReq, gone = () => S.stageReq !== req || !this.root.isConnected || this.player.busy || !this.ui.querySelector('.rg-hub'); // y si empieza durante la carga de los personajes
    S.actors.clear();
    S.driving = true;
    const team = ROGUE_SURVIVORS.filter((c) => c.key !== 'dash');
    await S.spawnActor('dash', 'dash', CARAVAN_SEATS.driver, 4, 'normal', undefined, true);
    if (gone()) return;
    await Promise.all(team.map((c, i) => S.spawnActor(c.key, c.key, CARAVAN_SEATS.seats[i], i % 2 ? 6 : 2, 'normal', undefined, true)));
    const rec = ROGUE_INFECTED.filter((c) => r.recovered.includes(c.key));
    if (gone()) return;
    await Promise.all(rec.map((c, i) => S.spawnActor(c.key, c.key, CARAVAN_SEATS.back[i], 4, 'infectado', undefined, true)));
    if (gone()) return;
    const wide = window.innerWidth > 900, zoom = Math.max(0.8, Math.min(1.6, window.innerHeight * 0.68 / 620));
    const mid = S.w([0, 0]);
    // el diario tapa la izquierda: el centro de la Caravana va al centro del hueco libre de la derecha
    void S.camTo({ x: mid.x - (wide ? window.innerWidth * 0.19 / zoom : 0), y: mid.y + 40 / zoom }, zoom, 0);
    // pequeñas animaciones: se giran a hablar entre ellos; los infectados forcejean
    let k = 0;
    this.hubTimer = window.setInterval(() => {
      const c = team[k++ % team.length], o = team[(k + 1) % team.length];
      S.faceTo(c.key, Math.random() < 0.3 ? 'dash' : o.key);
      const inf = rec[k % Math.max(1, rec.length)];
      if (inf) { const a = S.actors.get(inf.key); if (a) { a.dir = (a.dir + 2 + Math.floor(Math.random() * 4)) % 8; } }
    }, 1800);
    this.root.querySelector('canvas')!.onclick = (e) => {
      if (!this.ui.querySelector('.rg-hub')) return;
      const p = S.toWorld(e.clientX, e.clientY), near = (q: { x: number; y: number }, d: number) => Math.hypot(p.x - q.x, p.y - q.y) < d;
      for (const c of ROGUE_SURVIVORS) { const a = S.actors.get(c.key); if (a && near({ x: a.x, y: a.y - 14 }, 16)) { sfx('click'); this.sheet(c.key); return; } }
      for (const c of rec) { const a = S.actors.get(c.key); if (a && near({ x: a.x, y: a.y - 14 }, 16)) { sfx('click'); this.containment(); return; } }
    };
  }

  // ---------------------------------------------------------------- historia

  /** sigue la historia desde donde se quedó */
  async continueStory() {
    if (this.busy) return;
    this.busy = true;
    try {
      const r = this.r;
      if (!r.started) {
        await this.credits();
        await this.scene('prologo'); await this.scene('intro');
        if (!this.root.isConnected) return;
        this.r.started = true;
        this.r.resume = this.beforePrep(1);
        this.save();
      }
      if (this.r.done && !this.r.resume) { await this.scene('epilogo'); if (this.root.isConnected) this.hub(); return; }
      if (!this.r.resume) { const n = nextMatch(this.r); this.r.resume = n ? this.beforePrep(n) : null; }
      this.r.resume = this.liveResume(this.r.resume);
      // `this.r` se relee tras cada escena: mientras se ve, la nube puede haber cambiado el guardado entero
      while (this.r.resume?.kind === 'scene') {
        const sc = this.r.resume;
        await this.scene(sc.id);
        if (!this.root.isConnected) return;
        this.r.resume = sc.next ?? null;
        this.save();
      }
      const res = this.r.resume;
      if (res?.kind === 'prep') this.prep(res.m);
      else if (res?.kind === 'results') this.prep(nextMatch(this.r) || res.m);
      else this.hub();
    } finally { this.busy = false; }
  }
  /**
   * (autor) la cabecera del evento, como el principio de una serie: los logos con «presenta», «en colaboración con», «una
   * creación de…» y el título. Fundidos sobre negro; se salta tocando.
   */
  private credits(): Promise<void> {
    window.clearInterval(this.hubTimer);
    this.ui.innerHTML = '';
    this.music('misterio');
    const box = document.createElement('div');
    box.className = 'rg-credits';
    const cards = [
      `<div class="c1">${IZ_LOGO_HTML}<small>presenta</small></div>`,
      `<div class="c1"><small>en colaboración con</small><img class="lg" src="${ROGUE_EVENT.art.logoRogue}" alt="Inazuma Rogue"></div>`,
      `<div class="c2"><small>Una creación de</small><span class="pair">${IZ_LOGO_HTML}<b>×</b><img class="lg" src="${ROGUE_EVENT.art.logoRogue}" alt="Inazuma Rogue"></span><em>InaZurvivors &amp; Inazuma Rogue</em></div>`,
      `<div class="c3"><small>UNA HISTORIA DE SUPERVIVENCIA</small><b>${esc(ROGUE_EVENT.name.toUpperCase())}</b><i></i></div>`,
    ];
    box.innerHTML = cards.map((c, i) => `<section style="--d:${i * 3.2}s">${c}</section>`).join('') + '<p class="skip">Toca para saltar</p>';
    this.root.appendChild(box);
    return new Promise((res) => {
      let done = false;
      const end = () => { if (done) return; done = true; box.classList.add('out'); window.setTimeout(() => { box.remove(); res(); }, 500); };
      const t = window.setTimeout(end, cards.length * 3200 + 600);
      box.addEventListener('click', () => { window.clearTimeout(t); end(); });
    });
  }

  /** un guardado de cuando eran 25 partidas puede apuntar a una que ya no está: sigue por la siguiente que sí */
  private liveResume(x: RogueResume | undefined): RogueResume {
    if (!x) return null;
    const n = x.kind === 'scene' ? Number(/^p(\d+)-/.exec(x.id)?.[1] ?? 0) : x.m;
    if (n && !matchOf(n)) { const nx = nextMatch(this.r); return nx ? this.beforePrep(nx) : null; }
    return x.kind === 'scene' ? { ...x, next: this.liveResume(x.next) ?? undefined } : x;
  }
  /** la escena previa a una partida (si existe) y después su preparación */
  private beforePrep(n: number): RogueResume {
    const m = matchOf(n);
    const prep: RogueResume = { kind: 'prep', m: n };
    return m?.before && SCENE_BY_ID.has(m.before) ? { kind: 'scene', id: m.before, next: prep } : prep;
  }
  private async scene(id: string) {
    const sc = SCENE_BY_ID.get(id);
    if (!sc) return;
    window.clearInterval(this.hubTimer);
    this.ui.innerHTML = '';
    this.stage.overlay = null;
    // (autor) al cambiar de sitio, el mapa de viaje original con la Caravana yendo de un lugar a otro
    const place = ROGUE_STAGES[sc.stage]?.place;
    if (place && !['prologo', 'intro', 'epilogo'].includes(id) && place !== this.lastPlace) await this.travel(this.lastPlace, place);
    if (place) this.lastPlace = place;
    await this.player.play(sc);
    if (!this.r.seen.includes(id)) { this.r.seen.push(id); this.save(); }
  }

  // ---------------------------------------------------------------- mapa de capítulos

  /**
   * El viaje de la Caravana Inazuma: el mapa original de IE2 (Japón si cambia de región, la región si es dentro de ella) con
   * la furgoneta yendo del lugar de origen al de destino. Se salta tocando.
   */
  private travel(from: string, to: string): Promise<void> {
    const A = ROGUE_PLACES[from], B = ROGUE_PLACES[to];
    if (!A || !B) return Promise.resolve();
    const same = A.region === B.region;
    const img = same ? ROGUE_REGIONS[A.region].img : ROGUE_TRAVEL_ART.japon;
    const p0 = same ? A.pin : ROGUE_REGIONS[A.region].pin, p1 = same ? B.pin : ROGUE_REGIONS[B.region].pin;
    const pc = (p: [number, number]) => `left:${(p[0] / 256) * 100}%;top:${(p[1] / 192) * 100}%`;
    const box = document.createElement('div');
    box.className = 'rg-travel';
    box.innerHTML = `<div class="rg-tmap"><img src="${img}" alt=""><i class="rg-tdot a" style="${pc(p0)}"></i><i class="rg-tdot b" style="${pc(p1)}"></i>
      <svg viewBox="0 0 256 192" preserveAspectRatio="none"><path d="M${p0[0]},${p0[1]} Q${(p0[0] + p1[0]) / 2},${Math.min(p0[1], p1[1]) - 30} ${p1[0]},${p1[1]}" class="route"/></svg>
      <img class="rg-van" src="${ROGUE_TRAVEL_ART.caravana}" alt="" style="${pc(p0)}"></div>
      <div class="rg-tcap"><small>CARAVANA INAZUMA</small><b>${esc(A.name)} › ${esc(B.name)}</b></div>`;
    this.root.appendChild(box);
    sfx('whoosh');
    return new Promise((res) => {
      let done = false;
      const end = () => { if (done) return; done = true; box.classList.add('out'); window.setTimeout(() => { box.remove(); res(); }, 300); };
      const bus = box.querySelector<HTMLElement>('.rg-van')!;
      // la furgoneta sigue la curva: unos pasos de animación por JS (la ruta es una curva, no una recta)
      const t0 = performance.now(), dur = 2200;
      const tick = (t: number) => {
        if (done) return;
        const k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const cx = (p0[0] + p1[0]) / 2, cy = Math.min(p0[1], p1[1]) - 30;
        const x = (1 - e) ** 2 * p0[0] + 2 * (1 - e) * e * cx + e * e * p1[0], y = (1 - e) ** 2 * p0[1] + 2 * (1 - e) * e * cy + e * e * p1[1];
        bus.style.left = `${(x / 256) * 100}%`; bus.style.top = `${(y / 192) * 100}%`;
        bus.style.transform = `translate(-50%, -80%) scaleX(${p1[0] < p0[0] ? -1 : 1})`;
        if (k < 1) requestAnimationFrame(tick); else window.setTimeout(end, 700);
      };
      requestAnimationFrame(tick);
      box.addEventListener('click', end);
    });
  }

  /**
   * Mapa de operaciones como el del juego original: el mapa de Japón de la Caravana con sus regiones (Tokio, monte Fuji)
   * para tocar; dentro de una región, su mapa con los lugares de las misiones; al lado, las misiones de ese lugar.
   */
  chapters(view?: string, sel?: string) {
    const r = this.r, next = nextMatch(r);
    const placeOf = (n: number) => ROGUE_STAGES[matchOf(n)!.stage].place ?? 'refugio';
    const curPlace = placeOf(next || ROGUE_MATCHES[ROGUE_MATCHES.length - 1].n); // terminada la campaña, las últimas misiones (para repetirlas)
    const region = view ?? ROGUE_PLACES[curPlace].region;
    const pc = (p: [number, number]) => `left:${(p[0] / 256) * 100}%;top:${(p[1] / 192) * 100}%`;
    const inPlace = (pl: string) => ROGUE_MATCHES.filter((m) => placeOf(m.n) === pl);
    const placeState = (pl: string) => { const ms = inPlace(pl); return { total: ms.length, won: ms.filter((m) => r.wins.includes(m.n)).length, open: ms.some((m) => matchOpen(r, m.n)), boss: ms.some((m) => m.boss) }; };
    let pins = '';
    if (region === 'japon') {
      pins = Object.entries(ROGUE_REGIONS).map(([k, g]) => {
        const ms = ROGUE_MATCHES.filter((m) => ROGUE_PLACES[placeOf(m.n)].region === k), won = ms.filter((m) => r.wins.includes(m.n)).length;
        return `<button type="button" class="rg-rpin${ROGUE_PLACES[curPlace].region === k ? ' cur' : ''}" data-region="${k}" style="${pc(g.pin)}"><img src="${g.label}" alt="${esc(g.name)}"><small>${won}/${ms.length}</small></button>`;
      }).join('');
    } else {
      pins = Object.entries(ROGUE_PLACES).filter(([, p]) => p.region === region).map(([k, p]) => {
        const st = placeState(k);
        if (!st.total && k !== 'refugio') return '';
        return `<button type="button" class="rg-ppin${k === curPlace ? ' cur' : ''}${(sel ?? curPlace) === k ? ' sel' : ''}${st.total && st.won === st.total ? ' done' : ''}${!st.open && st.total && !st.won ? ' locked' : ''}${st.boss ? ' boss' : ''}${p.pin[0] < 64 ? ' edge' : ''}" data-place="${k}" style="${pc(p.pin)}"><i></i><b>${esc(p.name)}</b>${st.total ? `<small>${st.won}/${st.total}</small>` : '<small>Base</small>'}</button>`;
      }).join('') + (ROGUE_PLACES[curPlace].region === region ? `<img class="rg-van idle" src="${ROGUE_TRAVEL_ART.caravana}" alt="" style="${pc(ROGUE_PLACES[curPlace].pin)}">` : '');
    }
    const place = region === 'japon' ? null : (sel && ROGUE_PLACES[sel]?.region === region ? sel : ROGUE_PLACES[curPlace].region === region ? curPlace : Object.keys(ROGUE_PLACES).find((k) => ROGUE_PLACES[k].region === region && inPlace(k).length)!);
    const list = place ? inPlace(place).map((m) => {
      const won = r.wins.includes(m.n), open = matchOpen(r, m.n), ch = chapterOf(m.chapter)!;
      return `<button type="button" class="rg-mrow${won ? ' won' : ''}${open && !won ? ' cur' : ''}${!open ? ' locked' : ''}${m.boss ? ' boss' : ''}" data-n="${m.n}" ${open ? '' : 'disabled'}>
        <span class="ic">${m.boss ? this.mugOf(m.boss, 36) : won ? '✓' : !open ? '🔒' : '⚔'}</span><span class="tx"><small>Cap. ${ch.n} · Partida ${rogueNo(m.n)}</small><b>${esc(m.title)}</b><em>${esc(m.goal)}</em></span><i>${won ? 'Repetir' : open ? 'Jugar' : ''}</i></button>`;
    }).join('') : '';
    const el = this.panel('rg-chapters rg-mapscr', `${this.head('Mapa de operaciones', () => this.hub(), `${wonCount(r)}/${ROGUE_MATCHES.length} partidas · ${rogueRecovered(r)}/5 recuperados`)}
      <div class="rg-worldmap">
        <div class="rg-mapview"><img class="bg" src="${region === 'japon' ? ROGUE_TRAVEL_ART.japon : ROGUE_REGIONS[region].img}" alt="">${pins}
          <nav class="rg-mapnav">${region !== 'japon' ? '<button type="button" data-region="japon">‹ Japón</button>' : ''}${Object.entries(ROGUE_REGIONS).map(([k, g]) => `<button type="button" data-region="${k}" class="${k === region ? 'on' : ''}">${esc(g.name)}</button>`).join('')}</nav></div>
        <aside class="rg-mapside">${place ? `<header><small>${esc(ROGUE_REGIONS[region]?.name ?? '')}</small><b>${esc(ROGUE_PLACES[place].name)}</b></header>${list || '<p class="rg-note">El refugio: aquí no hay misiones. Descansa junto a la hoguera.</p>'}`
          : '<header><small>JAPÓN</small><b>Elige una región</b></header><p class="rg-note">Toca Tokio o el monte Fuji para ver sus misiones.</p>'}
          <p class="rg-note">La Caravana marca dónde está tu siguiente misión.</p></aside>
      </div>`);
    this.wire(el, {
      '[data-back]': () => this.hub(),
      '[data-region]': (b) => this.chapters(b.dataset.region),
      '[data-place]': (b) => this.chapters(region, b.dataset.place),
      '[data-n]': (b) => { const n = Number(b.dataset.n); this.prep(n, r.wins.includes(n)); },
    });
  }

  // ---------------------------------------------------------------- preparación

  prep(n: number, replay = false) {
    this.music(ROGUE_MUSIC.prep);
    const m = matchOf(n)!, ch = chapterOf(m.chapter)!, st = ROGUE_STAGES[m.stage], first = !this.r.wins.includes(n);
    void this.stage.setStage(m.stage).then(() => { this.stage.actors.clear(); void this.stage.camTo(this.stage.w([0, 0]), 1.2, 0); });
    this.stage.overlay = null;
    const help = rogueHelp(this.r, n), hardRw = matchReward(n, false, true).got;
    const rw = matchReward(n, first), boss = m.boss ? ROGUE_BY_KEY.get(m.boss)! : null;
    const team = this.team();
    const arena = this.h.m.maps.find((x) => x.id === st.arena);
    const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const zs = Object.entries(ROGUE_ZOMBIES).filter(([, z]) => !z.chapters.length || z.chapters.includes(m.chapter));
    const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
    const nodes = ROGUE_MATCHES.filter((x) => x.chapter === m.chapter).map((x) => `<i class="${this.r.wins.includes(x.n) ? 'won' : ''}${x.n === n ? ' cur' : ''}${x.boss ? ' boss' : ''}"><b>${rogueNo(x.n)}</b></i>`).join('<u></u>');
    const bossCfg = boss ? ROGUE_BOSSES[boss.key] : null;
    const el = this.panel('rg-prep', `${this.head(`Capítulo ${ch.n} · ${ch.title}`, () => this.hub(), `Partida ${rogueNo(n)}/${ROGUE_MATCHES.length} · ${esc(OBJ_LABEL[m.objective])} · ${DIFF(n)}`)}
      <div class="rg-prepgrid">
        <section class="rg-brief"><header><small>INFORME DE MISIÓN</small><div class="rg-chnodes">${nodes}</div></header>
          <h3>${esc(m.title)}</h3>
          <div class="rg-thumb">${arena?.minimapTexture ? `<img src="${arena.minimapTexture}" alt="">` : ''}<span>📍 ${esc(st.name)}</span></div>
          <p class="rg-goal">🎯 ${esc(boss ? 'Sobrevive durante tres minutos y derrota al infectado para recuperarlo.' : m.goal)}</p>
          <div class="rg-facts"><span>⏱ ${roguePaceSec(m) === rogueMatchSec(m) ? '' : '~'}${String(Math.floor(rogueMatchSec(m) / 60)).padStart(2, '0')}:${String(rogueMatchSec(m) % 60).padStart(2, '0')}</span><span>☠ ${DIFF(n)}</span><span>${first ? '★ Primera vez' : '↻ Repetición'}</span></div>
          ${help ? `<p class="rg-help">🩹 <b>Refuerzos del refugio</b> Tras ${help > 1 ? 'varias derrotas' : 'la última derrota'}, esta vez habrá menos infectados y serán más débiles (nivel ${help} de 3).</p>` : ''}</section>
        <section class="rg-threat"><header><small>AMENAZAS DETECTADAS</small></header>
          ${boss ? `<div class="rg-bossbox">${this.mugOf(boss.key, 112)}<div><small>☣ JEFE INFECTADO · ${ROGUE_BIO[boss.key].case}</small><b>${esc(boss.name)}</b><em>${esc(boss.apodo)}</em>
            <p>${esc(bossCfg!.intro)}</p><ul>${[...new Set(bossCfg!.phases.flat())].map((a) => `<li>${esc(bossCfg!.names[a] ?? a)}</li>`).join('')}</ul></div></div>` : ''}
          <ul class="rg-zlist">${zs.map(([, z]) => `<li><i style="--zc:${hex(z.tint)}"></i><b>${esc(z.label)}</b><small>${z.speed > 1.2 ? 'Rápido' : z.speed < 0.9 ? 'Lento' : 'Normal'} · ${z.hp > 1.5 ? 'Muy resistente' : z.hp < 0.8 ? 'Frágil' : 'Resistencia normal'}${z.from ? ` · desde ${clock(Math.round(z.from * roguePaceSec(m) / ROGUE_MATCH_SEC))}` : ''}</small></li>`).join('')}</ul></section>
        <section class="rg-rew"><header><small>${first ? 'RECOMPENSA · PRIMERA VICTORIA' : 'RECOMPENSA · PARTIDA REPETIDA'}</small></header>
          <div class="rg-rewbig">${CUR.map((c) => `<span>${this.itemIco(c, 3)}<b>+${rw.got[c]}</b><small>${esc(ROGUE_ITEMS[c].name)}</small></span>`).join('')}${first && boss ? `<span>${this.itemIco('muestra', 3)}<b>+1</b><small>Muestra de ${esc(boss.name)}</small></span>` : ''}</div>
          ${first && n % ROGUE_PER_CHAPTER === 0 ? `<div class="rg-boxnote"><small>📦 CAJA DEL CAPÍTULO ${m.chapter}</small>${this.prizeHtml(ROGUE_BOXES[m.chapter])}</div>` : ''}
          ${first ? '' : `<p class="rg-help hard">☠ <b>Modo Pesadilla</b> Rivales de rango S. Paga +${hardRw.bebida} / +${hardRw.vendaje} / +${hardRw.medicina}.</p>`}</section>
        <section class="rg-squad"><header><small>ESCUADRA${ROGUE_EVENT.team === 'supervivientes' ? ' · supervivientes prestados' : ''}</small></header>
          <div class="rg-squadlist">${team.map((p, i) => `<div class="${i ? '' : 'cap'}">${this.h.mug(p.id, 56)}<span class="tx"><b>${esc(p.nickname ?? p.name)}</b><small>${p.techniques.map((t) => esc(t.name)).join(' · ')}</small></span>${i ? '' : '<i>CAPITÁN</i>'}</div>`).join('')}</div></section>
      </div>
      <footer class="rg-foot"><button type="button" data-back>‹ VOLVER</button><button type="button" data-shop>🛒 TIENDA</button><button type="button" data-team>🚐 MODIFICAR EQUIPO</button>${first ? '' : '<button type="button" class="rg-hard" data-hard>☠ PESADILLA</button>'}<button type="button" class="rg-go" data-play>JUGAR ›</button></footer>`);
    this.wire(el, {
      '[data-back]': () => this.hub(), '[data-shop]': () => this.shop(() => this.prep(n, replay)), '[data-team]': () => this.teamScreen(() => this.prep(n, replay)),
      '[data-play]': () => this.play(n, replay), '[data-hard]': () => this.play(n, true, true),
    });
  }

  private play(n: number, replay: boolean, hard = false) {
    const pl = ROGUE_STAGES[matchOf(n)!.stage]?.place;
    if (pl) this.lastPlace = pl;
    const team = this.team();
    const h = this.h;
    this.close();
    h.startMatch(n, team, (res) => {
      const ev = openRogue(h, 'hub') as unknown as RogueEvent;
      ev.afterMatch(n, res, replay, hard);
    }, { hard, help: hard ? 0 : rogueHelp(rogueOf(h.save), n) });
  }

  // ---------------------------------------------------------------- resultados

  afterMatch(n: number, res: RogueMatchEnd, replay: boolean, hard = false) {
    // la copia de disco (otra pestaña, la nube) se une antes de pagar: nunca duplica
    this.h.save.rogue = mergeRogue(this.r, this.h.diskRogue());
    ensureBoughtOwned(this.r, this.h.save.owned, (id) => this.h.give(id));
    const r = this.r, m = matchOf(n)!;
    if (!res.victory) { if (res.timeSec >= 15) noteLoss(r, n); this.save(); this.results(n, res, null, replay); return; } // salir nada más empezar no cuenta como derrota
    const paid = grantWin(r, n, res.runId, Date.now(), hard);
    // la caja del capítulo: se apunta y se entrega en el mismo guardado (nunca dos veces)
    const boxes = takeBoxes(r);
    for (const b of boxes) this.h.prize(b.prize);
    if (paid && !replay) {
      // la historia sigue tras los resultados: escena posterior y preparación de la siguiente (o el epílogo)
      const after = ROGUE_MATCHES[rogueNo(n)], nx = after ? this.beforePrep(after.n) : { kind: 'scene' as const, id: 'epilogo' };
      r.resume = m.after && SCENE_BY_ID.has(m.after) ? { kind: 'scene', id: m.after, next: nx ?? undefined } : nx;
    }
    this.save();
    const show = () => this.results(n, res, paid, replay, boxes);
    if (paid?.grant.first && paid.grant.boss) this.recovered(paid.grant.boss, show); else show();
  }

  private results(n: number, res: RogueMatchEnd, paid: ReturnType<typeof grantWin>, replay: boolean, boxes: ReturnType<typeof takeBoxes> = [], again = false) {
    this.music(res.victory ? ROGUE_MUSIC.win : ROGUE_MUSIC.lose);
    const m = matchOf(n)!, win = res.victory, ch = chapterOf(m.chapter)!;
    const before: RogueAmounts = paid?.before ?? rogueBalance(this.r), after = rogueBalance(this.r);
    const g = paid?.grant;
    const t = `${String(Math.floor(res.timeSec / 60)).padStart(2, '0')}:${String(Math.floor(res.timeSec % 60)).padStart(2, '0')}`;
    const nx = win && !replay ? ROGUE_MATCHES[rogueNo(n)] ?? null : null;
    const nodes = ROGUE_MATCHES.filter((x) => x.chapter === m.chapter).map((x) => `<i class="${this.r.wins.includes(x.n) ? 'won' : ''}${x.n === n ? ' cur' : ''}${x.boss ? ' boss' : ''}"><b>${rogueNo(x.n)}</b></i>`).join('<u></u>');
    const el = this.panel('rg-results', `${this.head(win ? 'VICTORIA' : 'DERROTA', () => this.hub(), `Capítulo ${ch.n} · Partida ${rogueNo(n)} · ${esc(m.title)}`)}
      <div class="rg-resbody ${win ? 'win' : 'lose'}">
        <h3 class="rg-reshead">${win ? (m.boss ? '¡INFECTADO DERROTADO!' : '¡ZONA SUPERADA!') : 'EL EQUIPO HA CAÍDO'}</h3>
        <div class="rg-chnodes big">${nodes}</div>
        <div class="rg-stats"><span><small>Tiempo sobrevivido</small><b>${t}</b></span><span><small>Enemigos derrotados</small><b>${res.kills}</b></span><span><small>Objetivo</small><b>${win ? 'Completado ✓' : 'Fallido'}</b></span><span><small>Progreso</small><b>${wonCount(this.r)}/${ROGUE_MATCHES.length}</b></span></div>
        <div class="rg-loot">${win && g ? `<div class="rg-got"><small>${g.first ? 'PRIMERA VICTORIA' : 'PARTIDA REPETIDA'}${g.boss ? ' · RECOMPENSA DE JEFE' : ''}</small>
          ${CUR.map((c) => `<div class="rg-line" data-c="${c}">${this.itemIco(c, 2)}<span>${esc(ROGUE_ITEMS[c].name)}</span><b>+${g.got[c]}</b><em>${before[c]} › ${before[c] + g.got[c]}</em></div>`).join('')}
          ${g.boss ? `<div class="rg-line" data-c="muestra">${this.itemIco('muestra', 2)}<span>Muestra de ${esc(ROGUE_BY_KEY.get(g.boss)!.name)}</span><b>+1</b><em>${paid!.samplesBefore.length} › ${rogueSamples(this.r).length}</em></div>` : ''}</div>`
          : win ? '<p class="rg-note">Esta partida ya estaba pagada.</p>' : `<div class="rg-tipbox"><small>PARA EL PRÓXIMO INTENTO</small>${res.cause?.by ? `<p>Te derrotó <b>${esc(res.cause.by)}</b>${res.cause.attack ? ` (${esc(res.cause.attack)})` : ''}.</p>` : ''}<p>${esc(LOSE_TIP[m.boss ? 'jefe' : m.objective] ?? LOSE_TIP.sobrevivir)}</p>${rogueHelp(this.r, n) ? '<p>🩹 El refugio envía refuerzos: el próximo intento será algo más fácil.</p>' : ''}</div>`}
        ${boxes.map((b) => `<div class="rg-box"><small>📦 CAJA DEL CAPÍTULO ${b.chapter} · ${esc(ROGUE_CHAPTERS[b.chapter - 1].title)}</small>${this.prizeHtml(b.prize)}<em>Ya está en tu cuenta</em></div>`).join('')}</div>
        ${nx ? `<div class="rg-next"><small>SIGUIENTE</small><b>Partida ${rogueNo(nx.n)} · ${esc(nx.title)}</b><span>📍 ${esc(ROGUE_STAGES[nx.stage].name)}${nx.boss ? ` · ☣ Jefe: ${esc(ROGUE_BY_KEY.get(nx.boss)!.name)}` : ''}</span></div>` : ''}
      </div>
      <footer class="rg-foot">${win ? `<button type="button" class="rg-go" data-cont>${replay ? 'VOLVER AL MAPA' : 'CONTINUAR HISTORIA'} ›</button>` : '<button type="button" class="rg-go" data-retry>REINTENTAR</button><button type="button" data-team>🚐 CAMBIAR EQUIPO</button>'}
        <button type="button" data-shop>🛒 TIENDA DEL EVENTO</button><button type="button" data-hub>🚐 VOLVER A LA CARAVANA</button></footer>`);
    if (win && g && !again) window.setTimeout(() => { if (el.isConnected) this.flyItems(el, before, after); }, 350);
    this.wire(el, {
      '[data-cont]': () => (replay ? this.chapters() : void this.continueStory()),
      '[data-retry]': () => this.prep(n, replay), '[data-team]': () => this.teamScreen(() => this.prep(n, replay)),
      '[data-shop]': () => this.shop(() => this.results(n, res, paid, replay, boxes, true)),
      '[data-hub]': () => this.hub(), '[data-back]': () => this.hub(),
    });
  }
  private flyItems(el: HTMLElement, before: RogueAmounts, after: RogueAmounts) {
    el.querySelectorAll<HTMLElement>('.rg-wallet .rg-cnt').forEach((c) => { const k = c.dataset.c as RogueCurrency; if (k in before) c.querySelector('b')!.textContent = String(before[k]); });
    el.querySelectorAll<HTMLElement>('.rg-line').forEach((line, i) => {
      const k = line.dataset.c!, from = line.querySelector('.rg-ico')!.getBoundingClientRect(), dst = el.querySelector<HTMLElement>(`.rg-wallet [data-c="${k}"]`);
      if (!dst) return;
      const to = dst.getBoundingClientRect();
      for (let j = 0; j < 4; j++) {
        const f = document.createElement('div');
        f.className = 'rg-fly'; f.innerHTML = line.querySelector('.rg-ico')!.outerHTML;
        f.style.cssText = `left:${from.left}px;top:${from.top}px;--dx:${to.left - from.left}px;--dy:${to.top - from.top}px;animation-delay:${i * 160 + j * 70}ms`;
        document.body.appendChild(f);
        window.setTimeout(() => f.remove(), 1400 + i * 160 + j * 70);
      }
      window.setTimeout(() => {
        sfx('pickup');
        const b = dst.querySelector('b')!; dst.classList.add('bump');
        if (k in after) b.textContent = String(after[k as RogueCurrency]); else b.textContent = String(rogueSamples(this.r).length);
        window.setTimeout(() => dst.classList.remove('bump'), 400);
      }, 900 + i * 160);
    });
  }

  /** «SUPERVIVIENTE RECUPERADO» tras vencer a un jefe por primera vez */
  private recovered(key: string, next: () => void) {
    const c = ROGUE_BY_KEY.get(key)!;
    sfx('legend');
    const el = this.panel('rg-recov', `<i class="rg-rays"></i><div class="rg-recbox"><small>${esc(c.apodo).toUpperCase()}</small>${this.mugOf(key, 128)}<b>${esc(c.name)}</b>
      <h3>SUPERVIVIENTE RECUPERADO</h3><p>Capturado con vida. Aún necesita la cura.</p>
      <div class="rg-prog">${ROGUE_INFECTED.map((x) => `<i class="${this.r.recovered.includes(x.key) ? 'on' : ''}">${this.mugOf(x.key, 32)}</i>`).join('')}<b>${rogueRecovered(this.r)}/5</b></div>
      <p class="rg-note">Ya puedes conseguirlo en la Tienda de supervivencia.</p>
      <button type="button" class="rg-go" data-ok>CONTINUAR</button></div>`);
    this.wire(el, { '[data-ok]': next });
  }

  // ---------------------------------------------------------------- tienda

  /**
   * La ficha del evento como un documento del apocalipsis: los supervivientes llevan su PASE DEL REFUGIO (foto con cinta,
   * sello APTO, código de barras) y los infectados un EXPEDIENTE DE CUARENTENA (cristal roto sobre la foto, sello
   * INFECTADO, nivel de infección, estado de contención). Bloqueado = paradero desconocido, datos tachados.
   */
  private dossier(key: string, st: BuyState | 'ver', extra = '') {
    const c = ROGUE_BY_KEY.get(key)!, p = this.h.m.roster.find((x) => x.id === c.id), bio = ROGUE_BIO[key];
    const inf = c.side === 'infectado', locked = st === 'bloqueado';
    const red = (t: string) => (locked ? `<s>${'█'.repeat(Math.max(4, Math.min(12, t.length)))}</s>` : esc(t));
    const stamp = locked ? 'PARADERO DESCONOCIDO' : st === 'obtenido' ? (inf ? 'EN LA COLECCIÓN' : 'RECLUTADO') : inf ? (this.r.recovered.includes(key) ? 'CONTENIDO' : 'INFECTADO') : 'APTO';
    const pos = p ? `${p.position} · ${p.element ?? ''}` : '';
    return `<article class="rgd ${inf ? 'inf' : 'sup'} s-${st}">
      <header class="rgd-top"><small>${inf ? '☣ CUARENTENA · EXPEDIENTE CONFIDENCIAL' : 'REFUGIO RIBERA · PASE DE SUPERVIVIENTE'}</small><b>${bio.case}</b></header>
      <div class="rgd-body">
        <div class="rgd-photo">${locked ? `<span class="rg-sil">${this.mugOf(key, 76)}</span>` : this.mugOf(key, 76)}${inf ? '<i class="rgd-crack"></i>' : ''}<i class="rgd-tape a"></i><i class="rgd-tape b"></i><i class="rgd-stamp">${stamp}</i></div>
        <dl class="rgd-fields"><dt>NOMBRE</dt><dd>${red(c.name)}</dd><dt>ALIAS</dt><dd>${esc(c.apodo)}</dd><dt>POS · ELEM</dt><dd>${red(pos)}</dd><dt>ESTADO</dt><dd class="${inf ? 'bad' : 'ok'}">${locked ? 'Sin datos' : esc(bio.status)}</dd></dl>
      </div>
      ${inf ? `<div class="rgd-inf"><small>NIVEL DE INFECCIÓN</small><i><b style="width:${locked ? 100 : bio.infection ?? 100}%"></b></i><em>${locked ? '??' : (bio.infection ?? 100) + '%'}</em></div>`
        : `<div class="rgd-bar"><i></i><small>${bio.case}-${c.id}</small></div>`}
      <span class="rgd-rar">${inf ? 'ZOMBI' : 'SUPERVIVIENTE'}</span>
      ${extra}
    </article>`;
  }

  shop(back: () => void = () => this.hub(), tab: 'superviviente' | 'infectado' | 'otros' = 'superviviente') {
    const r = this.r;
    const good = (g: (typeof ROGUE_GOODS)[number]) => {
      const left = goodsLeft(r, g.id), st = canBuyGood(r, g.id);
      return `<article class="rg-good${st === 'ok' ? ' on' : ''}"><i>${g.icon}</i><b>${esc(g.name)}</b><p>${esc(g.text)}</p><small>${left ? `Quedan ${left} de ${g.stock}` : 'Agotado'}</small>
        <span class="rg-price">${CUR.map((c) => `<i>${this.itemIco(c, 1)}${g.cost[c] ?? 0}</i>`).join('')}</span>
        <button type="button" class="rg-go" data-good="${g.id}" ${st === 'ok' ? '' : 'disabled'}>${st === 'agotado' ? 'Agotado' : st === 'sin-recursos' ? 'Faltan recursos' : 'INTERCAMBIAR'}</button></article>`;
    };
    const card = (key: string) => {
      const c = ROGUE_BY_KEY.get(key)!, st = shopState(r, key);
      const foot = st === 'bloqueado' ? `<p class="rg-lock">🔒 Derrota a ${esc(c.name)} en el capítulo ${c.chapter} para desbloquear este personaje.</p>`
        : `<div class="rgd-trade"><small>${st === 'obtenido' ? `COPIAS ${copiesBought(r, key)}/${ROGUE_COPIES}` : 'TRUEQUE'}</small>${st === 'obtenido' && copyState(r, key) === 'completo' ? '' : this.price(key, st === 'obtenido')}</div>`;
      const cs = copyState(r, key);
      const btns = `<div class="rg-btns">${st === 'bloqueado' ? '' : `<button type="button" data-sheet="${key}">Expediente</button>`}${st === 'obtenido' ? `<button type="button" class="rg-go" data-copyof="${key}" ${cs === 'ok' ? '' : 'disabled'}>${cs === 'completo' ? 'Todas' : cs === 'sin-recursos' ? 'Faltan recursos' : '+1 COPIA'}</button>` : `<button type="button" class="rg-go" data-buy="${key}" ${st === 'disponible' ? '' : 'disabled'}>${st === 'sin-recursos' ? 'Faltan recursos' : st === 'bloqueado' ? 'Bloqueado' : 'INTERCAMBIAR'}</button>`}</div>`;
      return this.dossier(key, st, foot + btns);
    };
    const list = ROGUE_SHOP_ORDER.filter((k) => ROGUE_BY_KEY.get(k)!.side === tab);
    const el = this.panel('rg-shop', `${this.head('Tienda de supervivencia', back, 'Intercambia suministros por nuevos miembros para tu colección')}
      <nav class="rg-tabs">${([['superviviente', 'Supervivientes'], ['infectado', 'Infectados'], ['otros', 'Para tu cuenta']] as const).map(([k, l]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</nav>
      <div class="rg-cards ${tab === 'otros' ? 'rg-goods' : 'rgd-grid'}">${tab === 'otros' ? ROGUE_GOODS.map(good).join('') : list.map(card).join('')}
      <p class="rg-note">${tab === 'otros' ? 'Repite partidas ya ganadas para conseguir más suministros: en modo Pesadilla pagan mucho más. Si te faltan personajes, consíguelos primero.' : 'Las primeras victorias dan justo lo necesario para los diez personajes. Los supervivientes se prestan para la historia; al intercambiarlos se quedan en tu colección para siempre. Con copias suben a Campeón (1), Campeón+ (2) y Campeón++ (3): hazlo en su ficha de Mi equipo. Repite partidas en modo Pesadilla para conseguir más suministros.'}</p></div>`);
    this.wire(el, {
      '[data-back]': back,
      '[data-tab]': (b) => this.shop(back, b.dataset.tab as typeof tab),
      '[data-sheet]': (b) => this.sheet(b.dataset.sheet!, () => this.shop(back, tab)),
      '[data-good]': (b) => {
        this.h.save.rogue = mergeRogue(this.r, this.h.diskRogue());
        const id = b.dataset.good!, res = buyGood(this.r, id, (p) => this.h.prize(p));
        if (res === 'ok') { this.save(); sfx('buy'); this.h.toast(`Conseguido: ${ROGUE_GOODS.find((g) => g.id === id)!.name}`); }
        else { sfx('error'); this.h.toast(res === 'agotado' ? 'Agotado.' : 'No tienes suficientes recursos.'); }
        this.shop(back, tab);
      },
      '[data-copyof]': (b) => {
        const key = b.dataset.copyof!;
        this.h.save.rogue = mergeRogue(this.r, this.h.diskRogue());
        ensureBoughtOwned(this.r, this.h.save.owned, (id) => this.h.give(id));
        const res = buyCopy(this.r, key, (id) => this.h.give(id));
        if (res === 'ok') { this.save(); sfx('buy'); this.h.toast(`+1 copia de ${ROGUE_BY_KEY.get(key)!.name}. Súbelo a Campeón en su ficha de Mi equipo.`); }
        else { sfx('error'); this.h.toast(res === 'completo' ? 'Ya tienes todas las copias que necesita.' : 'No tienes suficientes recursos.'); }
        this.shop(back, tab);
      },
      '[data-buy]': (b) => {
        const key = b.dataset.buy!;
        // una sola operación: se une la copia de disco, se comprueba, se descuenta y se entrega
        this.h.save.rogue = mergeRogue(this.r, this.h.diskRogue());
        const res = buyRogue(this.r, key, (id) => this.h.give(id));
        if (res.ok) { this.save(); sfx('buy'); this.h.toast(`¡${ROGUE_BY_KEY.get(key)!.name} se une a tu colección!`); }
        else { sfx('error'); this.h.toast(res.why === 'obtenido' ? 'Ya lo tienes.' : res.why === 'bloqueado' ? 'Aún bloqueado.' : 'No tienes suficientes recursos.'); }
        this.shop(back, tab);
      },
    });
  }

  /** expediente a pantalla completa: la ficha, la gráfica de estadísticas (radar), técnicas y talento, y notas de campo */
  private sheet(key: string, back: () => void = () => this.hub()) {
    const c = ROGUE_BY_KEY.get(key)!, p = this.h.m.roster.find((x) => x.id === c.id), bio = ROGUE_BIO[key], inf = c.side === 'infectado';
    const LBL: Record<string, string> = { kick: 'Tiro', body: 'Físico', guard: 'Defensa', control: 'Control', speed: 'Velocidad', guts: 'Agallas', stamina: 'Resistencia' };
    const stats = p?.stats ? Object.entries(p.stats).map(([k, v]) => [LBL[k] ?? k, Number(v)] as [string, number]) : [];
    const TT: Record<string, string> = { tiro: 'TIRO', regate: 'REGATE', defensa: 'DEFENSA', parada: 'PARADA', talento: 'TALENTO' };
    const total = stats.reduce((a, [, v]) => a + v, 0);
    const el = this.panel('rg-sheet', `${this.head(inf ? 'Expediente de cuarentena' : 'Pase de superviviente', back, `${esc(c.name)} · ${esc(c.apodo)}`)}
      <div class="rgx ${inf ? 'inf' : 'sup'}">
        <div class="rgx-card">${this.dossier(key, shopState(this.r, key) === 'obtenido' ? 'obtenido' : 'ver')}</div>
        <section class="rgx-radar"><header><b>${inf ? 'INFORME MÉDICO · SUJETO ' : 'INFORME DE APTITUD · '}${bio.case}</b><small>Total ${total}</small></header>
          ${radar(stats, inf ? '#c0201a' : '#4a7a2a')}
          <div class="rgx-bars">${stats.map(([k, v]) => `<span><small>${esc(k)}</small><i><b style="width:${Math.min(100, v)}%"></b></i><em>${v}</em></span>`).join('')}</div></section>
        <section class="rgx-techs"><header><b>${inf ? 'COMPORTAMIENTO OBSERVADO' : 'HABILIDADES REGISTRADAS'}</b></header>
          ${(p?.techniques ?? []).map((t) => `<article class="rgx-tech t-${t.type}"><em>${TT[t.type] ?? esc(t.type)}</em><b>${esc(t.name)}</b>${t.type === 'talento'
            ? `<p>${esc(t.description || '')}</p><small>Talento propio del evento</small>`
            : `<span class="el">${esc(t.element ?? '')}</span><i class="pw"><b style="width:${Math.min(100, (t.power ?? 0) / 1.2)}%"></b></i><small>Potencia ${t.power ?? 0}</small>`}</article>`).join('')}
          <h4>NOTAS DE CAMPO</h4><p class="rgd-notes">${esc(bio.bio)}</p>
          <p class="rg-note">Variante del evento de ${esc(c.baseName)} · rareza ${inf ? 'Zombi' : 'Superviviente'}.</p></section>
      </div>`);
    this.wire(el, { '[data-back]': back });
  }

  // ---------------------------------------------------------------- otras pantallas del refugio

  /** la Caravana Inazuma: cinco asientos (capitán al volante) y la plantilla disponible del evento */
  teamScreen(back: () => void = () => this.hub()) {
    const team = this.team(), ids = team.map((p) => p.id);
    const pool = this.pool();
    const seat = (i: number) => {
      const p = team[i];
      return `<button type="button" class="rg-seat${i ? '' : ' cap'}${p ? '' : ' empty'}" ${p ? `data-out="${p.id}"` : ''}><small>${i ? `ASIENTO ${i + 1}` : 'CAPITÁN · AL VOLANTE'}</small>${p ? `${this.h.mug(p.id, i ? 72 : 96)}<b>${esc(p.nickname ?? p.name)}</b><em>${esc(p.position)} · ${esc(p.element ?? '')}</em>` : '<b>Libre</b>'}</button>`;
    };
    const el = this.panel('rg-teamscr', `${this.head('Caravana Inazuma', back, 'Elige quién sale de expedición. Toca a alguien de la plantilla para subirlo; toca un asiento para bajarlo.')}
      <div class="rg-caravan">
        <section class="rg-bus"><header><small>LA CARAVANA</small><b>${team.length}/5 a bordo</b></header>
          <div class="rg-seats">${[0, 1, 2, 3, 4].map(seat).join('')}</div>
          <p class="rg-note">La escuadra entera sale junta desde el primer segundo. Tú manejas al capitán: solo él recibe daño.</p></section>
        <section class="rg-pool"><header><small>PLANTILLA DEL EVENTO</small><b>${pool.length} disponibles</b></header>
          <div class="rg-poolgrid">${pool.map((p) => { const on = ids.includes(p.id), c = ROGUE_BY_ID.get(p.id); return `<article class="rg-pc${on ? ' on' : ''}${c?.side === 'infectado' ? ' inf' : ''}">
            ${this.h.mug(p.id, 64)}<div><b>${esc(p.nickname ?? p.name)}</b><small>${esc(c?.name ?? p.name)} · ${esc(p.position)} · ${esc(p.element ?? '')}</small>
            <ul>${p.techniques.map((t) => `<li class="t-${t.type}">${esc(t.name)}</li>`).join('')}</ul></div>
            <div class="rg-btns">${on ? `<button type="button" data-cap="${p.id}" ${ids[0] === p.id ? 'disabled' : ''}>${ids[0] === p.id ? 'Capitán' : 'Hacer capitán'}</button><button type="button" data-out="${p.id}">Bajar</button>` : `<button type="button" class="rg-go" data-in="${p.id}" ${team.length >= 5 ? 'disabled' : ''}>Subir</button>`}</div></article>`; }).join('')}</div>
          <p class="rg-note">${ROGUE_EVENT.team === 'supervivientes' ? 'Los cinco supervivientes están siempre disponibles (prestados). Los infectados que compres en la tienda también pueden subir.' : 'Puedes usar tu colección.'}</p></section>
      </div>`);
    const setTeam = (next: number[]) => { if (!next.length) return; this.r.team = next.slice(0, 5); this.save(); this.teamScreen(back); };
    this.wire(el, {
      '[data-back]': back,
      '[data-cap]': (b) => { const id = Number(b.dataset.cap); setTeam([id, ...ids.filter((x) => x !== id)]); },
      '[data-out]': (b) => { const id = Number(b.dataset.out); if (ids.length > 1) setTeam(ids.filter((x) => x !== id)); else this.h.toast('La caravana necesita al menos un jugador.'); },
      '[data-in]': (b) => { const id = Number(b.dataset.in); if (ids.length < 5) setTeam([...ids, id]); },
    });
  }
  /** quién puede subir a la caravana: los cinco supervivientes (prestados) y los del evento comprados */
  private pool(): RosterEntry[] {
    const by = new Map(this.h.m.roster.map((p) => [p.id, p]));
    const ids = ROGUE_SHOP_ORDER.map((k) => ROGUE_BY_KEY.get(k)!).filter((c) => c.side === 'superviviente' || !!this.r.bought[c.key]).map((c) => c.id);
    return ids.map((id) => by.get(id)).filter((p): p is RosterEntry => !!p);
  }
  private survivors() {
    const el = this.panel('rg-surv', `${this.head('Supervivientes', () => this.hub(), 'El grupo de exploración del refugio')}
      <div class="rg-cards rgd-grid">${ROGUE_SURVIVORS.map((c) => this.dossier(c.key, shopState(this.r, c.key) === 'obtenido' ? 'obtenido' : 'ver', `<div class="rg-btns"><button type="button" data-sheet="${c.key}">Expediente</button></div>`)).join('')}</div>`);
    this.wire(el, { '[data-back]': () => this.hub(), '[data-sheet]': (b) => this.sheet(b.dataset.sheet!, () => this.survivors()) });
  }
  private containment() {
    const r = this.r;
    const el = this.panel('rg-contain', `${this.head('Zona de contención', () => this.hub(), `${rogueRecovered(r)}/5 infectados recuperados · esperando la cura`)}
      <div class="rg-cards rgd-grid">${ROGUE_INFECTED.map((c) => { const ok = r.recovered.includes(c.key); return this.dossier(c.key, ok ? (shopState(r, c.key) === 'obtenido' ? 'obtenido' : 'ver') : 'bloqueado', ok ? `<div class="rg-btns"><button type="button" data-sheet="${c.key}">Expediente</button></div>` : `<p class="rg-lock">Capítulo ${c.chapter}</p>`); }).join('')}</div>`);
    this.wire(el, { '[data-back]': () => this.hub(), '[data-sheet]': (b) => this.sheet(b.dataset.sheet!, () => this.containment()) });
  }
  private supplies() {
    const r = this.r, b = rogueBalance(r), samples = rogueSamples(r);
    const el = this.panel('rg-supplies', `${this.head('Cajas y suministros', () => this.hub())}
      <div class="rg-inv">${CUR.map((c) => `<div>${this.itemIco(c, 3)}<b>${b[c]}</b><span>${esc(ROGUE_ITEMS[c].name)}</span></div>`).join('')}
        <div>${this.itemIco('muestra', 3)}<b>${samples.length}</b><span>Muestras: ${samples.map((k) => esc(ROGUE_BY_KEY.get(k)!.name)).join(', ') || 'ninguna'}</span></div></div>
      <div class="rg-boxes">${ROGUE_CHAPTERS.map((c) => { const got = (r.boxes ?? []).includes(c.n), won = ROGUE_MATCHES.filter((x) => x.chapter === c.n && r.wins.includes(x.n)).length; return `<div class="rg-box${got ? ' got' : ''}" style="--cc:${c.color}"><small>📦 CAPÍTULO ${c.n} · ${esc(c.title)}</small>${this.prizeHtml(ROGUE_BOXES[c.n])}<em>${got ? '✓ Conseguida' : `${won}/5 partidas`}</em></div>`; }).join('')}</div>
      <footer class="rg-foot"><button type="button" class="rg-go" data-shop>🛒 IR A LA TIENDA</button></footer>`);
    this.wire(el, { '[data-back]': () => this.hub(), '[data-shop]': () => this.shop(() => this.supplies()) });
  }
  info() {
    const el = this.panel('rg-info', `${this.head('Radio · el evento', () => this.hub())}
      <div class="rg-infobody"><div class="rg-collab">${IZ_LOGO_HTML}<b>×</b><img src="${ROGUE_EVENT.art.logoRogue}" alt="Inazuma Rogue"></div>
        <p class="rg-desc">${esc(ROGUE_EVENT.description)}</p>
        <ul class="rg-steps"><li>15 partidas cortas de supervivencia en 5 capítulos: dos y el jefe.</li><li>5 jefes infectados: Hatch, Blasi, Reef, Bobby y Erik.</li><li>Gana bebidas isotónicas, vendajes, medicinas y muestras para la Tienda de supervivencia.</li><li>Recupera a los cinco infectados y consigue a los diez personajes del evento: las primeras victorias dan justo para todos.</li><li>Cada capítulo terminado da una caja con fichas, monedas y Fichas EG. El 3 trae un banner y el 5, un marco.</li><li>Las partidas ganadas se pueden repetir, también en modo Pesadilla, para comprar más cosas en la tienda.</li><li>La dificultad es la del evento, sea cual sea tu rango. Si pierdes, el siguiente intento es algo más fácil.</li></ul>
        <p class="rg-note">${ROGUE_EVENT.start ? `Del ${esc(ROGUE_EVENT.start)} al ${esc(ROGUE_EVENT.end ?? '')}` : 'Fechas por anunciar.'}</p></div>`);
    this.wire(el, { '[data-back]': () => this.hub() });
  }

  // ---------------------------------------------------------------- vincular con Inazuma Rogue

  /** la cuenta de Inazuma Rogue: un código de un solo uso que se escribe allí; ya vinculadas, cómo van los premios */
  async linkScreen() {
    const L = this.h.link;
    if (!L) return;
    const prize = esc(ROGUE_EVENT.link.prizeThere);
    const el = this.panel('rg-info rg-irlink', `${this.head('Vincular con Inazuma Rogue', () => this.hub())}
      <div class="rg-infobody"><div class="rg-collab">${IZ_LOGO_HTML}<b>×</b><img src="${ROGUE_EVENT.art.logoRogue}" alt="Inazuma Rogue"></div>
        <p class="rg-desc">Vincula tus dos cuentas una sola vez. Al terminar este evento, <b>${prize}</b> te esperará en Inazuma Rogue. Y si ganas allí la Cadena de InaZurvivors, <b>${esc(ROGUE_EVENT.link.prizeHere)}</b> llegará aquí.</p>
        <div class="rg-irbox" aria-live="polite"><p>Comprobando…</p></div></div>`);
    this.wire(el, { '[data-back]': () => this.hub() });
    const box = el.querySelector<HTMLElement>('.rg-irbox')!, alive = () => box.isConnected;
    const av = L.available();
    if (av !== 'ok') { box.innerHTML = `<p>${av === 'invitado' ? 'Necesitas una cuenta: entra con Google desde tu Perfil y vuelve aquí.' : 'El servicio online no está disponible en esta versión.'}</p>`; return; }
    const linked = (st: IrState) => {
      window.clearInterval(this.hubTimer);
      const g = st.there.find((x) => x.event === ROGUE_EVENT.link.id), won = !!this.r.done;
      box.innerHTML = `<p class="ok">✓ Vinculada${st.name ? ` con <b>${esc(st.name)}</b>` : ''}</p>
        <p>${g?.claimed ? `✓ Ya has recibido a ${prize} en Inazuma Rogue.` : g ? `🎁 ¡${prize} te espera! Abre Inazuma Rogue para recibirlo.` : won ? 'Has terminado el evento. El premio aún no está disponible: vuelve a mirar más tarde.' : `Termina las 15 partidas para conseguir a ${prize} en Inazuma Rogue.`}</p>
        <button type="button" class="rg-irbtn" data-unlink>Desvincular</button>`;
      this.wire(box, { '[data-unlink]': (b) => {
        if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = '¿Seguro? Toca otra vez'; return; }
        void L.unlink().then(() => { if (alive()) void this.linkScreen(); }).catch(() => this.h.toast('Sin conexión: inténtalo de nuevo'));
      } });
    };
    const st = await L.state();
    if (!alive()) return;
    if (!st) { box.innerHTML = '<p>No se ha podido conectar. Inténtalo dentro de un rato.</p><button type="button" class="rg-irbtn" data-retry>Reintentar</button>'; this.wire(box, { '[data-retry]': () => void this.linkScreen() }); return; }
    if (st.linked) { linked(st); return; }
    box.innerHTML = '<button type="button" class="rg-irbtn" data-code>Conseguir mi código</button>';
    this.wire(box, { '[data-code]': (b) => {
      (b as HTMLButtonElement).disabled = true;
      void L.code().then((c) => {
        if (!alive()) return;
        const text = `${c.code.slice(0, 4)}-${c.code.slice(4)}`, end = Date.now() + Math.min(600000, Math.max(0, Date.parse(c.expires_at) - Date.now()));
        box.innerHTML = `<p>En Inazuma Rogue, inicia sesión y entra en <b>Cuenta → 🔗 Conectar con InaZurvivors</b>. Escribe allí este código:</p><b class="rg-ircode">${esc(text)}</b><button type="button" class="rg-irbtn" data-copy>Copiar</button><p class="left"></p>
          <p class="rg-note">En la casilla de códigos de regalo («Canjear») no funciona.</p><p class="rg-note">No se lo pases a nadie: quien lo escriba unirá su cuenta a la tuya.</p>`;
        this.wire(box, { '[data-copy]': (k) => { void (navigator.clipboard?.writeText(text) ?? Promise.reject(new Error('no clipboard'))).then(() => { k.textContent = '¡Copiado!'; }).catch(() => this.h.toast('Cópialo a mano: ' + text)); } });
        const left = box.querySelector<HTMLElement>('.left')!;
        let n = 0, asking = false;
        const tick = () => {
          const s = Math.ceil((end - Date.now()) / 1000);
          if (s <= 0) { window.clearInterval(this.hubTimer); void this.linkScreen(); return; }
          left.textContent = `Caduca en ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · esperando a Inazuma Rogue…`;
          if (++n % 6 === 0 && !asking && !document.hidden) { // ¿ya lo ha escrito allí?
            asking = true;
            void L.state().then((x) => { if (alive() && x?.linked) { sfx('legend'); linked(x); } }).finally(() => { asking = false; });
          }
        };
        window.clearInterval(this.hubTimer);
        this.hubTimer = window.setInterval(tick, 1000);
        tick();
      }).catch(() => { if (alive()) { (b as HTMLButtonElement).disabled = false; this.h.toast('Sin conexión: inténtalo de nuevo'); } });
    } });
  }

  // ---------------------------------------------------------------- herramientas de desarrollo

  private devBar() {
    const bar = document.createElement('details');
    bar.className = 'rg-dev';
    bar.innerHTML = `<summary>DEV Rogue</summary>
      <select data-scene><option value="">Escena…</option>${ROGUE_SCENES.map((s) => `<option value="${s.id}">${s.id} · ${esc(s.title)}</option>`).join('')}</select>
      <select data-match><option value="">Partida…</option>${ROGUE_MATCHES.map((m) => `<option value="${m.n}">${m.n} · ${esc(m.title)}${m.boss ? ' (jefe)' : ''}</option>`).join('')}</select>
      <button type="button" data-win>Simular victoria</button><button type="button" data-lose>Simular derrota</button>
      <button type="button" data-grid>Rejilla</button><button type="button" data-backup>Copia</button><button type="button" data-reset>Reiniciar evento</button>`;
    this.root.appendChild(bar);
    const sel = (q: string) => bar.querySelector<HTMLSelectElement>(q)!;
    const keep = () => { try { if (!localStorage.getItem('iz-rogue-dev-backup')) localStorage.setItem('iz-rogue-dev-backup', JSON.stringify(this.h.save.rogue ?? null)); } catch { /* nada */ } };
    sel('[data-scene]').onchange = () => { const id = sel('[data-scene]').value; if (id) void this.scene(id).then(() => this.hub()); };
    sel('[data-match]').onchange = () => { const n = Number(sel('[data-match]').value); if (n) { keep(); this.r.started = true; for (let i = 1; i < n; i++) if (!this.r.wins.includes(i)) this.r.wins.push(i); this.save(); this.prep(n); } };
    const sim = (victory: boolean) => {
      const n = Number(sel('[data-match]').value) || nextMatch(this.r) || 1;
      keep(); this.r.started = true;
      this.afterMatch(n, { victory, timeSec: victory ? rogueMatchSec(matchOf(n)!) + 12 : 95, kills: 140 + n * 7, runId: `dev-${n}-${Date.now()}`, bossDefeated: victory && !!matchOf(n)!.boss }, false);
    };
    bar.querySelector<HTMLElement>('[data-win]')!.onclick = () => sim(true);
    bar.querySelector<HTMLElement>('[data-lose]')!.onclick = () => sim(false);
    bar.querySelector<HTMLElement>('[data-grid]')!.onclick = () => this.root.classList.toggle('rg-grid');
    bar.querySelector<HTMLElement>('[data-backup]')!.onclick = () => { try { const b = localStorage.getItem('iz-rogue-dev-backup'); if (b) { this.h.save.rogue = JSON.parse(b) ?? undefined; localStorage.removeItem('iz-rogue-dev-backup'); this.save(); this.h.toast('Progreso del evento restaurado a la copia'); this.hub(); } else this.h.toast('No hay copia de pruebas'); } catch { /* nada */ } };
    bar.querySelector<HTMLElement>('[data-reset]')!.onclick = () => { keep(); this.h.save.rogue = undefined; this.save(); this.h.toast('Progreso del evento reiniciado (solo el evento)'); this.hub(); };
  }
}

/** gráfica de radar (un polígono de tantos lados como estadísticas) en SVG */
function radar(stats: [string, number][], color: string) {
  const n = stats.length, R = 112, C = 160;
  if (!n) return '';
  const pt = (i: number, r: number) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const ring = (k: number) => stats.map((_, i) => pt(i, R * k).join(',')).join(' ');
  const data = stats.map(([, v], i) => pt(i, R * Math.min(1, v / 100)).join(',')).join(' ');
  return `<svg class="rgx-svg" viewBox="-44 -4 408 334" role="img" aria-label="Estadísticas">
    ${[0.25, 0.5, 0.75, 1].map((k) => `<polygon points="${ring(k)}" class="g"/>`).join('')}
    ${stats.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" class="g"/>`; }).join('')}
    <polygon points="${data}" class="d" style="--c:${color}"/>
    ${stats.map(([, v], i) => { const [x, y] = pt(i, R * Math.min(1, v / 100)); return `<circle cx="${x}" cy="${y}" r="4" class="p" style="--c:${color}"/>`; }).join('')}
    ${stats.map(([k, v], i) => { const [x, y] = pt(i, R + 24); return `<text x="${x}" y="${y}" class="l">${k}</text><text x="${x}" y="${y + 13}" class="v">${v}</text>`; }).join('')}
  </svg>`;
}

