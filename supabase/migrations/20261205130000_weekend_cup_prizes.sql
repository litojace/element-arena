-- The Weekend Cup pays more (owner, 4 Dec 2026; docs/weekend-cup.md
-- section 4). Run after 20261204120000_weekend_cup.sql. Safe to run again.
--
-- 1st paid 300 coins: less than the Golden Hour matches that earn it
-- already pay (about 450 coins for 15 matches, winning half), and about
-- 5% of a Legendary skin (5,500). Now:
--
--   1st  600 coins, 30 Void Shards, the title Weekend Champion and the
--        Weekend Cup frame (Legendary, never sold; given once: winning
--        again adds nothing)
--   2nd  400 coins, 20 Void Shards
--   3rd  250 coins, 15 Void Shards
--   everyone else with 3 counted matches: 75 coins
--
-- arena_cup_rule() keeps the numbers, equal to WEEKEND_CUP in
-- packages/shared/src/weekend-cup.ts (tests/integration/weekend-cup.test.ts).
-- A weekend pays by the rule in force when it is settled (10 minutes after
-- Sunday's Golden Hour ends, at the first open of the game or Ranks → Cup),
-- so a weekend not yet paid when this runs pays the new table.
begin;

-- The frame: a reward-only row (price 0, inactive, so arena_buy_item
-- refuses it), like the Journey's and the collection frames. No collection,
-- so arena_collection_bonus never matches it. The id is CUP_FRAME in
-- packages/shared/src/journey.ts.
insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('weekend-cup-frame', 'look', 'frame', 'Weekend Cup frame', 'legendary', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

create or replace function public.arena_cup_rule(p_key text) returns integer
language sql immutable set search_path = '' as $$
  select case p_key
    when 'win' then 3
    when 'loss' then 1
    when 'pairCap' then 3
    when 'maxMatches' then 15
    when 'minMatches' then 3
    when 'level' then 6
    when 'coins1' then 600
    when 'coins2' then 400
    when 'coins3' then 250
    when 'coinsRest' then 75
    when 'shards1' then 30
    when 'shards2' then 20
    when 'shards3' then 15
    when 'shown' then 10
  end
$$;

-- As in 20261204120000, and the winner also gets the frame (once).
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
        insert into public.arena_owned_items(player_id, item_id)
        select r.player_id, i.id from public.arena_shop_items i
         where i.id = 'weekend-cup-frame'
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

-- Anyone who already won a Cup gets the frame too.
insert into public.arena_owned_items(player_id, item_id)
select distinct r.player_id, 'weekend-cup-frame' from public.arena_cup_results r
 where r.place = 1
on conflict do nothing;

commit;
notify pgrst, 'reload schema';
