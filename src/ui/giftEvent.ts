/**
 * The gift event on screen (systems/giftEvents.ts): the window that announces it, the scene where the skins come out and the
 * FUNDADOR frame, which the shop, the menu's slide and the player's sheet use too. Any gift event of skins uses it as it is:
 * its words and its skins are in GIFT_EVENTS.
 */
import { tr } from '../i18n/i18n';
import type { Manifest, RosterEntry } from '../data/manifest';
import { skinAnim } from '../data/skinAnims';
import { sfx } from '../game/sfx';
import type { GiftEventDef } from '../systems/giftEvents';
import { SKIN_BY_ID, skinRarityLabel } from '../systems/skins';
import { skinLiveHtml, type SkinLive } from './skinLive';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const still = () => document.body.classList.contains('reduced-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface GiftHost {
  m: Manifest; byId: Map<number, RosterEntry>;
  /** milliseconds left, by the server's clock */ left(): number; leftText(ms: number): string;
  /** false: a guest, who has to sign in to have where to keep it */ account: boolean; login(): void;
  /** asks the server; it resolves only once the skins are in the save */ claim(): Promise<unknown>;
  seen(): void; /** the window is gone */ closed(): void; viewSkins(): void;
}

/** the medal of the rarity */
export const founderBadge = (small = false) => `<span class="fd-badge${small ? ' sm' : ''}"><i></i><b>${esc(skinRarityLabel('fundador'))}</b><i></i></span>`;
/** a portrait inside the golden frame; `size` is the portrait's side */
export function founderFrame(m: Manifest, skin: string, size: number, o: { solo?: boolean; pad?: number } = {}) {
  const pad = o.pad ?? 6, src = m.skins?.[skin]?.mug ?? '';
  return `<span class="fd-frame" style="--fs:${size}px"><i class="fd-in"></i>${skinLiveHtml(skin, src, size, { pad, solo: o.solo })}<i class="fd-edge"></i><i class="fd-star a"></i><i class="fd-star b"></i><i class="fd-star c"></i><i class="fd-star d"></i></span>`;
}
const stars = (n: number) => `<span class="gv-sky" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i style="left:${(k * 37 + 5) % 100}%;top:${(k * 53 + 9) % 100}%;--s:${6 + (k % 4) * 3}px;--d:${((k * 7) % 31) / -7}s"></i>`).join('')}</span>`;
const names = (h: GiftHost, id: string) => { const d = SKIN_BY_ID.get(id)!; return { who: h.byId.get(d.player)?.name ?? '', skin: d.name }; };

export function giftWindow(h: GiftHost, def: GiftEventDef) {
  if (document.querySelector('.gv')) return;
  const box = document.createElement('div');
  box.className = 'tut-modal gv';
  const size = window.innerWidth < 620 ? 74 : window.innerHeight < 620 ? 84 : 112;
  box.innerHTML = `<div class="gv-box" role="dialog" aria-modal="true" aria-labelledby="gvt">${stars(16)}<i class="gv-pitch"></i>
    <div class="gv-scroll"><header><small>${esc(def.subtitle)}</small><h2 id="gvt">${def.title.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')}</h2></header>
      <div class="gv-cards">${def.skins.map((id, i) => { const n = names(h, id); return `<figure class="gv-card" style="--i:${i}">${founderFrame(h.m, id, size)}${founderBadge(true)}<figcaption><b>${esc(n.who)}</b><small>${esc(n.skin)}</small></figcaption></figure>`; }).join('')}</div>
      <div class="gv-text">${def.text.map((p) => `<p>${esc(p)}</p>`).join('')}<p class="gv-sign">${esc(def.sign)}</p></div></div>
    <footer><span class="gv-left">${tr('Termina en')} <b></b></span><p class="gv-err" role="alert" hidden></p>
      <div class="gv-btns"><button class="gv-later">${tr('AHORA NO')}</button><button class="gv-go"><span>${h.account ? tr('RECLAMAR TODO') : tr('ENTRAR CON GOOGLE Y RECLAMAR')}</span></button></div>
      ${h.account ? '' : `<small class="gv-note">${tr('Las skins se guardan en tu cuenta. Conservas todo tu progreso.')}</small>`}</footer></div>`;
  document.body.appendChild(box);
  sfx('reveal');
  const $ = <T extends HTMLElement>(q: string) => box.querySelector<T>(q)!, go = $<HTMLButtonElement>('.gv-go'), later = $<HTMLButtonElement>('.gv-later'), err = $('.gv-err');
  const tick = () => { const ms = h.left(); if (ms <= 0) { close(); return; } $('.gv-left b').textContent = h.leftText(ms); };
  const timer = window.setInterval(() => { if (!box.isConnected) window.clearInterval(timer); else if (!go.disabled) tick(); }, 1000);
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !go.disabled) close(); };
  const gone = () => { window.clearInterval(timer); window.removeEventListener('keydown', key); box.remove(); };
  const close = () => { gone(); h.closed(); };
  tick();
  window.addEventListener('keydown', key);
  h.seen();
  later.addEventListener('click', () => { sfx('click'); close(); });
  go.addEventListener('click', async () => {
    if (go.disabled) return; // a second tap while the server answers
    if (!h.account) { h.login(); return; }
    go.disabled = later.disabled = true; err.hidden = true; go.firstElementChild!.textContent = tr('Entregando…');
    try { await h.claim(); } catch (e) {
      if (!box.isConnected) return;
      err.textContent = tr('No se ha podido entregar: {x1}. Tu regalo sigue aquí, prueba otra vez.', { x1: (e as Error).message }); err.hidden = false;
      go.disabled = later.disabled = false; go.firstElementChild!.textContent = tr('REINTENTAR'); sfx('error');
      return;
    }
    if (!box.isConnected) return;
    gone(); giftScene(h, def);
  });
  go.focus({ preventScroll: true });
}

/** the scene of the prize: three golden cards gather energy and open one by one (about 6 s, or straight to the end) */
export function giftScene(h: GiftHost, def: GiftEventDef) {
  document.querySelector('.gs')?.remove();
  const box = document.createElement('div');
  box.className = 'tut-modal gs';
  const size = window.innerWidth < 620 ? 72 : window.innerHeight < 620 ? 92 : 128;
  box.innerHTML = `${stars(22)}<div class="gs-in" role="dialog" aria-modal="true" aria-label="${esc(def.done)}">
    <div class="gs-cards">${def.skins.map((id, i) => { const n = names(h, id), a = skinAnim(id); return `<figure class="gs-card ${a?.reveal ?? 'luz'}" style="--i:${i};--n:${def.skins.length};--ec:rgb(${(a?.energy[1] ?? [255, 214, 104]).join(' ')})">
      <span class="gs-flip"><span class="gs-back"><i></i></span><span class="gs-front">${founderFrame(h.m, id, size, { solo: true })}</span></span>
      <span class="gs-pulse"></span><span class="gs-bits" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * 360 / 14 + (k % 3) * 9}deg;--r:${.7 + (k % 4) * .16}"></i>`).join('')}</span>
      <figcaption>${founderBadge(true)}<b>${esc(n.who)}</b><small>${esc(n.skin)}</small></figcaption></figure>`; }).join('')}</div>
    <div class="gs-end"><h2>${esc(def.done)}</h2><p>${esc(def.doneText)}</p><div class="gv-btns"><button class="gv-later" data-view>${tr('VER MIS SKINS')}</button><button class="gv-go" data-ok><span>${tr('CONTINUAR')}</span></button></div></div>
    <button class="gs-skip">${tr('Saltar')} ››</button></div>`;
  document.body.appendChild(box);
  const cards = [...box.querySelectorAll<HTMLElement>('.gs-card')], timers: number[] = [];
  const at = (ms: number, fn: () => void) => { timers.push(window.setTimeout(() => { if (box.isConnected) fn(); }, ms)); };
  const end = () => {
    timers.forEach((t) => window.clearTimeout(t));
    cards.forEach((c) => { c.classList.remove('now'); c.classList.add('open'); });
    if (box.classList.contains('end')) return;
    box.classList.remove('charge'); box.classList.add('end'); sfx('leyenda');
    box.querySelector<HTMLElement>('[data-ok]')!.focus({ preventScroll: true });
  };
  const SOUND = { fuego: 'fire', rayo: 'thunder', luz: 'holy' } as const;
  const leave = () => { timers.forEach((t) => window.clearTimeout(t)); box.remove(); };
  box.querySelector('.gs-skip')!.addEventListener('click', end);
  box.querySelector('[data-ok]')!.addEventListener('click', () => { leave(); h.closed(); });
  box.querySelector('[data-view]')!.addEventListener('click', () => { leave(); h.viewSkins(); });
  if (still()) { end(); return; }
  at(650, () => { box.classList.add('charge'); sfx('gather'); });
  const FIRST = 1700, EACH = 1400;
  cards.forEach((c, i) => {
    at(FIRST + i * EACH, () => {
      box.classList.remove('charge'); cards.forEach((q) => q.classList.remove('now'));
      c.classList.add('open', 'now'); c.querySelector<SkinLive>('skin-live')?.burst();
      sfx(SOUND[skinAnim(def.skins[i])?.reveal ?? 'luz']);
    });
  });
  at(FIRST + cards.length * EACH, end);
}

/** the three portraits over the event's background, for the slide of the carousel */
export const giftSlideArt = (m: Manifest, def: GiftEventDef) => `<span class="m5-full m5-full-gift"><img class="m5-full-bg" src="${def.banner.art}" alt=""><span class="gift-trio">${def.skins.map((id) => founderFrame(m, id, 84)).join('')}</span></span>`;
