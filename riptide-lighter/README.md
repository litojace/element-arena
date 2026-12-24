# Riptide Wave, lighter: approved by the lead, code on claude/skills-upgrade-b `a27720086`

Before is moves-2-0 `f4da058d6`, after is the three patches in `patches/` on top of it. Both filmed in the game with the same clock and dice, on Frostbite Lake.

- `real-size-high.jpg`, `real-size-low.jpg`: the phone's own pixels, the middle of the move and its end.
- `4x-high.jpg`, `4x-low.jpg`: the wall's near end, the lip's foam and the surge, the last of the wet floor, and the foot of a wave that rolls toward the camera.

Estimated paint per average frame of the move, ms (11.5 a million pixels, 39 a million pixels of edge across, 28 down; not times on a phone). Every second frame of 130, rolling to the right; two runs of each agree within 0.02.

| | Main `20cbd7ecf` | Before | After | Floor wet 0.5 s, not in the patches |
| --- | --- | --- | --- | --- |
| High | 9.26 | 15.44 (1.67x) | 14.05 (1.52x) | 13.65 (1.47x) |
| Low | 3.38 | 5.88 (1.74x) | 5.41 (1.60x) | 5.24 (1.55x) |
| High, without the shared flash (5.96) | 3.30 | 9.48 | 8.09 | 7.69 |
| Low, without the shared flash (2.08) | 1.30 | 3.80 | 3.33 | 3.16 |

`numbers/` has the second run of each, `tools/` what made them.

## Against main's dearest move

The dearest second (30 frames at 30 a second, every second one sampled), same estimate, ms a frame over the idle court (`tools/second.py`):

| | High | Low | High, without the shared flash | Low, without it |
| --- | --- | --- | --- | --- |
| Pyranda's ultimate, main | 54.4 | 21.9 | 25.5 | 9.6 |
| Riptide Wave, main | 33.2 | 11.9 | 7.5 | 3.0 |
| Riptide Wave, before | 41.1 | 15.1 | 20.1 | 8.1 |
| Riptide Wave, after | 40.0 | 14.9 | 17.3 | 7.1 |
