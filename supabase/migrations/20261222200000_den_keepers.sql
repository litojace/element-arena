-- Keepers in your den (docs/den-keepers.md; packages/shared/src/den-keepers.ts).
-- A story chapter's boss lives in your Lobby den once you won its Keeper
-- stage. The won stage (arena_story_stages, migration 20261218120000) is the
-- proof, so nothing is granted here. The database keeps your last choice:
--
--   - arena_preferences.den_keepers_home: who you had in the den.
--   - arena_preferences.den_keepers_met: who was a friend by then. A friend
--     made later moves in by itself, or waits when the den has enough.
--   - arena_den_keepers(): your story progress and that choice, in one trip.
--     The game server works out who you befriended (it has the chapters).
--   - arena_den_keepers_choose(home, met): keep a choice.
--
-- Nothing old changes: new columns and functions, so an app built before
-- them never sees them. Safe to run again.
begin;

alter table public.arena_preferences
  add column if not exists den_keepers_home text[] not null default '{}',
  add column if not exists den_keepers_met text[] not null default '{}';

create or replace function public.arena_den_keepers() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid = auth.uid();
  choice record;
begin
  perform public.arena_require_player();
  select den_keepers_home, den_keepers_met into choice
    from public.arena_preferences where user_id = me;
  return jsonb_build_object(
    'progress', public.arena_story_progress_of(me),
    'home', to_jsonb(coalesce(choice.den_keepers_home, '{}'::text[])),
    'met', to_jsonb(coalesce(choice.den_keepers_met, '{}'::text[])));
end; $$;

create or replace function public.arena_den_keepers_choose(p_home text[], p_met text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  perform public.arena_require_player();
  -- Two short lists of ids (seven Keepers today): the game server filters
  -- them to the player's friends each time it reads them.
  if p_home is null or p_met is null
    or cardinality(p_home) > 16 or cardinality(p_met) > 16
    or exists (select 1 from unnest(p_home || p_met) id
      where id is null or id !~ '^[a-z][a-z-]{1,31}$') then
    raise exception 'There is no such Keeper';
  end if;
  insert into public.arena_preferences(user_id, den_keepers_home, den_keepers_met, updated_at)
  values (me, p_home, p_met, now())
  on conflict (user_id) do update set den_keepers_home = excluded.den_keepers_home,
    den_keepers_met = excluded.den_keepers_met, updated_at = excluded.updated_at;
  return public.arena_den_keepers();
end; $$;

revoke all on function public.arena_den_keepers(), public.arena_den_keepers_choose(text[], text[])
  from public, anon;
grant execute on function public.arena_den_keepers(), public.arena_den_keepers_choose(text[], text[])
  to authenticated;
commit;
notify pgrst, 'reload schema';
