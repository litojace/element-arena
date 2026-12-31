-- Plaza daily quests: "Score a goal on the pitch" pays 30 shop coins, not 15
-- (owner, 25 Dec 2026: Orb Ball is a little harder now that four bots play it,
-- so raise its reward a little). Still once a Pacific day, and nothing for a
-- goal by itself. The other five are as they were, so a day pays 115, not 100
-- (docs/plaza-economy.md, "The goal quest, 25 Dec 2026").
-- Must match PLAZA_QUESTS in packages/shared/src/plaza.ts
-- (tests/integration/plaza-rewards.test.ts). Same signature, so create or
-- replace keeps it in place and the migration is safe to run again. A goal
-- already paid today stays paid at 15 (arena_plaza_days.paid).
create or replace function public.arena_plaza_quests() returns table(id text, needed integer, coins integer)
language sql immutable set search_path = public as $$
  values ('goal', 1, 30), ('lap', 1, 20), ('cheers', 15, 10), ('orbs', 10, 20), ('photo', 1, 5), ('fish', 10, 30)
$$;
revoke all on function public.arena_plaza_quests() from public, anon, authenticated, service_role;
