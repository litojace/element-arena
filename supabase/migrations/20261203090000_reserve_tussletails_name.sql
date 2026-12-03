-- The game is now called TussleTails (owner, 3 Dec 2026). Players can't take
-- its name, as they couldn't take "Element Arena" (migration 110, which keeps
-- refusing the old name too). packages/shared/src/name-filter.ts has the same
-- word, and tests/integration/name-filter.test.ts checks the two lists agree.
-- Safe to run again. No player name holds the word today (checked 3 Dec).
insert into public.arena_name_words(word, whole) values ('tussletails', false)
on conflict (word) do update set whole = excluded.whole;
