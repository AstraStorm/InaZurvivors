/** Temporada 2: the Christmas footballers (catalogue, bases, portraits, talents, Hillman Santa Claus) and their moves in a run
 *  (game/navidadEngine.ts against a stub arena: every talent, the shared shield, the sack and the secondary shots). */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Math: { Angle: { Wrap: (a: number) => Math.atan2(Math.sin(a), Math.cos(a)) } } } }));
vi.mock('../src/game/sfx', () => ({ sfx: () => {} }));
vi.mock('../src/game/fxNavidad', () => {
  const noop = () => {};
  return { XMAS_AIR: 0, cinnamonBreath: noop, drawDecoy: noop, drawGift: noop, drawMantle: noop, drawSack: noop, drawShot: noop, drawTape: noop, drawTrail: noop,
    freezeCrystal: noop, giftPickup: noop, grinchPuff: noop, rudolphNose: noop, soldierMarch: noop, xmasBlast: noop };
});

import { NAVIDAD_BASE, NAVIDAD_COACH, NAVIDAD_EXCLUSIVE, NAVIDAD_PLAYERS, XN, XT, XTAL, navidadHidden, NAVIDAD_REVEAL } from '../src/systems/navidad';
import { TALENTS, talentText } from '../src/systems/talents';
import { COACH_BY_ID, coachRun, coachesOfMachine, rewardCoachesDue } from '../src/data/coaches';
import { sameCharacter } from '../src/systems/identity';
import { bannerPool } from '../src/systems/banners';
import { NavidadEngine, type XEnemy, type XMember, type XmasHost } from '../src/game/navidadEngine';
import type { RosterEntry } from '../src/data/manifest';

const m = JSON.parse(readFileSync('public/generated/manifest.json', 'utf-8')) as { roster: RosterEntry[]; coaches: { id: string; texture: string }[] };
const by = new Map(m.roster.map((p) => [p.id, p]));
const mugs = JSON.parse(readFileSync('public/generated/mugshots.json', 'utf-8')).frames as Record<string, unknown>;
const ports = JSON.parse(readFileSync('public/generated/portraits.json', 'utf-8')).frames as Record<string, unknown>;

describe('Temporada 2: the drawn banners and frames in the pass', () => {
  it('raro and épico on the free row, legendario and leyenda on the premium one; all of them drawn', async () => {
    const { season2Draft } = await import('../src/systems/seasonPass');
    const { PENNANT_BY_ID } = await import('../src/data/pennants');
    const { PN_RASTER_NAVIDAD } = await import('../src/ui/pennantRasterNavidad');
    const d = season2Draft();
    const rar = (row: typeof d.normal) => row.filter((r) => r.kind === 'banner' || r.kind === 'marco').map((r) => PENNANT_BY_ID.get((r as { id: string }).id)!.rarity);
    expect(rar(d.normal).sort()).toEqual(['epico', 'epico', 'raro', 'raro']);
    expect(rar(d.premium).sort()).toEqual(['legendario', 'legendario', 'leyenda', 'leyenda']);
    expect(d.normal.length).toBe(125); expect(d.premium.length).toBe(125);
    for (const id of ['pase-cagatio', 'pase-nochebuena', 'pase-campanas', 'pase-estrella']) expect((PN_RASTER_NAVIDAD.banners as Record<string, unknown>)[id], id).toBeTruthy();
    for (const id of ['marco-cagatio', 'marco-nochebuena', 'marco-campanas', 'marco-estrella']) expect((PN_RASTER_NAVIDAD.frames as Record<string, unknown>)[id], id).toBeTruthy();
  });
  it('Clear is the only footballer of the free row; the other five are on the premium one', async () => {
    const { season2Draft } = await import('../src/systems/seasonPass');
    const d = season2Draft();
    const who = (row: typeof d.normal) => [...new Set(row.filter((r) => r.kind === 'jugador').map((r) => (r as { id: number }).id))].sort();
    expect(who(d.normal)).toEqual([900702]);
    expect(who(d.premium)).toEqual([900700, 900701, 900703, 900704, 900705, 900710, 900711]); // Navidad y Reyes: Tom and Xavier too (tests/reyes.test.ts)
    expect(d.premium[0]).toEqual({ kind: 'jugador', id: 900701 });
    expect(d.premium[99]).toEqual({ kind: 'jugador', id: 900700 });
    const copies = (row: typeof d.normal, id: number) => row.filter((r) => r.kind === 'jugador' && r.id === id).length;
    expect(copies(d.premium, 900700)).toBe(6); // like Super Zanark: level 100 and 105-125
    for (const id of [900703, 900704, 900705]) expect(copies(d.premium, id)).toBe(10);
    expect(copies(d.premium, 900701)).toBe(11);
    expect(copies(d.normal, 900702)).toBe(5);
  });
});

