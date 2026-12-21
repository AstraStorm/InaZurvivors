-- 3.41 (author: «aumenta el premio del gordo o los otros premios»): bigger Inaz-Lotería prizes (same as src/systems/lottery.ts).
-- Only what each prize pays changes; nothing has been claimed yet (the draw is not published).
create or replace function private.lottery_rewards(p_category text) returns jsonb language sql immutable set search_path = '' as $$
  select case p_category
    when 'gordo' then '{"tokens": 5000, "coins": 3000000, "eg_tokens": 30, "alius_stones": 25}'::jsonb
    when 'segundo' then '{"tokens": 2500, "coins": 1500000, "eg_tokens": 15, "alius_stones": 12}'::jsonb
    when 'tercero' then '{"tokens": 1500, "coins": 800000, "eg_tokens": 10, "alius_stones": 8}'::jsonb
    when 'cuarto' then '{"tokens": 800, "coins": 400000, "eg_tokens": 6, "alius_stones": 4}'::jsonb
    when 'quinto' then '{"tokens": 400, "coins": 200000, "eg_tokens": 4, "alius_stones": 2}'::jsonb
    when 'dos_cifras' then '{"tokens": 100, "coins": 50000, "eg_tokens": 2}'::jsonb
    when 'reintegro' then '{"tokens": 30, "coins": 10000}'::jsonb
  end $$;
revoke execute on function private.lottery_rewards(text) from public, anon, authenticated;
