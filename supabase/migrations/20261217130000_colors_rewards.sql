-- Colors are gone (owner, 16 Dec 2026; 20261217120000 took them off sale).
-- What replaces each place Colors were given, and what their owners get
-- (approved by the owner, 16 Dec 2026, ~7:10 PM PT). Safe to run again:
-- every grant is keyed by a ledger ref or a primary key, every row is an
-- upsert, and every function is replaced whole.
--
--  1. Raid: the 14 rewards at 5 and 10 clears of a boss were Colors; they
--     are titles now, under the same ids and rules (Epic at 5 clears,
--     Legendary at 10: packages/shared/src/title-tier.ts). Players who
--     already earned them get the titles here; later clears grant them as
--     every raid title is granted (arena_record_raid).
--  2. Season: tier 20's "<Season> colors" is "<Season> entrance" (the
--     season's frame, aura and finale had no entrance). Owners of a season's
--     colors get its entrance.
--  3. Journey: Lv 25 and Lv 70 gave Colors; they pay 500 and 1,500 coins
--     (a Common and a Rare champion skin's price), once each, to everyone
--     at or past them, now and on every later level-up.
--  4. A Colors bought with coins is refunded from the coin ledger: a piece
--     bought alone, what was paid; a piece that came with its set, its
--     share of the set (its price at 80%), when it was bought in the same
--     purchase. Admin test purchases cost nothing and get nothing.
--  5. Saved loadouts: the Colors ("skin") slot is set to none, and
--     arena_equip_raid_slot keeps nothing in it from now on.
--
-- The Colors rows stay in arena_owned_items and arena_shop_items (inactive):
-- nothing is deleted. Read docs/economy-review.md for the numbers.
begin;

-- 1. Raid rewards at 5 and 10 clears: titles.
insert into public.arena_titles(name, description, color, active, tier) values
  ('Cragbound', 'Clear Cragmuff 5 times.', '#e5bc73', true, 'epic'),
  ('Living Cragstone', 'Clear Cragmuff 10 times.', '#e5bc73', true, 'legendary'),
  ('Seafoam Rider', 'Clear Tidelotl 5 times.', '#4fd6c8', true, 'epic'),
  ('Pearlscale Diver', 'Clear Tidelotl 10 times.', '#4fd6c8', true, 'legendary'),
  ('Duskwalker', 'Clear Inkpurr 5 times.', '#ffd65b', true, 'epic'),
  ('Moonlit Wanderer', 'Clear Inkpurr 10 times.', '#ffd65b', true, 'legendary'),
  ('Twilight Dozer', 'Clear Snoozaku 5 times.', '#c9a3ff', true, 'epic'),
  ('Starlit Dreamer', 'Clear Snoozaku 10 times.', '#c9a3ff', true, 'legendary'),
  ('Dawnchaser', 'Clear Prismell 5 times.', '#ffe27a', true, 'epic'),
  ('Prism Heart', 'Clear Prismell 10 times.', '#ffe27a', true, 'legendary'),
  ('Emberborn', 'Clear Lumiwick 5 times.', '#ffad78', true, 'epic'),
  ('Cinderplume', 'Clear Lumiwick 10 times.', '#ffad78', true, 'legendary'),
  ('Static Charge', 'Clear the Storm Twins 5 times.', '#9fdfff', true, 'epic'),
  ('Thundercell', 'Clear the Storm Twins 10 times.', '#9fdfff', true, 'legendary')
on conflict (name) do nothing;

update public.arena_raid_rewards w set slot = 'title', name = v.name
  from (values
    ('cragbound', 'Cragbound'), ('cragstone', 'Living Cragstone'),
    ('seafoam', 'Seafoam Rider'), ('pearlscale', 'Pearlscale Diver'),
    ('dusk-colors', 'Duskwalker'), ('moonlit-skin', 'Moonlit Wanderer'),
    ('twilight-colors', 'Twilight Dozer'), ('starlit-skin', 'Starlit Dreamer'),
    ('dawn-colors', 'Dawnchaser'), ('prismatic-skin', 'Prism Heart'),
    ('ember-colors', 'Emberborn'), ('cinderplume', 'Cinderplume'),
    ('static-colors', 'Static Charge'), ('thundercell', 'Thundercell')
  ) v(id, name)
 where w.id = v.id;

-- Everyone who already earned one gets its title.
insert into public.arena_player_titles(player_id, title_id)
select p.player_id, t.id
  from (select distinct player_id from public.arena_raid_players) p
  cross join lateral public.arena_raid_earned(p.player_id) e(id)
  join public.arena_raid_rewards w on w.id = e.id and w.slot = 'title'
  join public.arena_titles t on t.name = w.name
 where w.id in ('cragbound', 'cragstone', 'seafoam', 'pearlscale', 'dusk-colors',
                'moonlit-skin', 'twilight-colors', 'starlit-skin', 'dawn-colors',
                'prismatic-skin', 'ember-colors', 'cinderplume', 'static-colors',
                'thundercell')
on conflict do nothing;

-- 2. Season tier 20: the season's entrance.
insert into public.arena_shop_items(id, kind, slot, name, rarity, price, active) values
  ('season-aurora-entrance', 'look', 'entrance', 'Aurora Trails entrance', 'epic', 0, false),
  ('season-ember-entrance', 'look', 'entrance', 'Ember Festival entrance', 'epic', 0, false),
  ('season-tide-entrance', 'look', 'entrance', 'Tidal Voyage entrance', 'epic', 0, false),
  ('season-astral-entrance', 'look', 'entrance', 'Astral Carnival entrance', 'epic', 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, price = 0, active = false;

insert into public.arena_owned_items(player_id, item_id)
select o.player_id, replace(o.item_id, '-colors', '-entrance')
  from public.arena_owned_items o
 where o.item_id in ('season-aurora-colors', 'season-ember-colors',
                     'season-tide-colors', 'season-astral-colors')
on conflict do nothing;

-- As in 035, with the entrance in the colors' place.
create or replace function public.arena_add_season_xp(pid uuid, amount integer, ref text, d date) returns void
language plpgsql security definer set search_path=public as $$
declare sid text=to_char(d,'YYYY-MM'); old_xp bigint; new_xp bigint; inserted integer; tier integer; theme text; item text;
 r public.arena_season_rules; old_tier integer; new_tier integer;
begin
 if amount<=0 then return; end if;
 insert into public.arena_season_ledger values(pid,sid,ref) on conflict do nothing;
 get diagnostics inserted=row_count; if inserted=0 then return; end if;
 insert into public.arena_season_xp(player_id,season) values(pid,sid) on conflict do nothing;
 select xp into old_xp from public.arena_season_xp where player_id=pid and season=sid for update;
 -- A result plus its Daily Spark bonus can exceed one ledger row's 10,000.
 new_xp=least(2000000000,old_xp+least(20000,amount));
 update public.arena_season_xp set xp=new_xp where player_id=pid and season=sid;
 r=public.arena_season_rule(sid);
 theme=(array['aurora','ember','tide','astral'])[(extract(year from d)::int*12+extract(month from d)::int-1)%4+1];
 old_tier=least(r.tiers::bigint,old_xp/r.tier_xp)::integer;
 new_tier=least(r.tiers::bigint,new_xp/r.tier_xp)::integer;
 if new_tier>old_tier then
  for tier in old_tier+1..new_tier loop
   perform public.arena_grant(pid,50,'season',sid||':'||tier,d);
   item=(array['frame','aura','entrance','victory'])[array_position(r.item_tiers,tier)];
   if item is not null then
    item='season-'||theme||'-'||item;
    if exists(select 1 from public.arena_owned_items where player_id=pid and item_id=item) then
     perform public.arena_grant(pid,100,'season-repeat',sid||':'||tier,d);
    else
     insert into public.arena_owned_items(player_id,item_id) values(pid,item) on conflict do nothing;
    end if;
   end if;
  end loop;
 end if;
end; $$;
revoke all on function public.arena_add_season_xp(uuid,integer,text,date) from public,anon,authenticated,service_role;

-- 3. Journey Lv 25 and Lv 70: coins in place of Colors.
create or replace function public.arena_level_item(p_level integer) returns text
language sql immutable set search_path = '' as $$
  select case p_level
    when 10 then 'wayfarer-frame' when 15 then 'comet-arrival' when 20 then 'trailblazer-aura'
    when 35 then 'meteor-finale' when 40 then 'champion-laurel'
    when 45 then 'astral-aura' when 55 then 'prism-frame' when 65 then 'nova-entrance'
    when 80 then 'solar-aura' when 85 then 'eclipse-finale'
    when 95 then 'prismatic-laurel' when 100 then 'element-master-frame' else null end
$$;
revoke all on function public.arena_level_item(integer) from public, anon, authenticated, service_role;

-- The coins a level pays once on top of its level-up coins (LEVEL_MILESTONES
-- in journey.ts): Lv 25 a Common skin's price, Lv 70 a Rare's.
create or replace function public.arena_level_bonus(p_level integer) returns integer
language sql immutable set search_path = '' as $$
  select case p_level when 25 then 500 when 70 then 1500 else null end
$$;
revoke all on function public.arena_level_bonus(integer) from public, anon, authenticated, service_role;

-- 051's arena_add_xp, plus every level bonus up to the player's level
-- (paid once: the ledger's ref is the level).
create or replace function public.arena_add_xp(pid uuid, amount integer, source text, ref text, d date) returns void
language plpgsql security definer set search_path=public as $$
declare old_xp bigint; new_xp bigint; before_level integer; after_level integer; l integer; inserted integer;
 v_title text; base integer; bonus integer=0;
begin
 if amount<=0 or source='spark' or not exists(select 1 from public.arena_profiles where id=pid and not suspended) then return; end if;
 base=least(10000,amount);
 insert into public.arena_xp_ledger values(pid,source,ref,base,d,now()) on conflict do nothing;
 get diagnostics inserted=row_count; if inserted=0 then return; end if;
 insert into public.arena_player_xp(player_id) values(pid) on conflict do nothing;
 select xp into old_xp from public.arena_player_xp where player_id=pid for update;
 -- Daily Spark, read after the row lock so simultaneous results share one allowance.
 bonus=least(base::bigint,greatest(0,500-coalesce((select sum(x.amount) from public.arena_xp_ledger x
   where x.player_id=pid and x.source='spark' and x.day=d),0)))::integer;
 if bonus>0 then
  insert into public.arena_xp_ledger values(pid,'spark',source||':'||ref,bonus,d,now()) on conflict do nothing;
  get diagnostics inserted=row_count; if inserted=0 then bonus=0; end if;
 end if;
 new_xp=least(2000000000,old_xp+base+bonus);
 update public.arena_player_xp set xp=new_xp where player_id=pid;
 before_level=public.arena_level_for(old_xp);after_level=public.arena_level_for(new_xp);
 if after_level>before_level then
  for l in before_level+1..after_level loop
   perform public.arena_grant(pid,public.arena_level_coins(l),'level',l::text,d);
   v_title=public.arena_level_title(l);
   if v_title is not null then
    insert into public.arena_player_titles(player_id,title_id) select pid,id from public.arena_titles where name=v_title on conflict do nothing;
   end if;
  end loop;
 end if;
 -- Every level cosmetic up to the player's level: new ones on a level-up,
 -- and any the player is missing.
 insert into public.arena_owned_items(player_id,item_id)
 select pid,i.item from generate_series(10,after_level) lv, public.arena_level_item(lv) as i(item)
  where i.item is not null
 on conflict do nothing;
 -- The same for each level's one-time coins.
 perform public.arena_grant(pid,b.coins,'level-bonus',lv::text,d)
   from generate_series(10,after_level) lv, public.arena_level_bonus(lv) as b(coins)
  where b.coins is not null;
 perform public.arena_add_season_xp(pid,base+bonus,'xp:'||source||':'||ref,d);
end; $$;
revoke all on function public.arena_add_xp(uuid,integer,text,text,date) from public,anon,authenticated,service_role;

-- Everyone already past Lv 25 or 70 (not suspended: a lifted suspension is
-- paid on the next level-up's call above).
select public.arena_grant(x.player_id, b.coins, 'level-bonus', lv::text, public.arena_today())
  from public.arena_player_xp x
  join public.arena_profiles p on p.id = x.player_id and not p.suspended
  cross join lateral generate_series(10, public.arena_level_for(x.xp)) lv
  cross join lateral public.arena_level_bonus(lv) as b(coins)
 where b.coins is not null;

-- 4. Refunds for Colors bought with coins.
select public.arena_grant(r.player_id, r.coins, 'refund', 'colors:' || r.item, public.arena_today())
  from (
    -- Bought alone: what was paid (a Today's Picks deal paid less).
    select l.player_id, split_part(l.ref, ':', 1) as item, sum(-l.amount)::integer as coins
      from public.arena_coin_ledger l
     where l.reason = 'buy' and l.amount < 0
       and split_part(l.ref, ':', 1) in ('candy-colours', 'galaxy-colours', 'retro-colours',
         'festival-colours', 'garden-colours', 'winter-colours', 'seaside-colours',
         'steamworks-colours', 'borealis-colours')
     group by l.player_id, split_part(l.ref, ':', 1)
    union all
    -- With its set, in the same purchase: its price at the set's 80%.
    select l.player_id, o.item_id, (round(i.price * 0.8 / 10) * 10)::integer
      from public.arena_coin_ledger l
      join public.arena_owned_items o
        on o.player_id = l.player_id
       and o.item_id = replace(split_part(l.ref, ':', 1), '-set', '-colours')
       and o.acquired_at = l.created_at
      join public.arena_shop_items i on i.id = o.item_id
     where l.reason = 'buy' and l.amount < 0
       and split_part(l.ref, ':', 1) in ('candy-set', 'galaxy-set', 'retro-set', 'festival-set',
         'garden-set', 'winter-set', 'seaside-set', 'steamworks-set', 'borealis-set')
  ) r
 where r.coins > 0;

-- 5. The Colors slot holds nothing.
update public.arena_raid_loadouts set skin = null where skin is not null;

-- 018's arena_equip_raid_slot, with the retired "skin" slot always none
-- (older apps still send it: accepted, nothing kept).
create or replace function public.arena_equip_raid_slot(p_slot text, p_item text) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); item_slot text;
begin
  if me is null or not exists (select 1 from public.arena_profiles where id = me and not suspended) then
    raise exception 'Login required';
  end if;
  if p_slot is null or p_slot not in ('skin', 'aura', 'entrance', 'frame', 'victory') then
    raise exception 'Unknown slot';
  end if;
  if p_slot = 'skin' then p_item = null; end if;
  if p_item is not null then
    select i.slot into item_slot from public.arena_shop_items i where i.id = p_item and i.kind = 'look';
    if found then
      if item_slot is distinct from p_slot then raise exception 'That item belongs in another slot'; end if;
      if not exists (select 1 from public.arena_owned_items o where o.player_id = me and o.item_id = p_item) then
        raise exception 'Cosmetic not earned';
      end if;
    else
      select w.slot into item_slot from public.arena_raid_rewards w where w.id = p_item and w.slot <> 'title';
      if not found then raise exception 'Unknown cosmetic'; end if;
      if item_slot is distinct from p_slot then raise exception 'That item belongs in another slot'; end if;
      if not exists (select 1 from public.arena_raid_earned(me) e where e = p_item) then
        raise exception 'Cosmetic not earned';
      end if;
    end if;
  end if;
  insert into public.arena_raid_loadouts(player_id) values (me) on conflict (player_id) do nothing;
  update public.arena_raid_loadouts set
    skin = null,
    aura = case when p_slot = 'aura' then p_item else aura end,
    entrance = case when p_slot = 'entrance' then p_item else entrance end,
    frame = case when p_slot = 'frame' then p_item else frame end,
    victory = case when p_slot = 'victory' then p_item else victory end,
    cosmetic = null
  where player_id = me;
end; $$;
revoke all on function public.arena_equip_raid_slot(text, text) from public, anon;
grant execute on function public.arena_equip_raid_slot(text, text) to authenticated;

commit;
