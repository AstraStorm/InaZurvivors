/**
 * (author, 2026-12-22) The game as an installable app (PWA: public/manifest.webmanifest + sw.js) and a notice when a new
 * version goes live while someone is playing, in the browser and in the installed app.
 *
 * Install: Chrome and Edge fire `beforeinstallprompt` once the page qualifies; it is kept here (registered at startup in
 * main.ts, before the event can fire) so a button in the menu and in Opciones can open the browser's own install dialog.
 *
 * Updates: every build writes dist/version.json with its own id (vite.config.ts, the same id compiled in as __BUILD_ID__).
 * The game asks for it every few minutes and when the tab comes back; a different id means a newer build is live. The
 * notice never reloads by itself (a run would be lost): «Actualizar» saves and reloads with ?v=<id>, which skips the
 * cached index.html; the parameter is removed again at startup.
 */
import { tr } from '../i18n/i18n';

declare const __BUILD_ID__: string;
export const BUILD_ID = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'dev';

// ------------------------------------------------------------------------------------------------ install

interface InstallPromptEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let deferred: InstallPromptEvent | null = null;
const changed = new Set<() => void>();
const notify = () => changed.forEach((f) => f());

/** opened as the installed app (its own window), not in a browser tab */
export const isInstalledApp = () => window.matchMedia('(display-mode: standalone)').matches
  || (window.matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement)
  || (navigator as Navigator & { standalone?: boolean }).standalone === true;
/** 3.8: Windows, and not already inside the AstralGames Launcher (Electron), which is the PC version */
export const canGetPc = (ua = navigator.userAgent) => /Windows NT/.test(ua) && !/Electron\//.test(ua);
/** the browser can open its install dialog right now */
export const canInstall = () => !!deferred && !isInstalledApp();
export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/** call back when the install state changes (the browser offers it, or it was installed) */
export function onInstallChange(f: () => void): () => void { changed.add(f); return () => { changed.delete(f); }; }

/** opens the browser's install dialog; true if the player accepted */
export async function promptInstall(): Promise<boolean> {
  const e = deferred;
  if (!e) return false;
  deferred = null; // a prompt can be used only once
  await e.prompt();
  const { outcome } = await e.userChoice.catch(() => ({ outcome: 'dismissed' as const }));
  notify();
  return outcome === 'accepted';
}

/** text for whoever has no install button (iPhone, Firefox…), or when it is already installed */
export function installHint(): string {
  if (isInstalledApp()) return tr('Ya estás jugando con el juego instalado.');
  if (isIOS()) return tr('En iPhone y iPad: botón Compartir de Safari y «Añadir a pantalla de inicio».');
  return tr('Si no sale el botón, búscalo en el menú del navegador: «Instalar InaZurvivors» (Chrome y Edge).');
}

export function initInstall() {
  cleanUrl(); // the ?v= of an update reload goes away at once, before anything reads the address
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallPromptEvent; notify(); });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });
}

// ------------------------------------------------------------------------------------------------ update notice

const CHECK_MS = 5 * 60_000;
/** «Luego»: the same version is not announced again for a while */
const SNOOZE_MS = 30 * 60_000;
let snoozedUntil = 0, shownFor = '', timer = 0;
const TITLE_MARK = '🆕 ';

/** removes the ?v= left by an update reload (other parameters and the hash stay) */
function cleanUrl() {
  const q = new URLSearchParams(location.search);
  if (!q.has('v')) return;
  q.delete('v');
  const s = q.toString();
  history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
}

export interface UpdateHooks {
  /** a run is being played (the notice then says to finish it first) */
  inRun: () => boolean;
  /** saves before the reload */
  save: () => void;
}

/** starts checking for new versions (only on the published game; ?qa=update shows the notice in development) */
export function startUpdateWatch(h: UpdateHooks) {
  const qa = new URLSearchParams(location.search).get('qa') === 'update';
  if (qa) { window.setTimeout(() => show('qa', h), 3000); return; }
  if (!import.meta.env.PROD || BUILD_ID === 'dev') return;
  const check = async () => {
    if (!navigator.onLine) return;
    try {
      const r = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) return;
      const j = await r.json() as { id?: string };
      if (j.id && j.id !== BUILD_ID) show(j.id, h);
    } catch { /* offline or blocked: next time */ }
  };
  window.clearInterval(timer);
  timer = window.setInterval(() => { void check(); }, CHECK_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void check(); });
  window.addEventListener('online', () => { void check(); });
  window.setTimeout(() => { void check(); }, 60_000);
}

function show(id: string, h: UpdateHooks) {
  if (Date.now() < snoozedUntil && shownFor === id) return;
  if (document.getElementById('updnote')) { refresh(h); return; }
  shownFor = id;
  const box = document.createElement('div');
  box.id = 'updnote';
  box.className = 'updnote';
  box.setAttribute('role', 'status');
  box.innerHTML = `<div class="un-ico">↻</div><div class="un-txt"><b>${tr('¡Actualización disponible!')}</b><span class="un-msg"></span></div>
    <div class="un-btns"><button class="btn small" id="unok">${tr('Actualizar')}</button><button class="btn small blue" id="unlater">${tr('Luego')}</button></div>`;
  document.body.appendChild(box);
  refresh(h);
  if (!document.title.startsWith(TITLE_MARK)) document.title = TITLE_MARK + document.title; // visible in the tab while it is hidden
  const close = () => { box.remove(); document.title = document.title.replace(TITLE_MARK, ''); };
  box.querySelector('#unlater')!.addEventListener('click', () => { snoozedUntil = Date.now() + SNOOZE_MS; close(); });
  box.querySelector('#unok')!.addEventListener('click', () => {
    if (h.inRun() && !box.classList.contains('sure')) { box.classList.add('sure'); refresh(h); return; } // in a run: a second tap
    try { h.save(); } catch { /* reload anyway */ }
    if (id === 'qa') { close(); return; }
    const q = new URLSearchParams(location.search);
    q.set('v', id);
    location.replace(`${location.pathname}?${q.toString()}${location.hash}`);
  });
  // the message follows whether a run starts or ends while it is open
  const tick = window.setInterval(() => { if (!box.isConnected) window.clearInterval(tick); else refresh(h); }, 2000);
}

function refresh(h: UpdateHooks) {
  const box = document.getElementById('updnote');
  if (!box) return;
  const run = h.inRun();
  box.classList.toggle('in-run', run);
  box.querySelector('.un-msg')!.textContent = box.classList.contains('sure') && run
    ? tr('Se perderá la partida en curso. Pulsa otra vez para actualizar ya.')
    : run
      ? tr('Hay una versión nueva del juego. Acaba la partida y pulsa Actualizar (se recarga la página).')
      : tr('Hay una versión nueva del juego. Pulsa Actualizar para tenerla: tu progreso está guardado.');
}
