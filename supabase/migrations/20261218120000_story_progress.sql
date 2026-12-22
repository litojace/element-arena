-- Story mode's progress (docs/story/04-systems.md, section 2). Run after
-- 20261217130000_colors_rewards.sql. Safe to run again.
--
-- Nothing calls these until the game server's STORY_ENABLED switch is on
-- and a chapter is released (apps/server/src/story/): on production both
-- are off, so players see nothing and nothing is written.
--
--   - arena_story_stages: each stage a player has won, its stars as three
--     bits (only ever more), best time, clears, and when its Encore (the
--     stage again at Hard, open after the third star) was first won;
--   - arena_story_claims: one row per reward ever paid to a player, by its
--     ref ("stage:c1-t3", "chest:c1:20"): the first guard against paying
--     twice. Each ledger it pays through is the second (coins:
--     arena_coin_ledger unique (player, reason, ref); XP: arena_xp_ledger;
--     shards: arena_mythic_shard_ledger), with reason or source 'story';
--   - arena_story_record_stage(p): the game server saves a won stage and
--     pays what is due, once (service role only);
--   - arena_story_progress_of(p_player): the game server reads a player's
--     progress, to check a stage is open (service role only);
--   - arena_story_state(): the signed-in player's own progress
--     (GET /api/story).
--
-- What each reward is lives in packages/shared/src/story/ (the chapters'
-- rows) and comes in the game server's receipt, checked here for shape and
-- bounds; the database owns only "once".
--
-- Row-level security is on and the tables are closed to players: a player
-- reads only their own rows, through arena_story_state, and only the game
-- server writes. Both tables point at arena_profiles with "on delete
-- cascade", so deleting an account (109_delete_my_account.sql) removes
-- them (tests/integration/delete-my-account.test.ts checks every key).

begin;

create table if not exists public.arena_story_stages (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  stage_id text not null
    check (char_length(stage_id) <= 32 and stage_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  chapter_id text not null
    check (char_length(chapter_id) <= 32 and chapter_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  stars smallint not null check (stars between 1 and 7 and stars & 1 = 1),
  best_seconds numeric not null check (best_seconds > 0),
  clears integer not null default 1 check (clears >= 1),
  encore_at timestamptz,
  first_cleared_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (player_id, stage_id)
);
create index if not exists arena_story_stages_chapter
  on public.arena_story_stages(player_id, chapter_id);

create table if not exists public.arena_story_claims (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  ref text not null check (char_length(ref) between 1 and 64),
  paid jsonb not null,
  claimed_at timestamptz not null default now(),
  primary key (player_id, ref)
);

alter table public.arena_story_stages enable row level security;
alter table public.arena_story_claims enable row level security;
revoke all on public.arena_story_stages, public.arena_story_claims
  from public, anon, authenticated;

-- A player's progress: the stages won and the refs claimed.
create or replace function public.arena_story_progress_of(p_player uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'stages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.stage_id, 'stars', s.stars, 'bestSeconds', s.best_seconds,
        'clears', s.clears, 'encore', s.encore_at is not null) order by s.stage_id)
      from public.arena_story_stages s where s.player_id = p_player), '[]'::jsonb),
    'claims', coalesce((select jsonb_agg(c.ref order by c.ref)
      from public.arena_story_claims c where c.player_id = p_player), '[]'::jsonb));
$$;
revoke all on function public.arena_story_progress_of(uuid) from public, anon, authenticated;
grant execute on function public.arena_story_progress_of(uuid) to service_role;

-- The signed-in player's own progress, and nobody else's.
create or replace function public.arena_story_state() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  return public.arena_story_progress_of(auth.uid());
end; $$;
revoke all on function public.arena_story_state() from public, anon, authenticated;
grant execute on function public.arena_story_state() to authenticated;

