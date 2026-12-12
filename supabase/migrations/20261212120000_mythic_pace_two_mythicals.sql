-- Void Shards: about 30 days a Mythical for a regular player, and a
-- champion keeps collecting while it has a Mythical you don't own
-- (owner, 12 Dec 2026; docs/mythic-shards.md §11). Safe to run again.
--
-- 1. The pace. A regular player (about half an hour a day) took 12.5 to 20
--    days: three clears of a 2-star boss paid 24 a day, nine matches against
--    people stopped at 15. The owner wants about 30. A Mythical now needs
--    750 shards (was 300) and a match against people pays 4 for a win and 2
--    for a loss (was 3 and 1), up to 25 a day (was 15): three clears (24),
--    nine matches (25) or two clears and three matches (25) take about 30
--    days; both caps (75 a day), about 10. Raids, the Spire, bounties, Golden
--    Hour's own cap and the old trial's conversion are unchanged.
--    MYTHIC_SHARDS in packages/shared/src/shop.ts holds the same numbers.
--
-- 2. No unlock taken away: a champion already holding 300 or more shards
--    (enough under the old rule) is topped up to 750 once, on the record
--    (reason 'migration', one row per player and champion). None did when
--    this was written (production, 12 Dec: no bar at 300, the highest 240).
--
-- 3. Two Mythicals per champion (Goldmend, docs/goldmend/PROPOSAL.md):
--    arena_grant_shards picked "the" champion's Mythical with `limit 1` and
--    gave nothing once that one was owned. Now it gives nothing only when
--    the champion has no active Mythical you don't own. With one Mythical
--    per champion (today) it behaves exactly as before.
begin;

-- The numbers, as 20261206090000, with the new pace.
create or replace function public.arena_mythic_shard_rule(p_key text) returns integer
language sql immutable as $$
  select case p_key
    when 'need' then 750
    when 'raid1' then 6
    when 'raid2' then 8
    when 'raid3' then 10
    when 'raidTry' then 2
    when 'party' then 2
    when 'raidPerDay' then 50
    when 'pvpWin' then 4
    when 'pvpLoss' then 2
    when 'pvpPerDay' then 25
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

-- Grant shards to a champion, as 20261202090000, except who collects:
-- never twice for one receipt, within the day's cap for its reason, up to
-- the 300 a Mythical needs, and none for a champion with no active Mythical
-- you don't own. Returns the shards given.
create or replace function public.arena_grant_shards(
  pid uuid, ch text, p_amount integer, p_reason text, p_ref text, p_day date,
  p_cap integer default null
) returns integer
language plpgsql security definer set search_path = public as $$
declare got integer = p_amount; have integer; inserted integer;
  need integer = public.arena_mythic_shard_rule('need');
begin
  if pid is null or ch is null or p_amount is null or p_amount <= 0 then return 0; end if;
  if not exists (
    select 1 from public.arena_shop_items i
     where i.kind = 'champion' and i.rarity = 'mythical' and i.champion = ch and i.active
       and not exists (select 1 from public.arena_owned_items o
                        where o.player_id = pid and o.item_id = i.id)
  ) then
    return 0;
  end if;
  if p_cap is not null then
    got = least(got, p_cap - coalesce((select sum(amount) from public.arena_mythic_shard_ledger
      where player_id = pid and day = p_day and reason = p_reason and amount > 0), 0));
  end if;
  have = coalesce((select shards from public.arena_mythic_shards
    where player_id = pid and champion = ch), 0);
  got = least(got, need - have);
  if got <= 0 then return 0; end if;
  insert into public.arena_mythic_shard_ledger(player_id, champion, amount, reason, ref, day)
  values (pid, ch, got, p_reason, p_ref, p_day) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return 0; end if;
  insert into public.arena_mythic_shards(player_id, champion, shards) values (pid, ch, got)
  on conflict (player_id, champion) do update
    set shards = least(need, public.arena_mythic_shards.shards + excluded.shards);
  return got;
end; $$;
revoke all on function public.arena_grant_shards(uuid, text, integer, text, text, date, integer)
  from public, anon, authenticated, service_role;

-- A bar at the old 300 or more is topped up to the new 750, once.
with topped as (
  insert into public.arena_mythic_shard_ledger(player_id, champion, amount, reason, ref, day)
  select player_id, champion, 750 - shards, 'migration', 'need-750', public.arena_today()
    from public.arena_mythic_shards
   where shards >= 300 and shards < 750
  on conflict do nothing
  returning player_id, champion
)
update public.arena_mythic_shards m set shards = 750
  from topped t where m.player_id = t.player_id and m.champion = t.champion;

commit;
