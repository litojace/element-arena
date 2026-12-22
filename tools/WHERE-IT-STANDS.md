# Game sounds (not champions' skills): where the work stands, 22 Dec, 8:25 AM PT

- **PR #1569** (`claude/game-sounds`, 949bbdb): based on `main`, holds #1562 too. Every sound in it was approved by the owner. Checked on one machine; waits for the hits' punch (A/B/C) and the coordinator's word for its full CI run.
- **`claude/court-hazard-sounds`** (b4564be): clips 24–29 are with the owner. Unit and integration all pass (8,166, 1 skipped). No PR until the owner says yes; merge `claude/game-sounds` in first.
- **`claude/match-moment-sounds`** (13e16ff, on top of the hazards): round ends, pick-ups, rites, pings, the raid's horn, the Spire's climb. Sheet, code, tests and scenes are written; its tests, typecheck and lint pass, the full suite has not run. PAUSED until the weekly limit resets or the coordinator says so. Nobody has heard it.
  Left: film `pickups`, `climb`, `escorts`, `busy` (`film.sh <scene>`), make the clips (TODAY, then NEW), look at their frames, send them to the coordinator; then docs/audio/game-sounds.md, CREDITS.md (sheet `match`) and the full checks.

The scripts here are the ones used to bake, render, measure and film; they expect a scratch folder `S` with worktrees `pr-tree` (the PR) and `today-tree` (the game before), and are not part of the game.

## If the owner picks C (the hits' punch): what to change in #1569

From the skills session, measured on 57baa42; apply only on the owner's yes.

- The thump: `tone(200, 62, 0.155, 0.002, 0.05)`, its first 61.8 ms, scaled to peak 1, added at each land clip's first sample, times: land-light-1..4 1.661, 1.260, 1.430, 1.515; land-heavy-1..4 1.642, 1.681, 1.843, 1.533. After the part's gain it peaks at -5.8 dBFS (light) and -3.8 (heavy).
- The clips must come down first (they would pass full scale): bring the eight land clips down and lower their `db` in the sheet by as much.
- Trap: `Sheet.once()` scales to peak and measures `db` again with the thump in it. Keep the `db` measured WITHOUT the thump, less what the clip came down.
- `levels.ts`: dealtHeavy -15 to -18. HEAVY_DAMAGE stays 15.
- Known drawback: with the lows counted, "taken" (-16.5) is no longer ahead of land-light (-15.8) and land-heavy (-13.4); through a phone's range it is. Raising "taken" goes to the owner first.
- Then send the skills session the commit: it measures it against approved and in 18 raids.

## Merge order (told by the comics session, 22 Dec): #1571, #1576, then #1562 with #1569

So #1569 merges main in after #1576 (the story's sounds load with their comic) and settles:

- `battle-renderer.ts`: keep all four waits (`tuned && heard && roars && voiced`) and both sets of words.
- `audio.ts`: `warmSounds` is gone; `this.game.want(ctx)`, only while `effects > 0`, is called in three places: after the Lobby's song in `warm()`, in `warm()` when the music is off (with a test), and where the effects are turned back on.
- `sheet-library.ts`, `load`: `DECODES.run(() => decode(decoder(context), bytes))` (`tests/unit/decode-line-rules.test.ts` fails without it).
- Measure a first match started right after launch: the sheets now wait behind the songs in that line. Run match-nothing-loads.spec.ts.
- Then ask session_01DkYiJssAsxk7Q9wFahp9KZ to look it over.
