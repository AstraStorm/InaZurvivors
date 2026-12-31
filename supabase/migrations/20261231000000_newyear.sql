-- 3.3 evento de Año Nuevo (src/systems/newYear.ts; author: «la tienda venderá 30 piedras alius, 10 fichas EG, 1 ficha de
-- superdespertar, 10 veces 25k monedas, también 3 tickets»). Su moneda propia y lo que se compra con ella viven en la copia
-- del jugador, pero las 25.000 monedas y las 10 Piedras Alius de la tienda las cortaría el tope de la copia en la nube
-- (economy_cap_base, alius_cap): cada compra se apunta aquí, con las existencias de la tienda por cuenta (10 y 3), y los
-- topes suman lo apuntado desde la última escritura, como el Bingo y el Reto de la Piedra Alius. Las Fichas EG, la Moneda de
-- Despertar, los futbolistas y los banderines no tienen tope en la nube y se quedan en el cliente. Se aceptan compras
-- mientras la tienda está abierta (31-12 12:00 → 6-1 00:00, Madrid).

create table if not exists private.newyear_buys (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  event text not null,
  item text not null check (item in ('coins', 'alius')),
  coins integer not null default 0,
  stones integer not null default 0,
  bought_at timestamptz not null default now()
);
create index if not exists newyear_buys_user_idx on private.newyear_buys (user_id, bought_at);
alter table private.newyear_buys enable row level security;

create or replace function private.newyear_window(p_event text) returns tstzrange language sql immutable set search_path = '' as $$
  select case p_event when 'ny-2027' then tstzrange('2026-12-31 12:00:00+01', '2027-01-06 00:00:00+01') end $$;

-- lo que da cada compra y cuántas se pueden hacer por cuenta (los mismos números que NY_SHOP en el cliente)
create or replace function private.newyear_item(p_item text, out coins integer, out stones integer, out stock integer)
language sql immutable set search_path = '' as $$
  select case p_item when 'coins' then 25000 else 0 end, case p_item when 'alius' then 10 else 0 end,
    case p_item when 'coins' then 10 when 'alius' then 3 else 0 end $$;

create or replace function private.newyear_buy(p_event text, p_item text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); w tstzrange := private.newyear_window(p_event); it record; n integer;
begin
  if w is null or not (now() <@ w) then raise exception 'newyear_closed' using errcode = 'P0001'; end if;
  if p_item not in ('coins', 'alius') then raise exception 'bad_item' using errcode = '22023'; end if;
  select * into it from private.newyear_item(p_item);
  -- una compra a la vez por cuenta: dos peticiones simultáneas no pasan las dos de las existencias
  perform pg_advisory_xact_lock(hashtextextended('newyear:' || uid::text, 0));
  select count(*) into n from private.newyear_buys b where b.user_id = uid and b.event = p_event and b.item = p_item;
  if n >= it.stock then return jsonb_build_object('paid', false, 'coins', 0, 'stones', 0); end if;
  insert into private.newyear_buys (user_id, event, item, coins, stones) values (uid, p_event, p_item, it.coins, it.stones);
  return jsonb_build_object('paid', true, 'coins', it.coins, 'stones', it.stones);
end $$;
create or replace function public.newyear_buy(p_event text, p_item text) returns jsonb language sql volatile security invoker set search_path = '' as $$
  select private.newyear_buy(p_event, p_item) $$;
revoke execute on function private.newyear_buy(text, text), public.newyear_buy(text, text) from public, anon, authenticated;
grant execute on function private.newyear_buy(text, text), public.newyear_buy(text, text) to authenticated;
revoke all on function private.newyear_window(text), private.newyear_item(text) from public, anon, authenticated;

-- las piedras que el servidor ha dado (códigos, retos, la tienda de Año Nuevo) desde la última escritura
create or replace function private.alius_credit(p_uid uuid, p_since timestamptz) returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce((select sum((r.result ->> 'aliusStones')::numeric) from private.promo_redemptions r
      where r.user_id = p_uid and r.result ? 'aliusStones' and r.created_at > coalesce(p_since, '-infinity'::timestamptz)), 0)
    + coalesce((select sum(e.stones) from private.alius_event_claims e
      where e.user_id = p_uid and e.claimed_at > coalesce(p_since, '-infinity'::timestamptz)), 0)
    + coalesce((select sum(y.stones) from private.newyear_buys y
      where y.user_id = p_uid and y.bought_at > coalesce(p_since, '-infinity'::timestamptz)), 0) $$;
revoke all on function private.alius_credit(uuid, timestamptz) from public, anon, authenticated;

