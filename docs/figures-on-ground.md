# Figures on the ground

Owner, 31 Dec 2026: "tránh vẽ đuôi thấp hơn chân mặc dù đang đứng trên đất"
(don't draw a tail lower than the feet of someone standing on the ground). The
ground is seen a little from above, so what is further back stands a little
higher in the picture. These rules hold for champions, bosses, pets and the
story's friends, in fights, the Lobby, the Plaza, results and comics.

## Tails

- A tail on the floor comes down to it and rests there: its lowest dark line on
  the floor, never under the near sole, never a little over the floor.
- From the side its line lies between the two soles. It grows from the middle
  of the body, so from near to far: near leg, tail, far leg.
- At rest it is a curve and stays a little alive; its root stays in the body.
- Each figure sways on a beat of its own, from who it is and where it first
  stood, so a row of friends never wags in time. It keeps that beat through
  every pose.
- Whatever leans or turns the body comes first; laying the tail is the last
  step of a pose.
- Lying on the floor never costs a tail what it has to show. Cindrake's flame
  stays clear of the body and the wings: that tail comes up with its root and a
  little to the side, never by turning in. Terradon's is short and cut blunt, so
  its root goes further into the body. After a change run
  `redesign-motion.spec.ts` and `champion-animation.spec.ts` (`tests/visual/`).
- A soft tail bends as it sways, its tip a moment after its root (owner,
  1 Jan 2027). How much goes by what it is made of: fur softly, a fin slowly, a
  thin one most at the tip, one with a ball or a charm at its end only a little.
  Stiff and very short ones turn whole. Its rows only slide sideways, so its
  line on the floor stays where it is, and its outline is one unbroken curve.
  Its tip goes no further behind the head than a stiff one's would.
- A tail that is held up (Shadopus, Astrabun, Halcyra) may be anywhere over the
  floor, never under it.

## Feet and seat

- From the side the far sole ends a little higher than the near one.
- Breath moves the chest, the shoulders and the head. Feet, and the seat of
  one who sits, stay where they are.
- Whoever sits rests on the ground with seat, feet and tail alike: on one line,
  within a pen stroke, from every side. A tail that hangs while its champion
  floats (Auralynx) lies down once it sits.
- What a champion wears or holds low (a lantern, keys, a staff, a wing's tip,
  Auralynx's ring) comes up while it sits, or it would go into the ground:
  `lifts` in `champion-sits.ts` for its own look, `SEAT_LIFTS` in
  `seat-lifts.ts` for a costume, per view. Its look standing doesn't change.
  Cloth may lie on the ground, up to 2.5 rig units under the line.
- Of two things on one ground, the one that stands lower in the picture is in
  front.

## Shadows

- A figure has one shadow, under its feet or its seat. It lies on the ground,
  not on what stands there.
- A tail has no round shadow of its own. The one at the feet may reach a little
  further, softly, on the tail's side. In a hop there is one soft shadow under
  the whole figure.
- It fades as the foot lifts and comes back as it lands, over several frames.
  It never switches on or off.
- It needn't match real life: the right place where it touches, the right size,
  and never over a thing it shouldn't cover (owner, 31 Dec).

## The shadow under a tail

In the Lobby and on the results' stage the one shadow at a figure's feet goes
on under a tail that lies near the floor: 12 rig units past the tail's end,
pale there. It is still one shape, and the side away from the tail is as it
was. It belongs to the shadow only: the aura keeps the ground's ellipse
(`ground.ts`).

- `animation/tail-shade.ts`: how far it goes, from the tail's measured
  underside in the pose being drawn. So a new look needs no number here. It is
  0 for who floats, for a tail held up, and in a hop.
- `art/stage-shade.ts`: writes that to the page, as `--tail-reach` (shares of the
  shadow's rim), when it has changed by half a unit, and at most 120 units a
  second. Low's and Reduce motion's stills have it from their resting tail.
- `themes/poster/stage-shade.css`: draws it.

Two in a row never darken the floor twice: no shadow reaches its neighbor's
(`tests/visual/stage-shade.spec.ts`, `tests/unit/tail-shade.test.ts`). Fights
and the Plaza keep round shadows.

## Joins, ends and fire

- A limb, ear, horn or tail turns about its root, and the root stays inside the
  body at the largest turn too.
- The line inside a thigh or heel starts and ends in a point. It never doubles
  the arm's edge, floats with a blunt end, or swings in and out within a few
  pictures. Look at it at 3x, in the walk.
- No cut corner, nib or gap at the end of a tail, ear or flame while it rests.
- A flame stands on the very end of what burns and rises; going somewhere, it
  leans back.
- Nothing is there for only a few frames.

## Mending what is approved

A mend never changes how anybody moves or stands in something the owner
approved. Compare the two side by side, and ask first if it can't be helped.

## Who is not held to it

Whoever floats (Auralynx, Lumoth, Mystowl, Duskveil, Glacelle), swims, hangs,
jumps or has fallen over. They come under it again as they land. One
who floats still has no tail under its own feet.

## Where it is

| File                                       | Its job                                                                    |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| `animation/on-ground.ts`                   | How high the far sole and a tail lie, and turning a tail down to the floor |
| `animation/tail-undersides.data.ts`        | The underside of each look's tail, measured from its drawing               |
| `animation/champion-sits.ts`               | Each seat: how far down, on which legs, and what comes up clear of it      |
| `animation/seat-lifts.ts`                  | What a costume holds or wears low, lifted while it sits                    |
| `animation/tail-sway.ts`                   | Each figure's own beat                                                     |
| `animation/tail-bend.ts`                   | Which tails bend, and how                                                  |
| `animation/bent-picture.ts`                | Draws one in a fight (strips in the same batch) and on a stage             |
| `animation/bent-sheet.ts`                  | The bent copy a 2D canvas draws                                            |
| `plaza/plaza-tail.ts`                      | The same bend in the Plaza                                                 |
| `animation/rig.ts`                         | Does it last, after everything else that moved the body                    |
| `plaza/plaza-stand.ts`                     | The same for the Plaza, which poses its own fighters                       |
| `creature-profile.ts` (`profilePartOrder`) | Near leg, tail, far leg                                                    |
| `scripts/ground-line/`                     | Measures tails and soles, of champions and pets, and takes stills          |
| `tests/unit/on-ground.test.ts`             | Holds every tail, skins too, against its soles: standing, walking, leaning |
| `tests/unit/plaza-stand.test.ts`           | The same in the Plaza                                                      |
| `tests/unit/tail-undersides-fresh.test.ts` | Fails when a tail was drawn anew and not measured                          |

After changing a tail's drawing, run `scripts/ground-line` (`undersides`, under a
minute) and commit both files it writes.

## Looking at it

Draw a level line under the near sole at 3x or more, from the side, front and
back, standing and at six moments of a step. Look at the tail's line, both
soles, the tail's root and each shadow.

Seats: `scripts/story-poses/ground-lines.ts` measures every part of everybody in
every pose, over a whole swing of the tail (`COSTUMES=all` for the costumes), and
`tests/visual/seat-ground.spec.ts` holds the seats to it. Before and after, on
the line: `docs/story/body-poses/ngoi-truoc-sau-1.webp`, `-2` and `-3`.
