# All the new sounds: where the work stands, 22 Dec, 12:50 PM PT

- **PR #1595** (`claude/for-1-1-sounds`, 4475f42) is the one PR for every new sound. It takes the place of #1562, #1569, #1579 and #1590, and adds the other 15 champions (`claude/skill-sounds-v2`, 2be5895, squashed: its history holds videos).
- It waits for the coordinating session's word: `main` is on hold until the 1.1 build is in. No full run before that.
- Then: merge `main` with the skill effects in it. In `battle/arena-scene.ts` (your own cast, predicted) keep BOTH the effect's line and the sound's, with a test for each. In `main.ts` keep `notePointerDown()` beside `wireTapSound` (`knockout-pause.spec.ts` holds it). Rerun unit, integration, build, `match-nothing-loads`, `battle-performance`. Then one full run.
- After the merge: close #1562, #1569, #1579 and #1590, each with a line pointing to #1595.
- Clip 35, one whole match with menus and songs, goes to the owner first. How it was made: `35-data/whole.sh`.

The scripts here are the ones used to bake, render, measure and film; they expect a scratch folder `S` with worktrees and are not part of the game.
