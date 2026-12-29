/**
 * The link with Inazuma Rogue, end to end: the file given to their author (colab_inazuma_rogue) calls the edge function's
 * handler with signed Firebase-like tokens, and the handler runs the real migrations on PGlite.
 * IR_MIGRATIONS=<folder> runs it over the migrations of another branch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { citext } from '@electric-sql/pglite/contrib/citext';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { firebaseUser, handle, type Env } from '../supabase/functions/inazuma-rogue/handler';
import { ROGUE_EVENT } from '../src/data/rogue';

const here = path.resolve(__dirname, '..');
const LINK = '20261228000000_inazuma_rogue_link.sql';
const dir = process.env.IR_MIGRATIONS ?? path.join(here, 'supabase', 'migrations');
const sql = [...fs.readdirSync(dir).filter((f) => f.endsWith('.sql') && f !== LINK).sort().map((f) => path.join(dir, f)), path.join(here, 'supabase', 'migrations', LINK)]
  .map((f) => fs.readFileSync(f, 'utf-8')).join('\n');
const { crearEnlaceInaZurvivors } = new Function(`${fs.readFileSync(path.join(here, 'colab_inazuma_rogue', 'inazurvivors-link.js'), 'utf-8')}\nreturn { crearEnlaceInaZurvivors };`)() as { crearEnlaceInaZurvivors: (o: Record<string, unknown>) => Record<string, (...a: unknown[]) => Promise<any>> };

const EV = ROGUE_EVENT.link.id, PROJECT = 'proyecto-de-prueba', ORIGIN = 'https://rogue.example';
let db: PGlite, env: Env, pair: CryptoKeyPair;
const ids: Record<string, string> = Object.fromEntries(['ana', 'beto', 'carla', 'dani', 'eva'].map((u, i) => [u, `00000000-0000-0000-0000-00000000000${i + 1}`]));

const as = (role: string, user: string, q: string, p: unknown[] = []) => db.transaction(async (tx) => {
  await tx.query(`select set_config('test.uid', $1, true)`, [ids[user] ?? '']);
  await tx.exec(`set local role ${role}`);
  return ((await tx.query(q, p)).rows[0] as { r: any }).r;
});
const game = (user: string, fn: string, ...p: unknown[]) => as('authenticated', user, `select public.${fn}(${p.map((_, i) => `$${i + 1}`)}) as r`, p);

const b64 = (x: string | Uint8Array) => Buffer.from(x as string).toString('base64url');
async function token(sub: string, over: Record<string, unknown> = {}, head: Record<string, unknown> = {}, key = pair.privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const h = b64(JSON.stringify({ alg: 'RS256', kid: 'k1', ...head }));
  const c = b64(JSON.stringify({ aud: PROJECT, iss: `https://securetoken.google.com/${PROJECT}`, iat: now, auth_time: now, exp: now + 3600, sub, firebase: { sign_in_provider: 'google.com' }, ...over }));
  return `${h}.${c}.${b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${h}.${c}`))))}`;
}
const gen = () => crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']) as Promise<CryptoKeyPair>;

/** their game, for one of its players */
function rogue(uid: string, over: Record<string, unknown> = {}) {
  const save: string[] = [], got: unknown[] = [];
  const link = crearEnlaceInaZurvivors({ url: 'https://x.test/', obtenerToken: () => token(uid, over) });
  // what LEEME.md tells their game to do when it opens
  const recoger = async () => { for (const p of (await link.verPremios()).premios) { if (!save.includes(p.id)) { save.push(p.id); got.push(p.premio); } await link.marcarEntregado(p.id); } };
  return { ...link, recoger, save, got } as unknown as typeof link & { save: string[]; got: unknown[] };
}

