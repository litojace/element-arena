-- The Rooftop opens at level 40, free (owner, 2 Jan 2027;
-- packages/shared/src/lobby-dens.ts, docs/lobby-dens.md). It cost 2,500
-- coins (20261205120000_lobby_dens.sql). The Space Deck keeps its price.
--
-- Only the rule changes. Since 20261222130000_snow_cabin_level.sql the rest
-- follows it: `arena_dens` lists the den in `owned` from its level on, so an
-- app that still shows a price (1.0 to 1.2) shows it as yours; `arena_buy_den`
-- never charges for it and names the level before it; and a Rooftop already
-- bought stays its owner's at any level. No player's row changes. Safe to run
-- again.
begin;

create or replace function public.arena_den_rule(p_den text) returns jsonb
language sql immutable set search_path = '' as $$
  select case p_den
    when 'club' then '{"kind":"free"}'::jsonb
    when 'locker' then '{"kind":"free"}'::jsonb
    when 'tree' then '{"kind":"free"}'::jsonb
    when 'dojo' then '{"kind":"level","level":8}'::jsonb
    when 'beach' then '{"kind":"level","level":15}'::jsonb
    when 'cabin' then '{"kind":"level","level":15}'::jsonb
    when 'roof' then '{"kind":"level","level":40}'::jsonb
    when 'space' then '{"kind":"coins","price":3500}'::jsonb
  end
$$;

revoke all on function public.arena_den_rule(text) from public, anon;
grant execute on function public.arena_den_rule(text) to authenticated;
commit;
notify pgrst, 'reload schema';
