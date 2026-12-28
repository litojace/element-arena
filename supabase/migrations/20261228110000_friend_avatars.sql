-- The friends' portraits (docs/hidden-picks.md, "Avatars"): 18 avatars more,
-- ea-avatar-078 to 095, one a champion, in the Comic style. A player wears
-- one once that champion has given two hearts in the story.
--
-- The second heart is on record as the claim "friend:<champion>:2", which
-- only the game server writes when it saves a won stage
-- (20261228070000_story_friendship.sql). So the check is made here, where an
-- avatar is saved, and there is no other way to save one from the library.
--
--   - arena_avatar_friend(p_avatar): whose friends an avatar is for (null:
--     everyone's), in the order of packages/shared/src/story/friend-avatars.ts;
--   - arena_profiles.avatar: takes the 18 ids too;
--   - arena_set_avatar: as in 20261119160000_avatar_library_77.sql, and
--     refuses a friend's portrait without that claim.
--
-- Run after 20261228070000_story_friendship.sql. Safe to run again.
begin;

create or replace function public.arena_avatar_friend(p_avatar text) returns text
language sql immutable set search_path = '' as $$
  select case when p_avatar ~ '^ea-avatar-0(7[89]|8[0-9]|9[0-5])$' then
    (array['voltkit', 'cindrake', 'tidefin', 'auralynx', 'lumoth', 'mystowl',
      'terradon', 'duskveil', 'coilemur', 'pyranda', 'glacelle', 'halcyra',
      'sunbara', 'astrabun', 'wombolder', 'shadopus', 'pangrove', 'mossloth'
    ])[right(p_avatar, 3)::integer - 77]
  end;
$$;
revoke all on function public.arena_avatar_friend(text) from public, anon, authenticated;

alter table public.arena_profiles drop constraint if exists arena_profiles_avatar_check;
alter table public.arena_profiles add constraint arena_profiles_avatar_check
  check (
    avatar is null
    or avatar ~ '^ea-avatar-0(0[1-9]|[1-8][0-9]|9[0-5])$'
    or avatar ~ '^photo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  );

create or replace function public.arena_set_avatar(p_avatar text) returns text
language plpgsql security definer set search_path = '' as $$
declare friend text = public.arena_avatar_friend(p_avatar);
begin
 perform public.arena_require_player();
 if p_avatar is null or p_avatar !~ '^ea-avatar-0(0[1-9]|[1-8][0-9]|9[0-5])$' then
  raise exception 'Choose an avatar from the library.' using errcode = '22023';
 end if;
 if friend is not null and not exists (
  select 1 from public.arena_story_claims c
   where c.player_id = auth.uid() and c.ref = 'friend:' || friend || ':2') then
  raise exception 'Win two hearts from this champion in the story first.' using errcode = '22023';
 end if;
 update public.arena_profiles set avatar = p_avatar where id = auth.uid();
 return p_avatar;
end; $$;
revoke all on function public.arena_set_avatar(text) from public, anon;
grant execute on function public.arena_set_avatar(text) to authenticated;

commit;
notify pgrst, 'reload schema';
