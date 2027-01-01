# How loud a basic attack is

A basic attack comes twice a second from up to six fighters, so it is the
quietest of a champion's moves, yet seen at a glance in a crowd. This measures
the first half; look at the second in a fight.

`PW_CHROMIUM` as in CLAUDE.md, "Running tests quickly".

```bash
DSF=1 OUT=/tmp/loud npx playwright test --config scripts/basic-attacks/playwright.config.ts --trace off
python3 scripts/basic-attacks/table.py /tmp/loud/loudness-*.json
```

Every champion casts once from the same spot of the same match at the same
target, on a light and a dark court. Each frame is painted with the effects and
without, and only the difference counts. `CHAMPIONS=cindrake`, `COURTS` and
`MOVES=0,1,2,3` (skills, ultimate) choose what.

What the columns say: **covers**, thousandths of the screen changed at a glance;
**brightness** and **color**, how far those pixels change (0–100); **pieces**,
separate shapes at the busiest moment; **edges**, px of new hard edges; **stays**,
how long it is above a twentieth of its peak; **peak** and **whole cast**, all
the change in the fullest frame, and summed over the cast in seconds.

31 Dec 2026: the middle of the 18 is 0.22 over the whole cast. Cinder Snap went
from 2.02 (the loudest) to 0.82; a first try at 0.19 was lost in a crowd. The
loudest since is Rump Bump, 1.42.
