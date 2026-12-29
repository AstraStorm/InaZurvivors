/**
 * Who fights how. Each boss has three phases by remaining health, each adding attacks; rivals of the Desafío have two.
 * The attacks are mechanics of InaZurvivors; the names shown when they are announced come from each character's story
 * or from their own techniques. Every attack is telegraphed by the scene and can be dodged.
 */
import { tr } from '../i18n/i18n';
export type AttackId = 'carga' | 'radial' | 'abanico' | 'espiral' | 'lluvia' | 'onda' | 'invocacion' | 'majin';

export interface BossKit {
  title: string;
  /** attacks available in phase 1, 2 and 3 */
  phases: [AttackId[], AttackId[], AttackId[]];
  names: Partial<Record<AttackId, string>>;
  /** accent of its telegraphs */
  color: number;
  /** seconds between attacks per phase */
  tempo: [number, number, number];
}

const KITS: Record<string, BossKit> = {
  'David Samford': { title: tr('Emperador del Royal'), color: 0x4fa8ff, tempo: [4, 3.2, 2.5],
    phases: [['abanico', 'carga'], ['abanico', 'carga', 'invocacion'], ['abanico', 'invocacion', 'majin', 'espiral']],
    names: { abanico: tr('Pingüino Emperador'), invocacion: tr('Pingüinos del Royal'), carga: tr('Sprint imperial'), majin: tr('Golpe del emperador'), espiral: tr('Remolino de pingüinos') } },
  Xene: { title: tr('Capitán de Génesis'), color: 0xc76bff, tempo: [3.8, 3, 2.3],
    phases: [['lluvia', 'radial'], ['lluvia', 'onda', 'espiral'], ['lluvia', 'onda', 'majin', 'invocacion']],
    names: { lluvia: tr('Meteoros alienígenas'), radial: tr('Disparo galáctico'), onda: tr('Onda gravitatoria'), espiral: tr('Espiral cósmica'), majin: tr('Poder de Génesis'), invocacion: tr('Soldados de Aliea') } },
  'Byron Love': { title: tr('El Dios de Zeus'), color: 0xffe08a, tempo: [3.6, 2.9, 2.2],
    phases: [['espiral', 'onda'], ['espiral', 'onda', 'carga', 'lluvia'], ['onda', 'majin', 'invocacion', 'abanico']],
    names: { espiral: tr('Heaven\'s Time'), onda: tr('Luz divina'), carga: tr('Vuelo celestial'), lluvia: tr('Juicio de los dioses'), majin: tr('Ira divina'), invocacion: tr('Discípulos de Zeus'), abanico: tr('Alas de ángel') } },
};

const BY_ELEMENT: Record<string, Pick<BossKit, 'phases' | 'color'>> = {
  Fuego: { color: 0xff6a2a, phases: [['abanico'], ['abanico', 'onda'], ['abanico', 'onda', 'lluvia']] },
  Aire: { color: 0x7fe0ff, phases: [['espiral'], ['espiral', 'carga'], ['espiral', 'carga', 'abanico']] },
  Bosque: { color: 0x6fe06a, phases: [['radial'], ['radial', 'invocacion'], ['radial', 'invocacion', 'espiral']] },
  'Montaña': { color: 0xe0a860, phases: [['onda'], ['onda', 'carga'], ['onda', 'carga', 'majin']] },
};

/** evento Inazuma Rogue: registra los kits de sus jefes (por el nombre de la unidad que hace de jefe) */
export function registerBossKit(name: string, kit: BossKit) { KITS[name] = kit; }
export const bossKit = (name: string, element?: string | null): BossKit => KITS[name] ?? {
  title: 'Jefe', tempo: [4.2, 3.4, 2.8], names: {},
  ...(BY_ELEMENT[element ?? ''] ?? { color: 0xff5050, phases: [['radial'], ['radial', 'carga'], ['radial', 'carga', 'lluvia']] }),
};

/** 1.82: seconds of alarm (HUD and pitch) before the boss enters */
export const BOSS_WARN_SEC = 2.4;

/** Phase (0-2) from remaining health: above 2/3, above 1/3, below. */
export const bossPhase = (hp: number, maxHp: number) => (hp > maxHp * 2 / 3 ? 0 : hp > maxHp / 3 ? 1 : 2);

/** Rival of the Desafío: its position decides how it fights, and its own techniques name the attacks. */
const RIVAL_BY_POS: Record<string, AttackId[][]> = {
  FW: [['abanico', 'carga'], ['abanico', 'carga', 'espiral']],
  MF: [['espiral', 'abanico'], ['espiral', 'lluvia', 'invocacion']],
  DF: [['onda', 'carga'], ['onda', 'carga', 'invocacion']],
  GK: [['onda', 'radial'], ['onda', 'majin', 'radial']],
};

export function rivalKit(position: string | undefined, techniques: string[], color: number): BossKit {
  const [a, b] = RIVAL_BY_POS[position ?? ''] ?? RIVAL_BY_POS.FW;
  const pool = [...new Set([...a, ...b])];
  const names: BossKit['names'] = {};
  pool.forEach((id, i) => { if (techniques.length) names[id] = techniques[i % techniques.length]; });
  return { title: 'Rival', phases: [a, b, b], names, color, tempo: [3.6, 2.7, 2.7] };
}
