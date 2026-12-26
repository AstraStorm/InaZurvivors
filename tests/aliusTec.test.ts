import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
vi.mock('phaser', () => ({ default: { Math: { Clamp: (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)) }, Animations: { Events: {} }, Display: { Color: {} } } }));
import { ALIUS_PLAYERS } from '../src/data/alius';
import { ALIUS_TECS, aliusColor, aliusTecOf, aliusTecSheets } from '../src/game/aliusTec';
import { tecFxFor } from '../src/game/tecFx';

const roster = JSON.parse(readFileSync('public/generated/manifest.json', 'utf8')).roster as { id: number; name: string; techniques: { name: string }[] }[];

describe('the Alius version of a move', () => {
  it('every Alius footballer has one, of his own moves, with its drawings', () => {
    expect(Object.keys(ALIUS_TECS).sort()).toEqual(ALIUS_PLAYERS.map((a) => a.key).sort());
    for (const a of ALIUS_PLAYERS) {
      const p = roster.find((r) => r.id === a.base)!, own = aliusTecOf(a.id!)!, t = p.techniques.find((x) => x.name === own.tech);
      expect(t, `${a.key}: ${own.tech}`).toBeTruthy();
      const sheets = tecFxFor([{ name: `${p.name.trim()} Alius`, techniques: [t!] }]);
      for (const s of own.sheets) expect(sheets.has(s), `${a.key}: ${s}`).toBe(true);
      expect(aliusTecOf(a.base!)).toBeUndefined();
    }
  });
  it('nothing extra is loaded without an Alius', () => {
    expect(aliusTecSheets([1, 157])).toEqual([]);
    expect(aliusTecSheets([157, 960005])).toEqual(['alius_brota']);
  });
  it('shadows go violet, lights take his colour, whites go black for the dark ones', () => {
    const [r, g, b] = aliusColor(20, 60, 160, 46);
    expect(b).toBeGreaterThan(g); expect(r).toBeGreaterThan(g);
    const gold = aliusColor(255, 220, 80, 46);
    expect(gold[0]).toBeGreaterThan(gold[2]);
    expect(Math.max(...aliusColor(255, 255, 255, 46, true))).toBeLessThan(60);
    expect(Math.min(...aliusColor(255, 255, 255, 46))).toBeGreaterThan(220);
  });
});