-- economy_cap_base como en 20261128000100_bingo_prizes.sql (igual que la viva), más las monedas de la tienda de Año Nuevo
create or replace function private.economy_cap_base(p_new jsonb, p_old jsonb, p_since timestamptz, p_uid uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  hours numeric := greatest(0, extract(epoch from (now() - coalesce(p_since, now()))) / 3600);
  promo_t numeric := 0; promo_c numeric := 0; bug_t numeric := 0; clan_t numeric := 0; clan_c numeric := 0; sea_t numeric := 0; sea_c numeric := 0;
  sec_t numeric := 0; sec_c numeric := 0; pass_t numeric := 0; pass_c numeric := 0; key_c numeric := 0; duel_c numeric := 0; bingo_t numeric := 0; bingo_c numeric := 0;
  ny_c numeric := 0;
  cur text := private.current_season(); seen integer := 0; claimed integer := 0; pass_n integer := 0;
  old_t numeric; old_c numeric; new_t numeric; new_c numeric; max_t numeric; max_c numeric;
  out jsonb := p_new;
begin
  if to_regclass('private.promo_redemptions') is not null then
    execute 'select coalesce(sum((r.result ->> ''tokens'')::numeric), 0), coalesce(sum((r.result ->> ''coins'')::numeric), 0)
      from private.promo_redemptions r where r.user_id = $1 and r.created_at > coalesce($2, ''-infinity''::timestamptz)'
      into promo_t, promo_c using p_uid, p_since;
  end if;
  select coalesce(sum(b.tokens), 0) into bug_t from private.bug_rewards b
    where b.user_id = p_uid and b.claimed_at is not null and b.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
  select coalesce(sum(c.tokens), 0), coalesce(sum(c.coins), 0) into clan_t, clan_c from public.clan_rewards c
    where c.user_id = p_uid and c.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
  select coalesce(sum(r.tokens), 0), coalesce(sum(r.coins), 0) into sea_t, sea_c from private.season_results r
    where r.user_id = p_uid and r.claimed_at is not null and r.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
  select coalesce(sum(s.tokens), 0), coalesce(sum(s.coins), 0) into sec_t, sec_c from private.sector_claims s
    where s.user_id = p_uid and s.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
  select coalesce(sum(d.coins), 0) into duel_c from private.duel_runs d
    where d.user_id = p_uid and d.paid_at is not null and d.paid_at > coalesce(p_since, '-infinity'::timestamptz);
  select coalesce(sum(g.tokens), 0), coalesce(sum(g.coins), 0) into bingo_t, bingo_c from private.bingo_claims g
    where g.user_id = p_uid and g.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
  -- 3.3: las 25.000 monedas compradas en la tienda de Año Nuevo desde la última escritura
  select coalesce(sum(y.coins), 0) into ny_c from private.newyear_buys y
    where y.user_id = p_uid and y.bought_at > coalesce(p_since, '-infinity'::timestamptz);
  if private.pass_server_on() then
    select coalesce(sum(c.tokens), 0), coalesce(sum(c.coins), 0) into pass_t, pass_c from private.season_pass_claims c
      where c.user_id = p_uid and c.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
    select 15000 * count(*) into key_c from private.season_pass k
      where k.user_id = p_uid and k.normal_at > coalesce(p_since, '-infinity'::timestamptz);
  elsif cur is not null and p_uid is not null and p_new -> 'season' ->> 'id' = cur then
    claimed := least(250,
      (case when jsonb_typeof(p_new -> 'season' -> 'claimedNormal') = 'array' then jsonb_array_length(p_new -> 'season' -> 'claimedNormal') else 0 end)
      + (case when jsonb_typeof(p_new -> 'season' -> 'claimedPremium') = 'array' then jsonb_array_length(p_new -> 'season' -> 'claimedPremium') else 0 end));
    select n into seen from private.season_claims where user_id = p_uid and season = cur;
    pass_n := greatest(0, claimed - coalesce(seen, 0));
    if pass_n > 0 then
      insert into private.season_claims (user_id, season, n) values (p_uid, cur, claimed)
      on conflict (user_id, season) do update set n = greatest(private.season_claims.n, excluded.n);
    end if;
    pass_t := pass_n * 120;
    pass_c := pass_n * 6000;
  end if;
  promo_t := promo_t + bug_t + clan_t + sea_t + sec_t + pass_t + bingo_t;
  promo_c := promo_c + clan_c + sea_c + sec_c + pass_c + duel_c + bingo_c + ny_c - key_c;
  new_t := case when jsonb_typeof(p_new -> 'tokens') = 'number' then (p_new ->> 'tokens')::numeric else 0 end;
  new_c := case when jsonb_typeof(p_new -> 'coins') = 'number' then (p_new ->> 'coins')::numeric else 0 end;
  if p_old is null then
    max_t := 5000 + promo_t; max_c := 120000 + promo_c;
  else
    old_t := case when jsonb_typeof(p_old -> 'tokens') = 'number' then greatest(0, (p_old ->> 'tokens')::numeric) else 0 end;
    old_c := case when jsonb_typeof(p_old -> 'coins') = 'number' then greatest(0, (p_old ->> 'coins')::numeric) else 0 end;
    max_t := old_t + 2000 + 1000 * hours + promo_t;
    max_c := old_c + 16000 + 16000 * hours + promo_c;
  end if;
  max_c := greatest(0, max_c);
  if new_t > max_t then out := jsonb_set(out, '{tokens}', to_jsonb(floor(max_t)::bigint)); end if;
  if new_c > max_c then out := jsonb_set(out, '{coins}', to_jsonb(floor(max_c)::bigint)); end if;
  return out;
end $$;
revoke all on function private.economy_cap_base(jsonb, jsonb, timestamptz, uuid) from public, anon, authenticated;
