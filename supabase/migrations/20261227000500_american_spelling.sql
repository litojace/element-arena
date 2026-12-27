-- American spelling in the Shop, as 032 did for the colors: "Gray Skies",
-- "Snowplow" (owner, 27 Dec). The items' ids stay, so nothing owned changes.
begin;

update public.arena_shop_items set name = 'Gray Skies' where id = 'duskveil-rainy-day';
update public.arena_shop_items set name = 'Snowplow' where id = 'wombolder-snowplough';

notify pgrst, 'reload schema';
commit;
