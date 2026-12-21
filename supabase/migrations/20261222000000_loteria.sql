-- 3.41 (author: «en españa mañana es la loteria nacional ... todos los jugadores que canjeen el codigo "LOTERIA" reciben un
-- ticket, se genera un numero aleatorio del 00000-99999. Para saber los ganadores iran vinculados a la loteria nacional
-- española ... Añade premios para primeros premios, segundos, etc»): the Inaz-Lotería.
-- * LOTERIA (one per account; author: «se podrá reclamar de ya, y durará hoy y mañana»: until 22-12 at 23:59) gives a ticket: the SERVER picks its number, so it
--   can't be chosen or changed; redeem_code answers it as reward.lotteryTicket.
-- * After the Sorteo Extraordinario de Navidad the author's numbers go into private.lottery_draw (published_at set).
-- * lottery_status tells the player his ticket, the draw and his prize; lottery_claim pays it once, as a gift code of his
--   own (LT + 24 hex, never shown) that the game redeems through redeem_code, like the Discord and Twitch gifts.
-- Prizes: El Gordo, 2.º, 3.º, the two 4.os, the eight 5.os, the last two figures of El Gordo and the reintegro (its last one).

create table if not exists private.lottery_tickets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  number integer not null check (number between 0 and 99999),
  created_at timestamptz not null default now()
);
alter table private.lottery_tickets enable row level security;
revoke all on table private.lottery_tickets from public, anon, authenticated;

create table if not exists private.lottery_draw (
  id text primary key,
  gordo integer check (gordo between 0 and 99999),
  segundo integer check (segundo between 0 and 99999),
  tercero integer check (tercero between 0 and 99999),
  cuartos integer[] not null default '{}',
  quintos integer[] not null default '{}',
  published_at timestamptz
);
alter table private.lottery_draw enable row level security;
revoke all on table private.lottery_draw from public, anon, authenticated;
insert into private.lottery_draw (id) values ('navidad-2026') on conflict do nothing;

create table if not exists private.lottery_claims (
  user_id uuid primary key references auth.users (id) on delete cascade,
  category text not null,
  code text not null references private.promo_codes (code),
  created_at timestamptz not null default now()
);
alter table private.lottery_claims enable row level security;
revoke all on table private.lottery_claims from public, anon, authenticated;

-- what each prize pays (promo code rewards)
create or replace function private.lottery_rewards(p_category text) returns jsonb language sql immutable set search_path = '' as $$
  select case p_category
    when 'gordo' then '{"tokens": 2000, "coins": 1000000, "eg_tokens": 15, "alius_stones": 10}'::jsonb
    when 'segundo' then '{"tokens": 1000, "coins": 500000, "eg_tokens": 8, "alius_stones": 5}'::jsonb
    when 'tercero' then '{"tokens": 600, "coins": 250000, "eg_tokens": 5, "alius_stones": 3}'::jsonb
    when 'cuarto' then '{"tokens": 300, "coins": 150000, "eg_tokens": 3}'::jsonb
    when 'quinto' then '{"tokens": 150, "coins": 75000, "eg_tokens": 2}'::jsonb
    when 'dos_cifras' then '{"tokens": 50, "coins": 20000}'::jsonb
    when 'reintegro' then '{"tokens": 15}'::jsonb
  end $$;

-- the prize of a number in a published draw (the best one), null if none
create or replace function private.lottery_category(p_number integer, d private.lottery_draw) returns text language sql immutable set search_path = '' as $$
  select case
    when d.published_at is null or d.gordo is null then null
    when p_number = d.gordo then 'gordo'
    when p_number = d.segundo then 'segundo'
    when p_number = d.tercero then 'tercero'
    when p_number = any (d.cuartos) then 'cuarto'
    when p_number = any (d.quintos) then 'quinto'
    when p_number % 100 = d.gordo % 100 then 'dos_cifras'
    when p_number % 10 = d.gordo % 10 then 'reintegro'
  end $$;

insert into private.promo_codes (code, rewards) values ('LOTERIA', '{"lottery": true, "until": "2026-12-23T00:00:00+01:00"}')
on conflict (code) do update set rewards = excluded.rewards, active = true;

