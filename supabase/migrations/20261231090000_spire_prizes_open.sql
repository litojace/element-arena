-- The Spire's seven prizes are drawn and in the game (floors 10, 20 ... 70:
-- packages/shared/src/spire-items.ts): open each one, which also gives it to
-- everyone who had already passed its floor (20261230090000_spire_items.sql).
-- Floor 20's look is one item for each pet species. Safe to run again: an
-- open prize stays open and nobody gets one twice.
begin;

select public.arena_spire_open_item(prize.item)
from (values
  ('spire-stairwell-frame'),
  ('pet-sproutling-tiny-climber'),
  ('pet-quillpup-tiny-climber'),
  ('pet-shellkin-tiny-climber'),
  ('spire-going-up-entrance'),
  ('spire-rooftop-aura'),
  ('spire-honor-guard-victory'),
  ('spire-top-floor-frame'),
  ('spire-summit-victory')
) as prize(item);

commit;
