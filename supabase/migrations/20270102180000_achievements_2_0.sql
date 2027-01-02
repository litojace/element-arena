-- Achievements 2.0 (docs/achievements-server.md): what players have done is
-- counted here, and a medal, a milestone or a section's gift is paid when the
-- player claims it, once. Run after 20270101160000_training_match.sql. Safe
-- to run again.
--
--   - arena_player_counters: one number a name and player. Everything a
--     finished match adds goes in here, so no list of matches is read again;
--   - arena_match_pairs: who met whom, and how many wins today. Only three
--     wins a day against one person count toward a medal;
--   - arena_counted_deeds: receipts the game server already sent;
--   - arena_achievement_claims: what was claimed and what it gave, one row a
--     player, card and step;
--   - arena_player_facts(pid): the counters, and what other tables already
--     hold (raids, Spire, story, Plaza, friends), as names and numbers;
--   - arena_count_deeds(p): counts only the game server knows, once a receipt;
--   - arena_achievements(player, catalogue): how far a player is. Reads only;
--   - arena_claim_achievements(player, refs, catalogue): checks and pays.
--
-- The catalogue stays in the game's code (packages/shared/src/achievements):
-- the game server, the only caller, sends it along, and the amounts are
-- bounded here. Nothing is given by this file. It counts the matches already
-- played, once. Apps 1.0 to 1.2 and the server before 2.0 call none of it;
-- what they record is counted all the same.
begin;

-- ------------------------------------------------------------------ tables

create table if not exists public.arena_player_counters (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  name text not null check (name ~ '^[a-z0-9-]{1,40}(:[a-z0-9-]{1,40}){0,2}$'),
  value bigint not null check (value >= 0),
  -- The last Pacific day that added to it (counts of days).
  day date not null,
  primary key (player_id, name)
);
create table if not exists public.arena_match_pairs (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  rival uuid not null references public.arena_profiles(id) on delete cascade,
  matches integer not null default 0 check (matches >= 0),
  -- Wins over the rival on `day`.
  day date not null,
  wins integer not null default 0 check (wins >= 0),
  -- Counted wins on the rival's side, for as long as they play.
  together integer not null default 0 check (together >= 0),
  primary key (player_id, rival)
);
create index if not exists arena_match_pairs_rival on public.arena_match_pairs(rival);
create table if not exists public.arena_counted_deeds (
  id text primary key check (char_length(id) between 1 and 120),
  day date not null
);
create index if not exists arena_counted_deeds_day on public.arena_counted_deeds(day);
create table if not exists public.arena_achievement_claims (
  player_id uuid not null references public.arena_profiles(id) on delete cascade,
  card text not null,
  step text not null,
  coins integer not null check (coins between 0 and 2000),
  titles jsonb not null default '[]'::jsonb,
  items jsonb not null default '[]'::jsonb,
  -- Items it promised that weren't in the game yet: arena_achievement_open_item.
  owed jsonb not null default '[]'::jsonb,
  claimed_at timestamptz not null default now(),
  primary key (player_id, card, step)
);
alter table public.arena_player_counters enable row level security;
alter table public.arena_match_pairs enable row level security;
alter table public.arena_counted_deeds enable row level security;
alter table public.arena_achievement_claims enable row level security;
revoke all on public.arena_player_counters, public.arena_match_pairs,
  public.arena_counted_deeds, public.arena_achievement_claims
  from public, anon, authenticated;
-- The pond's and the cup's other lists are read by day or week; an
-- achievement asks by player.
create index if not exists arena_cup_results_player on public.arena_cup_results(player_id);

-- ------------------------------------------------------------------ titles

