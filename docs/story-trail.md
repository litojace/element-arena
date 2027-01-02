# Story trail

A chapter's trail on the story map (owner, 21 Dec: "kiểu rộng rộng kéo
qua lại được", then "mỗi móc sẽ là map + khung cảnh khác nhau tương ứng
với boss"): a painted landscape a few screens wide behind the whole screen,
each stop in a scene of its own place along one winding road, the Keeper's
stop a set piece at the end. The player pans it (drag with momentum, the
wheel, the arrow keys), never past the painting's ends, where nothing is
painted (`tests/visual/story-trail-ends.spec.ts`); the token hops on to the
next stop after a win.

## Where things are

- `apps/client/src/story/world/trail/trail-scenes.ts`: which place each
  stop sits in (data, keyed by stop id).
- `trail/paint/`: the painters, build-time only.
  - `trail-frame.ts`: the chapter's stops and layout in painting units.
  - `trail-camera.ts`: the one camera (see "Perspective").
  - `scene-item.ts`: how an item is laid along the road, as data: kind,
    side of the road, offset along it, setback, size, overlap group.
  - `trail-placement.ts`: sets the items on the road's own curve, sized by
    depth, out of every stop's clear zone and inside each scene's span.
    Pure, so the test checks the same places the painter draws.
  - `prop-paint.ts` paints each placed thing, farthest first, with its
    contact shadow; `trail-road.ts` the road, in its place's material.
  - `lands.ts`: which place each chapter's trail is painted in. A place is
    a folder (`vale/`): `land.ts` the far layer and the ground,
    `road-look.ts` what the road is made of, `shapes.ts` its kinds'
    footprints, `draw.ts` how each kind is drawn, `scenes.ts` each scene's
    items, and the built things of its own (`vale/coliseum.ts`, the
    Keeper's Coliseum, `vale/apron.ts`, its paved walk).
  - All of it borrows the comic's painters and palette
    (`story/comic/scenery/paint/`, docs/story-scenery.md), so the trail looks
    like the comic's Stonewool Vale: the same light, pen and materials.
- `trail/paint/shallows/`: Pearlwater Shallows (chapter 2): the Flats at
  low tide, Driftdock's boardwalk turning to the Idol Causeway, and
  Tidelotl's idol on its steps, all from the comic's Shallows painters.
  Once Tidelotl is won the tide is in over them (`high-tide.ts`: how each
  thing stands, floats or lies under in it; `risen-sea.ts`: the water).
- `trail/paint/gardens/`: Inkwell Gardens (chapter 3), by night: painted
  once in daylight's colours, then lit by the moon and every lantern on the
  way (`night.ts`, as the comic does). What burns hands its lamps to the
  `burner` it stands with (`stand.ts`); a comic house carries its own from
  the sheet it is painted on (`gardens/lit-art.ts`).
- `trail/paint/heights/`: Dozy Heights (chapter 4), at dusk: five floating
  stones over a sea of cloud (`stones.ts`, which stops each carries, as
  data), rope bridges and marble steps between them (`ways.ts`), more of
  the town far off (`afar.ts`), and the Cloud Nest at the end (`nest.ts`).
  Everything that stands has turf under it
  (`tests/unit/story-trail-heights.test.ts`).
- `trail/paint/promenade/`: Prism Promenade (chapter 5), from the night into
  the Glare. `hour.ts` turns the light: true night outside the West Arch and
  under it, midnight bright as noon by the second stage, faint stars to the
  end. The sky's high part stays deep enough for the map's title to read at
  3:1. `gate.ts` is the arch, `hall.ts` the Keeper's hall and its wings,
  `court.ts` the Lancer's Court, `palm.ts` a palm drawn for the trail's
  size, `town.ts` the lawn, canal and hedge, `way.ts` where the paving lies.
  Its shade falls away from the hall's doors (`shades.ts`), not east as
  elsewhere; `light.ts` is its lamps and the doors' light. Once Prismell is
  won it is a soft evening (`evening-land.ts`): the lamps on, a rainbow with
  one gray band on the hall.
  `tests/unit/story-trail-promenade.test.ts` keeps everything on the paving.
- `trail/paint/peaks/`: Candlewax Peaks (chapter 6), at dusk: `zones.ts`
  says where each stop's own land runs, so the ground (`cover.ts`), the
  road and what rises behind them (`slopes.ts`, `wish-wall.ts`) all change
  at the same places; `high-steps.ts` and `terrace.ts` are its built things.
- `trail/paint/corner-steps.ts`: the steps up to a raised deck that a trail
  ends on, cut into its west corner so they face the player.
- `trail/paint/coilworks/`: Coilworks (chapter 7), one night under the
  split storm: `town.ts` the sky, the Conductor Ring far off and the rows of
  houses (lit, dark after the surge, lit again); `built.ts` the depot roof's
  parapet, the tram's track and the works hall; `yard.ts`, `ring-wall.ts`
  and `deck.ts` the Magnet Yard, the Ring's wall with its stair, and its
  deck. West is blue and east yellow, as in the comic (`zones.ts`).
- `trail/paint/zones.ts`, `laid-ground.ts`, `courses.ts`: where each stop's
  own land runs, the ground laid over it, and how flags and setts lie, for
  any place whose ground changes from stop to stop (chapters 6 and 7).
- `trail/paint/terrace.ts`, `scatter.ts`: the paving a Keeper's lair stands
  on, and small things about the ground, for any place.
- `trail/painted/`: the WebP pictures and `inputs.json`: their inputs'
  hash and the stops each trail was painted for (its opening comic and its
  stages).
- `trail/trail-way.ts`: every other comic, a small book on the painted road
  between two scenes; where it sits is worked out when the trail shows.
  Such a comic has no scene of its own. What tells of it is an item of its
  neighbor's scene, set beside it (chapter 4: the dreamt pond and the crook
  on its fence by "Wide Awake", the five lost dreams over the bridge by the
  second "Don't Look Down").
