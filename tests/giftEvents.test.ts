/** Skins FUNDADOR (animated) and the gift events: «Pioneros de InaZurvivors». */
import fs from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { SKIN_ANIMS, skinAnim } from '../src/data/skinAnims';
import { allNews } from '../src/data/news';
import { GIFT_EVENTS, claimGift, giftNow, giftPhase, giftSeen, giftSync, markGiftSeen, type GiftState } from '../src/systems/giftEvents';
import { migrate, newSave as blank, type SaveData } from '../src/systems/save';
import { SKINS, SKIN_BY_ID, SKIN_ROTATIONS, buySkin, grantSkins, hasSkin, skinBlock, skinSaleEnd, wearSkin, wornSkin } from '../src/systems/skins';
import { SkinPixels } from '../src/ui/skinPixels';

const manifest = JSON.parse(fs.readFileSync('public/generated/manifest.json', 'utf8')) as { roster: { id: number; name: string }[]; skins: unknown };
const IDS = ['1085-llama-origen', '900401-tormenta', '157-divinidad'];
const newSave = () => blank([1, 2], 1);
const NOW = Date.parse('2027-02-01T12:00:00Z'), DAY = 86_400_000, iso = (t: number) => new Date(t).toISOString();
const on = (o: Partial<GiftState> = {}): GiftState => ({ id: 'pioneros', from: iso(NOW - DAY), to: iso(NOW + 6 * DAY), claimed: null, seen: null, skins: [...IDS], ...o });
const sql = fs.readFileSync('supabase/migrations/20270103000000_gift_events.sql', 'utf8');

/** the pixels of a PNG (RGBA, 64x64), read with Node alone */
async function png(file: string) {
  const b = fs.readFileSync(file), { inflateSync } = await import('node:zlib'), idat: Buffer[] = [];
  expect([b.readUInt32BE(16), b.readUInt32BE(20), b[24], b[25]], file).toEqual([64, 64, 8, 6]);
  for (let p = 8; p < b.length;) { const n = b.readUInt32BE(p); if (b.toString('latin1', p + 4, p + 8) === 'IDAT') idat.push(b.subarray(p + 8, p + 8 + n)); p += n + 12; }
  const raw = inflateSync(Buffer.concat(idat)), out = new Uint8ClampedArray(64 * 64 * 4);
  for (let y = 0; y < 64; y++) {
    const f = raw[y * 257];
    for (let x = 0; x < 256; x++) {
      const i = y * 256 + x, l = x > 3 ? out[i - 4] : 0, u = y ? out[i - 256] : 0, c = x > 3 && y ? out[i - 260] : 0, q = l + u - c, a = Math.abs(q - l), d = Math.abs(q - u), e = Math.abs(q - c);
      out[i] = (raw[y * 257 + 1 + x] + [0, l, u, (l + u) >> 1, a <= d && a <= e ? l : d <= e ? u : c][f]) & 255;
    }
  }
  return out;
}

describe('rarity FUNDADOR', () => {
  it('three skins, each with its portrait, its animation and its footballer', () => {
    expect(SKINS.filter((s) => s.rarity === 'fundador').map((s) => s.id)).toEqual(IDS);
    const names = ['Axel Blaze Encapuchado', 'Super Zanark', 'Byron Love'];
    IDS.forEach((id, i) => {
      const p = manifest.roster.find((r) => r.id === SKIN_BY_ID.get(id)!.player)!, art = (manifest.skins as Record<string, { mug: string; head: string; full?: boolean }>)[id];
      expect(p.name).toBe(names[i]);
      expect(skinAnim(id)).not.toBeNull();
      expect(art.full).toBe(true); expect(fs.existsSync(`public/${art.head}`)).toBe(true); // its own field sprite
      expect(fs.existsSync(`public/${art.mug}`)).toBe(true);
    });
  });
  it('never on sale, with any number of tickets and on any day', () => {
    const s = newSave();
    s.skins = { tickets: 999, owned: [], on: {} };
    for (const r of SKIN_ROTATIONS) expect(r.sets).not.toContain(0);
    for (const id of IDS) {
      s.owned[String(SKIN_BY_ID.get(id)!.player)] = { stars: 1, copies: 1, obtainedAt: '' } as never;
      for (const t of [NOW, NOW - 30 * DAY, NOW + 400 * DAY]) { expect(skinSaleEnd(SKIN_BY_ID.get(id)!, t)).toBe(0); expect(skinBlock(s, id, t)).not.toBeNull(); expect(buySkin(s, id, t)).toBe(false); }
    }
    expect(s.skins).toEqual({ tickets: 999, owned: [], on: {} });
  });
  it('kept without the footballer, put on only with him, never by itself', () => {
    const s = newSave(); delete s.owned['157'];
    expect(grantSkins(s, IDS)).toBe(true); expect(grantSkins(s, IDS)).toBe(false);
    expect(s.skins!.owned).toEqual(IDS); expect(s.skins!.on).toEqual({});
    expect(wearSkin(s, 157, '157-divinidad')).toBe(false);
    s.owned['157'] = { stars: 1, copies: 1, obtainedAt: '' } as never;
    expect(wearSkin(s, 157, '157-divinidad')).toBe(true); expect(wornSkin(s, 157)?.id).toBe('157-divinidad');
  });
});

