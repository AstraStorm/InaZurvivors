/**
 * The Alius version of a footballer's best known move (author: «cógeles la técnica más representativa que tengan y hazlas como
 * si fuera del Alius, pero solo una»). Only a look: the same drawing with the colours of the stone (its shadows turn violet and
 * its lights take the colour of his title) and shards of the stone round him. Name, damage, reach and timings are the move's
 * own, and whoever is not Alius keeps the usual drawing. The colours are worked out when the arena opens, so there is nothing
 * more to download.
 */
import type Phaser from 'phaser';
import { ALIUS_BY_ID } from '../data/alius';
import { readAsFull } from './pixelFx';
import { around, BEHIND, fit, tecFx, type TecFxName } from './tecFx';

export interface AliusTec {
  /** the move, by its name in the roster */
  tech: string;
  /** its drawings; the first one is the one the shards come out with */
  sheets: TecFxName[];
  /** hue (degrees) of its lights; `dark`: its whites turn black */
  hue: number; dark?: boolean;
  /** the shards stay behind the drawing, which stands on the grass or goes close round him */
  back?: boolean;
}
export const ALIUS_TECS: Record<string, AliusTec> = {
  alonso: { tech: 'Muralla Gigante', sheets: ['muro'], hue: 345, back: true },
  arion: { tech: 'Brisa deslizante', sheets: ['brisa'], hue: 190 },
  asuto: { tech: 'Amanecer Detonante', sheets: ['detonador', 'bola_detonador'], hue: 350, dark: true },
  bailaure: { tech: 'Tiro balista', sheets: ['balista', 'bola_balista'], hue: 185 },
  bailong: { tech: 'Ciclón blanco', sheets: ['ciclon', 'bola_ciclon'], hue: 315 },
  byron: { tech: 'Sabiduría divina', sheets: ['alas', 'bola_sabia'], hue: 46, dark: true },
  clario: { tech: 'Rayo de Diamante', sheets: ['diamante', 'bola_diamante'], hue: 315 },
  darren: { tech: 'Mano mágica', sheets: ['majin_violeta'], hue: 345 },
  froy: { tech: 'Disparo inocente', sheets: ['inocente', 'bola_inocente'], hue: 195 },
  gabriel: { tech: 'Niebla mística', sheets: ['niebla'], hue: 315, dark: true },
  haizaki: { tech: 'Pingüino Perfecto', sheets: ['ping_perfecto', 'bola_perfecta'], hue: 12 },
  helio: { tech: 'Mano celestial X', sheets: ['mano_roja', 'palma'], hue: 42 },
  houdini: { tech: 'Espejismo de balón', sheets: ['ilusion'], hue: 315, back: true },
  ichiosi: { tech: 'Polvo de estrellas azul', sheets: ['polvo_azul'], hue: 215 },
  kira: { tech: 'El Detonador', sheets: ['detonador', 'bola_detonador'], hue: 345 },
  lihao: { tech: 'Pompa de chicle', sheets: ['chicle'], hue: 315 },
  minion: { tech: 'Corte Diabólico', sheets: ['diablo'], hue: 315, back: true },
  nakata: { tech: 'Disparo valiente', sheets: ['valiente', 'bola_valiente'], hue: 46 },
  njord: { tech: 'Leopardo de la ventisca', sheets: ['leopardo'], hue: 195 },
  nosaka: { tech: 'Golpe de la luna creciente', sheets: ['creciente', 'bola_creciente'], hue: 345 },
  ozrock: { tech: 'Tormenta estelar', sheets: ['tormenta_estelar', 'bola_tormenta_estelar', 'estelar_fin'], hue: 300 },
  paolo: { tech: 'Espada de Odín', sheets: ['odin', 'bola_odin'], hue: 22 },
  quintet: { tech: 'Muro de hierro', sheets: ['hierro'], hue: 0, back: true },
  sol: { tech: 'Tormenta solar', sheets: ['solar', 'bola_solar'], hue: 290 },
  soundtown: { tech: 'Baile de llamas', sheets: ['baile'], hue: 230 },
  talisman: { tech: 'Tiro fantasma', sheets: ['fantasma', 'bola_fantasma'], hue: 300 },
  tezcat: { tech: 'Ceniza negra', sheets: ['ceniza', 'bola_ceniza', 'estrella_negra'], hue: 190 },
  viisi: { tech: 'Salto dimensional', sheets: ['agujero'], hue: 230, back: true },
};
export const aliusTecOf = (id: number): AliusTec | undefined => ALIUS_TECS[ALIUS_BY_ID.get(id)?.key ?? ''];
const skinId = (a: AliusTec) => `${a.hue}${a.dark ? 'd' : ''}`;

