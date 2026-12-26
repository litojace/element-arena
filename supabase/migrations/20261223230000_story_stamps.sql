-- Story mode's chapter stamps on the player card (docs/story-rewards.md,
-- "The chapter stamp"). Run after 20261221120000_story_items.sql. Safe to
-- run again. Reads only: no table, no row changes.
--
-- Nothing calls this until the game server's STORY_ENABLED switch is on
-- (apps/server/src/story/service.ts, `stamps`), so players see nothing new.
--
-- arena_story_claimed(p_viewer, p_player, p_refs): which of these rewards
-- the player has claimed (arena_story_claims). Which refs earn a stamp is
-- the game server's to know (packages/shared/src/story/stamps.ts). Only the
-- game server may call it, for the player it signed in: you see your own
-- card and your friends', as with match history (arena_match_history).
begin;

create or replace function public.arena_story_claimed(
  p_viewer uuid, p_player uuid, p_refs text[]
) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_viewer is null or p_player is null then
    raise exception 'Choose a player.' using errcode = '22023';
  end if;
  if coalesce(cardinality(p_refs), 0) > 64 then
    raise exception 'Story stamps: too many refs (%)', cardinality(p_refs)
      using errcode = '22023';
  end if;
  if p_player <> p_viewer and not exists (
    select 1 from public.arena_friendships f
    join public.arena_profiles p on p.id = p_player and not p.suspended
    where f.a = least(p_viewer, p_player) and f.b = greatest(p_viewer, p_player)
  ) then
    raise exception 'Only friends can see each other''s stamps.' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(c.ref order by c.ref)
    from public.arena_story_claims c
    where c.player_id = p_player and c.ref = any(p_refs)
  ), '[]'::jsonb);
end; $$;
revoke all on function public.arena_story_claimed(uuid, uuid, text[])
  from public, anon, authenticated;
grant execute on function public.arena_story_claimed(uuid, uuid, text[]) to service_role;

commit;
notify pgrst, 'reload schema';
