import { describe, expect, it } from 'vitest';
import type { RosterEntry } from '../src/data/manifest';
import { whereFinder } from '../src/systems/whereToGet';
import type { BannerId } from '../src/systems/banners';

const mk = (id: number, rarity: string, teams: string[], extra = {}) => ({ id, rarity, teams, techniques: [], position: 'FW', element: 'Fuego', name: `P${id}`, ...extra }) as unknown as RosterEntry;
const RAR = ['comun', 'raro', 'epico', 'legendario'];
const alpino = Array.from({ length: 12 }, (_, i) => mk(i + 1, RAR[i % 4], ['Alpino']));
const nagi = mk(900200, 'mitico', [], { exclusive: 'bluelock' }), noah = mk(900900, 'leyenda', [], { exclusive: 'road' }), shawn = mk(900700, 'leyenda', [], { exclusive: 'navidad' });
const roster = [...alpino, nagi, noah, shawn];
const now = Date.parse('2026-12-23T12:00:00+01:00');
const LIMITED: BannerId[] = ['evento', 'bluelock', 'sendokai', 'gta', 'comunidad'];
const closed = whereFinder(roster, ['Alpino'], (b) => !LIMITED.includes(b), now);

describe('where to get a footballer', () => {
  it('a normal one: his saga machine, his team and the shop', () => {
    const w = closed(alpino[3]);
    expect(w.machines.find((m) => m.banner === 'alius')!.odds).toBeGreaterThan(0);
    expect(w.machines.find((m) => m.banner === 'equipo')!.team).toBe('Alpino');
    expect(w.machines.some((m) => LIMITED.includes(m.banner))).toBe(false);
    expect(w.shop).toBe(6000);
    expect(w.past).toEqual([]);
  });
  it('a collab one: only while his banner is open', () => {
    expect(closed(nagi)).toMatchObject({ machines: [], shop: null });
    expect(closed(nagi).past).toContain('bluelock');
    const open = whereFinder(roster, ['Alpino'], () => true, now)(nagi);
    expect(open.machines.map((m) => m.banner)).toContain('bluelock');
    expect(open.past).toEqual([]);
  });
  it('the road prize and the pass of the season', () => {
    expect(closed(noah)).toMatchObject({ road: true, machines: [], past: [] });
    expect(closed(shawn).pass).toBe(true);
    expect(whereFinder(roster, [], () => false, Date.parse('2027-02-01'))(shawn).pass).toBe(false);
  });
});