function hsl(h: number, s: number, l: number): [number, number, number] {
  const a = s * Math.min(l, 1 - l), f = (n: number) => { const k = (n + h / 30) % 12; return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255); };
  return [f(0), f(8), f(4)];
}
/** one colour of the usual drawing in its Alius version (tools/alius_tec_vista.py does the same for the gallery) */
export function aliusColor(r: number, g: number, b: number, hue: number, dark = false): [number, number, number] {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 510;
  if (d < 31) return dark && l > 0.45 ? hsl(274, 0.7, 0.07 + (1 - l) * 0.5) : hsl(276, 0.45, l > 0.8 ? l * 0.96 : l * 0.8);
  const s = l > 0.5 ? d / (510 - mx - mn) : d / (mx + mn);
  const h = 60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4), warm = h < 78 || h > 325;
  return l > (warm ? 0.46 : 0.66) ? hsl(hue, Math.min(0.85, Math.max(0.7, s)), l * 0.97) : hsl(274, 0.72, l * (warm ? 0.8 : 0.68));
}

/** the sheets these footballers need besides their own */
export const aliusTecSheets = (ids: Iterable<number>): TecFxName[] => ([...ids].some((id) => aliusTecOf(id)) ? ['alius_brota'] : []);

/** paints the Alius sheets of these footballers and forgets the ones nobody uses now (phones) */
export function prepareAliusTecs(scene: Phaser.Scene, ids: Iterable<number>) {
  const want = new Map<string, [TecFxName, AliusTec]>();
  for (const id of ids) { const a = aliusTecOf(id); if (a) for (const n of a.sheets) want.set(tecFx.keyOf(n, skinId(a)), [n, a]); }
  for (const k of scene.textures.getTextureKeys()) if (/^tec:.*@/.test(k) && !want.has(k)) { scene.anims.remove(k); scene.textures.remove(k); }
  for (const [key, [n, a]] of want) {
    if (scene.textures.exists(key) || !tecFx.has(scene, n)) continue;
    const from = scene.textures.get(tecFx.keyOf(n)), img = from.getSourceImage() as HTMLImageElement, cv = document.createElement('canvas');
    cv.width = img.width; cv.height = img.height;
    const q = cv.getContext('2d', { willReadFrequently: true });
    if (!q) continue; // the usual drawing stays
    q.drawImage(img, 0, 0);
    let px: ImageData;
    try { px = q.getImageData(0, 0, cv.width, cv.height); } catch { continue; } // a phone short of memory: the usual drawing stays
    const d = px.data, seen = new Map<number, [number, number, number]>();
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const c = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
      let o = seen.get(c);
      if (!o) seen.set(c, (o = aliusColor(d[i], d[i + 1], d[i + 2], a.hue, a.dark)));
      d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
    }
    q.putImageData(px, 0, 0);
    const to = scene.textures.addCanvas(key, cv);
    if (!to) continue;
    for (const name of from.getFrameNames()) {
      const f = from.get(name), t = to.add(name, 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight);
      if (t && f.trimmed) t.setTrim(f.realWidth, f.realHeight, f.x, f.y, f.cutWidth, f.cutHeight);
    }
    to.customData = from.customData;
    readAsFull(to, { w: from.source[0].width, h: from.source[0].height }); // phones: the sheet may be a half-size one
  }
}

/** the skin of a drawing born while `by` launches; the shards come out round him with the first one */
let last = { id: 0, t: -1e9 };
export function aliusSkin(scene: Phaser.Scene, n: TecFxName, by: { entry: { id: number }; casting?: string; f: { x: number; y: number } } | null): string | null {
  const a = by && aliusTecOf(by.entry.id);
  if (!a || by.casting?.toLowerCase() !== a.tech.toLowerCase() || !a.sheets.includes(n)) return null;
  const now = scene.time.now;
  if (n === a.sheets[0] && (last.id !== by.entry.id || now - last.t > 500 || now < last.t)) {
    last = { id: by.entry.id, t: now };
    if (a.back) fit(scene, 'alius_brota', by.f.x, by.f.y + 8, BEHIND - 1, 1.5, 1000);
    else around(scene, 'alius_brota', by.f.x, by.f.y + 8, 1, 1000, 6, undefined, by.f);
  }
  return skinId(a);
}
