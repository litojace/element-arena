# Plaza painted: pictures for review (never merged)

Pictures for PR claude/plaza-painted, commit 2d762ee (code) on main 54b059d.
Everything here is taken from the real game in the visual harness
(scripts/plaza-look): the same camera spot on main and on the branch.

- `compare/compare-<view>-<size>.jpg`: BEFORE (main 54b059d) on the left,
  AFTER (the PR) on the right, same framing.
  - `wide-day-*`, `wide-night-*`, `stage-night-*`: the square and the
    stage at 667x375, 844x390, 852x393 (island) and 1440x900.
  - `area-*-844x390` and `area-*-1440x900`: close-ups of fountain, stage,
    photo spot, cafe, pitch, track, leaderboard, pond, board, gate and the
    map's north, west, east and south edges.
- `clip/plaza-walk-844x390.mp4`: an 11.5 s walk (square, track, stage,
  fountain), from the page's screencast frames at their true times.
  `clip/strip-{tl,tr,bl,br}.jpg`: the clip every 0.2 s, one quarter of
  the frame each (the strip check).
- `crops/NN-<what>.png`: small marks zoomed 2-4x, nearest-neighbour.
- `after-raw/painted-ground-whole-half-size.jpg`: the whole painted
  ground picture, half size, with no sprites or words.

Note: on main the townsfolk and the score differ from shot to shot (they
move); the layout is the same, except one pine moved below the right
goal at the owner's ask.

## Round 2 (PR @ 14d1d93; pine crop @ efafe21, the pine at x 2675): LEAD's review

- `round-2/compare/`: all 54 before/after sheets again: day, the stage and
  square at night at four sizes, every area by day at 844x390 and
  1440x900, and every area **by night** at 844x390 (`compare-night-*`).
- `round-2/crops/`:
  - `grade-round1-vs-now-844x390.png`: round 1 against now (brighter
    grade, baked shadows).
  - `moss-full-vs-half.png`: the square's joint moss at full strength
    (round 1) and at half (now).
  - `moved-pine-with-shadow.png`, `apple-tree-shadow.png`,
    `bench-shadow.png`, `lamp-shadow.png`, `boulder-shadow.png`: the
    baked shadows, zoomed 3-4x.

## Round 3 (PR @ 3267024): the cast shade fades at night

- `round-3/compare-night-pond-844x390.jpg`, `compare-night-pitch-844x390.jpg`,
  `compare-wide-night-844x390.jpg`: at midnight the trees' and masts' cast
  shade is gone; the contact shade where each meets the ground stays.
- `round-3/compare-wide-day-844x390.jpg`: by day, the cast shade at full.
- `round-3/night-pools-main-vs-pr-844x390.png`: the left lamp and the
  floodlight at 00:28, main (left) and the PR (right), cut from
  night-pitch. The pools are drawn live as on main (the night's light map
  cuts the same holes); measured, the lamp's pool is 2.35x (main) and
  2.44x (PR) as bright as the grass away from it.

## Final set for the owner (PR @ the night-lift commit; all 844x390, main 54b059d left)

`final/`: wide-day, wide-night, night-pitch, night-pond, area-pond (day),
wide-golden and golden-pond (17:31), the walk clip
`plaza-walk-844x390.mp4` (11.3 s, screencast frames at true time) and its
strips every 0.2 s per quarter (`strip-{tl,tr,bl,br}.jpg`).
