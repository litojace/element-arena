# The prop library

One size of chestnut everywhere, loose, held, bitten, in the bag and in a heap: 10 cm
wide, 9 high. Pyranda's bag: 25 wide, 27 high with its nuts. (100 cm is a
champion's height; draw both at the same scale.)

A thing that is held, thrown, falls, turns, lies down, is opened or is seen from
more than one side in the films has one solid model here, and every film draws
it from that. Flat things (a label, letters) and living ones (a flame, cream,
water, smoke) stay drawings. A model keeps the looks and size of what was
approved: it only makes the turns and the rests right.

## What is ready

100 cm is a champion's height. "Size" is how it stands: across, up, deep.

| Thing                                  | For     | Size in cm                                       | Use                                                                                                                                                                                                                                    | Rests                                                     | Ready            |
| -------------------------------------- | ------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ---------------- |
| The box                                | all     | its own                                          | `puppet/` and each film's box                                                                                                                                                                                                          | its own                                                   | before this list |
| Cindrake's wooden spoon                | ep 2    | its own                                          | `props/spoon-in-view.ts` ([how](../spoon-3d/README.md))                                                                                                                                                                                | `props/spoon-at-rest.ts`                                  | 80b3d3933        |
| Chestnut                               | all     | 10 × 9 × 8.5                                     | `"chestnut"`                                                                                                                                                                                                                           | on its foot, on its side, on its face                     | 349a4f287        |
| Chestnut, bitten                       | ep 2 on | the same                                         | `"chestnut-bitten"`                                                                                                                                                                                                                    | on its foot (also the bite to us), on its side            | d37792234        |
| Pyranda's bag of chestnuts             | all     | 25 × 27 × 14                                     | `"nut-bag"`                                                                                                                                                                                                                            | standing, tipped to the right or left, on its back        | 349a4f287        |
| Bucket, its handle up (carried)        | ep 3    | 33 × 40 × 32                                     | `"bucket"`                                                                                                                                                                                                                             | –                                                         | d09a48507        |
| Bucket, its handle down                | ep 3    | 33 × 31 × 32                                     | `"bucket-handle-down"`                                                                                                                                                                                                                 | standing, on its side (also its mouth to us), upside down | d09a48507        |
| Umbrella                               | ep 3    | 17 × 62 × 12                                     | `"umbrella"`                                                                                                                                                                                                                           | lying, lying the other way                                | d09a48507        |
| Coilemur's iron spoon                  | ep 3    | 11 × 37 × 5                                      | `"iron-spoon"`                                                                                                                                                                                                                         | on its back, on its face                                  | d09a48507        |
| Doorbell                               | ep 3    | 17 × 20 × 9                                      | `"doorbell"`                                                                                                                                                                                                                           | on its back, on its face                                  | d09a48507        |
| Staff badge                            | ep 3    | 21 × 21 × 3                                      | `"staff-badge"`                                                                                                                                                                                                                        | on its back, on its face                                  | d09a48507        |
| Key ring with three keys, jingling     | ep 3    | 11 × 11 × 3                                      | `"key-ring"`                                                                                                                                                                                                                           | lying, lying the other way                                | d09a48507        |
| The same, hanging or pulled taut       | ep 3    | 5 × 11 × 3                                       | `"key-ring-taut"`, `turn` for the way it is pulled                                                                                                                                                                                     | –                                                         | d09a48507        |
| Birthday hat, in the air or a paw      | ep 3, 4 | 20 × 39 × 20                                     | `"birthday-hat"`                                                                                                                                                                                                                       | –                                                         | d09a48507        |
| The same set down, or fallen           | ep 3, 4 | the same                                         | `"birthday-hat-standing"`, `"birthday-hat-lying"`                                                                                                                                                                                      | standing; on its side                                     | d09a48507        |
| The same, crumpled                     | ep 3, 4 | 27 × 22 × 21                                     | `"birthday-hat-crumpled"`                                                                                                                                                                                                              | as it fell                                                | d09a48507        |
| Glass elevator, 1.8 wide               | ep 3    | 180 × 210 × 125                                  | `"elevator-shut"`, `"elevator-open"`; any `elevator(open)`; who rides in it stands between `elevator(open, "behind")` and `elevator(open, "before")`                                                                                   | fixed                                                     | 6570bec2c        |
| Coilemur's iron door in its frame      | ep 3    | 122 × 181, 17 deep                               | `"iron-door-shut"`, `"-ajar"`, `"-open"`; any `ironDoor(SET.houseDoor, open)`                                                                                                                                                          | fixed                                                     | d37792234        |
| The stairs' house, its door, the steps | ep 3    | 190 × 235 × 150                                  | `"stairs-shut"`, `"stairs-open"`; any `stairsHouse(open)`                                                                                                                                                                              | fixed                                                     | d37792234        |
| Water tank on its legs                 | ep 3    | 188 × 223 × 188                                  | `"water-tank"`                                                                                                                                                                                                                         | fixed                                                     | 6570bec2c        |
| Vent pipe: 38 round where the arms go  | ep 3    | 57 × 114 × 57                                    | `"vent-pipe"`, its grip `waist`                                                                                                                                                                                                        | fixed                                                     | 6570bec2c        |
| Pyranda's duck cap                     | ep 3    | 53 × 31 × 64                                     | `"duck-cap"` (off, inside to be seen), `"duck-cap-worn"`, `"duck-cap-slid"`; any `duckCapWorn({ z, x })`                                                                                                                               | on its foot                                               | 1be4fb8fc        |
| Mossloth's leaf cap                    | ep 3    | 55 × 36 × 53                                     | `"leaf-cap"`, `"leaf-cap-worn"`; any `leafCapWorn({ z, x })`                                                                                                                                                                           | on its foot                                               | 1be4fb8fc        |
| Voltkit's goggles on their band        | ep 3    | 60 × 18 × 62                                     | `"goggles"`, `"goggles-slid"`, `"goggles-askew"`; any `goggles({ down, askew })`: the band stays on the skull                                                                                                                          | worn                                                      | 1be4fb8fc        |
| Pyranda's knit hat                     | ep 4    | 31 × 18 × 31 alone: .6 of what it is on the head | `"knit-hat"`, `"knit-hat-worn"`; any `knitHat(stretched)` from 0 (alone) to 1 (as wide as on the head), any `knitHatWorn({ z, x })`                                                                                                    | on its foot, its pompom up                                | 26bfa8b08        |
| Sandwich, one bite gone or two         | ep 4    | 41 × 26 × 34                                     | `"sandwich"`, `"sandwich-two-bites"`; its grips `left`, `right`, `below`, `bite`                                                                                                                                                       | on its foot                                               | 4c1bd757a        |
| The same in its block of ice           | ep 4    | 54 × 40 × 40                                     | `"ice-block"`, `"ice-block-wet"`; any `iceBlock(melted)` from 0 to 1, its right edge the wet one                                                                                                                                       | on its foot                                               | 4c1bd757a        |
| Glacelle's last door, bell and cord    | ep 4    | 101 × 185, 21 deep, and the bell                 | `"lone-door-shut"`, `"-ajar"`, `"-open"`; any `loneDoor({ open, swings, cord })`; who is in the doorway stands between `loneDoor(now, "behind")` and `loneDoor(now, "before")`; its grips `knob`, `bell`, `clapper`, `cord`, `doorway` | fixed                                                     | 3d8d1979e        |

