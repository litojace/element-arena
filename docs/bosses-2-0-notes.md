# Bosses 2.0: what the redesigns must keep

The redesign draws each raid boss again and changes nothing else. A boss's
pose code (`boss-<name>.ts`) says which piece goes where; a redesign brings
its own pieces and its own skeleton (where they hang), under the same names.
It lives in `apps/client/src/boss-redesign/`, and the game draws all seven
(`boss-redesign/in-use.ts`).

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

Written for design A. The game draws the mirror ball now
([bosses-own-design/prismell.md](bosses-own-design/prismell.md)), on the same
pose and anchors; its eyes and glasses are on the stalks (`eye_*`, `sunglasses_*`),
so chapter 5's curl has to be looked at again on it.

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

The owner chose design A for Cragmuff on 22 December (since replaced, below),
then approved its anger and Inkpurr. Those two looks are frozen: only cost fixes that don't show.
All seven are in use (`boss-redesign/in-use.ts`, one line a boss; `"classic"` brings
version 1's back). `useBossRedesign` changes one for a script or a test.

- **One mover, two drawings.** `boss-<name>.ts` poses today's drawing and the
  new one from the same cues, so timings can't drift apart. A design brings a
  skeleton (`<boss>/build.ts`: where its pieces hang in each view), its pieces
  (`<boss>/pieces.ts`) and its temper (`<boss>/temper.ts`).
- **Cragmuff wears the pillar he broke** (`cragmuff-crowned/`, the owner's sheet
  A, 27 December). He is one model of solids (`model.ts`, measured in
  `measures.ts`), and every piece is that model lit whole and cut out
  (`pieces.ts`): parts that only throw shade or hide what is behind them are
  there as `elsewhere`. `boss-cragmuff.ts` poses him as before; `build.crowned`
  only says how his head's pieces are stacked: far horn, head and mane, crown,
  near horn. His crown (`crown.ts`) has three states, one a chapter, and always
  keeps the part wedged between his horns. His horns and wool turn with it
  (`anger.ts`): light in the cracks and between the curls, amber on his back,
  seen from every side. What anger adds to his body is laid over it as pieces
  of its own that hold only what differs (`laid-over.ts`), with another set for
  when he rears (`overR`). A page takes minutes to paint, so ask the design
  scripts for `crowned@shipped` to look at the shipped one.
  His face is stern (the owner's poster 2, 28 December): tufted brows
  (`brows.ts`), a swept fringe (`fringe.ts`), a small closed mouth. The brows
  and cheeks carry the anger; the mouth opens only for the roar, on a small flat
  row. No breath or steam from his nose, in the raid, the comic or a sticker
  (owner, 28 December). `tests/unit/cragmuff-face.test.ts` holds it.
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

- **The raid briefing's diagrams** show a redesigned boss in pictures of its
  own (`painted/guide/`, calm and with its weak point open), drawn once by its
  battle rig, so the briefing paints nothing. `boss-redesign/guide.ts` picks
  them by the same switch as the raid. After changing a drawing, a pose or a
  rig, run `npx tsx scripts/boss-redesign/guides.ts` (harness up, as above)
  and commit what it writes; `tests/unit/boss-guides.test.ts` fails until then.
- **A page's picture that is missing in a fight** (its download failed, or the
  boss came while the fight ran) is never painted instead: that stopped the
  game for 8 to 64 seconds. `boss-redesign/stand-in/late-page.ts` asks for it
  five times, waiting longer each time, and meanwhile `silhouette.ts` shows the
  boss's shadow and shape where the rig poses it; the boss fades in over them.
  Its anchors, warnings, weak-point ring and health bar work all along. The
  shapes are data (`painted/outline/`), traced by `guides.ts` with the
  diagrams. A new rig calls `standIn` before `noteBossAnchors`. Tests:
  `tests/unit/boss-late-page.test.ts`, `tests/visual/boss-late-picture.spec.ts`.

### The anger ladder

Calm, annoyed, furious, one step a chapter, on the roar that was already
there (`kit/ladder.ts`). Looks only: an attack's own pose takes over as it
winds up. The roar itself has the brow and eyes of the chapter it enters
(`roaring`), never the calm face with an open mouth.

No pointed teeth in any mood (owner, 27 Dec): a boss's teeth are one flat row
with rounded corners, drawn by `kit/flat-teeth.ts`. Only Inkpurr, a cat, keeps
two small upper fangs (owner, 28 Dec). The other designs that wait for
their new bodies still draw points of their own; they are listed in
`tests/unit/boss-flat-teeth.test.ts`, a list that only shrinks.

| Boss      | Annoyed                                    | Furious                                            |
| --------- | ------------------------------------------ | -------------------------------------------------- |
| Tidelotl  | a pout, gills up, darker skin, drops leap  | slit eyes, gills flared, deep blue, its spots lit  |
| Snoozaku  | one eye opens, tufts along its back        | teeth, its fur on end, a constellation on its coat |
| Prismell  | a pout, loose mirrors, seams alight        | hot colors, teeth, its mirrors stand on end        |
| Lumiwick  | a pout, patches, its marshmallow singed    | teeth, scorched seams, the marshmallow in flames   |
| The twins | Fizz stops smiling, Crackle scowls, sparks | slit eyes, teeth, their clouds on end              |

### What the owner and the reviews asked, so it isn't undone

- Both eyes sit level when a head turns (`headViews`, `on-skin.ts`;
  `tests/unit/boss-redesign-faces.test.ts`).
- The far ear, horn or gill is foreshortened, partly hidden and duller.
- Tidelotl's freckles are few and soft; dark ones looked frightening.
- Tidelotl dives and comes up whole: what is under the water fades out with its
  depth, never cut off flat (`tidelotl/waterline.ts`, `goUnder` in its
  `temper.ts`; `tests/unit/boss-redesign-dive.test.ts`). With Reduce motion it
  stays still and fades, its pearl's light with it. Version 1 dives as it did.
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
  Lumiwick has every other fold of its paper in gold leaf
  (`lumiwick-balloon/gilt.ts`).
- The twins' little bolts are rooted on the bell's edge and end in one thin
  tip, in three shapes that take turns. Forked and loose in the air, one read
  as a letter.
- One of Inkpurr's copies can drift through him, today and in the redesign
  alike: they glide straight between their spots. `raid-shot.ts` stands the
  copies clear of him.
- Lumiwick is the balloon that toasts marshmallows
  ([lumiwick.md](bosses-own-design/lumiwick.md), `lumiwick-balloon/`). Its anger
  goes into its width, never its height: at 844 × 390 its pennant went up into
  the raid's words in chapters 2 and 3. In the air it hangs 51 units lower than
  version 1's (`LOWER` in `lumiwick-balloon/temper.ts`), and 22 lower before it
  has flown up (`LOWER_DOWN`); a leap stops under the words (`CEILING`). A hit
  never changes its height.
- Its fire's light stays on itself: no light on the floor at rest, and Ember
  Rain's sparks leave to the sides, so neither reads as a warning.
- The fire's light through its paper is cut to the balloon
  (`lumiwick-balloon/warmth.ts`): cut for another body, it showed as a pale box
  (`tests/visual/lumiwick-warmth.spec.ts`).
- A new chapter's tier of paper opens whole behind it
  (`boss-skills/lumiwick/moments.ts`): cut in two for the old bell, its near
  half crossed the ribbons with a straight line.
- It blinks in its own temper (`BLINKS` in `lumiwick-balloon/temper.ts`): a
  blink with calm brows made its anger look worried.
- Every flame thrown for the Flame Ring passes behind it, never across its face
  (`boss-skills/lumiwick/ring-thrown.ts`).
- Its marshmallow tells the chapter without color: golden, singed, then black
  and on fire. Chains and ribbons keep their length in every pose
  (`tests/unit/lumiwick-balloon-anatomy.test.ts`).
- What sits on Tidelotl's head (the pearl, the open core's ring, the face) goes
  with the head's image as drawn (`asDrawn` in `boss-tidelotl.ts`): an image
  can't slant, so a squashed and turned head let the pearl slide.
