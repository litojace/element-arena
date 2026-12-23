-- Mythicals unlock with Void Shards (owner, 1 Dec 2026: Mythicals from
-- pieces earned by fighting bosses and climbing the Spire, so players raid
-- more; docs/mythic-shards.md). Safe to run again.
--
-- Before: a Mythical (the Void Knight skin of each champion) cost 8,000
-- coins after a Mythic Trial of 30 wins against people or raid clears with
-- that champion. No player owned one (the median wallet held about 300
-- coins, and one player had finished a trial). Now:
--
--   - Each champion collects Void Shards when you play it: a raid clear
--     (6 / 8 / 10 by the boss's stars, 2 more in a party of two or more),
--     a raid that lasts a minute without a clear (2), each Spire floor
--     cleared for the first time (2; a zone boss's floor 8), a match against
--     people (a win 3, a loss 1). Bots give none.
--   - Caps a Pacific day: 50 from raids, 15 from matches. Spire shards come
--     once per floor. A champion stops collecting at 300, and once you own
--     its Mythical.
--   - 300 shards unlock that champion's Mythical (no coins). Awakening is
--     unchanged: wins wearing it.
--   - Trial wins already earned become shards: 10 a win (a finished trial
--     is a full 300).
--
-- Golden Hour (the same day, owner: "ok làm theo đề xuất"): Friday,
-- Saturday and Sunday, 6 to 9 PM Pacific, a match against people pays twice
-- the coins (a second ledger row, 'golden', under the usual paid-match cap)
-- and twice the shards (up to 30 a day of their own). A fixed time gathers
-- the few players there are, so a match finds people rather than bots.
--
-- Win streaks and bounties (the same request): wins in a row against
-- people make a streak; at 3 or more there is a bounty on you, and whoever
-- beats you collects it: 10 coins a win of your streak (at most 50, and at
-- most 150 a day in bounties) and as many shards (at most 5).
--
-- The numbers are arena_mythic_shard_rule(), kept equal to MYTHIC_SHARDS in
-- packages/shared/src/shop.ts (tests/integration/mythic-shards.test.ts).
-- arena_champion_wins keeps counting (older apps read it as trialWins).
begin;

-- 1. The shards and their ledger (every grant once: player, champion,
--    reason and receipt).
create table if not exists public.arena_mythic_shards (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  champion text not null,
  shards integer not null default 0 check (shards >= 0),
  primary key (player_id, champion)
);
create table if not exists public.arena_mythic_shard_ledger (
  id bigint generated always as identity primary key,
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  champion text not null,
  amount integer not null,
  reason text not null,
  ref text not null,
  day date not null,
  created_at timestamptz not null default now(),
  unique (player_id, champion, reason, ref)
);
create index if not exists arena_mythic_shard_ledger_day
  on public.arena_mythic_shard_ledger(player_id, day, reason);
alter table public.arena_mythic_shards enable row level security;
alter table public.arena_mythic_shard_ledger enable row level security;
revoke all on public.arena_mythic_shards, public.arena_mythic_shard_ledger
  from anon, authenticated;

-- 1b. Win streaks against people (bounties, step 4).
create table if not exists public.arena_pvp_streaks (
  player_id uuid primary key references public.arena_profiles(id) on delete cascade,
  streak integer not null default 0 check (streak >= 0),
  best integer not null default 0 check (best >= 0),
  updated_at timestamptz not null default now()
);
-- The match receipts a streak step has seen (once each).
create table if not exists public.arena_pvp_streak_receipts (
  id text primary key,
  day date not null
);
alter table public.arena_pvp_streaks enable row level security;
alter table public.arena_pvp_streak_receipts enable row level security;
revoke all on public.arena_pvp_streaks, public.arena_pvp_streak_receipts from anon, authenticated;

-- 2. The numbers (MYTHIC_SHARDS in packages/shared/src/shop.ts).
create or replace function public.arena_mythic_shard_rule(p_key text) returns integer
language sql immutable as $$
  select case p_key
    when 'need' then 300
    when 'raid1' then 6
    when 'raid2' then 8
    when 'raid3' then 10
    when 'raidTry' then 2
    when 'party' then 2
    when 'raidPerDay' then 50
    when 'pvpWin' then 3
    when 'pvpLoss' then 1
    when 'pvpPerDay' then 15
    when 'spireFloor' then 2
    when 'spireBoss' then 8
    when 'trialWin' then 10
    when 'goldenPerDay' then 30
    when 'bountyFrom' then 3
    when 'bountyCoinsPerWin' then 10
    when 'bountyCoinsMax' then 50
    when 'bountyShardsMax' then 5
    when 'bountyCoinsPerDay' then 150
  end;
$$;
-- Golden Hour (GOLDEN_HOUR in packages/shared/src/golden-hour.ts): Friday,
-- Saturday and Sunday, 18:00 to 20:59 Pacific.
create or replace function public.arena_golden_hour(t timestamptz default now()) returns boolean
language sql stable as $$
  select extract(isodow from t at time zone 'America/Los_Angeles') in (5, 6, 7)
     and extract(hour from t at time zone 'America/Los_Angeles') between 18 and 20;
$$;
-- A boss's stars (RAID_ROSTER in packages/shared/src/raid-roster.ts); an
-- unknown or missing boss (an older game server) counts as two.
create or replace function public.arena_mythic_raid_stars(p_boss text) returns integer
language sql immutable as $$
  select case p_boss
    when 'grumblecrag' then 1
    when 'tidewyrm' then 2
    when 'gloomshade' then 2
    when 'somnara' then 2
    when 'prismatail' then 3
    when 'emberwing' then 3
    when 'storm-twins' then 3
    else 2
  end;
$$;

-- 3. Grant shards to a champion: never twice for one receipt, within the
--    day's cap for its reason, up to the 300 a Mythical needs, and none for
--    a champion whose Mythical you own (or that has none). Returns the
--    shards given.
create or replace function public.arena_grant_shards(
  pid uuid, ch text, p_amount integer, p_reason text, p_ref text, p_day date,
  p_cap integer default null
) returns integer
language plpgsql security definer set search_path = public as $$
declare got integer = p_amount; mythic text; have integer; inserted integer;
  need integer = public.arena_mythic_shard_rule('need');
begin
  if pid is null or ch is null or p_amount is null or p_amount <= 0 then return 0; end if;
  select id into mythic from public.arena_shop_items
   where kind = 'champion' and rarity = 'mythical' and champion = ch and active
   order by id limit 1;
  if mythic is null then return 0; end if;
  if exists (select 1 from public.arena_owned_items where player_id = pid and item_id = mythic) then
    return 0;
  end if;
  if p_cap is not null then
    got = least(got, p_cap - coalesce((select sum(amount) from public.arena_mythic_shard_ledger
      where player_id = pid and day = p_day and reason = p_reason and amount > 0), 0));
  end if;
  have = coalesce((select shards from public.arena_mythic_shards
    where player_id = pid and champion = ch), 0);
  got = least(got, need - have);
  if got <= 0 then return 0; end if;
  insert into public.arena_mythic_shard_ledger(player_id, champion, amount, reason, ref, day)
  values (pid, ch, got, p_reason, p_ref, p_day) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then return 0; end if;
  insert into public.arena_mythic_shards(player_id, champion, shards) values (pid, ch, got)
  on conflict (player_id, champion) do update
    set shards = least(need, public.arena_mythic_shards.shards + excluded.shards);
  return got;
end; $$;
revoke all on function public.arena_golden_hour(timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.arena_mythic_shard_rule(text), public.arena_mythic_raid_stars(text),
  public.arena_grant_shards(uuid, text, integer, text, text, date, integer)
  from public, anon, authenticated, service_role;

-- 4. Raids and matches: the activity receipt as before (20261201120000),
--    then the shards.
create or replace function public.arena_record_activity_before_shards(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  pl jsonb; pid uuid;
  rid text = p->>'id';
  d date = (p->>'day')::date;
  have bigint;
  need bigint = public.arena_level_threshold(2);
begin
  perform public.arena_record_activity_before_quick_bot(p);
  if p->>'kind' is distinct from 'match' or rid is null or d is null then return; end if;
  for pl in select * from jsonb_array_elements(p->'players') loop
    if pl->>'botLevel' is null
       or coalesce((pl->>'vsPeople')::boolean, false)
       or not coalesce((pl->>'won')::boolean, false)
       or coalesce((pl->>'abandoned')::boolean, false)
       or not coalesce((pl->>'participated')::boolean, true) then
      continue;
    end if;
    pid = (pl->>'accountId')::uuid;
    if not exists (select 1 from public.arena_profiles where id = pid) then continue; end if;
    -- Quick Match's fallback bot: 5 coins under the PvP cap (20261119170000).
    if pl->>'quick' = 'bot'
       and (select count(*) from public.arena_coin_ledger
            where player_id = pid and day = d and reason = 'pvp') < public.arena_pvp_paid_per_day() then
      perform public.arena_grant(pid, 5, 'pvp', rid, d);
    end if;
    -- The First Win XP: a new player's short match tops them up to level 2.
    if pl->>'intro' is not null then
      have = coalesce((select xp from public.arena_player_xp where player_id = pid), 0);
      if have < need then
        perform public.arena_add_xp(pid, (need - have)::integer, 'first-win', rid, d);
      end if;
    end if;
  end loop;
end; $$;

revoke all on function public.arena_record_activity_before_shards(jsonb)
  from public, anon, authenticated, service_role;

-- Streaks and bounties for one match receipt (arena_record_activity).
create or replace function public.arena_pvp_streak_step(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  rid text = p->>'id';
  d date = (p->>'day')::date;
  seats jsonb;
  w jsonb; wid uuid;
  top integer; coins integer; shards integer; given integer;
begin
  -- The seats that count: against people, a real account, took part for
  -- 20 seconds or more, didn't leave.
  select coalesce(jsonb_agg(x), '[]'::jsonb) into seats
    from jsonb_array_elements(p->'players') x
   where nullif(x->>'accountId', '') is not null
     and coalesce((x->>'vsPeople')::boolean, false)
     and coalesce((x->>'participated')::boolean, true)
     and not coalesce((x->>'abandoned')::boolean, false)
     and coalesce((x->>'activeSeconds')::numeric, 0) >= 20
     and exists (select 1 from public.arena_profiles pr
                  where pr.id = (x->>'accountId')::uuid and not pr.suspended);
  if jsonb_array_length(seats) < 2 then return; end if;
  -- Once per receipt (a receipt sent twice must not move streaks twice).
  insert into public.arena_pvp_streak_receipts(id, day) values (rid, d) on conflict do nothing;
  get diagnostics given = row_count;
  if given = 0 then return; end if;
  -- Bounties: each winner collects the biggest streak among the losers.
  select max(s.streak) into top
    from jsonb_array_elements(seats) x
    join public.arena_pvp_streaks s on s.player_id = (x->>'accountId')::uuid
   where not coalesce((x->>'won')::boolean, false);
  if coalesce(top, 0) >= public.arena_mythic_shard_rule('bountyFrom') then
    coins = least(public.arena_mythic_shard_rule('bountyCoinsMax'),
                  top * public.arena_mythic_shard_rule('bountyCoinsPerWin'));
    shards = least(public.arena_mythic_shard_rule('bountyShardsMax'), top);
    for w in select x from jsonb_array_elements(seats) x
              where coalesce((x->>'won')::boolean, false) loop
      wid = (w->>'accountId')::uuid;
      given = least(coins, public.arena_mythic_shard_rule('bountyCoinsPerDay')
        - coalesce((select sum(c.amount) from public.arena_coin_ledger c
                     where c.player_id = wid and c.day = d and c.reason = 'bounty'), 0));
      if given > 0 then perform public.arena_grant(wid, given, 'bounty', rid, d); end if;
      perform public.arena_grant_shards(wid, w->>'character', shards, 'bounty', rid, d);
    end loop;
  end if;
  -- Streaks: a win adds one, a loss ends it.
  for w in select x from jsonb_array_elements(seats) x loop
    wid = (w->>'accountId')::uuid;
    if coalesce((w->>'won')::boolean, false) then
      insert into public.arena_pvp_streaks(player_id, streak, best) values (wid, 1, 1)
      on conflict (player_id) do update set
        streak = public.arena_pvp_streaks.streak + 1,
        best = greatest(public.arena_pvp_streaks.best, public.arena_pvp_streaks.streak + 1),
        updated_at = now();
    else
      insert into public.arena_pvp_streaks(player_id, streak, best) values (wid, 0, 0)
      on conflict (player_id) do update set streak = 0, updated_at = now();
    end if;
  end loop;
end; $$;
revoke all on function public.arena_pvp_streak_step(jsonb) from public, anon, authenticated, service_role;

create or replace function public.arena_record_activity(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  pl jsonb; pid uuid; ch text; raid jsonb; active numeric; amount integer;
  golden boolean = public.arena_golden_hour();
  paid integer;
  rid text = p->>'id';
  k text = p->>'kind';
  d date = (p->>'day')::date;
  party integer;
begin
  perform public.arena_record_activity_before_shards(p);
  if rid is null or d is null or k is null or k not in ('match', 'raid') then return; end if;
  -- Matches against people: bounties on losers' streaks go to the winners,
  -- then streaks move (winners up, losers back to 0). Once per receipt: the
  -- 'bounty' and 'streak' ledgers below say whether it was done.
  if k = 'match' then perform public.arena_pvp_streak_step(p); end if;
  -- Raiders with accounts who took part: two or more is a party.
  select count(*) into party from jsonb_array_elements(p->'players') x
   where nullif(x->>'accountId', '') is not null
     and coalesce((x->>'participated')::boolean, true)
     and not coalesce((x->>'abandoned')::boolean, false);
  for pl in select * from jsonb_array_elements(p->'players') loop
    continue when coalesce((pl->>'abandoned')::boolean, false)
      or not coalesce((pl->>'participated')::boolean, true)
      or nullif(pl->>'accountId', '') is null;
    pid = (pl->>'accountId')::uuid;
    continue when not exists (select 1 from public.arena_profiles where id = pid and not suspended);
    ch = pl->>'character';
    active = coalesce((pl->>'activeSeconds')::numeric, 0);
    if k = 'raid' then
      raid = pl->'raid';
      amount = case
        when coalesce((raid->>'cleared')::boolean, false) then
          public.arena_mythic_shard_rule('raid' || public.arena_mythic_raid_stars(raid->>'boss'))
          + case when party >= 2 then public.arena_mythic_shard_rule('party') else 0 end
        when active >= 60 then public.arena_mythic_shard_rule('raidTry')
        else 0 end;
      perform public.arena_grant_shards(pid, ch, amount, 'raid', rid, d,
        public.arena_mythic_shard_rule('raidPerDay'));
    elsif coalesce((pl->>'vsPeople')::boolean, false) and active >= 20 then
      amount = public.arena_mythic_shard_rule(
        case when coalesce((pl->>'won')::boolean, false) then 'pvpWin' else 'pvpLoss' end);
      perform public.arena_grant_shards(pid, ch, amount, 'pvp', rid, d,
        public.arena_mythic_shard_rule('pvpPerDay'));
      if golden then
        -- Golden Hour: the shards again (their own cap), and the coins
        -- again if the match paid any (the usual cap of paid matches).
        perform public.arena_grant_shards(pid, ch, amount, 'golden', rid, d,
          public.arena_mythic_shard_rule('goldenPerDay'));
        select l.amount into paid from public.arena_coin_ledger l
         where l.player_id = pid and l.reason = 'pvp' and l.ref = rid;
        if paid > 0 then perform public.arena_grant(pid, paid, 'golden', rid, d); end if;
      end if;
    end if;
  end loop;
end; $$;
revoke all on function public.arena_record_activity(jsonb) from public, anon, authenticated;
grant execute on function public.arena_record_activity(jsonb) to service_role;

-- 5. The Spire: shards the first time a player clears a floor (a claim,
--    arena_record_spire_floor), to the champion they climbed with.
create or replace function public.arena_spire_claim_shards() returns trigger
language plpgsql security definer set search_path = public as $$
declare ch text;
begin
  select character into ch from public.arena_spire_players
   where run_id = new.run_id and player_id = new.player_id;
  perform public.arena_grant_shards(new.player_id, ch,
    public.arena_mythic_shard_rule(case when new.floor % 10 = 0 then 'spireBoss' else 'spireFloor' end),
    'spire', 's' || new.season || ':f' || new.floor, public.arena_today());
  return new;
end; $$;
revoke all on function public.arena_spire_claim_shards() from public, anon, authenticated, service_role;
drop trigger if exists arena_spire_claim_shards on public.arena_spire_claims;
create trigger arena_spire_claim_shards after insert on public.arena_spire_claims
  for each row execute function public.arena_spire_claim_shards();

-- 6. Unlocking a Mythical spends its champion's 300 shards instead of coins
--    (and needs no trial). Everything else is as in 20261125193000.
create or replace function public.arena_buy_item(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); d date = public.arena_today(); item public.arena_shop_items; price integer; paid integer;
  need integer = public.arena_mythic_shard_rule('need');
begin
  if me is null then raise exception 'Login required'; end if;
  if not exists (select 1 from public.arena_profiles where id = me and not suspended) then raise exception 'Login required'; end if;
  select * into item from public.arena_shop_items where id = p_item and active;
  if not found then raise exception 'That item is not for sale'; end if;
  price = public.arena_item_price(me, p_item, d);
  if price is null then raise exception 'You already own this'; end if;
  if item.kind = 'champion' and item.rarity = 'mythical' then
    -- Void Shards, not coins (testers unlock it free, on the record).
    if public.arena_is_admin() then
      insert into public.arena_admin_audit(actor_id, action, target_id, details)
      values (me, 'shop_test_purchase', me, jsonb_build_object('item', p_item, 'shards', need));
    else
      update public.arena_mythic_shards set shards = shards - need
       where player_id = me and champion = item.champion and shards >= need;
      get diagnostics paid = row_count;
      if paid = 0 then
        raise exception 'Collect % Void Shards with this champion first', need;
      end if;
      insert into public.arena_mythic_shard_ledger(player_id, champion, amount, reason, ref, day)
      values (me, item.champion, -need, 'unlock', p_item, d) on conflict do nothing;
    end if;
  -- Resolve privileges from the authenticated identity, never a client flag.
  elsif public.arena_is_admin() then
    insert into public.arena_admin_audit(actor_id, action, target_id, details)
    values (me, 'shop_test_purchase', me, jsonb_build_object('item', p_item, 'price', price));
  else
    insert into public.arena_wallets(player_id) values (me) on conflict do nothing;
    update public.arena_wallets set balance = balance - price where player_id = me and balance >= price;
    get diagnostics paid = row_count;
    if paid = 0 then raise exception 'Not enough coins'; end if;
    insert into public.arena_coin_ledger(player_id, amount, reason, ref, day)
    values (me, -price, 'buy', p_item || ':' || gen_random_uuid(), d);
  end if;
  insert into public.arena_owned_items(player_id, item_id)
  select me, x from unnest(case when item.kind = 'bundle' then item.items else array[item.id] end) x
  on conflict do nothing;
  perform public.arena_collection_bonus(me);
  return public.arena_economy();
end; $$;
revoke all on function public.arena_buy_item(text) from public, anon;
grant execute on function public.arena_buy_item(text) to authenticated;

-- 7. The economy adds each champion's shards and today's capped shards
--    (the Shop's Mythic Hall and its bars).
create or replace function public.arena_economy_before_shards() returns jsonb
language plpgsql security definer set search_path = public as $$
declare e jsonb;
begin
  e = public.arena_economy_before_journey();
  return e || jsonb_build_object(
    'journey', public.arena_journey(),
    'rerollsUsed', coalesce((select rerolls_used from public.arena_mission_days
      where player_id = auth.uid() and day = public.arena_today()), 0),
    'rerollLimit', 5);
end; $$;
revoke all on function public.arena_economy_before_shards() from public, anon, authenticated, service_role;
create or replace function public.arena_economy() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid = auth.uid(); d date = public.arena_today();
begin
  return public.arena_economy_before_shards() || jsonb_build_object(
    'shards', coalesce((select jsonb_object_agg(champion, shards)
      from public.arena_mythic_shards where player_id = me and shards > 0), '{}'::jsonb),
    'shardsToday', jsonb_build_object(
      'raid', coalesce((select sum(amount) from public.arena_mythic_shard_ledger
        where player_id = me and day = d and reason = 'raid' and amount > 0), 0),
      'pvp', coalesce((select sum(amount) from public.arena_mythic_shard_ledger
        where player_id = me and day = d and reason = 'pvp' and amount > 0), 0),
      'golden', coalesce((select sum(amount) from public.arena_mythic_shard_ledger
        where player_id = me and day = d and reason = 'golden' and amount > 0), 0)),
    'goldenHour', public.arena_golden_hour(),
    'pvpStreak', coalesce((select jsonb_build_object('now', streak, 'best', best)
      from public.arena_pvp_streaks where player_id = me), '{"now":0,"best":0}'::jsonb),
    'bountyToday', coalesce((select sum(amount) from public.arena_coin_ledger
      where player_id = me and day = d and reason = 'bounty'), 0));
end; $$;

-- 8. Trial wins already earned become shards, once (10 a win, a finished
--    trial a full 300), for champions whose Mythical the player doesn't own.
with given as (
  insert into public.arena_mythic_shard_ledger(player_id, champion, amount, reason, ref, day)
  select w.player_id, w.champion,
         least(public.arena_mythic_shard_rule('need'), w.wins * public.arena_mythic_shard_rule('trialWin')),
         'trial', 'trial-wins', public.arena_today()
    from public.arena_champion_wins w
   where w.wins > 0
     and exists (select 1 from public.arena_shop_items i
                  where i.kind = 'champion' and i.rarity = 'mythical' and i.champion = w.champion and i.active
                    and not exists (select 1 from public.arena_owned_items o
                                     where o.player_id = w.player_id and o.item_id = i.id))
  on conflict do nothing
  returning player_id, champion, amount
)
insert into public.arena_mythic_shards(player_id, champion, shards)
select player_id, champion, amount from given
on conflict (player_id, champion) do update
  set shards = least(public.arena_mythic_shard_rule('need'), public.arena_mythic_shards.shards + excluded.shards);

commit;
