import type Phaser from 'phaser';

/**
 * 2.11 (players: «en el móvil a veces se reinicia la partida»): the heavy textures of a run — the arena (50-110 MB of
 * GPU memory each), its runtime tileset and the rivals of its map — were never freed, so they piled up run after run
 * (320 MB after four arenas) until the phone killed the page in the middle of the next run.
 *
 * Each run (or replay) says which heavy textures it needs before loading them: whatever an earlier one loaded and this
 * one does not need is removed, so at most one run's set stays in memory and playing the same arena again reloads
 * nothing. It is done at the start of the next run, never at the end of the old one, so a texture can't be removed
 * under a run that is already using it; one still shown by another running scene (menu, lobby) is kept.
 */
const owned = new Set<string>();

export function swapRunTextures(scene: Phaser.Scene, need: Iterable<string>) {
  const keep = new Set(need), tm = scene.textures, shown = new Set<string>();
  for (const s of scene.game.scene.getScenes(true)) {
    if (s === scene) continue;
    for (const o of s.children?.list ?? []) { const k = (o as { texture?: { key?: string } }).texture?.key; if (k) shown.add(k); }
  }
  for (const k of [...owned]) {
    if (keep.has(k) || shown.has(k)) continue;
    // one still loading (the menu was left right away) stays on the list, to be freed by the next swap once it is in
    if (tm.exists(k)) { tm.remove(k); owned.delete(k); }
  }
  for (const k of keep) owned.add(k);
}

/**
 * BUG-755C17BD: once a picture is on the graphics card, Phaser still holds the one it was read from, opened, in case it is
 * needed again: the run's textures twice. On phones each one is changed for a fresh copy that the browser has not opened yet
 * (a few KB): it opens it only if the card loses its textures or someone reads its pixels.
 * Call it in preload(); `start` goes once the pitch is drawn.
 */
export function releaseDecoded(scene: Phaser.Scene) {
  const urls = new Map<string, string>();
  scene.load.on('load', (f: { type: string; key: string; src: string }) => { if (f.type === 'image' || f.type === 'spritesheet') urls.set(f.key, f.src); });
  let alive = true;
  scene.events.once('shutdown', () => { alive = false; });
  const start = () => {
    const next = urls.entries().next();
    if (!alive || next.done) return;
    const [key, url] = next.value;
    urls.delete(key);
    const src = scene.textures.exists(key) ? scene.textures.get(key).source[0] : null, old = src?.image;
    if (!src || !(old instanceof HTMLImageElement)) { start(); return; }
    const im = new Image();
    im.onload = () => {
      const gl = src.glTexture as unknown as { pixels: unknown } | null;
      if (src.image === old && gl?.pixels === old && im.width === old.width && im.height === old.height) { src.image = im; gl.pixels = im; }
      window.setTimeout(start, 30);
    };
    im.onerror = () => window.setTimeout(start, 30); // it keeps the one it had
    im.src = url;
  };
  return start;
}

interface Baked { tiles: { src: string }[]; props: { src: string; w: number; h: number }[] }
/** buildings can't be walked behind and would hide the squad: they are already painted on the ground tiles, and only trees and
 *  small objects are drawn again over the players */
export const drawnProp = (p: { w: number; h: number }) => p.h < 520 && p.w < 700;
/** the pictures of a baked arena that are drawn. The big buildings never are, and loading them took up to 97 MB more
 *  (BUG-BF26F842: 47 of the 147 MB of «alpino») */
export const bakedFiles = (baked: Baked) => [...baked.tiles, ...baked.props.filter(drawnProp)];

/** the heavy textures of a map: its baked arena, its runtime tileset and its own textures */
export function mapTextureKeys(map: { id: string; textures: Record<string, { key: string }>; baked?: Baked | null }) {
  return [`tiles:${map.id}`, ...Object.values(map.textures).map((t) => t.key),
    ...(map.baked ? bakedFiles(map.baked).map((f) => `bk:${map.id}:${f.src}`) : [])];
}
