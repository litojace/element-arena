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

| Boss      | Annoyed                                     | Furious                                            |
| --------- | ------------------------------------------- | -------------------------------------------------- |
| Tidelotl  | a pout, gills up, darker skin, drops leap   | slit eyes, gills flared, deep blue, its spots lit  |
| Snoozaku  | one eye opens, tufts along its back         | teeth, its fur on end, a constellation on its coat |
| Prismell  | a pout, crystal buds, seams alight          | hot colors, the crystal stands on end              |
| Lumiwick  | brows down, its paper singed, a wider flame | burned through, a low crown of fire, embers        |
| The twins | Fizz stops smiling, Crackle scowls, sparks  | slit eyes, teeth, their clouds on end              |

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
- Gilded, each boss wears gold in its own material over its own color; a gold
  tint over the whole of it went gray, brown or green. A design's temper sets
  `gilt` on the pose and its placements pick the gold pieces (`gilt.ts` in each
  folder, the shared metal in `kit/gold.ts`). A few pieces that are one color
  anyway are still tinted (`temper.gilt`).
- Gilded has to read at a glance at phone size: trims and drops alone did not.
  Inkpurr's tail and crest turn from ink to molten gold on their way out
  (`paintRunning` in `inkpurr/gilt.ts`); Snoozaku has a cap of cloth of gold
  with violet stars, a gold pompom and gold claws (`snoozaku/gilt.ts`).
- The twins' little bolts are rooted on the bell's edge and end in one thin
  tip, in three shapes that take turns. Forked and loose in the air, one read
  as a letter.
- One of Inkpurr's copies can drift through him, today and in the redesign
  alike: they glide straight between their spots. `raid-shot.ts` stands the
  copies clear of him.
- Lumiwick's anger goes into the flame's width and light, never its height: a
  taller one ran into the raid's hint line on a phone. In the air it also hangs
  28 units lower than today's (`LOWER` in `lumiwick/temper.ts`).
- Snoozaku's storm clouds are gray and white and stand clear of its body; in
  its own violet they looked like paws.
- Snoozaku's images keep the keys `trunk` and `tipglow`: the redrawn Trunk Slam
  (branch `claude/boss-skills-2-0`) hides them while its long trunk is out.
- A gill comes out from under a lip of skin, with one crease and a clean edge
  (`UNDER_LIP`, `LIP` in `tidelotl/gill.ts`; the lip is painted on the head,
  `tidelotl/gills.ts`). Melting into the skin it read as a smudge, a whole ring
  as a socket. A gill in front rides the head's puff; one behind the head
  starts deeper (`BEHIND` in `tidelotl/build.ts`), or background shows between
  its crease and the head. The skin round a gill stays free of freckles
  (`byGill`).
- A part may melt only into its own color. Snoozaku's cream saddle stops short
  of its hind hips (`HAUNCH` in `snoozaku/shape.ts`): it showed inside the leg.
- A ribbon that bends tighter than it is wide folds over itself on the inside:
  draw it with `bentRibbon` (`kit/brush.ts`), as Inkpurr's tail is.
- In profile the twins' faces are drawn as if turned 64 degrees, so the eye and
  the mouth stay on the bell.
- What dries on the floor under Inkpurr lies under everything of his.
- In defeat every light goes out, by fading: Cragmuff's chest too.
- Inkpurr's true body is told by its shadow in lantern light, at every
  graphics level.
- A tentacle's two halves end in the same ball at the joint, so the root never
  shows past the tail (`twins/tentacle.ts`); Lumiwick's ribbons end in the same half circle
  (`lumiwick/ribbon.ts`).

### Cost

A phone pays for pixels and for images: about 1,000 screen pixels cost what
one image does. `race.ts` draws today's boss and the new one turn about; each
has a scene of its own and only one is shown at a time. `a,a` as its looks
races a design against itself and must read 0.00 or close: run it first.
(Until 22 December both looks shared one scene and the race read up to 0.6 ms
wrong. Restart Vite if a number looks off: it can serve an old file.)
`cost.ts` counts images, pixels and memory.

