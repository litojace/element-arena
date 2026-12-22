-- The Weekend Cup (owner, 4 Dec 2026; docs/weekend-cup.md). Safe to run
-- again.
--
-- A points table over one weekend's three Golden Hours (Friday, Saturday
-- and Sunday, 6 to 9 PM Pacific). Few people play yet (2 to 3 players
-- against people a week in November), so not a bracket: every match against
-- people in Golden Hour scores, and the table pays once Sunday's Golden
-- Hour is over.
--
--   - A seat scores when it counts for streaks (a real account, not
--     suspended, against people with no bot in the room, took part for 20
--     seconds, didn't leave) and the player is level 6 or more: a win 3, a
--     loss 1.
--   - Two accounts playing each other: a match counts only while you have
--     played fewer than 3 Cup matches that weekend against at least one of
--     its opponents. At most 15 count a weekend.
--   - It pays players with 3 counted matches or more, by points, then wins,
--     then fewer matches, then who got there first: 1st 300 coins, 20 Void
--     Shards and the title Weekend Champion; 2nd 200 and 10; 3rd 120 and
--     10; everyone else 50 coins. Shards go to your most-played fighter in
--     the Cup that can still take them.
--
-- arena_cup_rule() holds the numbers, kept equal to WEEKEND_CUP in
-- packages/shared/src/weekend-cup.ts (tests/integration/weekend-cup.test.ts).
begin;

-- Each counted seat: the weekend (its Friday), player, receipt, fighter,
-- result, points and who they played against.
create table if not exists public.arena_cup_seats (
  week date not null,
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  receipt text not null,
  champion text not null,
  won boolean not null,
  points integer not null,
  opponents uuid[] not null,
  at timestamptz not null default now(),
  primary key (receipt, player_id)
);
create index if not exists arena_cup_seats_week on public.arena_cup_seats(week, player_id);
-- Receipts already scored (a receipt sent twice must not score twice).
create table if not exists public.arena_cup_receipts (
  id text primary key,
  week date not null
);
-- Weekends paid, and what each player got.
create table if not exists public.arena_cup_settled (
  week date primary key,
  settled_at timestamptz not null default now()
);
create table if not exists public.arena_cup_results (
  week date not null,
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  place integer not null,
  points integer not null,
  coins integer not null,
  shards integer not null,
  champion text,
  primary key (week, player_id)
);
alter table public.arena_cup_seats enable row level security;
alter table public.arena_cup_receipts enable row level security;
alter table public.arena_cup_settled enable row level security;
alter table public.arena_cup_results enable row level security;
revoke all on public.arena_cup_seats, public.arena_cup_receipts,
  public.arena_cup_settled, public.arena_cup_results from anon, authenticated;

insert into public.arena_titles(name, description, color, active, tier)
values ('Weekend Champion', 'Won the Weekend Cup: first in a weekend''s Golden Hours.', '#ffc83d', true, 'epic')
on conflict (name) do nothing;

create or replace function public.arena_cup_rule(p_key text) returns integer
language sql immutable set search_path = '' as $$
  select case p_key
    when 'win' then 3
    when 'loss' then 1
    when 'pairCap' then 3
    when 'maxMatches' then 15
    when 'minMatches' then 3
    when 'level' then 6
    when 'coins1' then 300
    when 'coins2' then 200
    when 'coins3' then 120
    when 'coinsRest' then 50
    when 'shards1' then 20
    when 'shards2' then 10
    when 'shards3' then 10
    when 'shown' then 10
  end
$$;

-- The weekend a moment belongs to, by its Friday (Pacific): Friday to
-- Sunday that weekend, Monday to Thursday the coming one (cupWeek).
create or replace function public.arena_cup_week(t timestamptz default now()) returns date
language sql stable set search_path = '' as $$
  select (t at time zone 'America/Los_Angeles')::date
    + (5 - extract(isodow from t at time zone 'America/Los_Angeles'))::integer
$$;
-- When a weekend's Cup ends: Sunday's Golden Hour, 9 PM Pacific.
create or replace function public.arena_cup_ends(p_week date) returns timestamptz
language sql stable set search_path = '' as $$
  select ((p_week + 2)::timestamp + interval '21 hours') at time zone 'America/Los_Angeles'
$$;

-- One match receipt: score each counted seat while Golden Hour is on.
create or replace function public.arena_cup_step(p jsonb, t timestamptz default now()) returns void
language plpgsql security definer set search_path = public as $$
declare
  rid text = p->>'id';
  wk date;
  seats jsonb;
  s jsonb; pid uuid; opp uuid[]; ffa boolean; won boolean;
  n integer;
begin
  if rid is null or not public.arena_golden_hour(t) then return; end if;
  if coalesce(p->>'kind', 'match') <> 'match' then return; end if;
  wk = public.arena_cup_week(t);
  -- The seats that count for streaks.
  select coalesce(jsonb_agg(x), '[]'::jsonb) into seats
    from jsonb_array_elements(p->'players') x
   where nullif(x->>'accountId', '') is not null
     and coalesce((x->>'vsPeople')::boolean, false)
     and x->>'arcade' is null
     and coalesce((x->>'participated')::boolean, true)
     and not coalesce((x->>'abandoned')::boolean, false)
     and coalesce((x->>'activeSeconds')::numeric, 0) >= 20
     and exists (select 1 from public.arena_profiles pr
                  where pr.id = (x->>'accountId')::uuid and not pr.suspended);
  if jsonb_array_length(seats) < 2 then return; end if;
  insert into public.arena_cup_receipts(id, week) values (rid, wk) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return; end if;
  ffa = exists (select 1 from jsonb_array_elements(seats) x where x->>'mode' = 'ffa');
  for s in select x from jsonb_array_elements(seats) x loop
    pid = (s->>'accountId')::uuid;
    won = coalesce((s->>'won')::boolean, false);
    -- Level 6 or more (Ranks, where the Cup is, opens at 6).
    continue when public.arena_level_for(coalesce((select xp from public.arena_player_xp
      where player_id = pid), 0)) < public.arena_cup_rule('level');
    -- Opponents: everyone else in free-for-all, the other side otherwise.
    select coalesce(array_agg(distinct (x->>'accountId')::uuid), '{}') into opp
      from jsonb_array_elements(seats) x
     where (x->>'accountId')::uuid <> pid
       and (ffa or coalesce((x->>'won')::boolean, false) <> won);
    continue when cardinality(opp) = 0;
    -- At most 15 a weekend.
    continue when (select count(*) from public.arena_cup_seats
      where week = wk and player_id = pid) >= public.arena_cup_rule('maxMatches');
    -- At least one opponent you have met fewer than 3 times this weekend.
    continue when not exists (
      select 1 from unnest(opp) o
       where (select count(*) from public.arena_cup_seats c
               where c.week = wk and c.player_id = pid and o = any(c.opponents))
             < public.arena_cup_rule('pairCap'));
    insert into public.arena_cup_seats(week, player_id, receipt, champion, won, points, opponents, at)
    values (wk, pid, rid, coalesce(s->>'character', ''), won,
            public.arena_cup_rule(case when won then 'win' else 'loss' end), opp, t)
    on conflict do nothing;
  end loop;
end; $$;
revoke all on function public.arena_cup_step(jsonb, timestamptz)
  from public, anon, authenticated, service_role;

-- A weekend's table: every player with points, best first (n). Qualified
-- players (3 counted matches) are placed; the rest have no place.
create or replace function public.arena_cup_table(p_week date)
returns table(player_id uuid, points integer, wins integer, matches integer,
              last_at timestamptz, place integer, n integer)
language sql stable security definer set search_path = '' as $$
  with t as (
    select c.player_id, sum(c.points)::integer points,
           count(*) filter (where c.won)::integer wins,
           count(*)::integer matches, max(c.at) last_at
      from public.arena_cup_seats c
      join public.arena_profiles p on p.id = c.player_id and not p.suspended
     where c.week = p_week
     group by c.player_id
  )
  select t.*, case when t.matches >= public.arena_cup_rule('minMatches')
    then (row_number() over (
      partition by t.matches >= public.arena_cup_rule('minMatches')
      order by t.points desc, t.wins desc, t.matches asc, t.last_at asc))::integer end,
    (row_number() over (
      order by (t.matches >= public.arena_cup_rule('minMatches')) desc,
               t.points desc, t.wins desc, t.matches asc, t.last_at asc))::integer
    from t
   order by (t.matches >= public.arena_cup_rule('minMatches')) desc,
            t.points desc, t.wins desc, t.matches asc, t.last_at asc
$$;
revoke all on function public.arena_cup_table(date) from public, anon, authenticated, service_role;

-- Pay every weekend that has ended (with 10 minutes for late receipts) and
-- isn't paid yet. Once per weekend, once per player.
create or replace function public.arena_cup_settle() returns void
language plpgsql security definer set search_path = public as $$
declare
  wk date; r record; n integer; coins integer; shards integer; got integer;
  ch text; d date = public.arena_today();
begin
  for wk in select distinct c.week from public.arena_cup_seats c
             where public.arena_cup_ends(c.week) + interval '10 minutes' < now()
               and not exists (select 1 from public.arena_cup_settled s where s.week = c.week)
             order by 1 loop
    insert into public.arena_cup_settled(week) values (wk) on conflict do nothing;
    get diagnostics n = row_count;
    continue when n = 0;
    for r in select * from public.arena_cup_table(wk) t where t.place is not null loop
      coins = case r.place
        when 1 then public.arena_cup_rule('coins1')
        when 2 then public.arena_cup_rule('coins2')
        when 3 then public.arena_cup_rule('coins3')
        else public.arena_cup_rule('coinsRest') end;
      shards = case r.place
        when 1 then public.arena_cup_rule('shards1')
        when 2 then public.arena_cup_rule('shards2')
        when 3 then public.arena_cup_rule('shards3')
        else 0 end;
      perform public.arena_grant(r.player_id, coins, 'cup', 'cup:' || wk::text, d);
      -- Shards: the most-played fighter in the Cup that can still take them.
      got = 0; ch = null;
      if shards > 0 then
        for ch in select c.champion from public.arena_cup_seats c
                   where c.week = wk and c.player_id = r.player_id and c.champion <> ''
                   group by c.champion order by count(*) desc, max(c.at) desc loop
          got = public.arena_grant_shards(r.player_id, ch, shards, 'cup', 'cup:' || wk::text, d);
          exit when got > 0;
        end loop;
        if got = 0 then ch = null; end if;
      end if;
      if r.place = 1 then
        insert into public.arena_player_titles(player_id, title_id)
        select r.player_id, t.id from public.arena_titles t
         where t.name = 'Weekend Champion' and t.active
        on conflict do nothing;
      end if;
      insert into public.arena_cup_results(week, player_id, place, points, coins, shards, champion)
      values (wk, r.player_id, r.place, r.points, coins, got, ch)
      on conflict do nothing;
    end loop;
  end loop;
end; $$;
revoke all on function public.arena_cup_settle() from public, anon, authenticated, service_role;
grant execute on function public.arena_cup_settle() to service_role;

-- Ranks → Cup: this weekend's table (top 10, names and pictures only, no
-- account ids), your line, and the weekend before's winner and your prize.
create or replace function public.arena_weekend_cup() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  me uuid = auth.uid();
  wk date = public.arena_cup_week();
  prev date;
