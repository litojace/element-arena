-- Rivals (owner, 1 Dec 2026: "làm luôn những việc tiếp theo"; the PvP
-- proposal's "đối thủ truyền kiếp"). Safe to run again.
--
-- Someone who has beaten you 3 times in matches against people is your
-- rival: your card lists them with the head-to-head record. The first time
-- you beat a rival you get 50 coins (at most 150 a Pacific day from rivals)
-- and, the first time ever, the title Rival Slayer. RIVAL in
-- packages/shared/src/accounts.ts holds the same numbers.
--
-- The record is the one the result sheet already shows ("You vs Kai: 3-5
-- all time", arena_records in migration 004): from arena_match_players,
-- you against a player on another team, whoever's side won. So rivals from
-- past matches show at once; only wins from now on pay, and only for the
-- seats that count for streaks (a real account that took part for 20
-- seconds and didn't leave).
begin;

-- A rival beaten (paid once): player beat rival, who had beaten them 3 times.
create table if not exists public.arena_rivals_beaten (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  rival uuid not null references public.arena_profiles(id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (player_id, rival)
);
-- Receipts already counted (a receipt sent twice must not count twice).
create table if not exists public.arena_rival_receipts (
  id text primary key,
  day date not null
);
alter table public.arena_rivals_beaten enable row level security;
alter table public.arena_rival_receipts enable row level security;
revoke all on public.arena_rivals_beaten, public.arena_rival_receipts from anon, authenticated;

insert into public.arena_titles(name, description, color, active, tier)
values ('Rival Slayer', 'Beat a rival: someone who had beaten you 3 times.', '#ff7a59', true, 'rare')
on conflict (name) do nothing;

create or replace function public.arena_rival_rule(p_key text) returns integer
language sql immutable set search_path = '' as $$
  select case p_key
    when 'from' then 3
    when 'coins' then 50
    when 'coinsPerDay' then 150
  end
$$;

-- How often `p_winner` has beaten `p_loser`: matches both played on
-- different teams that p_winner's side won (arena_records' wins and losses).
create or replace function public.arena_wins_over(p_winner uuid, p_loser uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer
    from public.arena_match_players a
    join public.arena_match_players b on b.match_id = a.match_id
   where a.player_id = p_winner and b.player_id = p_loser
     and a.team <> b.team and a.won
$$;
revoke all on function public.arena_wins_over(uuid, uuid) from public, anon, authenticated, service_role;

-- One match receipt: pay each winner who beat a rival for the first time.
-- (This match never counts toward the loser's wins over the winner.)
create or replace function public.arena_rival_step(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  rid text = p->>'id';
  d date = (p->>'day')::date;
  seats jsonb;
  w jsonb; l jsonb; wid uuid; lid uuid;
  n integer; given integer;
begin
  if rid is null or d is null then return; end if;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into seats
    from jsonb_array_elements(p->'players') x
   where nullif(x->>'accountId', '') is not null
     and coalesce((x->>'vsPeople')::boolean, false)
     and coalesce((x->>'participated')::boolean, true)
     and not coalesce((x->>'abandoned')::boolean, false)
     and coalesce((x->>'activeSeconds')::numeric, 0) >= 20
     and exists (select 1 from public.arena_profiles pr
                  where pr.id = (x->>'accountId')::uuid and not pr.suspended);
  if jsonb_array_length(seats) < 2 then return; end if;
  insert into public.arena_rival_receipts(id, day) values (rid, d) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return; end if;
  for w in select x from jsonb_array_elements(seats) x
            where coalesce((x->>'won')::boolean, false) loop
    wid = (w->>'accountId')::uuid;
    for l in select x from jsonb_array_elements(seats) x
              where not coalesce((x->>'won')::boolean, false) loop
      lid = (l->>'accountId')::uuid;
      continue when lid = wid;
      -- They had beaten you 3 times: the first win over them pays.
      if public.arena_wins_over(lid, wid) >= public.arena_rival_rule('from') then
        insert into public.arena_rivals_beaten(player_id, rival, day)
        values (wid, lid, d) on conflict do nothing;
        get diagnostics n = row_count;
        if n > 0 then
          given = least(public.arena_rival_rule('coins'),
            public.arena_rival_rule('coinsPerDay')
            - coalesce((select sum(c.amount) from public.arena_coin_ledger c
                         where c.player_id = wid and c.day = d and c.reason = 'rival'), 0));
          if given > 0 then
            perform public.arena_grant(wid, given, 'rival', 'rival:' || lid::text, d);
          end if;
          insert into public.arena_player_titles(player_id, title_id)
          select wid, t.id from public.arena_titles t where t.name = 'Rival Slayer' and t.active
          on conflict do nothing;
        end if;
      end if;
    end loop;
  end loop;
end; $$;
revoke all on function public.arena_rival_step(jsonb) from public, anon, authenticated, service_role;

-- Streaks and bounties, as in 20261202090000, then rivals.
create or replace function public.arena_pvp_streak_step_before_rivals(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  rid text = p->>'id';
  d date = (p->>'day')::date;
  seats jsonb;
  w jsonb; wid uuid;
  top integer; coins integer; shards integer; given integer;
begin
  -- The seats that count: against people, a real account, took part for
  -- 20 seconds or more, didn't leave.
  select coalesce(jsonb_agg(x), '[]'::jsonb) into seats
    from jsonb_array_elements(p->'players') x
   where nullif(x->>'accountId', '') is not null
     and coalesce((x->>'vsPeople')::boolean, false)
     and coalesce((x->>'participated')::boolean, true)
     and not coalesce((x->>'abandoned')::boolean, false)
     and coalesce((x->>'activeSeconds')::numeric, 0) >= 20
     and exists (select 1 from public.arena_profiles pr
                  where pr.id = (x->>'accountId')::uuid and not pr.suspended);
  if jsonb_array_length(seats) < 2 then return; end if;
  -- Once per receipt (a receipt sent twice must not move streaks twice).
  insert into public.arena_pvp_streak_receipts(id, day) values (rid, d) on conflict do nothing;
  get diagnostics given = row_count;
  if given = 0 then return; end if;
  -- Bounties: each winner collects the biggest streak among the losers.
  select max(s.streak) into top
    from jsonb_array_elements(seats) x
    join public.arena_pvp_streaks s on s.player_id = (x->>'accountId')::uuid
   where not coalesce((x->>'won')::boolean, false);
  if coalesce(top, 0) >= public.arena_mythic_shard_rule('bountyFrom') then
    coins = least(public.arena_mythic_shard_rule('bountyCoinsMax'),
                  top * public.arena_mythic_shard_rule('bountyCoinsPerWin'));
    shards = least(public.arena_mythic_shard_rule('bountyShardsMax'), top);
    for w in select x from jsonb_array_elements(seats) x
              where coalesce((x->>'won')::boolean, false) loop
      wid = (w->>'accountId')::uuid;
      given = least(coins, public.arena_mythic_shard_rule('bountyCoinsPerDay')
        - coalesce((select sum(c.amount) from public.arena_coin_ledger c
                     where c.player_id = wid and c.day = d and c.reason = 'bounty'), 0));
      if given > 0 then perform public.arena_grant(wid, given, 'bounty', rid, d); end if;
      perform public.arena_grant_shards(wid, w->>'character', shards, 'bounty', rid, d);
    end loop;
  end if;
  -- Streaks: a win adds one, a loss ends it.
  for w in select x from jsonb_array_elements(seats) x loop
    wid = (w->>'accountId')::uuid;
    if coalesce((w->>'won')::boolean, false) then
      insert into public.arena_pvp_streaks(player_id, streak, best) values (wid, 1, 1)
      on conflict (player_id) do update set
        streak = public.arena_pvp_streaks.streak + 1,
        best = greatest(public.arena_pvp_streaks.best, public.arena_pvp_streaks.streak + 1),
        updated_at = now();
    else
      insert into public.arena_pvp_streaks(player_id, streak, best) values (wid, 0, 0)
      on conflict (player_id) do update set streak = 0, updated_at = now();
    end if;
  end loop;
end; $$;
revoke all on function public.arena_pvp_streak_step_before_rivals(jsonb)
  from public, anon, authenticated, service_role;
create or replace function public.arena_pvp_streak_step(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.arena_pvp_streak_step_before_rivals(p);
  perform public.arena_rival_step(p);
end; $$;
revoke all on function public.arena_pvp_streak_step(jsonb) from public, anon, authenticated, service_role;

-- Your rivals, for your card: who has beaten you 3 times or more, the
-- head-to-head record and whether you have beaten them since. At most 5,
-- the toughest first. Names and avatars only: no account ids.
create or replace function public.arena_my_rivals() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid = auth.uid();
begin
  if me is null then raise exception 'Login required' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
        'name', p.display_name,
        'avatar', public.arena_avatar_of(v.other),
        'theirWins', v.their_wins,
        'myWins', v.my_wins,
        'beaten', exists (select 1 from public.arena_rivals_beaten r
                           where r.player_id = me and r.rival = v.other))
      order by v.their_wins desc, v.last_at desc)
    from (
      select b.player_id as other,
             count(*) filter (where b.won) as their_wins,
             count(*) filter (where a.won) as my_wins,
             max(m.played_at) as last_at
        from public.arena_match_players a
        join public.arena_match_players b
          on b.match_id = a.match_id and b.player_id <> me and b.team <> a.team
        join public.arena_matches m on m.id = a.match_id
       where a.player_id = me
       group by b.player_id
      having count(*) filter (where b.won) >= public.arena_rival_rule('from')
       order by 2 desc, 4 desc
       limit 5) v
    join public.arena_profiles p on p.id = v.other and not p.suspended
  ), '[]'::jsonb);
end; $$;
revoke all on function public.arena_my_rivals() from public, anon, authenticated;
grant execute on function public.arena_my_rivals() to authenticated;

-- The economy adds today's rival coins (the "rival beaten" news after a match).
create or replace function public.arena_economy_before_rivals() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); d date = public.arena_today();
begin
  return public.arena_economy_before_shards() || jsonb_build_object(
    'shards', coalesce((select jsonb_object_agg(champion, shards)
      from public.arena_mythic_shards where player_id = me and shards > 0), '{}'::jsonb),
    'shardsToday', jsonb_build_object(
      'raid', coalesce((select sum(amount) from public.arena_mythic_shard_ledger
        where player_id = me and day = d and reason = 'raid' and amount > 0), 0),
      'pvp', coalesce((select sum(amount) from public.arena_mythic_shard_ledger
        where player_id = me and day = d and reason = 'pvp' and amount > 0), 0),
      'golden', coalesce((select sum(amount) from public.arena_mythic_shard_ledger
        where player_id = me and day = d and reason = 'golden' and amount > 0), 0)),
    'goldenHour', public.arena_golden_hour(),
    'pvpStreak', coalesce((select jsonb_build_object('now', streak, 'best', best)
      from public.arena_pvp_streaks where player_id = me), '{"now":0,"best":0}'::jsonb),
    'bountyToday', coalesce((select sum(amount) from public.arena_coin_ledger
      where player_id = me and day = d and reason = 'bounty'), 0));
end; $$;
revoke all on function public.arena_economy_before_rivals() from public, anon, authenticated, service_role;
create or replace function public.arena_economy() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  return public.arena_economy_before_rivals() || jsonb_build_object(
    'rivalToday', coalesce((select sum(amount) from public.arena_coin_ledger
      where player_id = auth.uid() and day = public.arena_today() and reason = 'rival'), 0));
end; $$;

commit;
notify pgrst, 'reload schema';
