-- Thirty more fish at the Plaza's pond: a prize with a catch, and the Fish
-- book's titles (owner, 26 Dec 2026). docs/plaza-economy.md, "A prize with a
-- catch" and "The Fish book's titles".
--
--  * The game server rolls the prize (PLAZA_FISH_PRIZE in packages/shared/src/
--    plaza-fish-prizes.ts) and sends it with the catch. The database pays it:
--    one a catch, only for the 30 catches a day that count, at most 300 XP,
--    60 coins and 4 Void Shards a Pacific day. Nobody else can call this.
--  * A catch has a receipt (arena_plaza_catches): the same one sent again
--    changes nothing and pays nothing, and answers what was paid.
--  * A shard goes to the champion being played by arena_grant_shards' rules.
--    If that champion can't take it (its Mythicals owned, or its bar full), it
--    goes to the player's fullest bar that still can, else it pays 20 coins.
--  * Titles (PLAZA_FISH_TITLES in plaza-fish-titles.ts; arena_fish_titles
--    here) are granted from the book itself, so what players caught before
--    counts. "Master Angler" stays the first 22 fish's title: whoever has it
--    keeps it, and new kinds in the book don't stand in for one of the 22.
--    A perfect landing was never stored before: that title starts today.
--  * A game server still on the old code during the deploy sends no receipt
--    and no prize: its catches count as they did.
-- tests/integration/plaza-fish-prizes.test.ts, plaza-fish-titles.test.ts.
--
-- Safe to run again: create if not exists, on conflict do nothing, and create
-- or replace with the same signatures (arena_plaza_state and
-- arena_plaza_record as in 20261201150000_plaza_gift_fun.sql, their fish part
-- now arena_plaza_catch).
begin;

create table if not exists public.arena_plaza_catches (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  receipt uuid not null,
  day date not null,
  fish text not null,
  -- What it paid: {receipt, kind, amount, champion}, null for no prize.
  prize jsonb,
  primary key (player_id, receipt)
);
create index if not exists arena_plaza_catches_day on public.arena_plaza_catches(player_id, day);
alter table public.arena_plaza_catches enable row level security;
revoke all on public.arena_plaza_catches from public, anon, authenticated;

insert into public.arena_titles(name, description, color, active, tier) values
  ('First Nibble', 'Catch your first fish at the Plaza''s pond.', '#9fd8c4', true, 'common'),
  ('Pond Pal', 'Catch 10 kinds of fish at the Plaza''s pond.', '#8fd07a', true, 'common'),
  ('Steady Paws', 'Land a fish without the line ever leaving the green.', '#7fe0a0', true, 'rare'),
  ('Hooked', 'Catch 100 fish at the Plaza''s pond.', '#ff9a6a', true, 'rare'),
  ('Big Fish Energy', 'Catch a Legendary fish at the Plaza''s pond.', '#ffc94a', true, 'rare'),
  ('Fish Whisperer', 'Catch 25 kinds of fish at the Plaza''s pond.', '#6fc8f0', true, 'rare'),
  ('Night Shift', 'Catch every fish that only bites at night.', '#a99bff', true, 'epic'),
  ('Rare Breed', 'Catch every Rare fish at the Plaza''s pond.', '#6fa8ff', true, 'epic'),
  ('Gone Fishing', 'Catch 500 fish at the Plaza''s pond.', '#5fd0c0', true, 'epic'),
  ('Old Salt', 'Catch 1,000 fish at the Plaza''s pond.', '#ffb870', true, 'legendary'),
  ('Legend of the Pond', 'Catch all 52 fish in the Plaza pond''s Fish book.', '#ffd95a', true, 'legendary')
