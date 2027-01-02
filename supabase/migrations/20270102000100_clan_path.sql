-- 4.01 (author: «un aliciente para jugar al modo del clan»): the Camino semanal. Each player's OWN clan matches of the week
-- (1 a day, Monday to Sunday) give a prize at 1, 3 and 5. The server counts them in clan_runs and pays each step once; coins
-- and fichas go through clan_rewards, so the save's economy cap lets them in. Same numbers as CLAN_PATH in systems/clans.ts.
alter table public.clan_rewards drop constraint if exists clan_rewards_kind_check;
alter table public.clan_rewards add constraint clan_rewards_kind_check check (kind in ('premio', 'mision', 'camino'));

create or replace function private.clan_path_def() returns table (step int, coins int, tokens int)
language sql immutable set search_path = '' as $$
  select * from (values (1, 10000, 100), (3, 30000, 200), (5, 60000, 300)) v (step, coins, tokens);
$$;

create or replace function private.clan_path() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'runs', (select count(*) from public.clan_runs r where r.user_id = auth.uid() and r.week = private.clan_week()),
    'claimed', (select coalesce(jsonb_agg(d.step order by d.step), '[]'::jsonb) from private.clan_path_def() d
      where exists (select 1 from public.clan_rewards c where c.user_id = auth.uid() and c.kind = 'camino' and c.ref = private.clan_week()::text || ':' || d.step)));
$$;

create or replace function private.clan_path_claim(p_step int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); w date := private.clan_week(); d record;
begin
  select * into d from private.clan_path_def() x where x.step = p_step;
  if d.step is null then raise exception 'mission_not_found' using errcode = 'P0002'; end if;
  if (select count(*) from public.clan_runs r where r.user_id = uid and r.week = w) < d.step then
    raise exception 'mission_not_done' using errcode = '54000';
  end if;
  insert into public.clan_rewards (user_id, kind, ref, coins, tokens) values (uid, 'camino', w::text || ':' || d.step, d.coins, d.tokens)
  on conflict do nothing;
  if not found then raise exception 'already_claimed' using errcode = '23505'; end if;
  return jsonb_build_object('coins', d.coins, 'tokens', d.tokens);
end $$;

create or replace function public.clan_path() returns jsonb language sql stable security invoker set search_path = '' as $$ select private.clan_path(); $$;
create or replace function public.clan_path_claim(p_step int) returns jsonb language sql security invoker set search_path = '' as $$ select private.clan_path_claim(p_step); $$;

revoke execute on function private.clan_path_def(), private.clan_path(), private.clan_path_claim(int), public.clan_path(), public.clan_path_claim(int) from public, anon;
grant execute on function private.clan_path(), private.clan_path_claim(int), public.clan_path(), public.clan_path_claim(int) to authenticated;