-- titles:begin (scripts/achievements/gift-rows.mts writes these from the catalogue)
insert into public.arena_titles(name, description, color, active, tier) values
  ('Part of the Furniture', 'Play on 50 days.', '#4fa8ff', true, 'rare'),
  ('Title Deed', 'Hold 5 titles.', '#a7b3c6', true, 'common'),
  ('Four Seasons', 'Finish four ranked seasons.', '#b56bff', true, 'epic'),
  ('Walk It Off', 'Win back 5,000 health in fights.', '#4fa8ff', true, 'rare'),
  ('By a Whisker', 'Win 10 matches with under 10% health left.', '#b56bff', true, 'epic'),
  ('Saving It for Later', 'Win 3 matches without your ultimate.', '#4fa8ff', true, 'rare'),
  ('Can''t Sit Still', 'Dash 300 times in fights.', '#a7b3c6', true, 'common'),
  ('Court Hopper', 'Win on all 8 courts.', '#4fa8ff', true, 'rare'),
  ('Last One Standing', 'Win 10 free-for-alls.', '#4fa8ff', true, 'rare'),
  ('Random Is My Main', 'Win 5 Roulette matches.', '#4fa8ff', true, 'rare'),
  ('Golden Hour Glow', 'Win 10 matches in Golden Hour.', '#4fa8ff', true, 'rare'),
  ('Walking Outlet', 'Land Voltkit''s Charged combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Extra Crispy', 'Land Cindrake''s Scorched combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Splash Zone', 'Land Tidefin''s Soaked combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Glass Act', 'Land Auralynx''s Primed combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Mood Lighting', 'Land Lumoth''s Kindled combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Quiet, Please', 'Land Mystowl''s Dazed combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Shell Shocker', 'Land Terradon''s Shaken combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Spooky on Purpose', 'Land Duskveil''s Lit combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Clingy by Nature', 'Land Coilemur''s Magnetised combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Chestnut Chef', 'Land Pyranda''s Toasted combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Ice to Meet You', 'Land Glacelle''s Chilled combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Straight to the Point', 'Land Halcyra''s Pinned combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Freshly Squeezed', 'Land Sunbara''s Zested combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Mochi Menace', 'Land Astrabun''s Moonlit combo 50 times.', '#4fa8ff', true, 'rare'),
  ('Right Back at You', 'Land Wombolder''s Pelted combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Sign Here', 'Land Shadopus''s Inked combo 25 times.', '#4fa8ff', true, 'rare'),
  ('Tongue-Tied', 'Land Pangrove''s Latched combo 250 times.', '#4fa8ff', true, 'rare'),
  ('Fashionably Late', 'Land Mossloth''s Timelocked combo 75 times.', '#4fa8ff', true, 'rare'),
  ('Up You Get', 'Help friends up 10 times in raids.', '#4fa8ff', true, 'rare'),
  ('Blessed and Stressed', 'Pick all 15 Spire blessings.', '#4fa8ff', true, 'rare'),
  ('Glutton for Floors', 'Finish 4 weekly Spire challenges on Hard.', '#b56bff', true, 'epic'),
  ('Scenic Route', 'Clear every side stage of the story.', '#4fa8ff', true, 'rare'),
  ('One More Time', 'Win 20 Encores.', '#b56bff', true, 'epic'),
  ('Everybody''s Bestie', 'Fill every champion''s friendship hearts.', '#b56bff', true, 'epic'),
  ('Say Cheese', 'Take a photo at the Plaza''s photo spot.', '#a7b3c6', true, 'common'),
  ('Goal Machine', 'Score at Orb Ball on 15 days.', '#4fa8ff', true, 'rare'),
  ('Zoomies', 'Run three fast laps in a row on 3 days.', '#a7b3c6', true, 'common'),
  ('Shiny Thing Spotter', 'Pick up 50 Plaza orbs.', '#a7b3c6', true, 'common'),
  ('Box Buddy', 'Throw 60 gift boxes.', '#4fa8ff', true, 'rare'),
  ('Early Bird', 'Catch every daytime fish.', '#4fa8ff', true, 'rare'),
  ('Thank-You Machine', 'Honor other players 5 times.', '#a7b3c6', true, 'common'),
  ('Salt', 'Win 25 times with the same teammate.', '#b56bff', true, 'epic'),
  ('Pepper', 'Win 25 times with the same teammate.', '#b56bff', true, 'epic'),
  ('Ready for Anything', 'Finish the First steps section.', '#b56bff', true, 'epic'),
  ('Undisputed', 'Finish the Battle section.', '#ffbf3c', true, 'legendary'),
  ('Home Everywhere', 'Finish the Courts section.', '#b56bff', true, 'epic'),
  ('The Whole Crew', 'Finish the Champions section.', '#ffbf3c', true, 'legendary'),
  ('The Bosses'' Boss', 'Finish the Raids section.', '#ffbf3c', true, 'legendary'),
  ('Above the Clouds', 'Finish the Spire section.', '#ffbf3c', true, 'legendary'),
  ('Knows It by Heart', 'Finish the Story section.', '#ffbf3c', true, 'legendary'),
  ('Mayor of the Plaza', 'Finish the Plaza section.', '#ffbf3c', true, 'legendary'),
  ('Heart of the Party', 'Finish the Friends section.', '#ffbf3c', true, 'legendary'),
  ('Shelf Starter', 'Earn 10 achievement medals.', '#a7b3c6', true, 'common'),
  ('Medal Magnet', 'Earn 30 achievement medals.', '#4fa8ff', true, 'rare'),
  ('Running Out of Shelf', 'Earn 55 achievement medals.', '#4fa8ff', true, 'rare'),
  ('Overachiever', 'Earn 85 achievement medals.', '#b56bff', true, 'epic'),
  ('Certified Show-Off', 'Earn 115 achievement medals.', '#b56bff', true, 'epic'),
  ('Main Character', 'Earn 150 achievement medals.', '#ffbf3c', true, 'legendary'),
  ('Museum Piece', 'Earn 180 achievement medals.', '#ffbf3c', true, 'legendary'),
  ('Nothing Left to Prove', 'Earn 205 achievement medals, clear the Spire''s floor 70 and beat all seven bosses solo without going down.', '#ff9be0', true, 'mythic')
on conflict (name) do nothing;
-- titles:end
-- The things to wear whose art is in the game. Never for sale: only a claim
-- gives them. One drawn later gets its row in a migration of its own, which
-- then calls arena_achievement_open_item.
-- items:begin (written by the same script)
insert into public.arena_shop_items(id, kind, slot, name, rarity, collection, price, active) values
  ('trophy-shelf-frame', 'look', 'frame', 'Trophy Shelf frame', 'rare', null, 0, false),
  ('stickers-medal-moods', 'look', null, 'Medal Moods', 'rare', null, 0, false),
  ('winners-podium-entrance', 'look', 'entrance', 'Winners'' Podium', 'epic', null, 0, false),
  ('champions-belt-aura', 'look', 'aura', 'Champion''s Belt aura', 'legendary', null, 0, false),
  ('museum-piece-frame', 'look', 'frame', 'Museum Piece frame', 'legendary', null, 0, false),
  ('hall-of-fame-victory', 'look', 'victory', 'Hall of Fame', 'mythical', null, 0, false),
  ('packed-bag-frame', 'look', 'frame', 'Packed Bag frame', 'epic', null, 0, false),
  ('undisputed-frame', 'look', 'frame', 'Ringside frame', 'legendary', null, 0, false),
  ('eight-courts-frame', 'look', 'frame', 'Eight Courts frame', 'epic', null, 0, false),
  ('whole-crew-frame', 'look', 'frame', 'Whole Crew frame', 'legendary', null, 0, false),
  ('seven-bosses-frame', 'look', 'frame', 'Seven Bosses frame', 'legendary', null, 0, false),
  ('above-the-clouds-frame', 'look', 'frame', 'Cloud Nine frame', 'legendary', null, 0, false),
  ('storybook-frame', 'look', 'frame', 'Storybook frame', 'legendary', null, 0, false),
  ('plaza-mayor-frame', 'look', 'frame', 'Mayor''s Chain frame', 'legendary', null, 0, false),
  ('heart-of-the-party-frame', 'look', 'frame', 'Party Time frame', 'legendary', null, 0, false)