- `VISUAL_CAST=classic` runs the boss specs on version 1's bosses
  (`tests/visual/cast.ts`).
- Snoozaku's storm clouds are gray and white and stand clear of its body; in
  its own violet they looked like paws.
- Snoozaku's images keep the keys `cap` and `bob` (version 1: `trunk` and
  `tipglow`): Nightcap Slam hides them while its long cap is out.
- A gill comes out from under a lip of skin, with one crease and a clean edge
  (`UNDER_LIP`, `LIP` in `tidelotl/gill.ts`; the lip is painted on the head,
  `tidelotl/gills.ts`). Melting into the skin it read as a smudge, a whole ring
  as a socket. A gill in front rides the head's puff; one behind the head
  starts deeper (`BEHIND` in `tidelotl/build.ts`), or background shows between
  its crease and the head. The skin round a gill stays free of freckles
  (`byGill`).
- A part may melt only into its own color. Snoozaku's cream saddle stops short
  of its hind hips (`HAUNCH` in `snoozaku/shape.ts`): it showed inside the leg.
- A leg grows out of the body; it is not stuck on. Snoozaku's shoulders and
  haunches are masses of its body (`ROOTS` in `snoozaku/shape.ts`), and a near
  leg is one even column that melts into them, outline and all, down to the
  elbow (`HIP` in `snoozaku/legs.ts`). With a round top lit from above and a
  line round it, each leg read as a lump on the chest. A root stays above the
  belly's lowest line, or it sticks out when Snoozaku lies down without legs.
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
| Tidelotl  | −0.30   | −0.33   | −0.27   | 7.38 MB    | 5.99 MB  |
| Inkpurr   | +0.06   | −0.03   | +0.05   | 5.98 MB    | 5.96 MB  |
| Snoozaku  | −0.13   | −0.18   | −0.10   | 6.91 MB    | 4.79 MB  |
| Prismell  | −0.33   | −0.19   | −0.15   | 5.02 MB    | 4.21 MB  |
| Lumiwick  | −0.36   | −0.67   | −0.54   | 5.41 MB    | 5.34 MB  |
| The twins | −0.19   | −0.09   | −0.23   | 1.96 MB    | 1.91 MB  |