Each has a sheet in [renders/props-3d](../renders/props-3d): its drawing until now
first, then the model at the same turns, then at rest with its shadow. For the
fixed ones, `fixed-in-place.jpg` (episode 4: `lone-door-in-place.jpg`) has the film's own picture, the model through
the same lens, and the one over the other. For what is worn,
`caps-goggles-on-heads.jpg` has the game's drawing beside the model on the same head
(`draw-on-heads.mts`).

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

Something fixed in a room, through one of the film's lenses (`film-lens.ts`):

```ts
import { throughLens } from "../../props-3d/film-lens";
import { elevator } from "../../props-3d/things/elevator";

// Where its middle stands on the map; 90: its front looks along the room.
const it = throughLens(lens, { x: -8.675, y: -0.3, up: -sunk }, 90);
const art = thingArt(elevator(cabDoors), it.view, it.dense);
c.translate(it.x, it.y);
c.scale(it.dense, it.dense);
c.drawImage(art.canvas, art.x, art.y, art.w, art.h);
```

Its colors are those of plain day: the film's night, neon and dawn go over it as
over the rest of the set.

The block of ice is seen through from every side. The frost and the puddle at its
foot stay drawings, on the ice under it. Sliding, it turns by `roll`; as it was
drawn until now, a little of its right side to be seen, is `{ roll: -12, tip: 12 }`.

