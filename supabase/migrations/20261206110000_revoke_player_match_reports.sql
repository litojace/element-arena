-- Match reports come from the game server only, step 2 (step 1:
-- 20261206100000). Safe to run again.
--
-- The game server now reports through arena_report_match_for with the
-- service role, so signed-in players lose arena_report_match. The function
-- stays (a database function the service role may still call), but no
-- player's token reaches it.
begin;

revoke execute on function public.arena_report_match(text, jsonb) from public, anon, authenticated;

commit;
