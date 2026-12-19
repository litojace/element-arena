# Fawnfare: the chosen design (C, Chime)

**Approved by the owner on 18 Dec 2026, about 6:10 PM PT, at commit
`92fa758`** (through the lead): "Ok duyệt và chốt", approved and final.
What was approved: option C, Chime, with its legs whole and tucked under
the body (the body drawn over their tops) and its haunch part of the body
(one shape from the side, one rump from behind), as on the pictures in
this folder at that commit.

**Chosen by the owner on 18 Dec 2026** (about 4:1x PM PT, through the
lead): "Fawnface C ok như mà cặp chân front nhìn như bị gãy". In English:
C is fine, but the pair of front legs looked broken. The legs are fixed
(below). This file hands the design to step b of
[04-systems.md](../04-systems.md), section 10: the rig. The pictures and
how they were made are in [README.md](README.md). The drawing code is the
reference for every number here: `scripts/story/fawnfare/` (`anatomy.ts`
for the body, `options.ts` `chime` for its dressing, `face.ts` for its
expressions, `kit.ts` for the shared recipe).

## The look

- **A newborn fawn as tall as a champion.** Warm fawn bark with cream
  spots in two rows along its back, a cream belly, chest, muzzle and rump
  patch, dark hooves.
- **One antler, a tuning fork,** from the middle of its brow: a short stem
  and two parallel tines, each tipped with a green bud. It is Fawnfare's
  silhouette; its roots tuck under the head's outline in every view.
- **The tuning fork on its face:** a pale yoke across the brow and a blaze
  down the nose (the fork's stem).
- **A ruff of round new leaves** round its neck, and **a bell-flower
  tail** on a short green stalk.
- **Big glossy eyes** (the champions' recipe: ink, a green ring, two
  catchlights) with two lashes, a pink blush, a dark nose.
- **Its hum is Nature's green,** `--el-nature` (`#7fcf6a`): the rings its
  buds give, its notes, any glow. One thing, one colour.

| Colour (art) | Value     | Used for                                   |
| ------------ | --------- | ------------------------------------------ |
| light        | `#fde9cc` | the lit side of the bark                   |
| mid          | `#d6a066` | the bark                                   |
| dark         | `#4d2f1b` | the outline, hooves                        |
| cream        | `#fff6e6` | belly, chest, muzzle, spots, the fork      |
| leaf         | `#7fcf6a` | the ruff, the tail's stalk (`--el-nature`) |
| leaf light   | `#d4f5ac` | leaves' lit side                           |
| leaf dark    | `#3b7f36` | leaves' veins and shade                    |
| eye ring     | `#8fe07a` | the iris                                   |

These are art colours, like a champion's palette: no new UI token.

## Lines and size

- Drawn in the champions' 200-unit box at their widths (outline 2.1) and
  passed through `outlined` (`apps/client/src/art-outline.ts`), so the
  lines are at `OUTLINE_WEIGHT` 0.8, like every champion, skin and pet.
- At battle size an art unit is half a rig pixel times the rig's scale
  (checked: Mossloth's own picture placed this way matched its live rig).
  The newborn's head is 82 units across (a champion's face is 96); it
  stands as high as a champion.
- Painted once to pixels when the match loads, as the bosses and fighters
  are (`fighter-prepaint.ts`, `boss-*-rig.ts`): never an SVG drawn per
  frame (CLAUDE.md, "A canvas never gets an SVG image in a frame").

## Stages

| Stage                 | Where                                            | Proportions (`STAGES` in `anatomy.ts`)                                              |
| --------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| newborn               | the finale: Shh, the Octave, First Tussle        | head 82 × 70, body 54 wide × 44 high (68 long), legs 22, knees leaning in (`wob` 1) |
| after "DO!" (`tuned`) | the Plaza follower                               | head 80 × 68, legs 25, steady (`wob` 0.2), a first leaf on the fork                 |
| grown                 | not in the story; a direction for a raid one day | head 62 × 52, legs 54, a neck 26, a great fork with leaves                          |

## The legs (the owner's note)

The first pictures drew each leg as a stick bent at an angle and laid on
the belly, so a newborn's knock knees read as a break. Every leg is now one
tapered shape (`leg` in `kit.ts`): wide at the shoulder or thigh, a soft
bulge at the knee or hock, a slim cannon, a hoof, on one smooth curve
through the joint, never an angle.

- Every leg's top tucks under the body, which is drawn over it: only the
  body's own outline shows where they meet. (A
  first fix faded the near legs' tops into the chest; their outlines ran on
  up through the belly patch and cut the spots, so the lead asked for
  this.) The belly patch and the spots stay whole.
- The newborn's knees lean in by 2 units and its hooves stand a little
  apart: wobbly, not broken. After "DO!" they stand straight.
- The four hooves never merge: the far ones stand a little higher (farther
  back), and each pair is spread by more than a leg's width.
- From the side the hind leg's hock bows back gently; the far legs show
  between the near ones, darker.
- **The haunch is part of the body** (owner, 18 Dec ~5:20 PM PT: "Đùi sau
  lộ rõ hình oval vậy có thô quá ko", the hind thigh showed as a crude
  oval). From the side the body is one shape (`sideBody` in `anatomy.ts`):
  chest, back, a round rump that flows down into the near thigh, the
  thigh's lower edge with the hind leg coming out from under it, the belly.
  It is outlined only where it makes the silhouette; inside, one short soft
  crease at the thigh's front and a soft light on its round, in the body's
  own shading. The far thigh is hidden behind it; only its leg shows. From
  behind (`backRump`) the rump is one shape too: the back, both thighs
  bulging at the sides, and a soft cleft between them with the tail above
  it and the far forelegs showing through, never two circles.