A clear sheet over a whole body costs as much as the body: keep a glow to
where it burns. Two pictures that always show together are one (Prismell's
shut heart and its shield, Inkpurr's darker chapters), and a glow over a piece
that shines in its own picture is left out.

A piece with much empty room round it is cut in cells (`kit/cells.ts`), and
the page is packed in whichever order and width leaves the least empty
(`kit/pack.ts`). Cells reach over each other by a hair (`LAP` in
`kit/atlas.ts`): where they only touched, a GPU let specks of the background
through.

Milliseconds a frame more than today, phases 1, 2 and 3 at rest, on the cloud
machine's software renderer (never measured on a phone), and the page's memory:

| Boss      | Phase 1 | Phase 2 | Phase 3 | Page today | Page now |
| --------- | ------- | ------- | ------- | ---------- | -------- |
| Cragmuff  | −0.12   | −0.12   | −0.02   | 5.38 MB    | 5.11 MB  |
| Tidelotl  | −0.30   | −0.33   | −0.27   | 7.38 MB    | 5.97 MB  |
| Inkpurr   | +0.06   | −0.03   | +0.05   | 5.98 MB    | 5.96 MB  |
| Snoozaku  | −0.13   | −0.18   | −0.10   | 6.91 MB    | 4.78 MB  |
| Prismell  | −0.33   | −0.19   | −0.15   | 5.02 MB    | 4.21 MB  |
| Lumiwick  | −0.19   | −0.56   | −0.45   | 5.41 MB    | 5.00 MB  |
| The twins | −0.19   | −0.09   | −0.23   | 1.96 MB    | 1.91 MB  |

Raced again on 23 December, after the last changes to them, on a machine about
four times slower that day (so its differences read larger too): Inkpurr +0.22,
−0.06 and +0.24 of about 6 ms, which is 4% at most; Prismell −1.21, −0.79 and
−0.63; the twins −0.78, −0.49 and −0.96. With four copies out, Inkpurr is +0.57
of 10.9 ms in phase 1 and lighter than today in phase 3. The gill, leg and tail
fixes after that race add no image.

Inkpurr's is the number of small pieces that move (22 images at rest for
today's 11). Taking it away means ears that don't move on their own (0.04 ms)
or a paw without its forearm (0.03 ms).

## Joining it with the other parts of 2.0

Both were tried on throwaway merges (23 Dec), with everything switched on.

**The boss skills** (`claude/boss-skills-2-0`, tried at `a1e7a5e5d`). Four
files conflict, all easy:

- `raid-emberwing-art.ts`, `raid-prismatail-art.ts`, `boss-snoozaku-rig.ts`:
  only their imports. Keep both sides.
- `boss-snoozaku.ts`: keep this branch's side. `trunk` comes from the build
  (`build.trunkAt`), so an attack finds the trunk of whichever body is drawn.

Rocks, chains, cymbals, the flame ring, the light lance, feathers, the wave
and the ink arm meet the new bodies with no change. **Snoozaku's grown trunk
does not:** the new eyes are level with its root, so a muzzle 30 px wide,
11 px down, covers both. At 20 px (its tip 15), 29 px down, both are clear.
Those numbers are for the new body only; today's keeps its own.

Tried again at `82cd990d4`, where the trunk takes such numbers from the body.
At the join, in `boss-snoozaku-rig.ts`, keep their `isLent` and `noteRoot`
lines (with `faces`) and add `grows: build?.trunkGrows`; give `SnoozakuBuild`
a `trunkGrows?: Grows`, and `snoozaku/build.ts`
`trunkGrows: { root: 20, tip: 15, lower: 29, furry: true }`. In
`boss-snoozaku.ts` the imports `TRUNK_AT` and `TRUNK_TIP` then go. Seen from
eight sides in three chapters: a crease at the face, no fold, eyes clear.

**Chapter 7** (`claude/story-chapter-7`). Its twins drop in: the ribbon, the
faces, the droop and the room round them fit as they are.

- `boss-vector-twins-rig.ts` conflicts twice. Keep both fields (`pose`,
  `shade`), and lay the comic's pose over ours before the temper settles:
  `const P = { ...twinPose(o), ...o.pose }`, then `build?.temper?.settle(P, …)`.
- **What holds the ribbon.** Give a twin's pose `holds: 1` (its right on
  screen) or `-1`, and one front arm reaches out, its curl still at
  `TWIN_HOLD` (`boss-anchors/twin-hold.ts`) while the body bobs, in either
  drawing. The ribbon then ends at the curl, not under the bell, with no
  `LIFT`. Chapter 7 has it (`87e25e527`; its field `grips` reaches the rig as
  `holds`), and one set of its own ribbon numbers fits both drawings, so none
  change at the join.
- Eleven more files conflict, the other bosses' rigs and placements:
  `boss-cragmuff`, `boss-lumiwick`, `boss-snoozaku` and `boss-tidelotl` with
  their `-rig`, `boss-inkpurr-rig`, `raid-emberwing-art`, `boss-vector-twins`.
  Keep both sides' hooks: the comics lay a pose and looks of their own over
  ours, and need the exports `drawTidelotlStill` and `prewarmCloseAtlas`. Only
  the twins' two were joined by hand and tried; the rest are not.
- A comic's scene calls `prewarmAtlas` but never `queueAtlas`, so the page is
  painted on the spot, with a console warning, instead of loading its picture.
  Call `queueAtlas(scene)` in its `preload()` (`comic-rig-game.ts`). Not tried
  yet.

**The Keepers' pictures** (`claude/story-finale`). Its comics load six Keepers
as pictures painted by `scripts/keeper-paint`, with a small hook in
`boss-prismell-rig.ts` and `boss-snoozaku-rig.ts` (expect a conflict there).
Once both are on main, run it again on the new drawings and commit the
pictures; a unit test stays red until then.

## Looking at a design

- `stand.ts` (at rest, any view and chapter), `strips.ts` (a move, frame by
  frame), `raid-shot.ts` (in its raid on a phone), `sheets.ts` (the owner's
  sheets), `clip.ts` (a real raid on a stepped clock, today's beside the
  design's; scenes in `clip-scenes.ts`).
- `shadow-tell.ts` measures how plainly the real Inkpurr's shadow shows
  beside a copy in lantern light. It must never show less than today's: it is
  how players solve the fight. Measured 23 Dec from four sides, in every
  chapter, gilded, Ascendant, on Hollow and at Low: always at least 1.3 times
  as large and 1.25 times as dark as today's.
- **A see-through piece is kept `whole`** (`kit/atlas.ts`): cut in cells, it
  shows a line where they meet (`tests/unit/boss-pictures.test.ts`).
- **Between attacks a boss turns only as it moves.** A clip's `stays` holds it
  in place, facing the raiders.
- **What a move needs of the drawing** is tested in
  `tests/unit/boss-redesign*.test.ts`: every move, chapter and facing asks only
  for pieces the design has.
- What was made is on `claude/bosses-2-0-pictures`.
