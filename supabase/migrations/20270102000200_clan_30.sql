-- 4.02 (author): up to 30 members in a clan (it was 20): the two open clans were full. Same number as CLAN_MAX in clans.ts.
create or replace function private.clan_add(p_user uuid, p_clan bigint) returns void
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if exists (select 1 from public.clan_members where user_id = p_user) then raise exception 'already_in_clan' using errcode = '23505'; end if;
  select members into n from public.clans where id = p_clan for update;
  if n is null then raise exception 'clan_not_found' using errcode = 'P0002'; end if;
  if n >= 30 then raise exception 'clan_full' using errcode = '54000'; end if;
  insert into public.clan_members (user_id, clan_id) values (p_user, p_clan);
  update public.clans set members = members + 1 where id = p_clan;
  delete from public.clan_requests where user_id = p_user;
end $$;
