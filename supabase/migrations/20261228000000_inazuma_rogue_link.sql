-- (author: «habria una manera de que se vinculen los dos juegos?») The InaZurvivors account and the Inazuma Rogue account
-- (Firebase) of the same player, linked once: beating the event of one game gives a prize in the other.
-- * The game asks ir_link_code (8 characters, 10 minutes, one use); the player types it in Inazuma Rogue.
-- * Inazuma Rogue only talks to the edge function inazuma-rogue, which checks the player's Firebase token and calls the
--   ir_remote_* functions with the service role. Nobody else can.
-- * Wins are kept even before linking; the prizes come when both things are done, whatever the order.
-- * Towards InaZurvivors a prize is a promo code of its own (IR + 24 hex, never shown), like the gifts of Discord: the game
--   redeems it through redeem_code, which is NOT redefined here. Towards Inazuma Rogue it is a pending line that their
--   game gives and then confirms.
-- * Both events (author): from 1 to 15 January 2027, both days included; wins are accepted one day more, for whoever finishes
--   at the last minute, and until the 24th for the Cadena: their game closes it by itself on the 15th and repeats the
--   notice if the connection fails (their author). Linking and collecting never close. To make them longer:
--     update private.ir_events set during = tstzrange('2027-01-01 00:00+01', '2027-01-30 00:00+01');
-- * Prizes (author): Shaxel there; here Rugares (900950), the Mixi Max of Ryugel and Gandares, for the «Cadena de InaZurvivors»
--   (5 matches with one life). With rewards null the wins are kept and nothing is given until there is a prize.

-- game = the one where the event is beaten; the prize is given in the other one
create table if not exists private.ir_events (
  game text not null check (game in ('inazurvivors', 'inazuma-rogue')),
  event text not null check (event ~ '^[a-z0-9_-]{3,40}$'),
  during tstzrange,
  -- inazurvivors: what Inazuma Rogue must give ({"player": "shaxel"}); inazuma-rogue: promo_codes.rewards
  rewards jsonb,
  primary key (game, event)
);
insert into private.ir_events (game, event, during, rewards) values
  ('inazurvivors', 'rogue-2027', tstzrange('2027-01-01 00:00+01', '2027-01-17 00:00+01'), '{"player": "shaxel"}'),
  ('inazuma-rogue', 'cadena_iz', tstzrange('2027-01-01 00:00+01', '2027-01-25 00:00+01'), '{"players": [900950]}')
on conflict do nothing;

create table if not exists private.ir_links (
  user_id uuid primary key references auth.users (id) on delete cascade,
  ir_uid text not null unique check (char_length(ir_uid) between 1 and 128),
  ir_name text not null default '' check (char_length(ir_name) <= 40),
  linked_at timestamptz not null default now()
);
create table if not exists private.ir_link_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique,
  expires_at timestamptz not null
);
-- wrong codes typed by each Inazuma Rogue account (10 an hour)
create table if not exists private.ir_link_tries (ir_uid text not null, at timestamptz not null default now());
create index if not exists ir_link_tries_uid on private.ir_link_tries (ir_uid, at);

create table if not exists private.ir_wins_here (
  user_id uuid not null references auth.users (id) on delete cascade,
  event text not null, at timestamptz not null default now(), primary key (user_id, event)
);
create table if not exists private.ir_wins_there (
  ir_uid text not null, event text not null, at timestamptz not null default now(), primary key (ir_uid, event)
);
-- each event pays once per account of BOTH games, so linking another account never pays again
create table if not exists private.ir_gifts_here (
  event text not null, ir_uid text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null references private.promo_codes (code),
  created_at timestamptz not null default now(),
  primary key (event, ir_uid), unique (event, user_id)
);
create table if not exists private.ir_gifts_there (
  id uuid not null unique default gen_random_uuid(), -- their author: a different id for each delivery
  event text not null, ir_uid text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(), claimed_at timestamptz,
  primary key (event, ir_uid), unique (event, user_id)
);

do $$ declare t text; begin
  foreach t in array array['ir_events', 'ir_links', 'ir_link_codes', 'ir_link_tries', 'ir_wins_here', 'ir_wins_there', 'ir_gifts_here', 'ir_gifts_there'] loop
    execute format('alter table private.%I enable row level security', t);
    execute format('revoke all on table private.%I from public, anon, authenticated', t);
  end loop;
end $$;

create or replace function private.ir_open(p_game text, p_event text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.ir_events e where e.game = p_game and e.event = p_event and now() <@ e.during) $$;

