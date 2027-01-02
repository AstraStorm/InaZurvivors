import { describe, expect, it, vi } from 'vitest';
import { ROGUE_BOXES, ROGUE_GOODS, ROGUE_CHARS, ROGUE_MATCHES, ROGUE_PRICES, ROGUE_SHOP_ORDER, ROGUE_STAGES, rogueMatchSec, roguePaceSec } from '../src/data/rogue';
import { ROGUE_SCENES, SCENE_BY_ID } from '../src/data/rogueScript';
import { PENNANT_BY_ID } from '../src/data/pennants';
import { existsSync } from 'node:fs';
import { ROGUE_BOSS_UNIT, rogueArena, rogueSetup } from '../src/ui/rogue/setup';
import type { Manifest } from '../src/data/manifest';
import {
  buyGood, goodsLeft, matchOf, matchReward, noteLoss, rogueHelp, takeBoxes,
  buyRogue, grantWin, matchOpen, mergeRogue, newRogue, nextMatch, rogueBalance, rogueBudget, rogueRecovered, rogueSamples, shopState, wonCount,
} from '../src/systems/rogue';

const playAll = () => {
  const r = newRogue(); r.started = true;
  for (const m of ROGUE_MATCHES) { expect(matchOpen(r, m.n)).toBe(true); expect(grantWin(r, m.n, `run-${m.n}`)).not.toBeNull(); }
  return r;
};

describe('Evento Inazuma Rogue: campaña', () => {
  it('15 partidas en 5 capítulos: dos y el jefe', () => {
    expect(ROGUE_MATCHES).toHaveLength(15);
    for (let c = 1; c <= 5; c++) expect(ROGUE_MATCHES.filter((m) => m.chapter === c).map((m) => !!m.boss)).toEqual([false, false, true]);
    expect(ROGUE_MATCHES.filter((m) => m.boss).map((m) => m.n)).toEqual([5, 10, 15, 20, 25]);
    expect(ROGUE_MATCHES.filter((m) => m.boss).map((m) => m.boss)).toEqual(['hatch', 'blasi', 'reef', 'bobby', 'erik']);
  });
  it('cada escena usa un escenario existente y los ids no se repiten', () => {
    expect(new Set(ROGUE_SCENES.map((s) => s.id)).size).toBe(ROGUE_SCENES.length);
    for (const s of ROGUE_SCENES) expect(ROGUE_STAGES[s.stage], s.id).toBeDefined();
    for (const s of ROGUE_SCENES) for (const st of s.steps) if (st.do === 'stage') expect(ROGUE_STAGES[st.stage]).toBeDefined();
  });
  it('todas las escenas «después» de cada partida existen', () => {
    for (const m of ROGUE_MATCHES) expect(SCENE_BY_ID.has(m.after!), m.after).toBe(true);
  });
  it('el progreso abre las partidas de una en una', () => {
    const r = newRogue();
    expect(matchOpen(r, 1)).toBe(false);
    r.started = true;
    expect(matchOpen(r, 1)).toBe(true); expect(matchOpen(r, 4)).toBe(false);
    grantWin(r, 1, 'a');
    expect(matchOpen(r, 4)).toBe(true); expect(nextMatch(r)).toBe(4);
  });
});

describe('Evento Inazuma Rogue: guardados de cuando eran 25 partidas', () => {
  const OLD = { bebida: 60, vendaje: 12, medicina: 3 }, BOSS = { bebida: 170, vendaje: 35, medicina: 9 };
  for (let k = 0; k <= 25; k++) it(`con ${k} ganadas puede seguir, terminar y no cobra menos`, () => {
    const r = newRogue(); r.started = true;
    for (let n = 1; n <= k; n++) { r.wins.push(n); r.grants[`v${n}`] = { m: n, first: true, boss: matchOf(n)?.boss ?? null, at: 1, got: n % 5 ? { ...OLD } : { ...BOSS } }; }
    for (let n = nextMatch(r), i = 0; n && i < 30; n = nextMatch(r), i++) { expect(matchOpen(r, n)).toBe(true); grantWin(r, n, `n${n}`); }
    expect(nextMatch(r)).toBe(0); expect(wonCount(r)).toBe(15);
    if (k < 25) expect(r.done).toBe(true);
    const b = rogueBalance(r), all = rogueBudget().income;
    for (const c of ['bebida', 'vendaje', 'medicina'] as const) expect(b[c]).toBeGreaterThanOrEqual(all[c]);
  });
});

