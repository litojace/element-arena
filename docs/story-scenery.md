# Story comic scenery

The story comic's backdrops (Stonewool Vale, chapter 1) are painted
pictures, made the way the Lobby dens are
([lobby-dens.md](lobby-dens.md), "Painted when the game is built") and to
the owner's ask of 18 Dec: "design cảnh vật xung quanh đẹp, thực tế và chi
tiết hơn như cách m design DEN và khung cảnh phía sau cửa sổ".

## Where things are

- `apps/client/src/story/comic/scenery/paint/`: the painters, build-time
  only. `brush.ts` takes the dens' brushes (`lobby-dens/paint-kit.ts`,
  `scenery.ts`: noise texture, soft light and cast shade, the cotton
  cumulus) and their pen, `palette.ts` the Vale's colours, `vale-sky.ts`,
  `vale-land.ts`, `vale-props.ts` and `vale-ground.ts` what each part of the
  view is, `vale.ts` the pictures and how each is composed, `build.ts` the
  entry the script runs.
- `apps/client/src/story/comic/scenery/painted/`: the WebP pictures and
  `inputs.json`, the hash of what painted them.
- `apps/client/src/story/comic/scenery/vale-frame.ts`: the frame both sides
  share (the picture's size, the horizon and the road's heights, where the
  cast stands).
- `apps/client/src/story/comic/scenery/pictures.ts`: loads and decodes the
  pictures in the game.
- `apps/client/src/story/comic/comic-backdrops.ts`: which pictures each
  backdrop shows in each layer (`BACKDROP_PIECES`), and their elements.
- `apps/client/src/themes/poster/story-scenery.css`: how they sit and move.

## Painted when the game is built

```bash
npx playwright test --config scripts/story-paint/playwright.config.ts
```

It opens the visual harness's page, runs `paint/build.ts` there (about 6 s)
and writes each picture into `painted/`, with the hash. Run it after
changing a painter, `vale-frame.ts` or a den brush the painters borrow
(`lobby-dens/paint-kit.ts`, `scenery.ts`, `kit.ts`), and commit
`painted/` in the same change: `tests/unit/story-scenery.test.ts` fails
when the hash is stale. `SCENERY=vale-far,vale-mid` paints some while you
work (and leaves the hash alone).

The game never paints scenery: `ComicStage.open` downloads and decodes the
pictures its comic's backdrops show, together with the cast, before the
comic opens, and keeps them for the next opening. Nothing is fetched while
it plays. A picture that fails to load leaves its panel's paper and names
itself in the console.

## The pictures

| Picture       | Size       | What                                                                                   |
| ------------- | ---------- | -------------------------------------------------------------------------------------- |
| `vale-far`    | 3600 × 900 | sky, far range, red mesas, the Coliseum (opaque)                                       |
| `vale-clouds` | 3600 × 450 | the cotton clouds, over the sky's top half; drift                                      |
| `vale-birds`  | 260 × 120  | a few birds; glide across and fade                                                     |
| `vale-mid`    | 3600 × 900 | hills, plain, road, pines, signpost, well, oak, walls, gate, sheep, windmill, cottages |
| `vale-near`   | 640 × 900  | the tuft framing the opening shot, from the panel's left foot; sways                   |
| `burst-near`  | 2000 × 900 | the KRUMP panel's clods in the air                                                     |
| `vale-*-soft` | half size  | far and middle out of focus, for close panels                                          |

A wide picture is 4:1, wider than any panel: it is fitted to the panel's
height and centred, its sides cropped, so its heights are the panel's
heights and the road lies where the cast's feet do (`vale-frame.ts`:
horizon 0.56, road 0.74 to 0.90). Tall pieces (trees, the well, the
signpost) stand only outside where the cast stands (`CAST`); behind the
cast only what is low and far.

## The look

- **Light:** a low morning sun in the west, behind "you" on the left
  (03-chapter-1.md, panel 1): lit faces look west, every shade falls east.
- **Air:** far things pale toward the morning haze, more at their foot.
- **Pen:** the dens' pen, `pen(w)` in `brush.ts`, INK_LINE (0.6) of a width
  named in den units; every line a painter strokes goes through it
  (tested). The line is a warm dark brown, not black.
- **Materials:** rock in beds (cap, jointed cliff with varnish streaks,
  eroded slope with scree), woolly grass in clumps, packed sand with ruts,
  prints and pebbles, weathered wood grain, fitted stone.
- **No words** in a picture: the signpost's boards are blank, as a den has
  none.

## Motion

Clouds drift (40 s), birds glide across once with a fade in and out
(14 s), the near tuft sways three times: each runs once while its panel
shows, never for ever, and only on composited `transform` and `opacity`.
Nothing moves with Reduce motion (the comic's `.is-moving`).

## Adding a place

A new backdrop (the Amber Dig, Pillarfoot's square, inside the Coliseum)
is a new painter function and its pictures in `vale.ts` (or a file of its
own), a key in `ComicBackdrop` and its row in `BACKDROP_PIECES`. Reuse the
props and brushes; keep what matters inside the middle of the frame.