begin
  if me is null then raise exception 'Login required' using errcode = '42501'; end if;
  perform public.arena_cup_settle();
  select max(s.week) into prev from public.arena_cup_settled s where s.week < wk;
  return jsonb_build_object(
    'week', wk,
    'rows', coalesce((
      select jsonb_agg(jsonb_build_object(
          'place', t.place, 'name', p.display_name,
          'avatar', public.arena_avatar_of(t.player_id),
          'points', t.points, 'wins', t.wins, 'matches', t.matches,
          'me', t.player_id = me) order by t.n)
        from public.arena_cup_table(wk) t
        join public.arena_profiles p on p.id = t.player_id
       where t.n <= public.arena_cup_rule('shown')), '[]'::jsonb),
    'me', (select jsonb_build_object('place', t.place, 'points', t.points,
                                     'wins', t.wins, 'matches', t.matches)
             from public.arena_cup_table(wk) t where t.player_id = me),
    'last', case when prev is null then null else jsonb_build_object(
      'week', prev,
      'winner', (select p.display_name from public.arena_cup_results r
                   join public.arena_profiles p on p.id = r.player_id and not p.suspended
                  where r.week = prev and r.place = 1),
      'mine', (select jsonb_build_object('place', r.place, 'coins', r.coins, 'shards', r.shards)
                 from public.arena_cup_results r where r.week = prev and r.player_id = me))
    end);
