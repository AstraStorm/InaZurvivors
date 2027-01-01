-- (autor: «pon INAROGUE… con el código los den una vez») Igno (970010) y Volt (970011), uno de cada, una vez por cuenta y hasta el
-- final del evento. redeem_code ya sabe entregar `players`. El espejo del cliente es LOCAL_CODES.INAROGUE (systems/promo.ts).
-- Nace apagado: un cliente anterior los daría como Supervivientes y no los enseña en su máquina. Al publicar:
-- update private.promo_codes set active = true where code = 'INAROGUE';
insert into private.promo_codes (code, rewards, active) values ('INAROGUE',
  jsonb_build_object('tokens', 0, 'coins', 0, 'players', jsonb_build_array(970010, 970011), 'until', '2027-01-16T00:00:00+01:00'), false)
on conflict (code) do nothing;
