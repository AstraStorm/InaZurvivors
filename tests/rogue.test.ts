import { describe, expect, it } from 'vitest';
import { ROGUE_CHARS, ROGUE_MATCHES, ROGUE_PRICES, ROGUE_SHOP_ORDER, ROGUE_STAGES } from '../src/data/rogue';
import { ROGUE_SCENES, SCENE_BY_ID } from '../src/data/rogueScript';
import {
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
    expect(rogueBalance(r)).toEqual({ bebida: 75, vendaje: 15, medicina: 4 });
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
  it('cerrado para los jugadores hasta las 10:00 de España, sin atajos en la dirección', async () => {
    const { rogueVisible } = await import('../src/data/rogue');
    const at = (s: string) => new Date(s);
    for (const qa of [null, 'rogue', 'cerrado']) {
      expect(rogueVisible(false, qa, at('2027-01-01T09:59:59+01:00')), String(qa)).toBe(false);
      expect(rogueVisible(false, qa, at('2027-01-01T10:00:00+01:00')), String(qa)).toBe(true);
    }
    expect([rogueVisible(true, null, at('2026-12-27T12:00:00+01:00')), rogueVisible(true, 'cerrado', at('2026-12-27T12:00:00+01:00'))]).toEqual([true, false]);
  });
});
