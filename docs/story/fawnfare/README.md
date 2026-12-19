# Fawnfare: three design options

**Approved: C, Chime.** The owner chose C on 18 Dec, asked for its front
legs and then its hind thighs to be fixed, and approved it at commit
`92fa758` (about 6:10 PM PT: "Ok duyệt và chốt"). [DESIGN.md](DESIGN.md) is
the approved design, with its parts, poses and expressions for the rig.
**A (Birchling) and B (Fernfawn) were not chosen**: their pictures stay
here as the record of the options. None of this is in the game yet. Story mode step
F, part a ([04-systems.md](../04-systems.md), section 10): Fawnfare, the
newborn Keeper of Nature at the heart of "The Eighth Note", drawn three
ways. Each is shown from the front, the side and behind, at each stage the
story uses, then as it would look in the game: on a court beside two
champions at battle size, in the Plaza, and in a page of the comic.

Start with the boards, one picture per option:

| Board                                       | What it is                                                                                                                    |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [board-0-compare](board-0-compare.webp)     | The three newborns beside Pangrove, Mossloth and Terradon, one scale, front, side and behind                                  |
| [board-C-chime](board-C-chime.webp)         | **Option C, approved**: every view and stage, its expressions, the court, the Plaza, the comic (EN, VI) and its motion frames |
| [board-A-birchling](board-A-birchling.webp) | Option A, not chosen (kept as a record), the same                                                                             |
| [board-B-fernfawn](board-B-fernfawn.webp)   | Option B, not chosen (kept as a record), the same                                                                             |

The pictures on the boards are also here one by one: the turnarounds
(`A-birchling.webp`, …), the expressions (`A-birchling-faces.webp`, …),
`court-*`, `plaza-*`, `comic-*-en`, `comic-*-vi`, panel 1's three frames
(`comic-*-frame1` to `3`), the three lineups, and the close-ups in
[zoom/](zoom/).

## What all three share

What the world bible fixes ([01-world-bible.md](../01-world-bible.md),
"Fawnfare"), drawn the same in every option:

- **A fawn as tall as a champion.** Its head is near a champion's (about
  82 units across against 96) and it stands as high; `board-0-compare`
  shows it beside the Nature champions, each drawn by its own renderer.
- **Legs that don't quite work yet.** The newborn is knock-kneed, its
  hooves splayed; after "DO!" it stands straight.
