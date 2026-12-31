# The prop library

A thing that is held, thrown, falls, turns, lies down, is opened or is seen from
more than one side in the films has one solid model here, and every film draws
it from that. Flat things (a label, letters) and living ones (a flame, cream,
water, smoke) stay drawings. A model keeps the looks and size of what was
approved: it only makes the turns and the rests right.

## What is ready

100 cm is a champion's height. "Size" is how it stands: across, up, deep.

| Thing                              | For     | Size in cm   | Use                                                     | Rests                                                     | Ready            |
| ---------------------------------- | ------- | ------------ | ------------------------------------------------------- | --------------------------------------------------------- | ---------------- |
| The box                            | all     | its own      | `puppet/` and each film's box                           | its own                                                   | before this list |
| Cindrake's wooden spoon            | ep 2    | its own      | `props/spoon-in-view.ts` ([how](../spoon-3d/README.md)) | `props/spoon-at-rest.ts`                                  | 80b3d3933        |
| Chestnut                           | all     | 10 × 9 × 8.5 | `"chestnut"`                                            | on its foot, on its side, on its face                     | 349a4f287        |
| Chestnut, bitten                   | ep 2 on | the same     | `"chestnut-bitten"`                                     | on its foot (also the bite to us), on its side            | 349a4f287        |
| Pyranda's bag of chestnuts         | all     | 25 × 27 × 14 | `"nut-bag"`                                             | standing, tipped to the right or left, on its back        | 349a4f287        |
| Bucket, its handle up (carried)    | ep 3    | 33 × 40 × 32 | `"bucket"`                                              | –                                                         | this commit      |
| Bucket, its handle down            | ep 3    | 33 × 31 × 32 | `"bucket-handle-down"`                                  | standing, on its side (also its mouth to us), upside down | this commit      |
| Umbrella                           | ep 3    | 17 × 62 × 12 | `"umbrella"`                                            | lying, lying the other way                                | this commit      |
| Coilemur's iron spoon              | ep 3    | 11 × 37 × 5  | `"iron-spoon"`                                          | on its back, on its face                                  | this commit      |
| Doorbell                           | ep 3    | 17 × 20 × 9  | `"doorbell"`                                            | on its back, on its face                                  | this commit      |
| Staff badge                        | ep 3    | 21 × 21 × 3  | `"staff-badge"`                                         | on its back, on its face                                  | this commit      |
| Key ring with three keys, jingling | ep 3    | 11 × 11 × 3  | `"key-ring"`                                            | lying, lying the other way                                | this commit      |
| The same, hanging or pulled taut   | ep 3    | 5 × 11 × 3   | `"key-ring-taut"`, `turn` for the way it is pulled      | –                                                         | this commit      |
| Birthday hat, in the air or a paw  | ep 3, 4 | 20 × 39 × 20 | `"birthday-hat"`                                        | –                                                         | this commit      |
| The same set down, or fallen       | ep 3, 4 | the same     | `"birthday-hat-standing"`, `"birthday-hat-lying"`       | standing; on its side                                     | this commit      |
| The same, crumpled                 | ep 3, 4 | 27 × 22 × 21 | `"birthday-hat-crumpled"`                               | as it fell                                                | this commit      |

Each has a sheet in [renders/props-3d](../renders/props-3d): its drawing until now
first, then the model at the same turns, then at rest with its shadow.

## In a film

```ts
import { thingArt } from "../../props-3d/thing-art";
import { gripIn, restNamed, touchingDown } from "../../props-3d/at-rest";

// In the air, or in a hand: any turn. A picture in cm, the thing's middle at 0, 0.
const art = thingArt("chestnut", { turn: 30, roll: 40, tip: 12 }, 12);
// Lying still, the camera looking 12 degrees down on the floor.
const { view, up, over, touches } = restNamed("nut-bag", "tipped to the left", {
  above: 12,
});
// Dragged by its rim: its lowest place on the floor.
const dragged = touchingDown("nut-bag", { turn: 25 }, { above: 12 });
// Where the hand goes, in cm from the picture's middle.
const hand = gripIn("nut-bag", "rim left", dragged.view);
```

- **A view** (`engine/view.ts`), in degrees: `roll` about its upright (its front
  goes to the right, 180 is its back), `tip` its top toward us (what a camera
  that looks down sees), `turn` the picture clockwise. `eye` is how far the
  camera is, for a close shot; left out, nothing gets smaller.
- **A rest** (`engine/rest.ts`): `up` is how high the middle of the drawing is
  over the floor; `over` the stretch of floor its soft shadow covers; `touches`
  where the shadow is darkest. Both in cm from under its middle, to the right
  (`x`) and toward us (`z`); on the picture `z` counts for the sine of `above`.
- **Paint a picture once** and keep it: one takes 0.2 to 0.7 seconds. For a turn
  in the air paint one for every 10 to 15 degrees before the shot, not in a frame.
- The ink, the shade and the light from above stay where they are in the picture
  however the thing turns. So never turn a finished picture: ask for its `turn`.

## To add one

1. `things/<thing>.ts`: its pieces from `engine/mesh.ts`, in the units of its
   drawing until now, with its colors, grips and, if it is hollow, its weight.
   Name it in `library.ts`; its rests in `rests.json`.
2. Keep its drawing until now as `old/<thing>.svg` (cm to its unit in
   `turns.json`), and look at both:
   `npx tsx scripts/series/props-3d/draw-sheet.mts <sheet.png> <cm in a cell> <pixels a cm> <thing>`
3. Let Blender look at it too, and run the test:
   `npx tsx scripts/series/props-3d/write-meshes.mts <things.json>`, then
   `<venv>/bin/python scripts/series/puppet/rest/library_views.py <things.json>`, then
   `npx vitest run tests/unit/series-prop-library.test.ts`.
4. Its row above, with the commit.