Cragmuff's row is his first design's. The pillar king, raced against it on 28
December, the middle of three: +0.06, +0.03 and +0.05 of 2.3 to 3.1 ms, −0.02
of 3.8 for Ascendant, +0.04 of 2.8 on Low; its page is 5.27 MB, and Ascendant's
5.31 MB (5.54 before).

Prismell's row is design A's. The mirror ball, raced on 27 December: +0.2 of
2.2 ms at its angriest, level with version 1 there on Low, 0.2 under it on Low
in phase 1; its page is 5.15 MB.

Raced again on 23 December, after the last changes to them, on a machine about
four times slower that day (so its differences read larger too): Inkpurr +0.22,
−0.06 and +0.24 of about 6 ms, which is 4% at most; Prismell −1.21, −0.79 and
−0.63; the twins −0.78, −0.49 and −0.96. With four copies out, Inkpurr is +0.57
of 10.9 ms in phase 1 and lighter than today in phase 3. The gill, leg and tail
fixes after that race add no image.

Raced on 24 December, after the fixes to Tidelotl, Lumiwick and Cragmuff
(phases 1, 2 and 3): Tidelotl −0.45, −0.45 and −0.37 of about 4.4 ms; Lumiwick
−0.22, −0.85 and −0.66; Cragmuff −0.08, −0.07 and +0.02. Tidelotl on the sand,
where its larger shadow shows (`1:stranded`): +0.05, −0.04 and −0.04 of about
3.5 ms; the same design raced against itself read between −0.03 and +0.07.

