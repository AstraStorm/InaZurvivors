/**
 * Animated character previews for the HTML UI: Raimon body + original head composed on a <canvas>,
 * using the same rig (cells, anchors, durations, mirroring) as the combat sprites. Never stretches mugshots.
 */
import type { Manifest, RosterEntry, SheetInfo } from '../data/manifest';
import { frameAt, ownRunAnim } from '../game/rig';
import { recolor, skinDiffers, type Skin } from '../game/skin';
import { crownCell } from '../game/winterArena';

const images = new Map<string, HTMLImageElement>();
function img(src: string) {
  let i = images.get(src);
  if (!i) {
    i = new Image();
    i.src = src;
    images.set(src, i);
  }
  return i;
}

let manifest: Manifest | null = null;
let byId = new Map<number, RosterEntry>();
let running = false;
let previewKit: NonNullable<Manifest['kits']>[string] | null = null;

/** 3.9: looks by name (a skin id) for the shop's stage: canvas data-look; 'normal' = the footballer without any skin */
type Look = { head: string; skin?: Skin | null; full?: boolean; cell?: SheetInfo };
const looks = new Map<string, Look>();
/** a redesigned skin has its own body in the sheet, in bigger cells (tools/skins_minis.py) */
export const lookHead = (head: SheetInfo, look: Look): SheetInfo => look.full ? { ...head, texture: look.head, frameW: 40, frameH: 44, originX: 20, originY: 41, columns: 16 } : { ...head, texture: look.head };
export const setLook = (name: string, look: Look) => { looks.set(name, look); };
function dressed(c: HTMLCanvasElement) {
  const p = byId.get(Number(c.dataset.char)), l = c.dataset.look, look = l ? looks.get(l === 'normal' ? `normal:${p?.id}` : l) : null;
  // the usual cells: the footballer may be wearing a redesigned skin now
  return p && look ? { ...p, skin: look.skin ?? p.skin, head: look.cell ?? lookHead(looks.get(`normal:${p.id}`)?.cell ?? p.head, look), fullBody: !!look.full } : p;
}

/** Kit shown on previews, so menus match the squad in play. */
export function setPreviewKit(k: typeof previewKit) { previewKit = k; }

export function initPreviews(m: Manifest) {
  manifest = m;
  byId = new Map(m.roster.map((p) => [p.id, p]));
  if (m.bodies.field) img(m.bodies.field.texture);
  if (m.bodies.gk) img(m.bodies.gk.texture);
}

/** HTML for an animated preview canvas; call mountPreviews() after inserting it. anim 4 = idle facing down. */
export function charCanvas(id: number, scale = 3, anim = 12, cls = '', kit?: string) {
  return `<canvas class="char ${cls}"${kit === undefined ? '' : ` data-kit="${kit}"`} data-char="${id}" data-scale="${scale}" data-anim="${anim}" width="${40 * scale}" height="${44 * scale}"></canvas>`;
}

function drawCell(ctx: CanvasRenderingContext2D, sheet: SheetInfo, cell: number, ox: number, oy: number, flip: boolean, scale: number, source?: CanvasImageSource) {
  const im = source ?? img(sheet.texture);
  const sx = (cell % sheet.columns) * sheet.frameW, sy = Math.floor(cell / sheet.columns) * sheet.frameH;
  ctx.save();
  ctx.translate(ox * scale, oy * scale);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, sx, sy, sheet.frameW, sheet.frameH, -sheet.originX * scale, -sheet.originY * scale, sheet.frameW * scale, sheet.frameH * scale);
  ctx.restore();
  return true;
}

