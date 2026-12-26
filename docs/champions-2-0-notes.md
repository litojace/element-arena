# Champions 2.0: working notes

Where the work stands, for whoever picks it up. Rules:
[champion-style-2-0.md](champion-style-2-0.md).

- **Now:** direction **A**, today's champions polished. **The owner approved the whole
  cast** (22 Dec, "Duyệt cả 18 tướng"), as drawn in `a-cast.png` and the group sheets.
  Cindrake keeps its tail flame, Coilemur is silver, Sunbara and Pyranda are locked.
  The first 18 sketches are shelved.
- **Done:** joints and moves for all 18 (`motion-strips-1.png` to `-4.png`, two clips);
  a second drawing of the arm for when it is raised, for the 12 who fold their paws
  (`raised-arms.mp4`);
  the lead's notes on the drawings (`notes-before-after.png`).
- **Also done:** a real court at phone size, pale and dark, with the frame cost
  (`court-fights.png`, below); hats and the mallet's emblem follow the new shapes.
- **Next, in order:** the Abyssal helmet, then champion
  by champion, Goldmend last.
- Code: `champion-redesign/plush/`, listed in `scripts/champion-redesign/candidates.ts`;
  all 18 are in use (`champion-redesign/in-use.ts`, one line a champion). No PR, nothing on
  main; `[skip ci]` on every push.
- Branches: `claude/champions-2-0` (code), `claude/champions-2-0-pictures`.

## What Sunbara does that the others didn't

- It is still the same friend: same face, same calm, same fruit, only softer.
- It is one big smooth shape. Its fur is a few large, rounded locks, never spikes
  or plates.
- Its face is small and simple with clear space round it, and its muzzle is blunt.
- Its colors are warm and close together, creamy where the light lands, with no
  dark patch cutting up the head.
- Its one idea sits on top and leaves the body free to hug, paws on its belly.

## Direction A

Width in game units, from the front (limit 48). Area limit 144,851, the most a champion
takes today; the raised arms are counted, and all 18 are inside it. Every one of the
504 skins has been fitted since (below).

| Champion  | Width | Area, today → A   | SVG KB, today → A |
| --------- | ----- | ----------------- | ----------------- |
| Pyranda   | 47    | 111,321 → 115,792 | 80 → 66           |
| Coilemur  | 47    | 118,612 → 119,704 | 83 → 82           |
| Voltkit   | 47    | 126,082 → 133,133 | 83 → 86           |
| Cindrake  | 45    | 131,845 → 140,702 | 85 → 89           |
| Tidefin   | 48    | 132,794 → 137,360 | 82 → 87           |
| Terradon  | 35    | 93,755 → 103,426  | 89 → 71           |
| Astrabun  | 41    | 104,071 → 98,950  | 86 → 61           |
| Auralynx  | 44    | 142,590 → 137,351 | 90 → 96           |
| Lumoth    | 48    | 144,851 → 142,862 | 89 → 91           |
| Mystowl   | 47    | 109,441 → 97,582  | 110 → 59          |
| Duskveil  | 45    | 107,513 → 112,364 | 72 → 49           |
| Glacelle  | 42    | 106,796 → 113,079 | 128 → 60          |
| Halcyra   | 35    | 93,908 → 101,480  | 85 → 52           |
| Wombolder | 40    | 103,954 → 105,252 | 89 → 80           |
| Shadopus  | 45    | 91,515 → 101,269  | 83 → 119          |
| Pangrove  | 43    | 105,650 → 113,574 | 108 → 124         |
| Mossloth  | 41    | 92,470 → 96,987   | 101 → 72          |

Sunbara keeps its sketch (41 wide, area 126,075).

- Halcyra's beak keeps its gradient in its own layer: skins recolor it there by name
  (`skins/halcyra-beaks.ts`). Wombolder's stone is a fixed gray that a skin only tints.
- Lumoth is 160 art units wide today and Mystowl 156, over the limit of 140: A brings
  them to 140 and 136, so Lumoth's wings and Mystowl's plumes are shorter.
- Auralynx's cheek ruff is drawn with the head and marked `HEAD_MARK`: no part of the
  outline a hat is fitted to, and the ears' texture stays small.
- Tidefin's gills are shorter than today's: today it is 200 art units wide, and the
  limit is 140. The top pair sweeps up and out, the lower two out and a little down,
  all six from behind the head.
- Colors come from the palette, never fixed: a fixed shell brown and flame red
  stayed on every skin until the skins were looked at. The mallet keeps the game's
  own two wood colors with shading laid over, so skins still recolor it.
