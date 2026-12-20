-- 3.3 (author: «hay una manera de ver vinculado el discord con el juego, para poder dar cosas ... de alguna manera facil
-- x los jugadores»): the Discord account is linked to the game account and the admins give things from Discord.
-- * /vincular in Discord (Destin_Bot, edge function discord-bot) asks discord_link_token for a one-use token (15 min) and
--   answers with a button to inazurvivors.com/?discord=TOKEN; the game, signed in, calls discord_link(token): one click.
-- * /dar in Discord (admins) calls discord_give: the gift is a promo code of its own (DC + 24 hex, never shown) kept in
--   discord_gifts for that account. The game takes them with discord_sync and redeems them through redeem_code like any
--   code, so promo_redemptions records them and economy_cap / alius_credit already let the coins, tokens and stones
--   through.
-- * discord_link_token and discord_give are only for the service role (the bot); the game only links itself and reads
--   its own gifts.

create table if not exists private.discord_links (
  user_id uuid primary key references auth.users (id) on delete cascade,
  discord_id text not null unique check (discord_id ~ '^[0-9]{5,25}$'),
  discord_name text not null default '' check (char_length(discord_name) <= 64),
  linked_at timestamptz not null default now()
);
alter table private.discord_links enable row level security;
revoke all on table private.discord_links from public, anon, authenticated;

create table if not exists private.discord_link_tokens (
  token text primary key,
  discord_id text not null check (discord_id ~ '^[0-9]{5,25}$'),
  discord_name text not null default '' check (char_length(discord_name) <= 64),
  expires_at timestamptz not null default (now() + interval '15 minutes')
);
alter table private.discord_link_tokens enable row level security;
revoke all on table private.discord_link_tokens from public, anon, authenticated;

create table if not exists private.discord_gifts (
  code text primary key references private.promo_codes (code),
  user_id uuid not null references auth.users (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 200),
  given_by text not null default '' check (char_length(given_by) <= 64),
  created_at timestamptz not null default now()
);
create index if not exists discord_gifts_user on private.discord_gifts (user_id);
alter table private.discord_gifts enable row level security;
revoke all on table private.discord_gifts from public, anon, authenticated;

-- ---- the bot (service role) ----

-- a fresh token for that Discord account (its older ones die) and the game account it is linked to now, if any
create or replace function public.discord_link_token(p_discord_id text, p_name text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare t text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''); linked text;
begin
  delete from private.discord_link_tokens where expires_at < now() or discord_id = p_discord_id;
  insert into private.discord_link_tokens (token, discord_id, discord_name) values (t, p_discord_id, left(coalesce(p_name, ''), 64));
  select p.username into linked from private.discord_links l join public.profiles p on p.id = l.user_id where l.discord_id = p_discord_id;
  return jsonb_build_object('token', t, 'linked_as', linked);
end $$;

-- a gift for the game account linked to that Discord account: coins, tokens, event_tokens, alius_stones (0 or more each)
create or replace function public.discord_give(p_discord_id text, p_rewards jsonb, p_note text, p_by text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid; uname text; c text := 'DC' || upper(left(replace(gen_random_uuid()::text, '-', ''), 24)); r jsonb := '{}'::jsonb;
  k text; lim integer;
begin
  select l.user_id, p.username into uid, uname from private.discord_links l left join public.profiles p on p.id = l.user_id
    where l.discord_id = p_discord_id;
  if uid is null then return jsonb_build_object('status', 'unlinked'); end if;
  for k, lim in select * from (values ('coins', 1000000), ('tokens', 100000), ('event_tokens', 100000), ('alius_stones', 1000)) v(k, lim) loop
    if jsonb_typeof(p_rewards -> k) = 'number' and (p_rewards ->> k)::numeric > 0 then
      r := r || jsonb_build_object(k, least(lim, floor((p_rewards ->> k)::numeric))::integer);
    end if;
  end loop;
  if r = '{}'::jsonb then return jsonb_build_object('status', 'empty'); end if;
  insert into private.promo_codes (code, rewards) values (c, r);
  insert into private.discord_gifts (code, user_id, note, given_by) values (c, uid, left(coalesce(p_note, ''), 200), left(coalesce(p_by, ''), 64));
  return jsonb_build_object('status', 'ok', 'username', uname, 'rewards', r);
end $$;

revoke execute on function public.discord_link_token(text, text), public.discord_give(text, jsonb, text, text) from public, anon, authenticated;
-- (the local test database has no service_role)
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.discord_link_token(text, text), public.discord_give(text, jsonb, text, text) to service_role;
  end if;
end $$;

-- ---- the game (signed-in player) ----

create or replace function private.discord_link(p_token text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); t record;
begin
  delete from private.discord_link_tokens where token = p_token and expires_at >= now() returning * into t;
  if not found then return jsonb_build_object('status', 'expired'); end if;
  -- one Discord account per game account and the other way round: a new link replaces the old one
  delete from private.discord_links where user_id = uid or discord_id = t.discord_id;
  insert into private.discord_links (user_id, discord_id, discord_name) values (uid, t.discord_id, t.discord_name);
  return jsonb_build_object('status', 'ok', 'discord_name', t.discord_name);
end $$;
create or replace function public.discord_link(p_token text) returns jsonb language sql volatile security invoker set search_path = '' as $$
  select private.discord_link(p_token) $$;

-- the linked Discord name (null if none) and the gifts not redeemed yet
create or replace function private.discord_sync() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.real_user();
begin
  return jsonb_build_object(
    'discord_name', (select l.discord_name from private.discord_links l where l.user_id = uid),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object('code', g.code, 'note', g.note) order by g.created_at) from private.discord_gifts g
      where g.user_id = uid and not exists (select 1 from private.promo_redemptions r where r.user_id = uid and r.code = g.code)), '[]'::jsonb));
end $$;
create or replace function public.discord_sync() returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.discord_sync() $$;

create or replace function private.discord_unlink() returns void
language sql volatile security definer set search_path = '' as $$
  delete from private.discord_links where user_id = private.real_user() $$;
create or replace function public.discord_unlink() returns void language sql volatile security invoker set search_path = '' as $$
  select private.discord_unlink() $$;

revoke execute on function private.discord_link(text), public.discord_link(text), private.discord_sync(), public.discord_sync(),
  private.discord_unlink(), public.discord_unlink() from public, anon, authenticated;
grant execute on function private.discord_link(text), public.discord_link(text), private.discord_sync(), public.discord_sync(),
  private.discord_unlink(), public.discord_unlink() to authenticated;
