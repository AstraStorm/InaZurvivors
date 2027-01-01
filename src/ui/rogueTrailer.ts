/**
 * Evento Inazuma Rogue (autor: «me molaría que saliese al abrir el juego el vídeo de la presentación»): el tráiler a pantalla
 * completa. Sale solo la primera vez que se entra (una por navegador) y se puede volver a ver desde el menú. En vertical usa su
 * versión vertical. Nunca bloquea: se salta con un toque y, si no carga o el navegador no deja reproducirlo, sigue al menú.
 */
import { setMusicVolume } from '../game/music';
import { tr } from '../i18n/i18n';
import type { Settings } from '../systems/save';
import { bleed } from './blood';

const KEY = 'iz-rogue-trailer';
export const trailerSeen = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } };
const markSeen = () => { try { localStorage.setItem(KEY, '1'); } catch { /* ventana privada */ } };

export function playTrailer(s: Settings, done: () => void) {
  const saving = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
  markSeen();
  if (saving) { done(); return; }
  const tall = innerHeight > innerWidth;
  const box = document.createElement('div');
  box.className = `rtv${tall ? ' tall' : ''}`;
  box.innerHTML = `<video playsinline preload="auto" src="art/rogue/trailer${tall ? '-vertical' : ''}.mp4"></video><div class="rtv-edge"></div>
    <i class="rtv-load">${tr('Cargando…')}</i><i class="rtv-bar"><i></i></i>
    <div class="rtv-btns"><button class="btn small blue rtv-snd"></button><button class="btn small rtv-skip">${tr('Saltar ▶▶')}</button></div>`;
  document.body.append(box);
  const v = box.querySelector('video')!, snd = box.querySelector<HTMLButtonElement>('.rtv-snd')!, bar = box.querySelector<HTMLElement>('.rtv-bar > i')!;
  let over = false, stuck = 0;
  const end = () => {
    if (over) return;
    over = true;
    window.clearTimeout(stuck);
    window.removeEventListener('keydown', key, true);
    v.pause();
    box.classList.add('out');
    setMusicVolume(s.musicVolume, s.muted);
    done();
    window.setTimeout(() => { v.removeAttribute('src'); v.load(); box.remove(); }, 450);
  };
  const key = (e: KeyboardEvent) => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } };
  const label = () => { snd.textContent = v.muted ? tr('Activar sonido') : tr('Silenciar'); };
  // si en 8 s no ha empezado (mala conexión), al menú
  stuck = window.setTimeout(end, 8000);
  v.volume = Math.max(0.15, Math.min(1, s.musicVolume * 1.4)); v.muted = s.muted; label();
  setMusicVolume(s.musicVolume, true);
  v.addEventListener('playing', () => { window.clearTimeout(stuck); box.classList.add('on'); });
  v.addEventListener('timeupdate', () => { if (v.duration) bar.style.width = `${v.currentTime / v.duration * 100}%`; });
  v.addEventListener('ended', end);
  v.addEventListener('error', end);
  snd.addEventListener('click', () => { v.muted = !v.muted; label(); });
  box.querySelector('.rtv-skip')!.addEventListener('click', end);
  window.addEventListener('keydown', key, true);
  // sin permiso para sonar, mudo
  v.play().catch(() => { if (over) return; v.muted = true; label(); v.play().catch(end); });
  bleed(box, ['.rtv-edge'], s.reducedMotion, 1.3);
}