describe('Temporada 2: active from the end of T1, the server with the same table', () => {
  it('starts when T1 ends and the migration stores every reward of the game', async () => {
    const { SEASONS, seasonEnd, seasonStart } = await import('../src/systems/seasonPass');
    const t2 = SEASONS.find((x) => x.id === 'T2')!;
    expect(seasonStart(t2)).toBe(seasonEnd(SEASONS[0]));
    expect(seasonStart(t2)).toBe(Date.parse(NAVIDAD_REVEAL)); // the Christmas ones appear with it
    const sql = readFileSync('supabase/migrations/20261207000000_season_t2.sql', 'utf-8');
    const later = readFileSync('supabase/migrations/20261209000000_season_t2_reyes.sql', 'utf-8'); // Navidad y Reyes: the rows it rewrites
    for (const track of ['normal', 'premium'] as const) t2[track].forEach((r, i) => { const row = `('T2', '${track}', ${i + 1}, '${JSON.stringify(r)}')`; expect(sql.includes(row) || later.includes(row), `${track} ${i + 1}`).toBe(true); });
    for (const id of NAVIDAD_PLAYERS) expect(sql).toContain(String(id));
  });
});

describe('Temporada 2: the Christmas footballers', () => {
  it('are six footballers of their own next to their bases, with the base body, head size, torso and stats', () => {
    expect(NAVIDAD_PLAYERS).toEqual([900700, 900701, 900702, 900703, 900704, 900705]);
    expect(NAVIDAD_BASE[900700]).toBe(900301); // author: the Shawn WITHOUT scarf
    for (const id of NAVIDAD_PLAYERS) {
      const p = by.get(id)!, base = by.get(NAVIDAD_BASE[id])!;
      expect(p, String(id)).toBeTruthy();
      expect(base, String(id)).toBeTruthy();
      expect(p.exclusive).toBe(NAVIDAD_EXCLUSIVE);
      expect(p.rarity).toBe(id === 900700 ? 'leyenda' : 'legendario'); // author
      expect(p.stats).toEqual(base.stats);
      expect(p.torso).toEqual(base.torso);
      expect(p.position).toBe(base.position);
      expect({ ...p.head, texture: '' }).toEqual({ ...base.head, texture: '' });
      expect(p.head.texture).toBe(`generated/heads/${id}.png`);
      expect(mugs[String(id)]).toBeTruthy(); // collection, cards, team, HUD read these two
      expect(ports[String(id)]).toBeTruthy();
      expect(sameCharacter(p, base)).toBe(true); // never both on the team
    }
  });
  it('start with two Christmas moves and a talent, then one of the base', () => {
    for (const id of NAVIDAD_PLAYERS) {
      const t = by.get(id)!.techniques;
      expect(t.slice(0, 3).map((x) => x.unlockLevel)).toEqual([1, 1, 1]);
      expect(t.filter((x) => x.id >= 990101 && x.id <= 990112 && x.type !== 'talento').length).toBe(2);
      const tal = t.find((x) => x.type === 'talento')!;
      expect(TALENTS[tal.id].name).toBe(tal.name);
      expect(talentText(tal.id, 1).length).toBeGreaterThan(20);
      expect(by.get(NAVIDAD_BASE[id])!.techniques.some((b) => b.id === t[3].id)).toBe(true);
    }
  });
  it('stay out of every machine and hidden until the second season unless owned', () => {
    const roster = [...by.values()];
    for (const b of ['evento', 'ff', 'alius', 'ffi', 'go', 'chrono', 'galaxy', 'ares', 'orion', 'fichatron'] as const)
      expect(bannerPool(roster, b).some((p) => p.exclusive === NAVIDAD_EXCLUSIVE), b).toBe(false);
    expect(navidadHidden(Date.parse(NAVIDAD_REVEAL) - 1)).toBe(true);
    expect(navidadHidden(Date.parse(NAVIDAD_REVEAL))).toBe(false);
  });
  it('Hillman Santa Claus: a coach of his own for owning the six, never from a capsule', () => {
    const c = COACH_BY_ID.get(NAVIDAD_COACH)!;
    expect(c.name).toBe('Hillman Santa Claus');
    expect(coachesOfMachine('ff').some((x) => x.id === NAVIDAD_COACH)).toBe(false);
    expect(rewardCoachesDue((id) => NAVIDAD_PLAYERS.includes(id), []).map((x) => x.id)).toEqual([NAVIDAD_COACH]);
    expect(coachRun(c)?.navidad?.sackEvery).toBeGreaterThan(0);
    expect(m.coaches.find((x) => x.id === NAVIDAD_COACH)?.texture).toContain('hillman-navidad');
  });
});

