-- «Trae a un amigo» (author: «algo que incite a invitar amigos»). Each player has a link, inazurvivors.com/?amigo=<name>.
-- Someone new who opens it (or types the name) is joined to them as a friend, and once the new player has won
-- 2 arenas both get a prize. The one who invites gets one for each of the first 10, bigger at 3, 5 and 10.
-- The prizes are codes of each account (promo_codes), redeemed by the game with redeem_code like the ones of Discord, so
-- the economy cap lets them through. The same amounts are written in src/systems/referral.ts, for the screen.
-- Against made-up accounts: only a name created in the last 7 days, and after the one who invites; two arenas won and sent to
-- the ranking (submit_score); 10 prizes for life, never repeated even if the invited account is deleted and made again.

create table if not exists private.referrals (
  recruit uuid primary key references auth.users (id) on delete cascade,
  recruiter uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists referrals_recruiter on private.referrals (recruiter) where done_at is null;
alter table private.referrals enable row level security;
revoke all on table private.referrals from public, anon, authenticated;

create table if not exists private.referral_prizes (
  user_id uuid not null references auth.users (id) on delete cascade,
  step integer not null check (step between 0 and 10), -- 0: for having come; 1..10: for each one brought
  code text not null references private.promo_codes (code),
  created_at timestamptz not null default now(),
  primary key (user_id, step)
);
create index if not exists referral_prizes_code on private.referral_prizes (code);
alter table private.referral_prizes enable row level security;
revoke all on table private.referral_prizes from public, anon, authenticated;

create or replace function private.referral_reward(p_step integer) returns jsonb language sql immutable set search_path = '' as $$
  select case p_step
    when 0 then '{"tokens": 500, "coins": 50000, "eg_tokens": 3}'::jsonb
    when 3 then '{"coins": 50000, "eg_tokens": 3, "alius_stones": 10}'::jsonb
    when 5 then '{"coins": 50000, "eg_tokens": 3, "skin_tickets": 5}'::jsonb
    when 10 then '{"coins": 50000, "eg_tokens": 3, "skin_tickets": 15}'::jsonb
    else '{"coins": 50000, "eg_tokens": 3}'::jsonb end $$;

create or replace function private.referral_pay(p_uid uuid, p_step integer) returns void
language plpgsql security definer set search_path = '' as $$
declare c text := 'AM' || upper(left(replace(gen_random_uuid()::text, '-', ''), 24));
begin
  if exists (select 1 from private.referral_prizes where user_id = p_uid and step = p_step) then return; end if;
  insert into private.promo_codes (code, rewards) values (c, private.referral_reward(p_step));
  insert into private.referral_prizes (user_id, step, code) values (p_uid, p_step, c);
end $$;

-- the arenas an account has won and sent to the ranking
create or replace function private.referral_wins(p_uid uuid) returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::integer from (select 1 from public.submitted_runs where user_id = p_uid limit 2) r $$;

create or replace function private.referral_settle(p_recruit uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare r record; n integer;
begin
  if private.referral_wins(p_recruit) < 2 then return; end if;
  update private.referrals set done_at = now() where recruit = p_recruit and done_at is null returning * into r;
  if not found then return; end if;
  perform private.referral_pay(p_recruit, 0);
  perform pg_advisory_xact_lock(hashtextextended('referral' || r.recruiter::text, 0)); -- two friends finishing at once are two steps
  select coalesce(max(step), 0) into n from private.referral_prizes where user_id = r.recruiter and step > 0;
  if n < 10 then perform private.referral_pay(r.recruiter, n + 1); end if;
end $$;

create or replace function private.referral_can(p_uid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = p_uid and created_at > now() - interval '7 days')
    and not exists (select 1 from private.referrals where recruit = p_uid)
    and not exists (select 1 from private.referral_prizes where user_id = p_uid and step = 0) $$;

create or replace function private.referral_use(p_username text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); other uuid := private.friend_uid(p_username);
begin
  if not exists (select 1 from public.profiles where id = uid) then raise exception 'no_username' using errcode = '42501'; end if;
  if other is null then raise exception 'friend_not_found' using errcode = 'P0002'; end if;
  if other = uid then raise exception 'friend_self' using errcode = '22023'; end if;
  if not private.referral_can(uid)
    or (select created_at from public.profiles where id = other) >= (select created_at from public.profiles where id = uid) then return 'late'; end if;
  insert into private.referrals (recruit, recruiter) values (uid, other) on conflict do nothing;
  if not found then return 'late'; end if;
  -- the link is an invitation from one and a yes from the other: friends at once, unless the list is full
  if (select count(*) from public.friendships where (a = other or b = other) and status = 'aceptada') < 100 then
    insert into public.friendships (a, b, requester, status, accepted_at) values (least(uid, other), greatest(uid, other), other, 'aceptada', now())
    on conflict (a, b) do update set status = 'aceptada', accepted_at = coalesce(public.friendships.accepted_at, now());
  end if;
  return 'ok';
end $$;

create or replace function private.referral_status() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); x uuid;
begin
  for x in select recruit from private.referrals where (recruit = uid or recruiter = uid) and done_at is null order by created_at desc limit 50 loop
    perform private.referral_settle(x);
  end loop;
  return jsonb_build_object(
    'done', (select coalesce(max(step), 0) from private.referral_prizes where user_id = uid),
    'pending', coalesce((select jsonb_agg(jsonb_build_object('name', q.username::text, 'wins', q.wins) order by q.created_at desc) from (
      select p.username, private.referral_wins(r.recruit) as wins, r.created_at from private.referrals r join public.profiles p on p.id = r.recruit
      where r.recruiter = uid and r.done_at is null order by r.created_at desc limit 20) q), '[]'::jsonb),
    'from', (select jsonb_build_object('name', p.username::text, 'wins', private.referral_wins(uid), 'done', r.done_at is not null)
      from private.referrals r join public.profiles p on p.id = r.recruiter where r.recruit = uid),
    'can', private.referral_can(uid),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object('code', g.code, 'step', g.step) order by g.step) from private.referral_prizes g
      where g.user_id = uid and not exists (select 1 from private.promo_redemptions d where d.user_id = uid and d.code = g.code)), '[]'::jsonb));
end $$;

create or replace function public.referral_use(p_username text) returns text
language sql security invoker set search_path = '' as $$ select private.referral_use(p_username); $$;
create or replace function public.referral_status() returns jsonb
language sql security invoker set search_path = '' as $$ select private.referral_status(); $$;

revoke execute on function private.referral_reward(integer), private.referral_pay(uuid, integer), private.referral_wins(uuid), private.referral_settle(uuid),
  private.referral_can(uuid), private.referral_use(text), private.referral_status(), public.referral_use(text), public.referral_status() from public, anon, authenticated;
grant execute on function private.referral_use(text), private.referral_status(), public.referral_use(text), public.referral_status() to authenticated;
alter function private.referral_use(text) set statement_timeout = '5s';
alter function private.referral_status() set statement_timeout = '5s';

notify pgrst, 'reload schema';
