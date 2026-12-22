-- Hua Yun: a Legendary collection of Chinese heritage, a figure of its own for every champion. Safe to run again; keeps ownership.
--
-- 18 skins (a dragon dancer, a lion dancer, a shadow puppeteer, a riddle lantern,
-- a tanghulu seller, a bonsai master...), each with glowing pieces, a motif of
-- its own, a paper-cut landing and a silk-dragon victory, Legendary at 5,500
-- coins like every Legendary skin, and their full-roster set: like the
-- other sets it costs 80% of the skins you don't own yet (arena_item_price)
-- and buying it grants each skin (arena_buy_item).
-- The rows come from packages/shared/src/shop.ts (scripts/shop-seed.ts);
-- tests/unit/shop-catalog.test.ts checks they match.
-- They are new rows, so they stay out of Today's Picks (in_picks is false by
-- default, 20261125120000_shop_picks_opt_in.sql) until a migration opens them.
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
  ('voltkit-hua-yun', 'champion', 'voltkit', null, 'Bianpao', 'legendary', 'hua-yun', 5500, null),
  ('cindrake-hua-yun', 'champion', 'cindrake', null, 'Wu Long', 'legendary', 'hua-yun', 5500, null),
  ('tidefin-hua-yun', 'champion', 'tidefin', null, 'Longzhou', 'legendary', 'hua-yun', 5500, null),
  ('auralynx-hua-yun', 'champion', 'auralynx', null, 'Taiji', 'legendary', 'hua-yun', 5500, null),
  ('lumoth-hua-yun', 'champion', 'lumoth', null, 'Yuanxiao', 'legendary', 'hua-yun', 5500, null),
  ('mystowl-hua-yun', 'champion', 'mystowl', null, 'Jingju', 'legendary', 'hua-yun', 5500, null),
  ('terradon-hua-yun', 'champion', 'terradon', null, 'Bingmayong', 'legendary', 'hua-yun', 5500, null),
  ('duskveil-hua-yun', 'champion', 'duskveil', null, 'Piying', 'legendary', 'hua-yun', 5500, null),
  ('coilemur-hua-yun', 'champion', 'coilemur', null, 'Xingshi', 'legendary', 'hua-yun', 5500, null),
  ('pyranda-hua-yun', 'champion', 'pyranda', null, 'Tanghulu', 'legendary', 'hua-yun', 5500, null),
  ('glacelle-hua-yun', 'champion', 'glacelle', null, 'Bingdeng', 'legendary', 'hua-yun', 5500, null),
  ('halcyra-hua-yun', 'champion', 'halcyra', null, 'Fengzheng', 'legendary', 'hua-yun', 5500, null),
  ('sunbara-hua-yun', 'champion', 'sunbara', null, 'Hongbao', 'legendary', 'hua-yun', 5500, null),
  ('astrabun-hua-yun', 'champion', 'astrabun', null, 'Tuer Ye', 'legendary', 'hua-yun', 5500, null),
  ('wombolder-hua-yun', 'champion', 'wombolder', null, 'Cuju', 'legendary', 'hua-yun', 5500, null),
  ('shadopus-hua-yun', 'champion', 'shadopus', null, 'Xiake', 'legendary', 'hua-yun', 5500, null),
  ('pangrove-hua-yun', 'champion', 'pangrove', null, 'Caicha', 'legendary', 'hua-yun', 5500, null),
  ('mossloth-hua-yun', 'champion', 'mossloth', null, 'Penjing', 'legendary', 'hua-yun', 5500, null),
  ('hua-yun-skins', 'bundle', null, null, 'Hua Yun skins', null, 'hua-yun', 0, array['voltkit-hua-yun', 'cindrake-hua-yun', 'tidefin-hua-yun', 'auralynx-hua-yun', 'lumoth-hua-yun', 'mystowl-hua-yun', 'terradon-hua-yun', 'duskveil-hua-yun', 'coilemur-hua-yun', 'pyranda-hua-yun', 'glacelle-hua-yun', 'halcyra-hua-yun', 'sunbara-hua-yun', 'astrabun-hua-yun', 'wombolder-hua-yun', 'shadopus-hua-yun', 'pangrove-hua-yun', 'mossloth-hua-yun'])
on conflict (id) do update set kind = excluded.kind, champion = excluded.champion, slot = excluded.slot,
  name = excluded.name, rarity = excluded.rarity, collection = excluded.collection, price = excluded.price, items = excluded.items;

commit;

select
  (select count(*) from public.arena_shop_items where collection = 'hua-yun' and kind = 'champion' and rarity = 'legendary' and price = 5500 and active) as hua_yun_skins,
  (select cardinality(items) from public.arena_shop_items where id = 'hua-yun-skins') as set_pieces,
  (select count(*) from public.arena_shop_items where collection = 'hua-yun' and in_picks) as in_todays_picks;