// ------------------------------------------------------------- the engine against a stub arena
type E = XEnemy & { name: string };
type M = XMember;
const gfx = (): unknown => new Proxy({}, { get: (_t, k) => (k === 'active' ? true : () => gfx()) });
function arena(members: number[][], coach = false) {
  let now = 0;
  const enemies: E[] = [], shots: { x: number; y: number; life: number }[] = [], hits: { e: E; dmg: number; by: M | null; secondary: boolean }[] = [];
  const state = { hp: 100, maxHp: 100 };
  const ms: M[] = members.map((techs, i) => ({ entry: { id: 900700 + i, techniques: techs.map((id) => ({ id, type: 'tiro' })) }, f: { x: 100, y: 100, hop: () => {} } }));
  const host: XmasHost<E, M> = {
    scene: { add: { graphics: () => gfx() }, time: { delayedCall: (_ms: number, fn: () => void) => fn() }, sys: { isActive: () => true } } as never,
    runTime: () => now, enemies: () => enemies, members: () => ms,
    captain: () => ({ x: 100, y: 100 }), forward: () => ({ x: 1, y: 0 }),
    hp: () => state.hp, maxHp: () => state.maxHp, heal: (n) => { state.hp = Math.min(state.maxHp, state.hp + n); },
    hit: (e, dmg, _kx, _ky, _st, b, secondary) => { hits.push({ e, dmg, by: b, secondary }); e.hp -= dmg; if (e.hp <= 0) e.dead = true; },
    shots: () => shots, techLevel: () => 1, basic: () => 10,
    label: () => {}, ring: () => {}, shake: () => {},
  };
  const coachCfg = coach ? coachRun(COACH_BY_ID.get(NAVIDAD_COACH))!.navidad! : null;
  const x = new NavidadEngine<E, M>(host, coachCfg);
  const enemy = (px: number, py: number, o: Partial<E> = {}): E => { const e: E = { name: `e${enemies.length}`, pos: { x: px, y: py }, hp: 1e6, kind: 'normal', dead: false, radius: 8, slowUntil: -1, knockX: 0, knockY: 0, ...o }; enemies.push(e); return e; };
  const run = (sec: number) => { for (let t = 0; t < sec; t += 0.016) { now += 0.016; x.tick(16); } };
  return { x, ms, enemy, run, hits, shots, state, at: () => now };
}
const S = { damage: 20, speed: 260, radius: 30, knockback: 40 };

