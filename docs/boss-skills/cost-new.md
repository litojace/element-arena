# What the new boss attacks cost

Measured with `scripts/boss-skills/film.ts` on the same recorded fights as
[cost-today.md](cost-today.md): a phone at 844×390, two raiders. Each cell is
**today → new**, in screens covered (glow, smoke and pictures together): the
highest frame, then the heaviest second.

The ceilings: a signature attack 0.30 at High and 0.15 at Low, any other 0.15
and 0.08, or what it costs today where that is more.

A **new chapter** comes at most twice a fight, as the boss starts its attacks
over, and is held to 0.15 and 0.08 like any other attack, with one exception:
Inkpurr's opens by casting its signature, Mirror Split, so it is held
to the signature's 0.30 and 0.15. It can't be lighter than the split it shows.

**Flat color** is every plain fill on the court, dark or white, however thin, in
screens (the highest frame), and any picture over half the view or more, for the
part of it in view: the dark round Thunder Snore, the cloud of Dream Tide and
Nightfall's night are there and in no other column. Its ceiling
is about 1.25 screens for as long as an attack lasts and 1.5 for under 0.3 s,
and never more at Low than at High. That is a judgment, not a measurement on a
weak phone.

Cragmuff, Tidelotl, Inkpurr, Snoozaku and the Storm Twins are measured on their new bodies
(Bosses 2.0), whose anger levels add light of their own: it is in the new
numbers, not in today's. The clear lane and the closing ring are measured on
today's body. Flame Ring, Twin Slam, Dream Tide and Nightfall were made lighter
on 24 Dec and counted again at High and Low; their Medium column is from before.

## Memory

Everything a raid holds in textures, in MB (`scripts/boss-skills/memory.ts`),
**today → new**, on today's bodies: the court, the raiders, the boss and its
attacks, at the most each recorded fight comes to. The aim is 40 or less on
Low.

| Boss        | High        | Medium      | Low         |
| ----------- | ----------- | ----------- | ----------- |
| Cragmuff    | 27.2 → 32.3 | 27.2 → 30.0 | 27.2 → 28.4 |
| Tidelotl    | 30.5 → 51.7 | 30.5 → 38.8 | 30.5 → 35.8 |
| Inkpurr     | 26.5 → 32.6 | 26.5 → 30.0 | 26.5 → 28.1 |
| Snoozaku    | 29.9 → 32.7 | 29.9 → 31.4 | 29.9 → 30.6 |
| Prismell    | 26.0 → 27.2 | 26.0 → 26.7 | 26.0 → 26.3 |
| Lumiwick    | 25.5 → 30.5 | 25.5 → 28.3 | 25.5 → 26.7 |
| Storm Twins | 22.6 → 24.7 | 22.6 → 23.8 | 22.6 → 23.1 |

The attacks' sheets are held at their full size at High, three quarters of each
side at Medium and half at Low (`kit/sheet-size.ts`). The water
Tidelotl throws (its dive's column, its geysers, its surge) is held at half at
Medium too.

Cragmuff was measured again on 24 Dec, with the closing ring's teeth in; today's
number read 2 MB higher in that run too, so compare it with its own.

The Ascendants hold a little more, today as after. The heaviest is Tidelotl's:
31.1 → 52.3 at High, 39.4 at Medium and 36.4 at Low.

## The fullest fight, and the test that holds the limits

`tests/visual/boss-effect-budget.spec.ts` has each boss cast all it has, the
Ascendant's moves too, in its **last chapter**, at **four raiders who stand still
and cast nothing**: their own skills are the champions' budget
(`effect-budget.spec.ts`), so what is counted here is the boss's alone. In that
chapter a boss chains a second attack on to many of the first, so these numbers
are higher than the tables' below. The dice are the same every run
(`scripts/repeatable-dice.ts`), and so are the numbers.

The limits are in `boss-effect-limits.ts` (the LEAD, 23 Dec):

- **Low is for old phones, so its limits are firm:** 0.10 for an ordinary
  attack, 0.15 for the boss's signature and for one it chains the signature on
  to (High Tide runs into the Dive).
- **High and Medium:** 0.15 and 0.30. In this fight an ordinary attack may reach
  0.20 where its frames take no longer than today's, within 5% (`FULL`: Mountain
  Charge, Avalanche, Bubble Barrage, Breaker Wall, Shade Pounce).
- **Named exceptions at High:** Ground Slam 0.33 and Twin Slam 0.27, under half
  of what the drawing before them covered, and no slower; Dream Tide 0.275, and
  0.15 at Low (below, under Snoozaku).
- **Flat color:** 1.25.

What was over them was made lighter in this order: glow on decoration, soft
layers under a shape, second copies of particles. A warning's shape, edge and
time never changed (cover at its highest, **first drawing → now**):

| Attack                               | High        | Low         |
| ------------------------------------ | ----------- | ----------- |
| Cragmuff: Twin Slam                  | 0.26        | 0.10 → 0.08 |
| Tidelotl: Dive ★, with geysers       | 0.24        | 0.17 → 0.13 |
| Tidelotl: High Tide, with the dive ★ | 0.23        | 0.17 → 0.13 |
| Tidelotl: Tidal Wave                 | under 0.15  | 0.12 → 0.10 |
| Tidelotl: Undertow, with waves       | 0.14        | 0.12 → 0.10 |
| Tidelotl: Breaker Wall, with geysers | 0.16        | 0.12 → 0.10 |
| Inkpurr: Mirror Split ★              | 0.25        | 0.18 → 0.15 |
| Inkpurr: Grasping Hands              | 0.18 → 0.15 | 0.07        |
| Inkpurr: Nightmare Pulse             | under 0.15  | 0.13 → 0.10 |
| Inkpurr: Nightfall, with the pounce  | 0.16 → 0.15 | 0.15 → 0.07 |
| Inkpurr: Shade Pounce, with hands    | 0.15        | 0.11 → 0.09 |
| Storm Twins: Mirror Charge           | 0.17 → 0.13 | under 0.10  |
| Lumiwick: Heat Mark, three marks     | 0.19 → 0.15 | 0.12 → 0.09 |
| Lumiwick: Bound Wicks, three bowls   | 0.17 → 0.14 | 0.12 → 0.09 |