describe('Evento Inazuma Rogue: economía', () => {
  it('las 15 primeras victorias pagan exactamente los diez personajes', () => {
    const b = rogueBudget();
    expect(b.income).toEqual({ bebida: 2050, vendaje: 415, medicina: 105 });
    expect(b.left).toEqual({ bebida: 0, vendaje: 0, medicina: 0 });
    expect(b.samples).toBe(5);
    const r = playAll();
    expect(rogueRecovered(r)).toBe(5);
    expect(rogueSamples(r).sort()).toEqual(['blasi', 'bobby', 'erik', 'hatch', 'reef']);
    const got: number[] = [];
    for (const k of ROGUE_SHOP_ORDER) expect(buyRogue(r, k, (id) => got.push(id))).toEqual({ ok: true });
    // los invitados de Inazuma Rogue (Igno, Volt) aún no están en la tienda
    expect(got.sort()).toEqual(ROGUE_CHARS.filter((c) => c.side !== 'invitado').map((c) => c.id).sort());
    expect(rogueBalance(r)).toEqual({ bebida: 0, vendaje: 0, medicina: 0 });
    expect(rogueSamples(r)).toEqual([]);
  });
  it('la misma partida nunca paga dos veces (recarga, doble clic, repetir escena)', () => {
    const r = newRogue(); r.started = true;
    expect(grantWin(r, 1, 'x')).not.toBeNull();
    expect(grantWin(r, 1, 'x')).toBeNull();
    expect(rogueBalance(r)).toEqual({ bebida: 120, vendaje: 24, medicina: 6 });
    // repetirla con otra partida paga lo de repetida
    grantWin(r, 1, 'y');
    expect(rogueBalance(r)).toEqual({ bebida: 150, vendaje: 30, medicina: 8 });
  });
  it('dos pestañas o la nube se unen sin duplicar nada', () => {
    const a = newRogue(); a.started = true;
    grantWin(a, 1, 'r1');
    const b = structuredClone(a);
    grantWin(a, 4, 'r2');
    grantWin(b, 4, 'r2'); // la misma partida cobrada en las dos copias
    grantWin(b, 7, 'r3');
    const m = mergeRogue(a, b);
    expect(Object.keys(m.grants).sort()).toEqual(['r1', 'r2', 'r3']);
    expect(rogueBalance(m)).toEqual({ bebida: 360, vendaje: 72, medicina: 18 });
  });
  it('comprar es una sola operación: sin recursos o bloqueado no cambia nada; cada uno una vez', () => {
    const r = newRogue(); r.started = true;
    const gave: number[] = [];
    expect(shopState(r, 'julia')).toBe('sin-recursos');
    expect(buyRogue(r, 'julia', (id) => gave.push(id))).toEqual({ ok: false, why: 'sin-recursos' });
    expect(shopState(r, 'hatch')).toBe('bloqueado');
    grantWin(r, 1, 'k1');
    expect(buyRogue(r, 'julia', (id) => gave.push(id))).toEqual({ ok: true });
    expect(buyRogue(r, 'julia', (id) => gave.push(id))).toEqual({ ok: false, why: 'obtenido' });
    expect(gave).toEqual([970000]);
    expect(rogueBalance(r)).toEqual({ bebida: 20, vendaje: 4, medicina: 6 });
  });
  it('un infectado pide su muestra: se desbloquea al vencer a su jefe', () => {
    const r = newRogue(); r.started = true;
    for (let n = 1; n <= 5; n++) grantWin(r, n, `m${n}`);
    expect(r.recovered).toEqual(['hatch']);
    expect(shopState(r, 'hatch')).toBe('disponible');
    expect(ROGUE_PRICES.hatch.muestra).toBe(true);
    expect(buyRogue(r, 'hatch', () => undefined)).toEqual({ ok: true });
    expect(rogueSamples(r)).toEqual([]);
  });
});

describe('apertura del evento (autor: el 1 de enero)', () => {
  it('cerrado para los jugadores hasta las 12:00 de España, sin atajos en la dirección', async () => {
    const { rogueVisible } = await import('../src/data/rogue');
    const at = (s: string) => new Date(s);
    for (const qa of [null, 'rogue', 'cerrado']) {
      expect(rogueVisible(false, qa, at('2027-01-01T11:59:59+01:00')), String(qa)).toBe(false);
      expect(rogueVisible(false, qa, at('2027-01-01T12:00:00+01:00')), String(qa)).toBe(true);
    }
    expect([rogueVisible(true, null, at('2026-12-27T12:00:00+01:00')), rogueVisible(true, 'cerrado', at('2026-12-27T12:00:00+01:00'))]).toEqual([true, false]);
  });
});

