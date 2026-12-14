-- Goldmend: every champion's second Mythical (owner, 12 Dec 2026; the art
-- approved 14 Dec). Safe to run again; keeps ownership.
--
-- 18 skins, an angel in porcelain mended with gold for each champion,
-- Mythical, unlocked like the Void Knights with the champion's Void Shards
-- (arena_buy_item; the price column is the list price Mythicals carry).
-- A champion keeps collecting shards while it has a Mythical you don't own
-- (arena_grant_shards, 20261212120000_mythic_pace_two_mythicals.sql), so
-- these rows make the shards useful again after a Void Knight.
-- The rows come from packages/shared/src/shop.ts (scripts/print-shop-seed.ts);
-- tests/unit/shop-catalog.test.ts checks they match. New rows stay out of
-- Today's Picks (in_picks is false by default).
begin;

-- Never add items before the picks opt-in exists: they would join Today's Picks.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'arena_shop_items' and column_name = 'in_picks'
  ) then
    raise exception 'Run 20261125120000_shop_picks_opt_in.sql first';
  end if;
end $$;

insert into public.arena_shop_items(id, kind, champion, slot, name, rarity, collection, price, items) values
  ('voltkit-goldmend', 'champion', 'voltkit', null, 'Thunderglaze', 'mythical', 'goldmend', 8000, null),
  ('cindrake-goldmend', 'champion', 'cindrake', null, 'Kilnheart', 'mythical', 'goldmend', 8000, null),
  ('tidefin-goldmend', 'champion', 'tidefin', null, 'Celadon Tide', 'mythical', 'goldmend', 8000, null),
  ('auralynx-goldmend', 'champion', 'auralynx', null, 'Prism Reliquary', 'mythical', 'goldmend', 8000, null),
  ('lumoth-goldmend', 'champion', 'lumoth', null, 'Lumen Relic', 'mythical', 'goldmend', 8000, null),
  ('mystowl-goldmend', 'champion', 'mystowl', null, 'Oracle Porcelain', 'mythical', 'goldmend', 8000, null),
  ('terradon-goldmend', 'champion', 'terradon', null, 'Mended Mountain', 'mythical', 'goldmend', 8000, null),
  ('duskveil-goldmend', 'champion', 'duskveil', null, 'Crescent Vessel', 'mythical', 'goldmend', 8000, null),
  ('coilemur-goldmend', 'champion', 'coilemur', null, 'Arcglaze', 'mythical', 'goldmend', 8000, null),
  ('pyranda-goldmend', 'champion', 'pyranda', null, 'Emberkiln', 'mythical', 'goldmend', 8000, null),
  ('glacelle-goldmend', 'champion', 'glacelle', null, 'Frostglaze', 'mythical', 'goldmend', 8000, null),
  ('halcyra-goldmend', 'champion', 'halcyra', null, 'Halo Herald', 'mythical', 'goldmend', 8000, null),
  ('sunbara-goldmend', 'champion', 'sunbara', null, 'Dawnglaze', 'mythical', 'goldmend', 8000, null),
  ('astrabun-goldmend', 'champion', 'astrabun', null, 'Starlit Relic', 'mythical', 'goldmend', 8000, null),
  ('wombolder-goldmend', 'champion', 'wombolder', null, 'Bedrock Relic', 'mythical', 'goldmend', 8000, null),
  ('shadopus-goldmend', 'champion', 'shadopus', null, 'Inkglaze', 'mythical', 'goldmend', 8000, null),
  ('pangrove-goldmend', 'champion', 'pangrove', null, 'Bloomglaze', 'mythical', 'goldmend', 8000, null),
  ('mossloth-goldmend', 'champion', 'mossloth', null, 'Lotus Relic', 'mythical', 'goldmend', 8000, null)
on conflict (id) do update set kind = excluded.kind, champion = excluded.champion, slot = excluded.slot,
  name = excluded.name, rarity = excluded.rarity, collection = excluded.collection, price = excluded.price, items = excluded.items;

commit;

select
  (select count(*) from public.arena_shop_items where collection = 'goldmend' and kind = 'champion' and rarity = 'mythical' and active) as goldmend_skins,
  (select count(*) from public.arena_shop_items where collection = 'goldmend' and in_picks) as in_todays_picks;