Bound Wicks binds three bowls in the last chapter when none is lit. This fight
once cast it with one lit, so its first numbers were for two.

### Their time

Milliseconds a frame in this same fight, four raiders, today's bodies, **today →
new** (`scripts/boss-skills/frame-time.ts`). Two runs of the same drawing differ
by up to about 5%; what is over that is in bold.

| Attack                   | High, median          | High, slowest 5%       | Medium, median         | Medium, slowest 5%    | Low, median        | Low, slowest 5%       |
| ------------------------ | --------------------- | ---------------------- | ---------------------- | --------------------- | ------------------ | --------------------- |
| Ground Slam ★            | 18.7 → 19.3 (+3%)     | 24.1 → 24.5 (+2%)      | 19.0 → 18.6 (−2%)      | 25.7 → 25.1 (−2%)     | 24.4 → 24.3 (−0%)  | 30.4 → 31.7 (+4%)     |
| Twin Slam                | 19.5 → 19.5 (+0%)     | 24.8 → 24.4 (−2%)      | 22.5 → 21.7 (−4%)      | 29.3 → 28.5 (−3%)     | 22.5 → 22.1 (−2%)  | **25.6 → 26.9 (+5%)** |
| Mountain Charge          | 16.5 → 16.4 (−1%)     | 21.4 → 17.7 (−17%)     | 19.0 → 18.4 (−3%)      | 26.4 → 22.3 (−16%)    | 18.4 → 18.4 (+0%)  | 21.2 → 20.9 (−1%)     |
| Avalanche                | 15.9 → 16.3 (+2%)     | 21.4 → 17.6 (−18%)     | 20.3 → 19.2 (−5%)      | 25.3 → 21.6 (−15%)    | 21.3 → 21.2 (−0%)  | 25.2 → 22.9 (−9%)     |
| Dive ★                   | –                     | –                      | –                      | –                     | 14.0 → 14.1 (+1%)  | 15.9 → 16.5 (+4%)     |
| High Tide                | –                     | –                      | –                      | –                     | 26.7 → 25.8 (−3%)  | **32.9 → 34.7 (+6%)** |
| Tidal Wave               | –                     | –                      | –                      | –                     | 19.8 → 18.9 (−4%)  | 25.0 → 24.2 (−3%)     |
| Undertow                 | –                     | –                      | –                      | –                     | 21.7 → 19.4 (−11%) | 25.7 → 21.7 (−16%)    |
| Bubble Barrage           | 19.9 → 19.9 (+0%)     | 23.5 → 24.0 (+2%)      | 24.5 → 24.7 (+1%)      | 29.3 → 28.6 (−2%)     | 19.8 → 18.8 (−5%)  | 25.0 → 24.3 (−3%)     |
| Breaker Wall             | 22.2 → 22.7 (+2%)     | 26.5 → 26.5 (+0%)      | 25.9 → 26.2 (+1%)      | 30.8 → 31.2 (+1%)     | 20.5 → 21.1 (+3%)  | 25.0 → 24.0 (−4%)     |
| Mirror Split ★           | –                     | –                      | –                      | –                     | 18.0 → 17.9 (−1%)  | 20.3 → 19.9 (−2%)     |
| Grasping Hands           | 18.7 → 19.3 (+3%)     | 28.6 → 22.7 (−21%)     | 22.1 → 23.1 (+4%)      | 36.3 → 28.0 (−23%)    | 18.4 → 19.3 (+5%)  | 27.2 → 24.4 (−10%)    |
| Nightmare Pulse          | –                     | –                      | –                      | –                     | 34.7 → 34.8 (+0%)  | **40.1 → 42.5 (+6%)** |
| Nightfall                | 31.0 → 32.2 (+4%)     | 35.9 → 37.7 (+5%)      | 28.9 → 30.3 (+5%)      | **36.4 → 38.4 (+6%)** | 27.5 → 28.5 (+4%)  | **31.8 → 34.3 (+8%)** |
| Shade Pounce             | 32.7 → 29.2 (−11%)    | 35.1 → 31.2 (−11%)     | 38.6 → 34.5 (−11%)     | 45.3 → 40.3 (−11%)    | 31.5 → 29.8 (−5%)  | 35.2 → 35.9 (+2%)     |
| Mirror Charge            | 17.6 → 18.2 (+3%)     | 21.9 → 22.8 (+4%)      | 17.4 → 17.9 (+3%)      | 21.5 → 22.0 (+2%)     | 17.9 → 18.2 (+2%)  | 20.7 → 20.7 (+0%)     |
| Heat Mark                | **17.5 → 19.0 (+9%)** | 20.2 → 21.0 (+4%)      | **17.0 → 19.4 (+14%)** | 21.9 → 22.5 (+3%)     | 16.7 → 17.5 (+5%)  | **19.2 → 20.5 (+7%)** |
| Flame Ring ★             | 18.4 → 19.4 (+5%)     | **21.1 → 23.3 (+10%)** | –                      | –                     | 15.5 → 15.7 (+1%)  | 18.2 → 18.7 (+3%)     |
| Closing ring             | 13.8 → 13.7 (−1%)     | 14.3 → 14.3 (+0%)      | –                      | –                     | 12.8 → 12.6 (−2%)  | 13.6 → 12.8 (−6%)     |
| Bound Wicks, three bowls | 19.3 → 20.2 (+5%)     | **21.5 → 22.9 (+6%)**  | 18.4 → 19.2 (+4%)      | 21.0 → 21.3 (+1%)     | 18.0 → 18.6 (+3%)  | 20.2 → 20.3 (+0%)     |

