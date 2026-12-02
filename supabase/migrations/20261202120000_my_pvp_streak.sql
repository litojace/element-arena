-- Your win streak against people, for the game server to show its flame
-- on your name in a room (owner, 1 Dec 2026; BOUNTY, docs/mythic-shards.md).
-- The server asks with the player's own session, so it reads theirs only.
-- Safe to run again.
begin;

create or replace function public.arena_my_pvp_streak() returns integer
language sql stable security definer set search_path='' as $$
  select coalesce((select s.streak from public.arena_pvp_streaks s
    where s.player_id = auth.uid()), 0);
$$;
revoke all on function public.arena_my_pvp_streak() from public, anon;
grant execute on function public.arena_my_pvp_streak() to authenticated;

commit;
