# The auras

An aura is worn all match, every match, so it is a thing you like having at
your feet: detailed, calm, and never in anybody's way. The 13 the Shop sells,
the 17 players earn and the Founder pack's are a drawing each, in
`apps/client/src/skins/auras/`.

## The 13 the Shop sells

| Aura            | Rarity   | What it is                                                                                                   | File                 |
| --------------- | -------- | ------------------------------------------------------------------------------------------------------------ | -------------------- |
| Sprinkle        | Rare     | A giant iced doughnut you stand in, pink glaze running down its sides, rainbow sprinkles on top              | `sprinkle.ts`        |
| Pixel-heart     | Rare     | Six chunky pixel hearts hopping round you one after another over a dotted line of cyan pixels                | `pixel-heart.ts`     |
| Petal           | Rare     | Two branches in full bloom curving round you, a wreath open in front, loose petals drifting on the air       | `petal.ts`           |
| Seashell        | Rare     | The last of a wave, clear and shallow, foam at its edge; a scallop, a spiral shell and a starfish ride on it | `seashell.ts`        |
| Firefly         | Rare     | A ring of meadow grass and little mushrooms, four big fireflies drifting over it                             | `firefly.ts`         |
| Music           | Rare     | A record turning under you, three notes hopping round on it, one on each beat                                | `music.ts`           |
| Lantern         | Epic     | Four silk lanterns with gold caps and tassels, each at its own height, a pool of warm light under each       | `lantern.ts`         |
| Snowflake       | Epic     | One great six-armed ice crystal, cut in facets, small flakes circling over it                                | `snowflake.ts`       |
| Gear            | Epic     | A clock lying on the floor in a toothed brass rim, three small cogs rolling round on the rim                 | `gear.ts`            |
| Crystal         | Epic     | A crown of cut prisms, violet and ice blue, leaning outward; each splits the light on the floor              | `crystal.ts`         |
| Rune            | Epic     | Eight carved stone tiles edged in gold, floating; each rune lights as it comes round to the front            | `rune.ts`            |
| Nebula          | Mythical | A spiral galaxy with two arms of cloud, star dust, a ringed planet and a blue moon                           | `nebula.ts`          |
| Northern lights | Mythical | A floe of clear ice with one unbroken curtain of green and violet light standing round it                    | `northern-lights.ts` |

## The 17 players earn

From a raid's flawless clear, a level of the Journey, a season, the end of the
story, floor 40 of the Spire or 150 medals (`raid.ts`, `journey.ts`,
`spire-items.ts`, `achievements/items.ts`). Each belongs to its set without repeating what its
entrance, finale or frame already shows.

| Aura            | From        | Rarity    | What it is                                                                                             | File                |
| --------------- | ----------- | --------- | ------------------------------------------------------------------------------------------------------ | ------------------- |
| Spark           | Storm Twins | Legendary | A puffy storm cloud to stand on, the twins' gold and blue bolts drifting round it                      | `spark.ts`          |
| Ember           | Lumiwick    | Legendary | Fat candles melted into one ring of wax, their flames swaying                                          | `ember.ts`          |
| Halo            | Prismell    | Legendary | A baby snail with a mirror ball for a shell, the trail it leaves a rainbow                             | `halo.ts`           |
| Mountain        | Cragmuff    | Legendary | A tiny mountain range: snowy peaks behind, mossy hills in front, amber in the clefts, small clouds     | `mountain.ts`       |
| Tidal           | Crabalot    | Legendary | A stream in a ring, held up by bubbles, two baby crabs riding it, a sandcastle on each back            | `tidal.ts`          |
| Nightmote       | Inkpurr     | Legendary | Three ink kittens paddling round a moat of spilled ink                                                 | `nightmote.ts`      |
| Lullaby         | Snoozaku    | Legendary | A plush star cushion, three sheep asleep on it                                                         | `lullaby.ts`        |
| Trailblazer     | Level 20    | Rare      | A trail with pawprints, between stakes hung with little flags                                          | `trailblazer.ts`    |
| Astral          | Level 45    | Legendary | A star-gazer's brass sphere: two crossing hoops, a star riding each, over a turning dial               | `astral.ts`         |
| Solar           | Level 80    | Mythical  | A great sun of beaten gold, three baby suns riding round it                                            | `solar.ts`          |
| Aurora Trails   | Season      | Epic      | A snowy trail between pines, two little stars each on a sled, across from each other                   | `season-aurora.ts`  |
| Ember Festival  | Season      | Epic      | A paper festival dragon asleep in a ring round you, chin on its tail, a warm light wandering in it     | `season-ember.ts`   |
| Tidal Voyage    | Season      | Epic      | An old sea chart with curled ends, a tiny ship sailing its dotted course                               | `season-tide.ts`    |
| Astral Carnival | Season      | Epic      | A carousel, three ponies riding up and down on golden poles                                            | `season-astral.ts`  |
| Eighth Note     | The finale  | Mythical  | Two young roots twined in a loose wreath, seven buds singing up the scale, a great leafy note in front | `eighth-note.ts`    |
| Rooftop         | The Spire   | Epic      | The round top of a tower: battlements, a violet pennant, a little blue bird asleep, small clouds below | `rooftop.ts`        |
| Champion's Belt | 150 medals  | Legendary | A title belt buckled round both feet: oxblood leather, gold cords, a great plate with a star in front  | `champions-belt.ts` |

