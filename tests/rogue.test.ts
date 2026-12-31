import { describe, expect, it } from 'vitest';
import { ROGUE_BOXES, ROGUE_GOODS, ROGUE_CHARS, ROGUE_MATCHES, ROGUE_PRICES, ROGUE_SHOP_ORDER, ROGUE_STAGES } from '../src/data/rogue';
import { ROGUE_SCENES, SCENE_BY_ID } from '../src/data/rogueScript';
import { PENNANT_BY_ID } from '../src/data/pennants';
import { rogueArena } from '../src/ui/rogue/setup';
import {
  buyGood, goodsLeft, matchReward, noteLoss, rogueHelp, takeBoxes,
  buyRogue, grantWin, matchOpen, mergeRogue, newRogue, nextMatch, rogueBalance, rogueBudget, rogueRecovered, rogueSamples, shopState,
} from '../src/systems/rogue';

const playAll = () => {
  const r = newRogue(); r.started = true;
  for (const m of ROGUE_MATCHES) { expect(matchOpen(r, m.n)).toBe(true); expect(grantWin(r, m.n, `run-${m.n}`)).not.toBeNull(); }
  return r;
};

describe('Evento Inazuma Rogue: campaña', () => {
  it('25 partidas en 5 capítulos, jefes en la 5, 10, 15, 20 y 25', () => {
    expect(ROGUE_MATCHES).toHaveLength(25);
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
    expect(matchOpen(r, 1)).toBe(true); expect(matchOpen(r, 2)).toBe(false);
    grantWin(r, 1, 'a');
    expect(matchOpen(r, 2)).toBe(true); expect(nextMatch(r)).toBe(2);
  });
});

describe('Evento Inazuma Rogue: economía', () => {
  it('las 25 primeras victorias pagan exactamente los diez personajes', () => {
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
    expect(rogueBalance(r)).toEqual({ bebida: 60, vendaje: 12, medicina: 3 });
    // repetirla con otra partida paga lo de repetida
    grantWin(r, 1, 'y');
    expect(rogueBalance(r)).toEqual({ bebida: 90, vendaje: 18, medicina: 5 });
  });
  it('dos pestañas o la nube se unen sin duplicar nada', () => {
    const a = newRogue(); a.started = true;
    grantWin(a, 1, 'r1');
    const b = structuredClone(a);
    grantWin(a, 2, 'r2');
    grantWin(b, 2, 'r2'); // la misma partida cobrada en las dos copias
    grantWin(b, 3, 'r3');
    const m = mergeRogue(a, b);
    expect(Object.keys(m.grants).sort()).toEqual(['r1', 'r2', 'r3']);
    expect(rogueBalance(m)).toEqual({ bebida: 180, vendaje: 36, medicina: 9 });
  });
  it('comprar es una sola operación: sin recursos o bloqueado no cambia nada; cada uno una vez', () => {
    const r = newRogue(); r.started = true;
    const gave: number[] = [];
    expect(shopState(r, 'julia')).toBe('sin-recursos');
    expect(buyRogue(r, 'julia', (id) => gave.push(id))).toEqual({ ok: false, why: 'sin-recursos' });
    expect(shopState(r, 'hatch')).toBe('bloqueado');
    for (const n of [1, 2]) grantWin(r, n, `k${n}`);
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
});
