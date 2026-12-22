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

## The redesign: how it is put together

The owner chose design A for Cragmuff on 22 December, then approved Cragmuff's
anger and Inkpurr. Those two looks are frozen: only cost fixes that don't show.
Every design is off until `useBossRedesign` is called.

- **One mover, two drawings.** `boss-<name>.ts` poses today's drawing and the
  new one from the same cues, so timings can't drift apart. A design brings a
  skeleton (`<boss>/build.ts`: where its pieces hang in each view), its pieces
  (`<boss>/pieces.ts`) and its temper (`<boss>/temper.ts`).
- **The kit** (`boss-redesign/kit/`) paints what they share: lit solids
  (`solid.ts`), tubes, fur, crystal, eyes, mouths, floor shade (`ground.ts`).
  `on-skin.ts` finds where a feature of a head shows in each view.
- **Painted ahead, shipped as pages.** After any change to a design or the
  kit, run `npx tsx scripts/boss-redesign/pictures.ts` (with
  `tests/visual/vite.config.ts` served on port 4291) and commit `painted/`.
  A kit change needs all nine pages. `tests/unit/boss-pictures.test.ts` fails
  on a page older than its drawing.
- **Today's code changed in one or two lines** where a design needs more: a
  gill's `shade`, the `roar` mouth, `crowd` in `raid-gloomshade-art.ts`, and
  the ellipse skipped in `raid-prismatail-art.ts` when the design casts its own.

### The anger ladder

Calm, annoyed, furious, one step a chapter, on the roar that was already
there (`kit/ladder.ts`). Looks only: an attack's own pose takes over as it
winds up. The roar itself has the brow and eyes of the chapter it enters
(`roaring`), never the calm face with an open mouth.

| Boss      | Annoyed                                      | Furious                                            |
| --------- | -------------------------------------------- | -------------------------------------------------- |
| Tidelotl  | a pout, gills up, darker skin, drops leap    | slit eyes, gills flared, deep blue, its spots lit  |
| Snoozaku  | one eye opens, tufts along its back          | teeth, its fur on end, a constellation on its coat |
| Prismell  | a pout, crystal buds, seams alight           | hot colors, the crystal stands on end              |
| Lumiwick  | brows down, its paper singed, a taller flame | burned through, a crown of fire, embers            |
| The twins | Fizz stops smiling, Crackle scowls, sparks   | slit eyes, teeth, their clouds on end              |

### What the owner and the reviews asked, so it isn't undone

- Both eyes sit level when a head turns (`headViews`, `on-skin.ts`;
  `tests/unit/boss-redesign-faces.test.ts`).
- The far ear, horn or gill is foreshortened, partly hidden and duller.
- Tidelotl's freckles are few and soft; dark ones looked frightening.
- Its pearl is a true ball in every view, and only the shell under it turns
  with the brow (`tests/unit/boss-redesign-pearl.test.ts`).
- Prismell's feelers move as a mirrored pair: swaying the same way they looked
  turned to the side on a face seen straight on.
- Prismell's shell shows one gold spiral that leads to the heart, turned to
  face us in every view (`faced` in `prismell/coil.ts`): drawn as it would
  really turn, its seams hung like curtains from the front and the back.
- A limb grows out of the body: its root has no edge (`fades`), or the body
  hides it. Seen closed off at the top it is a mitten stuck on.
- Nothing that circles a boss (clouds, dizzy stars) crosses its eyes or its
  open weak spot.
- In profile a mouth is drawn on the near cheek: the front of it is a dot.
- Every boss lies or floats on a soft shade, darkest in the middle, never a
  flat oval (`kit/ground.ts` for one on the floor, `kit/shade.ts` for one that
  stands or floats, at the size the raid's art gives today's oval).
- Tidelotl's cheeks are clean ovals of its own palette, painted over its
  freckles (`tidelotl/cheeks.ts`): a soft patch looked like a bruise.
- A gilded Lumiwick wears gold (`lumiwick/gilt.ts`): ribs, a chain, a band and
  a tassel, over deeper paper. A gold tint alone didn't show on orange.
- Inkpurr's true body is told by its shadow in lantern light, at every
  graphics level.
- A tentacle's two halves end in the same ball at the joint, so the root never
  shows past the tail (`twins/tentacle.ts`); Lumiwick's ribbons end in the same half circle
  (`lumiwick/ribbon.ts`).

### Cost

A phone pays for pixels and for images: about 1,000 screen pixels cost what
one image does. `race.ts` draws today's boss and the new one turn about in the
same scene; `cost.ts` counts images, pixels and memory. A clear sheet over a
whole body costs as much as the body: keep a glow to where it burns. Two pictures
that always show together are one (Prismell's shut heart and its shield), and
a glow over a piece that shines in its own picture is left out.

## Looking at a design

- `stand.ts` (at rest, any view and chapter), `strips.ts` (a move, frame by
  frame), `raid-shot.ts` (in its raid on a phone), `sheets.ts` (the owner's
  sheets), `clip.ts` (a real raid on a stepped clock, today's beside the
  design's; scenes in `clip-scenes.ts`).
- **Between attacks a boss turns only as it moves.** A clip's `stays` holds it
  in place, facing the raiders.
- **What a move needs of the drawing** is tested in
  `tests/unit/boss-redesign*.test.ts`: every move, chapter and facing asks only
  for pieces the design has.
- What was made is on `claude/bosses-2-0-pictures`.
