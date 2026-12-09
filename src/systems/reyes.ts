/**
 * Navidad y Reyes (author): five more footballers, each its own id (exclusive «reyes») that keeps the body, field head,
 * torso, skin and stats of its base (tools/reyes_players.py writes them); the portrait (C:/Users/axelc/Sprites
 * Inazuma/Custom/Navidad) and the moves are new. Like the Christmas ones (systems/navidad.ts) each has two moves of its own
 * and a talent from level 1, then one REAL move of its base (or of its position) at 30: three actives and a talent. What
 * they do in a run: game/reyesEngine.ts; how they look: game/fxReyes.ts.
 *
 *   - Tom Tió de Navidad (Tom Skipper, FW): Tronco de Navidad + ¡Caga, Tió! + El último regalo; inherits Rodillo de Tronco (a real dribble of forwards such as Mahrsa)
 *   - Xavier Flor de Nochebuena (Xavier Foster, FW): Raíz escarlata + Cometa de Pascua + Segunda floración; Descenso Estelar
 *   - Nathan Melchor (Nathan Swift, DF): Guardia de la corona + Cabalgata dorada + Paso de rey; Defensa múltiple
 *   - Caleb Gaspar (Caleb Stonewall, MF): Incensario real + Asistencia a contrapié + Juego sucio de Gaspar; Engaño yoyó
 *   - Robingo Baltasar (Mac Robingo, FW): Ámbar imperial + Ginga de Baltasar + Ofrenda de mirra; Golpe de Samba
 *
 * The three Kings on the pitch at once fill a chest (oro, incienso, mirra) whose payoff is «Cabalgata de Oriente», Robingo's
 * next shot (reyesEngine.ts). Jude Sharp, Relojero de las Doce Campanadas, is a bench coach (data/coaches.ts, passive
 * «campanadas»). The Kings are the free gift of the 6th of January (REYES_GIFT); Tom and Xavier have no source yet.
 */
import { tr } from '../i18n/i18n';

export const REYES_EXCLUSIVE = 'reyes';
/** footballer -> the base it is a variant of */
export const REYES_BASE: Record<number, number> = { 900710: 101718, 900711: 101722, 900712: 2, 900713: 1541, 900714: 101871 };
export const REYES_PLAYERS = Object.keys(REYES_BASE).map(Number);
export const MELCHOR = 900712, GASPAR = 900713, BALTASAR = 900714;
/** the three Kings: only these variants (never their bases) fill the chest */
export const KINGS = [MELCHOR, GASPAR, BALTASAR] as const;
/** the coach (data/coaches.ts) */
export const REYES_COACH = 'jude-relojero';

/** The Kings' gift (author: «los tres personajes gratuitos de Reyes del 6 de enero»): systems/reyesGift.ts */

/** technique ids (the manifest has them as tools/reyes_players.py TECHS) */
export const RT = {
  tronc: 990131, cagaTio: 990132, raiz: 990133, cometa: 990134, guardia: 990135, cabalgata: 990136,
  incensario: 990137, asistencia: 990138, ambar: 990139, ginga: 990140,
} as const;
export const RTAL = { ultimRegal: 990151, floracion: 990152, pasoRey: 990153, juegoSucio: 990154, mirra: 990155 } as const;
export const isReyesTech = (id: number) => id >= RT.tronc && id <= RT.ginga;
/** the inherited moves (real catalogue ids): Rodillo de Tronco, Descenso Estelar, Defensa múltiple, Engaño yoyó, Golpe de Samba */
export const INHERITED: Record<number, number> = { 900710: 30085, 900711: 30369, 900712: 363, 900713: 226, 900714: 245 };

