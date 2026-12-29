# Block out a prop and a camera

The owner's rule (29 Dec): what has to be right in physics or in perspective, or is
seen from more than one side, is **measured in Blender before it is drawn**. Here a
scene is a short list of plain solids in a JSON file. Blender says where each corner
and shadow lands in the film's picture, what hides what, and gives a picture to lay
under the drawing. It draws nothing for the film: the drawing stays our 2D.

For a figure's limbs (what a paw reaches, what covers what) use
[the puppets](../puppet/README.md); for the box, [its own drawing](../box-3d/README.md).

## Run it

With the puppets' Python (`bpy` and `pillow`, about 1 GB, outside the repo):

```bash
<venv>/bin/python scripts/series/block-out/block_out.py scripts/series/block-out/scenes/ep1-lightning.json --out <folder>
<venv>/bin/python -m unittest discover -s scripts/series/block-out -p "test_*.py"
```

About 10 seconds a scene. `<name>.png` is the film's picture at half size: a green
ring is in sight, a red one is hidden. `<name>.json` has, for each corner, mark and
shadow, its spot in the `film`'s drawing units, its `pixel`, whether it is
`inPicture` and what it is `hiddenBy`.

## A scene

A spot is `[across, toward, up]`, as in `engine/perspective.ts`: across from the
eye's middle, toward us from the place's wall (below 0 is behind it), up from the
floor. Units are the place's own.