- A held piece has no `<g>` inside it (`Held` in `plush/base.ts`,
  `tests/unit/redesign-held.test.ts`): a skin takes it off up to the first `</g>`,
  and a nested one broke the outlines of the parts after it.
- What a hat replaces goes with it (`ctx.replaced`): Coilemur's ear magnet and tuft.

### Kept inside the texture limit without touching what shows

- From the front and the back a raised left arm is the right one's texture mirrored
  (`raisedArt` in `animation/assets.ts`); in profile only the near arm has one.
- A part that runs on under another stops a few units inside it (`k.tucked` in
  `kit.ts`): Lumoth's antennae and Auralynx's ears under the head, Auralynx's tail under
  its body and its body under the mane, Cindrake's far horn. Check a tuck by filming the
  moves before and after and comparing the frames: a film is the same every time
  (`rig-film.ts` seeds its luck). That caught Auralynx's tail, which lies over the body
  from behind and is whole there.

### What a fight costs

`court-fights.spec.ts -g cost`: the same scripted fight, today and new in turn, four
rounds of 6 s each, both casts' textures cut close. Real time between frames (medians,
ms), on a machine that draws on its CPU, so only the two beside each other mean anything:

| Fight                | Today | New   | Change | Draw calls, today → new |
| -------------------- | ----- | ----- | ------ | ----------------------- |
| Frostbite Lake, duel | 96.8  | 97.9  | +1.2%  | 14.6 → 14.5             |
| Frostbite Lake, 2v2  | 109.7 | 105.1 | −4.2%  | 15.5 → 15.1             |
| Lantern Yard, duel   | 113.2 | 118.6 | +4.8%  | 8.5 → 8.4               |
| Lantern Yard, 2v2    | 124.3 | 110.6 | −11.0% | 10.6 → 10.1             |

No cost shows above the noise: one cast's own rounds differ by 6 to 20%. Not measured on a
real phone.

The same four with everyone in Goldmend at Stage III, the skin that draws the most
(`-g "cost goldmend"`):

| Fight                | Today | New   | Change | Draw calls, today → new |
| -------------------- | ----- | ----- | ------ | ----------------------- |
| Frostbite Lake, duel | 99.0  | 93.3  | −5.8%  | 17.0 → 16.9             |
| Frostbite Lake, 2v2  | 117.4 | 119.1 | +1.5%  | 15.6 → 16.0             |
| Lantern Yard, duel   | 103.2 | 101.9 | −1.2%  | 10.8 → 10.9             |
| Lantern Yard, 2v2    | 113.7 | 109.4 | −3.8%  | 11.4 → 11.2             |

Level with today: one cast's own rounds differ by 2 to 34%.

**The light at a caster's hand is three pictures** (`animation/cast-light-images.ts`;
`cast-light.ts` says how they look), painted with the rig. It was laid down in up to 90
circles each frame, and an ultimate's covers more than the champion does. Six bodies
casting one move after another, alone on an empty stage (medians of five rounds, ms a
frame, on the CPU):

| Six bodies                                    | Version 1 | 2.0, circles | 2.0, pictures |
| --------------------------------------------- | --------- | ------------ | ------------- |
| Mossloth, Terradon, Pangrove, Lumoth: script  | 0.26      | 0.53         | 0.32          |
| Mossloth, Terradon, Pangrove, Lumoth: picture | 3.5       | 6.1          | 3.6           |
| Six others: script                            | 0.29      | 0.59         | 0.38          |
| Six others: picture                           | 3.6       | 6.2          | 3.9           |

### Skins on the new bodies: what is shared

- A champion that draws eyes of its own (Duskveil, Shadopus) adds the fighting brow itself,
  `ctx.brow` in the mood "focus"; `ctx.eye` has it already
  (`tests/unit/redesign-moods.test.ts`).
- A hat's place follows the new skull: `head-shape.ts` (measured,
  `measure-heads.ts`) and `headSeat` (`skins/head-seat.ts`).
