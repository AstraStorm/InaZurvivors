/** (author) Banner de la comunidad: the 10 most voted, today 12:00 for a week, normal fichas 30 / 300. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMMUNITY_BANNER, communityActive, communityUpcoming } from '../src/systems/supportVote';
import { bannerPool, bannerPrice, rarityOdds } from '../src/systems/banners';
import type { RosterEntry } from '../src/data/manifest';

const roster = (JSON.parse(readFileSync('public/generated/manifest.json', 'utf-8')) as { roster: RosterEntry[] }).roster;

describe('Banner de la comunidad', () => {
  it('holds the 10 voted (none the server would take away) over the collab filler, at 30 / 300 normal fichas', () => {
    const pool = bannerPool(roster, 'comunidad');
    expect(pool.slice(0, 10).map((p) => p.id)).toEqual(COMMUNITY_BANNER.players);
    expect(COMMUNITY_BANNER.players).not.toContain(900401); // Super Zanark: pass only
    expect(COMMUNITY_BANNER.players.some((id) => id >= 960000)).toBe(false); // no Alius (Altar only)
    expect(bannerPrice(pool, 'comunidad')).toMatchObject({ cost: 30, multiCost: 300 });
    const odds = rarityOdds(pool, 'comunidad');
    expect(Object.values(odds).reduce((a, b) => a + b, 0)).toBeCloseTo(100);
  });
  it('opens today at 12:00 for a week', () => {
    const start = Date.parse(COMMUNITY_BANNER.from);
    expect(communityUpcoming(start - 1)).toBe(true);
    expect(communityActive(start)).toBe(true);
    expect(communityActive(start + 7 * 86_400_000)).toBe(false);
  });
});
