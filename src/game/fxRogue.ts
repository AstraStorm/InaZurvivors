/**
 * Evento Inazuma Rogue: las técnicas propias de Igno y Volt en pixel art (dibujos en tools/rogue_fx, hojas en
 * public/art/rogue/fx, ver pixelFx.ts). La idea de cada una es la de Inazuma Rogue: carga sobre el jugador, vuelo con el
 * balón e impacto donde acaba. Transformados llevan los colores de su forma (`_t`): Igno el amanecer, Volt la esmeralda.
 */
import type Phaser from 'phaser';
import { pixelFxSet } from './pixelFx';

type S = Phaser.Scene;
const AIR = 8902, IGNO = 970010, VOLT = 970011;
const IGNO_FX = ['brasas_carga', 'brasas_balon', 'brasas_fin', 'carmesi', 'brasas_carga_t', 'brasas_balon_t', 'brasas_fin_t', 'carmesi_t',
  'amanecer_carga', 'amanecer_balon', 'amanecer_fin', 'albor', 'destello'] as const;
const VOLT_FX = ['optico_carga', 'optico_balon', 'optico_fin', 'ala', 'ala_fin', 'optico_carga_t', 'optico_balon_t', 'optico_fin_t', 'ala_t', 'ala_fin_t',
  'esmeralda', 'salto'] as const;
export type RogueFxName = (typeof IGNO_FX)[number] | (typeof VOLT_FX)[number];
const set = pixelFxSet<RogueFxName>('rogue', [...IGNO_FX, ...VOLT_FX], (ids) => [...(ids.has(IGNO) ? IGNO_FX : []), ...(ids.has(VOLT) ? VOLT_FX : [])]);
export const preloadRogueFx = (scene: S, ids: Iterable<number>) => set.load(scene, ids);
/** llamada desde `set` (usa `this`): suelta (`= set.play`) daba error al transformarse Igno o Volt y la partida se congelaba */
export const rogueFx = (scene: S, n: RogueFxName, x: number, y: number, depth: number) => set.play(scene, n, x, y, depth);

/** detras: la carga se pinta detrás del jugador (el sol, la luna con las alas); sin balón es un regate */
export interface RogueTechFx { key: string; carga: RogueFxName; detras?: boolean; balon?: RogueFxName; fin: RogueFxName; temblor: number }
export const ROGUE_TECH_FX: Record<string, RogueTechFx> = {
  brasas: { key: 'brasas', carga: 'brasas_carga', balon: 'brasas_balon', fin: 'brasas_fin', temblor: 0.005 },
  carmesi: { key: 'carmesi', carga: 'carmesi', fin: 'brasas_fin', temblor: 0.004 },
  amanecer: { key: 'amanecer', carga: 'amanecer_carga', detras: true, balon: 'amanecer_balon', fin: 'amanecer_fin', temblor: 0.008 },
  optico: { key: 'optico', carga: 'optico_carga', balon: 'optico_balon', fin: 'optico_fin', temblor: 0.006 },
  ala: { key: 'ala', carga: 'ala', detras: true, fin: 'ala_fin', temblor: 0.004 },
};
/** nombre de la técnica -> su animación */
export function rogueTechOf(name: string): RogueTechFx | null {
  const n = name.trim().toLowerCase();
  if (/^disparo brasas$|^brasas del alba$|embers shot/.test(n)) return ROGUE_TECH_FX.brasas;
  if (/^tornado carmes[ií]$|^tornado del alba$|crimson tornado/.test(n)) return ROGUE_TECH_FX.carmesi;
  if (/^disparo del amanecer$|^amanecer total$|dawn shot/.test(n)) return ROGUE_TECH_FX.amanecer;
  if (/^rayo [oó]ptico( voltaico)?$|optic ray/.test(n)) return ROGUE_TECH_FX.optico;
  if (/^ala crepuscular( drag[oó]n)?$|twilight wing/.test(n)) return ROGUE_TECH_FX.ala;
  return null;
}