describe('Evento Inazuma Rogue: cajas, suministros, Pesadilla y ayuda (31-12)', () => {
  it('cada capítulo da su caja una sola vez, también al unir dos copias', () => {
    const r = playAll();
    expect(takeBoxes(r).map((b) => b.chapter)).toEqual([1, 2, 3, 4, 5]);
    expect(takeBoxes(r)).toEqual([]);
    const other = playAll(); // la otra copia, sin cobrar
    expect(takeBoxes(mergeRogue(other, r))).toEqual([]);
    const half = newRogue(); half.started = true;
    for (let n = 1; n <= 4; n++) grantWin(half, n, `h${n}`);
    expect(takeBoxes(half)).toEqual([]);
  });
  it('los premios caben en el tope de la nube y sus banners existen', () => {
    for (const b of Object.values(ROGUE_BOXES)) {
      expect(b.tokens ?? 0).toBeLessThanOrEqual(2000); expect(b.coins ?? 0).toBeLessThanOrEqual(16000);
      for (const id of b.pennants ?? []) expect(PENNANT_BY_ID.has(id), id).toBe(true);
    }
    expect(ROGUE_GOODS.reduce((a, g) => a + (g.prize.tokens ?? 0) * g.stock, 0)).toBeLessThanOrEqual(2000);
  });
  it('los suministros cobran, respetan las existencias y no se duplican al unir', () => {
    const r = playAll(); let got = 0;
    for (const k of ROGUE_SHOP_ORDER) buyRogue(r, k, () => undefined);
    expect(buyGood(r, 'fichas', () => { got++; })).toBe('sin-recursos');
    for (let i = 0; i < 40; i++) grantWin(r, 1, `rep${i}`, i, true);
    const before = rogueBalance(r).bebida;
    for (let i = 0; i < 10; i++) expect(buyGood(r, 'fichas', () => { got++; })).toBe('ok');
    expect(buyGood(r, 'fichas', () => { got++; })).toBe('agotado');
    expect(got).toBe(10); expect(goodsLeft(r, 'fichas')).toBe(0);
    expect(rogueBalance(r).bebida).toBe(before - 600);
    expect(rogueBalance(mergeRogue(r, JSON.parse(JSON.stringify(r))))).toEqual(rogueBalance(r));
  });
  it('Pesadilla paga más solo al repetir, y siempre cantidades enteras', () => {
    expect(matchReward(3, true, true)).toEqual(matchReward(3, true));
    const a = matchReward(3, false).got, b = matchReward(3, false, true).got;
    expect(b.bebida).toBeGreaterThan(a.bebida * 2);
    for (const v of Object.values(b)) expect(Number.isInteger(v)).toBe(true);
  });
  it('la ayuda sube con las derrotas, hasta tres, y se va al ganar', () => {
    const r = newRogue(); r.started = true;
    expect(rogueHelp(r, 1)).toBe(0);
    for (let i = 0; i < 5; i++) noteLoss(r, 1);
    expect(rogueHelp(r, 1)).toBe(3); expect(rogueHelp(r, 2)).toBe(0);
    grantWin(r, 1, 'a'); expect(rogueHelp(r, 1)).toBe(0);
    expect(rogueArena(4, 3).density[0][1]).toBeLessThan(rogueArena(4).density[0][1]);
  });
  it('la primera dura un minuto, las normales menos que las de jefe, y los objetivos caben en ese tiempo', () => {
    const sec = (n: number) => rogueMatchSec(matchOf(n)!);
    expect(sec(1)).toBe(60);
    for (const m of ROGUE_MATCHES) m.boss ? expect(sec(m.n)).toBe(180) : expect(sec(m.n)).toBeLessThanOrEqual(120);
    for (const m of ROGUE_MATCHES) {
      const a = rogueArena(m.n);
      expect(Math.max(...a.density.map(([t]) => t))).toBeLessThan(roguePaceSec(m));
      expect(Math.max(...a.zombies.map((z) => z.from))).toBeLessThan(roguePaceSec(m));
      if (m.objective === 'mantener') expect(a.objective!.goal).toBeLessThan(sec(m.n));
    }
  });
});

