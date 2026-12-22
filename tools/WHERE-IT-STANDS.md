# Game sounds (not champions' skills): where the work stands, 22 Dec, 10:50 AM PT

- **PR #1569** (`claude/game-sounds`, 0832f9a): option C and #1576 (11b80e8) are in. Merge order #1571, #1576, #1569. Before its full run: merge main again (with #1571 and #1576 on it; `WARM_ORDER` becomes `warmOrder()` in audio.ts).
- **PR #1579** (`claude/court-hazard-sounds`, 56ff8ee): the approved hazards, stacked on #1569; retarget to main after it.
- **`claude/match-moment-sounds`** (13e16ff, on top of the hazards): round ends, pick-ups, rites, pings, the raid's horn, the Spire's climb. Sheet, code, tests and scenes are written; its tests, typecheck and lint pass, the full suite has not run. PAUSED until the weekly limit resets or the coordinator says so. Nobody has heard it.
  Left: film `pickups`, `climb`, `escorts`, `busy` (`film.sh <scene>`), make the clips (TODAY, then NEW), look at their frames, send them to the coordinator; then docs/audio/game-sounds.md, CREDITS.md (sheet `match`) and the full checks.

The scripts here are the ones used to bake, render, measure and film; they expect a scratch folder `S` with worktrees `pr-tree` (the PR) and `today-tree` (the game before), and are not part of the game.

## Merge order (told by the comics session, 22 Dec): #1571, #1576, then #1562 with #1569

Done in d57a89d, kept for the next merge:

- `battle-renderer.ts`: keep all four waits (`tuned && heard && roars && voiced`) and both sets of words.
- `audio.ts`: `warmSounds` is gone; `this.game.want(ctx)`, only while `effects > 0`, is called in three places: after the Lobby's song in `warm()`, in `warm()` when the music is off (with a test), and where the effects are turned back on.
- `sheet-library.ts`, `load`: `DECODES.run(() => decode(decoder(context), bytes))` (`tests/unit/decode-line-rules.test.ts` fails without it).
- Measure a first match started right after launch: the sheets now wait behind the songs in that line. Run match-nothing-loads.spec.ts.
- Then ask session_01DkYiJssAsxk7Q9wFahp9KZ to look it over.
