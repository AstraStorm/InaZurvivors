import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DUEL_BY_ID, DUEL_COMBOS, DUEL_PLAYERS, DUEL_STORY_ONLY, duelStats } from '../src/systems/duel/cards';
import { KESHINS } from '../src/systems/keshin';
import { addRogueRoster } from '../src/systems/rogue';

const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'public', 'generated', 'manifest.json'), 'utf-8')) as {
  roster: { id: number; name: string; rarity: string; position: string; exclusive?: string; stats: Record<string, number>; techniques: { name: string; type: string; power?: number }[] }[];
};
// Igno y Volt (colaboración Inazuma Rogue) se añaden al roster al cargar el juego, no están en el manifest
addRogueRoster(manifest as never);
const byId = new Map(manifest.roster.map((p) => [p.id, p]));
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9áéíóúüñ]/g, '');

describe('Modo Duelo: the 69 footballers', () => {
  it('69 different, Legendario or higher, none exclusive to an event but Navidad y Reyes and the two of Inazuma Rogue', () => {
    expect(DUEL_PLAYERS).toHaveLength(69);
    expect(new Set(DUEL_PLAYERS.map((p) => p.id)).size).toBe(69);
    for (const d of DUEL_PLAYERS) {
      const p = byId.get(d.id) as { name: string; rarity: string; exclusive?: string; baseRarity?: string } | undefined;
      expect(p, String(d.id)).toBeTruthy();
      expect(['legendario', 'mitico', 'leyenda'], p!.name).toContain(p!.exclusive === 'rogue' ? p!.baseRarity : p!.rarity);
      if (p!.exclusive) expect(['navidad', 'reyes', 'rogue'], p!.name).toContain(p!.exclusive);
    }
  });
  it('every card is a technique that footballer really has (the story-only rivals too), or his Espíritu Guerrero\'s', () => {
    for (const d of [...DUEL_PLAYERS, ...DUEL_STORY_ONLY]) {
      const own = new Set([...byId.get(d.id)!.techniques.map((t) => norm(t.name)), ...KESHINS.filter((k) => k.holders.some((h) => h.id === d.id)).map((k) => norm(k.tech.name))]);
      for (const t of [...d.cards.map((c) => c.tech), d.ulti.tech]) expect(own.has(norm(t)), `${byId.get(d.id)!.name}: ${t}`).toBe(true);
    }
  });
  it('3.3: the duel-only footballers (Discord) play only their own moves, are in no other list and never in the manifest', async () => {
    const { DUEL_REWARD_ONLY } = await import('../src/systems/duel/cards');
    const { DUEL_ONLY_ENTRIES } = await import('../src/systems/duel/discordPlayer');
    for (const d of DUEL_REWARD_ONLY) {
      const e = DUEL_ONLY_ENTRIES.find((x) => x.id === d.id);
      expect(e, String(d.id)).toBeTruthy();
      expect(byId.has(d.id)).toBe(false);
      expect(DUEL_PLAYERS.some((p) => p.id === d.id) || DUEL_STORY_ONLY.some((p) => p.id === d.id)).toBe(false);
      const own = new Set(e!.techniques.map((t) => norm(t.name)));
      for (const t of [...d.cards.map((c) => c.tech), d.ulti.tech]) expect(own.has(norm(t)), `${e!.name}: ${t}`).toBe(true);
    }
  });
  it('combined techniques only name footballers of the list', () => {
    for (const c of DUEL_COMBOS) for (const id of c.players) expect(DUEL_BY_ID.has(id), `${c.name}: ${id}`).toBe(true);
  });
  it('stats as the doc says (Axel Blaze: 1813 PV, 459 ATQ, 207 DEF; the PV by position close together since 2026-11-20)', () => {
    // the doc's formula, before the balance multiplier (DUEL_TUNE): checked without the footballer's id
    const raw = (id: number) => duelStats({ ...(byId.get(id)! as object), id: undefined } as never);
    expect(raw(10)).toMatchObject({ hp: 1813, atk: 459, def: 207 });
    expect(raw(100773)).toMatchObject({ hp: 2853, atk: 338, def: 453 });
  });
});

describe('Modo Duelo: the story mode', async () => {
  const { STORY, STORY_CHAPTERS, storyOpen, storyTeams } = await import('../src/systems/duel/story');
  const dicts = await Promise.all(['en', 'fr', 'it', 'de', 'ca', 'pt'].map((l) => import(`../src/i18n/${l}.ts`).then((m) => Object.values(m)[0] as Record<string, string>)));
  it('three seasons (3, 4 and 3 chapters), every team made of the mode\'s footballers and ready for the engine', () => {
    expect(STORY.map((s) => s.chapters.length)).toEqual([3, 4, 3]);
    for (const c of STORY_CHAPTERS) {
      for (const pid of [...c.you, ...c.foe, ...(c.joins ?? [])]) expect(DUEL_BY_ID.has(pid), `${c.id}: ${pid}`).toBe(true);
      expect(c.you).toHaveLength(4);
      for (const j of c.joins ?? []) expect(c.you, `${c.id}`).toContain(j);
      const [a, b] = storyTeams(byId as never, c);
      expect(a.units).toHaveLength(4);
      expect(b.units.length).toBe(c.foe.length);
      for (const l of [...c.intro, ...c.outro]) if (typeof l.who === 'number') expect([...c.you, ...c.foe], `${c.id}: ${l.text}`).toContain(l.who);
    }
  });
  it('a chapter opens when the one before is won', () => {
    expect(storyOpen([], '1-1')).toBe(true);
    expect(storyOpen([], '1-2')).toBe(false);
    expect(storyOpen(['1-1'], '1-2')).toBe(true);
    expect(storyOpen(['1-1', '1-2', '1-3'], '2-1')).toBe(true);
  });
  it('every text of the story has its translation in every language', () => {
    const texts = STORY.flatMap((s) => [s.title, s.sub, ...s.chapters.flatMap((c) => [c.title, ...c.intro.map((l) => l.text), ...c.outro.map((l) => l.text)])]);
    for (const d of dicts) expect(texts.filter((t) => d[t] === undefined)).toEqual([]);
  });
});

describe('Modo Duelo: story bosses', async () => {
  const { createDuel, teamOf } = await import('../src/systems/duel/rules');
  it('a boss gets its extra actions and cards each turn, and its shields stop at the cap', () => {
    const plain = createDuel([teamOf(byId as never, [1, 10, 29, 2], 'hillman'), teamOf(byId as never, [157], null)], 5, 1);
    const boss = createDuel([teamOf(byId as never, [1, 10, 29, 2], 'hillman'), { ...teamOf(byId as never, [157], null), boss: { actions: 2, cards: 3 } }], 5, 1);
    expect(boss.sides[1].actions).toBe(plain.sides[1].actions + 2);
    // the hand fills up to its size (fusions made up for): the boss's is 3 bigger
    const cards = (h: { idx: unknown }[]) => h.filter((c) => c.idx !== 'u').length;
    expect(cards(boss.sides[1].hand)).toBe(cards(plain.sides[1].hand) + 3);
    expect(boss.sides[1].boss?.shieldCap).toBe(0.5);
  });
});