/** la versión transformada: los mismos dibujos con los colores de su forma (el amanecer ya es dorado: solo crece) */
const formCache = new Map<string, RogueTechFx>();
export function goldenFx(fx: RogueTechFx): RogueTechFx {
  const hit = formCache.get(fx.key);
  if (hit) return hit;
  const all = new Set<string>([...IGNO_FX, ...VOLT_FX]), t = (n: RogueFxName) => (all.has(`${n}_t`) ? `${n}_t` : n) as RogueFxName;
  const out: RogueTechFx = { ...fx, key: `${fx.key}-oro`, carga: t(fx.carga), balon: fx.balon && t(fx.balon), fin: t(fx.fin) };
  formCache.set(fx.key, out);
  return out;
}
const size = (fx: RogueTechFx, lv: number) => (1 + (lv - 1) * 0.03) * (fx.key.endsWith('-oro') ? 1.15 : 1);

/** el dibujo sigue a alguien mientras dura */
function follow(scene: S, s: Phaser.GameObjects.Sprite, who: { x: number; y: number }, back: boolean) {
  const tick = () => { s.setPosition(who.x, who.y); if (back) s.setDepth(who.y - 2); };
  scene.events.on('update', tick);
  s.once('destroy', () => scene.events.off('update', tick));
}

/** carga de la técnica sobre el jugador, ajustada a `ms` (la preparación del tiro) para que su fogonazo caiga en el chut */
export function rogueCharge(scene: S, fx: RogueTechFx, ox: number, oy: number, lv: number, ms: number, who?: { x: number; y: number }) {
  const at = who ?? { x: ox, y: oy }, s = set.play(scene, fx.carga, at.x, at.y, fx.detras ? at.y - 2 : AIR);
  if (!s) return;
  s.setScale(size(fx, lv));
  // nunca más del doble de rápida: si la preparación es más corta, el final se ve mientras el balón ya vuela
  if (ms > 0) s.anims.timeScale = Math.max(1, Math.min(2, (s.anims.currentAnim?.duration ?? ms) / ms));
  if (who) follow(scene, s, who, !!fx.detras);
}

/** el balón envuelto en su técnica y, cuando desaparece, el impacto donde acabó */
export function rogueShot(scene: S, fx: RogueTechFx, ball: Phaser.GameObjects.Image, lv: number) {
  const s = fx.balon ? set.play(scene, fx.balon, ball.x, ball.y, AIR - 1) : null;
  s?.setScale(size(fx, lv)).setVisible(false);
  let lx = ball.x, ly = ball.y;
  const tick = () => {
    if (ball.active) {
      const dx = ball.x - lx, dy = ball.y - ly;
      if (dx || dy) { s?.setRotation(Math.atan2(dy, dx)).setVisible(true); if (s) ball.setAlpha(0); }
      lx = ball.x; ly = ball.y; s?.setPosition(lx, ly);
      return;
    }
    scene.events.off('update', tick); s?.destroy();
    rogueImpact(scene, fx, lx, ly + 8, lv);
  };
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => scene.events.off('update', tick));
}

/** el impacto (el final del tiro, o el remate de un regate) */
export function rogueImpact(scene: S, fx: RogueTechFx, x: number, y: number, lv: number) {
  set.play(scene, fx.fin, x, y, AIR - 1)?.setScale(size(fx, lv));
  scene.cameras.main.shake(180, fx.temblor);
}

/** un regate entero: la carga sobre el jugador y su remate donde esté al final */
export function rogueDribble(scene: S, fx: RogueTechFx, who: { x: number; y: number }, lv: number) {
  rogueCharge(scene, fx, who.x, who.y, lv, 0, who);
  // el tornado ya estalla él solo; las alas acaban en el corte del ocaso
  if (fx.fin.startsWith('ala')) scene.time.delayedCall(820, () => { if (scene.sys.isActive()) rogueImpact(scene, fx, who.x, who.y, lv); });
}
