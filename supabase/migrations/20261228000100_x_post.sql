-- (author: «que avise de nuevo post y importante y muy visible que hay un código especial en el post»): the post on X the
-- menu announces. One row per post; the newest that is still open is shown. It needs no new version of the game: insert a
-- row and it appears. The code of the post is never sent to the client; whoever has redeemed it stops seeing the notice.
create table private.x_posts (
  id bigint primary key check (id > 0), -- the number of the post: x.com/inazurvivors/status/<id>
  code text references private.promo_codes (code),
  until timestamptz not null,
  created_at timestamptz not null default now()
);
alter table private.x_posts enable row level security;
revoke all on private.x_posts from public, anon, authenticated;

create or replace function private.x_post() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id::text, 'code', p.code is not null, 'until', p.until) from private.x_posts p
  where p.until > now()
    and not exists (select 1 from private.promo_redemptions r where r.code = p.code and r.user_id = (select auth.uid()))
  order by p.created_at desc limit 1 $$;
create or replace function public.x_post() returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.x_post() $$;
revoke execute on function private.x_post(), public.x_post() from public, anon, authenticated;
grant execute on function private.x_post(), public.x_post() to anon, authenticated;
