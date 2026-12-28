import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Manifest } from '../src/data/manifest';
import { ARENA_TUNE, arenaTune } from '../src/systems/arenaTune';

const m = JSON.parse(fs.readFileSync('public/generated/manifest.json', 'utf8')) as Manifest;

describe('Ajuste de las arenas', () => {
  it('solo futbolistas que existen y nunca más de un 10 %', () => {
    for (const [id, k] of Object.entries(ARENA_TUNE)) {
      expect(m.roster.some((p) => p.id === Number(id)), id).toBe(true);
      expect(k).toBeGreaterThan(1);
      expect(k).toBeLessThanOrEqual(1.1);
    }
  });
  it('los que ya van fuertes se quedan como estaban', () => {
    for (const id of [100773, 1370, 1085, 900401, 900700, 900800]) expect(arenaTune(id)).toBe(1);
  });
});
