-- Raids open through two doors (owner, 1 Jan 2027; docs/boss-raid.md, "How a
-- boss opens"): beating the boss as a story chapter's Keeper, or the raids
-- (Cragmuff at level 6, then each boss by the raid before it). The rule is
-- packages/shared/src/raid-doors.ts; the database only answers its facts:
--
--   - arena_raid_door_facts(pid): the level, raid clears, Keepers beaten and
--     bosses kept (arena_raid_progress carries it as `doors`; the game server
--     reads it before it opens a boss's room);
--   - arena_raid_doors_kept: the bosses a player had open by the rule before
--     this one (level 2: Cragmuff; one Cragmuff clear: all seven). Written
--     for everybody once, as this table is made, and by the game server
--     (arena_keep_raids) for whoever still plays an app older than 2.0, which
--     goes on by that rule: updating never closes a boss. The day a player
--     first comes on an app that knows the doors, their record is sealed
--     (arena_raid_doors_known): going back to an older app adds nothing;
--   - a Keeper beaten opens the Spire above its free floors too
--     (arena_spire_start and arena_spire_progress answer `story`);
--   - a daily mission asks for a raid only once the player has a boss open.
--
-- Apps 1.0, 1.1 and 1.2 keep working: every function keeps its name and
-- arguments, answers only gain fields those apps don't read, and nothing
-- here refuses a raid. A story win writes nothing here: it is never a clear.
-- Safe to run again: the one-time fill runs only as the table is made.
begin;

-- The raid boss each chapter's last stage is fought against: the same list
-- as keeperStages() (tests/integration/raid-doors-storage.test.ts holds the
-- two equal).
create or replace function public.arena_keeper_stages()
returns table(stage_id text, boss text)
language sql immutable set search_path = '' as $$
  values ('c1-t8', 'grumblecrag'), ('c2-t8', 'tidewyrm'), ('c3-t8', 'gloomshade'),
    ('c4-t8', 'somnara'), ('c5-t8', 'prismatail'), ('c6-t8', 'emberwing'),
    ('c7-t8', 'storm-twins');
$$;

-- The bosses a player has beaten as Keepers.
create or replace function public.arena_story_bosses(pid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(k.boss order by k.stage_id), '[]'::jsonb)
  from public.arena_keeper_stages() k
  join public.arena_story_stages s on s.stage_id = k.stage_id and s.player_id = pid;
$$;

create or replace function public.arena_account_level(pid uuid) returns integer
language sql stable security definer set search_path = public as $$
  select public.arena_level_for((select xp from public.arena_player_xp where player_id = pid));
$$;

-- What was open by the rule before the two doors. That rule is history: it
-- stays as it was whatever raid-doors.ts says later.
create or replace function public.arena_raids_open_before_doors(pid uuid) returns text[]
language sql stable security definer set search_path = public as $$
  select case
    when exists (
      select 1 from public.arena_raid_players p join public.arena_raid_runs r on r.id = p.run_id
      where p.player_id = pid and r.boss = 'grumblecrag' and r.result = 'victory')
    then array['grumblecrag', 'tidewyrm', 'gloomshade', 'somnara', 'prismatail',
      'emberwing', 'storm-twins']
    when public.arena_account_level(pid) >= 2 then array['grumblecrag']
    else '{}'::text[] end;
$$;

do $$ begin
  if to_regclass('public.arena_raid_doors_kept') is null then
    create table public.arena_raid_doors_kept (
      player_id uuid primary key references public.arena_profiles(id) on delete cascade,
      bosses text[] not null,
      kept_at timestamptz not null default now(),
      -- First came on an app that knows the doors: nothing is added after.
      sealed_at timestamptz
    );
    insert into public.arena_raid_doors_kept(player_id, bosses)
      select f.id, f.bosses from (
        select id, public.arena_raids_open_before_doors(id) as bosses
        from public.arena_profiles) f
      where cardinality(f.bosses) > 0;
  end if;
end $$;
alter table public.arena_raid_doors_kept enable row level security;
revoke all on public.arena_raid_doors_kept from public, anon, authenticated;

-- The game server, for a player on an app older than the two doors: keeps
-- what that app has open for them. Only ever more, and only until they have
-- been on an app that knows the doors.
create or replace function public.arena_keep_raids(p_player uuid) returns void
language sql security definer set search_path = public as $$
  insert into public.arena_raid_doors_kept as k (player_id, bosses)
    select p.id, f.bosses from public.arena_profiles p,
      lateral (select public.arena_raids_open_before_doors(p.id) as bosses) f
    where p.id = p_player and cardinality(f.bosses) > 0
  on conflict (player_id) do update set bosses = excluded.bosses, kept_at = now()
    where k.sealed_at is null and cardinality(excluded.bosses) > cardinality(k.bosses);
$$;

-- The game server, for a player on an app that knows the doors: what they
-- had before is settled.
create or replace function public.arena_raid_doors_known(p_player uuid) returns void
language sql security definer set search_path = public as $$
  insert into public.arena_raid_doors_kept as k (player_id, bosses, sealed_at)
    select id, '{}', now() from public.arena_profiles where id = p_player
  on conflict (player_id) do update set sealed_at = now() where k.sealed_at is null;
$$;

create or replace function public.arena_raid_door_facts(pid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'level', public.arena_account_level(pid),
    'clears', public.arena_spire_clears(pid),
    'story', public.arena_story_bosses(pid),
    'kept', coalesce((select to_jsonb(k.bosses) from public.arena_raid_doors_kept k
                      where k.player_id = pid), '[]'::jsonb));
$$;

create or replace function public.arena_raid_progress() returns jsonb
language sql security definer set search_path = public as $$
  select (public.arena_raid_progress_before_mode_retirement() - 'today' - 'dailyClears')
    || jsonb_build_object('doors', public.arena_raid_door_facts(auth.uid()))
$$;

create or replace function public.arena_spire_start(p_players uuid[]) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', u.id,
      'checkpoint', coalesce(sp.checkpoint, 1),
      'highestFloor', coalesce(sp.highest_floor, 0),
      'clears', public.arena_spire_clears(u.id),
      'story', public.arena_story_bosses(u.id)
    ) order by u.ord), '[]'::jsonb)
  from unnest(p_players) with ordinality as u(id, ord)
  left join public.arena_spire_progress sp on sp.player_id = u.id and sp.season = 0;
