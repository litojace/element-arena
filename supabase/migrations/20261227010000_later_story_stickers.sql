-- The comic stickers of Story chapters 5 to 7 (docs/story-stickers.md): one
-- pack a chapter, given by its first star chest. Safe to run again.
--
-- Reward-only items like the first packs (20261223140000_story_stickers.sql):
-- never sold (active = false, price 0), of no collection, worn in no slot.
-- The ids are STICKER_PACKS in packages/shared/src/stickers.ts.
begin;

insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('stickers-c5', 'look', null, 'Promenade stickers', 'rare', null, 0, false),
  ('stickers-c6', 'look', null, 'Candlewax stickers', 'rare', null, 0, false),
  ('stickers-c7', 'look', null, 'Coilworks stickers', 'rare', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = null, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

commit;