function render(c: HTMLCanvasElement, t: number) {
  const p = dressed(c);
  if (!p || !manifest) return;
  const rig = manifest.bodies[p.body] ?? manifest.bodies.field;
  if (!rig) return;
  const kit = c.dataset.kit !== undefined ? manifest.kits?.[c.dataset.kit] ?? null : previewKit;
  const keeper = p.body === 'gk' && !!kit?.gk;
  const texture = kit ? (keeper ? kit.gk! : kit.field) : rig.texture;
  const fromSkin = (kit ? (keeper ? kit.gkSkin : kit.fieldSkin) : rig.skin) as Skin | null | undefined;
  const body = { ...rig, texture };
  const scale = Number(c.dataset.scale) || 3;
  const anim0 = body.rig.animations.find((a) => a.index === Number(c.dataset.anim)) ?? body.rig.animations[0];
  const anim = p.ownRun ? ownRunAnim(anim0) : anim0;
  const { frame } = frameAt(anim.frames, t + (Number(c.dataset.char) % 7) * 90);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  // body and head are drawn together or not at all: never a lone head while a texture loads or on an empty cell
  const bi = img(body.texture), hi = img(p.head.texture);
  if (frame.b === null || frame.h === null || !hi.naturalWidth || (!p.fullBody && !bi.naturalWidth)) return;
  ctx.clearRect(0, 0, c.width, c.height);
  if (!p.fullBody) { // special footballers have the body drawn in their own sheet
    const source = skinDiffers(fromSkin, p.skin) ? recolor(texture, bi, fromSkin!, p.skin!) : undefined;
    drawCell(ctx, body, frame.b, 20, 41, anim.mirror, scale, source);
  }
  const flip = anim.mirror !== frame.hf;
  drawCell(ctx, p.head, frame.h, 20, 41, flip, scale);
  if (c.dataset.hat && !(p.fullBody && p.head.frameH === 44)) { // the winter dressing: same hat and same place as in a run (Footballer.wear)
    const hat = img('art/navidad/gorro-mini.png'), at = crownCell(`ui:${p.head.texture}`, hi, p.head.frameW, p.head.frameH, frame.h);
    if (hat.naturalWidth) {
      ctx.save();
      ctx.translate(20 * scale, 41 * scale);
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(hat, Math.round(at.x - p.head.originX - 9) * scale, (at.y - p.head.originY + 6 - 15) * scale, hat.naturalWidth * scale, hat.naturalHeight * scale);
      ctx.restore();
    }
  }
}

/**
 * Fix 1.32: the little animated sprites were all redrawn 60 times a second, visible or not (the Mi Equipo screen lagged).
 * Now only the ones on screen are drawn, about 12 times a second (the sprite frames change far slower than that).
 */
const visible = new Set<HTMLCanvasElement>();
const seen = new WeakSet<HTMLCanvasElement>();
const io = typeof IntersectionObserver !== 'undefined'
  ? new IntersectionObserver((entries) => { for (const e of entries) { const c = e.target as HTMLCanvasElement; if (e.isIntersecting) visible.add(c); else visible.delete(c); } })
  : null;
let lastDraw = 0;
function loop(t: number) {
  // the page is searched only when a drawing is due (it was searched every frame), and not at all under the duel's
  // screens, which cover these little players
  if (t - lastDraw < 80 || document.hidden) { requestAnimationFrame(loop); return; }
  lastDraw = t;
  const list = document.querySelectorAll<HTMLCanvasElement>('canvas.char');
  if (!list.length) { running = false; visible.clear(); return; }
  if (!document.querySelector('.dm, .dh, .dt, .l30, .ldu')) {
    list.forEach((c) => {
      if (io && !seen.has(c)) { seen.add(c); io.observe(c); }
      if (!io || visible.has(c)) render(c, t);
    });
    for (const c of visible) if (!c.isConnected) { visible.delete(c); io?.unobserve(c); }
  }
  requestAnimationFrame(loop);
}

export function mountPreviews() {
  document.querySelectorAll<HTMLCanvasElement>('canvas.char').forEach((c) => {
    const p = dressed(c);
    if (p) img(p.head.texture);
    render(c, performance.now()); // paint now: a new canvas must never be shown empty for a frame
  });
  if (!running) {
    running = true;
    requestAnimationFrame(loop);
  }
}
