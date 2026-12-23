-- Arirang: a Legendary collection of Korean heritage, a figure of its own for every champion. Safe to run again; keeps ownership.
--
-- 18 skins (a haenyeo diver, a sangmo dancer, a Joseon scholar, a dokkaebi,
-- a kimjang day, an onggi potter...), each with glowing pieces, a motif of
-- its own, a bojagi landing and a sangmo-ribbon victory, Legendary at 5,500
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
  ('voltkit-arirang', 'champion', 'voltkit', null, 'Sangmo', 'legendary', 'arirang', 5500, null),
  ('cindrake-arirang', 'champion', 'cindrake', null, 'Hwarang', 'legendary', 'arirang', 5500, null),
  ('tidefin-arirang', 'champion', 'tidefin', null, 'Haenyeo', 'legendary', 'arirang', 5500, null),
  ('auralynx-arirang', 'champion', 'auralynx', null, 'Taekwondo', 'legendary', 'arirang', 5500, null),
  ('lumoth-arirang', 'champion', 'lumoth', null, 'Cheongsa Chorong', 'legendary', 'arirang', 5500, null),
  ('mystowl-arirang', 'champion', 'mystowl', null, 'Seonbi', 'legendary', 'arirang', 5500, null),
  ('terradon-arirang', 'champion', 'terradon', null, 'Dol Hareubang', 'legendary', 'arirang', 5500, null),
  ('duskveil-arirang', 'champion', 'duskveil', null, 'Dokkaebi', 'legendary', 'arirang', 5500, null),
  ('coilemur-arirang', 'champion', 'coilemur', null, 'Talchum', 'legendary', 'arirang', 5500, null),
  ('pyranda-arirang', 'champion', 'pyranda', null, 'Gunbam', 'legendary', 'arirang', 5500, null),
  ('glacelle-arirang', 'champion', 'glacelle', null, 'Seollal', 'legendary', 'arirang', 5500, null),
  ('halcyra-arirang', 'champion', 'halcyra', null, 'Pansori', 'legendary', 'arirang', 5500, null),
  ('sunbara-arirang', 'champion', 'sunbara', null, 'Kimjang', 'legendary', 'arirang', 5500, null),
  ('astrabun-arirang', 'champion', 'astrabun', null, 'Buchaechum', 'legendary', 'arirang', 5500, null),
  ('wombolder-arirang', 'champion', 'wombolder', null, 'Ssireum', 'legendary', 'arirang', 5500, null),
  ('shadopus-arirang', 'champion', 'shadopus', null, 'Amhaengeosa', 'legendary', 'arirang', 5500, null),
  ('pangrove-arirang', 'champion', 'pangrove', null, 'Hanok', 'legendary', 'arirang', 5500, null),
  ('mossloth-arirang', 'champion', 'mossloth', null, 'Onggi', 'legendary', 'arirang', 5500, null),
  ('arirang-skins', 'bundle', null, null, 'Arirang skins', null, 'arirang', 0, array['voltkit-arirang', 'cindrake-arirang', 'tidefin-arirang', 'auralynx-arirang', 'lumoth-arirang', 'mystowl-arirang', 'terradon-arirang', 'duskveil-arirang', 'coilemur-arirang', 'pyranda-arirang', 'glacelle-arirang', 'halcyra-arirang', 'sunbara-arirang', 'astrabun-arirang', 'wombolder-arirang', 'shadopus-arirang', 'pangrove-arirang', 'mossloth-arirang'])
on conflict (id) do update set kind = excluded.kind, champion = excluded.champion, slot = excluded.slot,
  name = excluded.name, rarity = excluded.rarity, collection = excluded.collection, price = excluded.price, items = excluded.items;

commit;

select
  (select count(*) from public.arena_shop_items where collection = 'arirang' and kind = 'champion' and rarity = 'legendary' and price = 5500 and active) as arirang_skins,
  (select cardinality(items) from public.arena_shop_items where id = 'arirang-skins') as set_pieces,
  (select count(*) from public.arena_shop_items where collection = 'arirang' and in_picks) as in_todays_picks;
