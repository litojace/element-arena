-- Bounty shards get a daily cap (docs/rewards-audit.md, 4 Dec 2026).
-- Safe to run again.
--
-- Ending someone's streak of 3+ pays coins (at most 150 a Pacific day) and
-- Void Shards (as many as the streak, at most 5). The coins had a daily cap;
-- the shards had none. Two accounts taking turns (one wins 5 in a row, the
-- other ends it) could collect about 5 shards every 6 short matches with no
-- end, a Mythical in a long evening, while raids (the main source) stop at
-- 50 a day and matches at 15. Now bounty shards stop at 15 a Pacific day,
-- the same as matches: three big bounties. BOUNTY.shardsPerDay in
-- packages/shared/src/shop.ts holds the same number.
begin;

-- The numbers, as 20261202090000, plus bountyShardsPerDay.
create or replace function public.arena_mythic_shard_rule(p_key text) returns integer
language sql immutable as $$
  select case p_key
    when 'need' then 300
    when 'raid1' then 6
    when 'raid2' then 8
    when 'raid3' then 10
    when 'raidTry' then 2
    when 'party' then 2
    when 'raidPerDay' then 50
    when 'pvpWin' then 3
    when 'pvpLoss' then 1
    when 'pvpPerDay' then 15
    when 'spireFloor' then 2
    when 'spireBoss' then 8
    when 'trialWin' then 10
    when 'goldenPerDay' then 30
    when 'bountyFrom' then 3
    when 'bountyCoinsPerWin' then 10
    when 'bountyCoinsMax' then 50
    when 'bountyShardsMax' then 5
    when 'bountyCoinsPerDay' then 150
    when 'bountyShardsPerDay' then 15
  end;
$$;
revoke all on function public.arena_mythic_shard_rule(text) from public, anon, authenticated, service_role;

-- Streaks and bounties, as 20261202150000; the shards now under the day's cap.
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
      perform public.arena_grant_shards(wid, w->>'character', shards, 'bounty', rid, d,
        public.arena_mythic_shard_rule('bountyShardsPerDay'));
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

commit;
