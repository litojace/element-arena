# Bosses 2.0: what the redesigns must keep

The redesign draws each raid boss again and changes nothing else. A boss's
pose code (`boss-<name>.ts`) says which piece goes where; a redesign brings
its own pieces and its own skeleton (where they hang), under the same names.
It lives in `apps/client/src/boss-redesign/` and is off: nothing calls
`useBossRedesign` in the game (`boss-redesign/registry.ts`).

This file lists what the story chapters 5, 6 and 7 use of Prismell, Lumiwick
and the Storm Twins, read from their branches on 22 December
(`claude/story-chapter-5-stages` at b9748b46b, `claude/story-chapter-6` at
ff3c40556, `claude/story-chapter-7` at 01a90fcce). A new drawing that keeps
these names, anchors and sizes drops into the story as it is.

## The rule for all of them

- **The story poses the boss by hand.** Every rig gets a `pose` that is laid
  over the fight's pose. So the fields of a pose, and the names of its faces,
  are used outside the fight: keep them all, and draw every face from the
  front, the ¾ and the side.
- **No piece is named by the story for these three.** It asks for a face
  (`look: "closed"`), and the boss's own code turns that into a piece
  (`eyes_1_closed`). Only the pose code names pieces.
- **Combinations the fight never shows.** The story mixes a face from one
  attack with the body of another. A face must sit right on the head by
  itself, whatever the body does.
- **The comics draw each boss small in one cell**: Lumiwick at 0.6 of its raid
  size, a twin at its raid size, Cragmuff at 0.62. A redesign that is taller
  or wider than today's leaves its cell.

## Prismell (`prismatail`), chapter 5

The fight only; there is no Prismell in the chapter's comic yet.

| What the story uses      | What must keep working                                           |
| ------------------------ | ---------------------------------------------------------------- |
| `curl` 0–1 (new cue)     | tucked into its shell without being beaten: `tuck`, `sy`, `lift` |
| `light` 1–0 (same phase) | the shell's light going out: `dim`, `shine`, `flash`, `glints`   |
| `look: "closed"`         | set through the curl                                             |
| `antLen` down to 0.15    | the feelers drawn back in                                        |

Pieces this shows: `shell_<view>_<phase>` whole and lit while `head_<view>`,
`eyes_*`, `mouth_*` and `ant` fade under it; then `shellD_<view>` and
`bodyD_<view>` under the fading lit ones. **The dim shell and body have to
match the lit ones' outline exactly**, or the fade shows an edge. `headD`
takes over from the head past half a curl, already mostly faded.

Anchors the attack effects read (`prismell-attack-fx.ts`): `head`, `headR`,
`heart`, `shell`, `shellTop`, `eyes`; and `open`, `dim`, `shine`. The
sunburst window, the ring and the floor's light are placed on the court, not
on Prismell.

The Glare's warning eye is chapter 5's drawing now (`raid-glare-eye.ts`,
`cut-facets.ts`), 250 px above the boss, or 115 px below it near the top
wall: the shell must stay clear of it.

## Lumiwick (`emberwing`), chapter 6

The fight:

| What the story uses          | What must keep working                                            |
| ---------------------------- | ----------------------------------------------------------------- |
| `climb` 0–1 (new cue)        | hung higher, at `h` 206; its attacks lift it a quarter as much    |
| `settle` 0–1 (new cue)       | sinks to `h` 76 (`GROUND_H` + 6), lit, its hem at the floor       |
| `mouth: "flat"` / `"smirk"`  | on the way down, then at rest                                     |
| `expr: "closed"`             | at rest                                                           |
| `alpha` (new, the whole rig) | fades where it hung and in where it lands, with Reduce motion     |
| the raid's `angle`           | always turned to the court in that phase: the front view is shown |

Anchors: `hem`, `eyes`, `flame`, `lit` (kept for the attack effects), and
`GROUND_H` 70, the height at which the hem touches the floor.

The comic (`story/comic/cast/lumiwick-pose.ts`):

- built on `ACTIONS.idle.keys[0]`, `sampleKeys` and `GROUND_H`: keep those
  exports;
