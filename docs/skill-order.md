# What is drawn over what in a fight

The court is seen from above at a slant, and everything on it follows one
physical order (owner, 1 Jan: "nói chung là thứ tự thì cứ áp dụng luật vật lý
thôi"). It holds between a skill and a block, and between two skills. Who cast
first never decides.

1. **Floor.** Puddles, rings, scorches, ice, vines and warnings lie under every
   block, fighter, standing thing and shot.
2. **Stands.** What stands on the floor sorts by its foot: nearer covers
   further, blocks and fighters included. A block hides what grows out of the
   floor under it (`fx.standOnFloor`).
3. **Low flight.** A bolt, a lance or a ball flies at a fighter's middle, 21 px
   up. It is over the floor and over the fighters, and behind a block or a
   standing skill that is nearer and taller than it flies (`fx.atShot`,
   `battle/shot-order.ts`).
4. **High flight.** What flies high passes over whatever is lower than it is
   there. On its way down it sorts by its place on the ground and its height
   (`fx.stand(y, { x, up })`), and where it lands it joins the floor or the
   block's top (`fx.resting`).
5. **On a fighter.** What someone holds, wears or is has that fighter's order.

Three things break this order on purpose:

- **A shot passes over every fighter,** also one who stands nearer: it must be
  seen when it reaches someone.
- **A shot behind a skill's wall shows its light through it,** or nobody could
  dodge what comes from behind a curtain or a cage. Coming out, its head shows
  first, and its tail stays behind the wall.
- **A warning is never lost:** solid ground a move lays down (ice, turf, a
  pool: `fx.ground`) lies under every warning's edge (`fx.floorSolid`),
  whichever came first.

Only the drawing follows this. Where a move is, what it hits and its damage are
the server's.

The raid bosses' attacks are drawn by the same engine: all seven bosses'
(`boss-skills/kit/stage.ts`) put marks on the floor's layers and sort every
picture by its ground point and height. They have no table, since a boss's pose
decides most of them, and a low shot passes over what a boss stands on the
floor, so that raiders see their shots land.

**The one drawing outside the order: an attack a Spire captain borrows.** The
bosses' new attacks are drawn from the boss's own body, which isn't there on a
captain's floor, so the captain keeps the attack's first drawing
(`*-attack-fx.ts`, chosen by `drawnAnew` in `boss-skills/switch.ts`). That one
knows no ground point or height, and lies over everyone.

## Every move

"Height" is how high over the floor the move's main part is, in px of the
court; "hides a shot" is whether a low shot further off passes behind it. A
standing skill that hides one tells the engine so as it is drawn
(`fx.hidesShots`). `tests/unit/skill-order.test.ts` fails for a move without a
row, for a shot not called one, and for a row that says something else than the
engine is told.

| Champion  | Move              | Order        | Height | Hides a shot | What it is                                                     |
| --------- | ----------------- | ------------ | ------ | ------------ | -------------------------------------------------------------- |
| Voltkit   | `spark-dart`      | low flight   | 21     | no           | A dart of lightning                                            |
| Voltkit   | `static-lance`    | low flight   | 21     | no           | A lance of lightning                                           |
| Voltkit   | `lightning-rod`   | stands       | 47     | yes          | The rod; its line to him runs along the floor                  |
| Voltkit   | `static-glide`    | on a fighter | -      | no           | His own dash                                                   |
| Voltkit   | `thunderstorm`    | high flight  | 270    | no           | The cloud; its bolts strike down from it                       |
| Cindrake  | `cinder-snap`     | on a fighter | -      | no           | A bite at arm's length                                         |
| Cindrake  | `crest-flare`     | on a fighter | -      | no           | Fire from her crest, close in front of her                     |
| Cindrake  | `magma-leap`      | on a fighter | -      | no           | Her leap; the slabs she breaks lie on the floor                |
| Cindrake  | `heat-cracks`     | floor        | -      | no           | Cracks, with small flames over them                            |
| Cindrake  | `sunfire-pillar`  | stands       | 430    | yes          | The tornado, once its end is on the floor                      |
| Tidefin   | `tide-needle`     | low flight   | 21     | no           | A needle of water                                              |
| Tidefin   | `gill-siphon`     | on a fighter | -      | no           | A rope of water between two fighters                           |
| Tidefin   | `river-dash`      | floor        | -      | no           | The river she rides                                            |
| Tidefin   | `tide-double`     | on a fighter | -      | no           | Her double, a fighter like her                                 |
| Tidefin   | `riptide-wave`    | stands       | 82     | no           | The wave; laid so that nobody is lost in it                    |
| Auralynx  | `prism-jab`       | on a fighter | -      | no           | A paw at arm's length                                          |
| Auralynx  | `prism-shot`      | low flight   | 21     | no           | A prism                                                        |
| Auralynx  | `shatter-paw`     | on a fighter | -      | no           | A paw at arm's length                                          |
| Auralynx  | `facet-guard`     | on a fighter | -      | no           | Panes round her                                                |
| Auralynx  | `crystal-cage`    | stands       | 88     | yes          | The cage's crystals                                            |
| Lumoth    | `glint`           | low flight   | 21     | no           | A glint                                                        |
| Lumoth    | `wing-dust`       | low flight   | 21     | no           | A cloud of dust                                                |
| Lumoth    | `eyespot-flash`   | on a fighter | -      | no           | Her wings                                                      |
| Lumoth    | `kindle`          | on a fighter | -      | no           | A lantern round her                                            |
| Lumoth    | `radiant-flare`   | high flight  | 100    | no           | The great lantern, over a name and health bar                  |
| Mystowl   | `mind-dart`       | low flight   | 21     | no           | A dart                                                         |
| Mystowl   | `third-eye-ray`   | low flight   | 21     | no           | A ray                                                          |
| Mystowl   | `hush`            | on a fighter | -      | no           | Clouds blown out from her                                      |
| Mystowl   | `wing-cloak`      | on a fighter | -      | no           | Her wings                                                      |
| Mystowl   | `mind-maze`       | stands       | 25     | yes          | The maze's walls                                               |
| Terradon  | `boulder-swipe`   | on a fighter | -      | no           | A boulder at arm's length                                      |
| Terradon  | `shell-ricochet`  | on a fighter | -      | no           | Himself, rolled up                                             |
| Terradon  | `shell-up`        | on a fighter | -      | no           | Scutes round him                                               |
| Terradon  | `aftershock`      | floor        | -      | no           | Cracks                                                         |
| Terradon  | `mountain-wake`   | on a fighter | -      | no           | The mountain on his back                                       |
| Duskveil  | `lantern-wisp`    | low flight   | 21     | no           | A wisp                                                         |
| Duskveil  | `shade-crawl`     | low flight   | 21     | no           | A shade, flat on the floor until it strikes                    |
| Duskveil  | `ghostfire`       | low flight   | 21     | no           | Cold flames                                                    |
| Duskveil  | `haunted-lantern` | stands       | 62     | yes          | The lamp post; the bats it sends out fly low                   |
| Duskveil  | `wraith-hunt`     | on a fighter | -      | no           | The wraith, a figure among the fighters                        |
| Coilemur  | `coil-swipe`      | on a fighter | -      | no           | A coil at arm's length                                         |
| Coilemur  | `magnet-lash`     | low flight   | 21     | no           | A magnet on its cable                                          |
| Coilemur  | `static-clamp`    | on a fighter | -      | no           | Clips on whoever they hold                                     |
| Coilemur  | `live-wire`       | on a fighter | -      | no           | A cable between two fighters                                   |
| Coilemur  | `electromagnet`   | stands       | 60     | no           | The magnet round its middle; seen through for who is in it     |
| Pyranda   | `ember-lob`       | low flight   | 21     | no           | An ember                                                       |
| Pyranda   | `chestnut-mortar` | high flight  | 380    | no           | The nut; its halves and coals lie where it lands               |
| Pyranda   | `hot-coals`       | floor        | -      | no           | Coals, which rest on a block's top                             |
| Pyranda   | `ember-curtain`   | stands       | 62     | yes          | The burning curtain                                            |
| Pyranda   | `chestnut-storm`  | high flight  | 430    | no           | The nuts; their husks lie where they land                      |
| Glacelle  | `rime-shard`      | low flight   | 21     | no           | A shard of ice                                                 |
| Glacelle  | `black-ice`       | floor        | -      | no           | Ice                                                            |
| Glacelle  | `frost-bloom`     | floor        | -      | no           | An ice flower, its tips no higher than a knee                  |
| Glacelle  | `frost-breath`    | floor        | -      | no           | Frost along the floor                                          |
| Glacelle  | `whiteout`        | stands       | 45     | yes          | Ice flowers along its edge; its drifts are lower               |
| Halcyra   | `aura-quill`      | low flight   | 21     | no           | A quill                                                        |
| Halcyra   | `pinning-quill`   | low flight   | 21     | no           | A quill                                                        |
| Halcyra   | `focus-shot`      | low flight   | 21     | no           | A quill too fast to see                                        |
| Halcyra   | `halcyon-rewind`  | on a fighter | -      | no           | Her own way back                                               |
| Halcyra   | `skyline-lance`   | low flight   | 21     | no           | A lance                                                        |
| Sunbara   | `sunseed`         | low flight   | 21     | no           | A seed                                                         |
| Sunbara   | `yuzu-toss`       | low flight   | 21     | no           | A yuzu; its slices fall where it bursts                        |
| Sunbara   | `warm-spring`     | floor        | -      | no           | The pool and the stones round it                               |
| Sunbara   | `daybreak`        | on a fighter | -      | no           | The sun behind him                                             |
| Sunbara   | `sunlink`         | on a fighter | -      | no           | A garland between two fighters                                 |
| Astrabun  | `mallet-bop`      | on a fighter | -      | no           | The mallet in her hands                                        |
| Astrabun  | `moon-hop`        | on a fighter | -      | no           | Her own hop                                                    |
| Astrabun  | `mochi-pound`     | on a fighter | -      | no           | The mallet in her hands; the dough lies where it strikes       |
| Astrabun  | `sticky-mochi`    | low flight   | 21     | no           | A lump of dough                                                |
| Astrabun  | `full-moon`       | high flight  | 620    | no           | The moon, until it lies on the floor                           |
| Wombolder | `rump-bump`       | on a fighter | -      | no           | His own rump                                                   |
| Wombolder | `burrow-rush`     | on a fighter | -      | no           | Himself under the floor, and the earth he throws up            |
| Wombolder | `bush-boomerang`  | low flight   | 21     | no           | A boomerang                                                    |
| Wombolder | `grudge-thump`    | on a fighter | -      | no           | Clods thrown up round him, which rest where they land          |
| Wombolder | `landslide`       | on a fighter | -      | no           | Boulders that roll with him                                    |
| Shadopus  | `tentacle-lash`   | on a fighter | -      | no           | His own arms                                                   |
| Shadopus  | `ink-jet`         | low flight   | 21     | no           | A jet of ink                                                   |
| Shadopus  | `ink-strike`      | on a fighter | -      | no           | His own arms                                                   |
| Shadopus  | `ink-cloud`       | on a fighter | -      | no           | Ink round him                                                  |
| Shadopus  | `kraken-grasp`    | stands       | 198    | yes          | The kraken's arms; its ink lies on the floor                   |
| Pangrove  | `scale-swipe`     | on a fighter | -      | no           | Claws at arm's length                                          |
| Pangrove  | `tongue-grapple`  | on a fighter | -      | no           | Her tongue                                                     |
| Pangrove  | `scale-shrapnel`  | low flight   | 21     | no           | Scales                                                         |
| Pangrove  | `tunnel`          | on a fighter | -      | no           | Herself under the floor                                        |
| Pangrove  | `leaf-storm`      | on a fighter | -      | no           | The leaves she whirls                                          |
| Mossloth  | `seed-spit`       | low flight   | 21     | no           | A seed                                                         |
| Mossloth  | `seedling`        | stands       | 46     | yes          | The plant                                                      |
| Mossloth  | `sloth-time`      | floor        | -      | no           | A ring of vine                                                 |
| Mossloth  | `lazy-swap`       | on a fighter | -      | no           | Leaves round the two who swap                                  |
| Mossloth  | `overgrowth`      | stands       | 17     | no           | Its hedge, lower than a shot flies; the turf lies on the floor |
