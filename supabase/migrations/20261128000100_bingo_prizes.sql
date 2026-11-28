-- Bingo Inazuma (src/systems/bingo.ts; author: «el que gane se lleva recompensas muy buenas ... muchas monedas, jugadores
-- míticos, leyendas, fichas EG»). The big coin and fichas prizes would be cut by the cloud save's economy cap, so each
-- line (l1, l2, l3, in the order they are made) and the bingo (full) are claimed here once per account and bingo, and
-- economy_cap_base credits what was claimed. The amounts are the server's (same numbers as BINGO_PRIZES in the client);
-- Fichas EG, players and the Moneda de Despertar are not capped and stay in the client. Claims are accepted from the
-- start of the bingo until a day after its end.

create table if not exists private.bingo_claims (
  user_id uuid not null references auth.users (id) on delete cascade,
  event text not null,
  kind text not null check (kind in ('l1', 'l2', 'l3', 'full')),
  tokens integer not null,
  coins integer not null,
  claimed_at timestamptz not null default now(),
  primary key (user_id, event, kind)
);

create or replace function private.bingo_window(p_event text) returns tstzrange language sql immutable set search_path = '' as $$
  select case p_event when 'bingo-2026-12' then tstzrange('2026-12-02 12:00:00+01', '2026-12-24 12:00:00+01') end $$;

create or replace function private.bingo_prize(p_kind text, out tokens integer, out coins integer) language sql immutable set search_path = '' as $$
  select case when p_kind = 'full' then 1000 else 200 end, case when p_kind = 'full' then 500000 else 50000 end $$;

create or replace function private.bingo_claim(p_event text, p_kind text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); w tstzrange := private.bingo_window(p_event); pr record; n integer;
begin
  if w is null or not (now() <@ w) then raise exception 'bingo_closed' using errcode = 'P0001'; end if;
  if p_kind not in ('l1', 'l2', 'l3', 'full') then raise exception 'bad_kind' using errcode = '22023'; end if;
  select * into pr from private.bingo_prize(p_kind);
  insert into private.bingo_claims (user_id, event, kind, tokens, coins) values (uid, p_event, p_kind, pr.tokens, pr.coins)
    on conflict do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('paid', n > 0, 'tokens', case when n > 0 then pr.tokens else 0 end, 'coins', case when n > 0 then pr.coins else 0 end);
end $$;
create or replace function public.bingo_claim(p_event text, p_kind text) returns jsonb language sql volatile security invoker set search_path = '' as $$
  select private.bingo_claim(p_event, p_kind) $$;
revoke execute on function private.bingo_claim(text, text), public.bingo_claim(text, text) from public, anon, authenticated;
grant execute on function private.bingo_claim(text, text), public.bingo_claim(text, text) to authenticated;

-- economy_cap_base as in duel_rewards, now also crediting the bingo
create or replace function private.economy_cap_base(p_new jsonb, p_old jsonb, p_since timestamptz, p_uid uuid) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  hours numeric := greatest(0, extract(epoch from (now() - coalesce(p_since, now()))) / 3600);
  promo_t numeric := 0; promo_c numeric := 0; bug_t numeric := 0; clan_t numeric := 0; clan_c numeric := 0; sea_t numeric := 0; sea_c numeric := 0;
  sec_t numeric := 0; sec_c numeric := 0; pass_t numeric := 0; pass_c numeric := 0; key_c numeric := 0; duel_c numeric := 0; bingo_t numeric := 0; bingo_c numeric := 0;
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
  -- Modo Duelo: the CPU wins the server paid since the last write
  select coalesce(sum(d.coins), 0) into duel_c from private.duel_runs d
    where d.user_id = p_uid and d.paid_at is not null and d.paid_at > coalesce(p_since, '-infinity'::timestamptz);
  -- Bingo Inazuma: the lines and the bingo the server paid since the last write
  select coalesce(sum(g.tokens), 0), coalesce(sum(g.coins), 0) into bingo_t, bingo_c from private.bingo_claims g
    where g.user_id = p_uid and g.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
  if private.pass_server_on() then
    -- 3.0: the pass levels claimed on the server since the last write, and the Llave normal bought in that time
    select coalesce(sum(c.tokens), 0), coalesce(sum(c.coins), 0) into pass_t, pass_c from private.season_pass_claims c
      where c.user_id = p_uid and c.claimed_at > coalesce(p_since, '-infinity'::timestamptz);
    select 15000 * count(*) into key_c from private.season_pass k
      where k.user_id = p_uid and k.normal_at > coalesce(p_since, '-infinity'::timestamptz);
  elsif cur is not null and p_uid is not null and p_new -> 'season' ->> 'id' = cur then
    -- before 3.0, as in pass_125: each newly claimed level of the save allows what one level can pay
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
  promo_c := promo_c + clan_c + sea_c + sec_c + pass_c + duel_c + bingo_c - key_c;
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
