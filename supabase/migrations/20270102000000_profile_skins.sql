-- 4.01 (author: «que se puedan ver las skins de los demás»): the skins each player wears. Same rule as the frames: they live
-- in the save (data->'skins'->'on': footballer id -> skin id); the ranking, the profile and the Sala ask for them by name.
-- Read-only; only skins they own and have on.
create or replace function private.profile_skins(p_usernames text[]) returns table (username text, skins jsonb)
language sql stable security definer set search_path = public as $$
  select p.username::text, x.skins
  from public.profiles p
  join public.saves s on s.user_id = p.id
  cross join lateral (
    select jsonb_object_agg(o.key, o.value) as skins
    from jsonb_each_text(case when jsonb_typeof(s.data->'skins'->'on') = 'object' then s.data->'skins'->'on' else '{}'::jsonb end) o
    where o.key ~ '^[0-9]{1,9}$' and o.value ~ '^[a-z0-9-]{1,48}$' and s.data->'skins'->'owned' ? o.value) x
  where p.username = any (select trim(u)::extensions.citext from unnest(p_usernames[1:1000]) u)
    and x.skins is not null
$$;
alter function private.profile_skins(text[]) set statement_timeout = '5s';

create or replace function public.profile_skins(p_usernames text[]) returns table (username text, skins jsonb)
language sql stable security invoker set search_path = '' as $$ select * from private.profile_skins(p_usernames); $$;

revoke execute on function private.profile_skins(text[]), public.profile_skins(text[]) from public;
grant execute on function private.profile_skins(text[]), public.profile_skins(text[]) to anon, authenticated;
