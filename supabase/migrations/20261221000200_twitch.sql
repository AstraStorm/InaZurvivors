-- 3.3 (author: «si hago streams de twitch si lo vinculan al juego ... en los directos obtengan pequeñas recompensas en el
-- juego y el entrenador Twitch», «que hayan drops muy raros», «vinculan con el codigo»): the Twitch account is linked to
-- the game account and watching the author's streams (twitch.tv/astrastorm_) pays small rewards and very rare drops.
-- * The game asks twitch_code for a code of 6 (30 min) and the player writes «!vincular CODE» in the stream's chat; the
--   edge function twitch-bot reads the chat (EventSub) and calls twitch_link_code. First link: 10.000 coins, once.
-- * While the stream is live, twitch-bot (pg_cron every 10 min) passes the chatters to twitch_tick: each linked one in
--   chat gets 1.500 coins a tick (12 ticks a stream at most, two hours) and a roll for a drop: 10 fichas (4 %), 2 Piedras
--   Alius (2 %), 3 Fichas EG (0,8 %) and the Entrenador Twitch (0,4 %, for sure at the 36th tick he is still missing).
-- * Everything reaches the game as gifts like the ones of Discord (20261221000000_discord_link.sql): a promo code of its
--   own (TW + 24 hex, never shown) in twitch_gifts, redeemed through redeem_code. The coins pile up in pending_coins and
--   become one gift when the game calls twitch_sync. redeem_code answers the coach as reward.coaches.

create table if not exists private.twitch_links (
  user_id uuid primary key references auth.users (id) on delete cascade,
  twitch_id text not null unique check (twitch_id ~ '^[0-9]{1,20}$'),
  twitch_login text not null default '' check (char_length(twitch_login) <= 40),
  linked_at timestamptz not null default now(),
  ticks_total integer not null default 0,
  pending_coins integer not null default 0,
  coach_given boolean not null default false
);
alter table private.twitch_links enable row level security;
revoke all on table private.twitch_links from public, anon, authenticated;

create table if not exists private.twitch_link_codes (
  code text primary key check (code ~ '^[A-Z0-9]{6}$'),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  expires_at timestamptz not null default (now() + interval '30 minutes')
);
alter table private.twitch_link_codes enable row level security;
revoke all on table private.twitch_link_codes from public, anon, authenticated;

create table if not exists private.twitch_gifts (
  code text primary key references private.promo_codes (code),
  user_id uuid not null references auth.users (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 200),
  created_at timestamptz not null default now()
);
create index if not exists twitch_gifts_user on private.twitch_gifts (user_id);
alter table private.twitch_gifts enable row level security;
revoke all on table private.twitch_gifts from public, anon, authenticated;

