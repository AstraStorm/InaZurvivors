import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Manifest } from '../src/data/manifest';
import { ROGUE_CHARS, ROGUE_EVENT } from '../src/data/rogue';
import { addRogueRoster } from '../src/systems/rogue';
import { SKINS, SKIN_PRICE } from '../src/systems/skins';

describe('Inazuma Rogue and the skins shop', () => {
  // (author, 2026-12-29: «no tendrá skins los del rogue»)
  it('the event footballers have no skins, nor does Rugares, and their rarities are not on sale', () => {
    const m = JSON.parse(readFileSync('public/generated/manifest.json', 'utf8')) as Manifest;
    expect(addRogueRoster(m)).toEqual([]);
    const ids = new Set([...ROGUE_CHARS.map((c) => c.id), 900950]);
    expect(SKINS.filter((s) => ids.has(s.player))).toEqual([]);
    expect(Object.keys(SKIN_PRICE)).not.toContain('superviviente');
    expect(Object.keys(SKIN_PRICE)).not.toContain('zombi');
    for (const id of ids) expect(m.roster.find((p) => p.id === id)?.head.texture ?? '').not.toContain('/skins/');
  });
  it('the merged manifest keeps both sides: every skin with its art, and Rugares', () => {
    const m = JSON.parse(readFileSync('public/generated/manifest.json', 'utf8')) as Manifest;
    expect(SKINS.filter((s) => !m.skins?.[s.id])).toEqual([]);
    expect(m.roster.some((p) => p.id === 900950)).toBe(true);
  });
  it('the news and the number of 4.0 come out when the event opens, not before', async () => {
    const { releaseByVersion } = await import('../src/data/release');
    expect(releaseByVersion('4.0')?.from).toBe(ROGUE_EVENT.opensAt);
  });
});