-- redeem_code as in 20261221000200_twitch.sql, plus the lottery ticket (answered as reward.lotteryTicket) and its closing
create or replace function private.redeem_code(p_code text, p_already_applied boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); c record; pool jsonb; pick integer; res jsonb; inserted integer;
  odds jsonb; total numeric; x numeric; r text; ticket integer;
begin
  select * into c from private.promo_codes where code = upper(trim(p_code)) and active;
  if not found then return jsonb_build_object('status', 'invalid'); end if;
  if c.rewards ? 'until' and now() >= (c.rewards ->> 'until')::timestamptz then return jsonb_build_object('status', 'closed'); end if;
  if p_already_applied then
    if c.rewards ? 'lottery' then return jsonb_build_object('status', 'invalid'); end if; -- a guest has no ticket to link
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
  if c.rewards ? 'lottery' then
    insert into private.lottery_tickets (user_id, number) values (uid, floor(random() * 100000)::integer) on conflict do nothing;
    select t.number into ticket from private.lottery_tickets t where t.user_id = uid;
    res := res || jsonb_build_object('lotteryTicket', ticket);
  end if;
  insert into private.promo_redemptions (user_id, code, result) values (uid, c.code, res) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return jsonb_build_object('status', 'used'); end if;
  return jsonb_build_object('status', 'ok', 'reward', res);
end $$;
revoke execute on function private.redeem_code(text, boolean) from public, anon, authenticated;
grant execute on function private.redeem_code(text, boolean) to authenticated;

-- the player's ticket, the draw (once published) and his prize
create or replace function private.lottery_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.real_user(); t integer; d private.lottery_draw; cl record;
begin
  select number into t from private.lottery_tickets where user_id = uid;
  select * into d from private.lottery_draw where id = 'navidad-2026';
  select * into cl from private.lottery_claims where user_id = uid;
  return jsonb_build_object('ticket', t,
    'draw', case when d.published_at is not null then jsonb_build_object('gordo', d.gordo, 'segundo', d.segundo, 'tercero', d.tercero, 'cuartos', to_jsonb(d.cuartos), 'quintos', to_jsonb(d.quintos)) end,
    'prize', case when t is not null then private.lottery_category(t, d) end,
    -- claimed once its gift code is redeemed (a claim cut halfway shows «Cobrar» again and lottery_claim answers the same code)
    'claimed', cl.user_id is not null and exists (select 1 from private.promo_redemptions r where r.user_id = uid and r.code = cl.code));
end $$;
create or replace function public.lottery_status() returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.lottery_status() $$;

-- pays the prize once: a gift code of this account that the game redeems right away (an unredeemed one is answered again)
create or replace function private.lottery_claim() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); t integer; d private.lottery_draw; cat text; c text; cl record;
begin
  select number into t from private.lottery_tickets where user_id = uid;
  if t is null then return jsonb_build_object('status', 'no_ticket'); end if;
  select * into d from private.lottery_draw where id = 'navidad-2026';
  if d.published_at is null then return jsonb_build_object('status', 'not_yet'); end if;
  cat := private.lottery_category(t, d);
  if cat is null then return jsonb_build_object('status', 'none'); end if;
  select * into cl from private.lottery_claims where user_id = uid;
  if found then
    return jsonb_build_object('status', case when exists (select 1 from private.promo_redemptions r where r.user_id = uid and r.code = cl.code) then 'claimed' else 'ok' end,
      'category', cl.category, 'code', cl.code);
  end if;
  c := 'LT' || upper(left(replace(gen_random_uuid()::text, '-', ''), 24));
  insert into private.promo_codes (code, rewards) values (c, private.lottery_rewards(cat));
  insert into private.lottery_claims (user_id, category, code) values (uid, cat, c);
  return jsonb_build_object('status', 'ok', 'category', cat, 'code', c);
end $$;
create or replace function public.lottery_claim() returns jsonb language sql volatile security invoker set search_path = '' as $$
  select private.lottery_claim() $$;

revoke execute on function private.lottery_rewards(text), private.lottery_category(integer, private.lottery_draw) from public, anon, authenticated;
revoke execute on function private.lottery_status(), public.lottery_status(), private.lottery_claim(), public.lottery_claim() from public, anon, authenticated;
grant execute on function private.lottery_status(), public.lottery_status(), private.lottery_claim(), public.lottery_claim() to authenticated;
