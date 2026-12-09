-- Navidad y Reyes (author: «en el pase»): Tom Tió de Navidad (900710) and Xavier Flor de Nochebuena (900711) on the premium row of
-- the second season, ten copies each on its 20-fichas levels (seasonPass.ts SEASON2_EXTRA; tests/reyes.test.ts checks it). Like
-- the other Christmas ones they only come from the pass: pass_only_players guards them and they can't go to the GTS.
insert into private.season_rewards (season, track, level, reward) values
('T2', 'premium', 3, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 7, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 13, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 17, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 23, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 27, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 33, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 37, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 43, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 47, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 53, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 57, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 63, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 67, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 73, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 77, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 83, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 87, '{"kind":"jugador","id":900711}'),
('T2', 'premium', 93, '{"kind":"jugador","id":900710}'),
('T2', 'premium', 97, '{"kind":"jugador","id":900711}')
on conflict (season, track, level) do update set reward = excluded.reward;

create or replace function private.pass_only_players() returns integer[] language sql immutable set search_path = '' as $$
  select array[900400, 900401, 900700, 900701, 900702, 900703, 900704, 900705, 900710, 900711];
$$;
revoke all on function private.pass_only_players() from public, anon, authenticated;
insert into private.gts_banned (player_id) select unnest(private.pass_only_players()) on conflict do nothing;

notify pgrst, 'reload schema';
