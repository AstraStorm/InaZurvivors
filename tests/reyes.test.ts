/** Navidad y Reyes: the catalogue (bases, inherited moves, portraits, talents, Jude Relojero), the Kings' gift and every move
 *  in a run (game/reyesEngine.ts against a stub arena: talents once, the Kings' chest, Cabalgata de Oriente and Jude's clock). */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Math: { Angle: { Wrap: (a: number) => Math.atan2(Math.sin(a), Math.cos(a)) } } } }));
vi.mock('../src/game/sfx', () => ({ sfx: () => {} }));
vi.mock('../src/game/fxNavidad', () => ({ giftPickup: () => {}, play: () => {} }));
vi.mock('../src/game/fxReyes', () => new Proxy({ REYES_AIR: 0 }, { get: (t, k) => (k in t ? (t as Record<string | symbol, unknown>)[k] : k === 'then' ? undefined : () => {}), has: () => true }));

import { BALTASAR, CHIME, GASPAR, INHERITED, KINGS, MELCHOR, REYES_BASE, REYES_COACH, REYES_EXCLUSIVE, REYES_PLAYERS, RN, RT, RTAL } from '../src/systems/reyes';
import { REYES_GIFT, claimReyesGift, reyesGiftClaimed, reyesHidden } from '../src/systems/reyesGift';
import { NAVIDAD_REVEAL } from '../src/systems/navidad';
import { TALENTS, talentText } from '../src/systems/talents';
import { COACH_BY_ID, coachRun, coachesOfMachine, passiveText, rewardCoachesDue } from '../src/data/coaches';
import { sameCharacter } from '../src/systems/identity';
import { bannerPool } from '../src/systems/banners';
import { ReyesEngine, type ReyesHost } from '../src/game/reyesEngine';
import type { XEnemy, XMember } from '../src/game/navidadEngine';
import type { RosterEntry } from '../src/data/manifest';
import { newSave } from '../src/systems/save';
const defaultSave = () => newSave([], null);

const m = JSON.parse(readFileSync('public/generated/manifest.json', 'utf-8')) as { roster: RosterEntry[]; coaches: { id: string; texture: string }[] };
const by = new Map(m.roster.map((p) => [p.id, p]));
const mugs = JSON.parse(readFileSync('public/generated/mugshots.json', 'utf-8')).frames as Record<string, unknown>;

