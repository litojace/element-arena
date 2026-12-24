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

## Follow-ups, 23 Dec

`follow-ups-before-after.webp`: two moments of each, before and after, at real size and 4x.

On claude/moves-2-0 itself, for every body:

- Kraken Grasp's dusk comes in softly from its straight sides, no longer cutting across
  the caster. The floor it takes from, its round edge and the ink are unchanged.
- The light in a caster's hand goes while the hand is in a shell or under a mound.

In `landmarks-2-0.patch`, with the 2.0 bodies:

- Astrabun's small mallet fades out of its paw (0.1 s) while the big one swings, and back
  in after (`animation/held-mallet.ts`). An arm drawn with a mallet gets a second texture
  without it, made with the others behind the loading screen. A costume that holds
  something else keeps it: only a held piece whose drawing marks a head
  (`data-held="head"`) is a mallet.
- The big mallet starts in the paw (it left a gap of 3 px the small one used to hide).
- Seen from behind, the big mallet is swung from the paw that held the small one
  (`astrabun-from-behind.webp`). By the end of a basic attack the swing has gone round to
  her right, so the handle passes in front of her and shows on that side.
- Alma Mexicana's ribbons are marked as part of its mallet (`skins/modern-mex.ts`), so they
  go with it. The two `rig-bounds` input files follow that mark; the crops are the same.
- Tidefin's two drops leave the paw in Stars & Stripes, which has no blade
  (`skins` in `fx-bits/landmarks.ts`). Seen from behind, that paw is behind its tail, and so
  are the drops.

## The patch, 24 Dec

Take `landmarks-2-0.patch` from this commit or later. The ones before it (b43ea90eb,
28a2581b3, 7c188e26e) lacked the first part of the new points in `fx-bits/landmarks.ts` and
did not apply to the two branches. This one was applied with `git apply` to a clean merge
of claude/champions-2-0 a03d94cbc and claude/moves-2-0 8b5235bc7.