/** the numbers of every move and talent (k = the talent's scale, talents.ts talentScale) */
export const RN = {
  /** Tronco de Navidad: how long it stands, how many rivals it stops, its size */
  troncSec: (lv: number) => 4 + lv * 0.15, troncStops: (lv: number) => 4 + Math.floor(lv / 3), troncR: 16,
  /** El último regalo: ribbons (one per distinct rival, max 3) and the shared health each one heals when the present is picked */
  ribbons: 3, ribbonHeal: (k: number) => 0.02 * k, regalSec: 10,
  /** ¡Caga, Tió!: how far the trunk may be, the fan and the push */
  cagaReach: 200, cagaFan: 0.38, cagaPush: 170, cagaBlast: 24,
  /** Raíz escarlata: the roots' circle and hold; flowers on the pitch (like the tape traps: three per footballer) */
  raizR: (lv: number) => 34 + lv * 2, raizHold: (lv: number) => 0.9 + lv * 0.05, flowerSec: 12, flowerMax: 3,
  /** Cometa de Pascua: rivals it goes through; the petals, share of its damage */
  cometPierce: (lv: number) => 2 + Math.floor((lv - 1) / 3), petals: 5, petal: 0.4,
  /** Guardia de la corona: what counts as a threat to the captain, how long Nathan waits for it */
  guardReach: 110, guardWait: 1.6, guardPush: 230,
  /** Cabalgata dorada: the lane and the captain's speed on it */
  laneLen: (lv: number) => 130 + lv * 5, laneSec: (lv: number) => 3 + lv * 0.1, laneW: 16, laneSpeed: 1.3,
  /** Paso de rey: the shield (share of max health) for a lane run end to end, and how long it lasts */
  kingStep: (k: number) => 0.05 + 0.01 * (k - 1), kingStepSec: 3,
  /** Incensario real: the cloud */
  cloudR: (lv: number) => 40 + lv * 2, cloudSec: (lv: number) => 4.5 + lv * 0.1,
  /** Asistencia a contrapié: the head start on the receiver's next active (ms) */
  assist: (lv: number) => 1200 + lv * 60,
  /** Juego sucio de Gaspar: the marked rival's extra damage from the next allied hit, how long the mark waits */
  crooked: (k: number) => 0.35 + 0.1 * (k - 1), crookedSec: 8,
  /** Ginga de Baltasar: the drops of myrrh (two a cast, four per footballer) and their slow */
  dropSec: 7, dropMax: 4, dropSlow: 1.2,
  /** Ámbar imperial: shards from the shell; Ofrenda de mirra adds one per drop crossed, up to `shardMax` in all */
  shards: 3, shardMax: 5, shard: 0.45,
  /** Cabalgata de Oriente: the touches (ms), the volley's damage (× the replaced shot's; QA: with the trio the chest refills
   *  about every other Robingo shot, so ×2.2 and not more), the pass and the shards */
  cabalgataMs: [500, 450, 550] as const, volley: 2.2, passHit: 0.4, cabShard: 0.5,
  /** bosses are only slowed by holds (the arena's rule for webs and freezes) */
  bossSlowSec: 2,
};

/** the talents' own texts (talents.ts TALENTS[..].custom) */
const pct = (v: number) => `${Math.round(v * 100)}%`;
export const REYES_TALENTS: Record<number, { name: string; text: (k: number) => string }> = {
  [RTAL.ultimRegal]: { name: "El último regalo", text: (k) => tr('Cada rival distinto que choca contra el Tronco de Navidad carga una lazada (máx. {x1}). Al desaparecer el tronco deja un paquete: al recogerlo, el equipo recupera un {x2} de vida por lazada', { x1: RN.ribbons, x2: pct(RN.ribbonHeal(k)) }) },
  [RTAL.floracion]: { name: 'Segunda floración', text: () => tr('El primer rival derrotado por un pétalo de cada Cometa de Pascua deja un capullo que se abre en flor al terminar el tiro (máx. {x1} flores)', { x1: RN.flowerMax }) },
  [RTAL.pasoRey]: { name: 'Paso de rey', text: (k) => tr('Cuando el capitán recorre un carril dorado de principio a fin gana un escudo del {x1} de la vida durante {x2} s (uno por carril)', { x1: pct(RN.kingStep(k)), x2: RN.kingStepSec }) },
  [RTAL.juegoSucio]: { name: 'Juego sucio de Gaspar', text: (k) => tr('El primer rival que sale de cada nube de incienso queda marcado con una corona torcida: el siguiente golpe de una técnica aliada la consume y hace un {x1} más de daño', { x1: pct(RN.crooked(k)) }) },
  [RTAL.mirra]: { name: 'Ofrenda de mirra', text: () => tr('Cada gota de mirra propia que atraviesa el Ámbar imperial se consume y suma una esquirla (máx. {x1} en total)', { x1: RN.shardMax }) },
};

/** Jude Sharp, Relojero de las Doce Campanadas (data/coaches.ts passive «campanadas»): one mark per field supertechnique
 *  cast; at `marks` the chime cuts `cut` of every field cooldown still running and the clock starts again */
export const CHIME = { marks: 12, cut: 0.2 };
