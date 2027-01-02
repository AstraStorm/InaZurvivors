/** The gift events' migration run on PGlite (a real Postgres) over every migration before it: who can collect, when and how many times. */
import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { citext } from '@electric-sql/pglite/contrib/citext';
import { beforeAll, describe, expect, it } from 'vitest';

const dir = path.resolve(__dirname, '..', 'supabase', 'migrations'), MINE = '20270103000000_gift_events.sql';
const read = (f: string) => fs.readFileSync(path.join(dir, f), 'utf-8');
const IDS = ['1085-llama-origen', '900401-tormenta', '157-divinidad'];
const ids: Record<string, string> = Object.fromEntries(['ana', 'beto', 'carla'].map((u, i) => [u, `00000000-0000-0000-0000-00000000000${i + 1}`]));
let db: PGlite;
const as = (role: string, user: string, q: string, p: unknown[] = []) => db.transaction(async (tx) => {
  await tx.query(`select set_config('test.uid', $1, true)`, [ids[user] ?? '']);
  await tx.exec(`set local role ${role}`);
  return (await tx.query(q, p)).rows as Record<string, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any
});
const state = (user = '') => as(user ? 'authenticated' : 'anon', user, 'select * from public.gift_events_state()');
const claim = async (user: string) => (await as('authenticated', user, `select public.gift_event_claim('pioneros') as r`))[0].r as { claimed: string; skins: string[] };
const dates = (from: string | null, to: string | null) => db.query(`update private.gift_events set starts_at = ${from ?? 'null'}, ends_at = ${to ?? 'null'} where id = 'pioneros'`);

beforeAll(async () => {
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
  await db.exec(fs.readdirSync(dir).filter((f) => f.endsWith('.sql') && f < MINE).sort().map(read).join('\n'));
  for (const [u, id] of Object.entries(ids)) {
    await db.query('insert into auth.users (id, email) values ($1, $2)', [id, `${u}@example.test`]);
    await db.query('insert into public.profiles (id, username) values ($1, $2)', [id, `${u}_iz`]);
  }
  await db.exec(read(MINE));
  await db.exec(read(MINE)); // running it twice is harmless
}, 120000);

describe('gift events in the database', () => {
  it('asleep after the migration: nobody sees it and nobody can collect it', async () => {
    expect(await state()).toEqual([]); expect(await state('ana')).toEqual([]);
    await expect(claim('ana')).rejects.toThrow('gift_closed');
    await as('authenticated', 'ana', `select public.gift_event_seen('pioneros')`);
    expect((await db.query('select * from private.gift_event_claims')).rows).toEqual([]);
  });
  it('the players can neither open it nor touch the tables', async () => {
    for (const role of ['anon', 'authenticated']) for (const q of [`select private.gift_event_open('pioneros')`, 'select * from private.gift_event_claims', `update private.gift_events set starts_at = now(), ends_at = now() + interval '1 day'`])
      await expect(as(role, 'ana', q)).rejects.toThrow(/permission denied/);
  });
  it('opened, it lasts its 7 days; a guest sees the dates but cannot collect', async () => {
    await db.query(`select private.gift_event_open('pioneros')`);
    const [g] = await state();
    expect(g).toMatchObject({ id: 'pioneros', claimed: null, seen: null, skins: IDS });
    expect(+g.to - +g.from).toBe(7 * 86_400_000);
    await expect(as('anon', '', `select public.gift_event_claim('pioneros')`)).rejects.toThrow();
  });
  it('seen is kept in the account, and does not count as collected', async () => {
    await as('authenticated', 'ana', `select public.gift_event_seen('pioneros')`);
    expect((await state('ana'))[0]).toMatchObject({ claimed: null }); expect((await state('ana'))[0].seen).not.toBeNull(); expect((await state('beto'))[0].seen).toBeNull();
  });
  it('collected once: repeating gives the same answer, and one row stays', async () => {
    const all = await Promise.all([claim('ana'), claim('ana'), claim('ana')]);
    expect(all[0].skins).toEqual(IDS); for (const r of all) expect(r).toEqual(all[0]);
    expect((await db.query(`select status, skins from private.gift_event_claims where user_id = '${ids.ana}'`)).rows).toEqual([{ status: 'reclamada', skins: IDS }]);
    expect((await state('ana'))[0].claimed).not.toBeNull(); expect((await state('beto'))[0].claimed).toBeNull();
  });
  it('once over: who collected gets the skins back on any device; the rest cannot collect any more', async () => {
    await dates(`now() - interval '8 days'`, `now() - interval '1 day'`);
    expect((await claim('ana')).skins).toEqual(IDS); expect((await state('ana'))[0].skins).toEqual(IDS);
    await expect(claim('beto')).rejects.toThrow('gift_closed'); expect(await state('beto')).toEqual([]);
  });
  it('the others see the skin only if the account collected it', async () => {
    for (const u of ['ana', 'beto']) await db.query(`insert into public.saves (user_id, data) values ($1, $2)`, [ids[u], { skins: { owned: ['157-divinidad', '2-rubi'], on: { 157: '157-divinidad', 2: '2-rubi' } } }]);
    const r = await as('anon', '', `select * from public.profile_skins(array['ana_iz', 'beto_iz'])`), of = (u: string) => r.find((x) => x.username === u)!.skins;
    expect(of('ana_iz')).toEqual({ 157: '157-divinidad', 2: '2-rubi' }); expect(of('beto_iz')).toEqual({ 2: '2-rubi' });
  });
});
