/**
 * 3.9 (author: «currate el aspecto de la tienda de skins, mira cómo lo hacen en el Grand Cross»): a fitting room. The
 * chosen footballer stands on the stage in the skin (portrait and field sprite, with a switch to his usual look) and the
 * skins hang from golden hangers behind the curtain, each with its rarity and its price in tickets.
 */
import { locale, tr } from '../i18n/i18n';
import { type Manifest, type RosterEntry } from '../data/manifest';
import type { SaveData } from '../systems/save';
import { SKINS, SKIN_BY_ID, SKIN_PRICE, TICKET_PRICE, buySkin, buyTickets, hasSkin, skinBlock, skinSaleEnd, skinsOf, skinTickets, wearSkin, wornSkin, skinRarityLabel, type SkinDef, type SkinRarity } from '../systems/skins';
import { charCanvas, mountPreviews } from './sprites';
import { skinAnim } from '../data/skinAnims';
import { founderBadge, founderFrame } from './giftEvent';
import { skinLiveHtml } from './skinLive';
import { confetti } from './rewardFx';
import { sfx } from '../game/sfx';
import { serverNow } from '../online/serverTime';

export interface SkinShopHost {
  save: SaveData; m: Manifest; byId: Map<number, RosterEntry>;
  show(html: string): void;
  on(sel: string, ev: string, fn: (e: Event, el: HTMLElement) => void): void;
  armed(el: HTMLElement, fn: () => void): void;
  toast(text: string, ms?: number): void;
  titlebar(title: string, back: string): string;
  plainMug(id: number, size: number): string;
  persist(): void; back(): void; backLabel: string;
  /** «29 d 4 h» */ leftText(ms: number): string;
}

const RARITY_COLOR: Record<SkinRarity, string> = { comun: '#9fb0c8', raro: '#4fb3ff', epico: '#b36bff', legendario: '#ffb020', mitico: '#ff4f8b', leyenda: '#fff6c8', fundador: '#ffd568' };
const RARITY_ORDER = Object.keys(RARITY_COLOR) as SkinRarity[];
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const TICKET = '<img class="sk-tk" src="art/tienda/skins-ticket.webp" alt="">';
/** the author's hangers, one per rarity (tools/skins_perchas.py) */
const hanger = (r: SkinRarity) => `<img class="sk-hanger" src="art/tienda/skins-percha-${r}.webp" alt="" loading="lazy">`;

/** a moving portrait: a strip of 12 frames (tools/skins_anim.py) */
export const skinLive = (strip: string, size: number, id: number | string = '') => `<span class="mug sk-live" data-live="${id}" style="--s:${size}px;width:${size}px;height:${size}px;background-image:url(${strip})"></span>`;

let who = 0, picked = SKINS[0].id, filter: 'todas' | 'mias' | SkinRarity = 'todas', qty = 1, plain = false;

/** opens it with this footballer's skin on the stage */
export const pickSkinOf = (player: number) => { const d = SKINS.find((s) => s.player === player); if (d) { picked = d.id; filter = 'todas'; who = player; plain = false; } };

/** opens it on the skins of this rarity that the player has */
export const pickSkinRarity = (s: SaveData, r: SkinRarity) => { const d = SKINS.find((x) => x.rarity === r && hasSkin(s, x.id)); if (d) { picked = d.id; filter = r; who = 0; plain = false; } };

