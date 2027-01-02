-- The 2.0 rankings (docs/rankings-2-0.md), part 1: what the ladders and the
-- Friends boards show, counted from rows that are already written. No table
-- is added and no count is stored. Run after 20270101160000_training_match.sql.
-- Safe to run again, and apps from before it never call it.
--
--   - arena_rankings(p): a player's own counts, and their friends' (service
--     role only: the game server asks for the player it signed in);
--   - two titles for kindness, KINDNESS_RANKS in
--     packages/shared/src/rankings/kindness.ts, given as an honor arrives.
--
-- A friend's row carries a name, an avatar and the counts compared, and
-- nothing else. Suspended accounts are left out; deleted ones are gone.
begin;

insert into public.arena_titles(name, description, color, active, tier) values
  ('Ray of Sunshine', 'Honored by 8 different people after matches.', '#ffe08a', true, 'rare'),
  ('Everybody''s Favorite', 'Honored by 20 different people after matches.', '#ff9fd0', true, 'epic')
on conflict (name) do nothing;

create index if not exists arena_honors_received on public.arena_honors(to_player, from_player);

-- ---------------------------------------------------------------- kindness

-- Different people who honored a player. Guests don't count: a new guest
-- costs nothing to make.
create or replace function public.arena_kind_people(pid uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select count(distinct h.from_player)
    from public.arena_honors h join public.arena_profiles p on p.id = h.from_player
   where h.to_player = pid and not p.guest and not p.suspended
$$;

create or replace function public.arena_kindness_titles(pid uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.arena_player_titles(player_id, title_id)
  select pid, t.id
    from (values (8, 'Ray of Sunshine'), (20, 'Everybody''s Favorite')) k(people, title)
    join public.arena_titles t on t.name = k.title and t.active
   where public.arena_kind_people(pid) >= k.people
  on conflict do nothing
$$;

create or replace function public.arena_kindness_after_honor() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.arena_kindness_titles(new.to_player);
  return new;
exception when others then
  -- An honor is never lost for a title's sake.
  raise warning 'Kindness: titles not checked after an honor in match %: %', new.match_id, sqlerrm;
  return new;
end; $$;
create or replace trigger arena_kindness_after_honor
  after insert on public.arena_honors
  for each row execute function public.arena_kindness_after_honor();

-- Honors from before this file.
do $$ begin
  perform public.arena_kindness_titles(h.to_player)
    from (select distinct to_player from public.arena_honors) h;
end; $$;

-- ------------------------------------------------------------------ counts

-- Wins against people with each champion. Only three a day against the same
-- person count, so two friends can't trade wins up the board (the
-- achievements count theirs by the same rule, docs/achievements-server.md).
create or replace function public.arena_ranking_wins(ids uuid[])
returns table(player_id uuid, champion text, wins bigint)
language sql stable security definer set search_path = '' as $$
  with won as (
    select mp.player_id, mp.character, mp.team, m.id, m.played_at, m.summary
      from public.arena_match_players mp join public.arena_matches m on m.id = mp.match_id
     where mp.player_id = any(ids) and mp.won and not m.vs_bot
  ), met as (
    select w.player_id, w.character, w.id,
      row_number() over (
        partition by w.player_id, x.v->>'account',
          (w.played_at at time zone 'America/Los_Angeles')::date
        order by w.played_at, w.id) as nth
      from won w, jsonb_array_elements(w.summary->'players') x(v)
     where coalesce((x.v->>'team')::integer, 0) <> w.team
  )
  select f.player_id, f.character, count(*) from (
    select m.player_id, m.character, m.id from met m
     group by m.player_id, m.character, m.id having min(m.nth) <= 3) f
   group by f.player_id, f.character
$$;

-- What the Friends boards compare, one row a player.
create or replace function public.arena_ranking_counts(ids uuid[])
returns table(player_id uuid, counts jsonb)
language sql stable security definer set search_path = '' as $$
  with wins as materialized (
    select w.player_id, jsonb_object_agg(w.champion, w.wins) as by_champion
      from public.arena_ranking_wins(ids) w group by w.player_id
  )
  select i.id, jsonb_build_object(
    'spire', coalesce((select max(s.highest_floor)
      from public.arena_spire_progress s where s.player_id = i.id), 0),
    'fishing', (select count(*) from public.arena_plaza_fish_book f where f.player_id = i.id),
    'together', (select count(distinct w.day)
      from public.arena_party_wins w where w.player_id = i.id),
    'wins', coalesce((select w.by_champion from wins w where w.player_id = i.id), '{}'::jsonb))
  from unnest(ids) i(id)
$$;

create or replace function public.arena_rankings(p_player uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with friends as materialized (
    select p.id, p.display_name, p.avatar,
        nullif(public.arena_rank_name(r.rating, r.matches, false), 'Unranked') as rank
      from public.arena_friendships f
      join public.arena_profiles p on p.id = case when f.a = p_player then f.b else f.a end
      left join public.arena_ratings r on r.player_id = p.id
     where p_player in (f.a, f.b) and not p.suspended
     order by p.id limit 500
  ), counted as materialized (
    select c.player_id, c.counts from public.arena_ranking_counts(
      array(select id from friends) || p_player) c
  ), played as (
    select distinct mp.character from public.arena_match_players mp
     where mp.player_id = p_player and mp.character is not null
  )
  select jsonb_build_object(
    'me', (select c.counts from counted c where c.player_id = p_player) || jsonb_build_object(
      'kindness', public.arena_kind_people(p_player),
      'mastery', coalesce((
        select jsonb_object_agg(y.character, public.arena_mastery_count(p_player, y.character))
          from played y), '{}'::jsonb)),
    'friends', coalesce((
      select jsonb_agg(c.counts || jsonb_build_object('id', f.id, 'name', f.display_name,
        'avatar', f.avatar, 'rank', f.rank) order by f.id)
        from friends f join counted c on c.player_id = f.id), '[]'::jsonb))
$$;

-- ------------------------------------------------------------------ rights

revoke all on function
  public.arena_kind_people(uuid), public.arena_kindness_titles(uuid),
  public.arena_kindness_after_honor(), public.arena_ranking_wins(uuid[]),
  public.arena_ranking_counts(uuid[])
  from public, anon, authenticated, service_role;
revoke all on function public.arena_rankings(uuid) from public, anon, authenticated;
grant execute on function public.arena_rankings(uuid) to service_role;

commit;
notify pgrst, 'reload schema';
