-- Pets (owner, 3 Dec 2026; packages/shared/src/pets.ts, docs/pets.md): a
-- small companion that follows your champion. Three species, each with one
-- power for fights, and twenty skins each, sold for coins.
--
--   - arena_pet_plans, arena_pet_skins: what is sold and for how many coins
--     (PET_PLANS and PET_SKINS in pets.ts; tests/integration/pets.test.ts
--     holds them equal). The free classic look of each species is no row:
--     it is never sold.
--   - arena_pets: a player's species. A row means the species was woken once
--     (its free day or a plan) and is kept as a companion; power_until is
--     when its power falls asleep.
--   - arena_pet_skins_owned: pet skins bought (kept for good).
--   - arena_pet_choice: the pet that follows you and the skin each wears.
--
-- Calls (players): arena_pet_state(), arena_pet_try(species),
-- arena_pet_rent(species, plan), arena_pet_buy_skin(skin),
-- arena_pet_choose(species, skin); the game server, with the player's own
-- token: arena_my_pet(). Coins are spent like the Shop's: a locked balance
-- update, then a ledger row (reason 'pet'); testers (arena_is_admin) pay
-- nothing, on the record, as in arena_buy_item.
--
-- Nothing old changes: these are new tables and functions, so an app built
-- before pets never sees them. Safe to run again.
begin;

