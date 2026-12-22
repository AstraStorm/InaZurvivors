-- (author: «un código que otorgue 3 tiradas gratis al Victory Road y 1000 monedas de gacha»): VICTORY10, once per
-- account: 3 free ×10 of the Victory Road machine (rewards.vr_multis, answered as reward.vrMultis -> save.vrMultis, the
-- same as GRACIAS300) and 1.000 fichas (rewards.tokens; economy_cap already counts promo_redemptions tokens).
-- redeem_code is unchanged (20261222000200_gracias300.sql). The client mirror is LOCAL_CODES.VICTORY10 (systems/promo.ts).
insert into private.promo_codes (code, rewards) values ('VICTORY10', jsonb_build_object('tokens', 1000, 'coins', 0, 'vr_multis', 3))
on conflict (code) do update set rewards = excluded.rewards, active = true;
