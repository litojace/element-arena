-- Story mode's prizes for finishing the story (docs/story-rewards.md, "The
-- finale"). Nothing gives them until the finale's content names them. Safe
-- to run again.
--
-- 1. The Eighth Note aura and the Octave entrance: Look pieces that are
--    never sold (active = false, price 0, so arena_buy_item refuses them; no
--    collection, so no set bonus counts them). STORY_ITEMS in
--    packages/shared/src/journey.ts.
-- 2. The title Eighth Note: Legendary (packages/shared/src/title-tier.ts).
-- 3. First Note, a look for the Sproutling: never sold either (active =
--    false, so arena_pet_buy_skin refuses it). STORY_PET_SKINS in
--    packages/shared/src/pets.ts.
-- 4. arena_story_pay, as in 20261222120000_story_friendship.sql, can also
--    give a pet's look: an item that is a row of arena_pet_skins goes to the
--    pets' own table. It needs no adopted pet: the look waits for it.
begin;

insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('eighth-note-aura', 'look', 'aura', 'Eighth Note aura', 'mythical', null, 0, false),
  ('octave-entrance', 'look', 'entrance', 'Octave entrance', 'mythical', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

insert into public.arena_titles(name, description, color, active, tier)
values ('Eighth Note', 'Finish the story.', '#7fcf6a', true, 'legendary')
on conflict (name) do nothing;

insert into public.arena_pet_skins(id, species, rarity, price, active)
values ('pet-sproutling-first-note', 'sproutling', 'epic', 0, false)
on conflict (id) do update set species = excluded.species, rarity = excluded.rarity,
  price = 0, active = false;

create or replace function public.arena_story_pay(pid uuid, ch text, p jsonb, d date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  r text = p->>'ref';
  coins integer = coalesce((p->>'coins')::integer, 0);
  xp integer = coalesce((p->>'xp')::integer, 0);
  shards integer = coalesce((p->>'shards')::integer, 0);
  titles jsonb = coalesce(p->'titles', '[]'::jsonb);
  items jsonb = coalesce(p->'items', '[]'::jsonb);
  given integer = 0;
  inserted integer;
  thing text;
  answer jsonb;
begin
  if r is null or char_length(r) > 64
     or r !~ '^((stage|chest):[a-z0-9]+(-[a-z0-9]+)*(:[0-9]+)?|friend:[a-z]+:[1-3])$' then
    raise exception 'Story reward: invalid ref %', coalesce(r, 'null');
  end if;
  if coins not between 0 and 2000 or xp not between 0 and 2000 or shards not between 0 and 100 then
    raise exception 'Story reward %: amounts out of bounds', r;
  end if;
  if jsonb_typeof(titles) <> 'array' or jsonb_array_length(titles) > 5
     or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 5 then
    raise exception 'Story reward %: invalid titles or items', r;
  end if;
  insert into public.arena_story_claims(player_id, ref, paid)
  values (pid, r, '{}'::jsonb) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return null; end if;
  if coins > 0 then perform public.arena_grant(pid, coins, 'story', r, d); end if;
  if xp > 0 then perform public.arena_add_xp(pid, xp, 'story', r, d); end if;
  if shards > 0 then given = public.arena_grant_shards(pid, ch, shards, 'story', r, d); end if;
  for thing in select value from jsonb_array_elements_text(titles) loop
    if not exists (select 1 from public.arena_titles t where t.name = thing and t.active) then
      raise exception 'Story reward %: no active title %', r, thing;
    end if;
    insert into public.arena_player_titles(player_id, title_id)
    select pid, t.id from public.arena_titles t where t.name = thing and t.active
    on conflict do nothing;
  end loop;
  for thing in select value from jsonb_array_elements_text(items) loop
    -- A pet's look is kept with the pets' own (arena_pet_skins_owned).
    if exists (select 1 from public.arena_pet_skins s where s.id = thing) then
      insert into public.arena_pet_skins_owned(player_id, skin_id) values (pid, thing)
      on conflict do nothing;
      continue;
    end if;
    if not exists (select 1 from public.arena_shop_items i where i.id = thing) then
      raise exception 'Story reward %: no item %', r, thing;
    end if;
    insert into public.arena_owned_items(player_id, item_id) values (pid, thing)
    on conflict do nothing;
  end loop;
  answer = jsonb_build_object('ref', r, 'coins', coins, 'xp', xp, 'shards', given,
    'titles', titles, 'items', items);
  update public.arena_story_claims set paid = answer where player_id = pid and ref = r;
  return answer;
end; $$;
revoke all on function public.arena_story_pay(uuid, text, jsonb, date)
  from public, anon, authenticated, service_role;

commit;
