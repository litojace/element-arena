-- Custom rooms are unranked (owner, 5 Dec 2026: Rooms, docs/rooms.md).
-- A match in a room a player made for themselves (listed in Rooms, or a
-- code room outside a party) arrives with "custom": true in its summary
-- (the game server sets it, never a player). It still counts for coins, XP,
-- missions and match history as before; only the rating stays where it is,
-- because friends could trade wins there. Matchmade rooms and a party's own
-- room stay ranked. Safe to run again.
begin;

do $$
begin
  if to_regprocedure('public.arena_apply_ratings_before_custom(text,jsonb)') is null then
    alter function public.arena_apply_ratings(text, jsonb)
      rename to arena_apply_ratings_before_custom;
  end if;
end $$;
revoke all on function public.arena_apply_ratings_before_custom(text, jsonb)
  from public, anon, authenticated, service_role;

create or replace function public.arena_apply_ratings(p_match_id text, p_summary jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(p_summary->>'custom', '') = 'true' then return; end if;
  perform public.arena_apply_ratings_before_custom(p_match_id, p_summary);
end; $$;
revoke all on function public.arena_apply_ratings(text, jsonb)
  from public, anon, authenticated, service_role;

commit;