Ground Slam was timed three times at High: the median +3%, −2% and −7%, the
slowest frames +2%, −2% and +4%, so no slower than today's.

Mirror Charge, Heat Mark, Flame Ring and the closing ring are from 23 and 24
Dec, after they were made lighter. Heat Mark's slowest frames at High were timed
twice on the same drawing: +21% and +4%; the table has the second.
The rows of Twin Slam and Nightfall are from before they were made lighter.

**One raider**, the four that were heaviest on the new bodies (ms a frame on
average, today → new). "Attacks alone" is
on today's bodies; the last column is Bosses 2.0's timing of bodies and attacks
together (`docs/bosses-2-0-cost.md` on its branch), before → after this work
where it was timed before:

| Attack     | Level | Attacks alone, three runs | With the new bodies |
| ---------- | ----- | ------------------------- | ------------------- |
| Flame Ring | High  | +5.6%, +6.3%, +5.3%       | +11.6% → +4.0%      |
| Flame Ring | Low   | −0.5%, −1.6%, −0.9%       | −3.2%               |
| Twin Slam  | High  | +1.9%, +2.4%, +2.3%       | +7.3% → +1.3%       |
| Twin Slam  | Low   | –                         | −4.0%               |
| Dream Tide | High  | +8.9%, +9.7%, +8.4%       | +11.3% → +8.0%      |
| Dream Tide | Low   | +4.3%, +5.1%, +5.9%       | +8.1% → +4.9%       |
| Nightfall  | High  | –                         | +5.3%               |
| Nightfall  | Low   | +5.2%, +2.4%, +4.6%       | +7.7% → +4.3%       |

**Still slower than today's, and accepted** (the LEAD, 23 and 24 Dec): Heat Mark's
median at Medium, for its melted wax, and Dream Tide at High. Nightmare Pulse at
Low, High Tide at Low and Bound Wicks at High are over by 6% in their slowest
frames.

What makes a frame slow is mostly the pens: how much floor they paint, and how
many pieces it is cut into. On this machine a triangle costs about 2 µs and a
full screen of flat color about 2.8 ms. A circle's outline has a joint at every
point, and a filled one goes through Phaser's polygon cutter, so flat shapes are
laid as plain triangles (`kit/plain.ts`, `kit/band.ts`). A thin band over a wide
one costs less than two side by side.

Thunder Snore lays the song's wash over the whole court at every level, as the
game did before: without it a new player saw no danger past the storm (24 Dec).
With it, High's dark stays close round the Quiet Zone. As wide as it was, the
two made High 13% slower than version 1 over the whole attack; now it is 9%
(17.7 to 19.3 ms on the cloud machine; 6 to 7% in the warning alone), and 3% at
Low (15.1 to 15.5 ms). High Tide's warning wets the whole floor for the same
reason: nothing measurable at High, 3 to 6% (0.6 to 1.0 ms) at Low for its 1.8
s.

Its dark is one still picture, whose size follows its
Quiet Zone: it counts as flat color in every chapter, however small it is there
(`DARKS`, `scripts/boss-skills/raid-player.ts`).

## Cragmuff

| Attack                | High                      | Medium                    | Low                       | Flat color, High |
| --------------------- | ------------------------- | ------------------------- | ------------------------- | ---------------- |
| Ground Slam ★         | 0.69 / 0.38 → 0.24 / 0.20 | 0.69 / 0.38 → 0.24 / 0.20 | 0.37 / 0.21 → 0.08 / 0.07 | 0.20 → 0.27      |
| Mountain Charge       | 0.46 / 0.24 → 0.10 / 0.06 | 0.46 / 0.24 → 0.10 / 0.06 | 0.25 / 0.13 → 0.05 / 0.03 | 0.14 → 0.13      |
| Rock Volley           | 0.41 / 0.06 → 0.09 / 0.05 | 0.41 / 0.06 → 0.09 / 0.05 | 0.20 / 0.04 → 0.04 / 0.04 | 0.14 → 0.21      |
| Falling Debris        | 0.22 / 0.11 → 0.03 / 0.03 | 0.22 / 0.11 → 0.03 / 0.03 | 0.11 / 0.06 → 0.03 / 0.02 | 0.07 → 0.09      |
| Chasing Eruption      | 0.24 / 0.03 → 0.04 / 0.03 | 0.24 / 0.03 → 0.04 / 0.03 | 0.12 / 0.03 → 0.02 / 0.02 | 0.05 → 0.07      |
| Shared Meteor         | 0.60 / 0.30 → 0.07 / 0.05 | 0.59 / 0.30 → 0.07 / 0.05 | 0.30 / 0.15 → 0.06 / 0.04 | 0.07 → 0.07      |
| New chapter           | 0.62 / 0.05 → 0.10 / 0.07 | 0.62 / 0.06 → 0.10 / 0.07 | 0.31 / 0.05 → 0.04 / 0.03 | 0.03 → 0.10      |
| Beaten                | 0.17 / 0.13 → 0.10 / 0.08 | 0.16 / 0.14 → 0.09 / 0.07 | 0.10 / 0.08 → 0.06 / 0.05 | 0.04 → 0.02      |
| Avalanche (Ascendant) | 0.71 / 0.42 → 0.11 / 0.08 | 0.72 / 0.42 → 0.11 / 0.08 | 0.40 / 0.24 → 0.07 / 0.06 | 0.14 → 0.13      |
| Avalanche, clear lane | 0.18 / 0.15 → 0.09 / 0.07 | 0.17 / 0.15 → 0.09 / 0.07 | 0.10 / 0.09 → 0.07 / 0.06 | –                |
| Closing ring of fire  | 0.06 / 0.05 → 0.03 / 0.03 | 0.06 / 0.05 → 0.03 / 0.03 | 0.06 / 0.04 → 0.01 / 0.01 | –                |
| Twin Slam (Ascendant) | 0.65 / 0.43 → 0.30 / 0.24 | 0.65 / 0.43 → 0.30 / 0.24 | 0.34 / 0.23 → 0.08 / 0.07 | 0.25 → 0.30      |