export function skinShop(h: SkinShopHost): void {
  const { save, byId } = h;
  // on sale in the rotation open now, plus the ones already bought (to put them on)
  const now = +serverNow(), list = SKINS.filter((s) => byId.has(s.player) && h.m.skins?.[s.id] && (skinSaleEnd(s, now) || hasSkin(h.save, s.id)));
  const cur = list.find((s) => s.id === picked) ?? list.find((s) => s.player === who) ?? list[0];
  if (!cur) { h.toast(tr('La tienda está cambiando de skins: vuelve pronto.'), 4000); h.back(); return; }
  picked = cur.id;
  const nf = (n: number) => n.toLocaleString(locale());
  const art = (s: SkinDef) => h.m.skins![s.id];
  const founder = (s: SkinDef) => s.rarity === 'fundador';
  const face = (s: SkinDef, size: number, usual = false) => usual ? h.plainMug(s.player, size)
    : skinAnim(s.id) ? `<span class="mug" style="width:${size}px;height:${size}px">${skinLiveHtml(s.id, art(s).mug, size)}</span>` : art(s).anim ? skinLive(art(s).anim!, size) : `<span class="mug" style="width:${size}px;height:${size}px;background-image:url(${art(s).mug});background-size:100% 100%"></span>`;
  const p = byId.get(cur.player)!, own = hasSkin(save, cur.id), worn = wornSkin(save, cur.player)?.id === cur.id;
  const ends = list.map((s) => skinSaleEnd(s, now)).filter(Boolean), leaves = ends.length ? Math.min(...ends) - now : 0;
  const block = skinBlock(save, cur.id, now), price = SKIN_PRICE[cur.rarity], have = skinTickets(save);
  const max = Math.floor(save.coins / TICKET_PRICE);
  qty = Math.max(1, Math.min(qty, Math.max(1, max)));
  const faces = [...new Set(list.map((s) => s.player))].sort((a, b) => Number(!!save.owned[String(b)]) - Number(!!save.owned[String(a)]) || skinsOf(b).length - skinsOf(a).length);
  const shown = list.filter((s) => (!who || s.player === who) && (filter === 'todas' || (filter === 'mias' ? hasSkin(save, s.id) : s.rarity === filter)));
  const card = (s: SkinDef, i: number) => {
    const mine = hasSkin(save, s.id), on = wornSkin(save, s.player)?.id === s.id;
    return `<button class="sk-card${founder(s) ? ' fd' : ''}${s.id === cur.id ? ' sel' : ''}${mine ? ' own' : ''}" data-skin="${s.id}" style="--rc:${RARITY_COLOR[s.rarity]};--i:${i}" aria-pressed="${s.id === cur.id}">
      <span class="sk-frame">${founder(s) ? founderFrame(h.m, s.id, 84) : `<span class="sk-in">${face(s, 80)}</span>${hanger(s.rarity)}`}${art(s).anim || skinAnim(s.id) ? `<em class="sk-anim" title="${tr('Animada')}" aria-label="${tr('Animada')}">▶</em>` : ''}</span>
      <span class="sk-tags">${founder(s) ? founderBadge(true) : `<em class="sk-rar">${skinRarityLabel(s.rarity)}</em>`}<span class="sk-price${mine ? ' got' : ''}">${mine ? (on ? tr('Puesta') : '✔') : `${TICKET}${SKIN_PRICE[s.rarity]}`}</span></span>
      <b>${esc(s.name)}</b><small>${esc(byId.get(s.player)!.name)}</small></button>`;
  };
  const mine = !!save.owned[String(cur.player)];
  const why = block === 'tickets' ? tr('Te faltan {x1} tickets: cámbialos por monedas aquí al lado.', { x1: price - have }) : block === null && !mine ? tr('Puedes comprarla ya: se guarda hasta que consigas a {x1}.', { x1: p.name }) : '';
  const act = worn ? `<button class="btn big blue" id="skoff">${tr('Quitar skin')}</button>` : own ? `<button class="btn big" id="skon" ${save.owned[String(cur.player)] ? '' : 'disabled'}>${tr('Poner skin')}</button>`
    : `<button class="btn big sk-buy" id="skbuy" ${block ? 'disabled' : ''}><img src="art/tienda/skins-bolsa.webp" alt=""><span>${tr('Comprar')}</span>${TICKET}<b>${price}</b></button>`;
  const chips: (typeof filter)[] = ['todas', 'mias', ...RARITY_ORDER.filter((r) => list.some((s) => s.rarity === r))];
  const scroll = document.querySelector('.sk-screen')?.scrollTop ?? 0, again = !!document.querySelector('.sk-screen');
  h.show(`<div class="screen sk-screen${again ? ' again' : ''}">${h.titlebar(tr('Tienda de skins'), h.backLabel)}
    <header class="sk-top"><img class="sk-logo" src="art/tienda/skins-tienda.webp" alt=""><span class="sk-title"><h3>${tr('Dale otro aspecto a tus futbolistas')}</h3><small>${tr('Solo cambian el aspecto: ni estadísticas ni técnicas.')}</small>${leaves ? `<em class="sk-left">${tr('Cambian en {x1}. Las que compres son tuyas para siempre.', { x1: h.leftText(leaves) })}</em>` : ''}</span>
      <div class="sk-bank"><span class="sk-have">${TICKET}<span><small>${tr('Tus tickets')}</small><b>${nf(have)}</b></span></span>
        <span class="sk-step"><button class="btn small blue" data-q="-1" ${qty <= 1 ? 'disabled' : ''} aria-label="${tr('Menos')}">−</button><b>${qty}</b><button class="btn small blue" data-q="1" ${qty >= max ? 'disabled' : ''} aria-label="${tr('Más')}">+</button></span>
        <button class="btn small" id="sktk" ${max < 1 ? 'disabled' : ''}>${tr('Cambiar')} · ${nf(qty * TICKET_PRICE)} ◉</button></div></header>
    <div class="sk-room${founder(cur) ? ' fd' : ''}" style="--rc:${RARITY_COLOR[cur.rarity]}">
      <section class="sk-stage"><i class="sk-spot"></i><i class="sk-drape l"></i><i class="sk-drape r"></i>
        <div class="sk-who">${founder(cur) ? founderBadge() : `<em class="sk-rar">${skinRarityLabel(cur.rarity)}</em>`}<h3>${plain ? tr('Aspecto de siempre') : esc(cur.name)}</h3><small>${esc(p.name)}</small></div>
        <div class="sk-model">${!plain && founder(cur) ? founderFrame(h.m, cur.id, 176) : !plain && art(cur).anim ? skinLive(art(cur).anim!, 192) : face(cur, 192, plain)}</div>
        <div class="sk-floor">${[12, 10, 8, 14].map((a) => charCanvas(cur.player, 2, a).replace('<canvas', `<canvas data-look="${plain ? 'normal' : cur.id}"`)).join('')}</div>
        <div class="sk-cmp"><button class="chip${plain ? '' : ' on'}" data-plain="0">${tr('Con skin')}</button><button class="chip${plain ? ' on' : ''}" data-plain="1">${tr('Original')}</button></div>
        <div class="sk-act">${act}<small>${worn ? tr('La lleva puesta en los menús y en el campo.') : own ? (save.owned[String(cur.player)] ? tr('Ya es tuya.') : tr('Ya es tuya: podrás ponérsela cuando consigas a {x1}.', { x1: esc(p.name) })) : esc(why)}</small></div></section>
      <section class="sk-rack"><i class="sk-rod"></i><nav class="sk-chips">${chips.map((c) => `<button class="chip${filter === c ? ' on' : ''}${c === 'fundador' ? ' fd' : ''}" data-skf="${c}">${c === 'todas' ? tr('Todas') : c === 'mias' ? tr('Mis skins') : skinRarityLabel(c)}</button>`).join('')}</nav>
        <nav class="sk-faces"><button class="sk-face${who ? '' : ' on'}" data-who="0">${tr('Todos')}</button>${faces.map((id) => `<button class="sk-face${who === id ? ' on' : ''}${save.owned[String(id)] ? '' : ' no'}" data-who="${id}" title="${esc(byId.get(id)!.name)}" aria-label="${esc(byId.get(id)!.name)}">${h.plainMug(id, 40)}<i>${skinsOf(id).length}</i></button>`).join('')}</nav>
        <div class="sk-grid">${shown.map(card).join('') || `<p class="note">${filter === 'mias' ? tr('Todavía no tienes ninguna skin.') : tr('No hay skins así.')}</p>`}</div></section></div></div>`);
  const sc = document.querySelector('.sk-screen'); if (sc && again) sc.scrollTop = scroll;
  mountPreviews();
  const redo = () => skinShop(h);
  h.on('[data-back]', 'click', () => h.back());
  h.on('[data-skin]', 'click', (_e, el) => { picked = el.dataset.skin!; plain = false; sfx('click'); redo(); if (window.innerWidth < 760) document.querySelector('.sk-stage')?.scrollIntoView({ block: 'start' }); });
  h.on('[data-skf]', 'click', (_e, el) => { filter = el.dataset.skf as typeof filter; redo(); });
  h.on('[data-who]', 'click', (_e, el) => { who = Number(el.dataset.who); const f = list.find((s) => s.player === who); if (f && cur.player !== who) { picked = f.id; plain = false; } redo(); });
  h.on('[data-plain]', 'click', (_e, el) => { plain = el.dataset.plain === '1'; redo(); });
  h.on('[data-q]', 'click', (_e, el) => { qty += Number(el.dataset.q); redo(); });
  const btn = (id: string, fn: (el: HTMLElement) => void) => { const el = document.getElementById(id); el?.addEventListener('click', () => fn(el)); };
  btn('sktk', (el) => h.armed(el, () => {
    const n = qty;
    if (buyTickets(save, n)) { h.persist(); qty = 1; sfx('buy'); h.toast(n === 1 ? tr('+1 ticket de skin') : tr('+{x1} tickets de skin', { x1: n })); } else sfx('error');
    redo();
  }));
  btn('skbuy', (el) => h.armed(el, () => {
    if (buySkin(save, picked, serverNow())) { plain = false; h.persist(); sfx('legend'); confetti(50); h.toast(mine ? tr('¡{x1} estrena la skin {x2}!', { x1: p.name, x2: SKIN_BY_ID.get(picked)!.name }) : tr('Ya es tuya: podrás ponérsela cuando consigas a {x1}.', { x1: p.name }), 3500); } else sfx('error');
    redo();
  }));
  btn('skon', () => { if (wearSkin(save, cur.player, cur.id)) { h.persist(); sfx('evolve'); } redo(); });
  btn('skoff', () => { wearSkin(save, cur.player, null); h.persist(); sfx('click'); redo(); });
}
