-- 3.2 (author: «hasta el día 24 de diciembre ... un ×1,5 exp del pase»): the Christmas boost of the pass EXP, the same
-- dates as src/systems/xmasBoost.ts (from 17 December until the end of 24 December, Madrid). season_run_finish as in
-- 20261124 season_pass_server, with the EXP of a run multiplied by private.xmas_xp_mult().
create or replace function private.xmas_xp_mult() returns numeric language sql stable set search_path = '' as $$
  select case when now() >= '2026-12-17 00:00+01'::timestamptz and now() < '2026-12-25 00:00+01'::timestamptz then 1.5 else 1 end::numeric $$;
revoke all on function private.xmas_xp_mult() from public, anon, authenticated;

create or replace function private.season_run_finish(p_run_id uuid, p_time_sec integer, p_rank text, p_kills integer) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); r private.season_runs; got boolean; secs numeric; gained integer := 0; p private.season_pass;
begin
  if not private.pass_server_on() then raise exception 'pass_not_yet' using errcode = '22023'; end if;
  if private.season_rank_xp(p_rank) is null then raise exception 'invalid_rank' using errcode = '22023'; end if;
  if p_rank = 'Z' and not private.rank_z_open() then raise exception 'rank_locked' using errcode = '22023'; end if;
  select * into r from private.season_runs x where x.run_id = p_run_id and x.user_id = uid;
  if not found then raise exception 'unknown_run' using errcode = '22023'; end if;
  if r.finished_at is not null then
    return private.season_json(private.season_row(uid, r.season)) || jsonb_build_object('gained', 0, 'dropped', false, 'duplicate', true);
  end if;
  got := private.season_roll(p_run_id, uid, p_kills);
  if r.season = private.current_season() then
    secs := least(greatest(0, coalesce(p_time_sec, 0)), extract(epoch from (coalesce(r.superseded_at, now()) - r.started_at)) + 30, 4 * 3600);
    gained := floor(secs / 60 * 30 * private.season_rank_xp(p_rank) * private.xmas_xp_mult());
    perform private.season_row(uid, r.season);
    update private.season_pass x set xp = least(17500, x.xp + gained) where x.user_id = uid and x.season = r.season;
  end if;
  update private.season_runs x set finished_at = now(), xp = gained where x.run_id = p_run_id;
  return private.season_json(private.season_row(uid, r.season)) || jsonb_build_object('gained', gained, 'dropped', got);
end $$;