- **Two antler buds that fork like a tuning fork**, which ring when it is
  startled (the comic's first panel).
- **Its own mark: a tuning fork on its face.** A pale yoke across the brow
  between the buds, and a blaze down the nose for the stem. A fawn's blaze
  is real; this one is the shape of its note. It is what makes Fawnfare
  Fawnfare in every option, and what a player can spot in the clues
  before the finale (Acorn's hum, Pangrove's sprout).
- **It hums instead of talking.** Its hum (the rings, the notes) is
  Nature's green in every option (`--el-nature`), whatever its eyes are.
- **The green of the Nature champions** in its leaves (Pangrove's
  `#7fcf6a`), and the champions' own finish: the same three-stop shading,
  the same glossy eye with two catchlights and a ring, the same outline
  colour and line weight (0.8).

## The three options

| Option                        | Look                                                                                                                                                                                                   | What it says                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| **A, Birchling** (not chosen) | Pale birch bark. Its fawn spots are the birch's dark marks; a collar of new leaves; buds of pale bark with green tips; the tuning fork on its face in new-leaf green; a single upright leaf for a tail | The bible's note drawn straight: "pale bark with new leaves for a coat". The calmest of the three, and the most "newborn" |
| **B, Fernfawn** (not chosen)  | Moss green. Its ears are leaves; clover-shaped spots; a mane of new leaves down its spine; its buds are fern fiddleheads, still curled, that unroll as it grows; a fiddlehead tail; amber eyes         | The most plant. It reads as Nature from across the court, but it is the most like Pangrove and Mossloth in colour         |
| **C, Chime** (approved)       | Warm fawn brown with cream spots, the classic fawn. One antler grows from the middle of its brow, a real tuning fork; a ruff of round leaves; a bell-flower tail that chimes as it trots               | The most musical and the most readable at battle size: the fork is its silhouette. It departs from "two buds"             |

**Recommendation: C, Chime,** with A as the close second. Chime's fork is
the one shape a player remembers after one look, at battle size, in the
Plaza and in a panel; its brown fawn coat stands apart from every
champion; and "the eighth note is a tuning fork" is the story in one
picture. Its one departure from the bible is that the two buds are the two
tines of one fork; if the owner wants two buds exactly, A keeps them.

## Its faces, for the motion comics

The story's comics are motion comics built from the game's rigs (owner,
18 Dec): a panel breathes, blinks and changes expression as it plays. So
Fawnfare's face is made of parts the rig swaps, never redrawn
(`scripts/story/fawnfare/face.ts`, one table, `FACES`):

| Expression     | Eyes                                 | Brows                 | Mouth                  | Ears and head                       |
| -------------- | ------------------------------------ | --------------------- | ---------------------- | ----------------------------------- |
| **calm**       | open, round, two catchlights         | none                  | a small "w" smile      | as drawn                            |
| **curious**    | open, looking up and aside           | none                  | a small "o"            | head tilted 9°, one ear up          |
| **scared**     | open, pupils small                   | worried (inner up)    | a wobble               | both ears dropped 30°; buds ring    |
| **happy**      | closed in upward arcs                | none                  | an open grin, a tongue | ears up, a little tilt, rosier      |
| **determined** | open, the upper lid flat and sloping | set, down to the nose | a firm line            | ears back a little                  |
| **humming**    | closed, soft downward curves         | none                  | pursed, puffed cheeks  | ears relaxed, a little tilt, rosier |
| **blink**      | closed (one frame between open ones) | none                  | as before              | as before                           |

Each option's sheet (`A-birchling-faces.webp`, …) shows all seven from
the front and the side. Breathing is the body's and the head's layers
moving apart a little, which the parts already allow. Panel 1 of the comic
is shown as it would play, in three frames: calm, then curious ("hm?"),
then scared with its buds ringing ("hm?!"). Panel 2 is humming and panel 3
determined. Reduce motion keeps still panels with fades.

## Its stages, as the story uses them

The story meets Fawnfare as a newborn and leaves the door open for it to
grow ([02-chapters.md](../02-chapters.md), the finale; the world bible:
"one day the newborn grows up, and that could be an eighth raid"):

| Stage                             | Where                                                                | How it looks                                                                  |
| --------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Newborn**                       | The finale: hiding in the roots, the Octave, its First Tussle        | Knock-kneed, the biggest head and eyes, buds just showing                     |
| **After "DO!"** (`tuned` in code) | Trotting round the Plaza fountain for players who finished the story | Steady legs, a little taller, each bud with its first leaf                    |
| **Grown**                         | Not in the story: a look ahead, for an eighth raid one day           | A tall stag, its buds grown into a lyre of antlers (A, B) or a great fork (C) |

The grown stage is a sketch for direction only: a raid boss would be its
own design.

## How the pictures were made

Everything is the game's own drawing, as CLAUDE.md asks of pictures for
approval:

- **Fawnfare** is drawn in the champions' SVG kit
  (`scripts/story/fawnfare/`: `kit.ts`, `anatomy.ts`, `options.ts`): the
  champions' 200-unit art box, their gradients, outline colour and glossy
  eye, and every picture passes through `outlined` from
  `apps/client/src/art-outline.ts`, so its lines are at the champions'
  0.8. Fawnfare has no rig yet: the rig is step b, after approval.
- **The court** is a live duel in the visual harness (the classic court,
  its HUD, Mossloth and Auralynx from the battle rig). Fawnfare's picture
  is painted once into a texture and added to the battle's own Phaser
  scene at the rig's scale (an art unit is half a rig pixel, times the
  rig's scale). The scale was checked by setting Mossloth's own picture,
  drawn the same way, beside its live rig: the two matched.
- **The Plaza** is the running Plaza at midday. Fawnfare is painted into
  the Plaza's own canvas, in the same pass as the bodies, at a fighter's
  sprite size and feet (`PLAZA_SPRITE_PX`, `PLAZA_SPRITE_TOP`), through a
  hook added only to that picture's copy of `plaza-scene.ts`.
- **The comic** is a page built in the client's page in Poster's fonts and
  tokens, like the story's comic mock, with the champions from the battle
  rig in its own poses. The words are the story's: Pangrove finds it
  (beat 2), Terradon remembers who planted it (beat 3), its First Tussle
  lands (beat 5).

To make them again: `bash scripts/story/fawnfare/make-all.sh <dir>`, then
`npx tsx scripts/story/fawnfare/zoom.ts <artDir> "" newborn,tuned,grown`,
`python3 scripts/story/fawnfare/zoom-crops.py <dir> <artDir>` and
`python3 scripts/story/fawnfare/to-webp.py <dir>`.

## Design check

- **Rule 2 and 3, colour.** Fawnfare's colour is Nature's: its leaves and
  its hum use `--el-nature` (`#7fcf6a`) in every option, on the court, in
  the Plaza and in the comic. No new colour is added to the game's tokens;
  the options' coats (birch, moss, fawn) are art, like a champion's. The
  comic's lettered sound (hm?!, mmm…, DO!) is cream with an ink edge and a
  Nature-green shadow, the story mock's recipe; DO! was gold in the first
  render and lost it, since gold means the main action and coins. Name
  tags wear their champion's element (Pangrove and Mossloth Nature,
  Terradon Earth).