- The mallet's emblem follows `propHead`.
- Raised arms go with every skin. What a skin puts in a paw or round a wrist sits where the
  new body has them, and goes up with the arm: `Redesign.armSeat`, `skins/arm-seat.ts`
  (`putInPaw` for the thing that replaces Pyranda's chestnut).
- Tools: `all-skins.ts` (name skins to see them large), `skin-moves.ts` (in motion),
  `check-svg.ts` (drawings the game would not show), `scripts/skins/headwear-audit.ts` (scalp above a hat's brim: 111 of 2,016 views are
  worse than today, most of them the Abyssal helmet).

### Where a costume's pieces go in each view

- **One side of the body in every view.** What is on one side in front is on the other side
  of the picture from behind (`skins/one-side.ts`; costumes that draw a piece the same both
  ways are listed in `skins/one-side-costumes.ts`). `redesign-one-side.test.ts` looks for the
  rest on every costume, with its exceptions named.
- **The far shoulder.** What a champion carries on its right goes on `FAR_SHOULDER` in profile:
  behind the body, the near arm, a near wing and a shell (`redesign-far-shoulder.test.ts`).
- **Long lines stay on one part.** Veins, glowing cracks and circuit traces are drawn on each
  part (`skins/line-prints.ts`), under its outline and what is set in it.
- **A coat's patches too.** Koi and spot patterns change sides from behind
  (`PATCHES`, `art/pattern-over.ts`). The tail doesn't, nor the arms of those who hold something
  (`REAR_ARMS_MIRRORED`): their layers are turned over whole.
- **What is held or worn shows from every side.** A blade, a cutlass and a lamp in the paw show
  from behind (`bladeUnseen`, `skins/legend-details.ts`), a pack or a ukulele shows edge-on in
  profile (`onBackX`), and Astrabun's moon is over its head from behind. The moon hangs at one
  height in every view, past the far ear in profile (`backdropBehindHead`).
- **What is turned over turns about its own middle.** Duskveil's hood leans, so a hat or a pin
  high on it is placed from the hood's edge there, not turned about the head's middle.
- **Round ears are over a band.** Pangrove's are in front too, and only what is tucked at an
  ear (`overEar`, `skins/band-round-ear.ts`) lies over it.
- **A body's own one-sided parts too.** Duskveil's hood tip, the sprouts, Glacelle's snow,
  Sunbara's leaf, Wombolder's pebble and Shadopus's knot change sides from behind (`onItsSide`,
  `champion-redesign/kit.ts`), and what a costume pins on them follows. After changing a head's
  outline, run `npx tsx scripts/skins/measure-heads.ts`.
- **White cloth has a light shade.** An Epic's back panel in white or near-white takes
  `PALE_SHADE` (`skins/modern-designs.ts`); the full shade read as dirt.
- **What is worn stays put in motion.** A layer that carries a costume's piece (`wornLayers`,
  `animation/assets.ts`) moves with what it is worn on: headwear rides the head, and a cape or
  a pack on the scarf's layer gives about 4 degrees (`sewOn`, `champion-redesign/rig-limbs.ts`).
  A champion's own crest and scarf still swing. The Plaza has its own rig, not changed here.
- **A layer with nothing on it is not drawn.** Every layer is a picture of its own to the
  graphics card, so an empty one cost a draw a frame for each fighter. Its place stays on the
  rig for the next look (`animation/empty-art.ts`); a part counts as empty when its SVG holds
  no shape (`drawsNothing`), so return `""` for what a view doesn't show, never an
  invisible shape.

### Goldmend on the new bodies

Goldmend has no costume of its own to refit: it gilds the champion's own shapes. It
finds them by their marks (`art/marks.ts`), so a new drawing without them loses its gold
in silence. `tests/unit/redesign-goldmend.test.ts` holds each of the 18 to all the gold
today's shows, in every view and stage, with the halo over every part of the head.

- Mark the edge the gold should run along, last, so it lies over the details
  (`k.form(…, { kind })`). A mark may be a line nobody sees, where the gold wants a
  simpler path than the drawing has: Coilemur's rings, the tips of Shadopus's arms.
- A pair of wings is two groups; `restyleGroups` gilds each in its own coordinates.
- What stands in for a part goes where that part really is: `mainShape`
  (`skins/svg-points.ts`) applies every group's transform. Today's drawings still read the
  outermost one only, which is why facing right some of their pieces sit on the wrong
  side; that is main's to fix.
- The wheel behind the back is drawn live, not part of the art, so no sheet shows it: look
  in a fight, in profile. It stands back as far as the new head reaches further back
  (`headBack`, `skins/head-seat.ts`), or it covers one end of the halo. The Void Knights'
  seal shares the place.
- In the Plaza the wheel still stands where today's does: `plaza/` is another session's to
  edit. Once 2.0 is on main, `skinFx` in `plaza/plaza-cosmetics.ts` needs
  `headBack: b.character ? headBack(b.character as CharacterId) : 0` beside `headY`, as
  `animation/rig.ts` passes it. Left out, it counts as 0.
- Tools: `goldmend-sheet.ts` (one champion, three stages, today above new),
  `COST_SKIN=goldmend cost.ts`, `court-fights.spec.ts -g "cost goldmend"`.

Not looked at yet for these: the comic, a real phone.

## The cast: the shelved first sketches

