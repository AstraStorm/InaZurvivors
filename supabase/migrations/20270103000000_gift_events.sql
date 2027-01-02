-- Gift events (author: «Pioneros de InaZurvivors»): for some days every account can collect a present, once.
-- NOT ACTIVE after running this: the event has no dates, so the game does not see it.
--   open it now, for its 7 days:      select private.gift_event_open('pioneros');
--   open it at a given moment:        select private.gift_event_open('pioneros', '2027-01-10 12:00+01');
--   other dates:                      update private.gift_events set starts_at = '…', ends_at = '…' where id = 'pioneros';
--   take it back before it starts:    update private.gift_events set starts_at = null, ends_at = null where id = 'pioneros';
-- Nothing here touches the players' saves: the game adds the skins when it reads the claim.

create table if not exists private.gift_events (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  skins text[] not null check (cardinality(skins) between 1 and 20),
  days int not null default 7 check (days between 1 and 90),
  starts_at timestamptz,
  ends_at timestamptz,
  check ((starts_at is null and ends_at is null) or ends_at > starts_at)
);
insert into private.gift_events (id, skins) values ('pioneros', array['1085-llama-origen', '900401-tormenta', '157-divinidad'])
on conflict (id) do nothing;

-- one row per account and event: seen = the window was shown; claimed = the present was given, with what it had
create table if not exists private.gift_event_claims (
  event_id text not null references private.gift_events (id),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null generated always as (case when claimed_at is null then 'vista' else 'reclamada' end) stored,
  seen_at timestamptz not null default now(),
  claimed_at timestamptz,
  skins text[] not null default '{}',
  primary key (event_id, user_id)
);
create index if not exists gift_event_claims_user on private.gift_event_claims (user_id);
alter table private.gift_events enable row level security;
alter table private.gift_event_claims enable row level security;
revoke all on private.gift_events, private.gift_event_claims from public, anon, authenticated;

create or replace function private.gift_event_open(p_id text, p_from timestamptz default now()) returns private.gift_events
language sql security definer set search_path = '' as $$
  update private.gift_events e set starts_at = p_from, ends_at = p_from + make_interval(days => e.days) where e.id = p_id returning e.*;
$$;

-- the events on now, plus the ones this account collected (they give back the skins on any device). Without an account only the dates
create or replace function private.gift_events_state() returns table (id text, "from" timestamptz, "to" timestamptz, claimed timestamptz, seen timestamptz, skins text[])
language sql stable security definer set search_path = '' as $$
  select e.id, e.starts_at, e.ends_at, c.claimed_at, c.seen_at, case when c.claimed_at is null then e.skins else c.skins end
  from private.gift_events e
  left join private.gift_event_claims c on c.event_id = e.id and c.user_id = (select auth.uid())
  where c.claimed_at is not null or (now() >= e.starts_at and now() < e.ends_at);
$$;

create or replace function private.gift_event_seen(p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user();
begin
  insert into private.gift_event_claims (event_id, user_id)
  select e.id, uid from private.gift_events e where e.id = p_id and now() >= e.starts_at and now() < e.ends_at
  on conflict do nothing;
end $$;

-- one statement does it all: two taps, two tabs or a retry wait for each other on the row, and the second one reads what the
-- first one wrote. Whoever already has it gets the same answer, also after the event has ended.
create or replace function private.gift_event_claim(p_id text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); got private.gift_event_claims;
begin
  insert into private.gift_event_claims as c (event_id, user_id, claimed_at, skins)
  select e.id, uid, now(), e.skins from private.gift_events e where e.id = p_id and now() >= e.starts_at and now() < e.ends_at
  on conflict (event_id, user_id) do update
    set claimed_at = coalesce(c.claimed_at, excluded.claimed_at),
        skins = case when c.claimed_at is null then excluded.skins else c.skins end
  returning * into got;
  if got.user_id is null then
    select * into got from private.gift_event_claims c where c.event_id = p_id and c.user_id = uid and c.claimed_at is not null;
  end if;
  if got.user_id is null then raise exception 'gift_closed' using errcode = 'P0002'; end if;
  return jsonb_build_object('claimed', got.claimed_at, 'skins', to_jsonb(got.skins));
end $$;

create or replace function public.gift_events_state() returns table (id text, "from" timestamptz, "to" timestamptz, claimed timestamptz, seen timestamptz, skins text[])
language sql stable security invoker set search_path = '' as $$ select * from private.gift_events_state(); $$;
create or replace function public.gift_event_seen(p_id text) returns void language sql security invoker set search_path = '' as $$ select private.gift_event_seen(p_id); $$;
create or replace function public.gift_event_claim(p_id text) returns jsonb language sql security invoker set search_path = '' as $$ select private.gift_event_claim(p_id); $$;

revoke execute on function private.gift_event_open(text, timestamptz), private.gift_events_state(), private.gift_event_seen(text), private.gift_event_claim(text),
  public.gift_events_state(), public.gift_event_seen(text), public.gift_event_claim(text) from public, anon, authenticated;
grant execute on function private.gift_events_state(), public.gift_events_state() to anon, authenticated;
grant execute on function private.gift_event_seen(text), private.gift_event_claim(text), public.gift_event_seen(text), public.gift_event_claim(text) to authenticated;

-- the ranking and the profiles (20270102000000_profile_skins.sql) only show an event's skin to others if the account really
-- collected it: writing it in one's own save is not enough
create or replace function private.profile_skins(p_usernames text[]) returns table (username text, skins jsonb)
language sql stable security definer set search_path = public as $$
  select p.username::text, x.skins
  from public.profiles p
  join public.saves s on s.user_id = p.id
  cross join lateral (
    select jsonb_object_agg(o.key, o.value) as skins
    from jsonb_each_text(case when jsonb_typeof(s.data->'skins'->'on') = 'object' then s.data->'skins'->'on' else '{}'::jsonb end) o
    where o.key ~ '^[0-9]{1,9}$' and o.value ~ '^[a-z0-9-]{1,48}$' and s.data->'skins'->'owned' ? o.value
      and (not exists (select 1 from private.gift_events e where o.value = any (e.skins))
        or exists (select 1 from private.gift_event_claims c where c.user_id = p.id and c.claimed_at is not null and o.value = any (c.skins)))) x
  where p.username = any (select trim(u)::extensions.citext from unnest(p_usernames[1:1000]) u)
    and x.skins is not null
$$;
alter function private.profile_skins(text[]) set statement_timeout = '5s';
