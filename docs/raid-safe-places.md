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

Four of these places have a ring drawn a little outside of their own circle.
What is drawn as safe is safe: while the ring is there, the place holds out to
the outer edge of its line. `SAFE_RING` in the same file has one number a ring,
read by the rules and by the drawing, so the two can't drift apart:

| Ring                                           | Past the place's edge | While it is drawn                |
| ---------------------------------------------- | --------------------- | -------------------------------- |
| Tidelotl's gold ring, then the surf            | 12 px                 | High Tide's warning and flood    |
| The ring round the flame a Snuffing Gale is at | 12.5 px               | the gale's warning, that brazier |
| Bound Wicks' gold rings                        | 8 px                  | the wick burns, the bound two    |
| The bezel of the Storm Twins' pad              | 5 px                  | always (it is the pad)           |

The app's own checks (the pips over an island, a brazier's shield and "about to
go out" ring, the callouts) use the same rule from the same file.

Areas that hurt are judged by the middle alone, as before. So are the dream's
rune pads, where stepping on the wrong one counts against you, and the lit tiles
of Grasping Hands, whose dark neighbors hurt. Cragmuff and Prismell have no such
place.

A full island (two fit) keeps its slots for raiders whose middle is on it, in
the order they came, as before: that is how the apps count them. One who stands
there by its feet alone gets a slot that is left, never somebody else's.

## What the 1.0 and 1.1 apps draw, and what is safe

Both apps keep drawing every place as they do today; the server decides what is
safe, so they gain this too. What follows is read from main's drawing code (not
from the shipped builds), and measured from a raider's feet, where a player sees
it stand. The safe ground is the place's circle, out to its ring where it has
one, plus the same circle 21 px lower.

| Place                                 | Its edge as drawn | Safe at the feet, above and at the sides | Below    |
| ------------------------------------- | ----------------- | ---------------------------------------- | -------- |
| Tidelotl's islands, dry               | R                 | R                                        | R + 21   |
| The same, High Tide's gold ring       | R + 12            | R + 12                                   | R + 33   |
| Inkpurr's moonlight, lantern light    | R                 | R                                        | R + 21   |
| Snoozaku's Quiet Zone                 | R                 | R                                        | R + 21   |
| Snoozaku's awake pad                  | R                 | R                                        | R + 21   |
| Lumiwick's braziers                   | R                 | R                                        | R + 21   |
| The same, Snuffing Gale's outer ring  | R + 12.5          | R + 12.5                                 | R + 33.5 |
| The same, Bound Wicks' gold ring      | R + 8             | R + 8                                    | R + 29   |
| Storm Twins' pad, the bezel's own lip | R + 5             | R + 5                                    | R + 26   |

No ring is drawn wider than what is safe any more. In the flood itself the gold
ring gives way to surf breaking at R + 10, whose loose foam runs on to about
R + 19: that is the water's edge, not a mark to stand on.

An app from before this change judges three things by the middle alone, on the
place's own circle, so near the edge it says too little, never too much: the
pips over an island, the shield and "about to go out" ring at a brazier, and the
callout that says so. It also predicts a Snuffing Gale's push for its own raider
that way: one sheltered by the feet or by the ring alone may see itself start to
slide, and be put back.

## Win rates

`scripts/balance/raid-sim.ts`, Peril 3, the same seeds both ways, main → this
change. Raids have no Expert or human-like bot (those play duels): three
stand-ins react after 0.5, 0.35 and 0.15 s, a third of the raids each.

### The three bosses with a ring round a safe place

With their rings holding as far as their line, 360 raids a cell. The three
that first moved by more than 2 points (marked °) were played again with 720
other raids; both runs are counted together, 1,080 a cell.

| Boss                  | Solo            | Pair            |
| --------------------- | --------------- | --------------- |
| Tidelotl              | 82.6% → 83.9% ° | 92.5% → 90.6%   |
| Ascendant Tidelotl    | 23.6% → 24.4%   | 40.6% → 39.2% ° |
| Lumiwick              | 66.7% → 67.8%   | 91.9% → 90.0%   |
| Ascendant Lumiwick    | 11.9% → 13.2% ° | 39.4% → 37.8%   |
| Storm Twins           | 10.6% → 11.1%   | 56.1% → 56.7%   |
| Ascendant Storm Twins | 6.9% → 8.3%     | 23.6% → 23.6%   |

Every cell is within 2 points. By chance alone one moves by 3 to 4 points either
way with 1,080 raids and by 4 to 7 with 360, so a change of a point or two
could hide in here; a large one could not.

### The other two bosses with a safe place

Standing in it by the feet or the middle, before the rings: 60 raids at each
reaction time, 180 a cell.

| Boss               | Solo          | Pair          |
| ------------------ | ------------- | ------------- |
| Inkpurr            | 71.1% → 72.2% | 91.1% → 91.1% |
| Ascendant Inkpurr  | 33.9% → 35.0% | 61.7% → 62.8% |
| Snoozaku           | 86.7% → 87.2% | 87.2% → 87.2% |
| Ascendant Snoozaku | 23.3% → 23.9% | 41.1% → 41.7% |

Measured before a full island kept its slots for raiders whose middle is on it,
which can't matter to one or two raiders. Stand-ins walk to the middle of a safe
place; people, who stop at its edge, gain more fairness than this shows.
