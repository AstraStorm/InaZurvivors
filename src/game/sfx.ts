/**
 * Sound effects synthesised with WebAudio (PROVISIONAL: no audio has been extracted from the ROM yet).
 * Volume comes from the settings; everything fails silently if audio is unavailable.
 */
let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
let volume = 0.5;
const lastPlayed = new Map<string, number>();

export function setVolume(v: number) { volume = Math.max(0, Math.min(1, v)); }

function ac(): AudioContext | null {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (!out) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -20;
      limiter.ratio.value = 12;
      lp.connect(limiter).connect(ctx.destination);
      out = lp;
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(type: OscillatorType, f0: number, f1: number, dur: number, gain: number, delay = 0) {
  const a = ac();
  if (!a || volume <= 0) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type === 'square' || type === 'sawtooth' ? 'triangle' : type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(gain * volume * 0.6, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out!);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** BUG-755C17BD: two seconds of noise shared by every sound. Each blow used to make its own buffer (1,474 of them, 42 MB, in
 *  a run of 160 s), and phones are slow to give that memory back */
let hiss: AudioBuffer | null = null;
function noiseSource(a: AudioContext, t: number, dur: number) {
  if (!hiss) {
    hiss = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = a.createBufferSource();
  s.buffer = hiss; s.loop = true;
  s.start(t, Math.random() * 1.9);
  s.stop(t + dur);
  return s;
}

function noise(dur: number, gain: number, lp = 1200, delay = 0) {
  const a = ac();
  if (!a || volume <= 0) return;
  const t = a.currentTime + delay, s = noiseSource(a, t, dur);
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = lp;
  const g = a.createGain();
  g.gain.setValueAtTime(gain * volume * 0.5, t);
  g.gain.linearRampToValueAtTime(0, t + dur);
  s.connect(f).connect(g).connect(out!);
  s.onended = () => g.disconnect();
}

/** Rate-limited so dozens of hits per frame don't stack into noise. */
export function sfx(name: 'kick' | 'hit' | 'crit' | 'sweep' | 'boom' | 'pickup' | 'levelup' | 'hurt' | 'reveal' | 'legend' | 'myth' | 'leyenda' | 'click' | 'whoosh' | 'magnet' | 'powerup' | 'evolve' | 'hover' | 'buy' | 'error' | 'alarm' | 'bossdrop' | 'thunder' | 'zap' | 'gather' | 'fire' | 'holy', pitch = 1) {
  const now = performance.now();
  if (name === 'hover') return;
  const gap = name === 'thunder' ? 350 : name === 'zap' ? 70 : name === 'hit' ? 110 : name === 'crit' ? 140 : name === 'sweep' ? 600 : name === 'pickup' ? 90 : name === 'boom' ? 160 : 30;
  if (now - (lastPlayed.get(name) ?? 0) < gap) return;
  lastPlayed.set(name, now);
  switch (name) {
    case 'kick': tone('triangle', 180, 60, 0.12, 0.35); noise(0.06, 0.15, 2000); break;
    case 'hit': { const v = 0.85 + Math.random() * 0.3; tone('square', 420 * v, 160 * v, 0.06, 0.08); break; } // Fix 1.12: a little variation
    case 'crit': tone('square', 900, 300, 0.09, 0.1); noise(0.05, 0.12, 4000); break;
    case 'sweep': [392, 523, 659].forEach((f, i) => tone('triangle', f, f * 1.5, 0.1, 0.09, i * 0.04)); noise(0.12, 0.12, 1800); break;
    case 'boom': noise(0.35, 0.35, 700); tone('sine', 110, 40, 0.3, 0.3); break;
    case 'pickup': tone('triangle', 660 * pitch, 990 * pitch, 0.07, 0.09); break;
    case 'levelup': [523, 659, 784, 1046].forEach((f, i) => tone('square', f, f, 0.12, 0.08, i * 0.07)); break;
    case 'hurt': tone('sawtooth', 220, 90, 0.15, 0.1); break;
    case 'gather': [196, 262, 330, 392, 523, 659, 784].forEach((f, i) => tone('triangle', f, f * 1.5, 0.3, 0.05 + i * 0.008, i * 0.13)); noise(1, 0.05, 3000); break; // energy gathering (the gift events' scene)
    case 'fire': noise(0.7, 0.3, 900); noise(0.35, 0.16, 2600, 0.05); tone('sawtooth', 90, 220, 0.5, 0.14); [392, 523, 784].forEach((f, i) => tone('triangle', f, f, 0.4, 0.07, 0.12 + i * 0.07)); break;
    case 'holy': [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone('sine', f, f, 0.9 - i * 0.07, 0.07, i * 0.07)); break;
    case 'reveal': tone('triangle', 300, 900, 0.35, 0.14); break;
    case 'legend': [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone('square', f, f * 1.01, 0.25, 0.07, i * 0.08)); break;
    case 'myth': [330, 440, 554, 659, 880, 1109, 1318, 1760].forEach((f, i) => tone('square', f, f * 1.01, 0.3, 0.07, i * 0.09)); break;
    case 'leyenda': [262, 392, 523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => { tone('square', f, f * 1.01, 0.4, 0.07, i * 0.11); tone('triangle', f / 2, f / 2, 0.5, 0.08, i * 0.11); }); break;
    case 'click': tone('square', 660, 660, 0.03, 0.05); break;
    case 'whoosh': noise(0.18, 0.12, 3000); break;
    case 'magnet': tone('sine', 220, 1400, 0.4, 0.14); tone('triangle', 110, 700, 0.4, 0.08); break;
    case 'powerup': [660, 880, 1175].forEach((f, i) => tone('triangle', f, f, 0.1, 0.09, i * 0.05)); break;
    case 'evolve': [523, 784, 1046, 1568].forEach((f, i) => tone('square', f, f * 1.01, 0.2, 0.07, i * 0.09)); noise(0.3, 0.05, 5000); break;
    case 'buy': [880, 1320].forEach((f, i) => tone('square', f, f, 0.07, 0.07, i * 0.06)); break;
    case 'error': tone('square', 180, 150, 0.14, 0.07); break;
    // 1.82: the boss alarm (a two-tone siren, three times) and its heavy landing
    case 'alarm': for (let k = 0; k < 3; k++) { tone('sawtooth', 520, 880, 0.32, 0.07, k * 0.7); tone('sawtooth', 880, 520, 0.3, 0.06, k * 0.7 + 0.34); } break;
    // 3.0 (author: «añade sonidos de rayo cuando mejoras»): the crack of a lightning bolt, its crackle and the thunder rolling
    // after it; `zap` is the short electric snap of a single small bolt
    case 'thunder':
      noise(0.1, 0.7, 2400); tone('sawtooth', 2200, 140, 0.2, 0.14);
      [0.05, 0.11, 0.19].forEach((d, i) => tone('square', 1500 - i * 300, 260, 0.05, 0.08, d));
      noise(1.5, 0.5, 220, 0.06); tone('sine', 72, 32, 1.3, 0.3, 0.06); noise(0.9, 0.25, 420, 0.35);
      break;
    case 'zap': { const v = 0.85 + Math.random() * 0.3; noise(0.05, 0.28, 2400); tone('square', 1700 * v, 380 * v, 0.07, 0.07); tone('square', 1150 * v, 260 * v, 0.05, 0.05, 0.04); break; }
    case 'bossdrop': noise(0.7, 0.45, 500); tone('sine', 90, 28, 0.9, 0.4); tone('square', 60, 40, 0.5, 0.08, 0.05); break;
  }
}

/** Modo Duelo: an orb of Garra lights up — a bright blip that climbs with each orb (`i` 0-4); the fifth rings out */
export function orbSfx(i: number, soft = false) {
  const f = 760 * 2 ** (i * 2 / 12) * (soft ? 0.8 : 1), k = soft ? 0.5 : 1;
  tone('triangle', f, f * 1.5, 0.09, 0.09 * k);
  tone('sine', f * 2, f * 2.2, 0.06, 0.04 * k, 0.02);
  if (i >= 4) [1, 1.25, 1.5, 2].forEach((m, j) => tone('triangle', f * m, f * m * 1.01, 0.3, 0.06 * k, 0.08 + j * 0.06));
}
/** Modo Duelo: the ice breaks — a sharp crack, a glassy tinkle of shards and the fall */
export function iceBreakSfx() {
  noise(0.06, 0.55, 6000);
  tone('square', 2600, 900, 0.08, 0.08);
  [2093, 2637, 3136, 2349, 2794].forEach((f, i) => tone('triangle', f, f * 0.97, 0.18, 0.05, 0.04 + i * 0.035));
  noise(0.45, 0.22, 3200, 0.06);
}
/** Modo Duelo: the ulti is ready — a rising swell and a chord with a bell on top */
export function ultiReadySfx() {
  noise(0.5, 0.12, 3000);
  tone('sine', 220, 880, 0.45, 0.12);
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone('triangle', f, f * 1.01, 0.5, 0.07, 0.4 + i * 0.05));
  tone('sine', 2093, 2093, 0.9, 0.05, 0.55);
}
/** Modo Duelo: each element sounds its own way when a technique is cast and when it lands — Fuego roars and crackles,
 *  Aire gusts and whistles, Montaña rumbles and cracks like rock, Bosque rustles with a wooden knock; `big` (a critical,
 *  an ulti, a combined technique) adds weight. Neutro keeps the plain hit. */
export function elementSfx(element: string, when: 'cast' | 'hit', big = false) {
  const key = `el-${when}`, now = performance.now();
  if (now - (lastPlayed.get(key) ?? 0) < (when === 'hit' ? 90 : 200)) return;
  lastPlayed.set(key, now);
  const v = 0.9 + Math.random() * 0.2, k = big ? 1.35 : 1;
  switch (element) {
    case 'Fuego':
      if (when === 'cast') { noise(0.45, 0.22 * k, 900); tone('sawtooth', 140 * v, 320 * v, 0.4, 0.08); }
      else { noise(0.28, 0.32 * k, 1600); tone('sawtooth', 320 * v, 90, 0.25, 0.1 * k); }
      for (let i = 0; i < (big ? 7 : 4); i++) noise(0.02, 0.22, 4200, 0.03 + Math.random() * 0.3); // crackle
      break;
    case 'Aire':
      if (when === 'cast') { tone('sine', 500 * v, 1500 * v, 0.45, 0.07); noise(0.5, 0.18 * k, 2600); }
      else { noise(0.3, 0.28 * k, 3200); tone('sine', 1400 * v, 400 * v, 0.22, 0.08 * k); }
      if (big) [1318, 1760, 2093].forEach((f, i) => tone('triangle', f, f, 0.25, 0.05, 0.08 + i * 0.06)); // chimes
      break;
    case 'Montaña':
      if (when === 'cast') { noise(0.6, 0.3 * k, 260); tone('sine', 70, 45, 0.55, 0.22); }
      else { noise(0.14, 0.4 * k, 900); tone('square', 150 * v, 55, 0.2, 0.14 * k); noise(0.5, 0.25 * k, 220, 0.05); }
      if (big) tone('sine', 52, 30, 0.8, 0.3, 0.05); // the ground answers
      break;
    case 'Bosque':
      if (when === 'cast') for (let i = 0; i < 6; i++) noise(0.05, 0.12, 5000, i * 0.05 + Math.random() * 0.03); // leaves
      else { tone('triangle', 560 * v, 300 * v, 0.12, 0.14 * k); noise(0.12, 0.2 * k, 2200); }
      tone('triangle', 1800 * v, 2600 * v, 0.06, 0.04, when === 'cast' ? 0.2 : 0.1); // a chirp
      if (big) tone('triangle', 2400 * v, 3200 * v, 0.05, 0.04, 0.22);
      break;
    default:
      if (when === 'hit') tone('square', 420 * v, 160 * v, 0.06, 0.08);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// 2.1 (author: «más épico», and by affinity): the awakening of a warrior spirit. Four beats: a rising drone with a noise
// riser, a deep impact, a sustained fanfare chord with bells, and the element's own texture — Fuego crackles on a
// powerful major chord, Aire gusts with high chimes on a floating lydian one, Montaña rumbles with war drums on a deep
// minor one, Bosque rings with chimes and bird chirps on a warm one. Levelling up is shorter; Ω is longer and an octave higher.

/** a sustained note: attack, hold, release; two slightly detuned voices for width */
function pad(f: number, dur: number, gain: number, delay = 0, type: OscillatorType = 'triangle', attack = 0.08) {
  const a = ac();
  if (!a || volume <= 0) return;
  const t = a.currentTime + delay;
  for (const det of [-4, 4]) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.setValueAtTime(det, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * volume * 0.4, t + attack);
    g.gain.setValueAtTime(gain * volume * 0.4, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out!);
    o.start(t); o.stop(t + dur + 0.05);
  }
}

/** filtered noise whose band sweeps from f0 to f1 (a riser, a gust, a rumble) */
function sweepNoise(dur: number, gain: number, f0: number, f1: number, delay = 0, q = 1.2, swell = true) {
  const a = ac();
  if (!a || volume <= 0) return;
  const t = a.currentTime + delay;
  const s = noiseSource(a, t, dur);
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(swell ? 0.0001 : gain * volume * 0.5, t);
  if (swell) g.gain.exponentialRampToValueAtTime(gain * volume * 0.5, t + dur * 0.85);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out!);
  s.onended = () => g.disconnect();
}

/**
 * The capsule machine: `coin` goes in, `ratchet` of the crank (climbs with `i`), `land` of a capsule, `charge` and `upgrade`
 * when it climbs a rarity (each step higher than the last), `riser` before the opening, `open` (`i` = rarity, 0-5),
 * `stamp` of «¡nuevo fichaje!» and `deal` of each card of the summary.
 */
export function gachaSfx(kind: 'coin' | 'ratchet' | 'land' | 'charge' | 'upgrade' | 'riser' | 'open' | 'stamp' | 'deal', i = 0) {
  const step = 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.max(0, Math.min(9, Math.round(i)))] / 12); // pentatonic: any order sounds right
  switch (kind) {
    case 'coin': tone('triangle', 1318, 1318, 0.07, 0.12); tone('triangle', 1760, 1760, 0.28, 0.12, 0.07); break;
    case 'ratchet': noise(0.03, 0.2, 2400); tone('triangle', 220 * step, 180 * step, 0.06, 0.14); break;
    case 'land': tone('sine', 150, 55, 0.11, 0.26); tone('triangle', 392 * step, 392 * step, 0.09, 0.07); break;
    case 'charge': sweepNoise(0.3, 0.2, 300, 1800 + i * 200); tone('triangle', 160 * step, 480 * step, 0.28, 0.1); break;
    case 'upgrade': noise(0.12, 0.3, 1800); tone('sine', 130, 45, 0.25, 0.3); [1, 1.25, 1.5, 2].forEach((m, k) => tone('triangle', 523 * step * m / 1.5, 523 * step * m / 1.5, 0.3, 0.07, k * 0.03)); break;
    case 'riser': sweepNoise(0.7, 0.26, 200, 2200); tone('triangle', 110, 880, 0.68, 0.1); tone('sine', 55, 220, 0.68, 0.16); break;
    case 'open':
      noise(0.16 + i * 0.05, 0.22 + i * 0.05, 1200); tone('sine', 120, 36, 0.2 + i * 0.09, 0.2 + i * 0.04);
      if (i >= 3) { noise(1.1, 0.25, 260, 0.05); [261.6, 392, 523.3, 659.3].forEach((f) => pad(f * (i >= 5 ? 1.5 : 1), 1.5, 0.05, 0.04)); }
      break;
    case 'stamp': noise(0.05, 0.4, 2000); tone('sine', 170, 60, 0.12, 0.3); tone('triangle', 1046, 1568, 0.16, 0.08, 0.05); break;
    case 'deal': noise(0.04, 0.1, 2400); tone('triangle', 330 * step, 392 * step, 0.06, 0.07); break;
  }
}

