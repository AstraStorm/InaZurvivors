-- 3.0 (author: «añade un codigo para conseguir 10 piedra alius ... y añade un mini evento que otorgue otras 10 piedras
-- alius ... sube mañana lo del bingo»):
-- * code ALIUS10: 10 Piedras Alius, once per account (promo_codes.rewards.alius_stones, answered as reward.aliusStones);
-- * the Reto de la Piedra Alius (src/systems/aliusEvent.ts): 5 arenas won on rank A+ from 1-12 12:00 to 8-12 12:00 give
--   10 stones, claimed here once per account (alius_event_claim);
-- * alius_cap (20261117000000_alius_stones.sql) cut any jump above old + 6 + 2/h, so both are now credited to the stones
--   budget like the coins of the promo codes and the bingo: economy_cap passes what was granted since the last write;
-- * the Bingo Inazuma starts a day earlier: 1-12 12:00 (client BINGO.from), claims until a day after its end.

-- Bingo: 21 days from 1-12 12:00 end on 22-12 12:00; claims accepted until 23-12 12:00
create or replace function private.bingo_window(p_event text) returns tstzrange language sql immutable set search_path = '' as $$
  select case p_event when 'bingo-2026-12' then tstzrange('2026-12-01 12:00:00+01', '2026-12-23 12:00:00+01') end $$;

-- ALIUS10
insert into private.promo_codes (code, rewards) values ('ALIUS10', jsonb_build_object('alius_stones', 10))
on conflict (code) do update set rewards = excluded.rewards, active = true;

-- redeem_code as in 20261112000900_ina303.sql, plus alius_stones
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
  insert into private.promo_redemptions (user_id, code, result) values (uid, c.code, res) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return jsonb_build_object('status', 'used'); end if;
  return jsonb_build_object('status', 'ok', 'reward', res);
end $$;
revoke execute on function private.redeem_code(text, boolean) from public, anon, authenticated;
grant execute on function private.redeem_code(text, boolean) to authenticated;

-- Reto de la Piedra Alius
create table if not exists private.alius_event_claims (
  user_id uuid not null references auth.users (id) on delete cascade,
  event text not null,
  stones integer not null,
  claimed_at timestamptz not null default now(),
  primary key (user_id, event)
);
alter table private.alius_event_claims enable row level security;
revoke all on table private.alius_event_claims from public, anon, authenticated;

-- open window and stones of each challenge (claims a day after the end too, for a win finished at the last minute)
create or replace function private.alius_event(p_event text, out during tstzrange, out stones integer) language sql immutable set search_path = '' as $$
  select case p_event when 'alius-reto-2026-12' then tstzrange('2026-12-01 12:00:00+01', '2026-12-09 12:00:00+01') end,
    case p_event when 'alius-reto-2026-12' then 10 end $$;

create or replace function private.alius_event_claim(p_event text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); ev record; n integer;
begin
  select * into ev from private.alius_event(p_event);
  if ev.during is null or not (now() <@ ev.during) then raise exception 'alius_event_closed' using errcode = 'P0001'; end if;
  insert into private.alius_event_claims (user_id, event, stones) values (uid, p_event, ev.stones) on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('paid', n > 0, 'stones', case when n > 0 then ev.stones else 0 end);
end $$;
create or replace function public.alius_event_claim(p_event text) returns jsonb language sql volatile security invoker set search_path = '' as $$
  select private.alius_event_claim(p_event) $$;
revoke execute on function private.alius_event_claim(text), public.alius_event_claim(text) from public, anon, authenticated;
grant execute on function private.alius_event_claim(text), public.alius_event_claim(text) to authenticated;

-- the stones granted by the server (codes, challenges) since the last write
create or replace function private.alius_credit(p_uid uuid, p_since timestamptz) returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce((select sum((r.result ->> 'aliusStones')::numeric) from private.promo_redemptions r
      where r.user_id = p_uid and r.result ? 'aliusStones' and r.created_at > coalesce(p_since, '-infinity'::timestamptz)), 0)
    + coalesce((select sum(e.stones) from private.alius_event_claims e
      where e.user_id = p_uid and e.claimed_at > coalesce(p_since, '-infinity'::timestamptz)), 0) $$;
revoke all on function private.alius_credit(uuid, timestamptz) from public, anon, authenticated;

-- alius_cap as in 20261117000000_alius_stones.sql, with the server's grants added to the budget (p_credit)
drop function if exists private.alius_cap(jsonb, jsonb, timestamptz);
create or replace function private.alius_cap(p_new jsonb, p_old jsonb, p_since timestamptz, p_credit numeric default 0) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare
  alius_cost constant integer := 10;
  hours numeric := greatest(0, extract(epoch from (now() - coalesce(p_since, now()))) / 3600);
  new_s numeric; old_s numeric; budget numeric; paid integer := 0;
  old_keys text[] := '{}'; keep jsonb := '[]'::jsonb; k text;
  out jsonb := p_new;
begin
  if jsonb_typeof(p_new -> 'alius') <> 'object' then return out; end if;
  new_s := case when jsonb_typeof(p_new -> 'alius' -> 'stones') = 'number' then greatest(0, (p_new -> 'alius' ->> 'stones')::numeric) else 0 end;
  old_s := case when jsonb_typeof(p_old -> 'alius' -> 'stones') = 'number' then greatest(0, (p_old -> 'alius' ->> 'stones')::numeric) else 0 end;
  if jsonb_typeof(p_old -> 'alius' -> 'unlocked') = 'array' then
    select coalesce(array_agg(x), '{}') into old_keys from jsonb_array_elements_text(p_old -> 'alius' -> 'unlocked') x;
  end if;
  -- what this write may hold: the old stones plus what the time passed can give (first copy of an account: a fixed
  -- amount), plus what the server granted since the last write
  budget := case when p_old is null then 60 else old_s + 6 + hours * 2 end + greatest(0, coalesce(p_credit, 0));
  if new_s > budget then new_s := floor(budget); end if;
  budget := budget - new_s; -- stones that may have been spent on new transformations
  if jsonb_typeof(p_new -> 'alius' -> 'unlocked') = 'array' then
    for k in select x from jsonb_array_elements_text(p_new -> 'alius' -> 'unlocked') x loop
      if k = any(old_keys) then keep := keep || to_jsonb(k);
      elsif budget >= alius_cost then keep := keep || to_jsonb(k); budget := budget - alius_cost; paid := paid + 1;
      end if; -- an unpaid new transformation is dropped
    end loop;
    out := jsonb_set(out, '{alius,unlocked}', keep);
  end if;
  out := jsonb_set(out, '{alius,stones}', to_jsonb(floor(new_s)::bigint));
  return out;
end $$;
revoke all on function private.alius_cap(jsonb, jsonb, timestamptz, numeric) from public, anon, authenticated;

create or replace function private.economy_cap(p_new jsonb, p_old jsonb, p_since timestamptz, p_uid uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
begin
  return private.alius_cap(private.economy_cap_base(p_new, p_old, p_since, p_uid), p_old, p_since, private.alius_credit(p_uid, p_since));
end $$;
revoke all on function private.economy_cap(jsonb, jsonb, timestamptz, uuid) from public, anon, authenticated;
