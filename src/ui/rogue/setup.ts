/**
 * Evento Inazuma Rogue: lo que se prepara al cargar el juego (las diez variantes en el roster, las unidades que hacen de
 * jefe y sus kits de ataques) y la configuración de cada partida para el motor (ArenaScene).
 */
import type { Manifest, MapInfo, UnitInfo } from '../../data/manifest';
import { ROGUE_BOSSES, ROGUE_BY_KEY, ROGUE_GOALS, ROGUE_MATCH_SEC, rogueMatchSec, roguePaceSec, ROGUE_VIPS, ROGUE_MOODS, ROGUE_STAGES, ROGUE_TRACKS, ROGUE_WAVES, ROGUE_ZOMBIES } from '../../data/rogue';
import { matchOf } from '../../systems/rogue';
import { addRogueRoster } from '../../systems/rogue';
import { ownRunAnim } from '../../game/rig';
import { registerBossKit, type AttackId } from '../../systems/bossKit';
import type { RogueArena } from '../../game/ArenaScene';
import type { RogueObjectiveCfg } from '../../game/rogueObjective';

/** unidad de rival de la que cada jefe toma sus estadísticas; su aspecto es su minisprite de zombi (`bossLook`) */
export const ROGUE_BOSS_UNIT: Record<string, { from: number; id: number }> = {
  hatch: { from: 28, id: 971005 },
  blasi: { from: 44, id: 971006 },
  reef: { from: 46, id: 971007 },
  bobby: { from: 48, id: 971008 },
  erik: { from: 50, id: 971009 },
};

/** el minisprite de infectado del jefe: la misma hoja que lleva como futbolista, ordenada como el cuerpo del juego (de frente
 *  primero; las hojas de rival empiezan de espaldas), así que las animaciones salen del rig del cuerpo */
function bossLook(m: Manifest, texture: string): Partial<UnitInfo> {
  return {
    texture, frameW: 32, frameH: 32, originX: 16, originY: 31, columns: 16,
    animations: m.bodies.field!.rig.animations.filter((a) => a.index < 16).map(ownRunAnim)
      .map((a) => ({ index: a.index, mirror: a.mirror, frames: a.frames.map((f) => ({ f: f.h ?? f.b ?? 0, d: f.d })) })) as UnitInfo['animations'],
  };
}

export function rogueSetup(m: Manifest): string[] {
  const problems = addRogueRoster(m);
  // la música de escena del evento como contextos más del reproductor (rogue-calma, rogue-tension...)
  const mu = m.music as unknown as { tracks: unknown[]; contexts: Record<string, string[]> } | undefined;
  if (mu) {
    for (const t of ROGUE_TRACKS) if (!(mu.tracks as { id: string }[]).some((x) => x.id === t.id)) mu.tracks.push(t);
    for (const [k, ids] of Object.entries(ROGUE_MOODS)) (mu.contexts ??= {})[`rogue-${k}`] = ids;
  }
  for (const [key, b] of Object.entries(ROGUE_BOSS_UNIT)) {
    const c = ROGUE_BY_KEY.get(key)!, cfg = ROGUE_BOSSES[key];
    if (!m.units.some((u) => u.id === b.id)) {
      const src = m.units.find((u) => u.id === b.from);
      if (!src) { problems.push(`${key}: falta la unidad ${b.from}`); continue; }
      m.units.push({ ...src, ...bossLook(m, c.art.overworld!), id: b.id, name: c.name, kind: 'boss' } as UnitInfo);
    }
    registerBossKit(c.name, {
      title: cfg.title, color: cfg.color, tempo: cfg.tempo,
      phases: cfg.phases as [AttackId[], AttackId[], AttackId[]],
      names: cfg.names as Partial<Record<AttackId, string>>,
    });
  }
  return problems;
}

/** el mapa de la partida n: la arena de su escenario, su duración (roguePaceSec), el jefe infectado si lo hay y la dificultad del capítulo
 *  (`help`: escalones de ayuda tras varias derrotas) */
export function rogueMap(m: Manifest, n: number, help = 0): MapInfo | null {
  const match = matchOf(n);
  if (!match) return null;
  const st = ROGUE_STAGES[match.stage];
  const base = m.maps.find((x) => x.id === st.arena);
  if (!base) return null;
  const boss = match.boss ? ROGUE_BOSS_UNIT[match.boss]?.id ?? null : null;
  return {
    ...base, name: st.name, durationSec: roguePaceSec(match), boss,
    minibosses: base.minibosses.slice(0, 2 + match.chapter),
    tier: Math.max(1, 1 + (match.chapter - 1) * 2 + Math.floor(((n - 1) % 5) / 2) - help * 3),
  };
}

/** la parte del evento de ArenaInit: zombis por tipo y capítulo, oleadas y vida del jefe */
export function rogueArena(n: number, help = 0): RogueArena {
  const match = matchOf(n)!, k = roguePaceSec(match) / ROGUE_MATCH_SEC;
  return {
    zombies: Object.entries(ROGUE_ZOMBIES).filter(([, z]) => !z.chapters.length || z.chapters.includes(match.chapter))
      .map(([kind, z]) => ({ kind, hp: z.hp, speed: z.speed, scale: z.scale, tint: z.tint, weight: z.weight, from: z.from * k })),
    density: ROGUE_WAVES.density.map(([t, d]) => [t * k, d * (1 - help * 0.12)] as [number, number]),
    bossHp: match.boss ? ROGUE_BOSSES[match.boss].hp : 32,
    bossTint: 0xffffff, // su minisprite ya trae la piel de infectado
    bossSec: match.boss ? ROGUE_BOSSES[match.boss].sec * (1 - help * 0.15) : 0,
    objective: rogueObjective(n, help),
  };
}

/** el objetivo de la partida n para el motor (game/rogueObjective.ts) */
export function rogueObjective(n: number, help = 0): RogueObjectiveCfg {
  const match = matchOf(n)!, ch = match.chapter, k = match.objective;
  const boss = match.boss ? { armor: ROGUE_BOSSES[match.boss].armor, stealth: ROGUE_BOSSES[match.boss].stealth } : undefined;
  const vip = ROGUE_VIPS[n], short = (goal: number) => Math.round(goal * rogueMatchSec(match) / ROGUE_MATCH_SEC);
  if (k === 'proteger' && vip) return { kind: k, goal: ROGUE_GOALS.proteger.hp, label: `Protege: ${vip.name}`, vip: { ...vip, bite: ROGUE_GOALS.proteger.bite(ch) * (1 - help * 0.2) } };
  if (k === 'despejar') return { kind: k, goal: short(ROGUE_GOALS.despejar(ch)), label: 'Infectados abatidos' };
  if (k === 'mantener') return { kind: k, goal: short(ROGUE_GOALS.mantener(ch)), label: 'Mantén la zona' };
  if (k === 'escapar') return { kind: k, goal: Math.round(ROGUE_GOALS.escapar(ch) * 0.7), label: 'Escapa' };
  return { kind: k === 'proteger' ? 'sobrevivir' : k, goal: 0, label: '', boss };
}
