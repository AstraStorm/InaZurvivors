-- Votación del banner (author: «cada uno pueda enviar 3 jugadores, esos jugadores irán en un banner promocional, y pueden
-- ser cualquiera, hasta de evento ... este banner saldrá con los 5 más votados. En el menú que se vean los que más votan»).
--   · Each signed-in account votes 3 different footballers (roster ids) and can change its vote while the vote is open
--     (28-11 → 5-12 12:00, Madrid; the server's clock decides). Admins can vote any time (to test it).
--   · banner_vote_top(limit): the live ranking, open to everyone (also guests), at most 20 rows.
--   · admin_banner_votes(): every footballer with its votes and every voter with its picks (admins only).
-- The server doesn't know the roster: it only checks the ids are plausible integers; the client names them.

create table if not exists private.banner_votes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  picks integer[] not null check (array_length(picks, 1) = 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.banner_vote_closes_at() returns timestamptz language sql immutable set search_path = '' as $$
  select timestamptz '2026-12-05 12:00:00+01' $$;

create or replace function private.cast_banner_vote(p_picks jsonb) returns integer[]
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); ids integer[];
begin
  if now() >= private.banner_vote_closes_at() and not private.is_admin() then raise exception 'vote_closed' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_picks) <> 'array' or jsonb_array_length(p_picks) <> 3
    or exists (select 1 from jsonb_array_elements(p_picks) e where jsonb_typeof(e) <> 'number' or (e #>> '{}')::numeric not between 1 and 99999999
      or (e #>> '{}')::numeric <> floor((e #>> '{}')::numeric))
  then raise exception 'bad_picks' using errcode = '22023'; end if;
  select array_agg((e #>> '{}')::numeric::integer order by o) into ids from jsonb_array_elements(p_picks) with ordinality as t(e, o);
  if (select count(distinct x) from unnest(ids) x) <> 3 then raise exception 'repeated_pick' using errcode = '22023'; end if;
  insert into private.banner_votes (user_id, picks) values (uid, ids)
    on conflict (user_id) do update set picks = excluded.picks, updated_at = now();
  return ids;
end $$;

create or replace function private.my_banner_vote() returns integer[]
language sql stable security definer set search_path = '' as $$
  select v.picks from private.banner_votes v where v.user_id = auth.uid() $$;

create or replace function private.banner_vote_top(p_limit integer default 5) returns table (player_id integer, votes integer)
language sql stable security definer set search_path = '' as $$
  select p, count(*)::integer from private.banner_votes v, unnest(v.picks) p
  group by p order by count(*) desc, min(v.created_at), p limit least(20, greatest(1, coalesce(p_limit, 5))) $$;

create or replace function private.admin_banner_votes() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object(
    'closes_at', private.banner_vote_closes_at(),
    'voters', (select count(*) from private.banner_votes),
    'players', coalesce((select jsonb_agg(jsonb_build_object('id', p, 'votes', n) order by n desc, p)
      from (select p, count(*) n from private.banner_votes v, unnest(v.picks) p group by p) t), '[]'::jsonb),
    'ballots', coalesce((select jsonb_agg(jsonb_build_object('username', coalesce(pr.username::text, '?'), 'picks', v.picks, 'at', v.updated_at) order by v.updated_at desc)
      from private.banner_votes v left join public.profiles pr on pr.id = v.user_id), '[]'::jsonb));
end $$;

-- the API sees invoker wrappers; the bodies (security definer) stay in private, out of the Data API
create or replace function public.cast_banner_vote(p_picks jsonb) returns integer[] language sql volatile security invoker set search_path = '' as $$
  select private.cast_banner_vote(p_picks) $$;
create or replace function public.my_banner_vote() returns integer[] language sql stable security invoker set search_path = '' as $$
  select private.my_banner_vote() $$;
create or replace function public.banner_vote_top(p_limit integer default 5) returns table (player_id integer, votes integer)
language sql stable security invoker set search_path = '' as $$ select * from private.banner_vote_top(p_limit) $$;
create or replace function public.admin_banner_votes() returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.admin_banner_votes() $$;

revoke execute on function private.cast_banner_vote(jsonb), public.cast_banner_vote(jsonb), private.my_banner_vote(), public.my_banner_vote(),
  private.admin_banner_votes(), public.admin_banner_votes(), private.banner_vote_top(integer), public.banner_vote_top(integer) from public, anon, authenticated;
grant execute on function private.cast_banner_vote(jsonb), public.cast_banner_vote(jsonb), private.my_banner_vote(), public.my_banner_vote(),
  private.admin_banner_votes(), public.admin_banner_votes() to authenticated;
grant execute on function private.banner_vote_top(integer), public.banner_vote_top(integer) to anon, authenticated;
