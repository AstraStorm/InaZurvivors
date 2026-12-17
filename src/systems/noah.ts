/**
 * 3.2 (author): Noah Froste, «Heredero del Invierno» — an original footballer, son of Shawn Froste and nephew of Aiden. A
 * Leyenda midfielder of Aire with Chione as his Espíritu Guerrero and the next prize of Road to Fútbol Frontier (road.ts).
 * Three of his moves are the game's own (Regate aurora, Paisaje helado, Ventisca eterna) and work as they always do; his
 * own shot, Ventisca del Ocaso, and his talent, Pupilas de Escarcha, live in game/noahEngine.ts. tools/noah_player.py
 * writes him into the manifest.
 */
import { tr } from '../i18n/i18n';

export const NOAH_ID = 900900;
/** his own shot and his own talent (ids of the manifest; tools/noah_player.py) */
export const NOAH_TECH = { ocaso: 990161 } as const;
export const NOAH_TALENT = { pupilas: 990171 } as const;
export const isNoahTech = (id: number) => id === NOAH_TECH.ocaso;

/** the numbers of the move and the talent (k = the talent's scale, talents.ts talentScale) */
export const NN = {
  /** Ventisca del Ocaso: a piercing ball that slows 35 % for 2 s; at its full reach it bursts into six ice shards */
  slowPct: 0.35, slowSec: 2,
  range: (lv: number) => 240 + lv * 8,
  /** damage of the ball on each rival it goes through, of the burst at its end and of each shard (× the move's damage) */
  ball: 1.2, burst: 0.9, burstR: (lv: number) => 46 + lv * 2, shard: 0.55, shardRange: 90, shards: 6,
  /** the burst and the shards hurt a rival that was already slowed this much more */
  vsSlowed: 0.3,
  /** Pupilas de Escarcha: a charge per different rival Noah slows or freezes, up to 6; +3 % to his shots each (18 % at
   *  most); with 6, his next shot sends a second wave of ice of half its damage, and the charges are spent */
  maxCharges: 6, perCharge: 0.03, wave: 0.5, waveRange: 220, waveW: 70,
};

const pct = (v: number) => `${Math.round(v * 100)}%`;
export const NOAH_TALENTS: Record<number, { name: string; text: (k: number) => string }> = {
  [NOAH_TALENT.pupilas]: {
    name: 'Pupilas de Escarcha',
    text: () => tr('Cada rival distinto que Noah ralentiza o congela le da una carga de Escarcha (máx. {x1}): +{x2} de daño de sus tiros por carga. Con las {x1}, su siguiente tiro lanza una segunda onda de hielo con el {x3} de su daño y gasta las cargas', { x1: NN.maxCharges, x2: pct(NN.perCharge), x3: pct(NN.wave) }),
  },
};