describe('animated portraits', () => {
  it('keep moving when the screen is redrawn (.still freezes the rest)', () => {
    expect(fs.readFileSync('src/styleSkins.css', 'utf8')).toMatch(/\.still \.mug\.sk-live \{ animation-name: sk-live !important/);
  });
  for (const id of IDS) it(`${id}: the author's pixels, the face never covered, nothing lost`, async () => {
    const px = await png(`public/generated/skins/${id}_mug.png`), def = SKIN_ANIMS[id], pad = 8, p = new SkinPixels(px, def, pad), at = (x: number, y: number) => ((y + pad) * (64 + pad * 2) + x + pad) * 4;
    const still = p.still().slice();
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4, j = at(x, y); expect(px[i + 3] ? [...still.subarray(j, j + 4)] : 0).toEqual(px[i + 3] ? [...px.subarray(i, i + 4)] : 0); }
    const eyes = def.eyes!.boxes, lids = [def.eyes!.lid, def.eyes!.line].map(String), frames = new Set<string>();
    let worst = 0;
    for (let t = 0; t < 26; t += 1 / 15) {
      const o = p.draw(t); let far = 0;
      for (let y = def.face[1]; y < def.face[3]; y++) for (let x = def.face[0]; x < def.face[2]; x++) {
        const j = at(x, y), i = (y * 64 + x) * 4;
        if (!px[i + 3] || eyes.some((b) => x >= b[0] && x < b[2] && y >= b[1] && y < b[3]) || lids.includes(String([...o.subarray(j, j + 3)]))) continue;
        expect(o[j + 3]).toBe(255);
        if (Math.abs(o[j] - px[i]) + Math.abs(o[j + 1] - px[i + 1]) + Math.abs(o[j + 2] - px[i + 2]) > 150) far++;
      }
      worst = Math.max(worst, far / ((def.face[2] - def.face[0]) * (def.face[3] - def.face[1])));
      frames.add(String(o.reduce((a, v, k) => (a * 31 + v * (k % 251)) >>> 0, 7)));
    }
    expect(worst).toBeLessThan(.12); // hair or gold next to the face may move or shine; the face stays
    expect(frames.size).toBeGreaterThan(60);
  });
});

describe('gift event «Pioneros»', () => {
  let s: SaveData;
  beforeEach(() => { s = newSave(); giftSync(s, []); });
  it('without dates in the server there is no event: no slide, no news', () => {
    expect(giftNow(NOW)).toBeNull(); expect(giftPhase('pioneros', NOW)).toBe('cerrado');
    expect(allNews(null as never, NOW).some((n) => n.id === 'pioneros')).toBe(false);
  });
  it('opens, is collected once and closes by itself; the skins stay', async () => {
    giftSync(s, [on()]);
    expect(giftNow(NOW)).toMatchObject({ phase: 'pendiente', left: 6 * DAY });
    expect(allNews(null as never, NOW).some((n) => n.id === 'pioneros')).toBe(true);
    let calls = 0; const ask = async () => { calls++; return { claimed: iso(NOW), skins: [...IDS] }; };
    await Promise.all([claimGift(s, 'pioneros', ask), claimGift(s, 'pioneros', ask)]); // two taps
    expect(calls).toBe(2); expect(s.skins!.owned).toEqual(IDS); expect(s.skins!.on).toEqual({});
    expect(giftPhase('pioneros', NOW)).toBe('reclamado');
    expect(giftPhase('pioneros', NOW + 7 * DAY)).toBe('cerrado');
    expect(IDS.every((id) => hasSkin(s, id))).toBe(true);
  });
  it('if the delivery fails nothing enters the save and it can be tried again', async () => {
    giftSync(s, [on()]);
    await expect(claimGift(s, 'pioneros', async () => { throw new Error('x'); })).rejects.toThrow();
    expect(s.skins?.owned ?? []).toEqual([]); expect(giftPhase('pioneros', NOW)).toBe('pendiente');
  });
  it('another device, or the page closed in the middle: the server gives them back', () => {
    expect(giftSync(s, [on({ claimed: iso(NOW) })])).toBe(true); expect(s.skins!.owned).toEqual(IDS);
    expect(giftSync(s, [on({ claimed: iso(NOW) })])).toBe(false);
  });
  it('the notice, once: in this save or in the account', () => {
    giftSync(s, [on()]); expect(giftSeen(s, 'pioneros')).toBe(false);
    markGiftSeen(s, 'pioneros'); markGiftSeen(s, 'pioneros');
    expect(s.giftSeen).toEqual(['pioneros']); expect(migrate(JSON.parse(JSON.stringify(s)), [1], 1).giftSeen).toEqual(['pioneros']);
    const other = newSave(); giftSync(other, [on({ seen: iso(NOW) })]); expect(giftSeen(other, 'pioneros')).toBe(true);
  });
  it('the migration: same skins as the game, asleep, one row per account and nothing open to the players', () => {
    for (const e of GIFT_EVENTS) expect(sql).toContain(`('${e.id}', array[${e.skins.map((k) => `'${k}'`).join(', ')}])`);
    expect(sql).toContain('insert into private.gift_events (id, skins) values'); // no dates
    expect(sql).toContain('primary key (event_id, user_id)');
    expect(sql).not.toMatch(/^\s*select private\.gift_event_open/m);
    expect(sql).not.toMatch(/(update|delete from|insert into) public\.(saves|profiles)/);
    expect(sql).toMatch(/revoke all on private\.gift_events, private\.gift_event_claims from public, anon, authenticated/);
    expect(sql).not.toMatch(/grant[^;]*gift_event_open/);
  });
  it('the test panel is loaded only in development', () => {
    expect(fs.readFileSync('src/main.ts', 'utf8')).toMatch(/import\.meta\.env\.DEV && new URLSearchParams\(location\.search\)\.has\('pioneros'\)/);
  });
});
