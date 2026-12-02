-- Play of the day on the Plaza's LED wall (owner, 1 Dec 2026: "làm luôn
-- những việc tiếp theo"; the PvP proposal's "pha hay nhất ngày"). Safe to
-- run again.
--
-- The game server asks, every few minutes while people are on the Plaza,
-- for the best showing in a match against people over the last 24 hours:
-- the most KOs (then the most damage, then the earliest). With none that
-- day, the last 7 days' best instead, shown as the play of the week ('span':
-- in the 28 days before this, a day held a KO about a quarter of the time,
-- a week about nine tenths). Only matches every player confirmed and with
-- no bots in them (arena_matches.vs_bot false), and a player who isn't
-- suspended. The wall shows their name, fighter, KOs and the mode:
-- reputation, no coins. Nothing when no one has a KO all week.
begin;

create or replace function public.arena_play_of_day() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
      'name', p.display_name,
      'character', mp.character,
      'kos', mp.kos,
      'dealt', mp.dealt,
      'mode', m.mode,
      'at', m.played_at,
      'span', case when m.played_at > now() - interval '24 hours'
                   then 'day' else 'week' end)
    from public.arena_matches m
    join public.arena_match_players mp on mp.match_id = m.id
    join public.arena_profiles p on p.id = mp.player_id and not p.suspended
   where not m.vs_bot
     and m.played_at > now() - interval '7 days'
     and mp.kos > 0
   order by m.played_at > now() - interval '24 hours' desc,
            mp.kos desc, mp.dealt desc, m.played_at asc
   limit 1
$$;
revoke all on function public.arena_play_of_day() from public, anon, authenticated;
grant execute on function public.arena_play_of_day() to service_role;

commit;
notify pgrst, 'reload schema';
