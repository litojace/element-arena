# The same fight on two builds

Replays one seeded fight on a phone's screen (965×434 at 2.81, an Android
browser) and says what a frame costs, so two builds can be set side by side.
Give each build its own worktree and `npm ci`, copy in this folder with
`tests/visual/replayed-fight.ts`, `paused-clock.ts` and `frame-cost.ts`, and
let `matrix.sh` run them in turns with nothing else on the machine. What came out
of it: docs/network-performance.md, "The same fight on two builds" and "2.0's
battles against main's".

```bash
SAVE="git -C data commit -qam wip" ROUNDS=3 SPECS=live \
  scripts/perf/battle-pace/matrix.sh ../main . out.jsonl
python3 scripts/perf/battle-pace/read-matrix.py out.jsonl
```

| Spec      | What it measures                                                                                                          | Reader            |
| --------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `pace`    | The battle's canvas, frame by frame on a stopped clock: draws, triangles, filled area by layer, paint time, our own step  | `read-pace.py`    |
| `live`    | The fight on the real clock: frames a second, script, styles, layout, each browser thread's share (Linux)                 | `read-matrix.py`  |
| `profile` | Which functions, and which moves, a frame's script goes to                                                                | `read-matrix.py`  |
| `page`    | The page round it, live: layers, the tiles the browser puts together each frame, paint and raster tasks, animations       | `read-page.py`    |
| `session` | What a session leaves behind: Plaza, Lobby, duel, duel, 2v2, Lobby; live WebGL contexts, texture and canvas memory, loops | `read-session.py` |
| `cpu`     | Each browser thread's share of a core in a live fight, the sound's too (Linux)                                            | `read-cpu.py`     |
| `worn`    | What each aura, skin (`SKINS=`) and a pet add, both fighters standing still                                               | `read-worn.py`    |

```bash
LEVEL=low MODE=teams COURT=frostbite-lake WORN=all TAG=new PACE_OUT=out.jsonl \
  PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test \
  --config scripts/perf/battle-pace/playwright.config.ts pace
python3 scripts/perf/battle-pace/read-pace.py out.jsonl layers 20
```

**Read before trusting a difference:** every run records the fight's
fingerprint (`fought`), and `read-matrix.py` says whether both builds played
the same one. Run a case at least three times: single live runs of one build
swing by about 10%. `live` holds the graphics level, since Auto leaves Medium within
seconds on a slow machine, not at the same moment on both builds. The fight
opens in a countdown until its effects are rehearsed, as a match does.

`LEVEL` low, medium or high; `MODE` duel, teams, ffa or raid (`BOSS`); `WORN` none, aura,
skin, pet or all; `DOWN=1,3` has the
second and fourth fighter knocked out from the start; the rest is in
`settings.ts`. `TAG` is `old` or `new` for
the readers that pair two builds. Times come from a software renderer: compare them only within a
pair. Counts and areas hold on any machine.