- **Rule 4, ink boxes.** Lettered sound is bare. Kept: the bubbles and
  their name tags, the chapter kicker, the "you" tag.
- **Rule 6 and 8, languages and clearance.** The comic in English and
  Vietnamese; the Vietnamese title is Oswald, its marks clear of the ink
  box (zoom/). Fawnfare itself says no words.
- **Rule 9, fonts.** `assertNoFontFallback` ran on every comic page, every
  board, the court and the Plaza before each picture was written: no
  fallback.
- **Rule 10, sizes.** Court, Plaza and comic at 844 × 390, two pixels a
  point. Not done: 667 × 375, 852 × 393 and desktop. These are pictures of
  a creature, not screens; the screens come with step d.
- **Layering, every view** (CLAUDE.md, "Layer each piece by where it
  really is"): from the front the hind legs are behind the body, the
  forelegs over it, the ears and antlers' roots under the head; from the
  side the far legs, far ear and far antler are behind and darker, the
  near ones in front; from behind the coat of leaves (collar, mane or
  ruff) and the tail are on the back and so are drawn over the head.

## Rule 11: what was zoomed

Every close-up is in [zoom/](zoom/) (`marks-birchling`, `marks-fernfawn`,
`marks-chime`), nearest-neighbour, nothing redrawn:

- **The art at 4 px a unit**, newborn and after "DO!", front, side and
  behind: the antlers' roots and tips (and Chime's fork tines and their
  green ends), the ears' tips and inner leaves, both eyes with their
  catchlights and lashes, the blush, the nose, every hoof with its split
  and shine, the tail (leaf, fiddlehead, bell), the rump patch; the grown
  stage's crown in all three views.
- **The comic (Vietnamese) at 2–4×**: the title's marks (HỒI KẾT, NỐT
  THỨ TÁM), Pangrove's tag and bubble tail, the startled rings round the
  buds, hm?!, the notes and mmm…, Terradon's and Mossloth's tags and
  bubbles, DO!, the headbutt (fork, ear, eye, hooves, tail), the "BẠN"
  tag's dot.
- **The legs** at 4 px a unit, every option and stage
  ([zoom/legs-chime](zoom/legs-chime.webp), and the same for A and B):
  each foreleg on its own from the front, its knee, where it meets the
  chest and its hoof on the ground; the hind legs behind it; the four
  legs from the side (both hocks, the far legs between the near ones) and
  from behind (each hind leg under its thigh, the forelegs between). The
  owner saw the front legs as broken: they were sticks bent at an angle and
  laid on the belly. Each leg is now one tapered shape on a smooth curve,
  its top tucked under the body, so only the body's own
  outline shows where they meet and the belly patch and spots stay whole.
- **The haunches** at 4 px a unit (the owner, 18 Dec: the hind thigh
  showed as a crude oval): from the side, where the thigh meets the flank
  and the belly (no line inside, one soft crease), the rump's curve into
  the thigh and the hind leg under the thigh's edge; from behind, the one
  rump, its soft cleft and the tail above it; every stage
  ([zoom/legs-chime](zoom/legs-chime.webp)).
- **The court's faint brown arc** behind Fawnfare's head (seen by the
  lead on board C): the same close-up taken again with Fawnfare hidden
  (`FAWN_BARE=1`) keeps the arc, so it is the classic court's own floor
  ring, not Fawnfare's drawing ([zoom/court-chime-arc-check](zoom/court-chime-arc-check.webp),
  with Fawnfare left, without right).
- **The expressions** at 2×: every face from the front and the side (eyes,
  brows, lids, mouths, the tilt, the dropped and lifted ears), and the
  curious frame of panel 1.
- **The court and the Plaza** close-ups at 3×: Fawnfare and the champion
  beside it, whole, standing on the ground line.

Found and fixed on the way: the antlers' roots drew as a flat cut base on
the head (they now tuck under its outline, in every view); the eyes'
catchlights carried an outline and read as brown dots; the lashes were too
long; legs drawn as strokes with a gradient painted nothing but their
outline; Fawnfare first came out smaller than a champion; the Chime's
ruff hid under its jaw from the side; Fernfawn's mane floated over its
back; a townsperson walked in front of the player in the Plaza; "mmm…"
sat under a bubble in Vietnamese.

## Not done yet

- **The four poses** (wobble-walk, hum with hooves over its mouth,
  headbutt, sit): step b, the rig. The comic's headbutt is the side view
  leaned forward, and its "hum" is the front view with its eyes shut.
- **The eye** is a copy of the champions' recipe; the rig shares theirs.
- After approval: `DESIGN.md` here, with the chosen design, its parts list
  for the rig (the expression parts above among them) and its four poses.
