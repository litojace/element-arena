# The Plaza's pictures in the game

The owner asked (21 Dec 2026) for the Plaza to be redrawn in the style of
the Lobby dens and the story comic's backdrops: "m thiết kế lại plaza theo
phong cách mới mà m đang áp dụng cho DEN và cốt truyện" (redesign the Plaza
in the new style used for the dens and the story). For 2.0 those paintings
gave way to pictures modeled and lit in Blender (31 Dec): how they are made is
in [modeled-plaza.md](modeled-plaza.md). This page is how the game shows them.
Every place, path, collision and spot is where it always was.

## What is a picture and what is drawn

- **Pictures**: the ground (one, 3300 × 2300, a pixel per world px, its river
  see-through over live water), the pond's bed, and every still thing, at 2
  pixels per world px. `plaza/painted/manifest.json` says which picture is
  which sprite, by its GFX key, with its box and anchor.
- **Drawn live**: water, ripples, jets, sway, bulbs, lamp light, flags, the LED
  wall, people, pets, the ball and every animal.
- **Words** are drawn over the pictures in the player's language, on the ground
  (the track's name, the pitch's ads: `plaza-ground-words.ts`) and on the
  boards, whose pictures are bare frames.
- **Shadows**: the sun is straight overhead, as it is for the champions
  (owner, 21 Dec: "Bóng của tất cả vật thể của plaza m cho nó đi theo mặt
  trời chiếu từ trên xuống đi chợ dễ. Cho hợp với bóng của tướng";
  [scenery-style.md](scenery-style.md), part 3). Every shadow is an ellipse
  centred under what casts it, as dark as a champion's (`PLAZA_SHADOW_ALPHA` in
  `hub-art/ground-shadow.ts`). One list, `stillShadows()` in
  `plaza-still-shadows.ts`, says where everything that stands still casts
  one: the ground's picture is made with it, and the scene draws none of them.
  A house is square, so its shadow is too (owner, 22 Dec: the ellipse stuck
  out past the house like a plate).
- **Day and night**: the pictures are the day. The night, the golden hour, the
  lamps and the bulbs are laid over them live.
- **The pond's reeds** (`reeds` in `gfx.ts`) are three clumps standing in the
  shallows, where nobody can walk: blades that taper to a point, cattails at
  different heights, and feet that take the water's colour and are lost in
  it, so no stem ends in a cut. Before (27 Dec) they were straight strokes
  cut off on one line, one clump out on the grass. They keep clear of the
  dock's posts, the rod and the line (`tests/unit/plaza-reeds.test.ts`) and
  of the lily pads and the ducks' round (`plaza-scene.ts`).
- **The fountain's water** is one surface (owner, 21 Dec: a pale band split
  the lower basin in two). The foam flecks where the falls land were one
  path the canvas joined with straight lines, so their fill was a pale
  half-disc across each bowl; each fleck is now its own subpath. The pale
  sheet once filled between the streams is gone too: the streams alone
  read as falling water (`tests/unit/plaza-fountain.test.ts`).

- **The animals stay drawn by the game** (`hub-art/animals/`, one file each;
  `ANIMAL_KEY`): their parts melt into one another and move, so they are baked
  from code while the Plaza opens (`warmPoses`), with the trees' pen.

The close-up of the pond while a fish fights: [fishing-scene.md](fishing-scene.md).
The pond's moving water is the game's: [water.md](water.md).

## Loading them

- The Plaza's world loader (`hub-worlds.ts`) waits for the pictures, as it
  waits for the Plaza's code, behind the hub's warm-up and its cover.
  `plaza-painted.ts` hands each to GFX (`usePainted` in `gfx.ts`), so `memo()`
  makes that key from the picture instead of drawing it. A picture that can't
  load leaves its sprite drawn from its old code, and the ground plain grass
  under its words.
- The Lobby's warm-up first downloads the files in the line of all that is
  fetched ahead (`plazaFiles`, `art/ahead-line.ts`;
  [loading-screens.md](loading-screens.md), "What is open comes first"), so
  they never hold back the screen that is open.
- `plaza/picture-loader.ts` then asks for every file at once (from the cache,
  or from the server when the Plaza is opened before they are in) but decodes
  only six at a time, since that too happens behind whatever screen is open. A
  picture that loaded is kept even if its `decode()` was refused (it is decoded
  when first drawn), and a file that can't be loaded is named in the console.
- `tests/unit/plaza-painted.test.ts` holds the manifest to the files, and the
  ground to the map it is a picture of: move a tree, a path or a house in the
  shared data and it says which pictures to make again.

## The map's own pictures

The board by the square (264 px) and the map dialog (900 px) show the real
Plaza, small: the ground with every standing thing's own picture on it
(`plaza/paint/map.ts`). After a picture of the Plaza changes, make them again:

```bash
npx playwright test --config scripts/plaza-map/playwright.config.ts
```

(The game once made them in the tap into the Plaza, by scaling the whole
ground down: about 1.1 s of the scene's 1.4 s setup at 4× CPU, 21 Dec.)

## What a frame and the tap cost

- **A plain blit draws straight** (`GFX.blit`: no save, translate and
  restore when nothing turns, flips or fades), half the Plaza's save and
  restore pairs a frame.
- **The baked shadows** replace an ellipse stamped under every still thing
  each frame.

Measured on 21 Dec, before the Blender pictures, in the visual harness, 844×390 at 2x, standing south of the
fountain, per frame on the Plaza's canvas (one 3 s sample each; the
townsfolk move, so the counts wander a little):

|                   | main drawImage / fillRect / save | painted drawImage / fillRect / save |
| ----------------- | -------------------------------- | ----------------------------------- |
| High, day         | 176 / 50 / 193                   | 143 / 23 / 98                       |
| High, night       | 276 / 41 / 205                   | 242 / 14 / 113                      |
| High, golden hour | 295 / 51 / 205                   | 253 / 24 / 117                      |
| Low, day          | 109 / 37 / 84                    | 81 / 10 / 43                        |
| Low, night        | 107 / 38 / 85                    | 82 / 11 / 47                        |
| Low, golden hour  | 105 / 38 / 83                    | 84 / 12 / 50                        |

Lobby → Plaza, tap to the Plaza's first frame, 965×434 at DPR 2.8125, Low,
after 9 s in the Lobby (two runs each): at 4× CPU main 7.8 and 8.3 s,
painted 5.6 and 5.5 s; at 6× main 14.5 and 13.4 s, painted 11.1 and 8.4 s.
What is left of the tap is the first frames' work (every sprite's first
upload) and baking the fighters' sprites, not the art. Frame times at 4×
CPU in the harness's software renderer wander too much between runs to
compare; the night's full-canvas blend and the golden hour's are as they
were (they grade the fighters too, so they can't be baked into the
ground alone).

## One layout change

The owner asked (21 Dec) for the pine beside the pitch's right goal to
stand further from it ("Có cây thông đang bị quá sát với khung thành bên
phải"). It moved from (2655, 920), beside the goal's mouth, to (2675, 1060),
below the goal and clear of the floodlight's pole (`PLAZA_TREES` in
`packages/shared/src/plaza.ts`). Its collision circle moves with it. That
strip lies in the pitch's margin, where no bush, rock or decor is placed, so
none of them moved: the scattered layout is byte for byte main's.
