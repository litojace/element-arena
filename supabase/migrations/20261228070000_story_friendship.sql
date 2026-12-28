-- Friendship with the story's champions (docs/story-server.md,
-- "Friendship"). Run after 20261221120000_story_items.sql. Safe to run
-- again.
--
-- A champion's three levels are worked out by the game server from the
-- stages a player has won (packages/shared/src/story/friendship.ts), so
-- there is no table of them. One fact was missing: which champions a stage
-- was won with. This adds it, and pays the levels.
--
--   - arena_story_stages.won_as: the champions the stage was won with, its
--     Encore too;
--   - arena_story_progress_of, arena_story_state: send it ("wonAs") to a
--     game server that asks for it;
--   - arena_story_pay: also takes a friendship's ref ("friend:terradon:3");
--   - arena_story_pay_friends: pays the levels a receipt names, each once,
--     its shards to the friend, not to the champion played;
--   - arena_story_record_stage: saves won_as and pays the levels due.
--
-- The other lines of the replaced functions are 20261218120000's, unchanged.
-- Row-level security, the grants and account deletion are the tables' own:
-- players can't read or write either table, and both go with the account.
begin;

alter table public.arena_story_stages
  add column if not exists won_as text[] not null default '{}';

-- Both reads take p_won_as, off by default: a game server from before this
-- refuses a key it doesn't know, and it runs until the new one is up. Its
-- calls, without the argument, get the same answer as before. (Dropped
-- first, as an argument makes a new function beside the old one.)
drop function if exists public.arena_story_state();
drop function if exists public.arena_story_progress_of(uuid);

create or replace function public.arena_story_progress_of(
  p_player uuid, p_won_as boolean default false
) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'stages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.stage_id, 'stars', s.stars, 'bestSeconds', s.best_seconds,
        'clears', s.clears, 'encore', s.encore_at is not null)
        || case when p_won_as then jsonb_build_object('wonAs', to_jsonb(s.won_as))
           else '{}'::jsonb end order by s.stage_id)
      from public.arena_story_stages s where s.player_id = p_player), '[]'::jsonb),
    'claims', coalesce((select jsonb_agg(c.ref order by c.ref)
      from public.arena_story_claims c where c.player_id = p_player), '[]'::jsonb));
$$;
revoke all on function public.arena_story_progress_of(uuid, boolean) from public, anon, authenticated;
grant execute on function public.arena_story_progress_of(uuid, boolean) to service_role;

create or replace function public.arena_story_state(p_won_as boolean default false) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  return public.arena_story_progress_of(auth.uid(), p_won_as);
end; $$;
revoke all on function public.arena_story_state(boolean) from public, anon, authenticated;
grant execute on function public.arena_story_state(boolean) to authenticated;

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
  if r is null or char_length(r) > 64
     or r !~ '^((stage|chest):[a-z0-9]+(-[a-z0-9]+)*(:[0-9]+)?|friend:[a-z]+:[1-3])$' then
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

-- The friendship levels a receipt names, each paid once: what was given.
create or replace function public.arena_story_pay_friends(
  pid uuid, stage text, friends jsonb, d date
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  friend jsonb;
  given jsonb;
  paid jsonb = '[]'::jsonb;
begin
  for friend in select value from jsonb_array_elements(friends) loop
    if coalesce(friend->>'champion', '') !~ '^[a-z]+$'
       or friend->>'ref' !~ ('^friend:' || (friend->>'champion') || ':[1-3]$') then
      raise exception 'Story stage %: a friendship must be paid as friend:<champion>:<level>', stage;
    end if;
    given = public.arena_story_pay(pid, friend->>'champion', friend, d);
    if given is not null then paid = paid || given; end if;
  end loop;
  return paid;
end; $$;
revoke all on function public.arena_story_pay_friends(uuid, text, jsonb, date)
  from public, anon, authenticated, service_role;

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
  friends jsonb = coalesce(p->'friends', '[]'::jsonb);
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
  -- A game server from before friendship sends no levels.
  if jsonb_typeof(friends) <> 'array' or jsonb_array_length(friends) > 100 then
    raise exception 'Story stage %: invalid friends', stage;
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
      encore_at = coalesce(s.encore_at, now()), clears = s.clears + 1, updated_at = now(),
      won_as = case when ch = any(s.won_as) then s.won_as else s.won_as || ch end
     where s.player_id = pid and s.stage_id = stage and s.stars = 7;
    if not found then
      raise exception 'Story stage %: its Encore opens with all three stars', stage;
    end if;
    return jsonb_build_object('stars', 7, 'added', 0, 'encore', true,
      'paid', public.arena_story_pay_friends(pid, stage, friends, d));
  end if;
  insert into public.arena_story_stages(player_id, stage_id, chapter_id, stars, best_seconds, won_as)
  values (pid, stage, chapter, won, secs, array[ch])
  on conflict (player_id, stage_id) do update set
    stars = public.arena_story_stages.stars | excluded.stars,
    best_seconds = least(public.arena_story_stages.best_seconds, excluded.best_seconds),
    clears = public.arena_story_stages.clears + 1,
    won_as = case when ch = any(public.arena_story_stages.won_as)
      then public.arena_story_stages.won_as else public.arena_story_stages.won_as || ch end,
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
  paid = paid || public.arena_story_pay_friends(pid, stage, friends, d);
  return jsonb_build_object('stars', new_stars, 'added', new_stars & ~coalesce(old_stars, 0)::smallint,
    'encore', exists (select 1 from public.arena_story_stages s
                      where s.player_id = pid and s.stage_id = stage and s.encore_at is not null),
    'paid', paid);
end; $$;
revoke all on function public.arena_story_record_stage(jsonb) from public, anon, authenticated;
grant execute on function public.arena_story_record_stage(jsonb) to service_role;

commit;
notify pgrst, 'reload schema';
