# The same fight on two builds

Replays one seeded fight on a phone's screen (965×434 at 2.81, an Android
browser) and says what a frame costs, so two builds can be set side by side.
Give each build its own worktree, `npm ci` and `VISUAL_PORT`, copy this
folder in, and run them in turns.

| Spec      | What it measures                                                                                                          | Reader            |
| --------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `pace`    | The battle's canvas, frame by frame on a stopped clock: draws, triangles, filled area by layer, paint time, our own step  | `read-pace.py`    |
| `page`    | The page round it, live: layers, the tiles the browser puts together each frame, paint and raster tasks, animations       | `read-page.py`    |
| `session` | What a session leaves behind: Plaza, Lobby, duel, duel, 2v2, Lobby; live WebGL contexts, texture and canvas memory, loops | `read-session.py` |
| `worn`    | What each aura, skin (`SKINS=`) and a pet add, both fighters standing still                                               | `read-worn.py`    |

```bash
LEVEL=low MODE=teams COURT=frostbite-lake WORN=all TAG=new PACE_OUT=out.jsonl \
  PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test \
  --config scripts/perf/battle-pace/playwright.config.ts pace
python3 scripts/perf/battle-pace/read-pace.py out.jsonl layers 20
```

`LEVEL` low, medium or high; `MODE` duel or teams; `WORN` none, aura, skin,
pet or all. Times come from a software renderer: compare them only within a
pair. Counts and areas hold on any machine.