on conflict (id) do nothing;
-- items:end
-- It always asked for 8 champions; its words said "every fighter".
update public.arena_titles set description = 'Won against people with 8 different champions.'
 where name = 'Elemental Master' and description = 'Won a match with every fighter.';

-- ---------------------------------------------------------------- counting

-- Adds {name: number} to a player's counters, all in one way: 'add' sums,
-- 'most' keeps the highest, 'day' adds one on a day it hasn't counted yet.
create or replace function public.arena_add_counts(
  pid uuid, p_way text, p_counts jsonb, d date
) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_way not in ('add', 'most', 'day') then
    raise exception 'Counters: unknown way %', p_way;
  end if;
  insert into public.arena_player_counters as c (player_id, name, value, day)
  select pid, x.key, case when p_way = 'day' then 1 else x.value::bigint end, d
    from jsonb_each_text(coalesce(p_counts, '{}'::jsonb)) x
   where x.value::bigint > 0
   order by x.key
  on conflict (player_id, name) do update set
    value = case p_way
      when 'add' then c.value + excluded.value
      when 'most' then greatest(c.value, excluded.value)
      else c.value + case when excluded.day > c.day then 1 else 0 end
    end,
    day = greatest(c.day, excluded.day);
end; $$;

-- What one finished match adds for one of its players. `people` is a match
-- without bots; `fair`, a win that counts (three a day against one person).
create or replace function public.arena_match_counts(
  mp public.arena_match_players, m public.arena_matches, people boolean, fair boolean
) returns table(way text, name text, n bigint)
language sql stable set search_path = '' as $$
  with seats as (
    select x.v, coalesce((x.v->>'team')::integer, 0) = mp.team as mine,
      x.v->>'account' = mp.player_id::text as me
      from jsonb_array_elements(m.summary->'players') x(v)
  ), said as (
    select jsonb_array_length(m.summary->'rounds') as rounds,
      exists (select 1 from seats where not mine and v->>'account' is not null
               and v->>'character' = mp.character) as mirror,
      not exists (select 1 from jsonb_array_elements(m.summary->'rounds') r(v)
                   where r.v <> to_jsonb(mp.team)) as kept_all,
      jsonb_typeof(m.summary->'rounds'->0) = 'number'
        and jsonb_typeof(m.summary->'rounds'->1) = 'number'
        and m.summary->'rounds'->0 <> to_jsonb(mp.team)
        and m.summary->'rounds'->1 <> to_jsonb(mp.team) as lost_two
  ), won as (
    select mp.won and rounds > 0 and kept_all as flawless,
      mp.won and rounds >= 2 and coalesce(lost_two, false) as comeback, mirror from said
  )
  select c.way, c.name, c.n::bigint from won, lateral (values
    ('add', 'matches', 1, true),
    ('add', 'matches:' || m.mode, 1, true),
    ('add', 'matches-as:' || mp.character, 1, true),
    ('day', 'play-days', 1, true),
    ('add', 'wins', 1, mp.won),
    ('add', 'wins:' || m.mode, 1, mp.won),
    ('add', 'wins-on:' || m.arena, 1, mp.won),
    ('add', 'wins-as-on:' || mp.character || ':' || m.arena, 1, mp.won),
    ('add', 'ffa-wins-no-kos', 1, mp.won and m.mode = 'ffa' and mp.kos = 0),
    ('add', 'flawless', 1, flawless),
    ('add', 'comebacks', 1, comeback),
    ('add', 'bot-wins:' || (m.summary->>'bot'), 1, mp.won and not people),
    ('add', 'kos', mp.kos, true),
    ('most', 'kos-most', mp.kos, true),
    ('add', 'combos', mp.combos, true),
    ('most', 'combos-most', mp.combos, true),
    ('add', 'combos-as:' || mp.character, mp.combos, true),
    ('add', 'damage', mp.dealt, true),
    ('add', 'pvp-matches', 1, people),
    ('add', 'pvp-matches:' || m.mode, 1, people),
    ('add', 'pvp-wins', 1, fair),
    ('add', 'pvp-wins:' || m.mode, 1, fair),
    ('add', 'pvp-wins-as:' || mp.character, 1, fair),
    ('add', 'pvp-wins-on:' || m.arena, 1, fair),
    ('add', 'pvp-flawless', 1, fair and flawless),
    ('add', 'pvp-comebacks', 1, fair and comeback),
    ('add', 'mirror-wins', 1, fair and mirror),
    ('add', 'golden-wins', 1, fair and public.arena_golden_hour(m.played_at))
  ) c(way, name, n, counts)
  where c.counts and c.n > 0 and c.name ~ '^[a-z0-9-]{1,40}(:[a-z0-9-]{1,40}){0,2}$'
  -- How it was won, as the game server saw it (achievements/win-feats.ts):
  -- over people or a Hard bot.
  union all select 'add', 'wins-with:' || f.name, 1::bigint
    from seats, lateral jsonb_array_elements_text(coalesce(seats.v->'feats', '[]'::jsonb)) f(name)
   where seats.me and mp.won and (fair or (not people and m.summary->>'bot' = 'hard'))
     and f.name ~ '^[a-z0-9-]{1,40}$'