Lumiwick's row is the balloon's, raced on 28 December; on Low it is −0.41 and
−0.70 in phases 1 and 3. Against 2.0's Lumiwick before it (`1`, `3`, `1:low`,
`3:low`): −0.21, −0.02, −0.19 and −0.02 of about 2.3 ms.

Snoozaku's legs as they are now, against the ones before (`1`, `3`, `1:low`,
`3:low`, the middle of three races of each against version 1's rig, of about
3 to 4 ms): −0.10, −0.06, −0.12 and −0.09, where it was −0.11, −0.06, −0.12
and −0.07. As many pieces (260), one more image in phase 3.

Tidelotl going under and coming up, over and over (`1:diving`, `3:diving:low`),
raced on 24 December: +0.10 and +0.08 of about 9.7 ms in phases 1 and 3, +0.07
and +0.01 at Low. With the page's processor slowed four times
(`CPU_SLOWDOWN=4`): +0.97 and +0.74 of about 27 ms, +0.68 at Low, and +0.53 and
+0.35 (phase 3, High and Low) in a second run. So for the half second of a dive
it costs 1 to 4% more than today's; at rest it is about 0.5 ms lighter.

**Inkpurr's extra stays (LEAD, 23 December: up to 5% is accepted).** It is not
slow code: once warm, posing and placing him takes 0.006 ms longer than today
in phase 1 and 0.016 ms in phase 3. It is the number of small pieces that move:
22 images at rest for today's 11, 40 for 12 in phase 3, about 0.01 ms each.
Left out in turn (`race.ts gloomshade "3,3:-^boil"`), against +0.21 ms with all:

| Without               | Phase 1 | Phase 3 |
| --------------------- | ------- | ------- |
| The ink that drips    | +0.14   | −0.02   |
| The tongues that boil | –       | +0.07   |
| The ears of their own | +0.14   | +0.11   |
| The beads that rise   | –       | +0.22   |

Each is a part of the approved look, so none can go unseen. Fewer cells for his
tail, body and eyes would save four images, but the page would outgrow
today's.

## Where an effect leaves a boss

`bossAnchors(scene, id, seat)` (`apps/client/src/boss-anchors/`) gives these
points live, in all eight facings. Hang an effect on one by its name; never
measure from a boss's middle.

| Boss (id)                     | Points                                                                                                                                        |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Cragmuff (`grumblecrag`)      | `core` its gem, `horns` (2), `fists` its front hooves, left then right, also held up, `feet`                                                  |
| Tidelotl (`tidewyrm`)         | `core` its pearl, `mouth`                                                                                                                     |
| Inkpurr (`gloomshade`)        | seats `"shade-0"` (the real one), `"shade-1"`…: `gem` on its brow, `gaze` between its eyes, `mouth`, `tail` its moon, `feet` its paws, `core` |
| Snoozaku (`somnara`)          | `mouth` its mouth, `net` over its dreams, `core` its lamp's star                                                                              |
| Prismell (`prismatail`)       | `core` its heart, `back` the top of its shell, `mouth` (left out from behind; nothing uses it). Its mirrors are the arena's: `raid.mirrors`   |
| Lumiwick (`emberwing`)        | `gaze` between its eyes, `core` its heart, `back` the knob of its cap, `tail` its bowl's foot                                                 |
| Fizz, Crackle (`storm-twins`) | seats 0 and 1: `core` in the frill under the bell, clear of the mouth, `head`                                                                 |

**From behind, nothing in front shines through.** `mouth`, `gaze` and `gem`
are then where what leaves them comes out past the boss's outline
(`comesOut`, `boss-redesign/kit/edge.ts`). `core` stays the true place of the
weak point, for aiming: a light on it goes under the boss from behind, as
Cragmuff's does (`shine`). Version 1's drawings give no `gem`, `gaze` or
`mouth` from behind. `tests/unit/boss-redesign-points.test.ts` and
`boss-redesign-breath.test.ts` hold all this.

## Joining it with the other parts of 2.0

The order, the shared files and how each conflict is settled:
[bosses-2-0-merge.md](bosses-2-0-merge.md).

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