The close-ups are in [zoom/legs-chime.webp](zoom/legs-chime.webp): each
foreleg on its own from the front, then the side and the back, every
stage, at 4 px a unit.

## Parts list for the rig

Each part is one picture, painted once; the rig places, turns, scales and
fades them (as `boss-snoozaku-rig.ts` does). Three views are drawn; the
right view is the left one mirrored. Draw order is as listed, back to
front. Pivots are where the part turns.

**Front** (`down`)

| Part               | Pivot                            | Notes                                        |
| ------------------ | -------------------------------- | -------------------------------------------- |
| shadow             |                                  | a flat ellipse on the ground                 |
| legHindL, legHindR | top, under the body              | far legs, darker; hooves 2.5 higher          |
| legForeL, legForeR | top, under the chest             | near legs; the body is drawn over their tops |
| tail               |                                  | hidden from the front                        |
| body               | its middle (breathing scales it) | the grown stage's neck is in it              |
| coat (the ruff)    | the neck                         | over the chest, under the head               |
| ears               | each ear's root                  | swing by expression (below)                  |
| antlers (the fork) | its root, under the head         | under the head's outline                     |
| head               | the top of the neck              | the face's mark and the nose are part of it  |
| cheeks, mouth      | with the head                    | expression parts                             |
| eyes, brows        | with the head                    | expression parts; the blink swaps the eyes   |

**Side** (`left`): legFarHind, legFarFore, earFar, tail (the bell), neck,
legNearFore and legNearHind (their tops under the chest and the thigh),
body (chest, back, rump and thigh in one shape), coat, antlers (the
fork, one stem, two tines seen edge-on), head, cheeks, mouth, ear (near),
eyes, brows.

**Back** (`up`): legForeL, legForeR (far, between the hind legs), antlers,
head (with the crown's whorl), ears, legHindL, legHindR (their tops under
the thighs), body (the rump in one shape: both thighs, the cleft, the rump
patch), coat (the ruff, over the head's lower
edge, as things on the back are), tail (the bell, on top).

## The four poses

Each pose moves the parts above; nothing is redrawn.

1. **Wobble-walk.** Legs step in diagonal pairs with a short stride; the
   newborn's knees dip in on each step and the body sways side to side
   (2–3°). The fork bobs a beat behind the head, the bell tail swings and
   rings. After "DO!" the same walk without the wobble: a trot.
2. **Hum, hooves over its mouth.** Sitting back on its haunches, both
   forelegs raised and crossed in front of the muzzle (the forelegs turn
   up at their chest pivots), expression `humming`, its body rising and
   falling with the hum. Notes in its green fade up from the fork.
3. **Headbutt.** A crouch (body down 3 units, head lowered 8°), then a
   lunge leading with the fork, the head tilted down, expression
   `determined`; on contact a small squash and the fork's rings. 1 damage;
   the stage ends when it lands (02-chapters.md, First Tussle).
4. **Sit.** Hind legs folded under the haunches, forelegs straight, the
   tail curled forward; expression `calm` or `happy`. Its rest pose in the
   Plaza and in the comic.

## Its face: the expression parts

From `FACES` in `face.ts`. Each expression is a choice of these parts, so
the motion comic changes a face by swapping parts.

| Part   | Choices                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------ |
| eyes   | open (where they look, the pupil's size, a flat lid); shut (soft downward curves); happy (upward arcs) |
| brows  | none; worried (inner ends up); set (sloping down to the nose)                                          |
| mouth  | smile ("w"), o, wobble, grin (with a tongue), set (a firm line), hum (pursed, puffed cheeks)           |
| ears   | lifted or dropped, in degrees; one ear up for curious                                                  |
| head   | a tilt about the top of the neck                                                                       |
| cheeks | the blush's strength                                                                                   |

| Expression | Eyes                       | Brows   | Mouth  | Ears and head                     | Blush |
| ---------- | -------------------------- | ------- | ------ | --------------------------------- | ----- |
| calm       | open                       | none    | smile  | as drawn                          | 0.5   |
| curious    | open, looking up and aside | none    | o      | +6°, the left +16° more; tilt −9° | 0.5   |
| scared     | open, pupils at 0.62       | worried | wobble | −30°; the buds ring               | 0.25  |
| happy      | happy arcs                 | none    | grin   | +12°; tilt 4°                     | 0.75  |
| determined | open, flat lid, pupils 0.9 | set     | set    | −8°                               | 0.4   |
| humming    | shut                       | none    | hum    | −6°; tilt 3°                      | 0.7   |
| blink      | shut                       | none    | smile  | as drawn                          | 0.5   |

**In motion** (the motion comics and the rig):

- **Breathing:** the body's scale and the head's height rise and fall
  together, slowly (about one breath in 2.5 s, a 2 % swell); a newborn
  breathes a little faster.
- **Blinking:** the `blink` frame for about a tenth of a second, every 3
  to 5 s, at random.
- **The rings and notes** fade in and out (CLAUDE.md, "Effects fade in
  and out, never blink"), and nothing flashes more than three times a
  second.
- **Reduce motion** keeps still panels with fades only: no breathing, no
  blink, no shake.

## For step b

- The eye in `kit.ts` copies the champions' recipe. The rig should share
  the champions' eye from `creature-design.ts` (extract it) rather than
  keep a second copy.
- The leg builder and the expression table move with the rig into the
  client, in a module of their own (its parts, its poses, its face).
- Run the effect budget for its rings and notes, and
  `match-nothing-loads.spec.ts`: its parts are painted behind the loading
  screen.
