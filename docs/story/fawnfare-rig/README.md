# Fawnfare's rig

How the story draws Fawnfare, in the comics, in First Tussle, at your heel
and on its stickers. Code: `apps/client/src/story/fawnfare/`. Its look is
option C "Chime", which the owner approved on 18 Dec 2026; its body, its
stance and how it moves were redrawn with Blender as the measure, and the
owner approved them on 2 Jan 2027 ("Duyệt nai con mới"). Its fight behavior
is in [docs/story-finale.md](../../story-finale.md).

## How it is built

- **One skeleton for every view** (`body-plan.ts`): each joint is a place in
  three directions (forward, up, to the side), measured in Blender
  (`scripts/story/fawnfare-rig/blender/`). `joints.ts` turns it into the
  front, side and back pictures, so a leg has the same length in all three.
- **Legs** (`legs.ts`): a hoof is put where it stands, the knee or hock is
  worked out from the two bones. A leg is never drawn longer than 1.1 times
  its length (`tests/unit/fawnfare-rig.test.ts`, every move and pace).
- **Pieces** (`pieces.ts`): each part of each view is its own picture, at the
  champions' line weight (`outlined`, 0.8, never baked in). The face's parts
  have one piece per expression. Leg bones and hooves are shared by all views
  (`limb-art.ts`). The test holds each view's pieces to their hash: a new
  look needs the owner's approval first.
- **Painted once** (`atlas.ts`): each stage's pieces are measured, packed
  into one page and drawn into one canvas texture while the scene loads. A
  frame never draws an SVG.
- **Right** is the left view mirrored.

## How it moves

A move is a pose at a time: `poses.ts` lists them (`FAWN_MOVES`),
`placement.ts` puts every piece where the pose has it, `fawnfare-rig.ts`
only places images.

| File                   | What it holds                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `gait.ts`, `going.ts`  | Going: a four-beat walk, a trot and a bound, one growing out of the other with its pace. Its hooves step as far as it really moves: none slides |
| `lying.ts`             | Folded up at rest, asleep, flat and still when it hides, looking up out of hiding                                                               |
| `acts.ts`              | Getting up (hind end first, then the knees), lying down, the startle, the stretch                                                               |
| `head-turn.ts`         | Looking back over its rump: its own heads of the other views, its eyes shut on the way, as the friends turn                                     |
| `tussle-look.ts`, etc. | Which move a fight's step asks for                                                                                                              |

The order of the hooves in the walk, the trot and the bound is a real
animal's: [Mammal gaits, Murray State University](https://campus.murraystate.edu/faculty/tderting/mammalogy2001/Tracks/Mammalgaits.html).

A comic asks for it in the champions' words
(`story/comic/cast/fawnfare-guest-rig.ts`): `sit` is at rest, `hurt` hides,
`victory` sniffs, `wave` peeks, `basic` bumps.

**Its size on a comic's page** is the height of the pose the panel ends in
(`spot.height`), so a pose lower than another needs a smaller height for the
same fawn: 0.84 for rest and 0.65 for hiding, of its standing height from the
side.

## The pictures

Made by `scripts/story/fawnfare-rig/` (the game's own path: the atlas
painted, Phaser placing it, champions drawn by their own rig).

| Picture                                                              | What it shows                                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [rest-newborn](rest-newborn.webp), [rest-tuned](rest-tuned.webp)     | Its whole drawing above the rig standing                                                 |
| [poses-newborn](poses-newborn.webp), [poses-tuned](poses-tuned.webp) | Its moves in every view (front, left, right, back)                                       |
| [fight-size](fight-size.webp)                                        | At fight size, beside Pangrove and Mossloth                                              |
| [zoom/](zoom/)                                                       | 4× nearest-neighbor crops: fork, eyes, ears, ruff, hooves, legs, tail, rest, hiding      |
| [redraw/](redraw/)                                                   | What the owner approved on 2 Jan 2027: the old drawing beside the new, and the new moves |
