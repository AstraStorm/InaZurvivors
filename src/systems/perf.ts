/**
 * Parche de rendimiento (author: «desde móvil el juego me va laggy»): phones and modest devices get light effects.
 * The menu's costliest decorations go (shines that move with `left`, backgrounds that animate their position or filter,
 * the drawn frames' SVG sparkles, wings and spins, all of which repaint every frame) and the living background behind
 * the menu is drawn at 30 fps. Everything else stays. `localStorage['iz-fx'] = 'alto' | 'bajo'` forces either way.
 */
import type Phaser from 'phaser';

function detect(): boolean {
  try {
    const forced = localStorage.getItem('iz-fx');
    if (forced === 'alto') return false;
    if (forced === 'bajo') return true;
  } catch { /* no storage: decide by the device */ }
  try {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const cores = navigator.hardwareConcurrency || 8;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    return coarse || cores <= 4 || mem <= 4;
  } catch {
    return false;
  }
}

export const LOW_FX = detect();

/** BUG-C80E7308 (iPhone: «a mitad de partida se me sale del juego»): touch devices load the moves' sheets at half size, a
 *  quarter of the memory. `localStorage['iz-fx']` forces it too */
export const SMALL_SHEETS = (() => {
  try {
    const forced = localStorage.getItem('iz-fx');
    if (forced) return forced === 'bajo';
  } catch { /* no storage: decide by the device */ }
  try { return window.matchMedia('(pointer: coarse)').matches; } catch { return false; }
})();

/** BUG-755C17BD: Phaser makes the smaller copies (mipmaps) of every texture whose sides are powers of two, as the arenas'
 *  1024 px tiles are: a third more memory (25 MB in «raimon») that is never drawn, because no filter here reads them */
export function skipUnusedMipmaps() {
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue;
    const make = C.prototype.generateMipmap;
    C.prototype.generateMipmap = function (this: WebGLRenderingContext, target: number) {
      const f = this.getTexParameter(target, this.TEXTURE_MIN_FILTER) as number;
      if (f !== this.NEAREST && f !== this.LINEAR) make.call(this, target);
    } as typeof make;
  }
}

/** marks the page so the CSS can drop the costly decorations (body.lowfx) */
export function applyLowFx() {
  if (LOW_FX) document.body.classList.add('lowfx');
}

/** caps (or frees, with 0) the game's frame rate; used while the menu's background is the only thing Phaser draws.
 *  On every device, not only modest ones (author: «siempre que abro el juego el stream de Twitch se pausa»): the menu
 *  pitch drew at the screen's full rate (144 Hz on a gaming monitor) and fought the video beside it for the GPU */
export function capFps(game: Phaser.Game, fps: number) {
  const loop = game.loop as Phaser.Core.TimeStep & { _limitRate: number };
  loop.fpsLimit = fps;
  loop.hasFpsLimit = fps > 0;
  loop._limitRate = fps > 0 ? 1000 / fps : 0;
  // the loop picks its step function (limited or not) when it starts: restart it so the change takes
  if (loop.running) { loop.sleep(); loop.wake(true); }
}