export type EgElement = 'Fuego' | 'Aire' | 'Montaña' | 'Bosque';
/** How the good ones come out of their capsule (ui/gachaEntrance.ts); `i`: which slash, bolt, beat or rocket */
export function entranceSfx(kind: 'slash' | 'dash' | 'hero' | 'strike' | 'crack' | 'shatter' | 'heart' | 'gates' | 'choir' | 'nova' | 'firework', i = 0) {
  switch (kind) {
    case 'slash': sweepNoise(0.14, 0.4, 2200, 500, 0, 1, false); tone('triangle', 900 + i * 220, 300, 0.12, 0.09); break;
    case 'dash': sweepNoise(0.3, 0.35, 400, 2300); break;
    case 'hero': noise(0.18, 0.45, 1500); tone('sine', 120, 36, 0.4, 0.4); [293.7, 440, 587.3, 740].forEach((f, k) => pad(f * (i ? 1.19 : 1), 1.2, 0.07, k * 0.03)); [880, 1175, 1480].forEach((f, k) => tone('triangle', f, f, 0.3, 0.06, 0.12 + k * 0.07)); break;
    case 'strike': noise(0.12, 0.6, 2400); tone('triangle', 1700 - i * 250, 130, 0.18, 0.16); noise(0.5, 0.3, 260, 0.05); break;
    case 'crack': [0, 0.03, 0.07].forEach((d) => noise(0.03, 0.55, 2400, d)); tone('triangle', 2300, 1200, 0.07, 0.1); break;
    case 'shatter': noise(0.2, 0.7, 2400); tone('sine', 110, 28, 0.7, 0.45); [2093, 1760, 2349, 1568, 1975, 1318].forEach((f, k) => tone('triangle', f, f * 0.96, 0.2, 0.05, 0.05 + k * 0.05)); noise(1, 0.3, 400, 0.08); break;
    case 'heart': tone('sine', 70, 38, 0.16, 0.6); tone('sine', 62, 34, 0.2, 0.45, 0.17); break;
    case 'gates': sweepNoise(1, 0.3, 120, 1600); tone('sine', 55, 110, 1, 0.3); break;
    case 'choir': [261.6, 329.6, 392, 523.3, 659.3].forEach((f, k) => pad(f, 2.6, 0.06, k * 0.16, 'sine', 0.35)); break;
    case 'nova': noise(0.3, 0.8, 2400); noise(2, 0.4, 260, 0.05); tone('sine', 100, 24, 1.3, 0.5); [261.6, 392, 523.3, 659.3, 784, 1046.5].forEach((f, k) => pad(f, 2.8, 0.07, 0.03 * k)); [1046, 1318, 1568, 2093].forEach((f, k) => tone('triangle', f, f, 0.6, 0.06, 0.15 + k * 0.09)); break;
    case 'firework': noise(0.22, 0.3, 900 + (i % 3) * 300); tone('triangle', 1568 + (i % 4) * 130, 1046, 0.2, 0.04, 0.04); break;
  }
}

