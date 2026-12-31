# Fawnfare's rig (story mode, step F b)

The production rig for Fawnfare, option C "Chime", which the owner approved
on 18 Dec 2026 at `claude/story-fawnfare` `92fa758`. Code:
`apps/client/src/story/fawnfare/`. Story mode stays off (`STORY_MODE_ON`):
nothing here is seen by players yet. Its fight behaviour is in
[docs/story-finale.md](../../story-finale.md).

## How it is built

- **The approved drawing, moved unchanged.** `anatomy.ts`, `dress.ts`,
  `face.ts` and `kit.ts` are the design study's code, cut to option C and
  the two stages the story uses (newborn, tuned). Every picture they make
  (2 stages × 3 views × 7 expressions) is byte for byte the design's:
  `tests/unit/fawnfare-rig.test.ts` holds each one to its hash.
- **Pieces** (`pieces.ts`): each layer of each view is its own picture, at
  the champions' line weight (`outlined`, 0.8, never baked in). The face's
  parts have one piece per expression, so a face changes by swapping
  pieces. Pose-only pieces: the forelegs with a round shoulder (a raised
  leg's top shows in the hum) and the hind legs folded under the haunch,
  hoof flat (sitting and humming, seen from the side).
- **Painted once** (`atlas.ts`): each stage's pieces are measured, packed
  into one page, decoded once and drawn once into a canvas texture while
  the scene loads. A frame never draws an SVG.
- **Poses** (`poses.ts`, `placement.ts`): walk (the newborn's wobble, the
  tuned trot), hum (sitting, hooves at its mouth, eyes shut), headbutt
  (crouch, lunge, squash, back) and sit, plus breathing and blinking (both
  still with Reduce motion). The rig (`fawnfare-rig.ts`) only places images.
- Front, side and back are drawn; the right view is the left one mirrored.

## The pictures

Made by `scripts/story/fawnfare-rig/` (the game's own path: the atlas
painted, Phaser placing it, champions drawn by their own rig).

| Picture                                                              | What it shows                                                                                                                                                                                                |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [rest-newborn](rest-newborn.webp), [rest-tuned](rest-tuned.webp)     | The approved drawing above the rig at rest: the same picture. `tests/visual/fawnfare-rig.spec.ts` compares them pixel by pixel: 0 of about 90,000 pixels differ, at a tolerance of 12                        |
| [poses-newborn](poses-newborn.webp), [poses-tuned](poses-tuned.webp) | Every pose in every view (front, left, right, back)                                                                                                                                                          |
| [fight-size](fight-size.webp)                                        | At fight size, beside Pangrove and Mossloth                                                                                                                                                                  |
| [zoom/](zoom/)                                                       | 4× nearest-neighbour crops: fork, eyes, ears, ruff, hooves, the hum's hooves (front and side), the headbutt's face, the sitting and humming legs and hind hooves (side and back), the tail, the walking legs |