describe('Temporada 2: the Christmas moves in a run', () => {
  it('Shawn: the comet pierces a line; Nariz guía only on a slowed rival, once, and its stars never set it off again', () => {
    const a = arena([[XT.cometa, XTAL.nariz]]);
    const e1 = a.enemy(140, 112), e2 = a.enemy(170, 112, { slowUntil: 99 }), e3 = a.enemy(200, 112, { slowUntil: 99 });
    expect(a.x.cast(a.ms[0], XT.cometa, S, 1, 1500, 100, 100)).toBe(1500);
    a.run(1.5);
    expect(a.hits.filter((h) => !h.secondary).map((h) => h.e)).toEqual([e1, e2, e3]); // pierce 2 at level 1: three rivals
    expect(a.x.procs.nariz).toBe(1);
    expect(a.hits.filter((h) => h.secondary).length).toBeLessThanOrEqual(2);
    const b = arena([[XT.cometa]]); // without the talent nothing more comes out
    b.enemy(140, 112, { slowUntil: 99 });
    b.x.cast(b.ms[0], XT.cometa, S, 1, 1500, 100, 100); b.run(1.5);
    expect(b.x.procs.nariz).toBeUndefined();
  });
  it('Shawn: Zancada de Rodolfo slows whoever crosses its trail and hurts nobody', () => {
    const a = arena([[XT.zancada]]);
    const e = a.enemy(150, 100);
    a.x.cast(a.ms[0], XT.zancada, S, 1, 1700, 100, 90); a.run(0.1);
    expect(e.slowUntil).toBeGreaterThan(a.at());
    expect(a.hits.length).toBe(0);
  });
  it('Gazelle: three waltz balls on one rival, the third freezes it; a boss is only slowed', () => {
    const a = arena([[XT.vals, XTAL.compas]]);
    const e = a.enemy(160, 112);
    a.x.cast(a.ms[0], XT.vals, S, 1, 1500, 100, 100); a.run(0.3);
    expect(a.hits.filter((h) => h.e === e).length).toBe(3);
    expect(a.x.procs.compas).toBe(1);
    expect(e.webUntil).toBeGreaterThan(a.at()); // held for XN.compasFreeze(1) = 0.8 s from the third hit
    const b = arena([[XT.vals, XTAL.compas]]);
    const boss = b.enemy(160, 112, { kind: 'boss' });
    b.x.cast(b.ms[0], XT.vals, S, 1, 1500, 100, 100); b.run(0.3);
    expect(boss.webUntil).toBeUndefined();
    expect(boss.slowUntil).toBeGreaterThan(b.at());
  });
  it('Gazelle: Marcha de plomo pushes rivals towards the corridor', () => {
    const a = arena([[XT.marcha]]);
    a.enemy(130, 112); // the closest rival sets the march's axis: due east
    const e = a.enemy(160, 145); // ~30 px below the axis: pushed up into the corridor
    a.x.cast(a.ms[0], XT.marcha, S, 1, 2800, 100, 100);
    expect(e.knockY).toBeLessThan(0);
    expect(e.slowUntil).toBeGreaterThan(a.at());
  });
  it('Clear: Manto shields the shared health, renewed but never stacked; the gift heals, or shields at full health', () => {
    const a = arena([[XT.manto, XT.regalos, XTAL.reservado]]);
    a.x.cast(a.ms[0], XT.manto, S, 1, 2800, 100, 100);
    a.x.cast(a.ms[0], XT.manto, S, 1, 2800, 100, 100);
    expect(a.x.absorb(5)).toBe(0); // 6 shield, not 12
    expect(a.x.absorb(5)).toBe(4);
    a.state.hp = 50;
    a.enemy(112, 112);
    a.x.cast(a.ms[0], XT.regalos, S, 1, 1500, 100, 100); a.run(0.4); // the present lands next to the captain
    a.run(0.1);
    expect(a.state.hp).toBeGreaterThan(50);
    a.state.hp = 100;
    a.x.cast(a.ms[0], XT.regalos, S, 1, 1500, 100, 100); a.run(0.5);
    expect(a.x.procs.reservado).toBe(1);
    expect(a.x.shieldShare()).toBeGreaterThan(0);
  });
  it('Shadow: the decoy lures (not bosses), hurts nobody; Aguafiestas when the coal lands on it', () => {
    const a = arena([[XT.robo, XT.carbon, XTAL.aguafiestas]]);
    const e = a.enemy(170, 112), boss = a.enemy(150, 100, { kind: 'boss' });
    a.x.cast(a.ms[0], XT.robo, S, 1, 1700, 100, 100);
    expect(a.x.lure(e)).toBeTruthy();
    expect(a.x.lure(boss)).toBeNull();
    expect(a.hits.length).toBe(0);
    e.pos = { x: 104, y: 112 }; boss.dead = true; // the lured rival reached the star
    a.x.cast(a.ms[0], XT.carbon, S, 1, 1500, 100, 100); a.run(0.6);
    expect(a.x.procs.aguafiestas).toBe(1);
    expect(a.x.lure(e)).toBeNull(); // the star is gone
  });
  it('Scotty: the tape holds the first rival; one extra bounce on a held rival, never more', () => {
    const a = arena([[XT.cinta, XT.rebote, XTAL.yoNo]]);
    const e1 = a.enemy(150, 112);
    a.x.cast(a.ms[0], XT.cinta, S, 1, 2800, 100, 100);
    e1.pos = { x: 127, y: 105 }; // walks onto the tape
    a.run(0.05);
    expect(e1.webUntil).toBeGreaterThan(a.at());
    a.enemy(200, 112); a.enemy(240, 112); a.enemy(280, 112); a.enemy(320, 112);
    const before = a.hits.length;
    a.x.cast(a.ms[0], XT.rebote, S, 1, 1500, 100, 100); a.run(2);
    expect(a.x.procs.yoNo).toBe(1);
    expect(a.hits.length - before).toBe(XN.bounces(1) + 2); // first hit + bounces + the extra one
  });
  it('Kevin: the breath sets rivals alight; the fang eats the burn left at once', () => {
    const a = arena([[XT.aliento, XT.colmillo, XTAL.horneado]]);
    const e = a.enemy(150, 112);
    a.x.cast(a.ms[0], XT.aliento, S, 1, 1500, 100, 100);
    a.run(0.5);
    const burned = a.hits.filter((h) => h.secondary).length;
    expect(burned).toBeGreaterThan(0);
    a.x.cast(a.ms[0], XT.colmillo, S, 1, 1500, 100, 100); a.run(0.5);
    expect(a.x.procs.horneado).toBe(1);
    const after = a.hits.length;
    a.run(1);
    expect(a.hits.length).toBe(after); // no more burn ticks: consumed
    void e;
  });
  it('Hillman Santa Claus: the sack catches a rival ball once and brings the kick closer; the kick clears round the captain', () => {
    const a = arena([[]], true);
    a.run(2.1); // the first sack
    a.shots.push({ x: 122, y: 92, life: 3 });
    a.x.intercept();
    expect(a.shots[0].life).toBe(0);
    expect(a.x.procs.saco).toBe(1);
    expect(a.x.procs.urgente).toBe(1);
    const e = a.enemy(130, 112);
    a.run(7);
    expect(a.x.procs.saque).toBeGreaterThanOrEqual(1);
    expect(a.hits.some((h) => h.e === e)).toBe(true);
  });
  it('Hillman Santa Claus: Espíritu navideño grows with every Christmas footballer on the pitch', () => {
    const a = arena([[XT.cometa], [XT.vals]], true);
    expect(a.x.damageMult(a.ms[0])).toBeCloseTo(1.12);
    expect(arena([[XT.cometa]]).x.damageMult(a.ms[0])).toBe(1);
  });
});
