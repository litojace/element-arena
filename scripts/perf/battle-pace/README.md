# The same fight on two builds

Replays one seeded fight on a phone's screen (965×434 at 2.81, an Android
browser) and says what a frame costs, so two builds can be set side by side.
Give each build its own worktree, `npm ci` and `VISUAL_PORT`, copy in this
folder with `tests/visual/replayed-fight.ts`, `paused-clock.ts` and
`frame-cost.ts`, and run them in turns. What came out of it: docs/network-performance.md, "The same
fight on two builds".

| Spec      | What it measures                                                                                                          | Reader            |
| --------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `pace`    | The battle's canvas, frame by frame on a stopped clock: draws, triangles, filled area by layer, paint time, our own step  | `read-pace.py`    |
| `page`    | The page round it, live: layers, the tiles the browser puts together each frame, paint and raster tasks, animations       | `read-page.py`    |
| `session` | What a session leaves behind: Plaza, Lobby, duel, duel, 2v2, Lobby; live WebGL contexts, texture and canvas memory, loops | `read-session.py` |
| `cpu`     | Each browser thread's share of a core in a live fight, the sound's too (Linux)                                            | `read-cpu.py`     |
| `worn`    | What each aura, skin (`SKINS=`) and a pet add, both fighters standing still                                               | `read-worn.py`    |
| `shapes`  | Which drawing code each triangle of the shapes comes from, by function and file (`read-shapes.py out.jsonl 20 2`)         | `read-shapes.py`  |

```bash
LEVEL=low MODE=teams COURT=frostbite-lake WORN=all TAG=new PACE_OUT=out.jsonl \
  PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test \
  --config scripts/perf/battle-pace/playwright.config.ts pace
python3 scripts/perf/battle-pace/read-pace.py out.jsonl layers 20
```

`LEVEL` low, medium or high; `MODE` duel, teams or ffa; `WORN` none, aura,
skin, pet or all; `DOWN=1,3` has the
second and fourth fighter knocked out from the start; the rest is in
`settings.ts`. `TAG` is `old` or `new` for
the readers that pair two builds. Times come from a software renderer: compare them only within a
pair. Counts and areas hold on any machine.

A `shapes` row also holds `shapes` (by caller and kind: how many, their
triangles, the most in one) and `pictures` (the triangles of all that is not
a layer of shapes). It stops if its parts don't add up to the whole frame.

In this fight every ultimate is always ready and each fighter casts every two
seconds, more than people do: what `shapes` says of a skill or of the "ready"
rings is a heavy moment, not a match's average.
