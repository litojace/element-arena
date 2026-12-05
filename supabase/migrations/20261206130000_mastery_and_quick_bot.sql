-- Three reward fixes from docs/rewards-audit.md (6.3, 6.4, 6.5; owner,
-- 4 Dec 2026: "làm luôn 3 đề xuất còn lại"). Safe to run again.
--
-- 1. Mastery counts matches with some effort: against people, or against a
--    Normal or Hard bot. Easy bots no longer count, so 60 quick Easy wins
--    no longer pay a fighter's 550 coins, 60 shards and Master title. Every
--    match played before this migration first ran still counts, so nobody's
--    tier or badge goes down.
-- 2. A Mastery tier's Void Shards that can't be given (the fighter's
--    Mythical is owned, or its 300 are full) pay 5 coins each instead
--    (Crystal: 30 shards = 150 coins), so the reward isn't lost.
-- 3. Quick Match's stand-in bot pays its 5 coins a win under its own cap
--    (5 wins a day) instead of using up the 15 paid matches against people.
--    A quiet evening of bot fallbacks no longer leaves real matches paying
--    nothing, and a bot-only day pays at most 25 coins (was 75).
--
-- MASTERY_RULE (packages/shared/src/accounts.ts) and COINS.quickBotPerDay
-- (packages/shared/src/shop.ts) hold the same numbers.
begin;

-- 1. Mastery: matches that count.
create table if not exists public.arena_mastery_since (
  id boolean primary key default true check (id),
  since timestamptz not null default now()
);
insert into public.arena_mastery_since(id) values (true) on conflict do nothing;
alter table public.arena_mastery_since enable row level security;
revoke all on public.arena_mastery_since from anon, authenticated;

-- Matches with this fighter that count for mastery: every match before the
-- rule, then matches against people or a Normal/Hard bot.
create or replace function public.arena_mastery_count(pid uuid, ch text) returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from public.arena_match_players mp
    join public.arena_matches m on m.id = mp.match_id
   where mp.player_id = pid and mp.character = ch
     and (m.played_at < (select since from public.arena_mastery_since)
          or not m.vs_bot
          or coalesce(m.summary->>'bot', '') in ('normal', 'hard'));
$$;
revoke all on function public.arena_mastery_count(uuid, text) from public, anon, authenticated, service_role;

create or replace function public.arena_mastery_after_match() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.player_id is not null and new.character is not null then
    perform public.arena_mastery_pay(new.player_id, new.character,
      public.arena_mastery_count(new.player_id, new.character),
      public.arena_today());
  end if;
  return new;
end; $$;
revoke all on function public.arena_mastery_after_match() from public, anon, authenticated, service_role;

-- 2. Mastery pay (20261202093000), with shards that can't be given paid as
--    5 coins each.
create or replace function public.arena_mastery_pay(pid uuid, ch text, n bigint, d date)
returns void language plpgsql security definer set search_path = public as $$
declare
  tier record;
  given integer;
begin
  if pid is null or ch is null then return; end if;
  for tier in select * from (values
      ('bronze', 5, 50, 0, false),
      ('silver', 15, 100, 10, false),
      ('gold', 30, 150, 20, false),
      ('crystal', 60, 250, 30, true)
    ) t(id, at, coins, shards, title)
    where t.at <= n loop
    -- The coin row says whether this tier was paid (once per fighter).
    if public.arena_grant(pid, tier.coins, 'mastery', ch || ':' || tier.id, d) then
      if tier.shards > 0 then
        given = public.arena_grant_shards(pid, ch, tier.shards, 'mastery', ch || ':' || tier.id, d);
        if given < tier.shards then
          perform public.arena_grant(pid, (tier.shards - given) * 5, 'mastery-shards',
            ch || ':' || tier.id, d);
        end if;
      end if;
      if tier.title then
        insert into public.arena_player_titles(player_id, title_id)
        select pid, t.id from public.arena_titles t
          join (values ('voltkit', 'Voltkit Master'), ('cindrake', 'Cindrake Master'), ('tidefin', 'Tidefin Master'), ('auralynx', 'Auralynx Master'), ('lumoth', 'Lumoth Master'), ('mystowl', 'Mystowl Master'), ('terradon', 'Terradon Master'), ('duskveil', 'Duskveil Master'), ('coilemur', 'Coilemur Master'), ('pyranda', 'Pyranda Master'), ('glacelle', 'Glacelle Master'), ('halcyra', 'Halcyra Master'), ('sunbara', 'Sunbara Master'), ('astrabun', 'Astrabun Master'), ('wombolder', 'Wombolder Master'), ('shadopus', 'Shadopus Master'), ('pangrove', 'Pangrove Master'), ('mossloth', 'Mossloth Master')) m(id, name) on m.name = t.name
         where m.id = ch and t.active
        on conflict do nothing;
      end if;
    end if;
  end loop;
