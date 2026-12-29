import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { act, createDuel, teamOf, type Card, type DuelState } from '../src/systems/duel/rules';
import { addRogueRoster } from '../src/systems/rogue';

// Igno y Volt (colaboración Inazuma Rogue) se añaden al roster al cargar el juego
const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'public', 'generated', 'manifest.json'), 'utf-8'));
addRogueRoster(manifest);
const byId = new Map((manifest.roster as { id: number }[]).map((p) => [p.id, p])) as Parameters<typeof teamOf>[0];
const ROYAL = [1532, 1542, 1541, 2];
const duel = (a: number[]) => createDuel([teamOf(byId, a, 'hillman'), teamOf(byId, ROYAL, 'ray-dark')], 7);
function hand(s: DuelState, side: 0 | 1, cards: [number, 0 | 1 | 'u', 1 | 2 | 3][]) {
  const ss = s.sides[side];
  ss.hand = cards.map(([pid, idx, rank]) => ({ id: s.nextId++, owner: ss.units.find((u) => u.pid === pid)!.uid, idx, rank }) as Card);
  return ss.hand;
}
/** juega las cartas de Igno o Volt de una en una (un turno por carta, como pasa en una partida) */
function useCards(s: DuelState, pid: number, n: number, target?: number) {
  for (let k = 0; k < n; k++) {
    if (s.active !== 0) act(s, 1, { do: 'end' });
    const [c] = hand(s, 0, [[pid, 0, 1]]);
    act(s, 0, { do: 'use', card: c.id, target });
    act(s, 0, { do: 'end' });
  }
}

describe('Modo Duelo: Igno y Volt se transforman', () => {
  it('Igno: a la cuarta carta se transforma (El Albor): más daño y sus golpes queman; se le pasa a los 2 turnos', () => {
    const s = duel([970010, 10, 1513, 29]);
    const igno = s.sides[0].units.find((u) => u.pid === 970010)!;
    useCards(s, 970010, 3);
    expect(igno.awake ?? 0).toBe(0);
    useCards(s, 970010, 1);
    expect(s.log.some((e) => e.t === 'passive' && e.uid === igno.uid && e.what === 'awaken')).toBe(true);
    expect(igno.awake).toBeGreaterThan(0);
    // transformado, lo que golpea se quema
    if (s.active !== 0) act(s, 1, { do: 'end' });
    const t = s.sides[1].units.find((u) => u.slot >= 0)!;
    delete t.status.quemadura;
    const [c] = hand(s, 0, [[970010, 0, 1]]);
    act(s, 0, { do: 'use', card: c.id, target: t.uid });
    expect(t.status.quemadura ?? 0).toBeGreaterThan(0);
    act(s, 0, { do: 'end' });
    for (let k = 0; k < 3; k++) { act(s, 1, { do: 'end' }); act(s, 0, { do: 'end' }); }
    expect(igno.awake ?? 0).toBe(0);
  });
  it('Volt: transformado, gana un orbe cada turno y su golpe salta en rayo a otro rival y lo electriza', () => {
    const s = duel([970011, 10, 1513, 29]);
    const volt = s.sides[0].units.find((u) => u.pid === 970011)!;
    useCards(s, 970011, 4);
    expect(volt.awake).toBeGreaterThan(0);
    if (s.active !== 0) act(s, 1, { do: 'end' });
    const rivals = s.sides[1].units.filter((u) => u.slot >= 0 && u.slot < 3);
    for (const r of rivals) delete r.status.electrizado;
    const hp = rivals.map((r) => r.hp);
    const [c] = hand(s, 0, [[970011, 0, 1]]);
    act(s, 0, { do: 'use', card: c.id, target: rivals[0].uid });
    const hurt = rivals.filter((r, i) => r.hp < hp[i]);
    expect(hurt.length).toBeGreaterThanOrEqual(2); // el objetivo y otro por el rayo
    expect(rivals.some((r) => r !== rivals[0] && (r.status.electrizado ?? 0) > 0)).toBe(true);
  });
});
