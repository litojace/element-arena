# What a hit leaves on the floor

Owner, 25 Dec: design damage for the floor too, all of it over again, "but
nothing crazy, only more polished so that it makes sense". Restraint is the
rule: a mark is there to say what struck, then to be gone.

## The rules

1. **The mark matches the hit.** Earth cracks and dents, ice frosts and melts,
   water wets and dries, lightning burns a small fork, plants drop leaves that
   wither, fire scorches, shadow stains and evaporates. Light, sound and a
   quick jab leave nothing.
2. **It suits a floor without soil.** Most courts are wood, tiles, ice or a
   roof: use the court's own floor cut open, or something of the champion's
   (leaves, flour, ink), never a patch of brown earth.
3. **Inside the hit, a true circle.** A hit is round in the court's px, so a
   mark never reaches past `r` and is never squashed.
4. **The edge goes first.** A bright line or tint says "this hurts". It is read
   as the blow lands and gone about a third of a second later (`struckEdge`;
   `edgeLeft` for an area that lasted, both in `ultimate-fx/floor-edge.ts`).
   Only quiet, matt marks stay. An ultimate's area drawn in `fx.essential` keeps
   its own timing, and an edge stays for as long as it can hit.
5. **Everything fades,** in about one to three seconds; nothing is cut in one
   frame. Something live that ends (a flood, a safe ring) goes through
   `Lingering` (`apps/client/src/lingering.ts`) or `kit/vanished.ts`.
6. **Never a dark pile.** At most 14 marks (6 on Low or with Reduce motion);
   the oldest goes first, and one struck over gives way to the new one.
7. **Low and Reduce motion** get one simple, still mark that fades. A boss's
   attack held still for Reduce motion names the age its edge has gone as
   `over` (`kit/calm.ts`), or the danger line stays lit after the hit;
   `boss-skills-calm.test.ts` checks every attack.

## The kit

`apps/client/src/floor-marks/`: one place for every mark.

| File                                   | Its job                                                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `mark.ts`                              | What a mark is (`Mark`), and what a look gets to paint it                                                         |
| `floor-marks.ts`                       | Which marks are there now: their clock, count and fading                                                          |
| `track.ts`, `paving.ts`                | One track of what moves over the floor (`fx.track`), slab by slab; each pixel painted once                        |
| `shapes.ts`, `cracks.ts`, `patches.ts` | Outlines, cracks, scattered patches                                                                               |
| `looks/`                               | One file for each thing that strikes: stone, lightning, settled (frost, flour), plant, water, fire, light, shadow |

- **A champion's move** calls `fx.mark({ look, x, y, r })` once, on the frame
  it hits. `angle` with `long` makes it a strip, `angle` with `spread` a cone,
  `dark` is the floor's own dark tint for a crack.
- **A boss's hit** calls `drawMark(stage, hit, mark)`
  (`boss-skills/kit/floor-mark.ts`) each frame: its clock is the hit's, so it
  is gone when the next warning needs the floor. `clearsAt` also has all of it
  gone before the attack's `life` is over.
- **A new look** paints through `lay`, so each shape is made once, and leaves
  no fill or line style behind.

Look at them all on four courts with
`npx playwright test --config scripts/floor-marks/playwright.config.ts`. Tests:
`tests/unit/floor-marks.test.ts`, `floor-edge.test.ts`,
`boss-edges-first.test.ts`, `boss-hit-rings.test.ts`.

## Boss rings against what they hit

