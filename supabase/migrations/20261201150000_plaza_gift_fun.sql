-- Gift boxes worth tossing and chasing (owner, 1 Dec 2026). PLAZA_GIFT in
-- packages/shared/src/plaza.ts must match:
--   Thanks: when someone else catches an orb from your box, the game server
--     records kind 'thanks' for you. Every PLAZA_GIFT.thanksEvery orbs pay
--     PLAZA_GIFT.thanksCoins, at most PLAZA_GIFT.thanksCoinsDaily a Pacific
--     day (arena_plaza_days.gift_thanks keeps counting past it: it is also
--     how many of your orbs others caught, to measure the boxes).
--   Lucky coin: a box can hold one lucky orb (the orb record's 'lucky');
--     its catcher gets PLAZA_GIFT.luckyCoins, at most PLAZA_GIFT.luckyDaily
--     a day (arena_plaza_days.lucky), each orb once.
--   Orb Shower: catching all ORB_SHOWER.perShower orbs that count in one
--     shower (the orb record's 'shower') earns a gift box, at most
--     PLAZA_GIFT.showerDaily a day (arena_plaza_days.shower_gifts).
-- A game server still on the old code during the deploy sends none of these:
-- nothing changes for its players until the new server is up.
--
-- Safe to run again: add column if not exists, and create or replace with
-- the same signatures (arena_plaza_gifts_left and arena_plaza_state as in
-- 20261123120000_plaza_gifts.sql, arena_plaza_record as in
-- 20261125060000_plaza_lap_run.sql, each with these parts added).
begin;

alter table public.arena_plaza_days add column if not exists gift_thanks integer not null default 0;
alter table public.arena_plaza_days add column if not exists lucky integer not null default 0;
alter table public.arena_plaza_days add column if not exists shower_gifts integer not null default 0;

create or replace function public.arena_plaza_gifts_left(t public.arena_plaza_days) returns integer
language sql stable set search_path = public as $$
  select greatest(0, 3
    + coalesce(cardinality((select array_agg(x) from unnest(coalesce($1.paid, '{}')) x
        where x in (select id from public.arena_plaza_quests()))), 0)
    + least(3, coalesce($1.gifts, 0))
    + least(2, coalesce($1.shower_gifts, 0))
    - coalesce($1.gifts_thrown, 0))
$$;
revoke all on function public.arena_plaza_gifts_left(public.arena_plaza_days) from public, anon, authenticated;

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
    'fishBook', coalesce((select jsonb_object_agg(b.fish, b.caught) from public.arena_plaza_fish_book b
      where b.player_id = pid), '{}'::jsonb),
    'gifts', public.arena_plaza_gifts_left(t),
    'giftThanks', coalesce(t.gift_thanks, 0),
    'lucky', coalesce(t.lucky, 0),
    'showerGifts', coalesce(t.shower_gifts, 0),
    'fishTitle', exists (select 1 from public.arena_player_titles pt
      join public.arena_titles ti on ti.id = pt.title_id where pt.player_id = pid and ti.name = 'Master Angler'),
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
  first_coins integer; book_size integer; lap_run integer;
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
    -- ref: the fish's id (PLAZA_FISH). At most 30 catches count a day.
    if v_ref is null or v_ref !~ '^[a-z][a-z0-9-]{1,31}$' then raise exception 'Bad fish'; end if;
    if t.fish < 30 then
      update public.arena_plaza_days set fish = fish + 1 where player_id = pid and day = d;
      insert into public.arena_plaza_fish_book(player_id, fish, caught, first_day) values (pid, v_ref, 1, d)
      on conflict (player_id, fish) do update set caught = public.arena_plaza_fish_book.caught + 1;
    else
      insert into public.arena_plaza_fish_book(player_id, fish, caught, first_day) values (pid, v_ref, 0, d)
      on conflict do nothing;
    end if;
    -- A Rare or Legendary catch earns a gift box (at most 3 a day).
    if coalesce((p->>'gift')::boolean, false) then
      update public.arena_plaza_days set gifts = least(3, gifts + 1) where player_id = pid and day = d;
    end if;
    -- A first catch of this fish pays once (the ledger is unique per ref).
    first_coins = least(50, greatest(0, coalesce((p->>'coins')::integer, 0)));
    if first_coins > 0 then
      perform public.arena_grant(pid, first_coins, 'plaza-fish-first', v_ref, d);
    end if;
    -- Every fish in the book: the title (a book of at least 8, so a bad
    -- size can't hand it out).
    book_size = coalesce((p->>'bookSize')::integer, 0);
    if book_size >= 8
       and (select count(*) from public.arena_plaza_fish_book b where b.player_id = pid) >= book_size then
      insert into public.arena_player_titles(player_id, title_id)
      select pid, ti.id from public.arena_titles ti where ti.name = 'Master Angler' on conflict do nothing;
    end if;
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
  return public.arena_plaza_state(pid);
end; $$;
revoke all on function public.arena_plaza_record(jsonb) from public, anon, authenticated;
grant execute on function public.arena_plaza_record(jsonb) to service_role;

commit;