Width is the widest view, in game units (the hit circle is 48 across: 140 art units
at 0.343 each). Area is what the rig's textures cover, in art units² (`cost.ts`);
today's heaviest champion is Lumoth, 144,851. SVG is the size of the drawings behind
those textures: keep it under about twice today's. "Skins" is a **first look** at each
champion's 28 skins on a small sheet: about how many need refitting, not a measured
count. Terradon, Sunbara and Glacelle were looked at larger, one by one, and more was
found, so expect the others to rise.

| Champion  | One idea                                               | Width | Area, today → new | SVG KB, today → new | Skins to refit | What goes wrong                                                          |
| --------- | ------------------------------------------------------ | ----- | ----------------- | ------------------- | -------------- | ------------------------------------------------------------------------ |
| Voltkit   | A kite with a storm in it                              | 47    | 126,082 → 144,944 | 83 → 75             | about 2        | The two Mythicals' own pieces                                            |
| Cindrake  | A banked ember: a dark crust over live fire            | 47    | 131,845 → 127,785 | 85 → 78             | about 10       | Headbands cross the crust                                                |
| Tidefin   | A river runs over it and stands up as a wave           | 48    | 132,794 → 116,367 | 82 → 85             | about 3        | The Mythicals; garments' lower corner under the tail                     |
| Auralynx  | A monk at rest, fists of crystal on its knees          | 48    | 142,590 → 138,302 | 90 → 62             | about 3        | Fists cover a garment's sides from behind                                |
| Lumoth    | A lampshade of wings, with the light inside            | 47    | 144,851 → 138,612 | 89 → 72             | about 4        | Goldmend's gilded wings are lost; hands cover a small front              |
| Mystowl   | An eclipse that looks back                             | 48    | 109,441 → 109,978 | 110 → 59            | about 6        | Bands and goggles cross the third eye; Goldmend's wings are lost         |
| Terradon  | Carries a mountain                                     | 47    | 93,755 → 139,368  | 89 → 98             | 19             | The mountain hides every garment's back and most hats from behind        |
| Duskveil  | The lantern is the only thing really there             | 44    | 107,513 → 114,664 | 72 → 43             | about 12       | 11 hang their own lamp where the old pole was: it floats. Small fronts   |
| Coilemur  | Its tail is the magnet, ringed in copper wire          | 47    | 118,612 → 109,032 | 83 → 66             | about 3        | The Mythicals; tail over a garment's corner                              |
| Pyranda   | Hides in its own tail, with the night-light on         | 47    | 111,321 → 114,771 | 80 → 58             | about 2        | The Mythicals; tail over a garment's corner                              |
| Glacelle  | One line of ice around a warm heart                    | 47    | 106,796 → 95,733  | 128 → 56            | 7              | Goldmend's wings are wide; garments cut for a straight body              |
| Halcyra   | An arrow that grew wings                               | 39    | 93,908 → 105,363  | 85 → 47             | about 9        | In profile, bands stick out past the narrower brow                       |
| Sunbara   | Lit by its own sun                                     | 41    | 89,600 → 130,987  | 102 → 80            | 10             | Hats and the coat's fringe                                               |
| Astrabun  | Its ears are the crescent moon, the night inside       | 45    | 104,071 → 115,030 | 86 → 66             | about 9        | Its own prop shows beside the new mallet, or partly behind the head      |
| Wombolder | The door of its own burrow, a tally of who bounced off | 47    | 103,954 → 119,790 | 89 → 53             | about 16       | Hats are too small for the square head; the slab hides garments' backs   |
| Shadopus  | A drop of ink, at the moment it lands                  | 47    | 91,515 → 100,529  | 83 → 110            | about 4        | Headphones sink into the wider head; raised arms cross a garment's front |
| Pangrove  | A bud that can close, one long nose looking out        | 48    | 105,650 → 111,378 | 108 → 72            | about 8        | Clasped paws and leaves cover garments                                   |
| Mossloth  | A garden that forgot to move                           | 46    | 92,470 → 141,347  | 101 → 66            | about 3        | The Mythicals; moss color shows beside some palettes                     |

In all about 130 of the shop's 504 skins (28 each), by this first look.

## Close to someone else's character?

Compared from memory, not with a picture search, so a second look is worth having.
None reads as a copy. The nearest, all from what the champion already is today:

- **Terradon** and Turtwig or Torterra: a turtle with a sprout on its head, land on
  its back. Ours is one snow-capped peak behind a sleepy face, with no tree or spikes.
- **Tidefin** and Wooper: a blue axolotl with branched gills. Ours has arms, six pink
  gills, a headband and sash, and a wave for a tail.
