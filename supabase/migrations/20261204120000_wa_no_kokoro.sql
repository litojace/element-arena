-- Wa no Kokoro: a Legendary collection of Japanese heritage, a figure of its own for every champion. Safe to run again; keeps ownership.
--
-- 18 skins (a koinobori, a maneki-neko, a taiko drummer, a moon-viewing
-- rabbit, a daruma, a tea master...), each with glowing pieces, a motif of
-- its own, a lantern-ring landing and a hanabi victory, Legendary at 5,500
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
  ('voltkit-wa-no-kokoro', 'champion', 'voltkit', null, 'Raiju', 'legendary', 'wa-no-kokoro', 5500, null),
  ('cindrake-wa-no-kokoro', 'champion', 'cindrake', null, 'Wadaiko', 'legendary', 'wa-no-kokoro', 5500, null),
  ('tidefin-wa-no-kokoro', 'champion', 'tidefin', null, 'Koinobori', 'legendary', 'wa-no-kokoro', 5500, null),
  ('auralynx-wa-no-kokoro', 'champion', 'auralynx', null, 'Maneki Neko', 'legendary', 'wa-no-kokoro', 5500, null),
  ('lumoth-wa-no-kokoro', 'champion', 'lumoth', null, 'Hotaru', 'legendary', 'wa-no-kokoro', 5500, null),
  ('mystowl-wa-no-kokoro', 'champion', 'mystowl', null, 'Tanabata', 'legendary', 'wa-no-kokoro', 5500, null),
  ('terradon-wa-no-kokoro', 'champion', 'terradon', null, 'Yoroi Musha', 'legendary', 'wa-no-kokoro', 5500, null),
  ('duskveil-wa-no-kokoro', 'champion', 'duskveil', null, 'Chochin Obake', 'legendary', 'wa-no-kokoro', 5500, null),
  ('coilemur-wa-no-kokoro', 'champion', 'coilemur', null, 'Karakuri', 'legendary', 'wa-no-kokoro', 5500, null),
  ('pyranda-wa-no-kokoro', 'champion', 'pyranda', null, 'Taiyaki', 'legendary', 'wa-no-kokoro', 5500, null),
  ('glacelle-wa-no-kokoro', 'champion', 'glacelle', null, 'Yukihime', 'legendary', 'wa-no-kokoro', 5500, null),
  ('halcyra-wa-no-kokoro', 'champion', 'halcyra', null, 'Kyudoka', 'legendary', 'wa-no-kokoro', 5500, null),
  ('sunbara-wa-no-kokoro', 'champion', 'sunbara', null, 'Yuzu Onsen', 'legendary', 'wa-no-kokoro', 5500, null),
  ('astrabun-wa-no-kokoro', 'champion', 'astrabun', null, 'Tsukimi Usagi', 'legendary', 'wa-no-kokoro', 5500, null),
  ('wombolder-wa-no-kokoro', 'champion', 'wombolder', null, 'Daruma', 'legendary', 'wa-no-kokoro', 5500, null),
  ('shadopus-wa-no-kokoro', 'champion', 'shadopus', null, 'Shinobi', 'legendary', 'wa-no-kokoro', 5500, null),
  ('pangrove-wa-no-kokoro', 'champion', 'pangrove', null, 'Hanami', 'legendary', 'wa-no-kokoro', 5500, null),
  ('mossloth-wa-no-kokoro', 'champion', 'mossloth', null, 'Matcha Sensei', 'legendary', 'wa-no-kokoro', 5500, null),
  ('wa-no-kokoro-skins', 'bundle', null, null, 'Wa no Kokoro skins', null, 'wa-no-kokoro', 0, array['voltkit-wa-no-kokoro', 'cindrake-wa-no-kokoro', 'tidefin-wa-no-kokoro', 'auralynx-wa-no-kokoro', 'lumoth-wa-no-kokoro', 'mystowl-wa-no-kokoro', 'terradon-wa-no-kokoro', 'duskveil-wa-no-kokoro', 'coilemur-wa-no-kokoro', 'pyranda-wa-no-kokoro', 'glacelle-wa-no-kokoro', 'halcyra-wa-no-kokoro', 'sunbara-wa-no-kokoro', 'astrabun-wa-no-kokoro', 'wombolder-wa-no-kokoro', 'shadopus-wa-no-kokoro', 'pangrove-wa-no-kokoro', 'mossloth-wa-no-kokoro'])
on conflict (id) do update set kind = excluded.kind, champion = excluded.champion, slot = excluded.slot,
  name = excluded.name, rarity = excluded.rarity, collection = excluded.collection, price = excluded.price, items = excluded.items;

commit;

select
  (select count(*) from public.arena_shop_items where collection = 'wa-no-kokoro' and kind = 'champion' and rarity = 'legendary' and price = 5500 and active) as wa_no_kokoro_skins,
  (select cardinality(items) from public.arena_shop_items where id = 'wa-no-kokoro-skins') as set_pieces,
  (select count(*) from public.arena_shop_items where collection = 'wa-no-kokoro' and in_picks) as in_todays_picks;
