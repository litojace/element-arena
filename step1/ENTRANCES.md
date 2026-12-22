# Entrances: 27 pieces

Sheets: [phone size](entrances-1.webp) ([2](entrances-2.webp), [3](entrances-3.webp)),
[enlarged](entrances-close-1.webp) ([2](entrances-close-2.webp), [3](entrances-close-3.webp)).
Voltkit, Bamboo Dojo, High graphics, at 0.10, 0.30, 0.55, 0.90 and 1.40 s of the
3 s greeting.

**How it is built.** *Burst*: one throw of particles at the first frame, then
nothing. *Drawn*: a picture drawn every frame, on top of a small burst. Every
Epic adds the shared flourish (floor ring + 12 stars in a ring), Legendary adds
the shared beam and 10 rising stars, Mythical two more floor rings and more
sparks (`tier-fx.ts`). *Gone by*: when its last particle dies, or when its drawing has faded.

| Piece | Tier, how you get it | What it shows today | Built | Gone by | Looks like | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Gift-box `candy-entrance` | Rare, 1,000 coins | Pink squares round the body, confetti up; a pink ring across the body. No box | Burst (47) | 1.3 s | Player One | Redo |
| Star-tunnel `galaxy-entrance` | Mythical, 2,500 | Violet rings on the chest, a beam, three floor rings, stars. No tunnel | Burst (48) | 1.0 s | Skyfall, Nova, Portal | Redo |
| Player One `retro-entrance` | Rare, 1,000 | Small squares fly out, a short beam | Burst (43) | 0.8 s | Gift-box | Redo |
| Firecracker `festival-entrance` | Epic, 1,600 | A few red discs, sparks, a floor ring. No firecracker | Burst (45) | 1.3 s | Flurry, Wind-up | Redo |
| Bloom `garden-entrance` | Rare, 1,000 | Pink diamonds lie round the waist for half a second. The nearest of the nine to its name | Burst (46) | 1.3 s | none closely | Redo, keep the idea |
| Flurry `winter-entrance` | Epic, 1,600 | White dots and a floor ring | Burst (47) | 1.3 s | Firecracker, Wind-up | Redo |
| Sandcastle `seaside-entrance` | Rare, 1,000 | A white floor ring and a few specks. No castle, no sand seen | Burst (33) | 1.1 s | Smoke-bomb | Redo |
| Wind-up `steamworks-entrance` | Epic, 1,600 | Two faint puffs, tiny coins, a floor ring. No key, no cogs seen | Burst (44) | 1.0 s | Flurry, Smoke-bomb | Redo |
| Skyfall `borealis-entrance` | Mythical, 2,500 | Green beam, floor rings, stars. Reads as a teleport, not ribbons | Burst (48) | 1.3 s | Star-tunnel, Portal | Redo |
| Bubble `bubble-entrance` | Rare, 1,000 | A ring round the body grows and is gone. A bubble for 0.2 s | Burst (28) | 1.3 s | Nova (rings on the body) | Redo, keep the idea |
| Portal `portal-entrance` | Epic, 1,600 | Three floor rings, a beam, stars. No swirl, nothing to step out of | Burst (35) | 0.8 s | Star-tunnel, Skyfall | Redo |
| Smoke-bomb `smoke-entrance` | Rare, 1,000 | A few see-through grey discs. Hides nothing | Burst (23) | 1.0 s | Sandcastle, Wind-up | Redo |
| Rainbow `rainbow-entrance` | Epic, 1,600 | A rainbow with clouds for feet draws itself behind | Drawn + burst | 2.2 s | none | **Keep** |
| Lightning-strike `lightning-strike` | Rare, Storm Twins: clear once | Two bolts, then two little jellies on a ribbon of light | Drawn + burst | 1.8 s | Twin Spark victory (same jellies, fits) | **Keep** |
| Firefall `firefall` | Rare, Lumiwick: clear once | A paper lantern comes down on one side. "A shower of glowing feathers": no feathers | Drawn + burst | 2.1 s | none | Redraw: must show its own words |
| Sunburst `sunburst` | Rare, Prismell: clear once | A ray enters a prism and fans out in five colours. The prism sits behind the health bar and the ears | Drawn + burst | 1.8 s | none | Keep the idea, move it clear |
| Mountainborn `mountainborn` | Rare, Cragmuff: clear once | Amber spikes stand up round the feet: they read as a picket fence | Drawn + rig's pebbles | 1.9 s | Rockslide Flex (same spikes) | Redraw |
| Riptide `riptide` | Rare, Tidelotl: clear once | A flat blue wave with a straight cut base; dots stay on the floor in a line | Drawn + burst | 1.9 s | Splashdown victory (the same wave) | Redraw |
| Shadowstep `shadowstep` | Rare, Inkpurr: clear once | An ink pool, Inkpurr peeks out, lanterns hang down | Drawn + burst | 1.9 s | none | **Keep** |
| Dreamdrift `dreamdrift` | Rare, Snoozaku: clear once | A thought cloud beside the head. "Arrive on a cloud": it is not under you | Drawn + burst | 1.8 s | none | Redraw: must show its own words |
| Comet arrival `comet-arrival` | Rare, level 15 | An arc of tiny stars over the head. No comet | Burst (18) | 1.0 s | sparkles only | Redo |
| Nova `nova-entrance` | Mythical, level 65 | A star covers the face, then rings cross the body twice | Burst (48) | 1.3 s | Star-tunnel | Redo |
| Tidal Voyage `season-tide-entrance` | Epic, season tier 20 | Stars fall, two floor rings open | Drawn, **one drawing for all four** | 1.5 s | the other three: only the colour differs | Redo |
| Ember Festival `season-ember-entrance` | Epic, season tier 20 | the same | the same | 1.5 s | the same | Redo |
| Aurora Trails `season-aurora-entrance` | Epic, season tier 20 | the same | the same | 1.5 s | the same | Redo |
| Astral Carnival `season-astral-entrance` | Epic, season tier 20 | the same | the same | 1.5 s | the same | Redo |
| Trail's End `trails-end-entrance` | Legendary, every star of Stonewool Vale | Fleece tufts and pebbles roll out; the boulder itself is hardly seen; a beam through the face | Drawn + burst (48) | 1.6 s | the beam and rings: Star-tunnel | Keep the idea, show the boulder |

## Look-alike groups

1. **Beam + floor rings + stars:** Star-tunnel, Skyfall, Nova, Portal (and Trail's End's flourish). Two of them cost 2,500 coins and one is the level 65 reward. The worst group: the dearest pieces are the most alike.
2. **A floor ring and small specks:** Firecracker, Flurry, Wind-up, Sandcastle, Smoke-bomb, Comet.
3. **Squares fly out:** Gift-box, Player One.
4. **One drawing in four colours:** the four seasons.

## In numbers

- 21 of 27 open the same flat ring at the feet, and Gift-box opens it across the body. 6 use the same beam.
- 14 of 27 are one throw of particles and nothing else; all 14 have ended by 1.4 s of a 3 s greeting, and at phone size little is left to see after about 0.7 s.
- 9 do not show what their own name or description promises: Gift-box, Star-tunnel, Firecracker, Sandcastle, Skyfall, Portal, Comet, Firefall, Dreamdrift.
- Keep as they are: 3 (Rainbow, Lightning-strike, Shadowstep). Keep the idea and redraw: 8. New: 16.
- Rings across the body or the face (turned down before): Gift-box, Star-tunnel, Bubble, Nova.
