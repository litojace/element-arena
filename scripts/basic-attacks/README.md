# How loud a basic attack is

A basic attack comes twice a second from up to six fighters, so it is the
quietest of a champion's moves. This folder measures that, and shows Cinder
Snap where it hurts: in a crowd.

`PW_CHROMIUM` as in CLAUDE.md, "Running tests quickly". `C` below is
`npx playwright test --config scripts/basic-attacks/playwright.config.ts --trace off`.

1. **Measure.** `DSF=1 OUT=/tmp/loud $C loudness`, then
   `python3 scripts/basic-attacks/table.py /tmp/loud/loudness-*.json`. Every
   champion casts once from the same spot of the same match at the same
   target, on a light and a dark court; each frame is painted with the effects
   and without, and only the difference counts. `CHAMPIONS`, `COURTS` and
   `MOVES=0,1,2,3` (skills, ultimate) choose what.
2. **Record a crowd.** `npx tsx scripts/basic-attacks/record.ts /tmp/fights 50`
   plays Hard bots and keeps the moment two Cindrakes hit together in the
   thickest crowd.
3. **Film it.** `FIGHTS_IN=/tmp/fights OUT=/tmp/film PARTS=2 $C film`, and
   `$C closeup` for one cast from near.

What the columns say: **covers**, thousandths of the screen changed at a glance;
**brightness** and **color**, how far those pixels change (0–100); **pieces**,
separate shapes at the busiest moment; **edges**, px of new hard edges; **stays**,
how long it is above a twentieth of its peak; **peak** and **whole cast**, all
the change in the fullest frame, and summed over the cast in seconds.

`DRAWING=a` serves `cinder-snap-a.ts` in place of the game's drawing. After
editing a drawing, restart the harness server: it can serve the old one.