$$;

create or replace function public.arena_spire_progress() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  me uuid = auth.uid(); sp public.arena_spire_progress;
  wk date = public.arena_spire_week();
begin
  if me is null then raise exception 'Login required'; end if;
  select * into sp from public.arena_spire_progress where player_id = me and season = 0;
  return jsonb_build_object(
    'season', 0,
    'highestFloor', coalesce(sp.highest_floor, 0),
    'checkpoint', coalesce(sp.checkpoint, 1),
    'attempts', coalesce(sp.attempts, 0),
    'claimed', coalesce((select jsonb_agg(c.floor order by c.floor)
                         from public.arena_spire_claims c
                         where c.player_id = me and c.season = 0), '[]'::jsonb),
    'clears', public.arena_spire_clears(me),
    'story', public.arena_story_bosses(me),
    'weekly', jsonb_build_object(
      'week', wk,
      'places', coalesce((select jsonb_agg(c.place order by c.place)
                          from public.arena_spire_weekly_claims c
                          where c.player_id = me and c.week = wk), '[]'::jsonb),
      'hard', exists (select 1 from public.arena_spire_weekly_marks m
                      where m.player_id = me and m.week = wk),
      'weeks', public.arena_spire_weekly_weeks(me),
      'hardWeeks', (select count(*) from public.arena_spire_weekly_marks m
                    where m.player_id = me)));
end; $$;

