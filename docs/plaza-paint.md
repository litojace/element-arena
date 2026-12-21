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
- **Words on the ground** (the track's name, the pitch's ads) are drawn over
  the painted picture in the player's language (`plaza-ground-words.ts`).
  Sprites with words on them (the photo and Story signs, the chalkboard,
  the food truck, the LED wall) stay drawn, so every language reads.
- **Day and night** work as before: the picture is the day, and the night,
  the golden hour, the lamps and the bulbs are laid over it live.
- **What moves** is drawn every frame as before: water, ripples, sway,
  lights, people, pets and the ball.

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
  3. Runs `plaza/paint/build.ts` in the page, which repaints every sprite in
     GFX's cache (greenery from scratch, `paint/greenery.ts`, and props as
     drawn, `paint/props.ts`). It then paints the ground (`paintBg` in
     `plaza-ground-paint.ts`, with `paint/ground.ts`) with the new sprites
     baked into it.
  4. Saves each picture as WebP in `plaza/painted/` (named `plaza-*.webp`,
     which the service worker caches by name), with `manifest.ts`: which
     picture is which sprite, by its GFX key, with its box and anchor.
- **After changing** a painter, a drawing it repaints or a brush it borrows
  (`scripts/plaza-paint/inputs.mjs` lists them), run the script and commit
  `plaza/painted/`. `tests/unit/plaza-painted.test.ts` fails when its
  inputs have changed since, and when anything the game loads imports a
  painter.
- **In the game** (`plaza/plaza-painted.ts`): the Plaza's world loader
  (`hub-worlds.ts`) waits for the pictures, as it waits for the Plaza's
  code (behind the hub's warm-up and its cover). Each sprite's picture is
  handed to GFX (`usePainted` in `gfx.ts`), so `memo()` makes that key from
  the picture instead of drawing it. The ground canvas is filled from the
  ground's picture, then the words go on. A picture that can't load leaves
  its sprite drawn as before, and the ground plain grass under its words.
- **What it costs:** about 2 MB of pictures (the ground is 3300 × 2300, at
  one pixel per world px as before). The game's own work to put the ground
  together falls from painting it (tens of thousands of shapes) to one
  picture drawn and its words.