describe('Navidad y Reyes: the footballers', () => {
  it('five footballers of their own next to their bases, with the base body, head, stats and position', () => {
    expect(REYES_PLAYERS).toEqual([900710, 900711, 900712, 900713, 900714]);
    expect(by.get(REYES_BASE[900710])!.name).toBe('Tom Skipper');
    expect(by.get(REYES_BASE[900711])!.name).toBe('Xavier Foster');
    expect(by.get(REYES_BASE[900712])!.name).toBe('Nathan Swift');
    expect(by.get(REYES_BASE[900713])!.name).toBe('Caleb Stonewall');
    expect(by.get(REYES_BASE[900714])!.name).toBe('Mac Robingo');
    for (const id of REYES_PLAYERS) {
      const p = by.get(id)!, base = by.get(REYES_BASE[id])!;
      expect(p.exclusive).toBe(REYES_EXCLUSIVE);
      expect(p.position).toBe(base.position); // Nathan stays a defender (DF), Caleb MF, the rest FW
      expect(p.stats).toEqual(base.stats);
      expect({ ...p.head, texture: '' }).toEqual({ ...base.head, texture: '' });
      expect(mugs[String(id)]).toBeTruthy();
      expect(sameCharacter(p, base)).toBe(true);
    }
    expect(by.get(MELCHOR)!.position).toBe('DF');
    // the Kings' drawings carry their robes: no kit torso over them
    for (const id of KINGS) expect(by.get(id)!.torso).toBeUndefined();
  });
  it('exactly four abilities: three actives (two of their own, then one REAL inherited move at 30) and one talent', () => {
    for (const id of REYES_PLAYERS) {
      const t = by.get(id)!.techniques;
      expect(t.length).toBe(4);
      expect(t.filter((x) => x.type === 'talento').length).toBe(1);
      expect(t.filter((x) => x.type !== 'talento').length).toBe(3);
      expect(t.map((x) => x.unlockLevel)).toEqual([1, 1, 1, 30]); // run level 5 (cards.ts canLearn): reachable
      const inh = t[3];
      expect(inh.id).toBe(INHERITED[id]);
      expect(m.roster.some((p) => !REYES_PLAYERS.includes(p.id) && p.techniques.some((x) => x.id === inh.id && x.name === inh.name)), String(id)).toBe(true);
      const tal = t.find((x) => x.type === 'talento')!;
      expect(TALENTS[tal.id].name).toBe(tal.name);
      expect(talentText(tal.id, 1).length).toBeGreaterThan(20);
    }
    // the inherited ones: the base's own move, except Tom (only shots): a real dribble that forwards use (Mahrsa, Billy Lingsoo)
    expect(by.get(101718)!.techniques.some((x) => x.id === 30085)).toBe(false);
    expect(m.roster.some((p) => p.position === 'FW' && !REYES_PLAYERS.includes(p.id) && p.techniques.some((x) => x.id === 30085))).toBe(true);
    for (const id of [900711, 900712, 900713, 900714]) expect(by.get(REYES_BASE[id])!.techniques.some((x) => x.id === INHERITED[id])).toBe(true);
    expect(by.get(900712)!.techniques[3].type).toBe('defensa'); // Nathan: a defensive block
    expect(by.get(900711)!.techniques[3].type).toBe('tiro');
    expect(by.get(900714)!.techniques[3].type).toBe('tiro');
  });
  it('stay out of every machine; each King appears on his day, Tom and Xavier with the second season', () => {
    const roster = [...by.values()];
    for (const b of ['evento', 'ff', 'alius', 'ffi', 'go', 'chrono', 'galaxy', 'ares', 'orion', 'fichatron'] as const)
      expect(bannerPool(roster, b).some((p) => p.exclusive === REYES_EXCLUSIVE), b).toBe(false);
    expect(reyesHidden(MELCHOR, Date.parse('2027-01-05T00:00:00+01:00') - 1)).toBe(true);
    expect(reyesHidden(MELCHOR, Date.parse('2027-01-05T00:00:00+01:00'))).toBe(false);
    expect(reyesHidden(GASPAR, Date.parse('2027-01-05T12:00:00+01:00'))).toBe(true);
    expect(reyesHidden(BALTASAR, Date.parse('2027-01-07T00:00:00+01:00'))).toBe(false);
    expect(reyesHidden(900710, Date.parse(NAVIDAD_REVEAL) - 1)).toBe(true);
    expect(reyesHidden(900711, Date.parse(NAVIDAD_REVEAL))).toBe(false);
  });
  it('rarities (author): Tom and Xavier Legendarios, the Kings Leyendas; Tom Skipper (the base) Épico', () => {
    expect(by.get(900710)!.rarity).toBe('legendario');
    expect(by.get(900711)!.rarity).toBe('legendario');
    for (const id of KINGS) expect(by.get(id)!.rarity).toBe('leyenda');
    expect(by.get(101718)!.rarity).toBe('epico');
  });
  it('Tom and Xavier: ten copies each on the premium row of the second season, on its 20-fichas levels; the server has them', async () => {
    const { SEASONS } = await import('../src/systems/seasonPass');
    const t2 = SEASONS.find((x) => x.id === 'T2')!;
    const lv = (id: number) => t2.premium.map((r, i) => (r.kind === 'jugador' && r.id === id ? i + 1 : 0)).filter(Boolean);
    expect(lv(900710)).toEqual([3, 13, 23, 33, 43, 53, 63, 73, 83, 93]);
    expect(lv(900711)).toEqual([7, 17, 27, 37, 47, 57, 67, 77, 87, 97]);
    expect(t2.normal.some((r) => r.kind === 'jugador' && (r.id === 900710 || r.id === 900711))).toBe(false);
    const sql = readFileSync('supabase/migrations/20261209000000_season_t2_reyes.sql', 'utf-8');
    for (const l of lv(900710)) expect(sql).toContain(`('T2', 'premium', ${l}, '{"kind":"jugador","id":900710}')`);
    for (const l of lv(900711)) expect(sql).toContain(`('T2', 'premium', ${l}, '{"kind":"jugador","id":900711}')`);
    expect(sql).toMatch(/array\[[^\]]*900710, 900711[^\]]*\]/);
  });
  it('Jude Relojero: a bench coach with ONE passive, La duodécima campanada; never from a capsule or as a reward', () => {
    const c = COACH_BY_ID.get(REYES_COACH)!;
    expect(c.passives).toEqual([{ kind: 'campanadas', marks: 12, cut: 0.2 }]);
    expect(passiveText(c.passives[0])).toContain('12');
    expect(coachesOfMachine('ff').some((x) => x.id === REYES_COACH)).toBe(false);
    expect(rewardCoachesDue(() => true, []).some((x) => x.id === REYES_COACH)).toBe(false);
    expect(coachRun(c)?.campanadas).toEqual({ marks: 12, cut: 0.2 });
    expect(m.coaches.find((x) => x.id === REYES_COACH)?.texture).toContain('jude-relojero');
  });
});