-- turns the wins of a linked pair into gifts, in both directions (safe to repeat)
create or replace function private.ir_settle(p_uid uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare l record; w record; c text;
begin
  select * into l from private.ir_links where user_id = p_uid for update;
  if not found then return; end if;
  insert into private.ir_gifts_there (event, ir_uid, user_id)
    select v.event, l.ir_uid, p_uid from private.ir_wins_here v join private.ir_events e on e.game = 'inazurvivors' and e.event = v.event
    where v.user_id = p_uid and e.rewards is not null
  on conflict do nothing;
  for w in select v.event, e.rewards from private.ir_wins_there v join private.ir_events e on e.game = 'inazuma-rogue' and e.event = v.event
    where v.ir_uid = l.ir_uid and e.rewards is not null
      and not exists (select 1 from private.ir_gifts_here g where g.event = v.event and (g.ir_uid = l.ir_uid or g.user_id = p_uid)) loop
    c := 'IR' || upper(left(replace(gen_random_uuid()::text, '-', ''), 24));
    insert into private.promo_codes (code, rewards) values (c, w.rewards);
    insert into private.ir_gifts_here (event, ir_uid, user_id, code) values (w.event, l.ir_uid, p_uid, c);
  end loop;
end $$;

-- ---- InaZurvivors (signed-in player) ----

create or replace function private.ir_link_code() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; b bytea; r record;
begin
  delete from private.ir_link_codes where expires_at < now();
  -- pressing the button again shows the same code while it has time left
  select * into r from private.ir_link_codes where user_id = uid and expires_at > now() + interval '2 minutes';
  if found then return jsonb_build_object('code', r.code, 'expires_at', r.expires_at); end if;
  for tries in 1..8 loop
    -- bytes 0-5 and 10-11 of the uuid: all random (6 and 8 carry its version)
    b := decode(replace(gen_random_uuid()::text, '-', ''), 'hex'); c := '';
    for i in 0..7 loop c := c || substr(alphabet, get_byte(b, case when i < 6 then i else i + 4 end) % 32 + 1, 1); end loop;
    begin
      insert into private.ir_link_codes (user_id, code, expires_at) values (uid, c, now() + interval '10 minutes')
      on conflict (user_id) do update set code = excluded.code, expires_at = excluded.expires_at;
      return jsonb_build_object('code', c, 'expires_at', now() + interval '10 minutes');
    exception when unique_violation then null; -- somebody has that code: another one
    end;
  end loop;
  raise exception 'no_code' using errcode = '54000';
end $$;

-- the link, the gifts waiting here and what waits in Inazuma Rogue
create or replace function private.ir_sync() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user();
begin
  perform private.ir_settle(uid);
  return jsonb_build_object(
    'linked', exists (select 1 from private.ir_links l where l.user_id = uid),
    'name', (select l.ir_name from private.ir_links l where l.user_id = uid),
    'wins', coalesce((select jsonb_agg(w.event) from private.ir_wins_here w where w.user_id = uid), '[]'::jsonb),
    'there', coalesce((select jsonb_agg(jsonb_build_object('event', g.event, 'claimed', g.claimed_at is not null)) from private.ir_gifts_there g where g.user_id = uid), '[]'::jsonb),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object('code', g.code, 'event', g.event) order by g.created_at) from private.ir_gifts_here g
      where g.user_id = uid and not exists (select 1 from private.promo_redemptions r where r.user_id = uid and r.code = g.code)), '[]'::jsonb));
end $$;

