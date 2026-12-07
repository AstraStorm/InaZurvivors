/** InaZurvivors x GTA VI: Jason and Lucia (Míticos, their own banner), its dates and the mini event Golpe en Leonida. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GTA_EVENT, GTA_HEIST, gtaActive, gtaUpcoming, recordGtaWin } from '../src/systems/collabEvent';
import { bannerPool } from '../src/systems/banners';
import { grantAchievementPennants } from '../src/systems/pennants';
import { thanksTokens } from '../src/systems/thanksEvent';
import { SEASONS, seasonEnd } from '../src/systems/seasonPass';
import type { RosterEntry } from '../src/data/manifest';
import type { SaveData } from '../src/systems/save';

const m = JSON.parse(readFileSync('public/generated/manifest.json', 'utf-8')) as { roster: RosterEntry[]; collab?: Record<string, string> };
const mugs = JSON.parse(readFileSync('public/generated/mugshots.json', 'utf-8')).frames as Record<string, unknown>;
const start = Date.parse(GTA_EVENT.start);
const save = (o: Partial<SaveData> = {}) => ({ owned: {}, squad: [], ...o }) as unknown as SaveData;

describe('InaZurvivors x GTA VI', () => {
  it('Jason and Lucia are Míticos of their own banner, with their portraits and four moves', () => {
    for (const id of GTA_EVENT.players) {
      const p = m.roster.find((x) => x.id === id)!;
      expect(p.rarity).toBe('mitico');
      expect(p.exclusive).toBe('gta');
      expect(mugs[String(id)]).toBeTruthy();
      expect(p.techniques.length).toBe(4);
      expect(p.techniques.filter((t) => t.type === 'talento').length).toBe(1);
    }
    expect(m.collab?.gta).toBeTruthy();
    const pool = bannerPool(m.roster, 'gta');
    expect(pool.filter((p) => p.exclusive).map((p) => p.id).sort()).toEqual([...GTA_EVENT.players].sort());
    for (const b of ['evento', 'ff', 'fichatron'] as const) expect(bannerPool(m.roster, b).some((p) => p.exclusive === 'gta'), b).toBe(false);
  });
  it('opens with the second season, the moment the first one ends, for a week', () => {
    expect(start).toBe(seasonEnd(SEASONS[0]));
    expect(gtaUpcoming(start - 1)).toBe(true);
    expect(gtaActive(start)).toBe(true);
    expect(gtaActive(start + 7 * 86_400_000)).toBe(false);
    expect(thanksTokens('S', 100, start + 1000)).toBe(100); // its runs give Fichas de evento
  });
  it('Golpe en Leonida: wins on rank A+ with the duo in the team, once; the banner and frames come with it', () => {
    const s = save({ squad: [...GTA_EVENT.players, 1] });
    expect(recordGtaWin(s, 'B', start + 1)).toBe(false); // too low: only the banner's count
    for (let i = 0; i < GTA_HEIST.wins - 1; i++) expect(recordGtaWin(s, 'S', start + 1)).toBe(false);
    expect(recordGtaWin(s, 'A', start + 1)).toBe(true);
    expect(s.eventTokens).toBe(GTA_HEIST.tokens);
    expect(recordGtaWin(s, 'X', start + 1)).toBe(false); // once
    expect(s.eventTokens).toBe(GTA_HEIST.tokens);
    expect(grantAchievementPennants(s, []).map((p) => p.id).sort()).toEqual(['colab-gta', 'marco-gta-vice']);
    const solo = save({ squad: [900800] });
    for (let i = 0; i < 6; i++) recordGtaWin(solo, 'Z', start + 1);
    expect(solo.gtaHeist).toBeUndefined(); // Lucia isn't in the team
    expect(recordGtaWin(save({ squad: [...GTA_EVENT.players] }), 'Z', start - 1)).toBe(false); // not open yet
  });
});