end; $$;
revoke all on function public.arena_weekend_cup() from public, anon, authenticated;
grant execute on function public.arena_weekend_cup() to authenticated;

-- Streaks and bounties, then rivals (20261202150000), then the Cup.
create or replace function public.arena_pvp_streak_step(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.arena_pvp_streak_step_before_rivals(p);
  perform public.arena_rival_step(p);
  perform public.arena_cup_step(p);
end; $$;
revoke all on function public.arena_pvp_streak_step(jsonb) from public, anon, authenticated, service_role;

-- The economy as in 20261202150000, then the Cup: your points this weekend
-- (the "+3 Cup points" news after a match) and your last prize (its news
-- once). Ended weekends are paid here too, so a prize shows on Monday.
create or replace function public.arena_economy_before_cup() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  return public.arena_economy_before_rivals() || jsonb_build_object(
    'rivalToday', coalesce((select sum(amount) from public.arena_coin_ledger
      where player_id = auth.uid() and day = public.arena_today() and reason = 'rival'), 0));
end; $$;
revoke all on function public.arena_economy_before_cup() from public, anon, authenticated, service_role;
create or replace function public.arena_economy() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); wk date = public.arena_cup_week();
begin
  perform public.arena_cup_settle();
  return public.arena_economy_before_cup() || jsonb_build_object(
    'cup', jsonb_build_object(
      'week', wk,
      'points', coalesce((select sum(points) from public.arena_cup_seats
        where week = wk and player_id = me), 0),
      'matches', (select count(*) from public.arena_cup_seats
        where week = wk and player_id = me)),
    'cupLast', (select jsonb_build_object('week', r.week, 'place', r.place,
                  'coins', r.coins, 'shards', r.shards, 'champion', r.champion)
                  from public.arena_cup_results r where r.player_id = me
                 order by r.week desc limit 1));
end; $$;
revoke all on function public.arena_economy() from public, anon;
grant execute on function public.arena_economy() to authenticated;

commit;
notify pgrst, 'reload schema';