| Part                   | What it says                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eye`                  | The place's own, copied from its art file: `x`, `y`, `foot`, `far`. Or a free one, looking `to` a spot, `far` its focal length: `at` another spot, or `off` so far, `above` degrees over it, `aside` degrees round to our right                                                                                                                                                                                                     |
| `camera`               | The shot's `{ x, y, zoom }`, as in its script                                                                                                                                                                                                                                                                                                                                                                                       |
| `light`                | `aside`: degrees round from straight behind the picture to our right (180 is behind us); `up`: degrees over the floor; `power`, `soft`                                                                                                                                                                                                                                                                                              |
| `air`                  | Light from everywhere, 0 to 1: little for a hard shadow                                                                                                                                                                                                                                                                                                                                                                             |
| `things`               | Each a `name` and a `shape`. `block`, `drum`, `ball`: `size` across, back and up. `sheet`: flat, a round `hole` in its middle, as a window in the ice. `the box`. `line`: a tail or an arm `along` spots, `thick`. `puppet`: a champion by its `pose` file (one whose place is `room`), `without` some parts; spots `onHead`, as an eye, are counted from its neck. All but a line stand `at` their foot's middle, `times` so large |
| `turn`, `tilt`, `roll` | Of a thing, in degrees about its middle: `turn` and `tilt` as the box has them (over 0 its lid comes toward us, so its front looks down); `roll` is clockwise as we see it                                                                                                                                                                                                                                                          |
| `mirror`, `clear`      | Of a thing, 0 to 1: ice or still water; glass. What is clear hides nothing                                                                                                                                                                                                                                                                                                                                                          |
| `isImage`              | 1: the thing upside down under height 0, as clear ice or still water shows it; spots on it go along                                                                                                                                                                                                                                                                                                                                 |
| `spots`                | Of a thing: named spots on it, from its foot's middle, in its own units before it turns                                                                                                                                                                                                                                                                                                                                             |
| `marks`                | Named spots of the room                                                                                                                                                                                                                                                                                                                                                                                                             |
| `rulers`               | Two of those by name: how much of the way between them is seen, 1 square to us, 0 from its end. Under about 0.5 a word or a number is hard to read                                                                                                                                                                                                                                                                                  |
| `corners`, `shadows`   | Names of things whose eight corners, or the shadows of those, are told                                                                                                                                                                                                                                                                                                                                                              |
| `tries`                | The same scene more than once: a name, and what differs; things by their names                                                                                                                                                                                                                                                                                                                                                      |

Stairs are blocks, a ladder is drums and blocks, a wheelbarrow a tilted block and a
drum on its side. Measure only what the picture turns on.

## Without Blender

For a light far away, `a` aside and `e` up, a spot `u` over the floor throws its
shadow `u * cos(a) / tan(e)` toward us and `u * sin(a) / tan(e)` to the left. Put
that spot into the place's own `see()`.

## Measured

**Our figures are drawn level** (the council's rule, 29 Dec). A camera with champions
in the picture stands at most about 15° over or under them, 20 where they are small or
dark: past that they no longer fit the floor. With only things, floor, ice or water in
the picture, any angle will do.

| Shot                   | Scene                              | Answer                                                                                                                                                                                                                                                                                                                          |
| ---------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ep 1, 0:29.8           | `ep1-lightning`                    | Flash 20° up, 8° right of the middle: the shadow is 2.7 times as long as the box is high, falls toward us and a little left, and ends at y 647                                                                                                                                                                                  |
| Ep 3, 40               | `ep3-everybody-does`               | 15° up, as far as figures drawn level go: eyes, number (0.95) and the tail along the floor all read. (25° shows more tail, but needs Coilemur drawn from above; from 35° the eyes are slits.) Coilemur can't have the box in its lap on the floor: the box is as high as its chin. On a seat 18 of its 85 high it holds the lid |
| Ep 3, 55               | `ep3-cab`                          | The film's level camera: the 7 is whole until the cab has sunk 0.15 of a champion, half at 0.3, gone at 0.5. From over the edge it reads until 0.5 (0.75 with the box leaning back 20°), but we look some 50° down on Voltkit, who is not drawn from there                                                                      |
| Ep 3, 58               | `ep3-palm`                         | The tank hides nothing below: it stands on open legs, and an arm (at most 0.63 of a champion) can't come round it. Shadopus **under** the tank, the palm 0.4 from the eye: the palm is as wide as Coilemur behind it is high                                                                                                    |
| Ep 4, 0:00             | `ep4-mirror`                       | 15° down (to 20): face, whole image and eight arms, with figures drawn level. 32° works only with Pyranda drawn from above; from 45° the arms lie over the image's face. The two arms behind Pyranda must spread: 125° from us or less, or its body hides them. All above y 1200                                                |
| Ep 4, 1:12             | `ep4-over-us`                      | The underside alone while the box is over us or comes with its nose up; its left end too as it goes, nose down. Its front, with number and label, shows as soon as it flies farther away than we lie: keep it right over us                                                                                                     |
| Ep 4, 2:10             | `ep4-window`                       | Window 1.4 of a champion wide, eye 2 deep: all four and the box's underside. At 0.8 only the box and edges of three                                                                                                                                                                                                             |
| Ep 4, 0:54             | puppet poses, tried by the hundred | Pyranda can't get both arms round the box: they are 17 long, the box 50 by 35. It can press itself against it, both paws flat on the near side, its head laid back                                                                                                                                                              |
| Ep 4, 1:15             | `ep4-straight-down`                | Straight down: the box is a small lid and two ropes on a shape 1.3 of a champion wide. No number, and nobody in the picture                                                                                                                                                                                                     |
| Ep 4, 1:43             | `ep4-night`                        | The tail (52 long) can't lie along the back of the box and still pass its far corner (71): the flame ends behind the lid, only its tip shows. Laid outward on the ice on Pyranda's free side, the flame stands clear                                                                                                            |
| Ep 4, knock            | `ep4-knock`                        | Mossloth's back and moss are wider than the box's end: the plank it leans on is hidden from every side. With Mossloth 20 (a quarter of its height) further back, the camera 45° round to the front corner and 5° up sees two thirds of the plank, the 7 and Pyranda's face                                                      |
| Ep 4, cheek on the lid | puppet poses, tried by the hundred | Not from the ice: the box is as high as its chin. Pyranda must sit about 20 higher, or lay its cheek against the lid's edge                                                                                                                                                                                                     |
| Ep 4, 2:38             | `ep4-ring`                         | 18° up. In a true ring those in front hide those behind. With nobody before the box all four and the 6 are clear. Mossloth's back shows in the upper half only if it sits turned away from the others                                                                                                                           |
| Ep 3, 37, 39, 40       | puppet poses, tried by the hundred | Where Coilemur's paws reach on the box before it, its arms at most 1.1 long. Seat 18 high: on the lid, 3 in from its back edge, ±9 from the middle; not 9 in. Seat 10 to 14: only the back side, 5 under the lid, ±16. Seat 0 to 6: none of these. Never the box's corners                                                      |
| Ep 4, 0:04             | `ep4-spin`                         | The number is read until the box has turned about 45; from the other side it comes back at about 315 (not drawn). Between, we see its ends and its bare back                                                                                                                                                                    |
| Ep 4, 0:15             | `ep4-feet`                         | 15 up. Three side by side need 62 between them to be in one picture, so the camera sees them from the head down: put the feet at about y 500 and let the ice fill the rest. Water flattens what is under it: Shadopus 70 deep is seen as if 20 deep, just below the feet                                                        |
| Ep 4, 1:27             | `ep4-pull`                         | Its paws on the box and both feet against Mossloth: not found in about 9 minutes of search; at best the arms are 1.4 short and cross. It works with the END OF THE ROPE at its chest: feet against Mossloth's belly, the rope past Mossloth's shoulder, both seen from the side and the number free                             |
| Ep 4, 2:10             | `ep4-window`                       | With Mossloth sunk forward a window 1.4 wide cuts Voltkit; 1.6 wide, its middle 6 left of the box's and 12 behind it, shows the box and all four                                                                                                                                                                                |
