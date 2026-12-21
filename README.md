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