-- Pay one reward once: claim its ref, and pay only if the claim is new.
-- Returns what was given, or null when the ref was claimed before.
create or replace function public.arena_story_pay(pid uuid, ch text, p jsonb, d date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r text = p->>'ref';
  coins integer = coalesce((p->>'coins')::integer, 0);
  xp integer = coalesce((p->>'xp')::integer, 0);
  shards integer = coalesce((p->>'shards')::integer, 0);
  titles jsonb = coalesce(p->'titles', '[]'::jsonb);
  items jsonb = coalesce(p->'items', '[]'::jsonb);
  given integer = 0;
  inserted integer;
  thing text;
  answer jsonb;
begin
  if r is null or char_length(r) > 64 or r !~ '^(stage|chest):[a-z0-9]+(-[a-z0-9]+)*(:[0-9]+)?$' then
    raise exception 'Story reward: invalid ref %', coalesce(r, 'null');
  end if;
  if coins not between 0 and 2000 or xp not between 0 and 2000 or shards not between 0 and 100 then
    raise exception 'Story reward %: amounts out of bounds', r;
  end if;
  if jsonb_typeof(titles) <> 'array' or jsonb_array_length(titles) > 5
     or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 5 then
    raise exception 'Story reward %: invalid titles or items', r;
  end if;
  insert into public.arena_story_claims(player_id, ref, paid)
  values (pid, r, '{}'::jsonb) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return null; end if;
  if coins > 0 then perform public.arena_grant(pid, coins, 'story', r, d); end if;
  if xp > 0 then perform public.arena_add_xp(pid, xp, 'story', r, d); end if;
  if shards > 0 then given = public.arena_grant_shards(pid, ch, shards, 'story', r, d); end if;
  for thing in select value from jsonb_array_elements_text(titles) loop
    if not exists (select 1 from public.arena_titles t where t.name = thing and t.active) then
      raise exception 'Story reward %: no active title %', r, thing;
    end if;
    insert into public.arena_player_titles(player_id, title_id)
    select pid, t.id from public.arena_titles t where t.name = thing and t.active
    on conflict do nothing;
  end loop;
  for thing in select value from jsonb_array_elements_text(items) loop
    if not exists (select 1 from public.arena_shop_items i where i.id = thing) then
      raise exception 'Story reward %: no item %', r, thing;
    end if;
    insert into public.arena_owned_items(player_id, item_id) values (pid, thing)
    on conflict do nothing;
  end loop;
  answer = jsonb_build_object('ref', r, 'coins', coins, 'xp', xp, 'shards', given,
    'titles', titles, 'items', items);
  update public.arena_story_claims set paid = answer where player_id = pid and ref = r;
  return answer;
end; $$;
revoke all on function public.arena_story_pay(uuid, text, jsonb, date)
  from public, anon, authenticated, service_role;

-- A won stage (the game server's receipt, packages/shared/src/story/rewards.ts):
-- its stars are added, then its first clear and every chest the chapter's
-- stars now reach are paid, each once. A won Encore, open only once the
-- stage has all three stars, is kept and pays nothing.
create or replace function public.arena_story_record_stage(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  pid uuid = (p->>'accountId')::uuid;
  stage text = p->>'stageId';
  chapter text = p->>'chapterId';
  won smallint = (p->>'stars')::smallint;
  secs numeric = (p->>'seconds')::numeric;
  ch text = p->>'champion';
  encore boolean = coalesce((p->>'encore')::boolean, false);
  d date = public.arena_today();
  old_stars smallint;
  new_stars smallint;
  total integer;
  chest jsonb;
  given jsonb;
  paid jsonb = '[]'::jsonb;
begin
  if pid is null or not exists (select 1 from public.arena_profiles where id = pid) then
    raise exception 'Story stage: no such player';
  end if;
  if stage is null or stage !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(stage) > 32
     or chapter is null or chapter !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(chapter) > 32
     or stage not like chapter || '-%' then
    raise exception 'Story stage: invalid stage % of chapter %', coalesce(stage, 'null'), coalesce(chapter, 'null');
  end if;
  if won is null or won not between 1 and 7 or won & 1 = 0 then
    raise exception 'Story stage %: invalid stars', stage;
  end if;
  if secs is null or secs <= 0 or secs > 3600 then
    raise exception 'Story stage %: invalid seconds', stage;
  end if;
  if ch is null or ch !~ '^[a-z]+$' or char_length(ch) > 32 then
    raise exception 'Story stage %: invalid champion', stage;
  end if;
  if p->'firstClear'->>'ref' is distinct from 'stage:' || stage then
    raise exception 'Story stage %: its first clear must be paid as stage:%', stage, stage;
  end if;
  if jsonb_typeof(p->'chests') <> 'array' or jsonb_array_length(p->'chests') > 10 then
    raise exception 'Story stage %: invalid chests', stage;
  end if;
  -- One record at a time for a player, so a chest's star count is never read
  -- while another stage of theirs is being saved.
  perform 1 from public.arena_profiles where id = pid for update;
  select s.stars into old_stars from public.arena_story_stages s
   where s.player_id = pid and s.stage_id = stage;
  if found and exists (select 1 from public.arena_story_stages s
                        where s.player_id = pid and s.stage_id = stage and s.chapter_id <> chapter) then
    raise exception 'Story stage %: saved under another chapter', stage;
  end if;
  if encore then
    update public.arena_story_stages s set
      encore_at = coalesce(s.encore_at, now()), clears = s.clears + 1, updated_at = now()
     where s.player_id = pid and s.stage_id = stage and s.stars = 7;
    if not found then
      raise exception 'Story stage %: its Encore opens with all three stars', stage;
    end if;
    return jsonb_build_object('stars', 7, 'added', 0, 'encore', true, 'paid', '[]'::jsonb);
  end if;
  insert into public.arena_story_stages(player_id, stage_id, chapter_id, stars, best_seconds)
  values (pid, stage, chapter, won, secs)
  on conflict (player_id, stage_id) do update set
    stars = public.arena_story_stages.stars | excluded.stars,
    best_seconds = least(public.arena_story_stages.best_seconds, excluded.best_seconds),
    clears = public.arena_story_stages.clears + 1,
    updated_at = now()
  returning stars into new_stars;
  given = public.arena_story_pay(pid, ch, p->'firstClear', d);
  if given is not null then paid = paid || given; end if;
  select coalesce(sum((s.stars & 1) + ((s.stars >> 1) & 1) + ((s.stars >> 2) & 1)), 0)
    into total from public.arena_story_stages s
   where s.player_id = pid and s.chapter_id = chapter;
  for chest in select value from jsonb_array_elements(p->'chests') loop
    if chest->>'ref' is distinct from 'chest:' || chapter || ':' || (chest->>'stars') then
      raise exception 'Story stage %: a chest must be paid as chest:%:<stars>', stage, chapter;
    end if;
    continue when (chest->>'stars')::integer > total;
    given = public.arena_story_pay(pid, ch, chest, d);
    if given is not null then paid = paid || given; end if;
  end loop;
  return jsonb_build_object('stars', new_stars, 'added', new_stars & ~coalesce(old_stars, 0)::smallint,
    'encore', exists (select 1 from public.arena_story_stages s
                      where s.player_id = pid and s.stage_id = stage and s.encore_at is not null),
    'paid', paid);
end; $$;
revoke all on function public.arena_story_record_stage(jsonb) from public, anon, authenticated;
grant execute on function public.arena_story_record_stage(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