- arms (`al`, `ar`): `"up"`, `"slump"` and the idle's own;
- faces: `expr` `idle`, `wide`, `dizzy`, `closed`; `mouth` `smirk`, `grin`,
  `wavy`, `flat`; `stars`;
- body: `h`, `sx`, `sy`, `lift`, `bdy`, `brot` (a full turn in its swoop: the
  drawing is seen upside down), `heat`, `flare`;
- **`fl` runs from 0.3 of its everyday flame to about three times it.** The
  wick's flame is stretched, so it needs a shape that still looks like a flame
  at both ends.

The chapter also draws the raid's braziers and falling embers again. They are
not part of this redesign.

## The Storm Twins (`storm-twins`), chapter 7

The fight uses the twins as they are and draws round them, from the point
where each stands (`story/keepers/storm-twins-fx.ts`):

| Drawn by the story            | Where                       | So a twin must                              |
| ----------------------------- | --------------------------- | ------------------------------------------- |
| the ribbon's ends, every ring | 64 px above where it stands | have its chest there, solid enough to tie   |
| the ring closing on Fizz      | down to 92 px round it      | stay about that wide                        |
| three lamps, 17 px in radius  | 205 px above Fizz           | stay under 188 px tall, Fizz's bow included |
| the ribbon's colors, in both  | gold for Fizz, blue Crackle | keep its color                              |

The comic (`story/comic/cast/storm-twins-rig.ts`):

- the first phase's look, `y` 52 below its cell's middle;
- faces for **both** twins: `look` `idle`, `glare`, `wide`, `dizzy`; `mouth`
  `smile`, `open`, `flat`, `grit`, `o`;
- `droop` from −0.3 to 0.8, `glow` from the panel's light;
- the whole twin is tilted.

The ribbon is a rig of its own, behind the twins, its ends hidden under their
bells. A narrower bell would show them.

## Cragmuff and Inkpurr

The three branches also change these two bosses' code, which this branch
changes too. When either merges, these need care:

- **`pose` on Cragmuff's and Inkpurr's rigs** (chapters 5–7, 6): laid over the
  fight's pose, as above. In the lines this branch changed.
- **A third Cragmuff look, `"story"`** (chapters 6 and 7): the raid's colors
  with a clean pen line and no light from behind, for a painted scene in
  daylight. A redesign needs that look too. Its atlas key is built where this
  branch builds its own. Chapter 6 keeps the look's type in
  `boss-cragmuff-art.ts` and chapter 7 in a new `boss-cragmuff-look.ts`: the
  two chapters conflict with each other there as well.
- **`scale` on Inkpurr's rig** (chapter 6), and the comic's Inkpurr with paws
  `rest`, `wrap`, `up`, faces `idle`, `closed`, `wide`, `glare`, `dizzy` and
  mouths `smirk`, `grin`, `wavy`, `flat`, `o`.
- **The comic's lying Cragmuff** (chapters 5–7): `flop` 0.85 with all four
  legs folded, `closed` eyes, a `flat` mouth.
- **Painted garden copies of Inkpurr** read today's pieces straight from
  `boss-inkpurr-paint.ts` (`buildInkPieces`, `MOUTHP`), at build time. They
  keep today's look until they are painted again.

## Design A for Cragmuff in motion

Made ahead of the owner's choice between A and B. The switch is off: the game
draws today's Cragmuff.

- **Where the moves come from.** `boss-cragmuff.ts` moves both drawings from
  the same cues. A design only brings its joints (`boss-redesign/cragmuff/skeleton.ts`)
  and its pieces (`pieces.ts`), so timings can't drift apart.
- **What a move needs of the drawing** is tested in
  `tests/unit/boss-redesign.test.ts`: every move, chapter and facing asks only
  for pieces the design has.
- **Between attacks Cragmuff stands still.** Only a charge moves it in the
  raid, so the walk is on the film strip and not in a clip.
- **Look at it:** `scripts/boss-redesign/strips.ts` (a move, frame by frame),
  `strip-sheet.ts` (the strips, named, for the owner), `clip.ts` (a real raid
  on a stepped clock, today's beside the design's; scenes in `clip-scenes.ts`).
  What was made is on `claude/bosses-2-0-pictures`, in `step-3-cragmuff/`.