Today's Rock Volley peak is a single frame: a run that also took pictures
missed it and read 0.13. Its heaviest second, the eruption's and the new
chapter's stay near today's; every other number falls.

With four raiders all casting, the raiders' own skills are most of the
picture (about 2 screens at High), and the bosses' attacks hardly show in it:

| Attack    | High: today → new | Medium: today → new | Low: today → new |
| --------- | ----------------- | ------------------- | ---------------- |
| Volley    | 2.07 → 2.04       | 2.07 → 2.10         | 1.49 → 1.51      |
| Debris    | 2.09 → 2.08       | 2.07 → 2.16         | 1.62 → 1.57      |
| Eruption  | 2.11 → 2.16       | 2.23 → 2.24         | 1.57 → 1.60      |
| Meteor    | 2.45 → 2.10       | 2.45 → 2.15         | 1.81 → 1.64      |
| Avalanche | 2.58 → 2.21       | 2.60 → 2.22         | 1.72 → 1.61      |
| Twin Slam | 2.17 → 2.18       | 2.18 → 2.25         | 1.61 → 1.61      |

## Tidelotl

| Attack                       | High                      | Medium                    | Low                       | Flat color, High |
| ---------------------------- | ------------------------- | ------------------------- | ------------------------- | ---------------- |
| Dive & Surface ★, tail sweep | 0.09 / 0.06 → 0.22 / 0.17 | 0.08 / 0.04 → 0.22 / 0.17 | 0.08 / 0.04 → 0.15 / 0.06 | 0.05 → 0.10      |
| Tidal Wave, high             | 0.03 / 0.02 → 0.16 / 0.16 | 0.03 / 0.02 → 0.16 / 0.16 | 0.02 / 0.01 → 0.10 / 0.10 | 0.13 → 0.02      |
| Tidal Wave, low              | 0.03 / 0.02 → 0.10 / 0.09 | 0.03 / 0.02 → 0.10 / 0.09 | 0.02 / 0.01 → 0.09 / 0.09 | 0.11 → 0.07      |
| Bubble Barrage               | 0.14 / 0.09 → 0.02 / 0.01 | 0.14 / 0.07 → 0.02 / 0.01 | 0.14 / 0.07 → 0.01 / 0.01 | 0.07 → 0.06      |
| High Tide                    | 0.02 / 0.01 → 0.15 / 0.08 | 0.02 / 0.01 → 0.15 / 0.08 | 0.02 / 0.01 → 0.09 / 0.04 | 0.01 → 0.01      |
| Undertow                     | 0.03 / 0.02 → 0.11 / 0.10 | 0.03 / 0.01 → 0.10 / 0.09 | 0.03 / 0.01 → 0.06 / 0.05 | 0.17 → 0.01      |
| Bubble prison                | 0.02 / 0.01 → 0.02 / 0.01 | 0.02 / 0.01 → 0.02 / 0.01 | 0.02 / 0.01 → 0.02 / 0.01 | 0.02 → 0.02      |
| An island sinks              | 0.00 / 0.00 → 0.00 / 0.00 | 0.00 / 0.00 → 0.00 / 0.00 | 0.00 / 0.00 → 0.00 / 0.00 | 0.01 → 0.04      |
| New chapter                  | 0.00 / 0.00 → 0.12 / 0.07 | 0.00 / 0.00 → 0.12 / 0.07 | 0.00 / 0.00 → 0.07 / 0.04 | 0.01 → 0.01      |
| Beaten                       | 0.06 / 0.03 → 0.07 / 0.03 | 0.04 / 0.02 → 0.04 / 0.02 | 0.03 / 0.02 → 0.04 / 0.02 | 0.02 → 0.03      |
| Breaker Wall (Ascendant)     | 0.06 / 0.04 → 0.12 / 0.12 | 0.06 / 0.04 → 0.12 / 0.12 | 0.06 / 0.04 → 0.09 / 0.09 | 0.90 → 0.90      |
| Geyser Line (Ascendant)      | 0.11 / 0.08 → 0.11 / 0.08 | 0.09 / 0.07 → 0.11 / 0.08 | 0.08 / 0.07 → 0.08 / 0.06 | 0.09 → 0.13      |

