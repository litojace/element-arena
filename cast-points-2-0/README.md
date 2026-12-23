# Where each move leaves the 2.0 bodies

All 18 champions, five moves each, seen from the side, behind and in front, on the
2.0 bodies (claude/champions-2-0 at 0d4bd37fa) with claude/moves-2-0 at c33b068ae and
`landmarks-2-0.patch`. In each sheet a row is a move (basic, skills 1 to 3, ultimate);
frames 2, 6 and 12 after the cast. Astrabun has its own before and after.

`landmarks-2-0.patch` ships with the champion art, not before it: today's bodies keep
today's points. It applies to a tree holding both branches and changes
`fx-bits/landmarks.ts` (the new points), `animation/part-point.ts` and
`animation/rig.ts` (a point for an arm drawn again to be raised) and
`tests/visual/landmarks.spec.ts`, which now holds an arm's point to that arm, at rest
and raised, and no longer passes when it lies on the belly behind it. The spec's
`showCast("polished")` line goes once the 2.0 bodies are the game's own.
