-- 3.3 (author: «las recompensas son un jugador mitico, 10 piedras alius, 100k monedas, 5 fichas EG, y un jugador nuevo en
-- el modo duelo ... que es el propio discord», «solo existe en el modo duelo»): the prize for linking Discord, once per
-- Discord account and once per game account (relinking or a second account never pays it again). It is one more gift of
-- discord_gifts (20261221000000_discord_link.sql), so the game takes it like the ones of /dar: 100.000 coins, 10 Piedras
-- Alius, 5 Fichas EG and Discord (990900), the Mítico that only exists in the Modo Duelo (src/systems/duel/
-- discordPlayer.ts), answered by redeem_code as reward.duelPlayers.

create table if not exists private.discord_link_rewards (
  discord_id text primary key,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  code text not null references private.promo_codes (code),
  created_at timestamptz not null default now()
);
alter table private.discord_link_rewards enable row level security;
revoke all on table private.discord_link_rewards from public, anon, authenticated;

-- redeem_code as in 20261130000000_alius_gifts.sql, plus duel_players (answered as reward.duelPlayers)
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
  insert into private.promo_redemptions (user_id, code, result) values (uid, c.code, res) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return jsonb_build_object('status', 'used'); end if;
  return jsonb_build_object('status', 'ok', 'reward', res);
end $$;
revoke execute on function private.redeem_code(text, boolean) from public, anon, authenticated;
grant execute on function private.redeem_code(text, boolean) to authenticated;

-- discord_link as in 20261221000000_discord_link.sql, plus the prize of the first link (reward: true when it was given)
create or replace function private.discord_link(p_token text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); t record; c text; prize boolean := false;
begin
  delete from private.discord_link_tokens where token = p_token and expires_at >= now() returning * into t;
  if not found then return jsonb_build_object('status', 'expired'); end if;
  -- one Discord account per game account and the other way round: a new link replaces the old one
  delete from private.discord_links where user_id = uid or discord_id = t.discord_id;
  insert into private.discord_links (user_id, discord_id, discord_name) values (uid, t.discord_id, t.discord_name);
  if not exists (select 1 from private.discord_link_rewards r where r.discord_id = t.discord_id or r.user_id = uid) then
    c := 'DC' || upper(left(replace(gen_random_uuid()::text, '-', ''), 24));
    insert into private.promo_codes (code, rewards) values (c, jsonb_build_object('coins', 100000, 'alius_stones', 10, 'eg_tokens', 5, 'duel_players', jsonb_build_array(990900)));
    insert into private.discord_gifts (code, user_id, note, given_by) values (c, uid, 'Premio por vincular Discord', 'Destin_Bot');
    insert into private.discord_link_rewards (discord_id, user_id, code) values (t.discord_id, uid, c);
    prize := true;
  end if;
  return jsonb_build_object('status', 'ok', 'discord_name', t.discord_name, 'reward', prize);
end $$;
revoke execute on function private.discord_link(text) from public, anon, authenticated;
grant execute on function private.discord_link(text) to authenticated;