A wall of water must fill the strip that hits, so these stay over the ordinary
ceiling: the high wave (0.16), and at Low the high wave (0.10), the low wave
(0.09, of which 0.08 is the strip itself) and the Breaker Wall (0.09, of which
0.02 is the boss's own light). High Tide is 0.09 at Low for a moment and
0.04 over its heaviest second. All of it is painted pictures, with no particles.

With four raiders all casting:

| Attack       | High: today → new | Medium: today → new | Low: today → new |
| ------------ | ----------------- | ------------------- | ---------------- |
| Barrage      | 1.99 → 1.98       | 2.07 → 2.08         | 1.45 → 1.47      |
| High Tide    | 2.12 → 2.10       | 2.12 → 2.16         | 1.56 → 1.57      |
| Undertow     | 2.35 → 2.46       | 2.42 → 2.51         | 1.70 → 1.74      |
| Breaker Wall | 2.10 → 2.13       | 2.21 → 2.23         | 1.54 → 1.57      |
| Geyser Line  | 2.13 → 2.18       | 2.10 → 2.18         | 1.58 → 1.59      |

## Inkpurr

| Attack                      | High                      | Medium                    | Low                       | Flat color, High |
| --------------------------- | ------------------------- | ------------------------- | ------------------------- | ---------------- |
| Shadow Lunge                | 0.03 / 0.02 → 0.09 / 0.07 | 0.03 / 0.02 → 0.09 / 0.06 | 0.02 / 0.02 → 0.08 / 0.06 | 0.07 → 0.04      |
| Grasping Hands              | 0.04 / 0.02 → 0.15 / 0.12 | 0.03 / 0.02 → 0.15 / 0.12 | 0.03 / 0.02 → 0.06 / 0.05 | 0.83 → 0.81      |
| Lantern Snuff               | 0.11 / 0.07 → 0.02 / 0.02 | 0.10 / 0.07 → 0.02 / 0.01 | 0.10 / 0.06 → 0.01 / 0.01 | 0.02 → 0.05      |
| Creeping Curse              | 0.07 / 0.04 → 0.04 / 0.03 | 0.07 / 0.04 → 0.04 / 0.03 | 0.07 / 0.04 → 0.03 / 0.03 | 0.05 → 0.07      |
| Mirror Split ★              | 0.07 / 0.04 → 0.18 / 0.15 | 0.07 / 0.04 → 0.20 / 0.16 | 0.07 / 0.04 → 0.13 / 0.11 | 0.02 → 0.02      |
| Nightmare Pulse             | 0.15 / 0.10 → 0.11 / 0.06 | 0.15 / 0.09 → 0.11 / 0.05 | 0.14 / 0.09 → 0.11 / 0.05 | 0.18 → 0.18      |
| New chapter, with its split | 0.00 / 0.00 → 0.21 / 0.17 | 0.00 / 0.00 → 0.21 / 0.17 | 0.00 / 0.00 → 0.14 / 0.12 | 0.02 → 0.01      |
| Beaten                      | 0.06 / 0.03 → 0.10 / 0.08 | 0.04 / 0.02 → 0.09 / 0.07 | 0.03 / 0.02 → 0.07 / 0.06 | 0.02 → 0.02      |
| Nightfall (Ascendant)       | 0.02 / 0.02 → 0.09 / 0.08 | 0.02 / 0.02 → 0.09 / 0.08 | 0.02 / 0.02 → 0.06 / 0.05 | 1.41 → 1.12      |
| Shade Pounce (Ascendant)    | 0.00 / 0.00 → 0.06 / 0.04 | 0.00 / 0.00 → 0.06 / 0.04 | 0.00 / 0.00 → 0.06 / 0.03 | 0.17 → 0.20      |

A new chapter opens with a Mirror Split, so it is held to the signature's
ceiling. Grasping Hands strikes 1.2 times as large at High and Medium and keeps
its size at Low.

With four raiders all casting (Nightfall and the split a little before they
were last made lighter):

| Attack          | High: today → new | Medium: today → new | Low: today → new |
| --------------- | ----------------- | ------------------- | ---------------- |
| Grasping Hands  | 2.24 → 2.15       | 2.21 → 2.34         | 1.61 → 1.65      |
| Lantern Snuff   | 2.00 → 2.05       | 2.24 → 2.24         | 1.60 → 1.63      |
| Creeping Curse  | 2.04 → 2.05       | 2.11 → 2.14         | 1.54 → 1.48      |
| Mirror Split ★  | 2.38 → 2.36       | 2.54 → 2.47         | 1.71 → 1.68      |
| Nightmare Pulse | 1.94 → 2.00       | 2.02 → 2.10         | 1.58 → 1.62      |
| Nightfall       | 2.29 → 2.16       | 2.23 → 2.31         | 1.68 → 1.65      |
| Shade Pounce    | 2.46 → 2.43       | 2.51 → 2.50         | 1.80 → 1.77      |

## Snoozaku

| Attack                 | High                      | Medium                    | Low                       | Flat color, High |
| ---------------------- | ------------------------- | ------------------------- | ------------------------- | ---------------- |
| Lullaby                | 0.01 / 0.00 → 0.04 / 0.04 | 0.01 / 0.00 → 0.04 / 0.04 | 0.01 / 0.00 → 0.02 / 0.02 | 0.01 → 0.22      |
| Trunk Slam             | 0.07 / 0.04 → 0.02 / 0.01 | 0.07 / 0.04 → 0.02 / 0.01 | 0.05 / 0.03 → 0.01 / 0.01 | 0.08 → 0.11      |
| Dream Bubbles          | 0.02 / 0.01 → 0.01 / 0.01 | 0.02 / 0.01 → 0.01 / 0.01 | 0.02 / 0.01 → 0.01 / 0.01 | 0.01 → 0.00      |
| Falling Stars          | 0.11 / 0.09 → 0.15 / 0.07 | 0.11 / 0.09 → 0.15 / 0.07 | 0.11 / 0.09 → 0.08 / 0.04 | 0.09 → 0.15      |
| Thunder Snore ★        | 0.10 / 0.01 → 0.26 / 0.23 | 0.10 / 0.01 → 0.26 / 0.23 | 0.10 / 0.01 → 0.12 / 0.11 | 0.06 → 1.01      |
| Dream solved           | 0.01 / 0.00 → 0.05 / 0.02 | 0.01 / 0.00 → 0.05 / 0.02 | 0.01 / 0.00 → 0.03 / 0.01 | 0.01 → 0.01      |
| Nightmare              | 0.08 / 0.04 → 0.11 / 0.04 | 0.08 / 0.04 → 0.11 / 0.04 | 0.08 / 0.04 → 0.07 / 0.02 | 0.01 → 0.04      |
| New chapter            | 0.01 / 0.01 → 0.14 / 0.08 | 0.01 / 0.01 → 0.14 / 0.08 | 0.01 / 0.01 → 0.07 / 0.04 | 0.02 → 0.01      |
| Beaten                 | 0.08 / 0.06 → 0.07 / 0.06 | 0.07 / 0.05 → 0.06 / 0.05 | 0.06 / 0.05 → 0.05 / 0.04 | 0.02 → 0.02      |
| Dream Tide (Ascendant) | 0.00 / 0.00 → 0.20 / 0.13 | 0.00 / 0.00 → 0.25 / 0.17 | 0.00 / 0.00 → 0.13 / 0.11 | 0.94 → 0.89      |

Thunder Snore is the signature: 0.30 at High and Medium and 0.15 at Low are its
ceilings. Its dark is one still picture over the court (High and Medium; none at
Low). A new chapter has nothing to be compared with today. Falling Stars is at
the 0.15 of the other attacks for the moment it lands.

**Dream Tide is an exception to the 0.15 and 0.08 of an ordinary attack** (the
LEAD, 23 Dec), held to what it first measured: 0.26 at High, 0.25 at Medium and
0.14 at Low. Without its second row of billows it is at 0.20 at High and 0.13 at
Low. Its cover is its front: a picture a billow, all the way round the court,
where today's has shapes that no column counted, and its flat color goes down
(0.94 → 0.89). The condition is its time
(`scripts/boss-skills/frame-time.ts`, today's body, ms a frame, **today → new**,
before that; one raider's time since is under "Their time"):

| Dream Tide                              | On average  | Heaviest second |
| --------------------------------------- | ----------- | --------------- |
| One raider, Low                         | 14.3 → 15.2 | 16.0 → 16.3     |
| One raider, High                        | 15.5 → 17.2 | 17.4 → 18.5     |
| Four raiders, Low, the storm's seconds  | 53.0 → 53.2 | 55.3 → 55.5     |
| The same, an earlier run                | 54.5 → 55.2 | 57.8 → 60.3     |
| Four raiders, High, the storm's seconds | 69.5 → 73.8 | 71.5 → 75.8     |

Four raiders cast all the time in that recording, far more than in
a fight: most of those 53 ms are their own skills, today as after.
`boss-effect-budget.spec.ts` holds it to these limits.

The Lullaby's stave is as wide as what hits: the server hits from 22 px inside
each ring to 22 px outside of it (`SOMNARA.lullaby.width`, `raid-somnara.ts`),
and the dark band under the lines is that wide.

## Storm Twins

| Attack                    | High                      | Medium                    | Low                       | Flat color, High |
| ------------------------- | ------------------------- | ------------------------- | ------------------------- | ---------------- |
| Link Beam ★               | 0.03 / 0.02 → 0.09 / 0.04 | 0.03 / 0.02 → 0.09 / 0.04 | 0.03 / 0.02 → 0.02 / 0.02 | 0.04 → 0.02      |
| Twin Rush                 | 0.06 / 0.04 → 0.03 / 0.02 | 0.06 / 0.04 → 0.03 / 0.02 | 0.06 / 0.04 → 0.03 / 0.02 | 0.10 → 0.09      |
| Chain Lightning           | 0.11 / 0.07 → 0.03 / 0.02 | 0.11 / 0.07 → 0.03 / 0.02 | 0.11 / 0.07 → 0.03 / 0.02 | 0.11 → 0.10      |
| Static Field              | 0.10 / 0.06 → 0.08 / 0.07 | 0.10 / 0.06 → 0.08 / 0.07 | 0.10 / 0.06 → 0.08 / 0.07 | 0.07 → 0.10      |
| Thunderclap               | 0.10 / 0.07 → 0.09 / 0.09 | 0.10 / 0.07 → 0.09 / 0.09 | 0.10 / 0.07 → 0.09 / 0.08 | 0.10 → 0.22      |
| Polarity                  | 0.00 / 0.00 → 0.01 / 0.01 | 0.00 / 0.00 → 0.01 / 0.01 | 0.00 / 0.00 → 0.01 / 0.01 | 0.01 → 0.01      |
| New chapter               | 0.01 / 0.01 → 0.02 / 0.02 | 0.01 / 0.01 → 0.02 / 0.02 | 0.01 / 0.01 → 0.02 / 0.02 | 0.02 → 0.02      |
| One twin falls            | 0.00 / 0.00 → 0.01 / 0.01 | 0.00 / 0.00 → 0.01 / 0.01 | 0.00 / 0.00 → 0.00 / 0.00 | 0.01 → 0.01      |
| Beaten                    | 0.00 / 0.00 → 0.01 / 0.01 | 0.00 / 0.00 → 0.01 / 0.01 | 0.00 / 0.00 → 0.01 / 0.01 | 0.01 → 0.01      |
| Mirror Charge (Ascendant) | 0.20 / 0.16 → 0.17 / 0.08 | 0.20 / 0.16 → 0.17 / 0.08 | 0.20 / 0.16 → 0.06 / 0.06 | 0.19 → 0.34      |
| Short Circuit (Ascendant) | 0.03 / 0.03 → 0.04 / 0.04 | 0.03 / 0.03 → 0.04 / 0.04 | 0.03 / 0.03 → 0.04 / 0.04 | 0.03 → 0.03      |

Link Beam is the most over today's number, on High and Medium: it is the
signature, and the whip, its crack and the light that runs along the rope are
the extra. Low has none of them. The others over
today's are so by 0.02 at most. Mirror Charge's peak is Overload's burst.

At Low every attack is under today's number, or under 0.08 where today is.
Most of Thunderclap's number is the Static Field cast before it, whose filings
still lie there (0.07 of cover and 0.06 of flat color before the clap is even
announced); the clap itself adds about 0.02. Mirror Charge's flat color is
today's until it bursts: 0.34 for one frame, as the strike comes over the last
of the warning, then 0.20.
Four raiders inside the attacks add nothing to
these numbers.

## Prismell

| Attack                   | High                      | Medium                    | Low                       | Flat color, High |
| ------------------------ | ------------------------- | ------------------------- | ------------------------- | ---------------- |
| Prism Lance              | 0.04 / 0.02 → 0.02 / 0.02 | 0.04 / 0.02 → 0.02 / 0.02 | 0.04 / 0.02 → 0.02 / 0.02 | 0.13 → 0.11      |
| Refraction               | 0.07 / 0.04 → 0.02 / 0.02 | 0.07 / 0.04 → 0.02 / 0.02 | 0.06 / 0.04 → 0.02 / 0.02 | 0.18 → 0.14      |
| Fan Display              | 0.15 / 0.10 → 0.05 / 0.05 | 0.15 / 0.10 → 0.05 / 0.05 | 0.15 / 0.10 → 0.05 / 0.05 | 0.75 → 0.83      |
| Glare                    | 0.17 / 0.10 → 0.03 / 0.02 | 0.17 / 0.10 → 0.03 / 0.02 | 0.17 / 0.10 → 0.03 / 0.02 | 0.04 → 0.05      |
| Halo Crush               | 0.10 / 0.07 → 0.03 / 0.02 | 0.10 / 0.07 → 0.03 / 0.02 | 0.10 / 0.07 → 0.02 / 0.02 | 0.06 → 0.10      |
| Light Relay ★            | 0.00 / 0.00 → 0.21 / 0.15 | 0.00 / 0.00 → 0.21 / 0.15 | 0.00 / 0.00 → 0.07 / 0.06 | 0.01 → 0.08      |
| New chapter              | 0.01 / 0.01 → 0.02 / 0.02 | 0.01 / 0.01 → 0.02 / 0.02 | 0.01 / 0.01 → 0.02 / 0.01 | 0.02 → 0.08      |
| Beaten                   | 0.07 / 0.04 → 0.08 / 0.06 | 0.04 / 0.03 → 0.05 / 0.04 | 0.04 / 0.02 → 0.04 / 0.03 | 0.02 → 0.02      |
| Eclipse (Ascendant)      | 0.09 / 0.07 → 0.03 / 0.02 | 0.09 / 0.07 → 0.03 / 0.02 | 0.09 / 0.07 → 0.03 / 0.02 | 0.07 → 0.20      |
| Umbral Prism (Ascendant) | 0.03 / 0.02 → 0.02 / 0.02 | 0.03 / 0.02 → 0.02 / 0.02 | 0.03 / 0.02 → 0.02 / 0.02 | 0.02 → 0.02      |
| Cleansed (Ascendant)     | 0.01 / 0.01 → 0.22 / 0.16 | 0.01 / 0.01 → 0.22 / 0.16 | 0.01 / 0.01 → 0.08 / 0.06 | 0.02 → 0.07      |

Every hit costs less than today's, at every level: its beams, facets and shards
are flat, lit shapes, where today's are glow. The Light Relay is the signature,
and today it has next to nothing: the heart opens, and a rainbow stands over the
shell. "Cleansed" is the Ascendant's own relay, with the same rainbow. At Low both
keep the rainbow and the opening shell, and drop the light under it.

With four raiders all casting (cover at its highest):

| Attack        | High: today → new | Medium: today → new | Low: today → new |
| ------------- | ----------------- | ------------------- | ---------------- |
| Prism Lance   | 0.90 → 0.93       | 0.78 → 0.78         | 0.67 → 0.67      |
| Refraction    | 0.66 → 0.64       | 0.56 → 0.57         | 0.49 → 0.49      |
| Fan Display   | 0.95 → 1.00       | 0.92 → 0.96         | 0.78 → 0.81      |
| Halo Crush    | 0.70 → 0.67       | 0.62 → 0.61         | 0.56 → 0.55      |
| Light Relay ★ | 1.11 → 1.03       | –                   | 0.72 → 0.69      |
| Eclipse       | 0.91 → 0.95       | 0.80 → 0.91         | 0.68 → 0.69      |
| Umbral Prism  | 0.75 → 0.75       | 0.69 → 0.67         | 0.59 → 0.56      |

None of the attacks throws particles (today's throw up to 28); "Beaten" keeps
today's own burst. Draw calls: one to two fewer a hit, two more for the relay.

## Lumiwick

| Attack                    | High                      | Medium                    | Low                       | Flat color, High |
| ------------------------- | ------------------------- | ------------------------- | ------------------------- | ---------------- |
| Dive Bomb                 | 0.07 / 0.05 → 0.08 / 0.07 | 0.04 / 0.03 → 0.08 / 0.07 | 0.03 / 0.02 → 0.08 / 0.06 | 0.03 → 0.02      |
| Ember Rain (Chapter 6)    | 0.03 / 0.02 → 0.03 / 0.02 | 0.03 / 0.02 → 0.03 / 0.02 | 0.01 / 0.01 → 0.02 / 0.02 | 0.11 → 0.11      |
| Hot Gust                  | 0.04 / 0.02 → 0.02 / 0.02 | 0.04 / 0.02 → 0.02 / 0.02 | 0.03 / 0.02 → 0.01 / 0.01 | 0.11 → 0.23      |
| Flame Ring ★              | 0.04 / 0.02 → 0.21 / 0.18 | 0.04 / 0.02 → 0.25 / 0.20 | 0.04 / 0.02 → 0.03 / 0.03 | 0.15 → 0.25      |
| Scorched Earth            | 0.01 / 0.01 → 0.03 / 0.03 | 0.01 / 0.01 → 0.03 / 0.03 | 0.01 / 0.01 → 0.03 / 0.02 | 0.02 → 0.01      |
| Heat Mark                 | 0.08 / 0.05 → 0.12 / 0.09 | 0.06 / 0.04 → 0.12 / 0.09 | 0.05 / 0.03 → 0.07 / 0.06 | 0.18 → 0.39      |
| Braziers (Chapter 6)      | 0.01 / 0.01 → 0.07 / 0.04 | 0.01 / 0.01 → 0.07 / 0.04 | 0.01 / 0.01 → 0.07 / 0.04 | 0.08 → 0.26      |
| New chapter               | 0.02 / 0.02 → 0.06 / 0.05 | 0.02 / 0.02 → 0.06 / 0.05 | 0.02 / 0.02 → 0.05 / 0.05 | 0.02 → 0.02      |
| Beaten                    | 0.07 / 0.05 → 0.07 / 0.06 | 0.06 / 0.04 → 0.06 / 0.06 | 0.05 / 0.04 → 0.05 / 0.04 | 0.02 → 0.02      |
| Snuffing Gale (Ascendant) | 0.02 / 0.02 → 0.05 / 0.05 | 0.02 / 0.02 → 0.05 / 0.05 | 0.02 / 0.02 → 0.05 / 0.05 | 0.09 → 0.17      |
| Bound Wicks (Ascendant)   | 0.07 / 0.07 → 0.14 / 0.09 | 0.07 / 0.07 → 0.14 / 0.09 | 0.07 / 0.07 → 0.08 / 0.08 | 0.09 → 0.16      |

Flame Ring is the signature, and by far the most over today's number. Its flames
and their light shrink as the ring spreads, or it would cover twice as much when
wide. At Low it keeps the ring and small flames only.

Its time is under "Their time", above.

At Low every attack is at 0.08 or under. Dive Bomb and Bound Wicks sit right at
it (0.079 and 0.081): the one for a moment as it lands in its crown, before it
drops to 0.06; the other in its last seconds, where today's is 0.067. Ember Rain
and the braziers are Chapter 6's own drawings, listed so the table is whole.
Heat Mark's flat color is 0.39 for one frame, as the wax of two marks comes over
the last of their warnings, then 0.29. Bound Wicks' peak at High and Medium is
the fire its bowls throw up as they pop; Low has none.

With four raiders all casting:

| Attack       | High: today → new | Low: today → new |
| ------------ | ----------------- | ---------------- |
| Flame Ring ★ | 0.89 → 1.05       | 0.68 → 0.72      |

### With the painted fire

The tables above are from before Lumiwick's flames were painted
([skill-fire.md](../skill-fire.md), 26 Dec). The same recordings drawn both
ways, **before → painted**, peak / one-second average:

| Fight                              | High                      | Low                       |
| ---------------------------------- | ------------------------- | ------------------------- |
| Flame Ring ★, one raider           | 0.21 / 0.17 → 0.17 / 0.14 | 0.03 / 0.03 → 0.05 / 0.04 |
| Heat Mark, one raider              | 0.09 / 0.07 → 0.09 / 0.07 | 0.05 / 0.04 → 0.05 / 0.04 |
| Flame Ring ★, four raiders casting | 0.52 / 0.49 → 0.98 / 0.91 | 0.33 / 0.31 → 0.74 / 0.70 |

The last row is mostly the raiders' own fire: Pyranda and Cindrake cast in it,
and their flames went from flat color, which these columns leave out, to
pictures, which they count. Flat color fell from 2.19 to 1.93 at High and from
2.00 to 1.78 at Low; all of it together rose from 2.69 to 2.85 (+6%) and from
2.31 to 2.44 (+5%). Medium is as High. The braziers and a new chapter cost what
they did.

## First to try on a real phone

Frame times above come from the cloud machine; none of this has run on a real
phone. Try these first, on a mid-range phone for High and a weak one for Low
(`?perf=1` shows the frame rate), ms a frame over the whole attack:

| Boss               | Attack          | Level | Version 1 | New  | Why                               |
| ------------------ | --------------- | ----- | --------- | ---- | --------------------------------- |
| Snoozaku           | Thunder Snore   | High  | 17.7      | 19.3 | 9% over, accepted with its clouds |
| Lumiwick           | Heat Mark       | High  | 14.2      | 15.6 | 10% over, the largest share       |
| Lumiwick           | Flame Ring      | High  | 14.7      | 15.9 | heaviest second 17.2 → 19.8       |
| Storm Twins        | Thunderclap     | High  | 17.4      | 18.7 | 1.3 ms over                       |
| Tidelotl           | High Tide       | Low   | 18.2      | 17.9 | the heaviest second on Low        |
| Snoozaku           | Nightmare Pulse | Low   | 11.1      | 11.3 | on the earlier list               |
| Ascendant Lumiwick | Bound Wicks     | High  | 15.9      | 16.1 | on the earlier list               |
