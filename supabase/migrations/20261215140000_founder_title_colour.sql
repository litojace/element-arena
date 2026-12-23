-- The Founder title in the Founder colour (the owner's pick of 15 Dec 2026,
-- docs/founder/): indigo #8c9bff, --founder in the client's tokens. The row
-- came in 20261215120000_founder_pack.sql with the UI gold, which means
-- "what to press, and coins" (CLAUDE.md, colour rules). Safe to run again.
update public.arena_titles
   set color = '#8c9bff'
 where name = 'Founder'
   and color is distinct from '#8c9bff';
