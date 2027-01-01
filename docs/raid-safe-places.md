# Raids: a place that keeps you safe counts your feet

The rules know a raider by the middle of its body. It is drawn standing on its
feet, 21 px lower (`WORLD_ART.fighterFeet`). Coming in from above, a raider
could stand 1 to 20 px inside a safe place and still count as outside.

A place that helps now holds a raider whose middle **or** feet are inside
(`packages/shared/src/raid-safe-place.ts`):

- Crabalot (`tidewyrm`): the islands, in High Tide and against a high wave or
  a Breaker Wall;
- Inkpurr: the pools of moonlight (Nightfall), and light that cleanses;
- Snoozaku: the Quiet Zone, and the pad that stays awake in the Dream Tide;
- Lumiwick: the braziers' rings;
- Storm Twins: the dock that takes a charge away, and the Spire's pad that does
  the same on zone 7's elite floor.

Five of these places have a ring drawn a little outside of their own circle.
What is drawn as safe is safe: while the ring is there, the place holds out to
the outer edge of its line. `SAFE_RING` in the same file has one number a ring,
read by the rules and by the drawing, so the two can't drift apart:

| Ring                                           | Past the place's edge | While it is drawn                |
| ---------------------------------------------- | --------------------- | -------------------------------- |
| Crabalot's gold ring, then the surf            | 12 px                 | High Tide's warning and flood    |
| The ring round the flame a Snuffing Gale is at | 12.5 px               | the gale's warning, that brazier |
| Bound Wicks' gold rings                        | 8 px                  | the wick burns, the bound two    |
| The line round the Storm Twins' dock           | 5 px                  | always (it is the dock)          |
| The cream line round your ring in chapter 6    | 13 px                 | while you hold that ring         |

The Quiet Zone's rim on Low ends at the zone's own edge: nothing is added there.

The app's own checks (the pips over an island, a brazier's shield and "about to
go out" ring, the callouts) use the same rule from the same file.

Areas that hurt are judged by the middle alone, as before. So are the dream's
rune pads, where stepping on the wrong one counts against you, and the lit tiles
of Grasping Hands, whose dark neighbors hurt. Cragmuff and Prismell have no such
place.

A full island (two fit) keeps its slots for raiders whose middle is on it, in
the order they came, as before: that is how the apps count them. One who stands
there by its feet alone gets a slot that is left, never somebody else's.

## What is drawn, and what is safe

Read from the drawing code, and measured from a raider's feet, where a player sees
it stand. The safe ground is the place's circle, out to its ring where it has
one, plus the same circle 21 px lower.

| Place                                | Its edge as drawn | Safe at the feet, above and at the sides | Below    |
| ------------------------------------ | ----------------- | ---------------------------------------- | -------- |
| Crabalot's islands, dry              | R                 | R                                        | R + 21   |
| The same, High Tide's gold ring      | R + 12            | R + 12                                   | R + 33   |
| Inkpurr's moonlight, lantern light   | R                 | R                                        | R + 21   |
| Snoozaku's Quiet Zone                | R                 | R                                        | R + 21   |
| Snoozaku's awake pad                 | R                 | R                                        | R + 21   |
| Lumiwick's braziers                  | R                 | R                                        | R + 21   |
| The same, Snuffing Gale's outer ring | R + 12.5          | R + 12.5                                 | R + 33.5 |
| The same, Bound Wicks' gold ring     | R + 8             | R + 8                                    | R + 29   |
| Storm Twins' dock, the line round it | R + 5             | R + 5                                    | R + 26   |

In these places no ring that marks the place is drawn wider than what is safe any
more (an edge "R" is a thin line on the circle itself, half of its 2 to 4 px to
each side). Lumiwick's two countdowns are clocks, not edges, and still run
outside their gold ring: to R + 20.5 at a Snuffing Gale's flame and R + 16.5 at
Bound Wicks, shrinking as the time runs out. In the flood itself the gold
ring gives way to surf breaking at R + 10, whose loose foam runs on to about
R + 19: that is the water's edge, not a mark to stand on.

An app from before this change judges three things by the middle alone, on the
place's own circle, so near the edge it says too little, never too much: the
pips over an island, the shield and "about to go out" ring at a brazier, and the
callout that says so. It also predicts a Snuffing Gale's push for its own raider
that way: one sheltered by the feet or by the ring alone may see itself start to
slide, and be put back.

## The Spire and the story

The Spire's boss floors play the Ascendant bosses, so they follow all of this.
So does the Polarity pad of zone 7's elite floor, whose ring is its copper lip.

The story's Keeper phases do the same: your landing ring in chapter 6 ("A Place
to Land", `inLandingRing`) and the light of chapter 3's hung lantern ("Lights
On"). The cream line breathes inward only, so its outer edge never moves. Allies
still stand well inside their own rings, by the middle.

What it does to a climb: one human-like climber alone, from a zone's first floor,
boss beaten, %, on the same seeds before and after (1 Jan 2027). Zones 1 and 5
have no such place. Raw data: the branch `claude/boss-skills-2-0-pictures`,
`safe-rings-climbs/`.

| Zone        | 2   | 3   | 4   | 6   | 7   |
| ----------- | --- | --- | --- | --- | --- |
| Climbs each | 108 | 108 | 108 | 648 | 648 |
| Before      | 55  | 53  | 50  | 33  | 32  |
| After       | 54  | 53  | 48  | 40  | 32  |
| Chance, ±   | 5   | 5   | 5   | 2   | 2   |

Zone 6 is now easier than its goal (33). All of it is at the boss: as many climbs
reach Lumiwick as before, and in a lost fight Ember Rain takes 0.15 of a health
bar where it took 0.19.
