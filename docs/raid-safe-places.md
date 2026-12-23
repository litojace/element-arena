# Raids: a place that keeps you safe counts your feet

The rules know a raider by the middle of its body. It is drawn standing on its
feet, 21 px lower (`WORLD_ART.fighterFeet`). Coming in from above, a raider
could stand 1 to 20 px inside a safe place and still count as outside.

A place that helps now holds a raider whose middle **or** feet are inside
(`packages/shared/src/raid-safe-place.ts`):

- Tidelotl: the islands in High Tide, and who was on one first;
- Inkpurr: the pools of moonlight (Nightfall), and light that cleanses;
- Snoozaku: the Quiet Zone, and the pad that stays awake in the Dream Tide;
- Lumiwick: the braziers' rings;
- Storm Twins: the pad that takes a charge away.

Areas that hurt are judged by the middle alone, as before. So are the dream's
rune pads, where stepping on the wrong one counts against you, and the lit tiles
of Grasping Hands, whose dark neighbors hurt. Cragmuff and Prismell have no such
place.

A full island (two fit) keeps its slots for raiders whose middle is on it, in
the order they came, as before: that is how the apps count them. One who stands
there by its feet alone gets a slot that is left, never somebody else's.

## What the 1.0 and 1.1 apps draw, and what is safe

Only the server changed, so both apps draw every place as they do today. What
follows is read from main's drawing code (not from the shipped builds), and
measured from a raider's feet, where a player sees it stand. The
safe ground is now the place's own circle, plus the same circle 21 px lower.

| Place                                   | Its edge as drawn | Safe at the feet, above and at the sides | Below  |
| --------------------------------------- | ----------------- | ---------------------------------------- | ------ |
| Tidelotl's islands, dry                 | R                 | R                                        | R + 21 |
| The same, High Tide's gold ring         | **R + 10**        | R                                        | R + 21 |
| Inkpurr's moonlight, lantern light      | R                 | R                                        | R + 21 |
| Snoozaku's Quiet Zone                   | R                 | R                                        | R + 21 |
| Snoozaku's awake pad                    | R                 | R                                        | R + 21 |
| Lumiwick's braziers                     | R                 | R                                        | R + 21 |
| The same, Snuffing Gale's outer ring    | **R + 10**        | R                                        | R + 21 |
| The same, Bound Wicks' gold ring        | **R + 6**         | R                                        | R + 21 |
| Storm Twins' pad, the bezel's outer lip | **R + 5**         | R                                        | R + 21 |

**Four marks are drawn a little outside of what is safe** above the place and at
its sides, by 5 to 10 px. They are today's drawings, and the gap was wider
before: feet had to be 21 px inside the circle from above.

The apps also judge three things by the middle alone, so with only the feet in
they say too little, never too much: the pips over an island, the shield and
"about to go out" ring at a brazier, and the cue that says so.

## Win rates

`scripts/balance/raid-sim.ts`, 60 raids a cell with the same seeds, Peril 3,
main → this change. Raids have no Expert or human-like bot (those play duels):
the three columns are stand-ins that react after 0.5, 0.35 and 0.15 s.

| Boss                  | Solo 0.5 s | Solo 0.35 s | Solo 0.15 s | Pair 0.5 s | Pair 0.35 s | Pair 0.15 s |
| --------------------- | ---------- | ----------- | ----------- | ---------- | ----------- | ----------- |
| Tidelotl              | 73% → 72%  | 87% → 83%   | 85% → 85%   | 83% → 85%  | 95% → 100%  | 87% → 95%   |
| Ascendant Tidelotl    | 32% → 25%  | 28% → 32%   | 30% → 28%   | 38% → 37%  | 33% → 35%   | 38% → 33%   |
| Inkpurr               | 77% → 77%  | 68% → 73%   | 68% → 67%   | 92% → 92%  | 88% → 90%   | 93% → 92%   |
| Ascendant Inkpurr     | 40% → 43%  | 33% → 33%   | 28% → 28%   | 58% → 62%  | 68% → 67%   | 58% → 60%   |
| Snoozaku              | 93% → 95%  | 85% → 85%   | 82% → 82%   | 87% → 87%  | 88% → 88%   | 87% → 87%   |
| Ascendant Snoozaku    | 27% → 27%  | 18% → 20%   | 25% → 25%   | 45% → 47%  | 38% → 40%   | 40% → 38%   |
| Lumiwick              | 70% → 72%  | 62% → 62%   | 67% → 73%   | 87% → 90%  | 90% → 95%   | 87% → 88%   |
| Ascendant Lumiwick    | 10% → 18%  | 18% → 15%   | 15% → 15%   | 45% → 50%  | 28% → 38%   | 42% → 50%   |
| Storm Twins           | 10% → 10%  | 17% → 17%   | 12% → 12%   | 55% → 52%  | 50% → 50%   | 60% → 60%   |
| Ascendant Storm Twins | 10% → 8%   | 7% → 7%     | 12% → 15%   | 18% → 18%  | 28% → 25%   | 27% → 28%   |

Ascendant Lumiwick in pairs looked easier (45, 28 and 42% → 50, 38 and 50%), so
it was run again with 240 other raids a cell: 41.5% → 41.4% of 720.

All together: solo 773 → 782 wins of 1,800, pairs 1,101 → 1,127 of 1,800. One
cell moves by about 6 points either way by chance alone, so no boss gets
measurably easier. Measured before a full island kept its slots
for raiders whose middle is on it, which can't matter to one or two raiders.
Stand-ins walk to the middle of a safe place; people, who
stop at its edge, gain more fairness than this shows.
