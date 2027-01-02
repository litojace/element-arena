# The story's painted world

PLAY → Story opens on one painted world (owner, 29 Dec 2026: "thay vì chỉ là
nền màu xanh lá thì vẽ thành 1 cái map luôn thế giới luôn cho hoành tráng"),
an island in the sea seen from high up at a slant. They chose the sea over a
floating world: "t thấy bản có nước biển đẹp hơn". All of it is our own:
modelled and rendered by scripts, then painted over by one, no bought or
generated picture.

## What stands where

The road starts at the Plaza and passes every land in the story's order,
round the Spire (its seven-tier tower, the poster's own model), which has a
path of its own up to the gate. Each land is its chapter's place:

| Land           | What tells it apart                                          |
| -------------- | ------------------------------------------------------------ |
| 1 Vale         | the round stone ring, ochre cliffs, amber, tents, pines      |
| 2 Shallows     | the crab temple, houses on stilts, a wreck, the plank bridge |
| 3 Gardens      | the eared gate, pagodas, violet and ink trees, lanterns      |
| 4 Heights      | the moon on its bed of pillows, sleeping mushrooms           |
| 5 Promenade    | the prism palace under its rainbow, pale peaks               |
| 6 Peaks        | the wax volcano, candles, red rock, wax huts                 |
| 7 Coilworks    | the four coils and their arcs, the works, tin workshops      |
| 8 (the finale) | nothing but its mist until the story is won                  |

The Plaza is the game's Plaza, small: the fountain on its paving with the
colored points, lamps on their strings, the stage and its screen, the ball
pitch and the running track.

## What a player sees of a land

- **Closed:** its veil, the same land asleep under mist (never color alone:
  the medallion wears a lock too).
- **Open:** awake, in full color. Smoke rises over the Peaks and Coilworks
  only when they are.
- **The eighth:** thick mist while closed, thinner once open, gone when the
  story is won (`veiledLands`, world-painting.ts).

## On the screen

`apps/client/src/story/world/`:

- `world-pictures.ts`: the pictures and places (`painted/world.json`). Two
  sizes, by `srcset`: 2,640 px wide for phones and a plain desktop, 3,960 px
  for a large sharp screen.
- `world-painting.ts`: the painting's markup, the pins' places and
  `repickWorld` (picking a region changes only the pins and the card).
- `world-life.ts`: what moves. Clouds drift over the sea and only their
  shadows over the land, so nothing hides a stop; light catches the water;
  smoke; the eighth's mist. Only transform and opacity. Reduce motion and
  Low graphics hold it all still, whole.

Styles: `themes/poster/story-world.css`. The part the stops share (the core,
20 × 16) is as large as the room beside the card; the picture runs past it
under the masthead and the card, and the sea goes on in its edge color.

The comic's night map has its lands where this one does (`world.json`,
through `comic/scenery/map-places.ts`), only flatter, to leave the caption
room. When the pins move, `tests/unit/story-scenery.test.ts` asks for it to be
painted again: `PLACES=map-night`, docs/story-scenery.md.

## Never before its pictures are in

On a first visit the story used to open on an empty sea with black rings on
it, and a trail's title and card over a dark ground (30 Dec 2026). Now it
opens inside the clouds, with the masthead: Back leaves at once, and the
Notebook can be asked for.

- `arrive` in world-map.ts: once the server has answered, what the page
  draws is read off its own markup (`picturesIn`), so the land, the veils, the
  Keepers' faces, a trail's far and ground pieces and whatever is added later
  are all waited for. They are fetched first (`fetchPriority: high`) and
  decoded (`loadPictures`, `picture-loads.ts`); then the clouds part.
- The flight to a trail and back waits the same way. A wait longer than about
  a second says so, under a turning mark (`coming-words.ts`); once nothing has
  come down the line for 12 s, after 30 s at most, or when a picture can't be
  loaded, the page opens as it is (`WAIT` in world-flight.ts).
- Until they part the page behind them is laid out but `visibility: hidden`
  (`.is-behind-clouds`): no tap, key or screen reader reaches what nobody
  sees.
- **Before the story's own code is in** (`map-cover.ts`): a tap on the card or
  on PLAY's story opens the same sky at once, with clouds, a turning mark, the
  same words and Back. The map comes in over it, its words standing from the
  start, so neither the words nor the sky blink. If the code can't be loaded, or nothing at all has come down the line for 30 s (`story/world/quiet-line.ts`: slow but alive is waited for), the
  player is back where they were with a word about it, and can press again.
- **What shows now asks first** (`askedFirst`, `scenery/pictures.ts`): the
  page's pictures and the comic's go before what the Lobby fetches ahead, and
  the Plaza's paintings, the coming courts and songs stand back while the story
  is in front (`storyOutOfTheWay`). On a cold 1.6 Mbps line, the card pressed
  as soon as the Lobby shows, the comic's first page came after 84 s; now 35 s.
- **From the Lobby** (`story/story-ahead.ts`): once the story is open to this
  player, or one level away, and the hub has been up for 4 s, the clouds, the world and the
  trail Continue leads to are downloaded, one picture at a time and last in
  the browser's queue. While the film waits for them and for its own pictures, the Plaza's leave the line to it if the Plaza is still locked (`filmOutOfTheWay`, `story-in-front.ts`); what the player can open, a duel or the raids, never does. They pause while the player has another screen open. Never during a match, nor when the browser asks to
  save data. They are not decoded until their page is wanted.
- **From the map** (`downloadChapters`, `map-ahead.ts`): once it shows, every
  open chapter's prizes (small pictures, all at once), then its trail, the
  same quiet way, before the next comic's pictures.
- **A prize's tile** (`prize-tiles.ts`) whose picture isn't in yet shows a dim
  gift, then the picture whole. A frame's art is in its stylesheet, so what a
  tile draws is read off the tile, not only its markup.

Tests: `tests/visual/story-map-wait.spec.ts` (pictures held back: at no frame
is a page with a missing picture seen through the clouds),
`tests/visual/story-prizes.spec.ts` (each chapter's prizes, held back),
`tests/unit/story-ahead.test.ts`.

## Into a land and back out

Tapping STAGES (or the picked land again) flies the camera down through
banks of cloud onto that land's trail; the red Back flies it up again the
same way (owner, 30 Dec 2026: "làm luôn hiệu ứng animation kết nối với map
của CÁC MÀN cho mượt và ngầu luôn").

- `flight-path.ts`: the way, as numbers. One camera depth, 0 over the world
  to 1 at the trail; every cloud and the haze between them follow from it, so
  the way up is the way down played backward. Halfway, nothing but cloud
  shows.
- `world-flight.ts`: flies it. One leg into the clouds (0.56 s), the page
  changes behind them, one leg out (1 s). The world grows toward the land;
  pins and stops lift off and drop into place; the trail glides on to its
  stop (`arrive` in trail-mount.ts), and what is new on it plays only after
  the landing. The masthead stays.
- The page it leaves takes no more taps; the Notebook tab calls the flight
  off, and Back while landing turns it round where it is.
- It knows nothing of the pictures: a repainted world or trail needs no
  change here. The clouds stay closed until its pictures are in (above).
- Only transform, translate and opacity. **Reduce motion:** the same clouds,
  still, fade in and out. **Low graphics:** half as many clouds.
- The clouds are painted by `scripts/world-map-paint/flight.py` (no render
  needed, a few seconds).

Tests: `tests/unit/world-flight.test.ts`, `tests/visual/story-flight.spec.ts`.

## Painting it again

`scripts/world-map-paint/`: `layout.py` (where everything is), `land.py` (the
ground), `kit.py` (materials, trees), `houses.py`, `props.py` (each land's
landmarks), `plaza.py`, `roots.py` (the eighth), `puffs.py` (mist), `scene.py` (the
render), `brush.py` and `paint.py` (pen, light, haze, waves, mist), `flight.py` (the
clouds the camera flies through). One sun, upper left. Python with `bpy` (Blender 5.3), numpy, scipy, opencv and pillow:

```bash
mkdir work && cd work
python <repo>/scripts/world-map-paint/scene.py 0.5 8    # a look, about 1 minute
python <repo>/scripts/world-map-paint/scene.py 1.5 20   # the real one, about 6
python <repo>/scripts/world-map-paint/paint.py          # writes painted/
python <repo>/scripts/world-map-paint/flight.py         # the flight's clouds
cp painted/* <repo>/apps/client/src/story/world/painted/
npx prettier --write apps/client/src/story/world/painted/world.json
node scripts/world-map-paint/inputs.mjs                 # once you have looked
```

`tests/unit/world-map-paint.test.ts` fails when a script has changed since
its pictures were painted; `tests/visual/story-world.spec.ts` checks the
painting, `tests/visual/story-map.spec.ts` the screen around it.
