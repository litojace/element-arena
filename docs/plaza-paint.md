# The Plaza, painted

The owner asked (21 Dec 2026) for the Plaza to be redrawn in the style of
the Lobby dens and the story comic's backdrops, to launch with story mode:
"m thiết kế lại plaza theo phong cách mới mà m đang áp dụng cho DEN và cốt
truyện" (redesign the Plaza in the new style used for the dens and the
story). Same Plaza, new paint: every place, path, collision and spot stays
where it was; only the paint changed.

## What a player sees

- **The meadow** is painted per texel. Lush and drier patches come and go as
  the land rolls, with a mottle of light and shade and clumps of turf lit on
  their sunward side. Fine blades lean in the breeze, dark ones low in the
  turf and lit ones over them. The old bright, even green with its dabs is
  gone.
- **Trees** have crowns of leaf clumps, each clump a dome lit from the top
  left, the one above throwing its shade on the one below, and leaves dabbed
  over the masses. **Pines** grow in tiers of needle tufts, and **trunks**
  carry bark grain (a birch, its marks). **Bushes** are leafy in the same
  way, their flowers in clusters toward the light. **Boulders** show facets,
  grain and lichen. Each keeps the box, anchor and leaf layout of the
  drawing it replaces, so it stands, sways and sorts in depth as before.
- **The countryside** round the Plaza (the woods, the park, its
  bandstand and hedges) is repainted the same way: its pictures go
  through GFX's cache too (`plaza-surround-art.ts`, keys `park:*`).
- **The pond's reeds** (`reeds` in `gfx.ts`) are three clumps standing in the
  shallows, where nobody can walk: blades that taper to a point, cattails at
  different heights, and feet that take the water's colour and are lost in
  it, so no stem ends in a cut. Before (27 Dec) they were straight strokes
  cut off on one line, one clump out on the grass. They keep clear of the
  dock's posts, the rod and the line (`tests/unit/plaza-reeds.test.ts`) and
  of the lily pads and the ducks' round (`plaza-scene.ts`).
- **The fishing dock** is baked once (it was nine fills a frame,
  `plaza-fishing.ts` `dockSprite`) and painted plank by plank, with
  grain and knots (`paint/props.ts` `dock`).
- **Props** get the dens' finish (`bakeMarkups` in
  `lobby-dens/paint-kit.ts`). That covers the lamps, benches, the
  fountain's stone, the flower arches, the stage's rig, houses, the dock's
  things and the animals. Their near-black ink is warmed to the dens'
  brown, with a soft shade inside the edges facing away from the light, a
  soft light inside those facing it, a gentle fall of light and a faint
  grain.
- **The finish** lies over the whole ground once everything is on it: a
  fine grain, a broad soft mottle and warmer light toward the top left. So
  stone, turf, rubber and boards read as one painting.
- **Shadows**: the sun is straight overhead, as it is for the champions
  (owner, 21 Dec: "Bóng của tất cả vật thể của plaza m cho nó đi theo mặt
  trời chiếu từ trên xuống đi chợ dễ. Cho hợp với bóng của tướng";
  docs/scenery-style.md, part 3). Every shadow on the Plaza, a still
  thing's, a prop's, an animal's or a champion's, is an ellipse centred
  under what casts it, as wide as what stands above it, as dark as a
  champion's (`PLAZA_SHADOW_ALPHA` in `hub-art/ground-shadow.ts`), flat with a softened
  rim: one recipe, `GFX.shadow` (hub-art/gfx.ts), and a tree's size from
  `GFX.treeShadow`. A house is square, so its shadow is too
  (`houseShadows`): it follows the front and side walls and shows only a
  little past them, enough to hold the pots by the door (owner, 22 Dec: the
  ellipse stuck out past the house like a plate). Everything that stands still (trees, bushes, boulders,
  lamps, benches, the floodlights' masts, the map board, the leaderboard
  and the houses: `plaza-still-shadows.ts`) has its shadow baked into the
  ground, the same by day and by night; the scene no longer stamps one
  under each of them every frame. (Round 2 cast a slanted shade down and
  to the right, on a picture of its own that faded with the sun; round 3
  dropped it for the overhead sun.)
- **The day grade** was lightened after the first round (it read greyer
  than main), and the moss in the square's joints halved (it read as dirt).
- **Words on the ground** (the track's name, the pitch's ads) are drawn over
  the painted picture in the player's language (`plaza-ground-words.ts`).
  Sprites with words on them (the photo and Story signs, the chalkboard,
  the food truck, the LED wall) stay drawn, so every language reads, as
  do the pond's koi (their colours are picked on the visit).
- **Day and night** work as before: the picture is the day, and the night,
  the golden hour, the lamps and the bulbs are laid over it live.
- **What moves** is drawn every frame as before: water, ripples, sway,
  lights, people, pets and the ball.
