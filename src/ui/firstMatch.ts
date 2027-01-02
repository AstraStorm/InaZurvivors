/**
 * «Tu primer partido» (author: improve the tutorial for new players): instead of ten slides of text, a real match of 75
 * seconds with no boss where the captain cannot fall (ArenaInit.guided). This is the coach: one short order at a time,
 * ticked off when the player does it. It only watches the HUD state and where the captain is; the arena doesn't know it.
 */
import { tr } from '../i18n/i18n';
import type { HudState } from '../game/ArenaScene';

export const FIRST_MATCH_SEC = 75;
/** paid once: with the 20 fichas of a new club it makes the first ×10 of the capsule machine */
export const FIRST_MATCH_PRIZE = { tokens: 80, coins: 2000 } as const;

export type CoachStep = 'mover' | 'atacar' | 'nivel' | 'formacion' | 'aguantar';
export const COACH_STEPS: CoachStep[] = ['mover', 'atacar', 'nivel', 'formacion', 'aguantar'];
/** how far the captain walks, the rivals beaten, and the seconds after which the formation order gives way on its own */
const WALK = 170, KILLS = 6, FORMATION_WAIT = 14;

export interface CoachView { walked: number; kills: number; level: number; formationChanged: boolean; stepSec: number }
/** is this order done? (pure, tested) */
export function coachDone(step: CoachStep, v: CoachView): boolean {
  switch (step) {
    case 'mover': return v.walked >= WALK;
    case 'atacar': return v.kills >= KILLS;
    case 'nivel': return v.level >= 2;
    case 'formacion': return v.formationChanged || v.stepSec >= FORMATION_WAIT;
    default: return false;
  }
}

const touch = () => matchMedia('(pointer: coarse)').matches;
function order(step: CoachStep): { title: string; text: string } {
  switch (step) {
    case 'mover': return { title: tr('¡Muévete!'), text: touch() ? tr('Arrastra el dedo por la pantalla para mover a tu capitán.') : tr('Mueve a tu capitán con WASD o las flechas.') };
    case 'atacar': return { title: tr('¡Acércate a los rivales!'), text: tr('Las técnicas se lanzan solas: tú solo te colocas.') };
    case 'nivel': return { title: tr('¡Recoge las chispas!'), text: tr('Dan experiencia. Al subir de nivel eliges una carta.') };
    case 'formacion': return { title: tr('Cambia de formación'), text: touch() ? tr('Toca uno de los tres botones de formación.') : tr('Pulsa 1, 2 o 3: más ataque, equilibrio o más defensa.') };
    default: return { title: tr('¡Aguanta hasta el pitido final!'), text: tr('Solo tu capitán recibe daño. Esquiva y sigue subiendo de nivel.') };
  }
}

export class FirstMatchCoach {
  private box: HTMLElement;
  private i = -1;
  private walked = 0;
  private at: { x: number; y: number } | null = null;
  private since = 0;
  private form = '';
  constructor(host: HTMLElement) {
    this.box = document.createElement('div');
    this.box.className = 'fm-coach';
    this.box.setAttribute('role', 'status');
    host.appendChild(this.box);
  }
  update(s: HudState, at: { x: number; y: number } | null) {
    if (at) { if (this.at) this.walked += Math.min(20, Math.hypot(at.x - this.at.x, at.y - this.at.y)); this.at = { ...at }; }
    if (this.i < 0) { this.next(s); return; }
    if (coachDone(COACH_STEPS[this.i], { walked: this.walked, kills: s.kills, level: s.level, formationChanged: s.formation !== this.form, stepSec: s.timeSec - this.since })) this.next(s);
  }
  private next(s: HudState) {
    // what was already done on the way is not asked for again
    do this.i++; while (this.i < COACH_STEPS.length - 1 && COACH_STEPS[this.i] !== 'formacion' && coachDone(COACH_STEPS[this.i], { walked: this.walked, kills: s.kills, level: s.level, formationChanged: false, stepSec: 0 }));
    this.since = s.timeSec;
    this.form = s.formation;
    const step = COACH_STEPS[this.i], o = order(step);
    this.box.innerHTML = `<span class="fm-pips">${COACH_STEPS.map((_, k) => `<i class="${k < this.i ? 'done' : k === this.i ? 'on' : ''}"></i>`).join('')}</span><b>${o.title}</b><small>${o.text}</small>`;
    this.box.dataset.step = step;
    document.getElementById('fbtns')?.classList.toggle('fm-look', step === 'formacion');
    this.box.classList.remove('pop');
    void this.box.offsetWidth;
    this.box.classList.add('pop');
  }
  remove() { this.box.remove(); document.getElementById('fbtns')?.classList.remove('fm-look'); }
}
