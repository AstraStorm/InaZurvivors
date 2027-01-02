/**
 * The main menu dressed for a collaboration (author: «prepara el estilo del menú y la entrada, que se tematice»), like
 * ui/rogueMenu.ts does for Inazuma Rogue but only with a backdrop, its palette (styleTheme.css, .mth-<id>) and the
 * collaboration's logo. The dates are the entry's (systems/entryTheme.ts): it comes and goes by itself.
 */
import type { Settings } from '../systems/save';
import type { EntryTheme } from '../systems/entryTheme';
import { stillFx } from './rogueMenu';
import { LOW_FX } from '../systems/perf';

/** comic shouts of the My Hero Academia menu, one at a time behind the panels */
const SHOUTS = ['SMASH!', 'BOOM!', 'PLUS ULTRA!', 'GOAL!'];

export function dressThemedMenu(root: HTMLElement, t: EntryTheme, s: Settings, mark: string) {
  const menu = root.querySelector<HTMLElement>('.menu-root');
  if (!menu || !t.menu) return;
  menu.classList.add('mth', `mth-${t.id}`);
  const still = stillFx(s), low = LOW_FX || s.particles === 'reducido';
  const bg = document.createElement('div');
  bg.className = 'mth-bg'; bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = `<i class="mth-img"></i><i class="mth-fx"></i><i class="mth-vig"></i>${still || !t.bits ? '' : `<div class="th-bits th-${t.id}">${Array.from({ length: low ? 8 : 18 }, (_, k) => `<i style="--x:${(k * 41) % 100}%;--d:${(k % 9) * -1.1}s;--s:${k % 3}">${t.bits}</i>`).join('')}</div>`}`;
  menu.prepend(bg);
  const logo = menu.querySelector('.menu-logo');
  if (logo && mark) logo.insertAdjacentHTML('beforeend', `<span class="mth-collab">${mark}</span>`);
  if (t.id === 'bnh' && !still && !low) {
    let k = 0;
    const tick = () => {
      if (!bg.isConnected) return;
      window.setTimeout(tick, 4200);
      if (document.hidden) return;
      const b = document.createElement('b');
      b.className = 'mth-shout'; b.textContent = SHOUTS[k++ % SHOUTS.length];
      b.style.cssText = `left:${[46, 60, 52, 64][k % 4]}%;top:${[18, 30, 64, 46][k % 4]}%;--r:${[-9, 7, -5, 10][k % 4]}deg`;
      bg.append(b);
      window.setTimeout(() => b.remove(), 1900);
    };
    window.setTimeout(tick, 1500);
  }
}