beforeAll(async () => {
  pair = await gen();
  const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' };
  db = new PGlite({ extensions: { citext } });
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now(), last_sign_in_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner_id text, created_at timestamptz default now());
    alter table storage.objects enable row level security;
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;
    grant usage on schema storage, auth, public to anon, authenticated, service_role;
    grant execute on all functions in schema auth to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;`);
  await db.exec(sql);
  await db.exec(fs.readFileSync(path.join(here, 'supabase', 'migrations', LINK), 'utf-8')); // applying it twice is harmless
  for (const [u, id] of Object.entries(ids)) {
    await db.query('insert into auth.users (id, email) values ($1, $2)', [id, `${u}@example.test`]);
    await db.query('insert into public.profiles (id, username) values ($1, $2)', [id, `${u}_iz`]);
  }
  env = {
    project: PROJECT, origins: [ORIGIN], keys: async () => [jwk],
    rpc: (name, args) => as('service_role', '', `select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`)}) as r`, Object.values(args)),
  };
  vi.stubGlobal('fetch', (u: string, init: RequestInit) => handle(new Request(u, init), env));
}, 120000);

describe('Firebase tokens', () => {
  it('only a valid token of their project counts', async () => {
    expect(await firebaseUser(await token('u1'), env)).toEqual({ uid: 'u1', anonymous: false });
    const now = Math.floor(Date.now() / 1000);
    for (const bad of [
      await token('u1', { aud: 'otro' }), await token('u1', { iss: 'https://securetoken.google.com/otro' }), await token('u1', { exp: now - 1 }), await token('u1', { iat: now + 600 }),
      await token(''), await token('u1', {}, { alg: 'none' }), await token('u1', {}, { alg: 'HS256' }), await token('u1', {}, { kid: 'k2' }), await token('u1', {}, {}, (await gen()).privateKey), 'x', '', 'a.b.c',
    ]) expect(await firebaseUser(bad, env)).toBeNull();
    const [h, , s] = (await token('u1')).split('.'), other = (await token('u2')).split('.')[1];
    expect(await firebaseUser(`${h}.${other}.${s}`, env)).toBeNull();
    expect(await firebaseUser(await token('u1', { aud: '', iss: 'https://securetoken.google.com/' }), { ...env, project: '' })).toBeNull();
  });
  it('refuses anonymous accounts, no session and unknown origins', async () => {
    expect(await rogue('anon', { firebase: { sign_in_provider: 'anonymous' } }).verPremios()).toEqual({ error: 'needs_account', premios: [] });
    expect((await handle(new Request('https://x.test', { method: 'POST', body: '{}' }), env)).status).toBe(401);
    const pre = (origin: string) => handle(new Request('https://x.test', { method: 'OPTIONS', headers: { Origin: origin } }), env).then((r) => r.headers.get('Access-Control-Allow-Origin'));
    expect(await pre(ORIGIN)).toBe(ORIGIN);
    expect(await pre('https://malo.example')).toBeNull();
  });
});

