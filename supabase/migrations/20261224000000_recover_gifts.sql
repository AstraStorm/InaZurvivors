-- 3.62: gifts lost when choosing between two copies of the progress. redeem_code marks a code as used at once, but the
-- reward only lives in the copy that redeemed it: if the player then kept the other copy, it was gone for good.
-- recover_gifts gives back, with the same result (never drawn again), the codes of this account that neither the copy
-- being played (p_codes) nor the cloud save know about.
-- * Codes redeemed before the last «Reiniciar progreso» stay out: that progress was dropped on purpose.
-- * The redemption takes the current time, so economy_cap / alius_cap let the reward through in the next put_save.
-- * At most 3 times per code: a forged save that never admits having a code can't farm it.

alter table private.promo_redemptions add column if not exists recovered smallint not null default 0;

create or replace function private.recover_gifts(p_codes jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := private.real_user(); cloud jsonb; res jsonb;
begin
  if jsonb_typeof(p_codes) is distinct from 'array' then return '[]'::jsonb; end if;
  select s.data into cloud from public.saves s where s.user_id = uid;
  if cloud is null then return '[]'::jsonb; end if;
  with back as (
    update private.promo_redemptions r set created_at = now(), recovered = r.recovered + 1
    where r.user_id = uid and r.recovered < 3
      and not coalesce((r.result ->> 'guest')::boolean, false)
      and not p_codes ? r.code
      and not coalesce(cloud -> 'redeemedCodes' ? r.code, false)
      and r.created_at > coalesce((select max(b.created_at) from private.progress_backups b where b.user_id = uid and b.reason = 'reset'), '-infinity'::timestamptz)
    returning r.code, r.result)
  select coalesce(jsonb_agg(jsonb_build_object('code', b.code, 'reward', b.result)), '[]'::jsonb) into res from back b;
  return res;
end $$;

create or replace function public.recover_gifts(p_codes jsonb) returns jsonb
language sql volatile security invoker set search_path = '' as $$ select private.recover_gifts(p_codes) $$;

revoke execute on function private.recover_gifts(jsonb), public.recover_gifts(jsonb) from public, anon, authenticated;
grant execute on function private.recover_gifts(jsonb), public.recover_gifts(jsonb) to authenticated;