$$;

-- Counts one player's finished match. Called once for each row of
-- arena_match_players: by its trigger, and below for the past.
create or replace function public.arena_count_match(
  mp public.arena_match_players, m public.arena_matches
) returns void language plpgsql security definer set search_path = '' as $$
declare
  d date = (m.played_at at time zone 'America/Los_Angeles')::date;
  people boolean = not m.vs_bot;
  fair boolean = false;
  foes integer; known integer; fresh integer; met integer; streak bigint;
begin
  if people then
    with others as (
      select (x.v->>'account')::uuid as id,
             coalesce((x.v->>'team')::integer, 0) <> mp.team as foe
        from jsonb_array_elements(m.summary->'players') x(v)
       where x.v->>'account' is distinct from mp.player_id::text
    ), met_now as (
      insert into public.arena_match_pairs as p (player_id, rival, matches, day, wins)
      select mp.player_id, o.id, 1, d, case when mp.won and o.foe then 1 else 0 end
        from others o join public.arena_profiles pr on pr.id = o.id
      on conflict (player_id, rival) do update set
        matches = p.matches + 1,
        wins = excluded.wins + case when p.day >= excluded.day then p.wins else 0 end,
        day = greatest(p.day, excluded.day)
      returning p.rival, p.matches, p.wins
    )
    select (select count(*) from others where foe),
      count(*) filter (where o.foe),
      count(*) filter (where o.foe and w.wins <= 3),
      max(w.matches)
      into foes, known, fresh, met
      from met_now w join others o on o.id = w.rival;
    -- Somebody who has left the game since can't be told from a new rival.
    fair = mp.won and (fresh > 0 or foes > known);
    if fair then
      update public.arena_match_pairs p set together = p.together + 1
        from jsonb_array_elements(m.summary->'players') x(v)
       where p.player_id = mp.player_id and p.rival <> mp.player_id
         and p.rival = (x.v->>'account')::uuid
         and coalesce((x.v->>'team')::integer, 0) = mp.team;
    end if;
  end if;

  if people then
    -- A win past the day's three neither adds to a streak nor ends it.
    insert into public.arena_player_counters as c (player_id, name, value, day)
    values (mp.player_id, 'streak-now', case when fair then 1 else 0 end, d)
    on conflict (player_id, name) do update set
      value = case when fair then c.value + 1 when mp.won then c.value else 0 end,
      day = greatest(c.day, excluded.day)
    returning c.value into streak;
  end if;
  perform public.arena_add_counts(mp.player_id, x.way, jsonb_object_agg(x.name, x.n), d)
    from (select * from public.arena_match_counts(mp, m, people, fair)
          union all select 'most', 'streak-best', streak where people
          union all select 'most', 'same-person-most', met where met is not null) x
   group by x.way;
end; $$;