## The Founder pack's

| Aura    | Rarity    | What it is                                                                                                             | File         |
| ------- | --------- | ---------------------------------------------------------------------------------------------------------------------- | ------------ |
| Founder | Legendary | A ring of ten little stone arches, each held up by its keystone; lamplight strolls round it and lights a heart in each | `founder.ts` |

It is sold for real money ([founder-pack.md](founder-pack.md)), so its id
(`founder-aura`) stays: whoever bought the pack wears the new drawing. It is in
the frame's and the title's midnight indigo and platinum (`founder-heart.ts`).
Its arches are cut finer in the menus (every joint, a heart on every keystone);
in a match, where an arch is under 20 pixels wide, a dark line and a pale sill
set each opening off from the floor. Six on High take 3.03 ± 0.15 ms a frame,
the Ember aura 3.39 ± 0.13 in the same run, and the aura it replaces took
2.20 ± 0.15 (a cloud container, 24 Dec 2026).

`auras/index.ts` lists them all (`SHOP_AURAS`, `EARNED_AURAS`, `PACK_AURAS`), and `drawCollectionAura`
(`collection-fx.ts`) draws them wherever an aura shows: a match, the Plaza, the
Lobby, the Wardrobe, the Shop and its cards.

## The rules

`tests/unit/shop-auras.test.ts` holds each of these.

- **A thing with a name.** You can say what it is from its silhouette, and no
  two silhouettes match. It has a form, a material, light from above and a
  shadow. A ring of dots is not a thing.
- **In nobody's way.** Inside the ring that marks the team (71 units to a
  side), under the name and the health bar (140 up), and what passes in front
  of the fighter stays below its face (`AURA_ROOM`, `aura-kit.ts`).
