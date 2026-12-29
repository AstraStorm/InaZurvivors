-- AstralGames Launcher 1.1: amigos, en línea e invitaciones. Usa las cuentas y las amistades de InaZurvivors (friendships,
-- friend_request, friend_respond, friend_remove) y las invitaciones a salas del cooperativo (coop_invites): aquí solo se añade
-- quién tiene abierto el launcher y con qué juego. Una llamada cada 30 segundos (launcher_sync) avisa de que se está y
-- devuelve la lista y las invitaciones.
-- En línea = el launcher avisó hace menos de 90 segundos, o el propio InaZurvivors hace menos de 2 minutos (presence).

create table if not exists private.launcher_presence (
  user_id uuid primary key references auth.users (id) on delete cascade,
  seen_at timestamptz not null default now(),
  juego text not null default '',
  oculto boolean not null default false
);
revoke all on table private.launcher_presence from public, anon, authenticated;

-- arreglo de 20261107000200: con search_path = public no se veía el «=» de citext (está en extensions) y se comparaba como
-- texto, así que «axel» no encontraba a «Axel». Vale también para el juego.
create or replace function private.friend_uid(p_username text) returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.profiles where username operator(extensions.=) trim(p_username)::extensions.citext;
$$;

create or replace function private.launcher_sync(p_juego text, p_oculto boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user(); g text := coalesce(p_juego, '');
begin
  if g !~ '^[a-z0-9-]{0,32}$' then raise exception 'invalid_game' using errcode = '22023'; end if;
  insert into private.launcher_presence as l (user_id, seen_at, juego, oculto) values (uid, now(), g, coalesce(p_oculto, false))
  on conflict (user_id) do update set seen_at = excluded.seen_at, juego = excluded.juego, oculto = excluded.oculto;
  return jsonb_build_object(
    'yo', (select p.username::text from public.profiles p where p.id = uid),
    'traidos', (select coalesce(max(z.step), 0) from private.referral_prizes z where z.user_id = uid), -- «Trae a un amigo»
    'amigos', coalesce((
      select jsonb_agg(jsonb_build_object('nombre', x.nombre, 'estado', x.estado, 'enlinea', x.enlinea, 'juego', x.juego) order by x.enlinea desc, lower(x.nombre))
      from (
        select p.username::text as nombre,
          case when f.status = 'aceptada' then 'amigo' when f.requester = uid then 'enviada' else 'recibida' end as estado,
          v.enlinea,
          case when not v.enlinea then '' when v.launcher and l.juego <> '' then l.juego when v.web then 'inazurvivors' else '' end as juego
        from public.friendships f
        join public.profiles p on p.id = case when f.a = uid then f.b else f.a end
        left join private.launcher_presence l on l.user_id = p.id
        left join private.presence w on w.user_id = p.id
        cross join lateral (select coalesce(l.seen_at > now() - interval '90 seconds', false) as launcher, coalesce(w.seen_at > now() - interval '2 minutes', false) as web) s
        -- quien aparece desconectado en el launcher tampoco sale en él por tener abierto InaZurvivors
        cross join lateral (select s.launcher, s.web, f.status = 'aceptada' and (s.launcher or s.web) and not (s.launcher and l.oculto) as enlinea) v
        where f.a = uid or f.b = uid
      ) x), '[]'::jsonb),
    'invitaciones', coalesce((
      select jsonb_agg(jsonb_build_object('id', y.id::text, 'de', y.de, 'codigo', y.codigo) order by y.at)
      from (
        -- solo se miran: el juego las recoge (coop_invites_claim) al abrirse con el código
        select p.username::text as de, c.code as codigo, c.id, c.created_at as at
        from public.coop_invites c join public.profiles p on p.id = c.from_user
        where c.to_user = uid and not c.shown and c.expires_at > now()
      ) y), '[]'::jsonb));
end $$;

-- friend_list como en 20261107000200, y ahora también está en línea quien tiene abierto el launcher (salvo si se oculta)
create or replace function private.friend_list() returns table (username text, avatar text, crest text, status text, online boolean, since timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := private.real_user();
begin
  return query
    select p.username::text, p.avatar, p.crest,
      case when f.status = 'aceptada' then 'amigo' when f.requester = uid then 'enviada' else 'recibida' end,
      f.status = 'aceptada' and v.enlinea,
      coalesce(f.accepted_at, f.created_at)
    from public.friendships f
    join public.profiles p on p.id = case when f.a = uid then f.b else f.a end
    left join private.presence w on w.user_id = p.id
    left join private.launcher_presence l on l.user_id = p.id
    cross join lateral (select coalesce(l.seen_at > now() - interval '90 seconds', false) as launcher) s
    cross join lateral (select (s.launcher or coalesce(w.seen_at > now() - interval '2 minutes', false)) and not (s.launcher and l.oculto) as enlinea) v
    where f.a = uid or f.b = uid
    order by (f.status = 'aceptada' and v.enlinea) desc, lower(p.username::text);
end $$;

-- al cerrar el launcher, para no salir en línea minuto y medio más
create or replace function private.launcher_bye() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := private.real_user();
begin
  delete from private.launcher_presence where user_id = uid;
end $$;

create or replace function public.launcher_sync(p_juego text, p_oculto boolean) returns jsonb
language sql security invoker set search_path = '' as $$ select private.launcher_sync(p_juego, p_oculto); $$;
create or replace function public.launcher_bye() returns void
language sql security invoker set search_path = '' as $$ select private.launcher_bye(); $$;

revoke execute on function private.launcher_sync(text, boolean), private.launcher_bye(),
  public.launcher_sync(text, boolean), public.launcher_bye() from public, anon;
grant execute on function private.launcher_sync(text, boolean), private.launcher_bye(),
  public.launcher_sync(text, boolean), public.launcher_bye() to authenticated;

alter function private.friend_list() set statement_timeout = '5s'; -- al reescribirla se pierde el que tenía
alter function private.launcher_sync(text, boolean) set statement_timeout = '5s';
alter function private.launcher_bye() set statement_timeout = '5s';

notify pgrst, 'reload schema';
