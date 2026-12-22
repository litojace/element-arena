-- Keepers in your den (docs/den-keepers.md; packages/shared/src/den-keepers.ts).
-- A story chapter's boss lives in your Lobby den once you won its Keeper
-- stage. The won stage (arena_story_stages, migration 20261218120000) is the
-- proof, so nothing is granted here. The database keeps one thing: which of
-- them you sent out of the den.
--
--   - arena_preferences.den_keepers_away: the ids sent out (none: all home).
--   - arena_den_keepers(): your story progress and that list, in one trip.
--     The game server works out who you befriended (it has the chapters).
--   - arena_den_keeper_home(keeper, home): call one home or send it out.
--
-- Nothing old changes: a new column and functions, so an app built before
-- them never sees them. Safe to run again.
begin;

alter table public.arena_preferences
  add column if not exists den_keepers_away text[] not null default '{}';

create or replace function public.arena_den_keepers() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  perform public.arena_require_player();
  return jsonb_build_object(
    'progress', public.arena_story_progress_of(me),
    'away', to_jsonb(coalesce(
      (select den_keepers_away from public.arena_preferences where user_id = me),
      '{}'::text[])));
end; $$;

create or replace function public.arena_den_keeper_home(p_keeper text, p_home boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  perform public.arena_require_player();
  if p_home is null or p_keeper is null or p_keeper !~ '^[a-z][a-z-]{1,31}$' then
    raise exception 'There is no such Keeper';
  end if;
  insert into public.arena_preferences(user_id, updated_at) values (me, now())
  on conflict (user_id) do nothing;
  -- One list, each id once, never past 16 (seven Keepers today).
  update public.arena_preferences set updated_at = now(), den_keepers_away =
    (case when p_home then array_remove(den_keepers_away, p_keeper)
      else (array_append(array_remove(den_keepers_away, p_keeper), p_keeper)) end)[1:16]
   where user_id = me;
  return public.arena_den_keepers();
end; $$;

revoke all on function public.arena_den_keepers(), public.arena_den_keeper_home(text, boolean)
  from public, anon;
grant execute on function public.arena_den_keepers(), public.arena_den_keeper_home(text, boolean)
  to authenticated;
commit;
notify pgrst, 'reload schema';