- **Never a warning.** No red light lies on the floor, and violet only as part
  of a thing you can name (Nebula's clouds), never as a ring or a patch of its
  own. No ring pulses, nothing closes in. All turn at one slow speed
  (`aura-turn.ts`); a thing that lies still all the way round (the sleeping
  dragon) has its light go round at that speed instead.
- **On the floor, round the body.** What lies on the floor follows how flat the
  floor is drawn (`flat`: 0.2 in the menus, 18/48 on the Plaza, 0.42 on a card,
  0.65 in a match), and must look right on all of them. What goes round is
  drawn behind the fighter on the far half and in front on the near half
  (`layerAt`), the farthest first (`spread`).
- **The feet stay in sight.** The menus look so far along the floor that the
  front of a ring lies at the toes. So every aura leans toward them a little
  (`LEAST_FLAT`), and what passes in front of the fighter is small.
- **One size everywhere.** What goes round or stands round the fighter is as
  small in a match and on the Plaza as in the menus (owner, 23 Dec: "t thích
  kích thước nhỏ nhỏ như ở menu", and the same size on every screen):
  `PASSER`, in `aura-kit.ts`. The floor (`flat`) says only where such a thing
  is, never its size or its shape. If one is hard to read in a match, make its
  shape simpler or its outline clearer, not the thing bigger. The whole aura is
  the menus' size on the Plaza too (it was 1.35 times that until 23 Dec 2026).
  There the gold ring that marks you moves out a little while you wear an aura,
  to lie clear of its edge (`AURA_RING_ROOM`, `plaza-ground-marks.ts`).
- **Nothing touches a face.** In profile a head sticks out over the ring, and a
  match's floor carries whatever stands behind the fighter up to its height: a
  planet there looks eaten. What flies takes a way drawn in behind the fighter
  (`aloft`, `aura-kit.ts`), what stands there stays low, and the test holds both
  under every champion's measured snout (`SNOUTS` in
  `tests/unit/aura-shapes.ts`). What hangs in the air (Lantern) keeps a gap to
  the whole head. Northern lights may pass: it is light, not a thing.
- **A tail passes over, never through** (owner, 2 Jan, on the Champion's Belt:
  Voltkit's tail ran into its wall). What stands all the way round is low and
  wide enough for every tail, wing and cape: its near wall stays under them,
  and its two outer ends are drawn behind, so a long tail lies over them. Each
  champion's own low edge is measured from three sides
  (`scripts/aura-room/measure.ts`, `tests/unit/low-edges.ts`), and
  `tests/unit/champions-belt.test.ts` holds the belt to it. The older auras are
  not measured against it.
- **Seamless.** Everything repeats without a jump, and fades in and out. A
  piece that passes the fighter's side changes layer, side and shading there:
  let each come from nothing, never all at once. The test follows every change
  down to the moment it happens in (`flips`, `tests/unit/aura-picture.ts`).
- **Richer with rarity.** An aura carries its own richness: nothing shared is laid
  over it.
- **Low** keeps the object and drops the extras (`lavish`). **Reduce motion**
  holds the clock at 0: the whole thing, still.

## Solid things

What rides round has to look right from its side, its end and its back, with no
part that jumps in front of another on the way (the test's `flips`):

- `solid.ts` cuts flat-faced things (a pony, a ship, a sled) from blocks:
  `slab`, `loft`. Only the faces that look at the camera are drawn, each as
  light as the way it faces.
- `critter.ts` makes round creatures from balls and bars (a kitten, a crab):
  all the ink first, then all the fur, and a mark on the skin (an eye, a cheek)
  that grows as it turns into sight.
- Both use one space: `u` the way it goes, `v` away from the fighter, `h` up. A
  rider faces the way it travels on both halves of the ring.
- `mirror-ball.ts` is a ball of little mirrors, each as bright as it faces the
  light: they brighten and dim as it turns and never flash.
- `posed.ts` works out each pose of a turn once in a match and keeps it.
- What stands beside a champion's head reads as whiskers or horns: behind the
  fighter an earned aura's things keep below it (`besideFaces`).

## What it costs

An aura is drawn anew every frame for every fighter, so six of one must take no
longer than six of the heaviest of its rarity took before the redraw. The test
holds what that comes down to: triangles, floor painted, and no shape that
isn't convex (a match would cut each one up, every frame).

- Lay colors side by side in bands (`strip`, `blend`). Don't stack whole
  shapes, and don't draw what is hidden.
- Count triangles and the length of their edges first: over all 13, they said
  how long a frame took, and floor painted hardly did. Rune came to 8% over the
  old one. Outlining only a stone's rim cut its painted floor by a quarter and
  gained nothing; two straight pieces to an arc, not three, and no end wall
  that faces away took it to 15% under. (Timed on a CPU: on a phone, floor
  painted counts too, so the test holds it as well.)
- A part that keeps its shape is worked out once (`still`, `stillThing` in
  `still-part.ts`); its triangles are then only sent.
- `shape` takes convex shapes only.
- A match takes triangles, and blends between their corners. A 2D canvas (the
  menus, a card, the Plaza) has no such blend and shows joints between
  triangles, so there the same tools draw whole shapes and a blend in steps
  (`drawsTriangles`). **Look at every change in both.**

Measure it with `aura-cost.spec.ts`
([scripts/effect-sheets/README.md](../scripts/effect-sheets/README.md),
"Auras"): a branch against main, taking turns on one machine. A cloud container
draws on its CPU, so only the comparison means anything.

## A new aura

1. Draw it in a file of its own in `auras/`, with the tools in `aura-kit.ts`.
2. Add it to `SHOP_AURAS`, `EARNED_AURAS` or `PACK_AURAS`, with how far it reaches on a card. The test says so
   when the reach is wrong. Its description names what is drawn, in all six
   languages.
3. Look at it on every floor with `aura-bench.spec.ts`, then worn in a match on
   a light, a dark and a green court, in the Lobby and in the Shop.
4. Measure it.