describe('Navidad y Reyes: the Kings\' gift, one a day', () => {
  const d6 = Date.parse('2027-01-05T10:00:00+01:00'), d7 = Date.parse('2027-01-06T10:00:00+01:00'), d8 = Date.parse('2027-01-07T10:00:00+01:00');
  it('Melchor on the 5th, Gaspar on the 6th, Baltasar on the 7th; double click, retry and a lost flag never duplicate them', () => {
    const s = defaultSave();
    expect(claimReyesGift(s, d6 - 86_400_000)).toEqual([]); // not before the 5th
    expect(claimReyesGift(s, d6)).toEqual([MELCHOR]);
    expect(claimReyesGift(s, d6)).toEqual([]); // the second click
    expect(reyesGiftClaimed(s)).toBe(false);
    expect(claimReyesGift(s, d7)).toEqual([GASPAR]);
    expect(claimReyesGift(s, d8)).toEqual([BALTASAR]);
    expect(reyesGiftClaimed(s)).toBe(true);
    const snap = JSON.stringify(s.owned);
    delete s.reyesGift; // an older cloud copy without the flag
    expect(claimReyesGift(s, d8)).toEqual([]);
    expect(JSON.stringify(s.owned)).toBe(snap);
    for (const id of KINGS) expect(s.owned[String(id)].copies).toBe(1);
  });
  it('a missed day is not lost: on the 7th the three come together; after the 13th nothing', () => {
    const s = defaultSave();
    expect(claimReyesGift(s, d8).sort()).toEqual([...KINGS].sort());
    const late = defaultSave();
    expect(claimReyesGift(late, Date.parse(REYES_GIFT.to))).toEqual([]);
  });
  it('a King already owned is kept as he is; only the missing ones arrive', () => {
    const s = defaultSave();
    s.owned[String(GASPAR)] = { stars: 2, copies: 4, obtainedAt: 'x' };
    expect(claimReyesGift(s, d8).sort()).toEqual([MELCHOR, BALTASAR].sort());
    expect(s.owned[String(GASPAR)]).toEqual({ stars: 2, copies: 4, obtainedAt: 'x' });
  });
});