create table if not exists public.arena_pet_plans (
  id text primary key,
  days integer not null check (days > 0),
  price integer not null check (price >= 0)
);
create table if not exists public.arena_pet_skins (
  id text primary key,
  species text not null check (species in ('sproutling', 'quillpup', 'shellkin')),
  rarity text not null check (rarity in ('common', 'rare', 'epic', 'legendary', 'mythical')),
  price integer not null check (price >= 0),
  active boolean not null default true
);
create table if not exists public.arena_pets (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  species text not null check (species in ('sproutling', 'quillpup', 'shellkin')),
  adopted_at timestamptz not null default now(),
  trial_used boolean not null default false,
  power_until timestamptz,
  primary key (player_id, species)
);
create table if not exists public.arena_pet_skins_owned (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  skin_id text not null references public.arena_pet_skins(id),
  bought_at timestamptz not null default now(),
  primary key (player_id, skin_id)
);
create table if not exists public.arena_pet_choice (
  player_id uuid primary key references public.arena_profiles(id) on delete cascade,
  active text check (active is null or active in ('sproutling', 'quillpup', 'shellkin')),
  -- { species: skin id } for skins other than the classic look.
  wearing jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.arena_pet_plans enable row level security;
alter table public.arena_pet_skins enable row level security;
alter table public.arena_pets enable row level security;
alter table public.arena_pet_skins_owned enable row level security;
alter table public.arena_pet_choice enable row level security;
revoke all on public.arena_pet_plans, public.arena_pet_skins, public.arena_pets,
  public.arena_pet_skins_owned, public.arena_pet_choice from public, anon, authenticated;

-- PET_PLANS (packages/shared/src/pets.ts).
insert into public.arena_pet_plans(id, days, price) values
  ('day', 1, 120),
  ('week', 7, 600),
  ('month', 30, 1800)
on conflict (id) do update set days = excluded.days, price = excluded.price;

-- PET_SKINS with PET_SKIN_PRICES (packages/shared/src/pets.ts).
insert into public.arena_pet_skins(id, species, rarity, price) values
  ('pet-sproutling-mint', 'sproutling', 'common', 300),
  ('pet-sproutling-sakura', 'sproutling', 'common', 300),
  ('pet-sproutling-lemon', 'sproutling', 'common', 300),
  ('pet-sproutling-lavender', 'sproutling', 'common', 300),
  ('pet-sproutling-maple', 'sproutling', 'common', 300),
  ('pet-sproutling-frost', 'sproutling', 'common', 300),
  ('pet-sproutling-tea', 'sproutling', 'rare', 800),
  ('pet-sproutling-acorn', 'sproutling', 'rare', 800),
  ('pet-sproutling-toadstool', 'sproutling', 'rare', 800),
  ('pet-sproutling-rose', 'sproutling', 'rare', 800),
  ('pet-sproutling-dew', 'sproutling', 'rare', 800),
  ('pet-sproutling-honeybee', 'sproutling', 'epic', 1600),
  ('pet-sproutling-lotus', 'sproutling', 'epic', 1600),
  ('pet-sproutling-fairy', 'sproutling', 'epic', 1600),
  ('pet-sproutling-firefly', 'sproutling', 'epic', 1600),
  ('pet-sproutling-grove', 'sproutling', 'legendary', 2800),
  ('pet-sproutling-festival', 'sproutling', 'legendary', 2800),
  ('pet-sproutling-sunflower', 'sproutling', 'legendary', 2800),
  ('pet-sproutling-worldseed', 'sproutling', 'mythical', 4500),
  ('pet-sproutling-aurora', 'sproutling', 'mythical', 4500),
  ('pet-quillpup-cocoa', 'quillpup', 'common', 300),
  ('pet-quillpup-snowball', 'quillpup', 'common', 300),
  ('pet-quillpup-ash', 'quillpup', 'common', 300),
  ('pet-quillpup-blueberry', 'quillpup', 'common', 300),
  ('pet-quillpup-cinnamon', 'quillpup', 'common', 300),
  ('pet-quillpup-mossy', 'quillpup', 'common', 300),
  ('pet-quillpup-bandit', 'quillpup', 'rare', 800),
  ('pet-quillpup-pilot', 'quillpup', 'rare', 800),
  ('pet-quillpup-knight', 'quillpup', 'rare', 800),
  ('pet-quillpup-party', 'quillpup', 'rare', 800),
  ('pet-quillpup-dj', 'quillpup', 'rare', 800),
  ('pet-quillpup-super', 'quillpup', 'epic', 1600),
  ('pet-quillpup-rocket', 'quillpup', 'epic', 1600),
  ('pet-quillpup-frostknight', 'quillpup', 'epic', 1600),
  ('pet-quillpup-rockstar', 'quillpup', 'epic', 1600),
  ('pet-quillpup-inferno', 'quillpup', 'legendary', 2800),
  ('pet-quillpup-dragonling', 'quillpup', 'legendary', 2800),
  ('pet-quillpup-paladin', 'quillpup', 'legendary', 2800),
  ('pet-quillpup-cometking', 'quillpup', 'mythical', 4500),
  ('pet-quillpup-voidhowler', 'quillpup', 'mythical', 4500),
  ('pet-shellkin-sandy', 'shellkin', 'common', 300),
  ('pet-shellkin-lagoon', 'shellkin', 'common', 300),
  ('pet-shellkin-coral', 'shellkin', 'common', 300),
  ('pet-shellkin-mossstone', 'shellkin', 'common', 300),
  ('pet-shellkin-plum', 'shellkin', 'common', 300),
  ('pet-shellkin-pebble', 'shellkin', 'common', 300),
  ('pet-shellkin-sailor', 'shellkin', 'rare', 800),
  ('pet-shellkin-gentleman', 'shellkin', 'rare', 800),
  ('pet-shellkin-diver', 'shellkin', 'rare', 800),
  ('pet-shellkin-captain', 'shellkin', 'rare', 800),
  ('pet-shellkin-pearl', 'shellkin', 'rare', 800),
  ('pet-shellkin-lantern', 'shellkin', 'epic', 1600),
  ('pet-shellkin-reef', 'shellkin', 'epic', 1600),
  ('pet-shellkin-bubblewizard', 'shellkin', 'epic', 1600),
  ('pet-shellkin-treasure', 'shellkin', 'epic', 1600),
  ('pet-shellkin-abyssal', 'shellkin', 'legendary', 2800),
  ('pet-shellkin-fortress', 'shellkin', 'legendary', 2800),
  ('pet-shellkin-moontide', 'shellkin', 'legendary', 2800),
  ('pet-shellkin-nebula', 'shellkin', 'mythical', 4500),
  ('pet-shellkin-leviathan', 'shellkin', 'mythical', 4500)
on conflict (id) do update
  set species = excluded.species, rarity = excluded.rarity, price = excluded.price;

-- Power can't be bought further ahead than this (PET_MAX_DAYS), and the
-- free try lasts PET_TRIAL_HOURS.
create or replace function public.arena_pet_rule(p_key text) returns integer
language sql immutable set search_path = '' as $$
  select case p_key when 'maxDays' then 120 when 'trialHours' then 24 end
$$;

create or replace function public.arena_pet_species_ok(p_species text) returns boolean
language sql immutable set search_path = '' as $$
  select p_species in ('sproutling', 'quillpup', 'shellkin')
$$;

-- A player's pets as the Shop shows them (not callable by players).
create or replace function public.arena_pet_state_for(pid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'pets', (select jsonb_object_agg(s.sp, coalesce(
        (select jsonb_build_object('adopted', true, 'trialUsed', p.trial_used,
                                   'powerUntil', p.power_until)
           from public.arena_pets p where p.player_id = pid and p.species = s.sp),
        jsonb_build_object('adopted', false, 'trialUsed', false, 'powerUntil', null)))
      from unnest(array['sproutling', 'quillpup', 'shellkin']) s(sp)),
    'skins', coalesce((select jsonb_agg(o.skin_id order by o.skin_id)
      from public.arena_pet_skins_owned o where o.player_id = pid), '[]'::jsonb),
    'active', (select c.active from public.arena_pet_choice c where c.player_id = pid),
    'wearing', coalesce((select c.wearing from public.arena_pet_choice c where c.player_id = pid), '{}'::jsonb),
    'now', now(),
    'balance', coalesce((select w.balance from public.arena_wallets w where w.player_id = pid), 0))
$$;

create or replace function public.arena_pet_state() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.arena_require_player();
  return public.arena_pet_state_for(auth.uid());
end; $$;

-- Spend coins for a pet purchase (testers: free, on the record).
create or replace function public.arena_pet_pay(pid uuid, p_price integer, p_ref text) returns void
language plpgsql security definer set search_path = '' as $$
declare paid integer;
begin
  if p_price <= 0 then return; end if;
  if public.arena_is_admin() then
    insert into public.arena_admin_audit(actor_id, action, target_id, details)
    values (pid, 'pet_test_purchase', pid, jsonb_build_object('ref', p_ref, 'price', p_price));
    return;
  end if;
  insert into public.arena_wallets(player_id) values (pid) on conflict do nothing;
  update public.arena_wallets set balance = balance - p_price
   where player_id = pid and balance >= p_price;
  get diagnostics paid = row_count;
  if paid = 0 then raise exception 'Not enough coins'; end if;
  insert into public.arena_coin_ledger(player_id, amount, reason, ref, day)
  values (pid, -p_price, 'pet', p_ref || ':' || gen_random_uuid(), public.arena_today());
end; $$;

-- Wake a species' power: from now if asleep, else on top of what is left.
-- Its first wake keeps it as a companion, and makes it the one that follows
-- you if none does yet.
create or replace function public.arena_pet_wake(pid uuid, p_species text, p_for interval) returns void
language plpgsql security definer set search_path = '' as $$
declare cur timestamptz; next timestamptz;
begin
  select power_until into cur from public.arena_pets
   where player_id = pid and species = p_species for update;
  next = greatest(coalesce(cur, now()), now()) + p_for;
  if next > now() + make_interval(days => public.arena_pet_rule('maxDays')) then
    raise exception 'That is more than % days of power ahead', public.arena_pet_rule('maxDays');
  end if;
  update public.arena_pets set power_until = next where player_id = pid and species = p_species;
  insert into public.arena_pet_choice(player_id, active) values (pid, p_species)
  on conflict (player_id) do update
    set active = coalesce(public.arena_pet_choice.active, excluded.active), updated_at = now();
end; $$;

-- The free day, once per species.
create or replace function public.arena_pet_try(p_species text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); used boolean;
begin
  perform public.arena_require_player();
  if not public.arena_pet_species_ok(p_species) then raise exception 'There is no such pet'; end if;
  insert into public.arena_pets(player_id, species) values (me, p_species) on conflict do nothing;
  select trial_used into used from public.arena_pets
   where player_id = me and species = p_species for update;
  if used then raise exception 'You have already had this free day'; end if;
  update public.arena_pets set trial_used = true where player_id = me and species = p_species;
  perform public.arena_pet_wake(me, p_species, make_interval(hours => public.arena_pet_rule('trialHours')));
  return public.arena_pet_state_for(me);
end; $$;

-- A plan of power for coins (a day, a week, a month).
create or replace function public.arena_pet_rent(p_species text, p_plan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); plan public.arena_pet_plans;
begin
  perform public.arena_require_player();
  if not public.arena_pet_species_ok(p_species) then raise exception 'There is no such pet'; end if;
  select * into plan from public.arena_pet_plans where id = p_plan;
  if not found then raise exception 'There is no such plan'; end if;
  insert into public.arena_pets(player_id, species) values (me, p_species) on conflict do nothing;
  -- Lock and check the limit before paying (arena_pet_wake checks again).
  perform 1 from public.arena_pets where player_id = me and species = p_species for update;
  if greatest(coalesce((select power_until from public.arena_pets
                         where player_id = me and species = p_species), now()), now())
     + make_interval(days => plan.days)
     > now() + make_interval(days => public.arena_pet_rule('maxDays')) then
    raise exception 'That is more than % days of power ahead', public.arena_pet_rule('maxDays');
  end if;
  perform public.arena_pet_pay(me, plan.price, 'pet:' || p_species || ':' || p_plan);
  perform public.arena_pet_wake(me, p_species, make_interval(days => plan.days));
  return public.arena_pet_state_for(me);
end; $$;

-- A pet skin, kept for good.
create or replace function public.arena_pet_buy_skin(p_skin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); skin public.arena_pet_skins; got integer;
begin
  perform public.arena_require_player();
  select * into skin from public.arena_pet_skins where id = p_skin and active;
  if not found then raise exception 'That skin is not for sale'; end if;
  -- Owned first, then paid (one transaction): a second tap at the same
  -- moment waits on this row, then finds it and pays nothing.
  insert into public.arena_pet_skins_owned(player_id, skin_id) values (me, p_skin)
  on conflict do nothing;
  get diagnostics got = row_count;
  if got = 0 then raise exception 'You already own this'; end if;
  perform public.arena_pet_pay(me, skin.price, 'pet-skin:' || p_skin);
  return public.arena_pet_state_for(me);
end; $$;

-- Which pet follows you (null: none) and the skin it wears (null or its
-- classic look: the classic).
create or replace function public.arena_pet_choose(p_species text, p_skin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid = auth.uid(); classic boolean;
begin
  perform public.arena_require_player();
  if p_species is null then
    insert into public.arena_pet_choice(player_id, active) values (me, null)
    on conflict (player_id) do update set active = null, updated_at = now();
    return public.arena_pet_state_for(me);
  end if;
  if not public.arena_pet_species_ok(p_species) then raise exception 'There is no such pet'; end if;
  if not exists (select 1 from public.arena_pets where player_id = me and species = p_species) then
    raise exception 'Wake this pet first (its free day or a plan)';
  end if;
  classic = p_skin is null or p_skin = 'pet-' || p_species || '-classic';
  if not classic and not exists (
    select 1 from public.arena_pet_skins_owned o
      join public.arena_pet_skins s on s.id = o.skin_id
     where o.player_id = me and o.skin_id = p_skin and s.species = p_species) then
    raise exception 'You don''t own that skin for this pet';
  end if;
  insert into public.arena_pet_choice(player_id, active, wearing)
  values (me, p_species,
          case when classic then '{}'::jsonb else jsonb_build_object(p_species, p_skin) end)
  on conflict (player_id) do update
    set active = p_species,
        wearing = case when classic then public.arena_pet_choice.wearing - p_species
                       else public.arena_pet_choice.wearing || jsonb_build_object(p_species, p_skin) end,
        updated_at = now();
  return public.arena_pet_state_for(me);
end; $$;

-- The game server, with the player's own token, when they join a room:
-- the pet that follows them, its skin and whether its power is awake.
create or replace function public.arena_my_pet() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
      'species', c.active,
      'skin', coalesce(c.wearing ->> c.active, 'pet-' || c.active || '-classic'),
      'power', coalesce(p.power_until > now(), false),
      'until', p.power_until)
    from public.arena_pet_choice c
    join public.arena_pets p on p.player_id = c.player_id and p.species = c.active
   where c.player_id = auth.uid() and c.active is not null
$$;

revoke all on function public.arena_pet_rule(text), public.arena_pet_species_ok(text),
  public.arena_pet_state_for(uuid), public.arena_pet_state(), public.arena_pet_pay(uuid, integer, text),
  public.arena_pet_wake(uuid, text, interval), public.arena_pet_try(text),
  public.arena_pet_rent(text, text), public.arena_pet_buy_skin(text),
  public.arena_pet_choose(text, text), public.arena_my_pet()
  from public, anon, authenticated;
grant execute on function public.arena_pet_state(), public.arena_pet_try(text),
  public.arena_pet_rent(text, text), public.arena_pet_buy_skin(text),
  public.arena_pet_choose(text, text), public.arena_my_pet()
  to authenticated;

commit;
notify pgrst, 'reload schema';
