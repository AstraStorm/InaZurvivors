-- 3.42 (author: «gracias por los 300 jugadores y más de 400 cuentas, y que si le das click te dan 5 multis gratis del victory
-- road, 5 piedras alius, 5 fichas EG y 10k monedas de evento»): the carousel's thank-you gift is the code GRACIAS300, once
-- per account (src/systems/thanks300.ts). Fichas de evento and Fichas EG have no cloud cap; the 5 Piedras Alius are credited
-- to alius_cap through promo_redemptions.result.aliusStones (20261130000000_alius_gifts.sql). The free ×10 of Victory Road
-- are rewards.vr_multis, answered as reward.vrMultis (save.vrMultis). Until 1-2-2027 00:00 Madrid (rewards.until).

-- redeem_code as live after 20261222000000_loteria.sql, plus vr_multis (answered as reward.vrMultis)
create or replace function private.redeem_code(p_code text, p_already_applied boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); c record; pool jsonb; pick integer; res jsonb; inserted integer;
  odds jsonb; total numeric; x numeric; r text; ticket integer;
begin
  select * into c from private.promo_codes where code = upper(trim(p_code)) and active;
  if not found then return jsonb_build_object('status', 'invalid'); end if;
  if c.rewards ? 'until' and now() >= (c.rewards ->> 'until')::timestamptz then return jsonb_build_object('status', 'closed'); end if;
  if p_already_applied then
    if c.rewards ? 'lottery' then return jsonb_build_object('status', 'invalid'); end if;
    insert into private.promo_redemptions (user_id, code, result) values (uid, c.code, jsonb_build_object('guest', true))
    on conflict do nothing;
    get diagnostics inserted = row_count;
    return jsonb_build_object('status', case when inserted = 1 then 'linked' else 'used' end);
  end if;
  pool := c.rewards -> 'legendary_pool';
  odds := c.rewards -> 'rarity_odds';
  if odds is not null then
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
  if c.rewards ? 'vr_multis' then res := res || jsonb_build_object('vrMultis', (c.rewards ->> 'vr_multis')::integer); end if;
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

insert into private.promo_codes (code, rewards) values ('GRACIAS300', jsonb_build_object('tokens', 0, 'coins', 0,
  'event_tokens', 10000, 'eg_tokens', 5, 'alius_stones', 5, 'vr_multis', 5, 'until', '2027-02-01 00:00:00+01'))
on conflict (code) do update set rewards = excluded.rewards, active = true;