// ------------------------------------------------------------- the engine against a stub arena
type E = XEnemy & { name: string };
type M = XMember & { cds: Record<number, number> };
const gfx = (): unknown => new Proxy({}, { get: (_t, k) => (k === 'active' ? true : () => gfx()) });
function arena(members: { id: number; techs: number[] }[], coach = false) {
  let now = 0;
  const enemies: E[] = [], shots: { x: number; y: number; life: number }[] = [], hits: { e: E; dmg: number; by: M | null; secondary: boolean; kx: number; ky: number }[] = [];
  const state = { hp: 50, maxHp: 100, cutAll: 0 };
  const ms: M[] = members.map((x, i) => ({ entry: { id: x.id, techniques: x.techs.map((id) => ({ id, type: 'tiro' })) }, f: { x: 100 + i * 30, y: 100, hop: () => {} }, cds: {} }));
  const host: ReyesHost<E, M> = {
    scene: { add: { graphics: () => gfx() }, time: { delayedCall: (_ms: number, fn: () => void) => fn() }, sys: { isActive: () => true } } as never,
    runTime: () => now, enemies: () => enemies, members: () => ms,
    captain: () => ({ x: ms[0].f.x, y: ms[0].f.y }), forward: () => ({ x: 1, y: 0 }),
    hp: () => state.hp, maxHp: () => state.maxHp, heal: (n) => { state.hp = Math.min(state.maxHp, state.hp + n); },
    hit: (e, dmg, kx, ky, _st, b, secondary) => { hits.push({ e, dmg, by: b, secondary, kx, ky }); e.hp -= dmg; if (e.hp <= 0) e.dead = true; },
    shots: () => shots, techLevel: () => 1,
    recharging: (mm) => Object.entries(mm.cds).filter(([, v]) => v > 0).map(([k, v]) => ({ techId: Number(k), left: v })),
    cut: (mm, id, ms2) => { mm.cds[id] = Math.max(0, (mm.cds[id] ?? 0) - ms2); },
    cutAll: (share) => { state.cutAll++; for (const mm of ms) for (const k in mm.cds) if (mm.cds[k] > 0) mm.cds[k] *= 1 - share; },
    label: () => {}, ring: () => {}, shake: () => {},
  };
  const x = new ReyesEngine<E, M>(host, coach ? coachRun(COACH_BY_ID.get(REYES_COACH))!.campanadas! : null);
  const enemy = (px: number, py: number, o: Partial<E> = {}): E => { const e: E = { name: `e${enemies.length}`, pos: { x: px, y: py }, hp: 1e6, kind: 'normal', dead: false, radius: 8, slowUntil: -1, knockX: 0, knockY: 0, ...o }; enemies.push(e); return e; };
  const run = (sec: number) => { for (let t = 0; t < sec; t += 0.016) { now += 0.016; x.tick(16); } };
  return { x, ms, enemy, run, hits, shots, state, at: () => now };
}
const S = { damage: 20, speed: 260, radius: 30, knockback: 40 };
const TOM = { id: 900710, techs: [RT.tronc, RT.cagaTio, RTAL.ultimRegal] };

