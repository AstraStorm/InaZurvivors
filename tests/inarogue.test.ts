import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Manifest, RosterEntry } from '../src/data/manifest';
import { addRogueRoster } from '../src/systems/rogue';
import { ascMultipliers, ascend, championOf, effectiveRarity, nextStep } from '../src/systems/ascension';
import { BANNER_ORDER, bannerPool, bannerPrice, perPlayerOdds, rarityOdds } from '../src/systems/banners';
import { addCopy, pull } from '../src/systems/gacha';
import { redeemLocal } from '../src/systems/promo';
import type { SaveData } from '../src/systems/save';
import { whereFinder } from '../src/systems/whereToGet';
import { baseStats } from '../src/systems/training';

const IDS = [970010, 970011];
const newSave = () => ({ owned: {}, squad: [], tokens: 0, coins: 0, stats: { pulls: 0 } }) as unknown as SaveData;
let m: Manifest, by: Map<number, RosterEntry>;
beforeAll(() => { m = JSON.parse(readFileSync('public/generated/manifest.json', 'utf8')); addRogueRoster(m); by = new Map(m.roster.map((p) => [p.id, p])); });

describe('Igno y Volt: Leyendas, código INAROGUE y su máquina', () => {
  it('son Leyendas y suben a Campeón, Campeón+ y Campeón++ con duplicados', () => {
    const s = newSave(), p = by.get(970010)!;
    expect(IDS.map((id) => by.get(id)!.rarity)).toEqual(['leyenda', 'leyenda']);
    addCopy(s, p);
    expect(ascend(s, p)).toBe(false);
    for (let i = 0; i < 6; i++) addCopy(s, p);
    for (const lv of [1, 2, 3]) { expect(ascend(s, p)).toBe('campeon'); expect(championOf(s, p.id)).toBe(lv); }
    expect(nextStep(s, p)).toBeNull();
    const st = Object.values(baseStats(newSave(), p, 'leyenda', false));
    expect(st.reduce((a, b) => a + b, 0) / st.length).toBeGreaterThan(88);
  });
  it('los Supervivientes e Infectados suben a Campeón con 1, 2 y 3 copias, nunca gratis, y conservan su rareza', () => {
    for (const id of [970000, 970005]) {
      const s = newSave(), p = by.get(id)!, mean = () => Object.values(baseStats(s, p, p.rarity, false)).reduce((a, b) => a + b, 0) / 7;
      addCopy(s, p);
      expect(ascend(s, p)).toBe(false);
      const before = mean();
      for (let k = 0; k < 6; k++) addCopy(s, p);
      for (const lv of [1, 2, 3]) { expect(nextStep(s, p)).toEqual({ step: 'campeon', cost: lv }); expect(ascend(s, p)).toBe('campeon'); expect(championOf(s, p.id)).toBe(lv); }
      expect(nextStep(s, p)).toBeNull();
      expect(mean() - before).toBeGreaterThan(4); expect(mean() - before).toBeLessThan(8);
      expect(ascMultipliers(s, p).damage).toBeCloseTo(1.06 ** 3);
      Object.assign(s.owned[String(id)], { ascMitico: true, ascRarity: 'zombi' });
      expect(effectiveRarity(s, p)).toBe(p.rarity);
    }
  });
  it('INAROGUE da uno de cada, una vez, y caduca con el evento', () => {
    const at = Date.parse('2027-01-05T12:00:00+01:00');
    const s = newSave(), r = redeemLocal(s, ' inarogue ', m.roster, Math.random, at);
    expect(r.status).toBe('ok');
    expect(IDS.map((id) => s.owned[String(id)].copies)).toEqual([1, 1]);
    expect(redeemLocal(s, 'INAROGUE', m.roster, Math.random, at).status).toBe('used');
    expect(redeemLocal(newSave(), 'INAROGUE', m.roster, Math.random, Date.parse('2027-01-16T00:00:01+01:00')).status).toBe('closed');
  });
  it('solo salen en su máquina, que suma 100 % y cobra fichas normales', () => {
    for (const b of BANNER_ORDER) expect(bannerPool(m.roster, b).some((p) => IDS.includes(p.id)), b).toBe(b === 'rogue');
    const pool = bannerPool(m.roster, 'rogue'), odds = rarityOdds(pool, 'rogue');
    expect(pool.filter((p) => p.exclusive).map((p) => p.id).sort()).toEqual(IDS);
    expect(Object.values(odds).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
    expect(perPlayerOdds(pool, 'rogue').leyenda).toBeCloseTo(0.65, 2);
    const s = newSave(), price = bannerPrice(pool, 'rogue');
    expect(price).toMatchObject({ cost: 15, multiCost: 150 });
    s.tokens = 150 * 400;
    let n = 0;
    for (let i = 0; i < 400; i++) n += pull(pool, s, 10, Math.random, { ...price, odds, currency: 'tokens' })!.filter((x) => IDS.includes(x.player.id)).length;
    expect(s.tokens).toBe(0);
    expect(n).toBeGreaterThan(20);
    expect(n).toBeLessThan(130);
  });
  it('el buscador dice cómo conseguirlos', () => {
    const at = Date.parse('2027-01-05'), igno = by.get(970010)!;
    expect(whereFinder(m.roster, [], (b) => b !== 'rogue', at)(igno)).toMatchObject({ rogue: true, machines: [], past: [] });
    expect(whereFinder(m.roster, [], () => true, at)(igno).machines.map((x) => x.banner)).toEqual(['rogue']);
  });
});
