# Plan: what lies on the palm stays upright

Working notes for the PR after #2159 (2.0). Not started: it waits for #2159 to be
in and for 8:00 PM PT on 31 Dec.

Account 2 agreed (31 Dec, through the lead) to edits in three `plaza/` files and
no others: `plaza-rig.ts`, `plaza-rig-paint.ts`, `plaza-hands-paint.ts`. Their
lead looks at the head before the merge. First check whether #2133 (the pets)
touches the same files in `animation/`: if so, wait for it or join it first.

## The fault

A hugged thing is painted into its arm's raised picture (`onPalm`,
`champion-redesign/plush/raised-arm.ts`), upright for an arm at 95 degrees. The
picture turns with the arm, so a cake or a cabbage leans at every other angle.
A chestnut hides it.

## Measured

The Plaza's rig from the front, two seconds of each move, 60 frames a second.
"Raised" is the share of frames that show the raised drawing; the lean is in
degrees from upright. No other fixed angle mends it.

```
pyranda 💃 raised 82% angles -7..106 | turn 95: median 22 worst 102 | turn 75: median 21 worst 82 | turn 65: median 26 worst 72
pyranda 👋 raised 93% angles 1..132 | turn 95: median 28 worst 94 | turn 75: median 47 worst 74 | turn 65: median 56 worst 67
pyranda ❤️ raised 93% angles 3..122 | turn 95: median 26 worst 92 | turn 75: median 46 worst 72 | turn 65: median 56 worst 62
pyranda 👏 raised 37% angles -6..62 | turn 95: median 57 worst 101 | turn 75: median 37 worst 81 | turn 65: median 27 worst 71
pyranda 🔥 raised 93% angles -6..130 | turn 95: median 32 worst 101 | turn 75: median 46 worst 81 | turn 65: median 47 worst 71
pyranda highfive raised 83% angles -6..108 | turn 95: median 11 worst 101 | turn 75: median 20 worst 81 | turn 65: median 28 worst 71
sunbara 💃 raised 82% angles -8..129 | turn 95: median 28 worst 103 | turn 75: median 29 worst 83 | turn 65: median 29 worst 73
sunbara 👋 raised 93% angles 0..167 | turn 95: median 53 worst 95 | turn 75: median 72 worst 92 | turn 65: median 82 worst 102
sunbara ❤️ raised 93% angles 2..149 | turn 95: median 53 worst 93 | turn 75: median 73 worst 74 | turn 65: median 83 worst 84
sunbara 👏 raised 37% angles -7..62 | turn 95: median 58 worst 102 | turn 75: median 38 worst 82 | turn 65: median 28 worst 72
sunbara 🔥 raised 93% angles -7..166 | turn 95: median 57 worst 102 | turn 75: median 58 worst 91 | turn 65: median 54 worst 101
sunbara highfive raised 83% angles -7..126 | turn 95: median 17 worst 102 | turn 75: median 24 worst 82 | turn 65: median 32 worst 72
```

## The change

1. A flag on the hugged thing says it has an up (`skins/tailored/hugged.ts`):
   the cake, cabbage, pail, pie, watering can. A chestnut or a ball has none and
   stays in the arm's picture. Still to sort: the starfish, engine bell, concha,
   tambourine, small sun, palette and envelope.
2. Such a thing gets its own small picture, and the arm's raised picture is drawn
   without it.
3. One shared function in `animation/` answers where the palm is and how far the
   thing leans, from the arm's pose. The battle rig and the Plaza's both call it.
4. `animation/` (`assets.ts`, `rig-drawings.ts`, `rig.ts`) shows it in the Lobby
   and in fights. `rig.ts` is long: the new picture gets a file of its own, as
   `held-mallet.ts` has.
5. `plaza/` (`plaza-rig.ts`, `plaza-rig-paint.ts`, `plaza-hands-paint.ts` for
   fishing) shows it there. **Account 2's files: these three only.**

## Hold to

- A lean of a few degrees with the arm is welcome. It eases: no snap as the
  raised drawing takes over, never two things or none.
- Nothing extra for a look without such a thing.
- Nothing made during a fight (`docs/match-preload.md`).
- Fades, tints, layer order and Reduce motion are the arm's.
- The frame budgets hold. Crop boxes are measured again for these looks only.

## Check

- A unit test over every hugged thing: one with an up stays within a few degrees
  of upright at every arm angle, and is in exactly one picture.
- `match-nothing-loads`, `hugged-in-paw`, `redesign-limbs`, the budget specs.
- Today beside mended: the Plaza's dance and the Lobby's cheer.

Delete this file in that PR.