- `trail/trail-pictures.ts`: loads and decodes them in the game.
- `trail/trail-view.ts`, `trail-mount.ts`, `trail-pan.ts`,
  `trail-arrival.ts`: the markup, the pan, the win's animation.
- `themes/poster/story-trail.css`: how it sits and moves.

## Perspective and layout (owner, 21 Dec)

"vẽ cẩn thận kĩ lưỡng tuân theo quy luật góc nhìn tự nhiên. Thiết kế cảnh
vật men theo con đường", and nothing lying over anything else, except two
of a kind overlapping a little, the nearer in front:

- One camera, a raised three-quarter view, with one horizon. Lower on the
  picture is nearer: things there are bigger (`depthScale`) and clearer.
  Higher up they are smaller and hazier (`hazeAt`). The road narrows as it
  recedes.
- One light in a place: the low western sun (chapter 5: the Keeper's doors).
  Every prop has a contact shadow falling east, longer farther off, all cast
  in one soft layer.
- Scenery follows the road. Tall things stand on its far shoulder, and the
  near shoulder keeps to low things that never hide the road or a stop, nor
  reach up into the line the game draws along the road's middle.
- Each stop has a clear zone (its disc with its picked ring, its stars and
  its token) that no prop enters. Each scene keeps to its span, halfway to
  its neighbours less a gap of plain land. A landmark (a tent, a column, the
  gate) is never more than 15% hidden by an unrelated nearer prop, and no
  prop more than 20% by one of its own group ("đừng cho 2 tấp lều chồng lên
  nhau che gần hết lều ở đằng sau": a back tent's door and peak show).
  The placement enforces both (`HIDE_CAP`).
- The road ends at the Keeper (owner, 21 Dec: the old set piece was
  "rời rạc"): it runs onto the Coliseum's paved apron, round the podium
  and up to the steps at its gate, east of the stop. The Coliseum is one
  oval building in the same camera, its near wall lower, the far wall and
  its tiers rising behind, lit from the west, banners on the rim.
- What the view shows ("bỏ luôn phần đồng cỏ ở phía dưới"): the stops run
  in one low band, and the view scales the trail so the lowest stop's
  stars sit `TRAIL_FOOT_GAP` (28 px) above its foot at every size
  (`fitTrailHeight`, measured from the stops' layout boxes on a resize).
  The scenes stand in the deep land behind the road. The pictures are
  painted down to `TRAIL_SHOWN` (0.86) of the height, the most a view
  shows. The pan ends with the Keeper in the middle of what shows
  (`panReach`), the painting running on under the card.
  `tests/unit/story-trail-layout.test.ts` and `story-trail.spec.ts` hold it.

`tests/unit/story-trail-paint.test.ts` holds every rule on every chapter's
placements, and fails when a scene breaks one.

## Painted when the game is built

```bash
npx playwright test --config scripts/trail-paint/playwright.config.ts
```

Run it after changing a trail painter, the layout (`trail-layout.ts`), the
scenes, which stages a chapter has, or a comic painter or den brush they
borrow, and commit `trail/painted/` in the same change:
`tests/unit/story-trail-paint.test.ts` fails when the hash or the stops are
stale. A stage's foes, rules and words never need it. The hash is null while
every trail is modeled in Blender (below): these painters then paint no
picture, so only the stops can grow stale.
`TRAILS=trail-c1-ground` paints one while you work. Adding or moving a
comic after the opening one never needs it (`trail-way.ts`).

The game never paints a trail: its pictures are downloaded ahead, from the
Lobby and the world map, and it shows only once those on the page are decoded
(`trailPicturesReady`), out of the clouds: never ink before the painting,
never the road, the title or the card before its land
([story-world-map.md](story-world-map.md), "Never before its pictures are
in").

## Modeled in Blender

Every chapter's land is modeled and lit in Blender and painted over by
script (owner, 29 Dec: sharper, truer and more beautiful, "nhờ sự trợ giúp
của blender"; chapter 1 first, then "Vẽ tiếp 7 chương"), in the look of the
story's world map. Everything is our own: the models are written in Python,
no picture is generated or bought.

```bash
PYTHON=<venv>/bin/python npx tsx scripts/trail-blender/make.mts c1
```

`make.mts`'s header says what the Python needs. Run it for a chapter after
changing a script it uses, the layout or its scenes, and commit
`trail/painted/`: `tests/unit/story-trail-modeled.test.ts` fails when a
hash is stale (`inputs.ts` follows each land's imports, so a script only
another land uses makes nothing old). A layer whose own models haven't
changed is only painted again, in seconds. The layout stays the canvas painter's
own (`layout.ts` reads `placeScenes`), so the stops, the road and every
placement test hold for both.

For any land:

- `camera.py`, `noise.py`, `kinds.py` (what the painter does with a thing:
  ground, water, a lamp, fire, light alone), `kit.py` (materials, shapes).
- `model.py` renders a layer and what the pen needs; `paint.py` is the
  painter (light, haze by distance, the thin warm pen, sky, clouds, paper);
  `cut.py` cuts the pictures into pieces.
- The ground: `terrain.py`, `meadow.py` (grass, flowers in drifts),
  `terraces.py` (raised decks and benches), `rocks.py`, `farland.py`
  (ranges and plains), `paving.py`, `edges.py` (where paving ends in sand or
  cinders), `decking.py` (boardwalks), `water.py`,
  `waterside.py`, `cloudsea.py`, `clouds.py`.
- What stands on it: `placing.py` sets the layout's props, `nature.py`,
  `houses.py`, `things.py`, `marblework.py`, `lamps.py`.

A land's own folder (`vale`, `shallows`, `gardens`, `heights`, `promenade`,
`peaks`, `coilworks`, `roots`: `LAND_OF` in `inputs.ts`) has `ground.py` and
`far.py`, each a `build(layout)`, `air.py` (its light, haze and sky),
`palette.py`, `props.py` (a builder for each kind of its layout) and what
only it has (`vale/coliseum.py`, `roots/growth.py`). The finale's land looks
out over the Vale, so it borrows the Vale's (`from vale import far`).

`layout["before"]` asks a land for its look until its place turns; which
layers have one is `TURNING` in `inputs.ts`.

While you work:

- One place, in painting units:
  `python model.py <work> --layer ground --samples 20 --window 4250,4800,150,700 --name look`
  (`--before` for that look), then `python paint.py <work> look`.
- **Look at both layers together, whole and small, before the long render.**
  A fault between them shows nowhere else: chapter 3's lake ran on up into
  the sky, and no crop of the ground alone showed it.
- `look/` photographs a trail in the real screen (its config says how).

A thing stands where the line of sight through its place in the layout meets
the ground, so the land may roll without moving it in the picture.

Five rules for every land (the third from the owner, the others from the lead):

- **Its tallest landmark stays under the star bar**, flags and all: at or
  below row 248 (`LANDMARK_TOP` in `layout.ts`). The bar ends at row 241 on
  the smallest phone, which `tests/visual/story-trail.spec.ts` measures.
  Stand it with `stand_landmark` (`terrain.py`), which stops the render when
  it reaches higher.
- **Everything built has a reason in the scene.** A cart stands on a track
  that leads out of its mine, a fence closes a yard. What joins or surrounds
  the layout's props is made from their places (`vale/built.py`), so it
  follows them when the layout moves.
- **What stands apart is seen apart** (the owner, 30 Dec, on the Promenade's
  far houses and cypresses). Houses and trees in a row get open air round
  each: no crown comes out of a roof, none is cut by a dome. One loop places
  the whole row (`far_row` in `promenade/ground.py`), never one loop for the
  houses and another for the trees. Only what is one mass, a wood or a town,
  overlaps. A tree the layout sets right behind another thing moves aside with
  `stand_apart` (`apart.py`).
- **The road runs on before a landmark.** Its paved `landing` (`paving.py`)
  ends at the road's far edge. Courses of stone laid over the road read as a
  wall across the way.
- **A trail ends at the court its Keeper is fought on.** Chapter 2's road runs
  out on a bar of sand with two bucket towers and low battlement walls, the
  edge of Crabalot's sand court (`shallows/sandbank.py`). They are the court's
  own pieces at the trail's size (`sandcastle.py` lends the court's kit), so a
  change to them changes both; `inputs.ts` counts the court's scripts in the
  trail's hash.
- **Two grounds never meet along one straight line.** Paving that ends in
  sand or cinders is a `Stretch` (`edges.py`): its end wanders, the ground
  drifts over it and stones lie loose beyond it. Paving that meets paving is
  bonded into it (`quoins`), and bare grounds run into each other in tongues.

To model another land: make its folder, name it in `inputs.ts` (`LAND_OF`,
`TURNING`) and the canvas painter's `MODELED` (`paint/build.ts`), and run
`make.mts`. The canvas painters (`trail/paint/<place>/`) still say what each
kind is and how big, which the layout reads; what they draw ships no more.

## A place that turns with its story

Some places look otherwise until their story changes them: every lantern of
the Gardens is out until Inkpurr is won, and the Flats lie dry until Tidelotl
gives the tide back (the leads, 23 Dec). It is data, not a branch for one
chapter:

- `trail-turns.ts` names the stage that turns a chapter's place
  (`TRAIL_TURNS`). Any star on it, and the place has turned for good, also
  while earlier stages are played again.
- The chapter's land gives a `before` (`paint/land.ts`): the painters of the
  layers that look otherwise until then. The script saves each as
  `trail-<c>-<layer>-before`; a layer without one is the same all along.
- The game loads only the pictures it shows. The first time the player
  comes back after the win it loads both, and the new ones fade in over a
  second once the stars are in (`trail-turning.ts`). What only the new
  ones have (chapter 5's rainbow) fades in under the old ones first. With Reduce motion they
  are simply there.

In the Gardens' dark picture the moon lights the houses and the road, and
the hedges' and the copies' eyes show; every window and lantern is out.
In the Shallows the picture from before is the low tide. With the tide in
every prop keeps its place: what stood on the sand wades, what lay on it is
under, and the boats are down off the roofs
(`tests/unit/story-trail-high-tide.test.ts`).
On the Peaks the five braziers of the Terrace and its stair are cold until
Lumiwick is won, then burn (`peaks/fires.ts`); those on the parapet stay
cold, as in the comic.
`tests/unit/story-trail-turns.test.ts` and
`tests/visual/story-trail-turn.spec.ts` hold it.

## The pictures

Each layer is 1.525 times the painting units (1,180 px for the shown height:
one to one on a phone 393 px tall at 3x), cut into pieces across and without
its empty rows (`painted/pieces.json` says where each lies). The far layer
(5490 px wide, opaque) is the sky and what lies far off; the ground, as wide
as the trail (8962 px; the finale 6657), the land with every stop's scene and
the road. A phone shows one or two of a layer's pieces at a time.

| Trail       | Layer  | Pieces | One piece   | Decoded, all pieces |
| ----------- | ------ | ------ | ----------- | ------------------- |
| every trail | far    | 2      | 2749 × 640  | 14 MB               |
| 1–7         | ground | 3      | 2991 × 1013 | 36 MB               |
| finale      | ground | 3      | 2223 × 1180 | 31 MB               |

So a trail holds at most 50 MB decoded (19 MB when a layer was one smaller
picture), as it does when all of it is decoded before it shows. The browser
may drop the pieces out of view then: what a phone shows at a time, one or two
pieces of each layer, is 19–38 MB. A trail's files weigh 0.8–1.9 MB; one
that turns has another 0.7–1.4 MB, downloaded only while its place still
looks as before, or turns.

A trail opens in about 0.87 s, from the tap on its land to its painting
standing whole; with the smaller pictures it was 0.77 s (30 Dec: the visual
harness at 852×393 @3x, a 4-CPU machine with no GPU, not a phone).

A window far wider than tall (1920×500, 3840×1080) sees past the far
picture's end: the view shows the same picture again there, mirrored
(`.wt-far-pic.is-past`), so its edge meets itself with no seam.

The clouds are painted in the sky, still; by day (chapters 1 and 2)
`vale-birds` glide across every 23 s.

## Adding a chapter

1. Give each of its stops a place in `TRAIL_SCENES`.
2. Make its place's folder in `trail/paint/` (as `vale/`), and name it in
   `lands.ts`. Its kinds join `trail-props.ts` and `prop-paint.ts`, its
   scenes `scene-specs.ts`, one line each; no kind may share a name
   with another place's. A comic prop is painted at its
   own size and drawn down (`comic-prop.ts`).
3. By day, give its sky birds in `trail-pictures.ts` (`BIRDS`).
4. Run the placement test: an item that finds no room clear of the stops is
   listed there. Then model its land ("Modeled in Blender").
