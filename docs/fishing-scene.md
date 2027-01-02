# The fishing close-up

The owner asked (26 Dec 2026), after approving the new fish: "sẵn vẽ lại
khung cảnh hồ câu cá luôn nha" (while at it, redraw the fishing pond's
scenery too). While a hooked fish fights, the screen shows the Plaza's own
pond from the end of its jetty. For 2.0 its pictures are modeled and lit in
Blender, as the Plaza's are ([modeled-plaza.md](modeled-plaza.md)).

## What a player sees

- **The far side** is a park: a gazebo and the path to it, green, pink and
  autumn trees, a willow, pines, bushes, a fence, lamps, stones and cattails
  along the bank, a blue rowboat, two ranges of wooded hills paling in the haze.
- **The water** mirrors what really stands above it, is deep where the fish fights, and shows its
  sandy bed near your feet.
- **Near you**: the jetty's planks and posts, the pond's stones, cattails and
  water lilies.
- **Night** is the same place in moonlight, with its own sky and clouds: a
  cloud by night is dark, its body close to the sky's color, and only its top
  takes a little of the moon (owner, 31 Dec; `fishing/hours.py`). The far
  lamps are lit live and lie on the water. Dusk blends the two in sixteen
  small steps.
- **One light**, the sun or the moon, upper right.
- **What moves** is drawn live: clouds, the water ([water.md](water.md)) and
  the reflection in it, lilies on its swell, a duck, dragonflies by day, fireflies by night, cattails.
- **The rod** is the Plaza's brown rod with its cork grip, close up. The grip
  runs down out of the picture to your hands, the reel hangs under it, and
  the line runs from the reel through the rings to the tip. The reel's
  spool wears the fish's tier.
- **The fish** keeps its rarity's colours, never its own pattern: the server
  says which fish it is only once it is landed. It leaps the
  way it swam. Facing away from the rod, the line comes from behind it, over
  its brow and round its snout to its mouth, clear of its eye.

The gauge, the rules, the timing and the server are as they were.

## Where things are

`apps/client/src/plaza/plaza-fight-view.ts` says in what order a frame is
drawn. Its parts are in `plaza/fight/`:

| File                | Its job                                                     |
| ------------------- | ----------------------------------------------------------- |
| `scene-frame.ts`    | The picture's size, horizon, light and lamps; the fit       |
| `pieces.ts`         | The near pieces and their sizes                             |
| `fight-pictures.ts` | Loads the pictures, with the Plaza's own                    |
| `backdrop.ts`       | Lays them out for a screen and an hour; clouds, lilies      |
| `fight-water.ts`    | The moving water, on the still one; the sun's, moon's path  |
| `life.ts`           | Lamp light, fireflies; the order of what lives on the pond  |
| `creatures.ts`      | The duck, in the hour's light, and the dragonflies          |
| `fish-pose.ts`      | Where the fish is, its facing, a leap's timeline, its mouth |
| `fish.ts`           | Draws the fish under the water and out of it                |
| `splash.ts`         | Wake, bubbles, the crown of water, foam, spray              |
| `rod.ts`            | The rod, the reel and the line                              |
| `gauge.ts`          | The tension gauge and how close the fish is                 |

## How the pictures are made

`scripts/plaza-blender/`, one place for both hours:

```bash
cd scripts/plaza-blender; W=<work folder>
OUT=../../apps/client/src/plaza/fight/painted
for hour in day night; do
  python render_fishing.py $W $hour        # the pond, then each near thing
  python cloud_strip.py $W $hour
  python cut_fishing.py $W $OUT $hour      # the pen, the haze, the game's boxes
done
```

- `fishing/hours.py` holds all that differs between day and night: the light,
  the water's body, the haze, the sky, the clouds.
- The far side and the water are one render of 2560 × 1067, fitted to the
  screen's height and centred, so a narrow screen sees less of the sides.
- **A near thing has a window of its own** (`fishing/near_side.py`, `PIECES`),
  and the game stands it at the screen's corner, so every shape of screen has
  it. It is rendered with the water and again without it: what differs is its
  picture, its mirror in the water with it. The two corners' stones are two
  pictures: one turned over would be lit from the wrong side.
- `tests/unit/fishing-scene.test.ts` fails when a picture is not the size the
  game draws by, or the scripts' horizon or lamps are not the game's.

