-- The knockout finishes of chapters 3 to 7 (docs/knockout-finishes.md),
-- reward-only rows as 20261224180000's first two are (active = false,
-- price 0, no collection), in the slot that migration opens. The ids are
-- STORY_KNOCKOUTS in packages/shared/src/journey.ts. Safe to run again.
insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('copycat-splat-finish', 'look', 'knockout', 'Copycat Splat', 'legendary', null, 0, false),
  ('nap-time-finish', 'look', 'knockout', 'Nap Time', 'legendary', null, 0, false),
  ('curtain-call-finish', 'look', 'knockout', 'Curtain Call', 'legendary', null, 0, false),
  ('lights-out-finish', 'look', 'knockout', 'Lights Out', 'legendary', null, 0, false),
  ('bad-hair-day-finish', 'look', 'knockout', 'Bad Hair Day', 'legendary', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;
