# Floor damage: six examples and the table

Pictures for review of `claude/ground-damage-2-0` (never merged). Top row: today (`claude/game-2-0`). Bottom row: new. Filmed in real matches on High, 844×390.

## Full Moon, Astrabun's ultimate (dojo, light wood): add

A moon crashed here and the boards were as new a second later. Now they are cracked under it, seen as it sinks; quiet, dark, gone 3.4 s after the crash.

![Full Moon, Astrabun's ultimate (dojo, light wood): add, whole screen](1-full-moon-stills.webp)

![Full Moon, Astrabun's ultimate (dojo, light wood): add, 3x](1-full-moon-3x.webp)

Clip, today above new: [1-full-moon.mp4](1-full-moon.mp4)

## Frost Breath, Glacelle (lily marsh, green): mend

The frozen cone vanished in 0.14 s. Its bright edge still goes at once (the danger is over); patches of frost stay inside the cone, thick near Glacelle and thinning out, no crack, and melt.

![Frost Breath, Glacelle (lily marsh, green): mend, whole screen](2-frost-breath-stills.webp)

![Frost Breath, Glacelle (lily marsh, green): mend, 3x](2-frost-breath-3x.webp)

Clip, today above new: [2-frost-breath.mp4](2-frost-breath.mp4)

## Static Clamp, Coilemur (rooftop, dark): lighter

A dark blot like broken stone for 2.5 s became a small forked burn, 1.8 s.

![Static Clamp, Coilemur (rooftop, dark): lighter, whole screen](3-static-clamp-stills.webp)

![Static Clamp, Coilemur (rooftop, dark): lighter, 3x](3-static-clamp-3x.webp)

Clip, today above new: [3-static-clamp.mp4](3-static-clamp.mp4)

## Overgrowth, Mossloth's ultimate (frozen lake, icy): add

A whole garden left nothing. Now a few fallen leaves and flower heads lie there and wither, about 2 s. No holes, no earth.

![Overgrowth, Mossloth's ultimate (frozen lake, icy): add, whole screen](4-overgrowth-stills.webp)

![Overgrowth, Mossloth's ultimate (frozen lake, icy): add, 3x](4-overgrowth-3x.webp)

Clip, today above new: [4-overgrowth.mp4](4-overgrowth.mp4)

## Hush, Mystowl (dojo): lighter, nothing added

The tint and the ring looked like danger for 0.85 s after a hit that lasts an instant. Both are gone by 0.36 s; the down settles as before.

![Hush, Mystowl (dojo): lighter, nothing added, whole screen](5-hush-stills.webp)

![Hush, Mystowl (dojo): lighter, nothing added, 3x](5-hush-3x.webp)

Clip, today above new: [5-hush.mp4](5-hush.mp4)

## Trunk Slam, Snoozaku (boss, its own arena): add

The heaviest trunk in the game left the tiles as new. Now one thin split down the lane with three short side branches, in the tiles' own darker lilac, gone by 1.5 s as every boss's marks are.

![Trunk Slam, Snoozaku (boss, its own arena): add, whole screen](6-trunk-slam-stills.webp)

![Trunk Slam, Snoozaku (boss, its own arena): add, 3x](6-trunk-slam-3x.webp)

Clip, today above new: [6-trunk-slam.mp4](6-trunk-slam.mp4)

## The changed boss attacks, in the last phase (High)

Each attack takes two rows, left to right in time. Inkpurr: Snuff, Curse, Nightmare Pulse; Tidelotl: High Tide draining away.

![Inkpurr and Tidelotl, phase 3](7-bosses-phase-3-a.webp)

Snoozaku: Falling Stars, Lullaby, Thunder Snore's Quiet Zone; Prismell: Fan Display.

![Snoozaku and Prismell, phase 3](7-bosses-phase-3-b.webp)

Ascendant Prismell: Eclipse; Storm Twins: Link Beam's band and Chain Lightning, Static Field.

![Prismell and the Storm Twins, phase 3](7-bosses-phase-3-c.webp)

## Low

High Tide, Falling Stars, Snuff.

![Low](8-bosses-low.webp)

## Reduce motion

Snuff, Curse, Nightmare Pulse: the danger line now goes when the hit is over.

![Reduce motion](9-bosses-reduce-motion.webp)

## Six fighters casting at once (left today, right new)

Staged: matches hold four players. Every ultimate, then every move.

![Six fighters](10-six-fighters-today-and-new.webp)

# What every skill leaves on the floor: today, and the verdict

Seconds are after the hit: "whole to / gone by". Every row was read in the
code of `claude/game-2-0`; the champions' five moves were also filmed in a
match (dojo court, 844×390, a frame every 0.2 s) and the bosses' six phase-1
attacks at −0.1, +0.05, +0.25, +0.6 and +1.2 s. **(code)** marks a row that
was read only, not seen on film.

- **Fine**: stays as it is.
- **Lighter**: something bright or an edge line stays after the hit is over; it goes sooner. Nothing is added.
- **Mend**: what is there is cut in one frame, or goes the wrong way; it fades.
- **Add**: a real blow that leaves nothing; one small matt mark from the shared kit.
- **Fire**: the fire session's (claude/fire-2-0), drawn by it through this kit.

## Champions

| Champion | Move | Leaves today | Verdict |
| --- | --- | --- | --- |
| Voltkit | Spark Dart | nothing | Fine: a dart |
| | Static Lance | forked burn, 26 px, 0.66 / 1.10 | Fine: small, dark, lightning's own |
| | Lightning Rod | nothing once the rod is gone | Fine: too small a foot to matter |
| | Static Glide | ring 150 px, gone 0.46 | Fine |
| | Thunderstorm (ult) | burnt lightning flower, 1.08 / 1.5; bright edge gone 0.42 | Fine: the model for the others |
| Coilemur | Coil Swipe | tint, gone 0.29 | Fine |
| | Magnet Lash | nothing | Fine: pulls, doesn't strike the floor |
| | **Static Clamp** | grey blot 26 px, 2.5 s | **Mend** (example 3): a small forked burn, 1.8 s |
| | Live Wire | nothing | Fine |
| | Electromagnet (ult) | ring gone 0.30; the magnet sinks by 0.64, floor whole | Add: a small crack where it broke through |
| Cindrake | all five | tints, pit 0.9, hot edge 0.4, cracks cut in one frame | Fire |
| Pyranda | all five | soot 1.5 (Chestnut Storm), otherwise little; glows cut | Fire |
| Lumoth | Glint, Wing Dust, Kindle | nothing | Fine: light and dust |
| | Eyespot Flash | rays and gold edge 220 px to 0.53 | Lighter: edge gone by 0.35 |
| | Radiant Flare (ult) | wings and a 6 px pale edge, 0.34 / 0.62 | Lighter: edge first, wings as today |
| Sunbara | Sunseed | nothing | Fine |
| | Yuzu Toss | juice 0.31 / 0.62, a bright ring as long | Lighter: ring first, juice stays to dry |
| | Warm Spring | fades 0.56, steam cut in one frame | Mend: steam fades too |
| | Daybreak | petals and gold edge 150 px, 0.34 / 0.68 | Lighter: edge first |
| | Sunlink (ult) | flower closes, 0.40 | Fine |
| Tidefin | Tide Needle, Gill Siphon | nothing | Fine |
| | River Dash | strip of water, gone 0.5 | Fine |
| | Tide Double | puddle, gone 0.70 | Fine |
| | Riptide Wave (ult) | sheet dries by 0.76, its last 134 px cut at the wall; blue blot 60 px at the wall, 3 s | Mend: the sheet's end fades; the blot is now wet floor that dries |
| Glacelle | Rime Shard | chips, 0.42 | Fine |
| | Black Ice | plates 0.18 / 0.5; bands and edge cut in one frame | Mend: they fade with the plates |
| | Frost Bloom | petals and pale edge 125 px, 0.27 / 0.65 | Lighter: edge first |
| | **Frost Breath** | the white floor is gone in 0.14 | **Mend** (example 2): the floor she breathed on stays rimed, melts, dries and goes, 2.8 s |
| | Whiteout (ult) | snow 0.2 / 0.8, white ring 0.36 | Fine |
| Auralynx | Prism Jab | nothing | Fine |
| | Prism Shot | rainbow fan 92 px for a 20 px hit, 0.40 | Lighter: smaller, inside the hit |
| | Shatter Paw | cracks 88 px, 0.38 / 0.75, jump in at 0.20 | Mend: there from the hit on |
| | Facet Guard | gone 0.30 | Fine |
| | Crystal Cage (ult) | furrows 0.94 / 1.3; violet ring and tint cut in one frame | Mend: ring and tint fade |
| Halcyra | Aura Quill, Focus Shot, Halcyon Rewind | feathers or a lane, gone 0.27–0.8 | Fine |
| | Pinning Quill | its leash, 1.4 s | Fine: it still holds |
| | Skyline Lance (ult) | small star of cracks 40 px, 3 s | Mend: the kit's crack, same size |
| Mystowl | Mind Dart, Wing Cloak | nothing | Fine |
| | Third Eye Ray | spiral, 0.44 | Fine |
| | **Hush** | tint and pale ring 200 px, 0.43 / 0.85 | **Lighter** (example 5): both gone by 0.36; the down settles as today. No mark: it is a hush |
| | Mind Maze (ult) | edge 0.37, walls sink by 0.95 | Fine: the maze was in the mind |
| Astrabun | Mallet Bop | fan, 0.32 | Fine |
| | Moon Hop | crater picture and ring 90 px, 0.26 / 0.62 | Lighter: ring first |
| | Mochi Pound | fan 0.5; a plain oval 0.62 | Add: a small dent under the mallet, instead of the oval |
| | Sticky Mochi | splat on the victim, 1.06 | Fine: it is the slow itself |
| | **Full Moon** (ult) | the moon sinks by 0.99, rings 1.15, then a floor as new | **Add** (example 1): the floor it broke, under the moon, seen as it sinks; gone by 3.4 |
| Terradon | Boulder Swipe | furrow, 0.29 / 0.52 | Fine |
| | Shell Ricochet | groove, 0.76 | Fine |
| | Shell Up | ring, 0.47 | Fine |
| | Aftershock | 3 s of quakes; cracks 0.08 / 0.42, after the last one a floor as new | Add: after the last quake only, a quiet crack in the middle |
| | Mountain Wake (ult) | hole and slabs, 0.75 / 1.5 | Fine |
| Wombolder | Rump Bump | arc of earth, 0.44 | Fine |
| | Burrow Rush | ridge, 0.75 | Fine |
| | Bush Boomerang | nothing | Fine |
| | Grudge Thump | footprints 0.56 / 0.90, a 6 px cream ring 240 px 0.45 / 0.81 | Lighter: ring gone by 0.35, footprints stay |
| | Landslide (ult) | earth 1.25, then long thin spikes 4 s | Mend: the kit's cracks, inside the hit |
| Duskveil | Lantern Wisp, Ghostfire | nothing | Fine: cold light |
| | Shade Crawl | hand 0.19, pool 0.64 | Fine |
| | Haunted Lantern | its light nearly cut, 0.20 | Mend: the light dims |
| | Wraith Hunt (ult) | a bright cold slit, 0.66 after the damage | Lighter: it goes dark first, then closes |
| Shadopus | Tentacle Lash | nothing | Fine |
| | Ink Jet, Ink Strike | ink, 0.3 / 0.62 | Fine |
| | Ink Cloud | pool, 1.2 | Fine |
| | Kraken Grasp (ult) | pool 90 px 0.59 / 0.95, bright edge 0.2 / 0.5 | Lighter: edge gone by 0.3; the ink stays |
| Pangrove | Scale Swipe | cuts, 0.30 | Fine |
| | Tongue Grapple | nothing | Fine |
| | Scale Shrapnel | leaf plates, 0.62 | Fine |
| | Tunnel | earth and flaps 0.64, pale ring 0.19 / 0.48 | Add: turned earth where it came up; ring sooner |
| | Leaf Storm (ult) | leaves stuck in the floor, 1.2 / 1.5 | Fine |
| Mossloth | Seed Spit | tuft, 0.48 | Fine |
| | Seedling | ring, 0.39 | Add: a hand's width of turned earth |
| | Sloth Time | gone 0.15 | Fine: nothing touched the floor |
| | Lazy Swap | leaves, 0.52 | Fine |
| | **Overgrowth** (ult) | turf 0.66 / 0.95, then a floor as new | **Add** (example 4): eight small holes with crumbs of moss, seen as the turf goes, 3 s |

## Bosses

Most of what bosses leave is whole to 1.08 and gone by 1.5, and sooner when
the next warning needs the floor. That rule stays, for the new marks too.

| Boss | Attack | Leaves today | Verdict |
| --- | --- | --- | --- |
| Cragmuff | Slam, Charge, Volley, Debris, Eruption, Meteor | broken slabs, plates, cracks, 1.5 | Fine: the best floor damage in the game |
| | Avalanche, Fissure, Twin Slam (code) | the same | Fine |
| Tidelotl | Dive, Wave, Bubbles, Undertow, Prison | foam and rings, 0.3–1.5 | Fine: the floor is water |
| | High Tide | its water is cut in one frame at the end (code) | Mend: it drains away |
| | Tail Sweep, Geyser (code) | sheet 0.4, ring 1.0–1.3 | Fine |
| Inkpurr | Lunge, Hands, Pounce (code) | ink, 0.6–1.5 | Fine |
| | Snuff | lilac edge to 0.55 | Lighter: edge gone by 0.3 |
| | Curse | paw print, its last 14% cut (code) | Mend: it fades out whole |
| | Pulse | bright lilac line, 0.82 after the damage | Lighter: gone by 0.35 |
| | Nightfall (code) | sheet, 1.05 | Fine |
| Snoozaku | **Trunk Slam** | white lane 0.4, clouds 0.9, then tiles as new | **Add** (example 6): the tiles split down the lane; gone by 1.5 |
| | Falling Stars | gold disc 0.32, the dull star 1.5 | Add: a small crack under each star |
| | Dream Bubbles, Dream Sequence | nothing | Fine |
| | Lullaby | rings end at half strength, cut (code) | Mend: they fade |
| | Thunder Snore | the Quiet Zone's disc is cut (code) | Mend: it fades |
| | Dream Tide, Nightmare (code) | sheet 0.24, cracks 1.5 | Fine |
| Prismell | Lance, Refraction, Halo Crush, Light Relay, Glare | light and crystals, 0.5–1.17 | Fine: light leaves nothing |
| | Fan Display | splinters cut with 64% left (code) | Mend: they fade |
| | Eclipse (code) | last 14% cut | Mend |
| | Umbral Prism (code) | cut in one frame with 99% left | Mend: the clearest cut in the game |
| Lumiwick | all | soot 2.6, some edges and a crown cut (code) | Fire |
| Storm Twins | Chain Lightning | gold circle 200 px, 0.55 | Lighter: gone by 0.3 |
| | Link Beam | its band cut in one frame (code) | Mend: it dims |
| | Static Field | filings 0.6; blue fill and edge cut (code) | Mend: they fade with the filings |
| | Twin Rush | grooves 1.5 | Fine |
| | Polarity | its pad cut (code) | Mend |
| | Thunderclap | gold disc 0.42, dust | Fine: it is sound |
| | Overload, Short Circuit (code) | burnt ring, 1.1–1.45 | Fine |

