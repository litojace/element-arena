# Game sounds (not champions' skills): where the work stands, 22 Dec, 1 PM PT

- **PR #1569** (`claude/game-sounds`, 4999c03): main with #1571, and #1576 (100262f), are in. Waits for the coordinator's word that #1576 is on main: merge main, then its full run.
- **PR #1579** (`claude/court-hazard-sounds`, c0608c8): the approved hazards, stacked on #1569; retarget to main after it.
- **`claude/match-moment-sounds`** (d771474), a PR on top of #1579: clips 30 to 33 approved by the owner. Clip 34 (a drawn round, a ping, the enrage horn, a puzzle's step, Orb Rush's gems) is not: those five don't merge before the owner's yes.

The scripts here are the ones used to bake, render, measure and film; they expect a scratch folder `S` with worktrees `pr-tree` (the PR) and `today-tree` (the game before), and are not part of the game.

## Merge order (told by the comics session, 22 Dec): #1571, #1576, then #1562 with #1569

Done in d57a89d, kept for the next merge:

- `battle-renderer.ts`: keep all four waits (`tuned && heard && roars && voiced`) and both sets of words.
- `audio.ts`: `warmSounds` is gone; `this.game.want(ctx)`, only while `effects > 0`, is called in three places: after the Lobby's song in `warm()`, in `warm()` when the music is off (with a test), and where the effects are turned back on.
- `sheet-library.ts`, `load`: `DECODES.run(() => decode(decoder(context), bytes))` (`tests/unit/decode-line-rules.test.ts` fails without it).
- Measure a first match started right after launch: the sheets now wait behind the songs in that line. Run match-nothing-loads.spec.ts.
- Then ask session_01DkYiJssAsxk7Q9wFahp9KZ to look it over.