Every round boss hit is warned of by a true circle at exactly the radius the
server uses; none is squashed to 82% as the champions' rings were. Each hit was
landed alone in the server's own simulation, on a raider moved out in 2 px steps
above, below, left and right. **Reaches** is how far off the edge of a body
still gets hit (the server adds the body's 24 px). **Drawn** is read from the
drawing's own calls. `boss-hit-rings.test.ts` holds the drawn half.

| Boss        | Attack                        | Server radius | Reaches, all four ways               | Drawn, high and wide (radius) | Gap  |
| ----------- | ----------------------------- | ------------- | ------------------------------------ | ----------------------------- | ---- |
| Cragmuff    | Slam                          | 240           | 238                                  | 240                           | none |
|             | Slam, last phase              | 320           | 320 (code)                           | 320                           | none |
|             | Twin Slam, inner ring         | 215           | 214                                  | 215                           | none |
|             | Share                         | 125           | 124                                  | 125                           | none |
|             | Eruption                      | 100           | 98                                   | 100                           | none |
|             | Debris                        | 95            | 94                                   | 95                            | none |
| Tidelotl    | Geyser                        | 85            | 84                                   | 85                            | none |
|             | Dive, once it stops following | 110           | 108                                  | 110                           | none |
| Inkpurr     | Pounce                        | 105           | 104                                  | 105                           | none |
|             | Nightmare Pulse               | 260           | 254–264 (it takes the boss's middle) | 260                           | none |
| Snoozaku    | Falling Stars                 | 64            | 62                                   | 64                            | none |
| Prismell    | Eclipse                       | 135           | 134                                  | 135                           | none |
| Lumiwick    | Ember Rain                    | 48            | 46                                   | 48                            | none |
|             | Heat Mark                     | 140           | 138                                  | 140                           | none |
| Storm Twins | Static Field                  | 100           | 100 (code)                           | 100                           | none |
|             | Thunderclap                   | 180           | 180                                  | 180                           | none |

Not in the table, since no still circle is the hit: Inkpurr's Curse (120 px)
follows one raider and lands on nobody else; Snuff's dark is a true circle of
the lamp's radius (code); Prismell's Halo Crush, Lumiwick's Flame Ring and
Snoozaku's Lullaby are rings that move; Snoozaku's dreams are runes to enter;
the rest are lines, beams, cones and tiles.

## Every skill, and what was decided

"Before" is what it left until 26 Dec: seconds after the hit, whole to / gone
by.

- **Fine**: stays as it is.
- Lighter: something bright or an edge line stays after the hit is over; it goes sooner. Nothing is added.
- Mend: what is there is cut in one frame, or goes the wrong way; it fades.
- Add: a real blow that leaves nothing; one small matt mark from the shared kit.

### Champions

| Champion  | Move                                   | Before                                                                                 | Now                                                                                     |
| --------- | -------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Voltkit   | Spark Dart                             | nothing                                                                                | Fine: a dart                                                                            |
|           | Static Lance                           | forked burn, 26 px, 0.66 / 1.10                                                        | Fine: small, dark, lightning's own                                                      |
|           | Lightning Rod                          | nothing once the rod is gone                                                           | Fine: too small a foot to matter                                                        |
|           | Static Glide                           | ring 150 px, gone 0.46                                                                 | Fine                                                                                    |
|           | Thunderstorm (ult)                     | burnt lightning flower, 1.08 / 1.5; bright edge gone 0.42                              | Fine: the model for the others                                                          |
| Coilemur  | Coil Swipe                             | tint, gone 0.29                                                                        | Fine                                                                                    |
|           | Magnet Lash                            | nothing                                                                                | Fine: pulls, doesn't strike the floor                                                   |
|           | Static Clamp                           | grey blot 26 px, 2.5 s                                                                 | Mend: a small forked burn, 1.8 s                                                        |
|           | Live Wire                              | nothing                                                                                | Fine                                                                                    |
|           | Electromagnet (ult)                    | ring gone 0.30; the magnet sinks by 0.64, floor whole                                  | Add: a small crack where it broke through                                               |
| Cindrake  | Cinder Snap                            | nothing                                                                                | Fine: a quick jab                                                                       |
|           | Magma Leap                             | pit 0.9, gold edge 0.4, splats 10 px past the blast                                    | Add: a scorch, 2.6 s; edge first, splats inside                                         |
|           | Heat Cracks                            | tint and glow cut in one frame                                                         | Mend: they fade with the edge                                                           |
|           | Crest Flare                            | nothing                                                                                | Add: a light singe over the cone, 2 s                                                   |
|           | Sunfire Pillar (ult)                   | burns along its way, hot 0.9 s after it left; lava 1.2                                 | Mend: one track of broken burnt slabs, as wide as its lava, 3.4 s                       |
| Pyranda   | Ember Lob                              | nothing                                                                                | Fine: too small                                                                         |
|           | Chestnut Mortar                        | gold edge 0.38, no scorch                                                              | Add: a scorch, 2.6 s; edge first                                                        |
|           | Hot Coals                              | glow cut in one frame; coals 0.48                                                      | Mend: the glow fades; a scorch under them, 2.6 s                                        |
|           | Ember Curtain                          | nothing                                                                                | Add: a light singe along it, 2 s                                                        |
|           | Chestnut Storm (ult)                   | soot 1.5, gold edge 0.45                                                               | Mend: a scorch a blast, 2.6 s; edge first                                               |
| Lumoth    | Glint, Wing Dust, Kindle               | nothing                                                                                | Fine: light and dust                                                                    |
|           | Eyespot Flash                          | rays and gold edge 220 px to 0.53                                                      | Lighter: edge gone by 0.35                                                              |
|           | Radiant Flare (ult)                    | wings and a 6 px pale edge, 0.34 / 0.62                                                | Fine: its edge is the server's true area (`fx.essential`), so its timing stays          |
| Sunbara   | Sunseed                                | nothing                                                                                | Fine                                                                                    |
|           | Yuzu Toss                              | juice 0.31 / 0.62, a bright ring as long                                               | Lighter: ring first, juice stays to dry                                                 |
|           | Warm Spring                            | fades 0.56, steam cut in one frame                                                     | Mend: steam fades too                                                                   |
|           | Daybreak                               | petals and gold edge 150 px, 0.34 / 0.68                                               | Lighter: edge first                                                                     |
|           | Sunlink (ult)                          | flower closes, 0.40                                                                    | Fine                                                                                    |
| Tidefin   | Tide Needle, Gill Siphon               | nothing                                                                                | Fine                                                                                    |
|           | River Dash                             | strip of water, gone 0.5                                                               | Fine                                                                                    |
|           | Tide Double                            | puddle, gone 0.70                                                                      | Fine                                                                                    |
|           | Riptide Wave (ult)                     | sheet dries by 0.76, its last 134 px cut at the wall; blue blot 60 px at the wall, 3 s | Mend: the sheet's end fades; the blot is now wet floor that dries                       |
| Glacelle  | Rime Shard                             | chips, 0.42                                                                            | Fine                                                                                    |
|           | Black Ice                              | plates 0.18 / 0.5; bands and edge cut in one frame                                     | Mend: they fade with the plates                                                         |
|           | Frost Bloom                            | petals and pale edge 125 px, 0.27 / 0.65                                               | Lighter: edge first                                                                     |
|           | Frost Breath                           | the white floor is gone in 0.14                                                        | Mend: frosted patches along the cone, thick near her and thinning out, that melt, 2.8 s |
|           | Whiteout (ult)                         | snow 0.2 / 0.8, white ring 0.36                                                        | Fine                                                                                    |
| Auralynx  | Prism Jab                              | nothing                                                                                | Fine                                                                                    |
|           | Prism Shot                             | rainbow fan 92 px for a 20 px hit, 0.40                                                | Lighter: smaller, inside the hit                                                        |
|           | Shatter Paw                            | cracks 88 px, 0.38 / 0.75, jump in at 0.20                                             | Mend: there from the hit on                                                             |
|           | Facet Guard                            | gone 0.30                                                                              | Fine                                                                                    |
|           | Crystal Cage (ult)                     | furrows 0.94 / 1.3; violet ring and tint cut in one frame                              | Mend: ring and tint fade                                                                |
| Halcyra   | Aura Quill, Focus Shot, Halcyon Rewind | feathers or a lane, gone 0.27–0.8                                                      | Fine                                                                                    |
|           | Pinning Quill                          | its leash, 1.4 s                                                                       | Fine: it still holds                                                                    |
|           | Skyline Lance (ult)                    | small star of cracks 40 px, 3 s                                                        | Mend: the kit's crack, same size                                                        |
| Mystowl   | Mind Dart, Wing Cloak                  | nothing                                                                                | Fine                                                                                    |
|           | Third Eye Ray                          | spiral, 0.44                                                                           | Fine                                                                                    |
|           | Hush                                   | tint and pale ring 200 px, 0.43 / 0.85                                                 | Lighter: both gone by 0.36; the down settles as before. No mark: it is a hush           |
|           | Mind Maze (ult)                        | edge 0.37, walls sink by 0.95                                                          | Fine: the maze was in the mind                                                          |
| Astrabun  | Mallet Bop                             | fan, 0.32                                                                              | Fine                                                                                    |
|           | Moon Hop                               | crater picture and ring 90 px, 0.26 / 0.62                                             | Lighter: ring first                                                                     |
|           | Mochi Pound                            | fan 0.5; a plain oval 0.62                                                             | Add: a dusting of flour under the mallet, 1.6 s                                         |
|           | Sticky Mochi                           | splat on the victim, 1.06                                                              | Fine: it is the slow itself                                                             |
|           | Full Moon (ult)                        | the moon sinks by 0.99, rings 1.15, then a floor as new                                | Add: the floor it broke, under the moon, seen as it sinks; gone by 3.4                  |
| Terradon  | Boulder Swipe                          | furrow, 0.29 / 0.52                                                                    | Fine                                                                                    |
|           | Shell Ricochet                         | groove, 0.76                                                                           | Fine                                                                                    |
|           | Shell Up                               | ring, 0.47                                                                             | Fine                                                                                    |
|           | Aftershock                             | 3 s of quakes; cracks 0.08 / 0.42, after the last one a floor as new                   | Add: after the last quake only, a quiet crack in the middle                             |
|           | Mountain Wake (ult)                    | hole and slabs, 0.75 / 1.5                                                             | Fine                                                                                    |
| Wombolder | Rump Bump                              | arc of earth, 0.44                                                                     | Fine                                                                                    |
|           | Burrow Rush                            | ridge, 0.75                                                                            | Fine                                                                                    |
|           | Bush Boomerang                         | nothing                                                                                | Fine                                                                                    |
|           | Grudge Thump                           | footprints 0.56 / 0.90, a 6 px cream ring 240 px 0.45 / 0.81                           | Lighter: ring gone by 0.35, footprints stay                                             |
|           | Landslide (ult)                        | earth 1.25, then long thin spikes 4 s                                                  | Mend: the kit's cracks, inside the hit                                                  |
| Duskveil  | Lantern Wisp, Ghostfire                | nothing                                                                                | Fine: cold light                                                                        |
|           | Shade Crawl                            | hand 0.19, pool 0.64                                                                   | Fine                                                                                    |
|           | Haunted Lantern                        | its light nearly cut, 0.20                                                             | Fine: the light goes out with its flame                                                 |
|           | Wraith Hunt (ult)                      | a bright cold slit, 0.66 after the damage                                              | Lighter: it goes dark first, then closes                                                |
| Shadopus  | Tentacle Lash                          | nothing                                                                                | Fine                                                                                    |
|           | Ink Jet, Ink Strike                    | ink, 0.3 / 0.62                                                                        | Fine                                                                                    |
|           | Ink Cloud                              | pool, 1.2                                                                              | Fine                                                                                    |
|           | Kraken Grasp (ult)                     | pool 90 px 0.59 / 0.95, bright edge 0.2 / 0.5                                          | Fine: the same                                                                          |
| Pangrove  | Scale Swipe                            | cuts, 0.30                                                                             | Fine                                                                                    |
|           | Tongue Grapple                         | nothing                                                                                | Fine                                                                                    |
|           | Scale Shrapnel                         | leaf plates, 0.62                                                                      | Fine                                                                                    |
|           | Tunnel                                 | earth and flaps 0.64, pale ring 0.19 / 0.48                                            | Add: a few leaves where it came up; ring sooner                                         |
|           | Leaf Storm (ult)                       | leaves stuck in the floor, 1.2 / 1.5                                                   | Fine                                                                                    |
| Mossloth  | Seed Spit                              | tuft, 0.48                                                                             | Fine                                                                                    |
|           | Seedling                               | ring, 0.39                                                                             | Add: a few fallen leaves                                                                |
|           | Sloth Time                             | gone 0.15                                                                              | Fine: nothing touched the floor                                                         |
|           | Lazy Swap                              | leaves, 0.52                                                                           | Fine                                                                                    |
|           | Overgrowth (ult)                       | turf 0.66 / 0.95, then a floor as new                                                  | Add: a few leaves and flower heads that wither, about 2 s                               |

### Bosses

Most of what bosses leave is whole to 1.08 and gone by 1.5, and sooner when
the next warning needs the floor. That rule stays, for the new marks too. With
Reduce motion, Snuff, Curse, Pulse and Pounce kept their edge lit for up to a
second after the hit; it now goes as it does without.

| Boss        | Attack                                            | Before                                        | Now                                                                           |
| ----------- | ------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------- |
| Cragmuff    | Slam, Charge, Volley, Debris, Eruption, Meteor    | broken slabs, plates, cracks, 1.5             | Fine: the best floor damage in the game                                       |
|             | Avalanche, Fissure, Twin Slam                     | the same                                      | Fine                                                                          |
| Tidelotl    | Dive, Wave, Bubbles, Undertow, Prison             | foam and rings, 0.3–1.5                       | Fine: the floor is water                                                      |
|             | High Tide                                         | its water is cut in one frame at the end      | Mend: it drains away                                                          |
|             | Tail Sweep, Geyser                                | sheet 0.4, ring 1.0–1.3                       | Fine                                                                          |
| Inkpurr     | Lunge, Hands, Pounce                              | ink, 0.6–1.5                                  | Fine                                                                          |
|             | Snuff                                             | lilac edge to 0.55                            | Lighter: edge gone by 0.3                                                     |
|             | Curse                                             | paw print, its last 14% cut                   | Mend: it fades out whole                                                      |
|             | Pulse                                             | bright lilac line, 0.82 after the damage      | Lighter: gone by 0.6, once it has rolled out                                  |
|             | Nightfall                                         | sheet, 1.05                                   | Fine                                                                          |
| Snoozaku    | Nightcap Slam                                     | white lane 0.4, clouds 0.9, then tiles as new | Add: the tiles split down the lane, in their own darker lilac; gone by 1.5    |
|             | Falling Stars                                     | gold disc 0.32, the dull star 1.5             | Fine: the fallen star is what it leaves; a crack would lie unseen under it    |
|             | Dream Bubbles, Dream Sequence                     | nothing                                       | Fine                                                                          |
|             | Lullaby                                           | rings end at half strength, cut               | Mend: they fade                                                               |
|             | Thunder Snore                                     | the Quiet Zone's disc is cut                  | Mend: it fades                                                                |
|             | Dream Tide, Nightmare                             | sheet 0.24, cracks 1.5                        | Fine                                                                          |
| Prismell    | Lance, Refraction, Halo Crush, Light Relay, Glare | light and crystals, 0.5–1.17                  | Fine: light leaves nothing                                                    |
|             | Fan Display                                       | splinters cut with 64% left                   | Mend: they fade                                                               |
|             | Eclipse                                           | last 14% cut                                  | Mend                                                                          |
|             | Umbral Prism                                      | cut in one frame with 99% left                | Mend: the clearest cut in the game                                            |
| Lumiwick    | Ember Rain                                        | soot 2.6                                      | Lighter: 1.5 s                                                                |
|             | Dive-bomb                                         | a wax crown; its lane's edge cut              | Add: broken floor round the crown; edge fades                                 |
|             | Flame Ring                                        | soot close behind it                          | Add: singed spots where it ran, 1.2 s                                         |
|             | Scorched Earth, Bound Wicks                       | edge cut, or lit for 0.45                     | Lighter: edge first; the wax, pools and the dive's lane, leaves a burn, 1.5 s |
|             | Hot Gust, Heat Mark, Snuffing Gale                | gone within 1.5                               | Fine                                                                          |
| Storm Twins | Chain Lightning                                   | gold circle 200 px, 0.55                      | Lighter: gone by 0.3                                                          |
|             | Link Beam                                         | its band cut in one frame                     | Mend: it dims                                                                 |
|             | Static Field                                      | filings 0.6; blue fill and edge cut           | Mend: they fade with the filings                                              |
|             | Twin Rush                                         | grooves 1.5                                   | Fine                                                                          |
|             | Polarity                                          | its pad cut                                   | Mend                                                                          |
|             | Thunderclap                                       | gold disc 0.42, dust                          | Fine: it is sound                                                             |
|             | Overload, Short Circuit                           | burnt ring, 1.1–1.45                          | Fine                                                                          |