- **The fountain's water** is one surface (owner, 21 Dec: a pale band split
  the lower basin in two). The foam flecks where the falls land were one
  path the canvas joined with straight lines, so their fill was a pale
  half-disc across each bowl; each fleck is now its own subpath. The pale
  sheet once filled between the streams is gone too: the streams alone
  read as falling water (`tests/unit/plaza-fountain.test.ts`).

The close-up of the pond while a fish fights is painted the same way:
[fishing-scene.md](fishing-scene.md).
The pond's moving water is the game's: [water.md](water.md).

## Pens

- Trees, bushes, boulders and ducks keep the Plaza's tree pen, `rim()` at
  `TREE_LINE` 0.6 (`hub-art/tree-line.ts`, owner, 6 Dec). Their rims are
  now a warm brown, as in the dens.
- New lines the painters draw use the dens' pen, `pen()` = `INK_LINE` (0.6)
  of the den width named (`plaza/paint/brush.ts`).
- The props keep the widths they were drawn at, and only their colour
  warms. The owner's rule: "nếu không có khác biệt thì đừng sửa gì" (if it
  makes no difference, change nothing).

## Painted when the game is built

The game never paints the Plaza (as with the dens, 8 Dec: painting in the
page cost a phone seconds).

- **How:**
  `npx playwright test --config scripts/plaza-paint/playwright.config.ts`
  (about 2 minutes) does the following:
  1. Opens the Plaza in the visual harness, with its painted pictures held
     back so every sprite is baked from its drawing.
  2. Walks the camera over the whole map, by day and by night.
  3. Runs `plaza/paint/build.ts` in the page. It paints the ground once as
     drawn, so every sprite the ground bakes in is in the cache, then
     repaints every sprite in
     GFX's cache (greenery from scratch, `paint/greenery.ts`, and props as
     drawn, `paint/props.ts`). It then paints the ground (`paintBg` in
     `plaza-ground-paint.ts`, with `paint/ground.ts`) with the new sprites
     baked into it. Words, things that change while you watch and the
     fountain's mist stay drawn (`STAYS_DRAWN`): repainted as a prop, mist
     came out as grey smoke over the water.
  4. Saves each picture as WebP in `plaza/painted/` (named `plaza-*.webp`,
     which the service worker caches by name), with `manifest.json`: which
     picture is which sprite, by its GFX key, with its box and anchor.
- **After changing** a painter, a drawing it repaints or a brush it borrows
  (`scripts/plaza-paint/inputs.mjs` lists them), run the script and commit
  `plaza/painted/`. `tests/unit/plaza-painted.test.ts` fails when its
  inputs have changed since, and when anything the game loads imports a
  painter.
- **The animals stay as drawn** (`hub-art/animals/`, `ANIMAL_KEY`): they
  are in parts that melt into one another, already lit where they are
  drawn, and the props' shade round each part would draw a seam at every
  joint. The Plaza bakes them while it opens (`warmPoses`).
- **In the game** (`plaza/plaza-painted.ts`): the Plaza's world loader
  (`hub-worlds.ts`) waits for the pictures, as it waits for the Plaza's
  code (behind the hub's warm-up and its cover). Each sprite's picture is
  handed to GFX (`usePainted` in `gfx.ts`), so `memo()` makes that key from
  the picture instead of drawing it. The ground canvas is filled from the
  ground's picture, then the words go on. A picture that can't load leaves
  its sprite drawn as before, and the ground plain grass under its words.
- **What it costs:** 270 pictures, about 4.1 MB (the ground is 3300 ×
  2300, at one pixel per world px as before; the sprites at 2x, as they
  were drawn). The game's own work to put the ground together falls from
  painting it (tens of thousands of shapes) to one picture and its words.
  Measured 21 Dec in the visual harness, 844×390, CPU slowed 4×, tap on
  the Plaza tab to its cover gone, three runs each with other tests
  running beside them: main 10.5, 11.1, 11.3 s; painted 9.1, 9.0, 9.1 s.
  A painted sprite is a canvas made from its picture, as a drawn one was,
  so memory in the Plaza is about the same as before.

The game loads them with `plaza/picture-loader.ts`: every file is fetched at
once, but only six are decoded at a time, since the Lobby warms the Plaza
behind whatever screen is open. A picture that loaded is kept even if its
`decode()` was refused (it is decoded when first drawn), and a file that
can't be loaded is named in the console.

## What a frame and the tap cost

- **The map's pictures** (the board by the square, 264 px; the map dialog,
  900 px) are painted with the ground (`plaza-map-264.webp`,
  `plaza-map-900.webp`). The game made them in the tap into the Plaza by
  scaling the whole 3300 × 2300 ground down: about 1.1 s of the scene's
  1.4 s setup at 4× CPU (profiled 21 Dec, 965×434 at DPR 2.8125, Low).
  The setup is now 0.4 s.
- **A plain blit draws straight** (`GFX.blit`: no save, translate and
  restore when nothing turns, flips or fades), half the Plaza's save and
  restore pairs a frame.
- **The baked shadows** replace an ellipse stamped under every still thing
  each frame.

Measured in the visual harness, 844×390 at 2x, standing south of the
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
