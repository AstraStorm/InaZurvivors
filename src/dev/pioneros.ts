/**
 * DEVELOPMENT ONLY (main.ts loads it under import.meta.env.DEV, so it is not in the published game): a panel to look at the
 * gift event «Pioneros» without a server. Open http://127.0.0.1:5173/?pioneros
 * It works on a copy of the save and turns saving off: nothing reaches the browser's storage, the cloud or a real account.
 * ?pioneros=aviso|escena|pendiente|reclamado|fin|invitado|fallo|animaciones opens that one straight away.
 */
import { SKIN_ANIMS } from '../data/skinAnims';
import { serverNow } from '../online/serverTime';
import { GIFT_EVENTS, giftSync, type GiftState } from '../systems/giftEvents';
import { SKIN_BY_ID } from '../systems/skins';
import type { App } from '../ui/app';
import { founderBadge, founderFrame } from '../ui/giftEvent';
import { liveSkins, skinLiveHtml, type SkinLive } from '../ui/skinLive';

type Case = 'aviso' | 'escena' | 'pendiente' | 'reclamado' | 'fin' | 'invitado' | 'fallo' | 'animaciones';
const LABEL: Record<Case, string> = { aviso: 'Aviso inicial', escena: 'Secuencia de obtención', pendiente: 'Pendiente (menú)', reclamado: 'Reclamado (menú)', fin: 'Evento terminado', invitado: 'Aviso a un invitado', fallo: 'Falla la primera entrega', animaciones: 'Las tres animaciones' };

export function giftPanel(app: App) {
  const a = app as unknown as { save: import('../systems/save').SaveData; m: import('../data/manifest').Manifest; mainMenu(): void };
  const def = GIFT_EVENTS[0], clean = structuredClone(a.save);
  const run = (c: Case) => {
    document.querySelectorAll('.gv, .gs, .pv-anim').forEach((e) => e.remove());
    for (const k of Object.keys(a.save)) delete (a.save as unknown as Record<string, unknown>)[k];
    Object.assign(a.save, structuredClone(clean), { onboardingDone: true, tutorial: 'hecho' });
    if (a.save.skins) { a.save.skins.owned = a.save.skins.owned.filter((id) => !def.skins.includes(id)); for (const [k, v] of Object.entries(a.save.skins.on)) if (def.skins.includes(v)) delete a.save.skins.on[k]; }
    a.save.giftSeen = c === 'aviso' || c === 'invitado' || c === 'fallo' ? [] : [def.id];
    const now = +serverNow(), day = 86_400_000, iso = (t: number) => new Date(t).toISOString(), over = c === 'fin';
    const st: GiftState = { id: def.id, from: iso(now - day), to: iso(over ? now - 1000 : now + 6.2 * day), claimed: c === 'reclamado' || c === 'fin' ? iso(now - 5000) : null, seen: null, skins: [...def.skins] };
    let fails = c === 'fallo' ? 1 : 0;
    app.giftTest = { account: c !== 'invitado', claim: () => new Promise((ok, no) => window.setTimeout(() => { if (fails-- > 0) no(new Error('Sin conexión con el servidor')); else ok({ claimed: iso(+serverNow()), skins: [...def.skins] }); }, 500)) };
    giftSync(a.save, [st]);
    a.mainMenu();
    if (c === 'escena') app.giftSceneTest();
    if (c === 'animaciones') animations(a.m);
  };
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;display:flex;flex-wrap:wrap;gap:4px;max-width:96vw;padding:6px;background:#000d;border:1px solid #ffd568;font:11px sans-serif';
  bar.innerHTML = `<button data-h>Pruebas ▾</button>${(Object.keys(LABEL) as Case[]).map((c) => `<button data-c="${c}">${LABEL[c]}</button>`).join('')}<button data-m>Ver en móvil (390×844)</button><button data-x>×</button><span style="color:#ffd568;padding:3px"></span>`;
  bar.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b && 'h' in b.dataset) bar.classList.toggle('shut');
    if (b?.dataset.c) bar.classList.add('shut'); // out of the way of what it opens
    if (b?.dataset.c) run(b.dataset.c as Case);
    if (b && 'm' in b.dataset) window.open(location.href, 'movil', 'width=390,height=844');
    if (b && 'x' in b.dataset) bar.remove();
  });
  bar.className = 'pv-bar';
  const css = document.createElement('style'); css.textContent = '.pv-bar.shut > :not([data-h]) { display: none; }';
  document.head.append(css); document.body.append(bar);
  window.setInterval(() => { const s = liveSkins(); bar.querySelector('span')!.textContent = `${s.moving} en movimiento · ${s.drawings} dibujos`; }, 500);
  const first = new URLSearchParams(location.search).get('pioneros') as Case;
  // after the title screen is up: it would be drawn over it
  if (first in LABEL) { bar.classList.add('shut'); const wait = window.setInterval(() => { if ((app as unknown as { screenKey: string }).screenKey && !document.querySelector('.intro, #skip')) { window.clearInterval(wait); window.setTimeout(() => run(first), 400); } }, 200); }
}

function animations(m: import('../data/manifest').Manifest) {
  const box = document.createElement('div');
  box.className = 'tut-modal pv-anim';
  box.innerHTML = `<div class="panel" style="max-height:92vh;overflow:auto;background:#101838"><div style="display:flex;flex-wrap:wrap;gap:26px;justify-content:center">${Object.keys(SKIN_ANIMS).map((id) => { const src = m.skins?.[id]?.mug ?? ''; return `<div style="text-align:center;display:grid;gap:12px;justify-items:center">${founderFrame(m, id, 192)}${founderBadge()}<b style="font-size:10px">${SKIN_BY_ID.get(id)?.name}</b><div style="display:flex;gap:10px;align-items:end">${skinLiveHtml(id, src, 128)}${skinLiveHtml(id, src, 64)}${skinLiveHtml(id, src, 32)}</div><button class="btn small" data-b="${id}">Efecto especial</button></div>`; }).join('')}</div><p style="text-align:center"><button class="btn" data-close>Cerrar</button></p></div>`;
  document.body.append(box);
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b?.dataset.b) box.querySelectorAll<SkinLive>(`skin-live[skin="${b.dataset.b}"]`).forEach((s) => s.burst());
    if (b && 'close' in b.dataset) box.remove();
  });
}
