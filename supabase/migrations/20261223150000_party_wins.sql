-- Winning a raid or a Spire floor with a friend (docs/party-wins.md). Run
-- after 20261223130000_deleted_mid_fight.sql. Safe to run again.
--
--   - arena_party_wins: one row for each run a player won with a friend, a
--     day. It keeps how many friends, never who. Deleting an account removes
--     its rows ("on delete cascade").
--   - arena_record_party_win(p): the game server saves a win with who took
--     part, pays each player's 60 coins for the first one of the Pacific day
--     (the ledger's unique key pays a day once), gives the titles and Looks
--     now earned, and says for each player what happened (service role only).
--   - arena_party_state(): the signed-in player's own day and progress.
--
-- Friends are the two accounts' own friends list at the moment the win is
-- saved. Guests and suspended accounts neither earn nor count as a friend.
-- Nothing a solo player earns changes: no existing function is touched.
--
-- PARTY_WIN and PARTY_WIN_REWARDS in packages/shared/src/party-wins.ts must
-- match the amount and the rewards here (tests/integration/party-wins.test.ts).
begin;

create table if not exists public.arena_party_wins (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  run_id uuid not null,
  -- The Pacific day: a climb past midnight has a row for each day.
  day date not null,
  kind text not null check (kind in ('raid', 'spire')),
  -- A raid's boss; the highest Spire floor cleared together that day.
  boss text check (boss is null or char_length(boss) <= 32),
  floor integer check (floor is null or floor between 1 and 1000),
  friends smallint not null check (friends between 1 and 3),
  created_at timestamptz not null default now(),
  primary key (player_id, run_id, day),
  check ((kind = 'raid') = (boss is not null) and (kind = 'spire') = (floor is not null))
);
alter table public.arena_party_wins enable row level security;
revoke all on public.arena_party_wins from public, anon, authenticated;

-- Never sold (active = false, price 0: arena_buy_item refuses them; no
-- collection, so no set bonus counts them).
insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('besties-frame', 'look', 'frame', 'Besties frame', 'epic', null, 0, false),
  ('high-five-finale', 'look', 'victory', 'High Five', 'epic', null, 0, false)
on conflict (id) do update set kind = excluded.kind, slot = excluded.slot, name = excluded.name,
  rarity = excluded.rarity, collection = null, price = 0, active = false;

insert into public.arena_titles(name, description, color, active, tier) values
  ('Better Together', 'Win a raid or a Spire floor with a friend.', '#8fd3ff', true, 'rare'),
  ('Squad Goals', 'Win a raid or a Spire floor with two friends or more.', '#ffb05c', true, 'epic'),
  ('Partners in Climb', 'Clear floor 10 of the Spire with a friend.', '#b79cff', true, 'epic'),
  ('Dream Team', 'Beat all seven raid bosses with a friend.', '#ffd35a', true, 'legendary'),
  ('Inseparable', 'Win with a friend on 30 different days.', '#ff9ab8', true, 'legendary')
on conflict (name) do nothing;

-- A player's progress towards the party rewards.
create or replace function public.arena_party_progress_of(pid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'wonToday', coalesce(bool_or(w.day = public.arena_today()), false),
    'days', count(distinct w.day),
    'bosses', coalesce(jsonb_agg(distinct w.boss) filter (where w.boss is not null), '[]'::jsonb),
    'floor', coalesce(max(w.floor), 0),
    'friends', coalesce(max(w.friends), 0))
  from public.arena_party_wins w where w.player_id = pid;
$$;
revoke all on function public.arena_party_progress_of(uuid) from public, anon, authenticated, service_role;

-- Give what the progress has reached, each once; returns only what is new.
create or replace function public.arena_party_unlock(pid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  s jsonb = public.arena_party_progress_of(pid);
  days integer = (s->>'days')::integer;
  due text[];
  titles jsonb;
  items jsonb;
begin
  due = array_remove(array[
    case when days >= 1 then 'Better Together' end,
    case when (s->>'friends')::integer >= 2 then 'Squad Goals' end,
    case when (s->>'floor')::integer >= 10 then 'Partners in Climb' end,
    case when s->'bosses' @> '["grumblecrag","tidewyrm","gloomshade","somnara","prismatail","emberwing","storm-twins"]'::jsonb
      then 'Dream Team' end,
    case when days >= 30 then 'Inseparable' end], null);
  with given as (
    insert into public.arena_player_titles(player_id, title_id)
    select pid, t.id from public.arena_titles t where t.name = any(due) and t.active
    on conflict do nothing returning title_id)
  select coalesce(jsonb_agg(t.name order by array_position(due, t.name)), '[]'::jsonb) into titles
    from given g join public.arena_titles t on t.id = g.title_id;
  due = array_remove(array[
    case when days >= 7 then 'besties-frame' end,
    case when days >= 15 then 'high-five-finale' end], null);
  with given as (
    insert into public.arena_owned_items(player_id, item_id)
    select pid, i from unnest(due) i on conflict do nothing returning item_id)
  select coalesce(jsonb_agg(g.item_id order by array_position(due, g.item_id)), '[]'::jsonb) into items from given g;
  return jsonb_build_object('titles', titles, 'items', items);
end; $$;
revoke all on function public.arena_party_unlock(uuid) from public, anon, authenticated, service_role;

-- One win of a party (the game server's receipt: runId, kind, boss or floor,
-- players: [{accountId, tookPart}], everyone in the party). Each player's
-- 'outcome' says why they were or weren't paid (PartyWinOutcome).
create or replace function public.arena_record_party_win(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  run uuid = (p->>'runId')::uuid;
  k text = p->>'kind';
  b text = case when p->>'kind' = 'raid' then p->>'boss' end;
  f integer = case when p->>'kind' = 'spire' then (p->>'floor')::integer end;
  d date = public.arena_today();
  me record;
  with_me record;
  outcome text;
  gifts jsonb;
  answer jsonb = '[]'::jsonb;
begin
  if run is null or k is null or k not in ('raid', 'spire') then
    raise exception 'Party win: invalid run or kind %', coalesce(k, 'null');
  end if;
  if (k = 'raid' and (b is null or b !~ '^[a-z][a-z-]{0,31}$'))
     or (k = 'spire' and (f is null or f not between 1 and 1000)) then
    raise exception 'Party win %: invalid boss or floor', k;
  end if;
  if jsonb_typeof(p->'players') is distinct from 'array'
     or jsonb_array_length(p->'players') not between 2 and 4 then
    raise exception 'Party win %: invalid party', k;
  end if;
  -- Someone can delete their account just now: the lock makes the deletion
  -- wait for this save, or this save find them gone and skip them.
  perform 1 from public.arena_profiles
    where id in (select (x->>'accountId')::uuid from jsonb_array_elements(p->'players') x)
    order by id for key share;
  for me in
    with party as (
      select distinct on (pr.id) pr.id, pr.guest, coalesce((x->>'tookPart')::boolean, false) as took_part
        from jsonb_array_elements(p->'players') x
        join public.arena_profiles pr on pr.id = (x->>'accountId')::uuid and not pr.suspended
       order by pr.id)
    select * from party
  loop
    -- The party members on this player's friends list, and how many count.
    select count(*) as friends,
           count(*) filter (where not o.guest) as accounts,
           count(*) filter (where not o.guest and coalesce((x->>'tookPart')::boolean, false)) as counted
      into with_me
      from jsonb_array_elements(p->'players') x
      join public.arena_profiles o on o.id = (x->>'accountId')::uuid and not o.suspended
      join public.arena_friendships fr on fr.a = least(o.id, me.id) and fr.b = greatest(o.id, me.id)
     where o.id <> me.id;
    gifts = '{"titles": [], "items": []}'::jsonb;
    outcome = case
      when me.guest then 'guest'
      when with_me.friends = 0 then 'no-friend'
      when not me.took_part then 'sat-out'
      when with_me.accounts = 0 then 'friend-guest'
      when with_me.counted = 0 then 'friend-sat-out'
    end;
    if outcome is null then
      insert into public.arena_party_wins(player_id, run_id, day, kind, boss, floor, friends)
      values (me.id, run, d, k, b, f, least(3, with_me.counted))
      on conflict (player_id, run_id, day) do update set
        floor = greatest(public.arena_party_wins.floor, excluded.floor),
        friends = greatest(public.arena_party_wins.friends, excluded.friends);
      outcome = case when public.arena_grant(me.id, 60, 'party-win', d::text, d)
        then 'paid' else 'already' end;
      gifts = public.arena_party_unlock(me.id);
    end if;
    answer = answer || (jsonb_build_object('accountId', me.id, 'outcome', outcome,
      'coins', case when outcome = 'paid' then 60 else 0 end) || gifts);
  end loop;
  return jsonb_build_object('players', answer);
end; $$;
revoke all on function public.arena_record_party_win(jsonb) from public, anon, authenticated;
grant execute on function public.arena_record_party_win(jsonb) to service_role;

-- The signed-in player's own day and progress, and nobody else's.
create or replace function public.arena_party_state() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  return public.arena_party_progress_of(auth.uid());
end; $$;
revoke all on function public.arena_party_state() from public, anon, authenticated;
grant execute on function public.arena_party_state() to authenticated;

-- Wins from before this, between two accounts who are friends today: they
-- count towards the titles and days, and pay no coins. Once: only while the
-- table is still empty, so running this again never adds a later friendship.
-- A raid's receipt has each raider's damage and revives, so the same "took
-- part" rule applies (a stand-in's work was not told apart then); a climb's
-- has neither, so everyone in it counts.
with past as (
  select r.id as run_id, (r.created_at at time zone 'America/Los_Angeles')::date as day,
         'raid' as kind, r.boss, null::integer as floor, rp.player_id, r.created_at
    from public.arena_raid_runs r
    join public.arena_raid_players rp on rp.run_id = r.id
    cross join lateral (
      select sum((x->>'damage')::numeric) as party,
             sum((x->>'damage')::numeric) filter (where x->>'accountId' = rp.player_id::text) as own,
             sum((x->>'revives')::numeric) filter (where x->>'accountId' = rp.player_id::text) as revives
        from jsonb_array_elements(case when jsonb_typeof(r.receipt->'players') = 'array'
          then r.receipt->'players' else '[]'::jsonb end) x) w
   where r.result = 'victory' and r.party_size > 1
     and ((w.own > 0 and w.own * r.party_size >= w.party * 0.2) or w.revives >= 3)
  union all
  select s.id, (s.created_at at time zone 'America/Los_Angeles')::date,
         'spire', null, s.floor_reached, sp.player_id, s.created_at
    from public.arena_spire_runs s
    join public.arena_spire_players sp on sp.run_id = s.id
   where s.party_size > 1
), member as (
  select past.* from past join public.arena_profiles pr on pr.id = past.player_id
   where not pr.guest and not pr.suspended
)
insert into public.arena_party_wins(player_id, run_id, day, kind, boss, floor, friends, created_at)
select m.player_id, m.run_id, m.day, m.kind, m.boss, m.floor, least(3, count(*)), m.created_at
  from member m
  join member o on o.run_id = m.run_id and o.player_id <> m.player_id
  join public.arena_friendships fr
    on fr.a = least(m.player_id, o.player_id) and fr.b = greatest(m.player_id, o.player_id)
 where not exists (select 1 from public.arena_party_wins)
 group by m.player_id, m.run_id, m.day, m.kind, m.boss, m.floor, m.created_at
on conflict do nothing;

select public.arena_party_unlock(w.player_id)
  from (select distinct player_id from public.arena_party_wins) w;

commit;
