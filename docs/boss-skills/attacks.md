# Raid boss skills 2.0: every attack, and the pilot

The owner asked (22 Dec) for all the raid bosses' skills to be redrawn,
grander and more beautiful. This is the list of what they were in version 1,
what each cost, what looked weak, and one line on what it could become. The
new ones are on for every boss (`apps/client/src/boss-skills/switch.ts`; take
a boss out of its list to bring version 1's back). Which designs are
approved: the State column of [one-object.md](one-object.md).

## How this was looked at and measured

- Each attack was recorded from the real server on a fixed seed (two raiders,
  the first chapter; the Ascendant forms' new moves only), then played
  tick by tick in the real client at 844×390
  (`scripts/boss-skills/film.ts`). I looked at each attack's stills at High.
- **Cost** is `glow + smoke + pictures`, in screens of area, at High: the
  highest frame / the mean of the heaviest second, then particles and draw
  calls at their highest. It covers everything in that frame, so it includes
  the boss's own aura. The three graphics levels are in
  [cost-today.md](cost-today.md) (`cost-table.ts`).
- Not in these numbers: flat fills and lines (a warning's red circle), and
  frame times, which the container's software renderer can't stand in for.
- Not looked at yet: Low, Medium and Reduce motion pictures, a full party of
  four, chapters 2 and 3 of each attack, and the other three screen sizes.

## What is weak everywhere

1. **The hit is drawn smaller than it is.** The court is seen from straight
   above and the server's areas are true circles, but today's cracks, rings
   and bursts are flattened to 58% and stop well inside. The warning says one
   size, the strike says another. New art fills the true circle.
2. **One warning for everyone.** Most warnings are the same flat red shape.
   Shape, size, place and moment stay as they are; what fills them becomes
   the boss's own (cracking stone, rippling water, ink).
3. **One explosion for everyone.** Inkpurr, Prismell, Tidelotl and the twins
   share one small flipbook burst, so different attacks end the same way.
4. **No aftermath.** Most hits are gone within half a second, and the floor
   is as it was.
5. **No held beat.** Wind-up and strike run together. The server's beats
   stay; the drawing can hold, then snap.

**★** marks the signature attack.

## Cragmuff: rock, dust, magma veins

| Attack                                      | What it does and how it warns                                                                                                  | Cost today                         | What looks weak                                                             | Idea                                                                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Mountain Charge                             | Runs down a lane (80 wide), red lane with arrows for 1.6 s; a pillar stops it and opens its core. From chapter 2 it comes back | 0.46 / 0.24; 0 particles, 15 calls | Four speed lines; the floor is untouched                                    | A furrow gouged down the lane, stone thrown sideways, a dust wall behind it; a beat of stillness, then slabs burst off the pillar |
| **★ Ground Slam**                           | Red circle, 240 (320 in the last chapter), 1.25 s; jump or leave                                                               | 0.69 / 0.38; 0 particles, 17 calls | Twigs for cracks, pebbles, a ring far inside the circle                     | The court itself breaks: see the pilot                                                                                            |
| Rock Volley                                 | Red cone, 560 long, 1.4 s; pillars block it                                                                                    | 0.41 / 0.06; 0 particles, 17 calls | Tiny stones ending in white rings; an orange full circle flashes for a cone | Head-sized boulders that tumble, bounce once and shatter along their edges                                                        |
| Falling Debris                              | Red circles, 95, 1.45 s                                                                                                        | 0.22 / 0.11; 0 particles, 18 calls | A small white puff                                                          | A roof block whose shadow grows, lands corner first and stays as rubble for a moment                                              |
| Chasing Eruption                            | Lava circle, 100, 1.25 s, follows in a chain                                                                                   | 0.24 / 0.03; 0 particles, 18 calls | The best of the six, but small                                              | The floor domes up, splits, and a crystal cluster drives through it, lit from below                                               |
| Shared Meteor                               | Gold circle, 125, 3.2 s; stand together                                                                                        | 0.60 / 0.30; 0 particles, 18 calls | A great meteor lands as crumbs                                              | A magma-veined boulder that lights the floor as it nears, and cracks open on the team's shields                                   |
| Closing ring of spikes                      | Last chapter, hardest raids: a ring closes from 500 to 240                                                                     | not recorded                       | Not seen yet                                                                | Crystal teeth rising in turn round the ring                                                                                       |
| Avalanche Charge, Magma Fissure (Ascendant) | A charge (1.6 s) whose lane splits and erupts 1.05 s later, 150 wide                                                           | 0.72 / 0.42; 0 particles, 17 calls | Faint orange lines                                                          | The furrow glows from within, bulges, then the seam throws up slabs end to end                                                    |
| Twin Slam (Ascendant)                       | Circle 215 round it, then 185 at its target 0.6 s later                                                                        | 0.65 / 0.43; 0 particles, 18 calls | As the slam, twice                                                          | Two breaks joined by a running crack that carries the eye to the second                                                           |
| New chapter, beaten                         | A roar; it falls                                                                                                               | 0.62 / 0.06; 0 particles, 15 calls | A dust ring                                                                 | Its plates lift, veins light up in order, and dust falls from the roof                                                            |

## Tidelotl: deep water, foam, pearl light

| Attack                   | What it does and how it warns                                                                       | Cost today                          | What looks weak                                       | Idea                                                                                         |
| ------------------------ | --------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **★ Dive & Surface**     | A ripple follows you 1.4 s, locks 0.7 s, then it bursts out, 110; led onto an island it is stranded | 0.09 / 0.04; 47 particles, 13 calls | Almost no splash: it simply appears, with a thin ring | A great body leaving the water: see the pilot                                                |
| Tidal Wave               | Edge glow and arrows 1.4 s, then a wave 70 wide crosses at 560 a second. Low: jump. High: island    | 0.03 / 0.02; 45 particles, 12 calls | A flat blue bar with dots                             | A real curling wave: dark body, light through the lip, foam lace, a wake that drains         |
| Bubble Barrage           | Cone, 0.9 s; bubbles that root                                                                      | 0.14 / 0.07; 64 particles, 12 calls | A generic cyan flash on the boss                      | Heavy wobbling bubbles with a pearl in each, blown one by one, that pop into a ring of drops |
| High Tide                | 2 s of warning, then the floor floods 5 s                                                           | 0.02 / 0.01; 12 particles, 18 calls | A flat tint and one ring                              | The water climbs the island's sand, with moving light on the floor and foam at every edge    |
| Undertow                 | 1.2 s, then 3 s of pull into a center of 75                                                         | 0.03 / 0.01; 34 particles, 12 calls | A few dim curves                                      | A true whirlpool: spiral ridges that darken inward, foam drawn in, a glint at the eye        |
| Bubble Prison            | 1 s, then a raider is held up to 5.5 s                                                              | 0.02 / 0.01; 27 particles, 12 calls | A thin ring round the raider                          | A thick bubble with a moving skin that dents with each hit, then bursts                      |
| Tail sweep               | As a strand ends, circle 130, 1 s                                                                   | in the dive                         | A plain ring                                          | A crescent of water swept round the island by the tail                                       |
| Breaker Wall (Ascendant) | 1.6 s, then a wall 90 deep that can't be jumped, with calm lanes of 170                             | 0.06 / 0.04; 40 particles, 12 calls | Navy rectangles with red edges                        | The Tidal Wave taller, its cut ends curling into the calm lanes                              |
| Geyser Line (Ascendant)  | Three circles of 85, 1.5 s, then 0.5 s apart                                                        | 0.08 / 0.06; 46 particles, 13 calls | The shared burst                                      | Three columns that punch up, hang, and fall back as rings                                    |
| New chapter, beaten      | A leap and a darker body                                                                            | 0.00 / 0.00; 0 particles, 10 calls  | A few white lines                                     | The whole lagoon pulls back towards it, holds, then rolls out                                |

## Inkpurr: living ink and moonlight

| Attack                   | What it does and how it warns                                              | Cost today                          | What looks weak                                                                   | Idea                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Shadow Lunge             | Lane 34 wide, 760 long, 1.2 s; a second crosses 0.5 s later from chapter 2 | 0.03 / 0.01; 15 particles, 19 calls | A black blade: it has some character, but leaves nothing                          | One brush stroke across the court, wet, with bristle marks, that dries and flakes                                                  |
| Grasping Hands           | Checkerboard of tiles, 1.45 s                                              | 0.04 / 0.01; 15 particles, 20 calls | Hands vanish at once; a purple swirl in the middle that has nothing to do with it | Paws of ink well up from each tile, close, and drip away                                                                           |
| Lantern Snuff            | A lantern's light, 1.5 s, then it goes out                                 | 0.10 / 0.04; 15 particles, 18 calls | The same swirl                                                                    | Ink climbs the post and pinches the flame; one curl of smoke in moonlight                                                          |
| Creeping Curse           | A mark that spreads within 120                                             | 0.07 / 0.03; 0 particles, 18 calls  | The same swirl                                                                    | A wet pawprint that grows drips with each stack and reaches for a neighbour                                                        |
| **★ Mirror Split**       | 1.2 s, then 3–4 copies                                                     | 0.07 / 0.03; 0 particles, 22 calls  | The same swirl; the copies are just there                                         | It melts into one pool, the pool shows the moon, and the cats rise out of it together, telling them apart exactly as hard as today |
| Nightmare Pulse          | Circle 260, 1.4 s, from every copy; jump the real one's                    | 0.15 / 0.07; 15 particles, 19 calls | The same swirl, small in a big circle                                             | A blot that blooms with real ink edges to the full circle, a moonlit rim, then soaks in                                            |
| Nightfall (Ascendant)    | 1.7 s; only lanterns and moon pools are safe                               | 0.02 / 0.02; 11 particles, 18 calls | A flat dark sheet that blinks off                                                 | Night poured in from the edges, with stars in it, that parts round each pool                                                       |
| Shade Pounce (Ascendant) | Circles of 105, 1.45 s, 0.5 s apart                                        | 0.00 / 0.00; 12 particles, 19 calls | A thin ring                                                                       | Each cat lands as a splat with paws, and pulls itself back together                                                                |

## Snoozaku: dream clouds, stars, slow bubbles

| Attack                 | What it does and how it warns                                | Cost today                          | What looks weak                                       | Idea                                                                                                                   |
| ---------------------- | ------------------------------------------------------------ | ----------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Lullaby Rings          | 1.1 s, then three rings to jump, 0.8 s apart                 | 0.01 / 0.00; 0 particles, 13 calls  | Thin pale rings on a pale floor                       | A cloud staff rolling outward with its notes riding on it                                                              |
| Trunk Slam             | Lane 340 by 115, 1.25 s                                      | 0.07 / 0.04; 0 particles, 16 calls  | A see-through ruler                                   | A pillow of cloud slapped flat along the lane, feathers rising after                                                   |
| Dream Bubbles          | 0.9 s, then 3–4 that follow slowly                           | 0.02 / 0.01; 0 particles, 15 calls  | Small and pale; lost on the floor                     | Big sleepy bubbles with a tiny dream inside each                                                                       |
| Falling Stars          | Circles of 64, 1.5 s                                         | 0.11 / 0.09; 0 particles, 16 calls  | A white blur in a flattened ring                      | Five-pointed stars that fall turning, stick in the floor, and go out like lamps                                        |
| **★ Thunder Snore**    | 4 s; stay in the moving Quiet Zone                           | 0.10 / 0.00; 0 particles, 15 calls  | White ovals with Zs, then nothing at all when it ends | The hat fills like a bellows; the snore rolls out as a thunderhead over the court, and the Quiet Zone is the eye of it |
| Dream Sequence         | Runes shown; step on the pads in order. Wrong: Nightmare, 26 | 0.08 / 0.03; 0 particles, 19 calls  | A small spark; the nightmare barely shows             | Each right step lights a star of a constellation; a wrong one cracks it                                                |
| Dream Tide (Ascendant) | 3 s at least; one pad stays awake                            | 0.00 / 0.00; 14 particles, 15 calls | A flat purple sheet                                   | A sea of cloud rolls in and leaves one warm, lit clearing                                                              |

## Prismell: cut glass, refraction, blinding light

| Attack                   | What it does and how it warns                                      | Cost today                         | What looks weak                             | Idea                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------ | ---------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Prism Lance              | Lane 26 each side, 1.1 s                                           | 0.04 / 0.02; 16 particles, 9 calls | A plain white beam                          | A white core that splits into real bands of color at its edges, and shatters what it meets                                                |
| Refraction               | The same beam, bent by mirrors                                     | 0.07 / 0.03; 26 particles, 9 calls | The same white beam                         | Each mirror turns the beam a color and throws a fan of light on the floor                                                                 |
| Fan Display              | Six numbered cones, 650 long, 1.45 s; only the crest's color fires | 0.15 / 0.08; 8 particles, 9 calls  | A flat pale wedge and a cyan sparkle        | Glass feathers that unfold one by one, then flash along their facets                                                                      |
| Glare                    | 1.8 s; turn away or be blinded 1.5 s                               | 0.17 / 0.08; 0 particles, 8 calls  | The screen goes to flat purple haze         | The shell turns until one facet finds you: a star of light, then ghost shapes that fade                                                   |
| Halo Crush               | Ring of 150 that closes, with a gap, 1.75 s                        | 0.10 / 0.05; 16 particles, 8 calls | A cyan sparkle and a flattened ring         | A ring of cut glass that turns, locks, and closes to splinters                                                                            |
| **★ Light Relay**        | Sun → raider → mirrors → heart, hold it, and the shield opens      | 0.00 / 0.00; 16 particles, 6 calls | A thin gold line for the raid's best moment | The beam gains a color at every link; when it reaches the heart the whole shell lights from inside and the shield breaks along its facets |
| Eclipse (Ascendant)      | Circle 135 on the old window, 2 s                                  | 0.09 / 0.06; 0 particles, 8 calls  | The shared burst                            | A black glass moon slides over the window; its edge burns, then sunlight falls like a pane                                                |
| Umbral Prism (Ascendant) | A dark prism on a raider; light must reach them                    | 0.03 / 0.02; 5 particles, 9 calls  | A small badge, then haze                    | A smoked-glass cage that clears facet by facet in the light                                                                               |

## Lumiwick: lantern fire, wax, embers

Built on Chapter 6's branch: its braziers and new Ember Rain stay as they are.

| Attack                    | What it does and how it warns                                           | Cost today                           | What looks weak                          | Idea                                                                                                                     |
| ------------------------- | ----------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Dive Bomb                 | Lane 38 each side, 1.15 s; burning trail 4 s; comes back from chapter 2 | 0.07 / 0.05; 94 particles, 15 calls  | A good trail; the landing is a thin ring | Paper and flame folding into a comet, and a splash of hot wax that sets on the floor                                     |
| Ember Rain                | Circles of 48, 1.2 s                                                    | 0.02 / 0.02; 520 particles, 16 calls | Being redone by Chapter 6                | Theirs                                                                                                                   |
| Hot Gust                  | Cone 470, 1.1 s; pushes                                                 | 0.04 / 0.02; 0 particles, 13 calls   | A tangle of white lines                  | Heat you can see: rolling air with sparks carried in it, ash combed along the floor                                      |
| **★ Flame Ring**          | 1 s, then a ring of fire grows at 260 a second; jump it                 | 0.04 / 0.02; 0 particles, 14 calls   | A drawn hoop with small flames           | A standing wall of flame with core and tongues that lean outward, light on the floor before it, a scorched curl after it |
| Scorched Earth            | A patch that grows from 60 to 180                                       | 0.01 / 0.01; 8 particles, 11 calls   | A small lattice                          | Wax that pools and catches, with a crust that cracks as it spreads                                                       |
| Heat Mark                 | A mark of 140 that follows a raider for 3 s; spread out                 | 0.08 / 0.03; 28 particles, 10 calls  | A candle flame in a big circle           | A wax seal pressed on the floor that softens, then goes up as one column                                                 |
| Braziers                  | Light all three to bring it down                                        | 0.01 / 0.01; 0 particles, 18 calls   | Being redone by Chapter 6                | Theirs                                                                                                                   |
| Snuffing Gale (Ascendant) | Lane 58 each side, 1.9 s                                                | 0.02 / 0.02; 90 particles, 17 calls  | Nothing is seen to blow                  | A cold blue breath that bends every flame it passes                                                                      |
| Bound Wicks (Ascendant)   | A fuse of 6 s or more between braziers; Backdraft if it burns out       | 0.07 / 0.07; 4 particles, 15 calls   | A dotted line                            | A braided wick burning from both ends, wax dripping, and a backdraft that sucks in before it bursts                      |

## The Storm Twins: two lightnings, sound waves that meet

| Attack                    | What it does and how it warns                          | Cost today                         | What looks weak                | Idea                                                                                     |
| ------------------------- | ------------------------------------------------------ | ---------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------- |
| **★ Link Beam**           | 1.15 s, then a beam between them sweeps 2.4 s; jump it | 0.03 / 0.01; 0 particles, 29 calls | A yellow thread                | Fizz's gold and Crackle's blue wind round each other and meet in a travelling white knot |
| Twin Rush                 | Crossing lanes, 38 each side, 1.35 s                   | 0.06 / 0.03; 0 particles, 29 calls | One bolt and a small flash     | Two tears of lightning that leave a gold and a blue scar, and ring where they cross      |
| Chain Lightning           | 200 round a raider, 1.3 s; spread out                  | 0.11 / 0.05; 0 particles, 32 calls | A small tangle in a big circle | A bolt that forks from raider to raider with a visible jump                              |
| Static Field              | Circles of 100, 1.2 s, then 6 s                        | 0.09 / 0.05; 0 particles, 35 calls | A blue star of cracks: fair    | Filings standing up in the field's lines, that snap when crossed                         |
| Thunderclap               | Circle 180, 1.2 s; jump                                | 0.10 / 0.05; 0 particles, 35 calls | A small burst                  | A clap you can see: a dome of pressed air to the full circle, dust jumping off the deck  |
| Polarity                  | + and − for 4 s; pair opposites                        | 0.00 / 0.00; 0 particles, 30 calls | Badges only                    | Field lines that reach for a partner and close with a snap                               |
| Mirror Charge (Ascendant) | Hit the opposite twin within 7 s, or a ring of 170     | 0.20 / 0.15; 7 particles, 32 calls | Red rings                      | Each twin's charge builds as a visible shell that peels off with each hit                |
| Short Circuit (Ascendant) | A beam 40 each side, 2.4 s; stand on it together       | 0.03 / 0.03; 4 particles, 30 calls | A purple box and a white line  | The two colors forced into one cable that runs through every raider standing on it       |

## Where the art and the hit area disagree today (reported, not changed)

- **A cone hit flashes a full circle.** `raid-impact` draws a ring of the
  warning's radius for every shape, so Cragmuff's Rock Volley (600) and
  Lumiwick's Hot Gust (470) flash a huge circle although only the cone hits
  (`apps/client/src/battle/scene-events.ts`). The server's event need not
  change: the new art can stand in for that ring.
- **Prismell's Fan** flashes a ring of 180 for cones 650 long, in the same way.
- **Flattened strikes in round areas**, as above, on every boss.

## One question for all bosses: judged at the body, drawn on the floor

Not changed in this work.

A raider's place in the rules is the middle of its body. Its feet, and the ring
under it, are drawn 21 px lower (`WORLD_ART.fighterFeet`), so what a player
sees standing on the floor and what the server judges are 21 px apart, up and
down. The body also counts as 24 px across each way (`RULES.radius`).

| Where the raider stands | An area that hurts, drawn at R: hit while its middle is within R + 24 | A safe place, drawn at R: safe while its middle is within R |
| ----------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------- |
| Below it on the screen  | Feet up to 45 px outside the edge are still hit                       | Feet up to 21 px outside are still safe                     |
| Above it                | Feet up to 3 px outside are still hit                                 | Feet must be 21 px inside the edge                          |
| Left or right           | Feet up to 24 px outside are still hit                                | Feet right at the edge are safe                             |

The safe places judged this way: Inkpurr's pools of moonlight (Nightfall, 63
damage), Snoozaku's Quiet Zone and the pad that stays awake, Lumiwick's
braziers. The unfair corner is a safe place entered from above: a raider whose
feet are 1 to 20 px inside of its upper edge looks safe and is hit.

What could be done, the smallest first:

1. Safe if the middle **or** the feet are inside. It only ever helps the player,
   changes no attack and no drawing, and closes the unfair corner.
2. Judge everything at the feet. Truest to the picture, but it moves every hit
   area by 21 px, so every boss would have to be balanced again.
3. Draw the safe ring where the feet have to be (21 px lower than now). No rule
   changes, but the ring leaves the thing it belongs to (a pool, a brazier).

The first is the one taken, as its own change with its own tests: branch
`claude/raid-safe-rings`, `docs/raid-safe-places.md` there.

## The pilot: two bosses, two attacks each

Each signature in two directions beside today's, in the real raid. The boss
bodies stay as they are on main; pictures with Bosses 2.0's bodies are extra,
and Tidelotl's new body is labeled as not approved.

**Cragmuff, Ground Slam ★**

- **A. Broken Court.** The floor is what breaks. Slabs heave up like petals in
  rings out to the true circle, magma shows in the breaks (more with each
  chapter), a skirt of dust rolls off the edge, then the slabs drop back and
  the seams cool.
- **B. Stone Crown.** The earth answers. Carved spires with amber cores drive
  out of the ground in three waves, stand for a beat, and crumble.

**Cragmuff, Mountain Charge** (one direction): the furrow, the dust wall, the
held beat at the pillar.

**Tidelotl, Dive & Surface ★**

- **A. Pearl Crown.** A crown of thick water, far half behind the boss and near
  half in front, a pearl at each point; it tears, falls as drops and leaves a
  ring of foam.
- **B. Breaching Column.** A single column with the boss rising inside it as a
  dark shape, that opens at the top and comes down outward as a curtain.

**Tidelotl, Tidal Wave** (one direction): the curling wave, for both axes,
low and high told apart at a glance.

### How it is made

Rock, water and crystal are sculpted once by a script
(`scripts/boss-skills/paint/`: solid shapes lit from the upper left, inked like
the fighters) and shipped as small pictures, one sheet a boss, loaded behind
the loading screen. In the fight they are placed, turned and faded by code
through the effects engine, which counts them. So a rock has real faces, and
nothing is made in the fight. Low keeps the warning and the strike; Reduce
motion keeps today's behavior.

### The budget, and the one question it raises

"No more than today" is roomy for Cragmuff, whose slam alone lays down
0.69 screens at its highest. It is very tight for Tidelotl: the
whole dive is 0.09, because today there is almost nothing there.
A water crown as large as the hit area is about 0.10–0.20 on its own. The pilot
will show what fits within today's number; to be epic, Tidelotl's signature
(and most other bosses') likely needs a ceiling of about **0.30 screens at the
highest frame at High and 0.15 at Low**, under half of what Cragmuff's slam
already costs (0.69 and 0.37). Outside Cragmuff, the highest today is 0.20
(Mirror Charge). That is for the LEAD to decide, with the pilot's measured
numbers.