create or replace function private.ir_win(p_event text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user();
begin
  if exists (select 1 from private.ir_wins_here where user_id = uid and event = p_event) then return 'ok'; end if;
  if not private.ir_open('inazurvivors', p_event) then return 'closed'; end if;
  insert into private.ir_wins_here (user_id, event) values (uid, p_event) on conflict do nothing;
  perform private.ir_settle(uid);
  return 'ok';
end $$;

create or replace function private.ir_unlink() returns void
language sql volatile security definer set search_path = '' as $$
  delete from private.ir_links where user_id = private.real_user() $$;

create or replace function public.ir_link_code() returns jsonb language sql volatile security invoker set search_path = '' as $$ select private.ir_link_code() $$;
create or replace function public.ir_sync() returns jsonb language sql volatile security invoker set search_path = '' as $$ select private.ir_sync() $$;
create or replace function public.ir_win(p_event text) returns text language sql volatile security invoker set search_path = '' as $$ select private.ir_win(p_event) $$;
create or replace function public.ir_unlink() returns void language sql volatile security invoker set search_path = '' as $$ select private.ir_unlink() $$;

-- ---- Inazuma Rogue (service role, through the edge function: p_ir_uid is already verified) ----

create or replace function public.ir_remote_status(p_ir_uid text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare l record;
begin
  select k.user_id, p.username::text as username into l from private.ir_links k left join public.profiles p on p.id = k.user_id where k.ir_uid = p_ir_uid;
  if not found then return jsonb_build_object('linked', false, 'name', null, 'gifts', '[]'::jsonb); end if;
  perform private.ir_settle(l.user_id);
  return jsonb_build_object('linked', true, 'name', l.username,
    'gifts', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'prize', e.rewards ->> 'player', 'event', g.event) order by g.created_at)
      from private.ir_gifts_there g join private.ir_events e on e.game = 'inazurvivors' and e.event = g.event
      where g.ir_uid = p_ir_uid and g.user_id = l.user_id and g.claimed_at is null), '[]'::jsonb));
end $$;

create or replace function public.ir_remote_link(p_ir_uid text, p_name text, p_code text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare c record;
begin
  delete from private.ir_link_tries where at < now() - interval '1 hour';
  -- one at a time per account, or parallel guesses would all pass the count
  perform pg_advisory_xact_lock(hashtextextended('ir_link:' || p_ir_uid, 0));
  if (select count(*) from private.ir_link_tries where ir_uid = p_ir_uid) >= 10 then return jsonb_build_object('status', 'too_many'); end if;
  delete from private.ir_link_codes where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) and expires_at >= now() returning * into c;
  if not found then
    insert into private.ir_link_tries (ir_uid) values (p_ir_uid);
    return jsonb_build_object('status', 'invalid');
  end if;
  -- one account of each game: a new link replaces the old ones
  delete from private.ir_links where user_id = c.user_id or ir_uid = p_ir_uid;
  insert into private.ir_links (user_id, ir_uid, ir_name) values (c.user_id, p_ir_uid, left(coalesce(p_name, ''), 40));
  return jsonb_build_object('status', 'ok') || public.ir_remote_status(p_ir_uid);
end $$;

create or replace function public.ir_remote_win(p_ir_uid text, p_event text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare u uuid;
begin
  if not exists (select 1 from private.ir_wins_there where ir_uid = p_ir_uid and event = p_event) then
    if not private.ir_open('inazuma-rogue', p_event) then return jsonb_build_object('status', 'closed'); end if;
    insert into private.ir_wins_there (ir_uid, event) values (p_ir_uid, p_event) on conflict do nothing;
  end if;
  select user_id into u from private.ir_links where ir_uid = p_ir_uid;
  if u is not null then perform private.ir_settle(u); end if;
  return jsonb_build_object('status', 'ok', 'linked', u is not null);
end $$;

-- their game has given that delivery: never offered again ('ok' the first time, 'used' after)
create or replace function public.ir_remote_claim(p_ir_uid text, p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
begin
  update private.ir_gifts_there g set claimed_at = now() where g.id = p_id and g.ir_uid = p_ir_uid and g.claimed_at is null
    and exists (select 1 from private.ir_links l where l.ir_uid = g.ir_uid and l.user_id = g.user_id);
  if found then return jsonb_build_object('status', 'ok'); end if;
  return jsonb_build_object('status', case when exists (select 1 from private.ir_gifts_there g where g.id = p_id and g.ir_uid = p_ir_uid and g.claimed_at is not null) then 'used' else 'none' end);
end $$;

revoke execute on function private.ir_open(text, text), private.ir_settle(uuid),
  private.ir_link_code(), public.ir_link_code(), private.ir_sync(), public.ir_sync(), private.ir_win(text), public.ir_win(text), private.ir_unlink(), public.ir_unlink(),
  public.ir_remote_status(text), public.ir_remote_link(text, text, text), public.ir_remote_win(text, text), public.ir_remote_claim(text, uuid)
  from public, anon, authenticated;
grant execute on function private.ir_link_code(), public.ir_link_code(), private.ir_sync(), public.ir_sync(), private.ir_win(text), public.ir_win(text),
  private.ir_unlink(), public.ir_unlink() to authenticated;
-- (the local test database has no service_role)
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.ir_remote_status(text), public.ir_remote_link(text, text, text), public.ir_remote_win(text, text), public.ir_remote_claim(text, uuid) to service_role;
  end if;
end $$;