/** the chord of each affinity (Hz, low to high) */
const EG_CHORD: Record<EgElement, number[]> = {
  Fuego: [146.8, 220, 293.7, 370, 440, 587.3], // D major, open fifths: power
  Aire: [261.6, 329.6, 370, 493.9, 659.3, 740], // C lydian (C E F# B): floating, bright
  'Montaña': [110, 164.8, 220, 261.6, 329.6, 440], // A minor, low: heavy
  Bosque: [196, 246.9, 293.7, 440, 493.9, 587.3], // G add9: warm
};

let lastAwaken = 0;
/** the awakening sound of a spirit: `first` unlocking it, `up` a new level, `omega` reaching Ω */
export function egAwaken(element: EgElement, kind: 'first' | 'up' | 'omega') {
  const now = performance.now();
  if (now - lastAwaken < 400) return;
  lastAwaken = now;
  const chord = EG_CHORD[element] ?? EG_CHORD.Fuego, oct = kind === 'omega' ? 2 : 1, build = kind === 'up' ? 0.35 : 0.9;
  // 1. the build: a low drone rising and a noise riser
  tone('sine', chord[0] / 2, chord[0], build, 0.22);
  sweepNoise(build, 0.35, 300, 4000, 0, 1.4);
  // 2. the impact
  const hit = build;
  sweepNoise(0.5, 0.45, 900, 150, hit, 0.6, false);
  tone('sine', 90, 32, 0.7, 0.45, hit);
  sweepNoise(0.6, 0.35, 5000, 800, hit, 0.6, false);
  // 3. the fanfare: the chord held, then the bells climbing it
  const hold = kind === 'up' ? 1.0 : kind === 'omega' ? 2.4 : 1.8;
  chord.forEach((f, i) => pad(f * oct, hold, i < 2 ? 0.16 : 0.1, hit + 0.02 + i * 0.025, i < 2 ? 'sawtooth' : 'triangle', 0.05));
  chord.slice(2).concat([chord[2] * 2, chord[3] * 2]).forEach((f, i) => tone('sine', f * oct, f * oct * 1.005, 0.6, 0.12, hit + 0.15 + i * 0.09));
  if (kind === 'omega') [1, 1.5, 2].forEach((m, i) => pad(chord[0] * 4 * m, 1.6, 0.06, hit + 0.9 + i * 0.15, 'sine'));
  // 4. the element's own texture
  const tx = hit + 0.1;
  if (element === 'Fuego') {
    for (let i = 0; i < 14; i++) sweepNoise(0.05, 0.25, 2500 + Math.random() * 2000, 1500, tx + Math.random() * hold * 0.8, 3, false); // crackles
    sweepNoise(hold, 0.2, 200, 1200, tx, 0.8); // the roar of the flames
  } else if (element === 'Aire') {
    sweepNoise(hold * 0.9, 0.3, 600, 3200, tx, 2.5); // a gust
    [1318.5, 1760, 1975.5, 2637].forEach((f, i) => tone('sine', f, f, 0.35, 0.07, tx + 0.2 + i * 0.12)); // high chimes
  } else if (element === 'Montaña') {
    sweepNoise(hold, 0.4, 120, 60, tx, 0.7, false); // the rumble of the earth
    for (let i = 0; i < 4; i++) tone('sine', 75, 38, 0.4, 0.4, tx + i * 0.22); // war drums
  } else {
    [587.3, 740, 880, 1174.7, 987.8].forEach((f, i) => tone('sine', f, f, 0.5, 0.08, tx + 0.15 + i * 0.13)); // chimes
    for (let i = 0; i < 3; i++) { tone('triangle', 2200, 3000, 0.06, 0.05, tx + 0.5 + i * 0.25); tone('triangle', 2600, 3400, 0.05, 0.04, tx + 0.58 + i * 0.25); } // birds
  }
}