describe('Navidad y Reyes: the moves in a run', () => {
  it('Tom: the Tió stops the first rivals and sets them aside; each distinct one ties ONE ribbon (max 3); its present heals by ribbons', () => {
    const a = arena([TOM]);
    const es = [0, 1, 2, 3].map((i) => a.enemy(134, 106 + i * 0.5));
    a.x.cast(a.ms[0], RT.tronc, S, 1, 2000, 100, 100);
    a.run(0.5);
    expect(a.x.procs.lazada).toBe(3); // four bumped, three ribbons, never twice the same rival
    expect(es.some((e) => e.knockY !== 0)).toBe(true);
    a.run(1); // the same rivals keep bumping: still three
    expect(a.x.procs.lazada).toBe(3);
    for (const e of es) e.pos.x = 600; // out of the way
    a.run(RN.troncSec(1));
    expect(a.x.procs.regal).toBe(1);
    a.ms[0].f.x = 134; a.ms[0].f.y = 100; // the captain walks onto the present
    a.run(0.1);
    expect(a.x.procs.regalo).toBe(1);
    expect(a.state.hp).toBeCloseTo(50 + 100 * RN.ribbonHeal(1) * 3, 5);
  });
  it('Tom: ¡Caga, Tió! comes out of his trunk when it is in reach; without one a short-lived Tió that heals nothing', () => {
    const a = arena([TOM]);
    a.enemy(220, 110);
    a.x.cast(a.ms[0], RT.tronc, S, 1, 2000, 100, 100);
    a.x.cast(a.ms[0], RT.cagaTio, S, 1, 1800, 100, 90);
    expect(a.x.procs.cagaTronco).toBe(1);
    a.run(0.8);
    expect(a.hits.some((h) => h.kx > 100)).toBe(true); // the packets push hard
    const b = arena([TOM]);
    b.enemy(220, 110);
    b.x.cast(b.ms[0], RT.cagaTio, S, 1, 1800, 100, 90);
    b.run(4);
    expect(b.x.procs.cagaTronco).toBeUndefined();
    expect(b.x.procs.regal).toBeUndefined();
  });
  it('Xavier: roots hold a group and leave a flower; the comet crossing it fires five petals; one bud a comet (Segunda floración)', () => {
    const a = arena([{ id: 900711, techs: [RT.cometa, RT.raiz, RTAL.floracion] }]);
    const held = a.enemy(160, 112);
    a.x.cast(a.ms[0], RT.raiz, S, 1, 2000, 100, 100);
    expect(held.webUntil).toBeGreaterThan(a.at());
    expect(a.x.state().flowers).toBe(1);
    held.pos.x = 220; held.webUntil = 0; // the flower stays at 160,112: a rival behind it, in line
    const weak = [0, 1, 2, 3, 4].map((i) => a.enemy(160 + Math.cos(i * 1.26) * 30, 106 + Math.sin(i * 1.26) * 30, { hp: 1 }));
    a.x.cast(a.ms[0], RT.cometa, S, 1, 1500, 100, 100);
    a.run(1.6);
    expect(a.x.procs.flor).toBe(1);
    expect(a.hits.filter((h) => h.secondary).length).toBeGreaterThan(0);
    expect(weak.filter((e) => e.dead).length).toBeGreaterThan(1);
    expect(a.x.procs.capullo).toBe(1); // several petal kills, one bud
    a.run(1);
    expect(a.x.procs.floracion).toBe(1);
    expect(a.x.state().flowers).toBe(1);
  });
  it('Xavier: at most three flowers of his on the pitch', () => {
    const a = arena([{ id: 900711, techs: [RT.raiz] }]);
    a.enemy(160, 112);
    for (let i = 0; i < 5; i++) a.x.cast(a.ms[0], RT.raiz, S, 1, 2000, 100, 100);
    expect(a.x.state().flowers).toBe(RN.flowerMax);
  });
  it('Nathan: Guardia de la corona cuts ONE rival ball or pushes ONE rival, then it is spent', () => {
    const a = arena([{ id: MELCHOR, techs: [RT.guardia, RT.cabalgata, RTAL.pasoRey] }]);
    expect(a.x.cast(a.ms[0], RT.guardia, S, 1, 2000, 100, 100)).toBeNull(); // nothing coming: no cast
    a.shots.push({ x: 130, y: 92, life: 1 }, { x: 128, y: 95, life: 1 });
    expect(a.x.cast(a.ms[0], RT.guardia, S, 1, 2000, 100, 100)).toBe(2000);
    a.run(0.1);
    expect(a.shots.filter((b) => b.life <= 0).length).toBe(1);
    expect(a.x.procs.corta).toBe(1);
    const b = arena([{ id: MELCHOR, techs: [RT.guardia] }]);
    const e = b.enemy(118, 102);
    b.x.cast(b.ms[0], RT.guardia, S, 1, 2000, 100, 100);
    b.run(0.1);
    expect(b.x.procs.aparta).toBe(1);
    expect(b.hits.length).toBe(1);
    expect(b.hits[0].kx).toBeGreaterThan(0);
    void e;
  });
  it('Nathan: the golden lane speeds up the captain and hurts nobody; run end to end, Paso de rey shields once (also when Nathan is captain)', () => {
    const a = arena([{ id: MELCHOR, techs: [RT.cabalgata, RTAL.pasoRey] }]);
    a.x.cast(a.ms[0], RT.cabalgata, S, 1, 1800, 100, 100);
    a.run(0.05);
    expect(a.x.speedMult()).toBeGreaterThan(1);
    expect(a.hits.length).toBe(0);
    for (let k = 0; k <= 40; k++) { a.ms[0].f.x = 100 + (RN.laneLen(1) * k) / 40; a.run(0.02); } // along the lane (east: no rivals)
    expect(a.x.procs.pasoRey).toBe(1);
    expect(a.x.absorb(3)).toBe(0);
    for (let k = 0; k <= 40; k++) { a.ms[0].f.x = 100 + (RN.laneLen(1) * k) / 40; a.run(0.02); }
    expect(a.x.procs.pasoRey).toBe(1); // one charge a lane
  });
  it('Caleb: the censer leaves a cloud that slows; the first rival out is crowned and the next allied hit consumes it', () => {
    const a = arena([{ id: GASPAR, techs: [RT.incensario, RT.asistencia, RTAL.juegoSucio] }]);
    const e1 = a.enemy(170, 112), e2 = a.enemy(172, 114);
    a.x.cast(a.ms[0], RT.incensario, S, 1, 2000, 100, 100);
    a.run(0.6);
    expect(a.x.state().clouds).toBe(1);
    expect(e1.slowUntil).toBeGreaterThan(a.at());
    e1.pos.x = 400; e2.pos.x = 420; // both walk out: one crown
    a.run(0.1);
    expect(a.x.procs.marca).toBe(1);
    expect(a.x.state().crowns).toBe(1);
    expect(a.x.crownHit(e2, 10)).toBe(10);
    expect(a.x.crownHit(e1, 10)).toBeCloseTo(10 * (1 + RN.crooked(1)));
    expect(a.x.crownHit(e1, 10)).toBe(10); // consumed
  });
  it('Caleb: the pass gives the receiver a head start; through the cloud it drags it to him; alone, a wall pass on another of his actives', () => {
    const a = arena([{ id: GASPAR, techs: [RT.incensario, RT.asistencia] }, { id: 1, techs: [] }]);
    a.ms[1].f.x = 220; a.ms[1].cds[555] = 4000;
    a.enemy(160, 112);
    a.x.cast(a.ms[0], RT.incensario, S, 1, 2000, 100, 100);
    a.run(0.6);
    a.x.cast(a.ms[0], RT.asistencia, S, 1, 2000, 100, 100);
    a.run(1.2);
    expect(a.x.procs.asistencia).toBe(1);
    expect(a.ms[1].cds[555]).toBe(4000 - RN.assist(1));
    expect(a.x.procs.arrastra).toBe(1);
    const b = arena([{ id: GASPAR, techs: [RT.incensario, RT.asistencia] }]);
    b.ms[0].cds[RT.incensario] = 3000; b.ms[0].cds[RT.asistencia] = 2000;
    b.x.cast(b.ms[0], RT.asistencia, S, 1, 2000, 100, 100);
    expect(b.x.procs.autopared).toBe(1);
    expect(b.ms[0].cds[RT.incensario]).toBe(3000 - RN.assist(1));
    expect(b.ms[0].cds[RT.asistencia]).toBe(2000);
  });
  it('Robingo: Ginga leaves two drops that slow; Ámbar breaks into three shards, plus one per drop crossed (Ofrenda de mirra), five at most', () => {
    const a = arena([{ id: BALTASAR, techs: [RT.ambar, RT.ginga, RTAL.mirra] }]);
    a.x.cast(a.ms[0], RT.ginga, S, 1, 1800, 100, 100);
    expect(a.x.state().drops).toBe(2);
    expect(a.hits.length).toBe(0);
    const plain = arena([{ id: BALTASAR, techs: [RT.ambar] }]);
    plain.enemy(200, 112);
    plain.x.cast(plain.ms[0], RT.ambar, S, 1, 1500, 100, 100);
    plain.run(1);
    expect(plain.x.hitsBy.esquirla ?? 0).toBeLessThanOrEqual(3);
    expect(plain.x.hitsBy.ambar).toBe(1);
    const b = arena([{ id: BALTASAR, techs: [RT.ambar, RT.ginga, RTAL.mirra] }]);
    b.enemy(260, 88);
    for (let i = 0; i < 3; i++) b.x.cast(b.ms[0], RT.ginga, S, 1, 1800, 120 + i * 40, 88); // drops along the line
    b.x.cast(b.ms[0], RT.ambar, S, 1, 1500, 100, 88);
    b.run(1);
    expect(b.x.procs.mirra).toBeGreaterThan(0);
    expect(b.x.procs.mirra).toBeLessThanOrEqual(RN.shardMax - RN.shards);
  });
});

