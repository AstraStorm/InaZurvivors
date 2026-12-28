import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { SKINS, SKIN_PRICE, TICKET_PRICE, buySkin, buyTickets, hasSkin, sanitizeSkins, skinBlock, skinTickets, wearSkin, wornSkin } from '../src/systems/skins';
import { newSave, type SaveData } from '../src/systems/save';
import { redeemLocal } from '../src/systems/promo';
import { xPostOpen, xPostUrl } from '../src/systems/xPost';

const save = (coins: number, ...ids: number[]) => ({ coins, owned: Object.fromEntries(ids.map((i) => [i, { stars: 0, copies: 1, obtainedAt: '' }])) }) as unknown as SaveData;

describe('3.9: Tienda de skins', () => {
  it('SKIN3.9 gives a guest 10 tickets, once', () => {
    const s = newSave([], null);
    expect(redeemLocal(s, ' skin3.9 ', []).reward?.skinTickets).toBe(10);
    expect(s.skins!.tickets).toBe(10);
    expect(redeemLocal(s, 'SKIN3.9', []).status).toBe('used');
    expect(s.skins!.tickets).toBe(10);
  });
  it('sixteen recolours and the author\'s 63 redesigns, one id each', () => {
    expect(SKINS.length).toBe(79);
    expect(new Set(SKINS.map((s) => s.id)).size).toBe(79);
    for (const s of SKINS) expect(s.id.startsWith(`${s.player}-`)).toBe(true);
    expect(['comun', 'raro', 'epico', 'legendario', 'mitico', 'leyenda'].map((r) => SKINS.filter((s) => s.rarity === r).length)).toEqual([4, 6, 6, 23, 21, 19]);
  });
  it('tickets cost coins, skins cost tickets', () => {
    const s = save(TICKET_PRICE * 3 + 10, 157);
    expect(buyTickets(s, 4)).toBe(false);
    expect(buyTickets(s, 0)).toBe(false);
    expect(buyTickets(s, 1.5)).toBe(false);
    expect(buyTickets(s, 2)).toBe(true);
    expect(skinBlock(s, '157-angel-caido')).toBe('tickets');
    expect(buySkin(s, '157-angel-caido')).toBe(false);
    expect(buyTickets(s, 1)).toBe(true);
    expect(s.coins).toBe(10);
    expect(buySkin(s, '157-angel-caido')).toBe(true);
    expect(skinTickets(s)).toBe(3 - SKIN_PRICE.epico);
    expect(wornSkin(s, 157)?.id).toBe('157-angel-caido');
    expect(buySkin(s, '157-angel-caido')).toBe(false);
  });
  it('needs the footballer; can be taken off and put back', () => {
    const s = save(TICKET_PRICE, 2);
    buyTickets(s, 1);
    expect(skinBlock(s, '1548-oceano')).toBe('futbolista');
    expect(buySkin(s, '2-rubi')).toBe(true);
    wearSkin(s, 2, null);
    expect(wornSkin(s, 2)).toBe(null);
    expect(hasSkin(s, '2-rubi')).toBe(true);
    expect(wearSkin(s, 157, '2-rubi')).toBe(false);
    expect(wearSkin(s, 2, '2-rubi')).toBe(true);
  });
  it('cleans the save and keeps skins of newer versions', () => {
    expect(sanitizeSkins('x')).toBeUndefined();
    expect(sanitizeSkins({ tickets: -4, owned: [3, '2-rubi', '2-rubi', '77-futura'], on: { 2: '2-rubi', 157: '2-rubi', 1: '1-banda-azul' } })).toEqual({ tickets: 0, owned: ['2-rubi', '77-futura'], on: { 2: '2-rubi' } });
  });
  it.skipIf(!fs.existsSync('public/generated/manifest.json'))('every skin has its art', () => {
    const m = JSON.parse(fs.readFileSync('public/generated/manifest.json', 'utf8'));
    for (const s of SKINS) for (const k of ['mug', 'face', 'head']) expect(fs.existsSync(`public/${m.skins[s.id][k]}`), s.id).toBe(true);
    // the redesigned ones (legendario and up) bring their own body
    for (const s of SKINS) { const a = m.skins[s.id]; expect(!!a.full, s.id).toBe(['legendario', 'mitico', 'leyenda'].includes(s.rarity)); if (a.anim) expect(fs.existsSync(`public/${a.anim}`), s.id).toBe(true); }
  });
});

describe('the post on X with a code', () => {
  it('is shown only while open and always points at the own account', () => {
    const now = Date.parse('2026-12-29T12:00:00Z'), p = { id: '2005000000000000000', code: true, until: '2026-12-31T00:00:00Z' };
    expect(xPostOpen(p, now)).toBe(true);
    expect(xPostUrl(p)).toBe('https://x.com/inazurvivors/status/2005000000000000000');
    expect(xPostOpen(p, Date.parse(p.until))).toBe(false);
    expect(xPostOpen({ ...p, id: '1/../evil' }, now)).toBe(false);
    expect(xPostOpen(null, now)).toBe(false);
  });
});