-- the first-link prize, once per Twitch account and once per game account
create table if not exists private.twitch_link_rewards (
  twitch_id text primary key,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.twitch_link_rewards enable row level security;
revoke all on table private.twitch_link_rewards from public, anon, authenticated;

-- ticks of each viewer in each stream (the cap of a stream) and the last tick (one every 8 min at most, whoever calls)
create table if not exists private.twitch_stream_ticks (
  stream_id text not null, twitch_id text not null, ticks integer not null default 0,
  primary key (stream_id, twitch_id)
);
alter table private.twitch_stream_ticks enable row level security;
revoke all on table private.twitch_stream_ticks from public, anon, authenticated;
create table if not exists private.twitch_state (
  id integer primary key default 1 check (id = 1), last_tick timestamptz
);
alter table private.twitch_state enable row level security;
revoke all on table private.twitch_state from public, anon, authenticated;
insert into private.twitch_state (id) values (1) on conflict do nothing;

create or replace function private.twitch_gift(p_user uuid, p_rewards jsonb, p_note text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare c text := 'TW' || upper(left(replace(gen_random_uuid()::text, '-', ''), 24));
begin
  insert into private.promo_codes (code, rewards) values (c, p_rewards);
  insert into private.twitch_gifts (code, user_id, note) values (c, p_user, left(p_note, 200));
  return c;
end $$;
revoke execute on function private.twitch_gift(uuid, jsonb, text) from public, anon, authenticated;

-- redeem_code as in 20261221000100_discord_reward.sql, plus coaches (answered as reward.coaches)
create or replace function private.redeem_code(p_code text, p_already_applied boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); c record; pool jsonb; pick integer; res jsonb; inserted integer;
  odds jsonb; total numeric; x numeric; r text;
begin
  select * into c from private.promo_codes where code = upper(trim(p_code)) and active;
  if not found then return jsonb_build_object('status', 'invalid'); end if;
  if p_already_applied then
    insert into private.promo_redemptions (user_id, code, result) values (uid, c.code, jsonb_build_object('guest', true))
    on conflict do nothing;
    get diagnostics inserted = row_count;
    return jsonb_build_object('status', case when inserted = 1 then 'linked' else 'used' end);
  end if;
  pool := c.rewards -> 'legendary_pool';
  odds := c.rewards -> 'rarity_odds';
  if odds is not null then
    -- rarity first by its weight (only rarities with footballers), then one of that rarity
    select sum((value)::numeric) into total from jsonb_each_text(odds) e
      where jsonb_array_length(coalesce(c.rewards -> 'rarity_pools' -> e.key, '[]')) > 0;
    x := random() * coalesce(total, 0);
    for r in select e.key from jsonb_each_text(odds) e
      where jsonb_array_length(coalesce(c.rewards -> 'rarity_pools' -> e.key, '[]')) > 0 order by (e.value)::numeric desc loop
      pool := c.rewards -> 'rarity_pools' -> r;
      x := x - (odds ->> r)::numeric;
      exit when x < 0;
    end loop;
  end if;
  pick := case when jsonb_array_length(coalesce(pool, '[]')) > 0 then (pool ->> floor(random() * jsonb_array_length(pool))::integer)::integer end;
  res := jsonb_build_object('tokens', coalesce((c.rewards ->> 'tokens')::integer, 0), 'coins', coalesce((c.rewards ->> 'coins')::integer, 0), 'player', pick,
    'eventTokens', coalesce((c.rewards ->> 'event_tokens')::integer, 0));
  if c.rewards ? 'eg_tokens' then res := res || jsonb_build_object('egTokens', (c.rewards ->> 'eg_tokens')::integer); end if;
  if c.rewards ? 'pennants' then res := res || jsonb_build_object('pennants', c.rewards -> 'pennants'); end if;
  if c.rewards ? 'players' then res := res || jsonb_build_object('players', c.rewards -> 'players'); end if;
  if coalesce((c.rewards ->> 'gold_key')::boolean, false) then res := res || jsonb_build_object('goldKey', true); end if;
  if c.rewards ? 'alius_stones' then res := res || jsonb_build_object('aliusStones', (c.rewards ->> 'alius_stones')::integer); end if;
  if c.rewards ? 'duel_players' then res := res || jsonb_build_object('duelPlayers', c.rewards -> 'duel_players'); end if;
  if c.rewards ? 'coaches' then res := res || jsonb_build_object('coaches', c.rewards -> 'coaches'); end if;
  insert into private.promo_redemptions (user_id, code, result) values (uid, c.code, res) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return jsonb_build_object('status', 'used'); end if;
  return jsonb_build_object('status', 'ok', 'reward', res);
end $$;
revoke execute on function private.redeem_code(text, boolean) from public, anon, authenticated;
grant execute on function private.redeem_code(text, boolean) to authenticated;

-- ---- the bot (service role) ----

-- «!vincular CODE» in the chat: links that Twitch account to the code's game account (a new link replaces the old one)
create or replace function public.twitch_link_code(p_code text, p_twitch_id text, p_login text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare t record; uname text; prize boolean := false;
begin
  delete from private.twitch_link_codes where expires_at < now();
  delete from private.twitch_link_codes where code = upper(trim(p_code)) returning * into t;
  if not found then return jsonb_build_object('status', 'expired'); end if;
  delete from private.twitch_links where user_id = t.user_id or twitch_id = p_twitch_id;
  insert into private.twitch_links (user_id, twitch_id, twitch_login) values (t.user_id, p_twitch_id, left(coalesce(p_login, ''), 40));
  if not exists (select 1 from private.twitch_link_rewards r where r.twitch_id = p_twitch_id or r.user_id = t.user_id) then
    perform private.twitch_gift(t.user_id, jsonb_build_object('coins', 10000), 'Premio por vincular Twitch');
    insert into private.twitch_link_rewards (twitch_id, user_id) values (p_twitch_id, t.user_id);
    prize := true;
  end if;
  select p.username into uname from public.profiles p where p.id = t.user_id;
  return jsonb_build_object('status', 'ok', 'username', uname, 'reward', prize);
end $$;

-- a tick of the live stream: p_viewers is [{id, login}] of the chatters now; answers the rare drops to cheer in chat
create or replace function public.twitch_tick(p_stream_id text, p_viewers jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare l record; n integer; x numeric; drops jsonb := '[]'::jsonb; paid integer := 0; d text;
begin
  update private.twitch_state set last_tick = now() where id = 1 and (last_tick is null or last_tick < now() - interval '8 minutes');
  if not found then return jsonb_build_object('status', 'early'); end if;
  for l in select k.* from private.twitch_links k
    where k.twitch_id in (select v ->> 'id' from jsonb_array_elements(coalesce(p_viewers, '[]'::jsonb)) v) loop
    insert into private.twitch_stream_ticks (stream_id, twitch_id, ticks) values (p_stream_id, l.twitch_id, 1)
      on conflict (stream_id, twitch_id) do update set ticks = private.twitch_stream_ticks.ticks + 1 returning ticks into n;
    continue when n > 12;
    paid := paid + 1;
    update private.twitch_links set ticks_total = ticks_total + 1, pending_coins = pending_coins + 1500,
      twitch_login = coalesce((select v ->> 'login' from jsonb_array_elements(p_viewers) v where v ->> 'id' = l.twitch_id limit 1), twitch_login)
      where user_id = l.user_id;
    d := null;
    x := random();
    if not l.coach_given and (x < 0.004 or l.ticks_total + 1 >= 36) then
      perform private.twitch_gift(l.user_id, jsonb_build_object('coaches', jsonb_build_array('twitch')), 'Drop de Twitch: Entrenador Twitch');
      update private.twitch_links set coach_given = true where user_id = l.user_id;
      d := 'coach';
    elsif x < 0.012 then perform private.twitch_gift(l.user_id, jsonb_build_object('eg_tokens', 3), 'Drop de Twitch: 3 Fichas EG'); d := 'eg';
    elsif x < 0.032 then perform private.twitch_gift(l.user_id, jsonb_build_object('alius_stones', 2), 'Drop de Twitch: 2 Piedras Alius'); d := 'alius';
    elsif x < 0.072 then perform private.twitch_gift(l.user_id, jsonb_build_object('tokens', 10), 'Drop de Twitch: 10 fichas'); d := 'tokens';
    end if;
    if d is not null then drops := drops || jsonb_build_object('login', l.twitch_login, 'drop', d); end if;
  end loop;
  delete from private.twitch_stream_ticks where stream_id <> p_stream_id;
  return jsonb_build_object('status', 'ok', 'paid', paid, 'drops', drops);
end $$;

revoke execute on function public.twitch_link_code(text, text, text), public.twitch_tick(text, jsonb) from public, anon, authenticated;
-- (the local test database has no service_role)
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.twitch_link_code(text, text, text), public.twitch_tick(text, jsonb) to service_role;
  end if;
end $$;

-- ---- the game (signed-in player) ----

-- a fresh code of 6 (no 0/O/1/I) for «!vincular CODE»; the older one of this account dies
create or replace function private.twitch_code() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); c text; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  delete from private.twitch_link_codes where user_id = uid or expires_at < now();
  loop
    c := (select string_agg(substr(abc, 1 + floor(random() * length(abc))::integer, 1), '') from generate_series(1, 6));
    exit when not exists (select 1 from private.twitch_link_codes where code = c);
  end loop;
  insert into private.twitch_link_codes (code, user_id) values (c, uid);
  return jsonb_build_object('code', c, 'expires_at', now() + interval '30 minutes');
end $$;
create or replace function public.twitch_code() returns jsonb language sql volatile security invoker set search_path = '' as $$
  select private.twitch_code() $$;

-- the linked Twitch name (null if none), the progress and the gifts not redeemed yet (the coins piled up become one)
create or replace function private.twitch_sync() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); l record;
begin
  select * into l from private.twitch_links where user_id = uid for update;
  if found and l.pending_coins > 0 then
    perform private.twitch_gift(uid, jsonb_build_object('coins', l.pending_coins), 'Directo de Twitch');
    update private.twitch_links set pending_coins = 0 where user_id = uid;
  end if;
  return jsonb_build_object(
    'twitch_name', l.twitch_login, 'ticks', coalesce(l.ticks_total, 0), 'coach', coalesce(l.coach_given, false),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object('code', g.code, 'note', g.note) order by g.created_at) from private.twitch_gifts g
      where g.user_id = uid and not exists (select 1 from private.promo_redemptions r where r.user_id = uid and r.code = g.code)), '[]'::jsonb));
end $$;
create or replace function public.twitch_sync() returns jsonb language sql volatile security invoker set search_path = '' as $$
  select private.twitch_sync() $$;

create or replace function private.twitch_unlink() returns void
language sql volatile security definer set search_path = '' as $$
  delete from private.twitch_links where user_id = private.real_user() $$;
create or replace function public.twitch_unlink() returns void language sql volatile security invoker set search_path = '' as $$
  select private.twitch_unlink() $$;

revoke execute on function private.twitch_code(), public.twitch_code(), private.twitch_sync(), public.twitch_sync(),
  private.twitch_unlink(), public.twitch_unlink() from public, anon, authenticated;
grant execute on function private.twitch_code(), public.twitch_code(), private.twitch_sync(), public.twitch_sync(),
  private.twitch_unlink(), public.twitch_unlink() to authenticated;
