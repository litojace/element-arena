-- Levels 60 to 100 ask for a quarter more XP (owner, 1 Jan 2027, with 2.0).
-- Safe to run again.
--  * Steps 1→2 to 59→60 stay as they are (Lv 60 is still 61,550 XP). Each step
--    from 60→61 to 99→100 is migration 035's times 1.25, rounded to 50, the
--    same as xpToNextLevel in packages/shared/src/journey.ts
--    (tests/integration/level-curve.test.ts holds the two equal). Lv 100 is
--    524,250 XP (431,625 before). arena_level_threshold and arena_level_for
--    read these steps, so they follow.
--  * What each level pays is unchanged, and nothing is paid here.
--  * Nobody loses a level or progress. A player already past the start of
--    Lv 60 keeps their level and the same share of the way to the next one:
--    their XP total moves to that spot on the new curve (1,150 of 4,600 at
--    Lv 60 becomes 1,437 of 5,750). XP past Lv 100 is kept in full. No ledger
--    row is added and no level is crossed, so nothing is paid twice. Everyone
--    up to 61,550 XP (every player on 1 Jan 2027) keeps the exact total.
--    Run again, both curves are the same one, so no total moves.
begin;

-- No XP is saved between reading the old curve and moving to the new one.
lock table public.arena_player_xp in share row exclusive mode;

create temp table level_curve_before on commit drop as
select l as level,
       public.arena_level_threshold(l) as total,
       (public.arena_level_steps())[l] as step -- null at Lv 100
  from generate_series(1, 100) l;

-- XP from each level to the next, Lv 1→2 … Lv 99→100.
create or replace function public.arena_level_steps() returns integer[]
language sql immutable set search_path = '' as $$
  select array[
    100,125,150,175,200,225,250,275,300,325,
    350,375,400,425,450,475,500,525,550,575,
    600,625,650,675,700,725,750,775,800,825,
    850,875,900,925,950,975,1000,1025,1050,1075,
    1100,1125,1150,1175,1200,1225,1250,1275,1300,1450,
    1650,1900,2200,2500,2800,3150,3500,3850,4250,5750,
    6250,6800,7300,7800,8400,8950,9500,10050,10700,11350,
    11450,11550,11650,11700,11800,11900,12000,12100,12200,12300,
    12400,12450,12550,12650,12750,12850,12950,13050,13150,13200,
    13300,13400,13500,13600,13700,13800,13900,13950,14050
  ]::integer[]
$$;
revoke all on function public.arena_level_steps() from public, anon, authenticated, service_role;

-- The same level, and the same share of the way to the next, on the new curve.
with moved as (
  select x.player_id,
         least(2000000000, public.arena_level_threshold(b.level) + case
           when b.step is null then x.xp - b.total
           else (x.xp - b.total) * (public.arena_level_steps())[b.level] / b.step
         end) as xp
    from public.arena_player_xp x
    join level_curve_before b
      on x.xp >= b.total and (b.step is null or x.xp < b.total + b.step)
)
update public.arena_player_xp x
   set xp = moved.xp
  from moved
 where moved.player_id = x.player_id and moved.xp <> x.xp;

commit;

select public.arena_level_threshold(60) = 61550 as level_60_unchanged,
       public.arena_level_threshold(100) = 524250 as level_100_moved;