They load with the Plaza. The scene is put together while the line is out,
so a bite finds it ready, and let go when fishing ends. A frame copies the
canvases pixel for pixel: keep them at the size they are shown, and move
them by whole pixels, or each frame resamples the whole screen (it cost
twice as much).

## Clear to play

`tests/visual/plaza-fight-contrast.spec.ts` measures the fish under the
water, the line, and the fish out of it, by day and by night, against floors
taken from the first scene. If it fails after a new render, change the water
(`fishing/hours.py`), not the floor.

Low graphics keeps the still scene, the fish, the line, the splash's
crown, the rod, the lamps, the gauge and a lighter water; what else stirs is still. Reduce motion
is slower and calmer, never empty.

## Nothing blinks

A leap is one timeline (`fish-pose.ts`): the foam comes up over the shape,
the fish rises through it, thrashes, sinks behind the front wave, and the
foam falls. The shape under the water stays below all the foam, faint until
it is gone, and only then does the fish come about, over a few frames. The
close-up fades in at the bite and out over the Plaza at the end. What of a leaping fish is under the front wave shows only
as a dim shape through the water (`clipAtWater`). `fishing-scene.test.ts`
holds these.

## Pictures of it

```bash
OUT=/tmp/shots SIZES=667x375,844x390 TODS=day,night MOMENTS=mid,breach \
  npx playwright test --config scripts/fishing-scene/shots.config.ts
```

hooks a fish in the real Plaza and holds its fight at chosen moments.
`GFX=low` and `GFX=calm` show Low graphics and Reduce motion.

A whole catch as a 30 fps clip, by day and by night, with each frame:

```bash
OUT=/tmp/film npx playwright test --config scripts/fishing-scene/film.config.ts
```

(`-g day` for one. `sounds` is three casts for the ear: a common fish, one
that snaps the line and a Legendary; its `heard.json` is what the game would
have sounded, [audio/game-sounds.md](audio/game-sounds.md), section 10.)

The landing alone, close up, as strips of frames 0.1 s apart for the
champions and fish you name:

```bash
OUT=/tmp/landing WHO=voltkit,mystowl FISH=static-urchin,geode-lobster \
  SIZE=1366x900 npx playwright test --config scripts/fishing-scene/landing.config.ts
```

## Landed: held in the other paw

One paw holds the rod (`plaza-rod-hand.ts`), so the other takes the fish
(`plaza-catch-hand.ts`; `plaza-paw.ts` has what both share). The fish comes
in on the water's side, below the eyes, turns over so its face stays in
sight, and lands at the belly: body, fish, then the whole arm over its near
edge. A belly is narrow, so it is held at 0.62 of its size in the air: clear
of the rod's paw and the face. The rod comes down as the fish fades.
`plaza-catch-hand.test.ts` holds the order and the room for every champion.

## The hands that hold them

A costume draws its own hands, often round a thing of its own. For fishing
the Plaza paints both arms again, once, with that thing put away
(`plaza-hands-paint.ts`, `plaza-empty-paw.ts`), and closes the costumes' own
mitt over the rod's cork and the fish's edge (`plaza-mitt.ts`): its shape from
`closed-paw.ts`, its size from `hand-size.ts` (`handSize`), its colours read
from the paw or glove itself. So a new costume needs nothing here, as long as
what it holds has a name (docs/costume-tailoring.md, "Held things").

The arm with the fish lies across the belly, over the fish, so it is drawn
with a whole shoulder (`RedesignContext.across`, `TailorView.across`): a raised
arm's own melts into the torso, and the fish showed through it. The arm with the
rod reaches out and keeps that one (`drawingsFor`, `tests/unit/arm-across.test.ts`).

- From the front the back of the hand is outside and its creases are on the
  belly's side, on either paw: the two mirror each other.
- The arm across the belly has a round shoulder (`clipShoulder` in
  `plaza-rig.ts`): a sleeve's own top is cut straight, and was a square patch
  over the fish.
- A fin, a wing and a tentacle have no mitt: the arm itself lies over the
  cork. Glacelle's fin is clear, so the cork ends beyond it (`gripBack`).
- A robe that crosses left over right is never mirrored, so facing right the
  rod is in the other paw (`rodPaw`).