describe('Navidad y Reyes: the Kings\' chest and Cabalgata de Oriente', () => {
  const KINGS3 = [{ id: MELCHOR, techs: [RT.guardia] }, { id: GASPAR, techs: [RT.incensario] }, { id: BALTASAR, techs: [RT.ambar] }];
  it('needs the three Kings on the pitch: two Kings and a base fill nothing', () => {
    const a = arena([KINGS3[0], KINGS3[1], { id: REYES_BASE[BALTASAR], techs: [] }]);
    for (const mm of a.ms) a.x.onCast(mm, 'tiro');
    expect(a.x.hud().chest).toBeNull();
    expect(a.x.wantsCombined(a.ms[2], 'tiro')).toBe(false);
  });
  it('each King lights his own offering once; the shot that lights the third ends normally; the NEXT Baltasar shot is the play', () => {
    const a = arena(KINGS3);
    a.x.onCast(a.ms[0], 'defensa'); a.x.onCast(a.ms[0], 'defensa'); // repeating with Melchor doesn't cover anyone else
    expect(a.x.hud().chest!.lit).toEqual([true, false, false]);
    expect(a.x.wantsCombined(a.ms[2], 'tiro')).toBe(false);
    a.x.onCast(a.ms[1], 'defensa');
    expect(a.x.wantsCombined(a.ms[2], 'tiro')).toBe(false); // this very shot completes the chest: it ends normally
    a.x.onCast(a.ms[2], 'tiro');
    expect(a.x.hud().chest).toEqual({ lit: [true, true, true], ready: true });
    expect(a.x.wantsCombined(a.ms[2], 'regate')).toBe(false); // only a shot
    expect(a.x.wantsCombined(a.ms[0], 'tiro')).toBe(false); // only Baltasar's
    expect(a.x.wantsCombined(a.ms[2], 'tiro')).toBe(true);
  });
  it('one launch: consumes the chest once, three touches, the volley carries the main damage; touches and shards light nothing', () => {
    const a = arena(KINGS3, true);
    for (const mm of a.ms) a.x.onCast(mm, 'tiro');
    const marks = a.x.state().marks;
    const target = a.enemy(260, 112);
    expect(a.x.combined(a.ms[2], S, 1, 1500)).toBe(1500); // the replaced shot's own cooldown
    a.x.onCast(a.ms[2], 'tiro'); // the arena reports the one launch
    expect(a.x.state().chest).toEqual([]);
    expect(a.x.state().marks).toBe(marks + 1); // ONE mark for the whole play
    a.run(1.8);
    expect(a.x.procs.cabalgata).toBe(1);
    const main = a.hits.filter((h) => h.e === target && !h.secondary);
    expect(main.length).toBe(1);
    expect(main[0].dmg).toBe(S.damage * RN.volley);
    expect(a.x.state().chest).toEqual([]); // nothing refilled it
    expect(a.x.state().marks).toBe(marks + 1);
  });
  it('a broken trio clears the chest', () => {
    const a = arena(KINGS3);
    a.x.onCast(a.ms[0], 'tiro'); a.x.onCast(a.ms[1], 'tiro');
    a.ms.pop();
    a.run(0.05);
    expect(a.x.state().chest).toEqual([]);
  });
});