describe('the link', () => {
  it('open from 1 to 15 January 2027, and the prize here is Rugares', async () => {
    const open = async (at: string) => ((await db.query(`select bool_and($1::timestamptz <@ during) as r from private.ir_events`, [at])).rows[0] as { r: boolean }).r;
    expect([await open('2026-12-31 23:59+01'), await open('2027-01-01 00:00+01'), await open('2027-01-15 23:59+01'), await open('2027-01-17 00:00+01')]).toEqual([false, true, true, false]);
    const cadena = (await db.query(`select '2027-01-24 12:00+01'::timestamptz <@ during as r from private.ir_events where game = 'inazuma-rogue'`)).rows[0];
    expect(cadena).toEqual({ r: true }); // late notices of a win before the 15th
    expect((await db.query(`select rewards from private.ir_events where game = 'inazuma-rogue'`)).rows).toEqual([{ rewards: { players: [900950] } }]);
    await db.query('update private.ir_events set during = null');
    await db.query(`update private.ir_events set rewards = null where game = 'inazuma-rogue'`);
  });

  it('nothing counts while closed; the players can not call the server side', async () => {
    expect(await game('ana', 'ir_win', EV)).toBe('closed');
    expect((await rogue('r_ana').avisar()).status).toBe('closed');
    for (const role of ['anon', 'authenticated']) await expect(as(role, 'ana', `select public.ir_remote_win('r_ana', $1) as r`, [EV])).rejects.toThrow(/permission denied/);
    await expect(as('anon', '', 'select public.ir_link_code() as r')).rejects.toThrow(/permission denied/);
    await expect(as('authenticated', 'ana', 'select count(*) as r from private.ir_links')).rejects.toThrow(/permission denied/);
    await db.query(`update private.ir_events set during = tstzrange(now() - interval '1 day', now() + interval '1 day')`);
  });

  it('beating the event here first and linking later: Shaxel there, once', async () => {
    expect(await game('ana', 'ir_win', EV)).toBe('ok');
    const { code } = await game('ana', 'ir_link_code');
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect((await game('ana', 'ir_link_code')).code).toBe(code);
    const r = rogue('r_ana');
    const ok = await r.vincular(` ${code.slice(0, 4).toLowerCase()}-${code.slice(4)} `, 'Ana Rogue');
    expect(ok).toMatchObject({ status: 'ok', linked: true, name: 'ana_iz', premios: [{ id: expect.stringMatching(/^[0-9a-f-]{36}$/), premio: 'shaxel', evento: EV }] });
    expect((await rogue('r_otro').vincular(code)).status).toBe('invalid'); // one use
    await r.recoger();
    await r.recoger();
    expect(r.got).toEqual(['shaxel']);
    expect(await game('ana', 'ir_sync')).toMatchObject({ linked: true, name: 'Ana Rogue', there: [{ event: EV, claimed: true }], gifts: [] });
  });

  it('a cut between giving and confirming neither loses nor repeats the prize', async () => {
    await game('beto', 'ir_win', EV);
    const r = rogue('r_beto');
    await r.vincular((await game('beto', 'ir_link_code')).code);
    const [p] = (await r.verPremios()).premios;
    expect((await rogue('r_ana').marcarEntregado(p.id)).status).toBe('none'); // somebody else's delivery
    r.save.push(p.id); // given and saved, never confirmed
    await r.recoger();
    expect(r.got).toEqual([]);
    expect((await r.verPremios()).premios).toEqual([]);
    expect((await r.marcarEntregado(p.id)).status).toBe('used');
    expect((await r.marcarEntregado('x')).error).toBe('id');
  });

  it('beating theirs: nothing while there is no prize set, then one through redeem_code', async () => {
    const r = rogue('r_ana');
    expect(await r.avisar()).toEqual({ status: 'ok', linked: true });
    expect((await game('ana', 'ir_sync')).gifts).toEqual([]);
    await db.query(`update private.ir_events set rewards = '{"players": [900950]}' where game = 'inazuma-rogue'`);
    const { gifts } = await game('ana', 'ir_sync');
    expect(gifts).toHaveLength(1);
    expect(await game('ana', 'redeem_code', gifts[0].code)).toMatchObject({ status: 'ok', reward: { players: [900950] } });
    expect((await game('ana', 'redeem_code', gifts[0].code)).status).toBe('used');
    await r.avisar();
    expect((await game('ana', 'ir_sync')).gifts).toEqual([]);
  });

  it('linking other accounts never pays again, in either direction', async () => {
    const second = rogue('r_ana2'); // Ana with a second Inazuma Rogue account
    await second.avisar();
    expect((await second.vincular((await game('ana', 'ir_link_code')).code)).premios).toEqual([]);
    expect((await game('ana', 'ir_sync')).gifts).toEqual([]);
    await game('carla', 'ir_win', EV); // and a second InaZurvivors account with the first one
    const first = rogue('r_ana');
    expect((await first.vincular((await game('carla', 'ir_link_code')).code)).premios).toEqual([]);
    expect((await game('carla', 'ir_sync')).gifts).toEqual([]);
  });

  it('expired codes and guessing', async () => {
    const { code } = await game('dani', 'ir_link_code');
    await db.query(`update private.ir_link_codes set expires_at = now() - interval '1 second'`);
    const r = rogue('r_dani');
    expect((await r.vincular(code)).status).toBe('invalid');
    for (let i = 0; i < 9; i++) expect((await r.vincular('AAAAAAAA')).status).toBe('invalid');
    expect((await r.vincular((await game('dani', 'ir_link_code')).code)).status).toBe('too_many');
  });

  it('unlinking, and deleting the account', async () => {
    const r = rogue('r_eva');
    await r.vincular((await game('eva', 'ir_link_code')).code);
    await game('eva', 'ir_unlink');
    expect(await r.verPremios()).toEqual({ linked: false, name: null, premios: [] });
    await r.vincular((await game('eva', 'ir_link_code')).code);
    await db.query('delete from auth.users where id = $1', [ids.eva]);
    expect((await r.verPremios()).linked).toBe(false);
  });
});
