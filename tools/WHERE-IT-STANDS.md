# Game sounds (not champions' skills): where the work stands, 22 Dec, 8:25 AM PT

- **PR #1569** (`claude/game-sounds`, 949bbdb): based on `main`, holds #1562 too. Every sound in it was approved by the owner. Checked on one machine; waits for the hits' punch (A/B/C) and the coordinator's word for its full CI run.
- **`claude/court-hazard-sounds`** (b4564be): clips 24–29 are with the owner. Unit and integration all pass (8,166, 1 skipped). No PR until the owner says yes; merge `claude/game-sounds` in first.
- **`claude/match-moment-sounds`** (13e16ff, on top of the hazards): round ends, pick-ups, rites, pings, the raid's horn, the Spire's climb. Sheet, code, tests and scenes are written; its tests, typecheck and lint pass, the full suite has not run. PAUSED until the weekly limit resets or the coordinator says so. Nobody has heard it.
  Left: film `pickups`, `climb`, `escorts`, `busy` (`film.sh <scene>`), make the clips (TODAY, then NEW), look at their frames, send them to the coordinator; then docs/audio/game-sounds.md, CREDITS.md (sheet `match`) and the full checks.

The scripts here are the ones used to bake, render, measure and film; they expect a scratch folder `S` with worktrees `pr-tree` (the PR) and `today-tree` (the game before), and are not part of the game.