end; $$;
revoke all on function public.arena_mastery_pay(uuid, text, bigint, date)
  from public, anon, authenticated, service_role;

-- Your records (004), each fighter with the matches that count for mastery.
create or replace function public.arena_my_progress() returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb; season text := to_char(now() at time zone 'utc', 'YYYY-MM');
begin
 if auth.uid() is null then raise exception 'Login required' using errcode='42501'; end if;
 select jsonb_build_object(
  'matches', (select count(*) from public.arena_match_players where player_id=auth.uid()),
  'wins', (select count(*) from public.arena_match_players where player_id=auth.uid() and won),
  'achievements', coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'name',a.name,'description',a.description,
     'earnedAt',e.earned_at) order by a.sort) from public.arena_achievements a
     left join public.arena_player_achievements e on e.achievement_id=a.id and e.player_id=auth.uid()),'[]'::jsonb),
  'fighters', coalesce((select jsonb_object_agg(character, jsonb_build_object('matches',n,'wins',w,
       'mastery', public.arena_mastery_count(auth.uid(), character))) from
     (select character, count(*) n, count(*) filter (where won) w from public.arena_match_players
      where player_id=auth.uid() group by character) f),'{}'::jsonb),
  'season', jsonb_build_object('id', season,
     'matches', (select count(*) from public.arena_match_players mp join public.arena_matches m on m.id=mp.match_id
        where mp.player_id=auth.uid() and not m.vs_bot and to_char(m.played_at at time zone 'utc','YYYY-MM')=season),
     'wins', (select count(*) from public.arena_match_players mp join public.arena_matches m on m.id=mp.match_id
        where mp.player_id=auth.uid() and mp.won and not m.vs_bot and to_char(m.played_at at time zone 'utc','YYYY-MM')=season))
 ) into result;
 return result;
end; $$;

-- 3. Quick Match's stand-in bot (20261202090000), its own cap.
create or replace function public.arena_quick_bot_per_day() returns integer
language sql immutable set search_path = '' as $$ select 5 $$;
revoke all on function public.arena_quick_bot_per_day() from public, anon, authenticated, service_role;

create or replace function public.arena_record_activity_before_shards(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  pl jsonb; pid uuid;
  rid text = p->>'id';
  d date = (p->>'day')::date;
  have bigint;
  need bigint = public.arena_level_threshold(2);
begin
  perform public.arena_record_activity_before_quick_bot(p);
  if p->>'kind' is distinct from 'match' or rid is null or d is null then return; end if;
  for pl in select * from jsonb_array_elements(p->'players') loop
    if pl->>'botLevel' is null
       or coalesce((pl->>'vsPeople')::boolean, false)
       or not coalesce((pl->>'won')::boolean, false)
       or coalesce((pl->>'abandoned')::boolean, false)
       or not coalesce((pl->>'participated')::boolean, true) then
      continue;
    end if;
    pid = (pl->>'accountId')::uuid;
    if not exists (select 1 from public.arena_profiles where id = pid) then continue; end if;
    -- Quick Match's fallback bot: 5 coins, its own cap (20261206130000).
    if pl->>'quick' = 'bot'
       and (select count(*) from public.arena_coin_ledger
            where player_id = pid and day = d and reason = 'quick-bot') < public.arena_quick_bot_per_day() then
      perform public.arena_grant(pid, 5, 'quick-bot', rid, d);
    end if;
    -- The First Win XP: a new player's short match tops them up to level 2.
    if pl->>'intro' is not null then
      have = coalesce((select xp from public.arena_player_xp where player_id = pid), 0);
      if have < need then
        perform public.arena_add_xp(pid, (need - have)::integer, 'first-win', rid, d);
      end if;
    end if;
  end loop;
end; $$;
revoke all on function public.arena_record_activity_before_shards(jsonb)
  from public, anon, authenticated, service_role;

commit;
