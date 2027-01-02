import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENTRY_THEMES, entryTheme } from '../src/systems/entryTheme';
import { ROGUE_EVENT } from '../src/data/rogue';
import { COACH_STEPS, coachDone, FIRST_MATCH_PRIZE } from '../src/ui/firstMatch';
import { MULTI_COST } from '../src/systems/gacha';
import { newSave } from '../src/systems/save';

describe('the way into the game', () => {
  const html = readFileSync('index.html', 'utf8');
  it('the loading screen and the start screen follow the same event dates, each with its colours', () => {
    const rows = [...html.matchAll(/\['(\w+)', '(20[^']+)', '(20[^']+)'\]/g)].map((m) => [m[1], m[2], m[3]]);
    // a collaboration joins the loading screen's list in the version that brings its footballers, never before
    const sp = 'data/special_players.json', special = existsSync(sp) ? readFileSync(sp, 'utf8') : '';
    const due = (t: (typeof ENTRY_THEMES)[number]) => !t.collab || (special ? !!t.cast?.some((id) => special.includes(String(id))) : rows.some((r) => r[0] === t.id));
    expect(rows).toEqual(ENTRY_THEMES.filter(due).map((t) => [t.id, t.from, t.to]));
    const css = readFileSync('src/styleStart.css', 'utf8') + readFileSync('src/styleTheme.css', 'utf8');
    for (const t of ENTRY_THEMES) { expect(css).toContain(`.cine4.th-${t.id} .cine-stage`); expect(html).toContain(`#boot.th-${t.id} {`); }
  });
  it('the event that is on dresses the entry: Rogue, then the Kings on their three days, then plain', () => {
    const at = (d: string) => entryTheme(Date.parse(`${d}+01:00`))?.id ?? null;
    expect([at('2027-01-03T12:00:00'), at('2027-01-06T12:00:00'), at('2027-01-08T09:00:00'), at('2027-01-09T12:00:00'), at('2027-01-25T12:00:00'), at('2027-02-14T12:00:00')]).toEqual(['rogue', 'reyes', 'rogue', 'bnh', null, 'valentin']);
    expect(entryTheme(Date.parse('2027-01-09T12:00:00+01:00'), () => false)?.id).toBe('rogue'); // the collaboration is not in this version
    const rogue = ENTRY_THEMES.find((t) => t.id === 'rogue')!;
    expect([Date.parse(rogue.from), Date.parse(rogue.to)]).toEqual([Date.parse(ROGUE_EVENT.opensAt), Date.parse(ROGUE_EVENT.themeTo)]);
  });
  it('the first match: every order can be met, and its prize pays the first ×10', () => {
    const v = { walked: 0, kills: 0, level: 1, formationChanged: false, stepSec: 0 };
    for (const s of COACH_STEPS) expect(coachDone(s, v)).toBe(false);
    expect(coachDone('mover', { ...v, walked: 200 })).toBe(true);
    expect(coachDone('atacar', { ...v, kills: 6 })).toBe(true);
    expect(coachDone('nivel', { ...v, level: 2 })).toBe(true);
    expect(coachDone('formacion', { ...v, formationChanged: true })).toBe(true);
    expect(coachDone('formacion', { ...v, stepSec: 20 })).toBe(true); // it never gets stuck
    expect(newSave([], null).tokens + FIRST_MATCH_PRIZE.tokens).toBe(MULTI_COST);
  });
});