describe('Evento Inazuma Rogue: jefes', () => {
  it('cada jefe sale con su propio minisprite de zombi, y de frente cuando baja', () => {
    const frames = (cells: number[]) => cells.map((c) => ({ b: c, h: c, hf: false, d: 4 }));
    const m = {
      roster: [], units: Object.values(ROGUE_BOSS_UNIT).map((b) => ({ id: b.from, name: 'x', texture: 'otro.png', animations: [] })),
      bodies: { field: { rig: { animations: [{ index: 4, mirror: false, frames: frames([0, 1, 2, 3]) }, { index: 12, mirror: false, frames: frames([21, 20, 21, 1, 22, 23, 22, 1]) }] } } },
    } as unknown as Manifest;
    rogueSetup(m);
    for (const [key, b] of Object.entries(ROGUE_BOSS_UNIT)) {
      const u = m.units.find((x) => x.id === b.id)!;
      expect(u.texture).toBe(`art/rogue/sprite/${key}-zombi.png`);
      expect(existsSync(`public/${u.texture}`), key).toBe(true);
      expect(u.animations.find((a) => a.index === 12)!.frames.map((f) => f.f)).toEqual([20, 21, 22, 23]);
    }
  });
});

describe('Evento Inazuma Rogue: efectos de Igno y Volt', () => {
  it('rogueFx se puede llamar suelta (la transformación congelaba la partida)', async () => {
    vi.doMock('phaser', () => ({ default: {} }));
    const { rogueFx } = await import('../src/game/fxRogue');
    const scene = { textures: { exists: () => false } } as unknown as Parameters<typeof rogueFx>[0];
    expect(rogueFx(scene, 'esmeralda', 0, 0, 0)).toBeNull();
    expect(rogueFx(scene, 'amanecer_fin', 0, 0, 0)).toBeNull();
  });
});

describe('4.01: the ten of the event are level with each other', () => {
  it('each one is a little over a Legendario original and within a few points of the rest', async () => {
    const { readFileSync, writeFileSync } = await import('node:fs'); const R = await import('../src/systems/rogue'); const T = await import('../src/systems/training');
    const m = JSON.parse(readFileSync('public/generated/manifest.json', 'utf8')); R.addRogueRoster(m);
    const by = new Map<number, any>(m.roster.map((p: any) => [p.id, p])); const s = { owned: {} } as any; const means: number[] = []; const out: string[] = [];
    for (let id = 970000; id <= 970009; id++) {
      const p = by.get(id), o = by.get(R.rogueBase(id)!), a = T.baseStats(s, p, p.rarity, false), b = T.baseStats(s, o, o.rarity, false);
      const mean = (x: Record<string, number>) => Object.values(x).reduce((n, v) => n + v, 0) / 7;
      means.push(mean(a)); out.push(`${p.name}|${o.rarity}|${mean(b).toFixed(1)}|${mean(a).toFixed(1)}|${JSON.stringify(a)}`);
      expect(mean(a)).toBeGreaterThan(mean(b));
    }
    if (process.env.ST) writeFileSync(process.env.ST, out.join('\n'));
    expect(Math.max(...means) - Math.min(...means)).toBeLessThan(6);
  });
});

describe('copies of the event characters', () => {
  it('need the character, cost the same without a sample, stop at six and survive a merge', async () => {
    const R = await import('../src/systems/rogue'); const r = R.newRogue(); const owned: Record<string, { copies: number }> = {};
    const give = (id: number) => { (owned[id] ??= { copies: 0 }).copies++; };
    expect(R.buyCopy(r, 'hatch', give)).toBe('sin-personaje');
    r.grants.x = { m: 1, first: true, boss: 'hatch', at: 1, got: { bebida: 700, vendaje: 140, medicina: 35 } }; r.recovered.push('hatch');
    expect(R.buyRogue(r, 'hatch', give)).toEqual({ ok: true });
    const old = structuredClone(r);
    for (let k = 0; k < 6; k++) expect(R.buyCopy(r, 'hatch', give)).toBe('ok');
    expect(R.rogueBalance(r)).toEqual({ bebida: 0, vendaje: 0, medicina: 0 });
    expect(R.buyCopy(r, 'hatch', give)).toBe('completo');
    expect(owned['970005'].copies).toBe(7);
    const m = R.mergeRogue(old, r), lost = { 970005: { copies: 1 } } as Record<string, { copies: number }>;
    expect(R.copiesBought(m, 'hatch')).toBe(6);
    R.ensureBoughtOwned(m, lost, (id) => { lost[id].copies++; }); R.ensureBoughtOwned(m, lost, (id) => { lost[id].copies++; });
    expect(lost['970005'].copies).toBe(7);
    R.newRogue().bought = {}; expect(R.copyState(R.newRogue(), 'julia')).toBe('sin-personaje');
  });
});