The last door of episode 4 is `loneDoor` at the map's `DOOR`, its front to us. It
opens inward about its right post, `open` as the film counts it. `swings` turns the
bell about its hook; the bracket, which turned with it until now, stays on the
post. While somebody pulls the cord, `cord: "held"` leaves it out: draw it from the
grip `clapper` to the mitt. The mat, the shadow and the reflection stay drawings.

What is worn has its 0 in the middle of the skull, 5.85 rig units above the neck
joint (`things/head.ts`), and is as large as the head the game draws. Who wears
it hides its far side, so nothing of the band behind the head or of a cap's
inside shows; the near ear goes over it in profile, as in the game. Seen straight
from the side, the game draws both of Voltkit's glasses and the duck's eye
turned toward us; the model shows what is truly seen from there. Keep the game's
own drawing for a still profile, the model for turns and slips.

- **A view** (`engine/view.ts`), in degrees: `roll` about its upright (its front
  goes to the right, 180 is its back), `tip` its top toward us (what a camera
  that looks down sees), `turn` the picture clockwise. `eye` is how far the
  camera is, for a close shot, or where; left out, nothing gets smaller.
- **A rest** (`engine/rest.ts`): `up` is how high the middle of the drawing is
  over the floor; `over` the stretch of floor its soft shadow covers; `touches`
  where the shadow is darkest. Both in cm from under its middle, to the right
  (`x`) and toward us (`z`); on the picture `z` counts for the sine of `above`.
- **Paint a picture once** and keep it: one takes 0.2 to 0.7 seconds. For a turn
  in the air paint one for every 10 to 15 degrees before the shot, not in a frame.
- The ink, the shade and the light from above stay where they are in the picture
  however the thing turns. So never turn a finished picture: ask for its `turn`.

## A champion that turns

**The game's side drawings are not a true profile: they are turned 58° from the
front.** On a scale where 0° looks to the picture's left, 90° at us and 180° to its
right, the left drawing is 32° and the right one 148°. A turn from the one to the
other goes through 116°, so draw what is between from there, not from 0°, or the
head jumps. What the figure wears or carries turns by the same angles.

Measured on Voltkit; measure another champion before trusting it there. His solid,
a picture each 15° and a table of every feature:
[puppet/turn/README.md](../puppet/turn/README.md).

## To add one

1. `things/<thing>.ts`: its pieces from `engine/mesh.ts`, in the units of its
   drawing until now, with its colors, grips and, if it is hollow, its weight.
   Name it in `library.ts`; its rests in `rests.json`.
2. Keep its drawing until now as `old/<thing>.svg` (cm to its unit in
   `turns.json`), and look at both:
   `npx tsx scripts/series/props-3d/draw-sheet.mts <sheet.png> <cm in a cell> <pixels a cm> <thing>`
   For something fixed: its place and lens in `in-place.json`, the film's picture
   drawn anew with the film's code of today (an old one misleads), then
   `npx tsx scripts/series/props-3d/draw-beside-film.mts <sheet.png> <the episode's folder> <scale>`.
3. Let Blender look at it too, and run the test:
   `npx tsx scripts/series/props-3d/write-meshes.mts <things.json>`, then
   `<venv>/bin/python scripts/series/puppet/rest/library_views.py <things.json>`, then
   `npx vitest run tests/unit/series-prop-library.test.ts`.
4. Its row above, with the commit.