describe('Navidad y Reyes: Jude Relojero, La duodécima campanada', () => {
  it('the eleventh cast leaves 11; the twelfth cuts 20 % of every cooldown still running exactly once and goes back to 0', () => {
    const a = arena([TOM, { id: 2, techs: [] }], true);
    a.ms[0].cds[1] = 1000; a.ms[1].cds[2] = 500; a.ms[1].cds[3] = 0;
    for (let i = 0; i < 11; i++) a.x.onCast(a.ms[i % 2], 'tiro');
    expect(a.x.state().marks).toBe(11);
    expect(a.x.hud().clock).toMatchObject({ marks: 11, max: CHIME.marks });
    expect(a.state.cutAll).toBe(0);
    a.x.onCast(a.ms[0], 'tiro');
    expect(a.state.cutAll).toBe(1);
    expect(a.x.state().marks).toBe(0);
    expect(a.ms[0].cds[1]).toBe(800);
    expect(a.ms[1].cds[2]).toBe(400);
    expect(a.ms[1].cds[3]).toBe(0); // not recharging: untouched
    expect(a.x.procs.campanada).toBe(1);
  });
  it('secondary hits are no casts; combined techniques count one; without Jude there is no clock', () => {
    const a = arena([{ id: BALTASAR, techs: [RT.ambar, RT.ginga, RTAL.mirra] }], true);
    a.enemy(200, 112);
    a.x.cast(a.ms[0], RT.ambar, S, 1, 1500, 100, 100);
    a.run(1);
    expect(a.x.state().marks).toBe(0); // the engine never counts by itself: the arena reports the launch
    a.x.onTeamCast();
    expect(a.x.state().marks).toBe(1);
    const b = arena([TOM]);
    b.x.onCast(b.ms[0], 'tiro');
    expect(b.x.hud().clock).toBeNull();
  });
});