on conflict (name) do nothing;
-- The first book is one of two now: say which (an admin's own words stay).
update public.arena_titles
   set description = 'Catch all 22 fish of the Plaza pond''s first Fish book.'
 where name = 'Master Angler'
   and description = 'Catch every fish in the Plaza pond''s Fish book.';

-- The Fish book's titles and what earns each (PLAZA_FISH_TITLES): kinds in
-- the book, all or one of a list of fish, catches that counted, or a perfect
-- landing.
create or replace function public.arena_fish_titles()
returns table(pos integer, name text, goal text, needed integer, fish text[])
language sql immutable set search_path = public as $$
  values
    (1, 'First Nibble', 'kinds', 1, null::text[]),
    (2, 'Pond Pal', 'kinds', 10, null),
    (3, 'Steady Paws', 'perfect', null, null),
    (4, 'Hooked', 'catches', 100, null),
    (5, 'Big Fish Energy', 'one', null, array[
      'starlight-sturgeon', 'solar-marlin', 'thundercrown-dragonfish', 'crowned-coelacanth',
      'island-turtle', 'galaxy-dreamwhale']),
    (6, 'Fish Whisperer', 'kinds', 25, null),
    (7, 'Night Shift', 'all', null, array[
      'dusk-loach', 'gloom-catfish', 'glow-tetra', 'moon-lanternfish', 'storm-ray',
      'starlight-sturgeon', 'dozy-blobfish', 'inkdrop-squid', 'daydream-jelly', 'phantom-oarfish',
      'wishhorn-narwhal', 'galaxy-dreamwhale']),
    (8, 'Rare Breed', 'all', null, array[
      'mindfin-betta', 'aura-angelfish', 'moon-lanternfish', 'tidal-ray', 'storm-ray',
      'swirlmind-nautilus', 'bonfire-lionfish', 'buzzsaw-sawfish', 'geode-lobster', 'boba-octopus',
      'mirror-mola', 'lotus-seadragon', 'phantom-oarfish', 'wishhorn-narwhal']),
    (9, 'Gone Fishing', 'catches', 500, null),
    (10, 'Master Angler', 'all', null, array[
      'ember-minnow', 'tide-guppy', 'pebble-carp', 'reed-perch', 'volt-shiner', 'dawn-dace',
      'dusk-loach', 'dream-darter', 'zap-eel', 'sunscale-koi', 'gloom-catfish', 'bubble-puffer',
      'rust-trout', 'thorn-puffer', 'glow-tetra', 'mindfin-betta', 'aura-angelfish',
      'moon-lanternfish', 'tidal-ray', 'storm-ray', 'starlight-sturgeon', 'solar-marlin']),
    (11, 'Old Salt', 'catches', 1000, null),
    (12, 'Legend of the Pond', 'all', null, array[
      'ember-minnow', 'tide-guppy', 'pebble-carp', 'reed-perch', 'volt-shiner', 'dawn-dace',
      'dusk-loach', 'dream-darter', 'zap-eel', 'sunscale-koi', 'gloom-catfish', 'bubble-puffer',
      'rust-trout', 'thorn-puffer', 'glow-tetra', 'mindfin-betta', 'aura-angelfish',
      'moon-lanternfish', 'tidal-ray', 'storm-ray', 'starlight-sturgeon', 'solar-marlin',
      'pancake-flounder', 'puddle-polliwog', 'twig-pipefish', 'plug-shrimp', 'hotpot-crab',
      'dozy-blobfish', 'acorn-boxfish', 'teapot-hermit', 'cinder-snail', 'static-urchin',
      'ribbon-seahorse', 'blushing-clam', 'mallet-pup', 'sunny-starfish', 'kite-flyingfish',
      'inkdrop-squid', 'daydream-jelly', 'swirlmind-nautilus', 'bonfire-lionfish',
      'buzzsaw-sawfish', 'geode-lobster', 'boba-octopus', 'mirror-mola', 'lotus-seadragon',
      'phantom-oarfish', 'wishhorn-narwhal', 'thundercrown-dragonfish', 'crowned-coelacanth',
      'island-turtle', 'galaxy-dreamwhale'])
$$;
revoke all on function public.arena_fish_titles() from public, anon, authenticated, service_role;

-- Grant every Fish book title a player has earned by now.
create or replace function public.arena_fish_titles_grant(pid uuid, p_perfect boolean) returns void
language sql security definer set search_path = public as $$
  with book as (
    select b.fish, b.caught from public.arena_plaza_fish_book b where b.player_id = pid
  )
  insert into public.arena_player_titles(player_id, title_id)
  select pid, ti.id
    from public.arena_fish_titles() f
    join public.arena_titles ti on ti.name = f.name and ti.active
   where case f.goal
     when 'kinds' then (select count(*) from book) >= f.needed
     when 'catches' then (select coalesce(sum(caught), 0) from book) >= f.needed
     when 'all' then (select count(*) from book where book.fish = any(f.fish)) = cardinality(f.fish)
     when 'one' then exists (select 1 from book where book.fish = any(f.fish))
     when 'perfect' then coalesce(p_perfect, false)
     else false end
  on conflict do nothing;
$$;
revoke all on function public.arena_fish_titles_grant(uuid, boolean) from public, anon, authenticated, service_role;

-- What one kind of prize paid today, for its cap (arena_plaza_fish_prize)
-- and the Fish book's "Shards today" (arena_plaza_state). A shard paid as
-- coins used up a shard.
create or replace function public.arena_fish_prize_today(pid uuid, p_kind text, d date) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(sum(case when c.prize ? 'insteadOf' then 1 else (c.prize->>'amount')::integer end), 0)::integer
    from public.arena_plaza_catches c
   where c.player_id = pid and c.day = d
     and coalesce(c.prize->>'insteadOf', c.prize->>'kind') = p_kind;
$$;
revoke all on function public.arena_fish_prize_today(uuid, text, date) from public, anon, authenticated, service_role;

-- Pay the prize a catch brought, within the day's caps (PLAZA_FISH_PRIZE).
-- Returns what was paid, or null.
create or replace function public.arena_plaza_fish_prize(
  pid uuid, p_prize jsonb, p_champion text, p_receipt uuid, d date
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  kind text = p_prize->>'kind'; amount integer = (p_prize->>'amount')::integer;
  ref text = p_receipt::text; got integer = 0; ch text;
begin
  if kind is null or amount is null or amount < 1
     or amount > coalesce(case kind when 'xp' then 60 when 'coins' then 25 when 'shard' then 1 end, 0) then
    raise exception 'Bad fish prize: % %', coalesce(kind, 'null'), coalesce(amount::text, 'null');
  end if;
  amount = least(amount, case kind when 'xp' then 300 when 'coins' then 60 else 4 end
    - public.arena_fish_prize_today(pid, kind, d));
  if amount <= 0 then return null; end if;
  if kind = 'xp' then
    perform public.arena_add_xp(pid, amount, 'plaza-fish', ref, d);
  elsif kind = 'coins' then
    perform public.arena_grant(pid, amount, 'plaza-fish', ref, d);
  else
    ch = p_champion;
    got = public.arena_grant_shards(pid, ch, amount, 'fish', ref, d);
    if got = 0 then
      -- The fullest bar that can still take one.
      for ch in select m.champion from public.arena_mythic_shards m
          where m.player_id = pid and m.champion is distinct from p_champion and m.shards > 0
          order by m.shards desc, m.champion loop
        got = public.arena_grant_shards(pid, ch, amount, 'fish', ref, d);
        exit when got > 0;
      end loop;
    end if;
    if got = 0 then
      perform public.arena_grant(pid, 20, 'plaza-fish', ref, d);
      return jsonb_build_object('receipt', ref, 'kind', 'coins', 'amount', 20, 'insteadOf', 'shard');
    end if;
    return jsonb_build_object('receipt', ref, 'kind', 'shard', 'amount', got, 'champion', ch);
  end if;
  return jsonb_build_object('receipt', ref, 'kind', kind, 'amount', amount);
end; $$;
revoke all on function public.arena_plaza_fish_prize(uuid, jsonb, text, uuid, date)
  from public, anon, authenticated, service_role;

-- One catch (arena_plaza_record, kind 'fish'; the player's day is locked
-- there). ref: the fish's id (PLAZA_FISH). `counted`: today's catches so far.
-- Returns the prize it paid, or null.
create or replace function public.arena_plaza_catch(pid uuid, p jsonb, counted integer, d date) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_fish text = p->>'ref'; v_receipt uuid; first_coins integer; inserted integer; paid jsonb;
begin
  if v_fish is null or v_fish !~ '^[a-z][a-z0-9-]{1,31}$' then raise exception 'Bad fish'; end if;
  begin v_receipt = (p->>'receipt')::uuid; exception when others then raise exception 'Bad catch receipt'; end;
  if v_receipt is not null then
    insert into public.arena_plaza_catches(player_id, receipt, day, fish)
    values (pid, v_receipt, d, v_fish) on conflict do nothing;
    get diagnostics inserted = row_count;
    -- The same catch again: nothing more, and the same answer.
    if inserted = 0 then
      return (select c.prize from public.arena_plaza_catches c where c.player_id = pid and c.receipt = v_receipt);
    end if;
  end if;
  -- At most 30 catches count a day; past them a new fish still enters the book.
  if counted < 30 then
    update public.arena_plaza_days set fish = fish + 1 where player_id = pid and day = d;
    insert into public.arena_plaza_fish_book(player_id, fish, caught, first_day) values (pid, v_fish, 1, d)
    on conflict (player_id, fish) do update set caught = public.arena_plaza_fish_book.caught + 1;
  else
    insert into public.arena_plaza_fish_book(player_id, fish, caught, first_day) values (pid, v_fish, 0, d)
    on conflict do nothing;
  end if;
  -- A Rare or Legendary catch earns a gift box (at most 3 a day).
  if coalesce((p->>'gift')::boolean, false) then
    update public.arena_plaza_days set gifts = least(3, gifts + 1) where player_id = pid and day = d;
  end if;
  -- A first catch of this fish pays once (the ledger is unique per ref).
  first_coins = least(50, greatest(0, coalesce((p->>'coins')::integer, 0)));
  if first_coins > 0 then
    perform public.arena_grant(pid, first_coins, 'plaza-fish-first', v_fish, d);
  end if;
  -- Its prize: only with a receipt, and only for a catch that counts.
  if v_receipt is not null and counted < 30 and jsonb_typeof(p->'prize') = 'object' then
    paid = public.arena_plaza_fish_prize(pid, p->'prize', p->>'character', v_receipt, d);
    update public.arena_plaza_catches set prize = paid where player_id = pid and receipt = v_receipt;
  end if;
  perform public.arena_fish_titles_grant(pid, coalesce((p->>'perfect')::boolean, false));
  return paid;
end; $$;
revoke all on function public.arena_plaza_catch(uuid, jsonb, integer, date) from public, anon, authenticated, service_role;

create or replace function public.arena_plaza_state(pid uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d date = public.arena_today(); w date = public.arena_plaza_week(public.arena_today()); t public.arena_plaza_days;
begin
  select * into t from public.arena_plaza_days where player_id = pid and day = d;
  return jsonb_build_object(
    'day', d,
    'quests', (select jsonb_object_agg(q.id, jsonb_build_object(
        'n', least(q.needed, case q.id when 'goal' then coalesce(t.goal, 0) when 'lap' then coalesce(t.lap, 0)
          when 'cheers' then coalesce(t.cheers, 0) when 'orbs' then coalesce(t.orbs, 0)
          when 'fish' then coalesce(t.fish, 0) else coalesce(t.photo, 0) end),
        'done', q.id = any(coalesce(t.paid, '{}'))))
      from public.arena_plaza_quests() q),
    'orbsToday', (select count(*) from public.arena_plaza_orbs o where o.player_id = pid and o.day = d),
    'fishToday', coalesce(t.fish, 0),
    'fishShards', public.arena_fish_prize_today(pid, 'shard', d),
    'fishBook', coalesce((select jsonb_object_agg(b.fish, b.caught) from public.arena_plaza_fish_book b
      where b.player_id = pid), '{}'::jsonb),
    'gifts', public.arena_plaza_gifts_left(t),
    'giftThanks', coalesce(t.gift_thanks, 0),
    'lucky', coalesce(t.lucky, 0),
    'showerGifts', coalesce(t.shower_gifts, 0),
    'fishTitle', exists (select 1 from public.arena_player_titles pt
      join public.arena_titles ti on ti.id = pt.title_id where pt.player_id = pid and ti.name = 'Master Angler'),
    'fishTitles', coalesce((select jsonb_agg(f.name order by f.pos) from public.arena_fish_titles() f
      join public.arena_titles ti on ti.name = f.name
      join public.arena_player_titles pt on pt.title_id = ti.id and pt.player_id = pid), '[]'::jsonb),
    'bestLapMs', (select best_ms from public.arena_plaza_laps where player_id = pid and week = w),
    'board', coalesce((select jsonb_agg(jsonb_build_object('name', b.display_name, 'ms', b.best_ms, 'me', b.player_id = pid) order by b.best_ms, b.set_at)
      from (select l.player_id, l.best_ms, l.set_at, p.display_name from public.arena_plaza_laps l
        join public.arena_profiles p on p.id = l.player_id and not p.suspended
        where l.week = w order by l.best_ms, l.set_at limit 5) b), '[]'::jsonb));
end; $$;
revoke all on function public.arena_plaza_state(uuid) from public, anon, authenticated, service_role;

create or replace function public.arena_plaza_record(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  pid uuid; k text = p->>'kind'; v_ref text = p->>'ref'; d date = public.arena_today();
  ms integer; n integer; t public.arena_plaza_days; q record; have integer; inserted integer;
  lap_run integer; fish_prize jsonb;
begin
  begin pid = (p->>'player')::uuid; exception when others then raise exception 'Bad player'; end;
  if pid is null or not exists (select 1 from public.arena_profiles where id = pid and not suspended) then
    return null;
  end if;
  insert into public.arena_plaza_days(player_id, day) values (pid, d) on conflict do nothing;
  -- One Plaza record at a time per player, so the caps hold.
  select * into t from public.arena_plaza_days where player_id = pid and day = d for update;
  if k = 'orb' then
    -- ref: "<shower start, in UTC minutes>-<orb id>". At most 50 a day and
    -- 10 a shower count; each orb once.
    if v_ref is null or v_ref !~ '^[0-9]{6,12}-[0-9]{1,9}$' then raise exception 'Bad orb'; end if;
    if (select count(*) from public.arena_plaza_orbs o where o.player_id = pid and o.day = d) < 50
       and (select count(*) from public.arena_plaza_orbs o
         where o.player_id = pid and o.ref like split_part(v_ref, '-', 1) || '-%') < 10 then
      insert into public.arena_plaza_orbs(player_id, ref, day) values (pid, v_ref, d) on conflict do nothing;
      get diagnostics inserted = row_count;
      if inserted > 0 then
        update public.arena_plaza_days set orbs = orbs + 1 where player_id = pid and day = d;
        -- The shower's 10th orb that counts: a gift box (at most 2 a day).
        if coalesce((p->>'shower')::boolean, false)
           and (select count(*) from public.arena_plaza_orbs o
             where o.player_id = pid and o.ref like split_part(v_ref, '-', 1) || '-%') = 10 then
          update public.arena_plaza_days set shower_gifts = least(2, shower_gifts + 1)
            where player_id = pid and day = d;
        end if;
      end if;
    end if;
    -- A box's lucky orb: 5 coins, each orb once, at most 3 a day.
    if coalesce((p->>'lucky')::boolean, false) and t.lucky < 3
       and public.arena_grant(pid, 5, 'plaza-lucky-orb', v_ref, d) then
      update public.arena_plaza_days set lucky = lucky + 1 where player_id = pid and day = d;
    end if;
  elsif k = 'thanks' then
    -- Someone else caught an orb from this player's box: every 5 pay 2
    -- coins, at most 20 a day (the ledger pays each five once).
    update public.arena_plaza_days set gift_thanks = gift_thanks + 1
      where player_id = pid and day = d returning gift_thanks into n;
    if n % 5 = 0 and n / 5 <= 10 then
      perform public.arena_grant(pid, 2, 'plaza-gift-thanks', d::text || ':' || (n / 5)::text, d);
    end if;
  elsif k = 'fish' then
    fish_prize = public.arena_plaza_catch(pid, p, t.fish, d);
  elsif k = 'goal' then
    update public.arena_plaza_days set goal = 1 where player_id = pid and day = d;
  elsif k = 'photo' then
    update public.arena_plaza_days set photo = 1 where player_id = pid and day = d;
  elsif k = 'cheers' then
    n = least(15, greatest(0, coalesce((p->>'n')::integer, 0)));
    update public.arena_plaza_days set cheers = greatest(cheers, n) where player_id = pid and day = d;
  elsif k = 'lap' then
    ms = (p->>'ms')::integer;
    if ms is null or ms < 1000 or ms > 600000 then raise exception 'Bad lap'; end if;
    insert into public.arena_plaza_laps(player_id, week, best_ms) values (pid, public.arena_plaza_week(d), ms)
    on conflict (player_id, week) do update set best_ms = excluded.best_ms, set_at = now()
      where excluded.best_ms < public.arena_plaza_laps.best_ms;
    -- The quest: 3 laps in a row under 30 s all told (PLAZA_LAP_RUN), as the
    -- game server timed them; one lap alone no longer counts. 3 s is less
    -- than any 3 real laps take (a best lap is 4.8 s and up).
    lap_run = (p->>'run')::integer;
    if lap_run is not null and lap_run >= 3000 and lap_run < 30000 then
      update public.arena_plaza_days set lap = 1 where player_id = pid and day = d;
    end if;
  else
    raise exception 'Unknown Plaza event';
  end if;
  -- A quest done today pays its coins once.
  select * into t from public.arena_plaza_days where player_id = pid and day = d;
  for q in select * from public.arena_plaza_quests() loop
    have = case q.id when 'goal' then t.goal when 'lap' then t.lap when 'cheers' then t.cheers
      when 'orbs' then t.orbs when 'fish' then t.fish else t.photo end;
    if have >= q.needed and not (q.id = any(t.paid)) then
      update public.arena_plaza_days set paid = paid || q.id where player_id = pid and day = d;
      perform public.arena_grant(pid, q.coins, 'plaza-quest', d::text || ':' || q.id, d);
    end if;
  end loop;
  -- The prize paid with a catch goes back with the progress, for its card.
  return public.arena_plaza_state(pid)
    || case when fish_prize is null then '{}'::jsonb else jsonb_build_object('fishPrize', fish_prize) end;
end; $$;
revoke all on function public.arena_plaza_record(jsonb) from public, anon, authenticated;
grant execute on function public.arena_plaza_record(jsonb) to service_role;

-- What players have already caught earns its titles now.
select public.arena_fish_titles_grant(b.player_id, false)
  from (select distinct player_id from public.arena_plaza_fish_book) b;

commit;