-- Daily missions. Is any boss open to this player? The first boss is every
-- other's way in, so a level, a clear, a Keeper or a kept boss says it all.
-- (The level is RAIDS_OPEN_LEVEL: the same test holds it.)
create or replace function public.arena_may_raid(pid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.arena_account_level(pid) >= 6
    -- (Anybody who has been on 2.0 has a row: it is the bosses in it that count.)
    or exists (select 1 from public.arena_raid_doors_kept
               where player_id = pid and cardinality(bosses) > 0)
    or public.arena_story_bosses(pid) <> '[]'::jsonb
    or public.arena_spire_clears(pid) <> '{}'::jsonb;
$$;
-- The metrics only a raid moves.
create or replace function public.arena_raid_metric(p_metric text) returns boolean
language sql immutable set search_path = '' as $$
  select p_metric in ('raid-clear', 'raid-play', 'raid-solo', 'raid-party',
    'raid-flawless', 'revives', 'feat');
$$;

-- As migration 026 wrote them, with the raid check.
create or replace function public.arena_ensure_missions(pid uuid, p_day date) returns void
language plpgsql security definer set search_path = public as $$
declare v_social boolean; v_raids boolean = public.arena_may_raid(pid); s record; next_id text;
begin
  insert into public.arena_mission_days(player_id, day, social)
  values (pid, p_day, public.arena_plays_with_people(pid, p_day)) on conflict do nothing;
  -- The day lock also serializes appending slots with rerolls and match results.
  select coalesce(social, true) into v_social from public.arena_mission_days
   where player_id = pid and day = p_day for update;
  for s in select * from (values
      (0, 'easy'), (1, 'medium'), (2, 'hard'),
      (3, 'easy'), (4, 'medium'), (5, 'hard')) slots(slot, tier) order by slot
  loop
    if exists (select 1 from public.arena_mission_progress
      where player_id = pid and day = p_day and slot = s.slot) then continue; end if;
    -- Keep the original three picks. The additional three are solo-friendly,
    -- so team players always have options without needing a party for every slot.
    select m.id into next_id from public.arena_missions m
     where m.active and m.tier = s.tier and (m.solo or (v_social and s.slot < 3))
       and (v_raids or not public.arena_raid_metric(m.metric))
       and not exists (select 1 from public.arena_mission_progress mp
         where mp.player_id = pid and mp.day = p_day and mp.mission_id = m.id)
     order by md5(p_day::text || ':' || m.id), m.id limit 1;
    if next_id is null then raise exception 'Not enough distinct daily missions'; end if;
    insert into public.arena_mission_progress(player_id, day, slot, mission_id)
    values (pid, p_day, s.slot, next_id);
  end loop;
end; $$;

create or replace function public.arena_reroll_mission(p_slot integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  me uuid = auth.uid(); d date = public.arena_today();
  used integer; v_social boolean; current_id text; was_solo boolean;
  completed boolean; v_tier text; next_id text;
  v_raids boolean = public.arena_may_raid(auth.uid());
begin
  if me is null then raise exception 'Login required'; end if;
  if p_slot is null or p_slot not between 0 and 5 then
    raise exception 'Unknown mission';
  end if;
  perform public.arena_ensure_missions(me, d);
  -- Serialize changes across all six slots so rapid requests share one cap.
  select rerolls_used, coalesce(social, true) into used, v_social
    from public.arena_mission_days where player_id = me and day = d for update;
  if used >= 5 then raise exception 'You have used all 5 free mission changes today'; end if;
  select mission_id, done into current_id, completed
    from public.arena_mission_progress
   where player_id = me and day = d and slot = p_slot for update;
  if not found then raise exception 'Unknown mission'; end if;
  if completed then raise exception 'That mission is already done'; end if;
  select tier, solo into v_tier, was_solo from public.arena_missions where id = current_id;
  -- Continue through the daily order instead of toggling the first two picks.
  -- A social mission is always replaced by a solo-friendly one.
  select id into next_id from public.arena_missions
   where active and tier = v_tier and id <> current_id
     and (solo or (v_social and was_solo))
     and (v_raids or not public.arena_raid_metric(metric))
     and not exists (select 1 from public.arena_mission_progress mp
       where mp.player_id = me and mp.day = d and mp.mission_id = arena_missions.id)
   order by case when md5(d::text || ':' || id) > md5(d::text || ':' || current_id) then 0 else 1 end,
     md5(d::text || ':' || id), id limit 1;
  if next_id is null then raise exception 'No other mission today'; end if;
  update public.arena_mission_progress set mission_id = next_id, progress = 0, time_remainder_ms = 0
   where player_id = me and day = d and slot = p_slot;
  update public.arena_mission_days set rerolls_used = used + 1, rerolled = true
   where player_id = me and day = d;
  return public.arena_economy();
end; $$;

revoke all on function public.arena_keeper_stages(), public.arena_story_bosses(uuid),
  public.arena_account_level(uuid), public.arena_raids_open_before_doors(uuid),
  public.arena_keep_raids(uuid), public.arena_raid_doors_known(uuid),
  public.arena_raid_door_facts(uuid),
  public.arena_may_raid(uuid), public.arena_raid_metric(text),
  public.arena_spire_start(uuid[]), public.arena_spire_progress(),
  public.arena_raid_progress(), public.arena_ensure_missions(uuid, date),
  public.arena_reroll_mission(integer)
  from public, anon, authenticated;
grant execute on function public.arena_keep_raids(uuid), public.arena_raid_doors_known(uuid),
  public.arena_raid_door_facts(uuid), public.arena_spire_start(uuid[]) to service_role;
grant execute on function public.arena_raid_progress(), public.arena_spire_progress(),
  public.arena_reroll_mission(integer) to authenticated;
commit;
notify pgrst, 'reload schema';