- **Voltkit** and Emolga: an electric gliding squirrel. Ours is a striped sugar glider
  in goggles, its sails full of lightning.
- **Duskveil** and the Black Mage: a dark face with lit eyes under a pointed hood. Ours
  is a hood bent over by its own lantern, over empty sleeves.
- **Shadopus** and the Octolings: a dark mask round the eyes. Ours is a whole octopus,
  its mask a tied ninja band.

## Learned on the way

- **Weight was in the gradients, not the shapes.** Every part carried all of its
  champion's gradients, three to six times today's SVG. A redesign's part now keeps
  only what it uses (`champion-redesign/used-defs.ts`), with the same pixels.

- A mark belongs to one champion: three gills are Tidefin's, tall ears Astrabun's.
- Color a dark material from the palette's `dark`, never `accent`: some skins have
  a bright accent (Cindrake's crust turned orange on four).
- A tail seen from behind grows out of the back: start its fill clear, from behind only.
- Nothing on the back rises past the middle of the head: Terradon breaks this, and
  pays with 19 skins.
- A held piece (`data-held`) holds no group of its own. Skins cut it out up to the first
  `</g>`, so a nested one leaves scraps, and its glow belongs inside it too.
- A mark a skin may take off asks `ctx.replaced` (Tidefin's headband, Sunbara's sun).
- Nothing is drawn past the picture's frame (`CREATURE_VIEWBOX`), the ground shadow included:
  a picture made into an image is cut there. `tests/visual/picture-frame.spec.ts` checks every
  look from front, side and back; only a glow's edge fainter than 9% may pass.
- A costume leaves the face clear: `tests/visual/face-clear.spec.ts` draws every look with and
  without its pieces and fails on more than 3 square art units changed on the muzzle, mouth or
  eyes (5 on the eyes, which count nearly to their rim). What belongs on a face (glasses, masks,
  mics) is named in `tests/visual/face-worn.ts`. A line that hangs over a face ends in
  something, a bead or a mic (`tests/unit/redesign-loose-ends.test.ts`).
- Shoulder pads go through `shoulderPads` (`skins/shoulder-seat.ts`): on a redesigned body they
  lie on the arms, behind the head, along the sleeve (`shoulders` in a design), and stay at the
  shoulder when an arm is raised.
- A Mythic's rune print has no plate seams on a redesigned body: one line right across chest,
  arms and tail read as a cut.
- Each design sets its own `groundDrop`, so its soles stand on the middle of its shadow
  (`tests/visual/feet-on-shadow.spec.ts` prints the offsets).
- Look at the moving poses (`comic-poses.ts`) before calling a drawing done: Halcyra's
  legs came off its body there, never in the three still views.
- A part that is ever shown alone is drawn whole, also where the body hides it at rest: Shell Up
  leaves only Terradon's shell on the court, and from the front it was a bare box
  (`tests/unit/redesign-terradon-tucked.test.ts`). Side on it hangs off the back, so its front
  half, with the holes its head and leg go in by, lies under the body at rest, and the rig stands
  it where Terradon stood (`tuckedShell`, `standAlone` in `rig-limbs.ts`). A shape that goes on
  out of sight says what shows of it (`mark`'s `at`), or a skin centers its emblem on the whole.

## The story comic

What the story needs of each body, and the panels to look at again:
[champions-2-0-comic.md](champions-2-0-comic.md). Read a champion's row before drawing it.

## On the day 2.0 is adopted

- `tests/unit/plaza-painted.test.ts` is red on this branch, and only that one: the Plaza's
  pictures must be painted again
  (`npx playwright test --config scripts/plaza-paint/playwright.config.ts`). That is
  the Plaza's lane; leave it red until then.

## Tools

- `motion-strips.ts` films every move from the rig, today above and new below;
  `motion-clip.ts` makes a labeled clip, `cast-clip.ts` one of many champions at once.
  `court/` films a scripted duel and 2v2 on two courts, today and new (`sheet.ts`), and
  measures their frames. `before-after.ts` sets a round of notes beside
  an older checkout of the branch.
- `compare-sheet.ts` sets a group's new drawings under today's; `candidates.ts` lists every drawing
  that `width.ts` and `cost.ts` measure.

In `scripts/champion-redesign/`: `rough-sheet.ts` (directions), `look.ts` (one, large),
`cast-sheet.ts` (all, and in black), `all-skins.ts`, `width.ts`, `cost.ts`,
`comic-poses.ts` (the comic's poses, seated ones included),
`cast-courts.ts` (the cast at battle size on real courts), `count-skins.ts`.