create or replace function public.arena_count_after_match() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m public.arena_matches;
begin
  select * into m from public.arena_matches where id = new.match_id;
  -- Two matches saved at once can share players in another order. Each takes
  -- its turn for all of them first, in one order, so neither waits for the
  -- other halfway. (A turn ends with the match's own transaction.)
  perform pg_advisory_xact_lock(t.turn) from (
    select distinct hashtextextended('achievements:' || (x.v->>'account'), 0) as turn
      from jsonb_array_elements(m.summary->'players') x(v)
     where x.v->>'account' is not null order by 1) t;
  perform public.arena_count_match(new, m);
  return new;
exception when others then
  -- A match is never lost for a medal's sake. The log names the match.
  raise warning 'Achievements: match % not counted: %', new.match_id, sqlerrm;
  return new;
end; $$;
create or replace trigger arena_achievements_after_match
  after insert on public.arena_match_players
  for each row execute function public.arena_count_after_match();

-- The most friends a player has had at once: one removed later takes no
-- medal away.
create or replace function public.arena_count_friends(pid uuid) returns void
language sql security definer set search_path = '' as $$
  select public.arena_add_counts(pid, 'most', jsonb_build_object('friends-most',
    (select count(*) from public.arena_friendships f where pid in (f.a, f.b))),
    public.arena_today())
$$;
create or replace function public.arena_count_after_friend() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.arena_count_friends(new.a);
  perform public.arena_count_friends(new.b);
  return new;
end; $$;
create or replace trigger arena_achievements_after_friend
  after insert on public.arena_friendships
  for each row execute function public.arena_count_after_friend();

-- Rivals of the day beaten: kept here too, as the row goes with the rival's
-- account.
create or replace function public.arena_count_after_rival() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.arena_add_counts(new.player_id, 'add', '{"rivals-beaten": 1}', new.day);
  return new;
end; $$;
create or replace trigger arena_achievements_after_rival
  after insert on public.arena_rivals_beaten
  for each row execute function public.arena_count_after_rival();

-- What was played before this file, counted once: its own receipt says so.
do $$
declare r record;
begin
  insert into public.arena_counted_deeds(id, day) values ('history', 'infinity')
  on conflict do nothing;
  if not found then return; end if;
  for r in select mp, m from public.arena_match_players mp
             join public.arena_matches m on m.id = mp.match_id
            order by m.played_at, m.id, mp.player_id loop
    perform public.arena_count_match(r.mp, r.m);
  end loop;
  perform public.arena_count_friends(p.id) from (
    select a as id from public.arena_friendships
    union select b from public.arena_friendships) p;
  perform public.arena_add_counts(b.player_id, 'add',
      jsonb_build_object('rivals-beaten', count(*)), max(b.day))
    from public.arena_rivals_beaten b group by b.player_id;
end; $$;

-- What only the game server knows when a fight ends (ultimates, healing,
-- minutes): {id, players: [{accountId, add: {name: n}, most: {name: n}}]}.
-- Once a receipt; a player who is gone or suspended is passed over.
create or replace function public.arena_count_deeds(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare d date = public.arena_today(); x jsonb; pid uuid;
begin
  if coalesce(p->>'id', '') = '' or jsonb_typeof(p->'players') is distinct from 'array'
     or jsonb_array_length(p->'players') > 8 then
    raise exception 'Deeds: bad receipt %', coalesce(left(p->>'id', 120), 'null');
  end if;
  if exists (select 1 from jsonb_array_elements(p->'players') e(v),
      lateral (select value from jsonb_each_text(coalesce(e.v->'add', '{}'::jsonb))
         union all select value from jsonb_each_text(coalesce(e.v->'most', '{}'::jsonb))) n
     where n.value !~ '^[0-9]{1,6}$') then
    raise exception 'Deeds: number out of bounds in receipt %', p->>'id';
  end if;
  -- A receipt is sent again within minutes, or never.
  delete from public.arena_counted_deeds where day < d - 7;
  insert into public.arena_counted_deeds(id, day) values ('deeds:' || (p->>'id'), d)
  on conflict do nothing;
  if not found then return; end if;
  for x in select e.v from jsonb_array_elements(p->'players') e(v) order by e.v->>'accountId' loop
    select id into pid from public.arena_profiles
     where id = (x->>'accountId')::uuid and not suspended;
    continue when not found;
    perform public.arena_add_counts(pid, 'add', x->'add', d);
    perform public.arena_add_counts(pid, 'most', x->'most', d);
  end loop;
end; $$;

-- ------------------------------------------------------------------- facts

-- Everything a goal can ask about a player, as names and numbers
-- (docs/achievements-server.md lists them). A name that comes twice counts
-- as its highest. None of them ever goes down.
create or replace function public.arena_player_facts(pid uuid)
returns table(name text, value bigint)
language sql stable security definer set search_path = '' as $$
  with raids as materialized (
    select r.id, r.boss, r.result = 'victory' as won, p.character, p.revives, p.pillars
      from public.arena_raid_players p join public.arena_raid_runs r on r.id = p.run_id
     where p.player_id = pid
  ), climbs as materialized (
    select r.id, p.character, r.blessings->pid::text as held
      from public.arena_spire_players p join public.arena_spire_runs r on r.id = p.run_id
     where p.player_id = pid
  ), party as materialized (
    select w.day, w.boss, w.floor, w.friends from public.arena_party_wins w where w.player_id = pid
  ), plaza as materialized (
    select * from public.arena_plaza_days z where z.player_id = pid
  ), held as materialized (
    select t.id, t.name from public.arena_player_titles h
      join public.arena_titles t on t.id = h.title_id where h.player_id = pid
  )
  select c.name, c.value from public.arena_player_counters c
   where c.player_id = pid and c.name <> 'streak-now'
  -- raids
  union all select 'raid-runs', count(*) from raids
  union all select 'raid-wins', count(*) from raids where won
  union all select 'raid-revives', sum(revives) from raids
  union all select 'raid-pillars', sum(pillars) from raids
  union all select 'raid-wins:' || boss, count(*) from raids where won group by boss
  union all select 'raid-wins-as:' || character, count(*) from raids where won group by character
  union all select 'raid-wins-of:' || boss || ':' || character, count(*)
    from raids where won group by boss, character
  union all select 'raid-trick:' || boss, sum(pillars) from raids group by boss
  union all select 'raid-one-champion', count(*) from raids where won
    and exists (select 1 from public.arena_raid_players o
                 where o.run_id = raids.id and o.player_id is distinct from pid)
    and not exists (select 1 from public.arena_raid_players o
                     where o.run_id = raids.id and o.character <> raids.character)
  union all select k.name || ':' || w.boss, 1
    from public.arena_raid_earned(pid) e
    join public.arena_raid_rewards w on w.id = e
    join (values ('stat', 'raid-job'), ('feat', 'raid-feat'), ('flawless', 'raid-no-downs'),
      ('solo', 'raid-solo'), ('speed', 'raid-fast')) k(kind, name) on k.kind = w.rule->>'kind'
   where w.boss is not null
  -- the Spire
  union all select 'spire-floor', max(highest_floor)
    from public.arena_spire_progress where player_id = pid
  union all select 'spire-runs', sum(attempts)
    from public.arena_spire_progress where player_id = pid
  union all select 'spire-weeks', public.arena_spire_weekly_weeks(pid)
  union all select 'spire-hard-weeks', count(*)
    from public.arena_spire_weekly_marks where player_id = pid
  union all select 'spire-champions', count(distinct character) from climbs
  union all select 'blessing:' || b.key, count(*)
    from climbs, lateral jsonb_each(climbs.held) b where b.value <> '0' group by b.key
  union all select 'blessing-pair:' || a.key || ':' || b.key, count(*)
    from climbs, lateral jsonb_each(climbs.held) a, lateral jsonb_each(climbs.held) b
   where a.key < b.key and a.value <> '0' and b.value <> '0' group by a.key, b.key
  -- the story
  union all select 'story-stages', count(*) from public.arena_story_stages where player_id = pid
  union all select 'story-stars', sum(length(replace(s.stars::integer::bit(8)::text, '0', '')))
    from public.arena_story_stages s where s.player_id = pid
  union all select 'story-encores', count(*)
    from public.arena_story_stages where player_id = pid and encore_at is not null
  union all select 'story-champions', count(distinct w.champion)
    from public.arena_story_stages s, unnest(s.won_as) w(champion) where s.player_id = pid
  union all select 'story:' || ref, 1 from public.arena_story_claims where player_id = pid
  -- the Plaza
  union all select 'fish-kinds', count(*) from public.arena_plaza_fish_book where player_id = pid
  union all select 'fish-caught', sum(caught) from public.arena_plaza_fish_book where player_id = pid
  union all select 'fish-most', max(caught) from public.arena_plaza_fish_book where player_id = pid
  -- Past the day's 30 a new fish enters the book uncounted: it was caught.
  union all select 'fish:' || fish, greatest(caught, 1)
    from public.arena_plaza_fish_book where player_id = pid
  union all select 'plaza-days', count(*) from plaza where cardinality(paid) > 0
  union all select 'plaza-quests', sum(cardinality(paid)) from plaza
  union all select 'plaza-gifts', sum(gifts_thrown) from plaza
  union all select 'plaza-thanks', sum(gift_thanks) from plaza
  union all select 'orbs', sum(orbs) from plaza
  union all select 'lucky-orbs', sum(lucky) from plaza
  union all select 'photo-days', count(*) from plaza where photo > 0
  union all select 'lap-days', count(*) from plaza where lap > 0
  union all select 'goal-days', count(*) from plaza where goal > 0
  union all select 'perfect-catches', count(*) from held where held.name = 'Steady Paws'
  -- with friends
  union all select 'honors', received from public.arena_honor_counts where player_id = pid
  union all select 'honors-given', count(*) from public.arena_honors where from_player = pid
  -- the same teammate: counted match wins, raids won and Spire climbs
  union all select 'wins-with-one', max(w.n) from (
    select t.mate, sum(t.n) as n from (
      select rival as mate, together as n from public.arena_match_pairs where player_id = pid
      union all select o.player_id, count(*) from raids
        join public.arena_raid_players o on o.run_id = raids.id
       where raids.won and o.player_id <> pid group by o.player_id
      union all select o.player_id, count(*) from climbs
        join public.arena_spire_players o on o.run_id = climbs.id
       where o.player_id <> pid group by o.player_id) t
     group by t.mate) w
  union all select 'party-days', count(distinct day) from party
  union all select 'party-friends', max(friends) from party
  union all select 'party-floor', max(floor) from party
  union all select 'party-boss:' || boss, count(*) from party where boss is not null group by boss
  -- the road
  union all select 'mission-days', count(*)
    from public.arena_mission_days where player_id = pid and bonus
  union all select 'daily-gifts', total from public.arena_daily_gifts where player_id = pid
  union all select 'level', public.arena_level_for(xp)
    from public.arena_player_xp where player_id = pid
  union all select 'titles', count(*) from held
  union all select 'twice-mythic', count(*) from held where held.name = 'Twice Mythic'
  union all select 'mastery:' || split_part(ref, ':', 2), count(*)
    from public.arena_coin_ledger where player_id = pid and reason = 'mastery'
   group by split_part(ref, ':', 2)
  -- Spark is 1: everybody starts at Sprout. The coin row, or for a tier
  -- reached before tiers paid, the title.
  union all select 'rank-tier', max(ref::integer) - 1
    from public.arena_coin_ledger where player_id = pid and reason = 'rank-tier' and ref ~ '^[0-9]$'
  union all select 'rank-tier', max(l.tier) - 1
    from held join public.arena_rank_ladder l on l.title_id = held.id
  union all select 'season-badges', count(*)
    from public.arena_season_badges where player_id = pid
  union all select 'cup-nights', count(*) from public.arena_cup_results where player_id = pid
  union all select 'cup-podiums', count(*)
    from public.arena_cup_results where player_id = pid and place <= 3
  union all select 'cup-wins', count(*)
    from public.arena_cup_results where player_id = pid and place = 1
  -- every part of the game tried
  union all select 'mode:match', 1 where exists (
    select 1 from public.arena_player_counters where player_id = pid and name = 'matches')
  union all select 'mode:raid', 1 where exists (select 1 from raids)
  union all select 'mode:spire', 1 where exists (
    select 1 from public.arena_spire_progress where player_id = pid)
  union all select 'mode:story', 1 where exists (
    select 1 from public.arena_story_stages where player_id = pid)
  union all select 'mode:plaza', 1 where exists (select 1 from plaza)
$$;

-- --------------------------------------------------------- how far, and pay

-- The catalogue, as the game server sends it with each call:
--   {metrics: {key: one of
--       {name}            that fact's number,
--       {kinds, least?}   how many facts start so and have `least` (1) or more,
--       {of, least?}      how many of these facts have,
--       {every}           1 when all of these facts are there},
--    medals: [{ref, metric, at, coins, titles, items}],
--    gifts:  [{ref, medals, cards, coins, titles, items}]}
-- A gift waits for a number of medals, for whole cards, or for both.
create or replace function public.arena_achievement_counts(pid uuid, p_metrics jsonb)
returns jsonb language sql stable security definer set search_path = '' as $$
  with facts as materialized (
    select f.name, max(f.value) as v from public.arena_player_facts(pid) f
     where f.value > 0 group by f.name
  )
  select coalesce(jsonb_object_agg(x.key, case
    when x.value ? 'name' then
      coalesce((select f.v from facts f where f.name = x.value->>'name'), 0)
    when x.value ? 'kinds' then
      (select count(*) from facts f where starts_with(f.name, x.value->>'kinds')
         and f.v >= coalesce((x.value->>'least')::bigint, 1))
    when x.value ? 'of' then
      (select count(*) from facts f where x.value->'of' ? f.name
         and f.v >= coalesce((x.value->>'least')::bigint, 1))
    when x.value ? 'every' then
      (select (count(*) = jsonb_array_length(x.value->'every'))::integer
         from facts f where x.value->'every' ? f.name)
    else 0 end), '{}'::jsonb)
  from jsonb_each(p_metrics) x
$$;

-- {counts, done, claimed, medals} of one player. What was claimed stays done,
-- whatever a later catalogue asks.
create or replace function public.arena_achievement_standing(pid uuid, p_catalogue jsonb)
returns jsonb language sql stable security definer set search_path = '' as $$
  with counted as materialized (
    select public.arena_achievement_counts(pid, p_catalogue->'metrics') as c
  ), claimed as materialized (
    select k.card || ':' || k.step as ref
      from public.arena_achievement_claims k where k.player_id = pid
  ), medals as materialized (
    select m.ref, split_part(m.ref, ':', 1) as card,
      m.ref in (select ref from claimed)
        or coalesce(m.at > 0 and (counted.c->>m.metric)::bigint >= m.at, false) as done
      from jsonb_to_recordset(p_catalogue->'medals') m(ref text, metric text, at bigint), counted
  ), gifts as materialized (
    select g.ref, g.ref in (select ref from claimed)
      or ((select count(*) from medals where done) >= coalesce(g.medals, 0)
        and not exists (
          select 1 from jsonb_array_elements_text(coalesce(g.cards, '[]'::jsonb)) need(card)
           where not coalesce((select bool_and(m.done) from medals m where m.card = need.card), false)
        )) as done
      from jsonb_to_recordset(p_catalogue->'gifts') g(ref text, medals integer, cards jsonb)
  ), goals as (
    select ref, done from medals union all select ref, done from gifts
  )
  select jsonb_build_object(
    'counts', (select c from counted),
    'done', coalesce((select jsonb_agg(ref) from goals where done), '[]'::jsonb),
    'claimed', coalesce((select jsonb_agg(g.ref) from goals g join claimed k on k.ref = g.ref), '[]'::jsonb),
    'medals', (select count(*) from medals where done))
$$;

create or replace function public.arena_achievements(p_player uuid, p_catalogue jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.arena_profiles where id = p_player and not suspended) then
    raise exception 'Login required' using errcode = '42501';
  end if;
  return public.arena_achievement_standing(p_player, p_catalogue);
end; $$;

-- Gives a claim's titles, and its items that are in the game. Returns the
-- items that aren't yet: the claim keeps those as owed.
create or replace function public.arena_achievement_give(pid uuid, p_titles jsonb, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare thing text; owed jsonb = '[]'::jsonb;
begin
  for thing in select jsonb_array_elements_text(p_titles) loop
    if not exists (select 1 from public.arena_titles t where t.name = thing and t.active) then
      raise exception 'no active title %', thing;
    end if;
    insert into public.arena_player_titles(player_id, title_id)
    select pid, t.id from public.arena_titles t where t.name = thing on conflict do nothing;
  end loop;
  for thing in select jsonb_array_elements_text(p_items) loop
    if not public.arena_achievement_own(pid, thing) then owed = owed || to_jsonb(thing); end if;
  end loop;
  return owed;
end; $$;

-- The item is the player's from now on; false when the game doesn't have it.
create or replace function public.arena_achievement_own(pid uuid, p_item text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.arena_pet_skins s where s.id = p_item) then
    insert into public.arena_pet_skins_owned(player_id, skin_id) values (pid, p_item)
    on conflict do nothing;
  elsif exists (select 1 from public.arena_shop_items i where i.id = p_item) then
    insert into public.arena_owned_items(player_id, item_id) values (pid, p_item)
    on conflict do nothing;
  else
    return false;
  end if;
  return true;
end; $$;

-- An item's art is in the game now: gives it to everyone whose claim is owed
-- it, and returns how many. Called by the migration that adds its row, in the
-- same transaction; safe to call again. The lock waits for claims under way,
-- and claims after it find the row.
create or replace function public.arena_achievement_open_item(p_item text)
returns integer language plpgsql security definer set search_path = '' as $$
declare k record; players integer = 0;
begin
  lock table public.arena_achievement_claims in share row exclusive mode;
  for k in update public.arena_achievement_claims
              set owed = owed - p_item, items = items || to_jsonb(p_item)
            where owed ? p_item returning player_id loop
    if not public.arena_achievement_own(k.player_id, p_item) then
      raise exception 'Achievements: % has no row yet', p_item;
    end if;
    players = players + 1;
  end loop;
  return players;
end; $$;

-- Claims refs in the order asked (null: everything that waits for the player,
-- found under the same lock), each once in a player's life:
-- {claims: [{ref, outcome, coins, titles, items, owed}], coins, balance, state}.
-- An item that isn't in the game yet is owed: in `owed`, not in `items`.
-- 'paid' now, 'already' (with what it gave then), 'not-yet', 'unknown' (not
-- in this catalogue) or 'unavailable' (its title isn't there: nothing is
-- recorded, so it can be claimed once it is).
create or replace function public.arena_claim_achievements(
  p_player uuid, p_refs text[], p_catalogue jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  state jsonb; r record; had public.arena_achievement_claims;
  owes jsonb; recorded boolean;
  outcome text; claims jsonb = '[]'::jsonb; total integer = 0;
  d date = public.arena_today();
begin
  if p_refs is not null and cardinality(p_refs) not between 1 and 400 then
    raise exception 'Achievements: 1 to 400 refs a claim';
  end if;
  -- Before any item is looked up: see arena_achievement_open_item.
  lock table public.arena_achievement_claims in row exclusive mode;
  -- One claim at a time a player: a second one waits here, then finds the
  -- first one's rows.
  perform 1 from public.arena_profiles
    where id = p_player and not suspended for no key update;
  if not found then raise exception 'Login required' using errcode = '42501'; end if;
  state = public.arena_achievement_standing(p_player, p_catalogue);
  if p_refs is null then
    select coalesce(array_agg(w.ref), '{}') into p_refs
      from jsonb_array_elements_text(state->'done') w(ref)
     where not state->'claimed' ? w.ref;
  end if;

  for r in
    select a.ref, split_part(a.ref, ':', 1) as card, split_part(a.ref, ':', 2) as step,
      g.ref is not null as known, coalesce(g.coins, 0) as coins,
      coalesce(g.titles, '[]'::jsonb) as titles, coalesce(g.items, '[]'::jsonb) as items
      from unnest(p_refs) with ordinality a(ref, n)
      left join jsonb_to_recordset((p_catalogue->'medals') || (p_catalogue->'gifts'))
        g(ref text, coins integer, titles jsonb, items jsonb) on g.ref = a.ref
     order by a.n
  loop
    had = null;
    if r.known then
      select * into had from public.arena_achievement_claims k
       where k.player_id = p_player and k.card = r.card and k.step = r.step;
    end if;
    if not r.known then outcome = 'unknown';
    elsif had.player_id is not null then outcome = 'already';
    elsif not (state->'done' ? r.ref) then outcome = 'not-yet';
    else
      begin
        owes = public.arena_achievement_give(p_player, r.titles, r.items);
        insert into public.arena_achievement_claims(player_id, card, step, coins, titles, items, owed)
        values (p_player, r.card, r.step, r.coins, r.titles,
          (select coalesce(jsonb_agg(i), '[]'::jsonb) from jsonb_array_elements(r.items) i
            where not owes @> i), owes)
        returning * into had;
        if r.coins > 0 and not public.arena_grant(p_player, r.coins, 'achievement', r.ref, d) then
          raise exception 'its coins were paid before';
        end if;
        outcome = 'paid';
        total = total + r.coins;
      exception when raise_exception or check_violation then
        raise warning 'Achievements: % can''t be given: %', r.ref, sqlerrm;
        outcome = 'unavailable';
      end;
    end if;
    -- Paid now or before: `had` is what the claim's row says it gave.
    recorded = outcome in ('paid', 'already');
    claims = claims || jsonb_build_object('ref', r.ref, 'outcome', outcome,
      'coins', case when recorded then had.coins else 0 end,
      'titles', case when recorded then had.titles else '[]'::jsonb end,
      'items', case when recorded then had.items else '[]'::jsonb end,
      'owed', case when recorded then had.owed else '[]'::jsonb end);
    if outcome = 'paid' then
      state = jsonb_set(state, '{claimed}', (state->'claimed') || to_jsonb(r.ref));
    end if;
  end loop;
  return jsonb_build_object('claims', claims, 'coins', total,
    'balance', coalesce((select balance from public.arena_wallets where player_id = p_player), 0),
    'state', state);
end; $$;

-- ------------------------------------------------------------------ rights

-- Only the game server calls these three; everything else is called by them
-- or by a trigger.
revoke all on function
  public.arena_add_counts(uuid, text, jsonb, date),
  public.arena_match_counts(public.arena_match_players, public.arena_matches, boolean, boolean),
  public.arena_count_match(public.arena_match_players, public.arena_matches),
  public.arena_count_after_match(), public.arena_count_friends(uuid),
  public.arena_count_after_friend(), public.arena_count_after_rival(),
  public.arena_player_facts(uuid), public.arena_achievement_counts(uuid, jsonb),
  public.arena_achievement_standing(uuid, jsonb),
  public.arena_achievement_give(uuid, jsonb, jsonb),
  public.arena_achievement_own(uuid, text), public.arena_achievement_open_item(text)
  from public, anon, authenticated, service_role;
revoke all on function
  public.arena_count_deeds(jsonb), public.arena_achievements(uuid, jsonb),
  public.arena_claim_achievements(uuid, text[], jsonb)
  from public, anon, authenticated;
grant execute on function
  public.arena_count_deeds(jsonb), public.arena_achievements(uuid, jsonb),
  public.arena_claim_achievements(uuid, text[], jsonb)
  to service_role;

commit;
notify pgrst, 'reload schema';
