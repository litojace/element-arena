-- Alma Mexicana: a Legendary collection of Mexican heritage, a figure of its own for every champion. Safe to run again; keeps ownership.
--
-- 18 skins (a Xochimilco axolotl, a mariachi, a monarch butterfly, a luchador,
-- an alebrije, a paletero...), each with glowing pieces, a motif of
-- its own, a marigold landing and a papel-picado victory, Legendary at 5,500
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
  ('voltkit-alma-mexicana', 'champion', 'voltkit', null, 'Cohetero', 'legendary', 'alma-mexicana', 5500, null),
  ('cindrake-alma-mexicana', 'champion', 'cindrake', null, 'Alebrije', 'legendary', 'alma-mexicana', 5500, null),
  ('tidefin-alma-mexicana', 'champion', 'tidefin', null, 'Xochimilco', 'legendary', 'alma-mexicana', 5500, null),
  ('auralynx-alma-mexicana', 'champion', 'auralynx', null, 'Mariachi', 'legendary', 'alma-mexicana', 5500, null),
  ('lumoth-alma-mexicana', 'champion', 'lumoth', null, 'Monarca', 'legendary', 'alma-mexicana', 5500, null),
  ('mystowl-alma-mexicana', 'champion', 'mystowl', null, 'Lotería', 'legendary', 'alma-mexicana', 5500, null),
  ('terradon-alma-mexicana', 'champion', 'terradon', null, 'Talavera', 'legendary', 'alma-mexicana', 5500, null),
  ('duskveil-alma-mexicana', 'champion', 'duskveil', null, 'Catrina', 'legendary', 'alma-mexicana', 5500, null),
  ('coilemur-alma-mexicana', 'champion', 'coilemur', null, 'Luchador', 'legendary', 'alma-mexicana', 5500, null),
  ('pyranda-alma-mexicana', 'champion', 'pyranda', null, 'Elotero', 'legendary', 'alma-mexicana', 5500, null),
  ('glacelle-alma-mexicana', 'champion', 'glacelle', null, 'Paletero', 'legendary', 'alma-mexicana', 5500, null),
  ('halcyra-alma-mexicana', 'champion', 'halcyra', null, 'Folklórico', 'legendary', 'alma-mexicana', 5500, null),
  ('sunbara-alma-mexicana', 'champion', 'sunbara', null, 'Panadero', 'legendary', 'alma-mexicana', 5500, null),
  ('astrabun-alma-mexicana', 'champion', 'astrabun', null, 'Piñata', 'legendary', 'alma-mexicana', 5500, null),
  ('wombolder-alma-mexicana', 'champion', 'wombolder', null, 'Olmeca', 'legendary', 'alma-mexicana', 5500, null),
  ('shadopus-alma-mexicana', 'champion', 'shadopus', null, 'Marimba', 'legendary', 'alma-mexicana', 5500, null),
  ('pangrove-alma-mexicana', 'champion', 'pangrove', null, 'Nopal', 'legendary', 'alma-mexicana', 5500, null),
  ('mossloth-alma-mexicana', 'champion', 'mossloth', null, 'Chinampa', 'legendary', 'alma-mexicana', 5500, null),
  ('alma-mexicana-skins', 'bundle', null, null, 'Alma Mexicana skins', null, 'alma-mexicana', 0, array['voltkit-alma-mexicana', 'cindrake-alma-mexicana', 'tidefin-alma-mexicana', 'auralynx-alma-mexicana', 'lumoth-alma-mexicana', 'mystowl-alma-mexicana', 'terradon-alma-mexicana', 'duskveil-alma-mexicana', 'coilemur-alma-mexicana', 'pyranda-alma-mexicana', 'glacelle-alma-mexicana', 'halcyra-alma-mexicana', 'sunbara-alma-mexicana', 'astrabun-alma-mexicana', 'wombolder-alma-mexicana', 'shadopus-alma-mexicana', 'pangrove-alma-mexicana', 'mossloth-alma-mexicana'])
on conflict (id) do update set kind = excluded.kind, champion = excluded.champion, slot = excluded.slot,
  name = excluded.name, rarity = excluded.rarity, collection = excluded.collection, price = excluded.price, items = excluded.items;

commit;

select
  (select count(*) from public.arena_shop_items where collection = 'alma-mexicana' and kind = 'champion' and rarity = 'legendary' and price = 5500 and active) as alma_mexicana_skins,
  (select cardinality(items) from public.arena_shop_items where id = 'alma-mexicana-skins') as set_pieces,
  (select count(*) from public.arena_shop_items where collection = 'alma-mexicana' and in_picks) as in_todays_picks;
