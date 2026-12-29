-- The seven prizes only the Spire gives, one at floors 10, 20 ... 70
-- (packages/shared/src/spire-items.ts, SPIRE_ITEMS). Never sold: rows of the
-- Shop's and the pets' own tables with active = false and price 0, as Story
-- mode's prizes. Safe to run again.
--
--   - arena_spire_items: which floor gives which item, and whether it is
--     open. A prize is given only once its art is in the game, so all start
--     closed and nobody gets one from this migration;
--   - arena_spire_open_item(item): opens one, and gives it to everyone who
--     had already passed its floor. The migration that ships the art calls
--     it; calling it again gives nothing twice;
--   - arena_spire_give_items(pid): every open prize up to the player's
--     highest floor they don't have yet; answers the ones it gave;
--   - arena_record_spire_floor, as in 20261116150000_spire.sql, also gives a
--     first clear's prizes and names them in its claim's new field `items`.
--     Apps before 2.0 don't read it.
begin;

insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('spire-stairwell-frame', 'look', 'frame', 'Stairwell frame', 'rare', null, 0, false),
  ('spire-going-up-entrance', 'look', 'entrance', 'Going Up entrance', 'epic', null, 0, false),
  ('spire-rooftop-aura', 'look', 'aura', 'Rooftop aura', 'epic', null, 0, false),
  ('spire-honor-guard-victory', 'look', 'victory', 'Guard of Honor', 'legendary', null, 0, false),
  ('spire-top-floor-frame', 'look', 'frame', 'Top Floor frame', 'legendary', null, 0, false),
  ('spire-summit-victory', 'look', 'victory', 'The Summit', 'mythical', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

insert into public.arena_pet_skins(id, species, rarity, price, active) values
  ('pet-sproutling-tiny-climber', 'sproutling', 'epic', 0, false),
  ('pet-quillpup-tiny-climber', 'quillpup', 'epic', 0, false),
  ('pet-shellkin-tiny-climber', 'shellkin', 'epic', 0, false)
on conflict (id) do update set species = excluded.species, rarity = excluded.rarity,
  price = 0, active = false;

create table if not exists public.arena_spire_items (
  item text primary key,
  season integer not null default 0,
  floor integer not null check (floor >= 1),
  open boolean not null default false
);
alter table public.arena_spire_items enable row level security;
revoke all on public.arena_spire_items from anon, authenticated;
insert into public.arena_spire_items(item, floor) values
  ('spire-stairwell-frame', 10),
  ('pet-sproutling-tiny-climber', 20),
  ('pet-quillpup-tiny-climber', 20),
  ('pet-shellkin-tiny-climber', 20),
  ('spire-going-up-entrance', 30),
  ('spire-rooftop-aura', 40),
  ('spire-honor-guard-victory', 50),
  ('spire-top-floor-frame', 60),
  ('spire-summit-victory', 70)
on conflict (item) do update set floor = excluded.floor;

-- Every open prize this player has climbed high enough for and lacks. A
-- pet's look waits in the pets' own table, even before the pet is adopted.
create or replace function public.arena_spire_give_items(pid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  prize record;
  inserted integer;
  given jsonb = '[]'::jsonb;
begin
  for prize in
    select i.item, exists (select 1 from public.arena_pet_skins s where s.id = i.item) as is_pet_look
    from public.arena_spire_items i
    join public.arena_spire_progress p
      on p.player_id = pid and p.season = i.season and p.highest_floor >= i.floor
    where i.open
    order by i.floor, i.item
  loop
    if prize.is_pet_look then
      insert into public.arena_pet_skins_owned(player_id, skin_id)
      values (pid, prize.item) on conflict do nothing;
    else
      insert into public.arena_owned_items(player_id, item_id)
      values (pid, prize.item) on conflict do nothing;
    end if;
    get diagnostics inserted = row_count;
    if inserted > 0 then given = given || to_jsonb(prize.item); end if;
  end loop;
  return given;
end; $$;
revoke all on function public.arena_spire_give_items(uuid)
  from public, anon, authenticated, service_role;

-- Open a prize whose art has shipped, and give it to all who passed its
-- floor. Answers how many players got something. Only a migration calls it.
create or replace function public.arena_spire_open_item(p_item text) returns integer
language plpgsql security definer set search_path = public as $$
declare
  climber record;
  players integer = 0;
begin
  update public.arena_spire_items set open = true where item = p_item;
  if not found then raise exception 'Spire: no prize %', p_item; end if;
  for climber in
    select p.player_id from public.arena_spire_progress p
    join public.arena_spire_items i on i.item = p_item and i.season = p.season
    where p.highest_floor >= i.floor
  loop
    if jsonb_array_length(public.arena_spire_give_items(climber.player_id)) > 0 then
      players = players + 1;
    end if;
  end loop;
  return players;
end; $$;
revoke all on function public.arena_spire_open_item(text)
  from public, anon, authenticated, service_role;

-- One cleared floor of a climb (the game server's receipt).
create or replace function public.arena_record_spire_floor(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  run uuid = (p->>'runId')::uuid;
  s integer = coalesce((p->>'season')::integer, 0);
  f integer = (p->>'floor')::integer;
  d date = public.arena_today();
  fresh boolean;
  pl jsonb;
  pid uuid;
  inserted integer;
  coins integer;
  titles jsonb;
  claims jsonb = '[]'::jsonb;
  reward record;
begin
  if run is null or f is null or f < 1 or f > 1000 or s < 0 then
    raise exception 'Invalid Spire floor';
  end if;
  if jsonb_typeof(p->'players') is distinct from 'array'
     or jsonb_array_length(p->'players') not between 1 and 4 then
    raise exception 'Invalid Spire party';
  end if;
  insert into public.arena_spire_runs(id, season, start_floor, floor_reached, party_size, seconds, blessings, receipt)
  values (run, s, greatest(1, coalesce((p->>'startFloor')::integer, 1)), f,
          least(4, greatest(1, coalesce((p->>'partySize')::integer, 1))),
          greatest(0.001, coalesce((p->>'seconds')::numeric, 0.001)),
          coalesce(p->'blessings', '{}'::jsonb), p)
  on conflict (id) do update set
    floor_reached = greatest(public.arena_spire_runs.floor_reached, excluded.floor_reached),
    seconds = greatest(public.arena_spire_runs.seconds, excluded.seconds),
    blessings = excluded.blessings,
    receipt = excluded.receipt
  returning (xmax = 0) into fresh;
  for pl in select value from jsonb_array_elements(p->'players') loop
    pid = (pl->>'accountId')::uuid;
    continue when pid is null or not exists (select 1 from public.arena_profiles where id = pid);
    insert into public.arena_spire_players(run_id, player_id, character)
    values (run, pid, left(coalesce(pl->>'character', ''), 32)) on conflict do nothing;
    insert into public.arena_spire_progress(player_id, season, highest_floor, checkpoint, attempts)
    values (pid, s, f, public.arena_spire_checkpoint(s, f), 1)
    on conflict (player_id, season) do update set
      highest_floor = greatest(public.arena_spire_progress.highest_floor, excluded.highest_floor),
      checkpoint = public.arena_spire_checkpoint(s, greatest(public.arena_spire_progress.highest_floor, excluded.highest_floor)),
      attempts = public.arena_spire_progress.attempts + case when fresh then 1 else 0 end,
      updated_at = now();
    insert into public.arena_spire_claims(player_id, season, floor, run_id)
    values (pid, s, f, run) on conflict do nothing;
    get diagnostics inserted = row_count;
    continue when inserted = 0;
    coins = 0;
    titles = '[]'::jsonb;
    for reward in select * from public.arena_spire_rewards r where r.season = s and r.floor = f loop
      if reward.kind = 'coins' and reward.amount > 0 then
        if public.arena_grant(pid, reward.amount, 'spire', 's' || s || ':f' || f, d) then
          coins = coins + reward.amount;
        end if;
      elsif reward.kind = 'title' then
        insert into public.arena_player_titles(player_id, title_id)
        select pid, t.id from public.arena_titles t where t.name = reward.item and t.active
        on conflict do nothing;
        titles = titles || to_jsonb(reward.item);
      end if;
    end loop;
    claims = claims || jsonb_build_object('accountId', pid, 'floor', f, 'coins', coins,
      'titles', titles, 'items', public.arena_spire_give_items(pid));
  end loop;
  return jsonb_build_object('newClaims', claims);
end; $$;
revoke all on function public.arena_record_spire_floor(jsonb) from public, anon, authenticated;
grant execute on function public.arena_record_spire_floor(jsonb) to service_role;

commit;
