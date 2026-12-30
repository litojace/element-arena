# How hard a Spire climb is

The Spire's numbers are set from whole climbs, not from single floors: what a
player remembers is whether the climb that started on a zone's first floor got
to the boss, and beat it.

## The goals

| Zone                               | 1   | 2   | 3   | 4   | 5   | 6   | 7   |
| ---------------------------------- | --- | --- | --- | --- | --- | --- | --- |
| Boss beaten in one climb, alone, % | 65  | 60  | 55  | 50  | 40  | 33  | 25  |

- Within 5 points is fine; the order must fall.
- Two climbers do 5 to 10 points better than one, four 10 to 20 better, at most
  about 85 in zone 1, and a party never does worse than one alone.
- Floors 1 to 3 are cleared nearly always, by a new account too.
- No champion is under 10%, and champions who fight close stay within about 20
  points of those who fight from range. A wider gap means looking for what gives
  them no fair answer.
- Half of the climbs lost to a boss end with less than about 35% of its health
  left.
- An ordinary blessing is worth about 2 to 10 points of a climb, a golden one
  with the pair it brings about 10 to 16: a choice, never one right answer.
  (Leeching Strikes left for that reason: +19 points, and still +10 with a third
  of its numbers.)

## How it is measured

`scripts/balance/spire-climb.ts`, one seed a climb, every
champion equally often (`climb-teams.ts`), cards picked as a person would
(`SPIRE_CLIMB_PICKS`). The human-like bot
decides; Expert and Hard check it ([balance-overhaul.md](balance-overhaul.md)).
[The content guide](spire-content-guide.md) has the commands.

108 climbs (every champion six times) give about ±5 points, 36 about ±8. Don't chase a difference smaller
than that: play more climbs.

**Check the hand before the boss.** A bot that plays badly in one way makes a
fair fight look unfair. Twice a zone looked like a wall for close-range
champions because the stand-in walked back into a drawn attack, or ran to the
far side of it. Read the falls by floor and by champion, not only the average,
and look at what hit them (`scripts/balance/spire-climb-why.ts`).

## Which number to turn

1. **What has no fair answer, first.** Two of Snoozaku's Lullaby rings reaching
   one climber within a jump's rest, or a Thunderclap that claps at nobody while
   a climber stands off: mend the attack.
2. **The boss's pace and its attacks alone** (`cadence`, `aloneHits` in
   `packages/shared/src/raid-ascendant.ts`). No ordinary hit may take more than
   60% of the frailest champion's health.
3. **A single floor's `power`** (`SPIRE_TUNING`). A champion's worth per point
   differs widely, so a floor's number needn't be above the last one's; playing
   it decides.
4. **A party's boss** (`SPIRE_BOSS_PARTY`), last, once climbing alone is right.
   A lone climber's boss never gets more health to make a zone harder.

**Never turn a zone's first floor or its elite floor** (1, 5, 11, 15 … 61, 65):
the story's stages fight at those numbers (`tests/unit/story-spire-tuning.test.ts`).
Floors 2 to 4 of zone 1 are a new player's first minutes and stay as they are
too.

## Where it stands (30 Dec 2026)

One climb from a zone's first floor to its boss: boss beaten, %, before →
after the golden blessings and the bosses' mends.

| Who climbs                  | 1       | 2       | 3       | 4       | 5       | 6      | 7       |
| --------------------------- | ------- | ------- | ------- | ------- | ------- | ------ | ------- |
| Human-like, alone (108, ±5) | 45 → 65 | 42 → 55 | 50 → 53 | 28 → 41 | 10 → 38 | 5 → 33 | 21 → 28 |
| Human-like, two (60, ±6)    | 52 → 73 | 65 → 70 | 73 → 65 | 43 → 47 | 15 → 43 | 3 → 43 | 55 → 33 |
| Human-like, four (60, ±6)   | 67 → 87 | 88 → 80 | 82 → 75 | 53 → 72 | 42 → 60 | 8 → 65 | 82 → 55 |
| Hard, alone (54, ±7)        | 38 → 52 | 42 → 39 | 52 → 48 | 28 → 61 | 8 → 35  | 7 → 30 | 28 → 33 |
| Expert, alone (54, ±7)      | 48 → 48 | 52 → 52 | 63 → 70 | 30 → 50 | 10 → 52 | 3 → 33 | 42 → 43 |
| Hard, two (27, ±10)         | 56      | 63      | 56      | 52      | 37      | 44     | 37      |
| Hard, four (27, ±10)        | 85      | 63      | 78      | 74      | 48      | 56     | 67      |
| Expert, two (27, ±10)       | 67      | 74      | 63      | 63      | 30      | 33     | 37      |
| Expert, four (27, ±10)      | 74      | 63      | 78      | 78      | 52      | 74     | 63      |

Hard's and Expert's parties were measured after the changes only.

Alone, with the human-like hand:

|                                           | 1       | 2       | 3       | 4       | 5       | 6       | 7       |
| ----------------------------------------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- |
| Gets as far as the boss, %                | 87 → 94 | 90 → 81 | 91 → 87 | 70 → 82 | 76 → 90 | 83 → 97 | 61 → 65 |
| Lost to the boss with under 35% left, %   | 58 → 45 | 77 → 72 | 70 → 54 | 50 → 53 | 51 → 84 | 12 → 33 | 7 → 32  |
| Boss's health left in the middle loss, %  | 32 → 40 | 19 → 17 | 28 → 30 | 36 → 32 | 34 → 26 | 67 → 53 | 54 → 48 |
| Minutes of fighting in a won climb        | 10 → 9  | 12 → 12 | 9 → 9   | 10 → 10 | 11 → 9  | 11 → 9  | 9 → 9   |
| Champions who fight close / from range, % | 65 / 65 | 40 / 67 | 48 / 57 | 25 / 53 | 42 / 35 | 27 / 38 | 19 / 36 |

Zone 7's last row is from 324 climbs. Everyone who got to a boss held a pair:
this bot takes a pair's missing half whenever it is offered, which people
won't always do. Raw data: the branch `claude/spire-2-0-rules-data`.

## Open

- **Zone 7, four champions under 10%** (18 climbs each): Coilemur, Shadopus and
  Mystowl 6, Astrabun 0. The rest are at 17 to 39, Mossloth 61 and Sunbara 100.
- **Zone 4 is under its goal** (41 here, 47 in the run before, goal 50), and
  close-range champions do worst there and in zone 2 (gaps of 28 and 27).
- **Four climbers do 22 to 32 points better than one**, more than the 10 to 20
  asked for. Turn `SPIRE_BOSS_PARTY` once real parties have played it.
- **Zones 6 and 7 are lost with half the boss's health left** in the middle
  loss: not the close fights they should be.
- **The order of the zones holds for the human-like hand only.** Hard finds zone
  4 the easiest, Expert zone 3.
- **The stand-in for a climber who lost the connection** plays at Normal, which
  is now clearly weaker than the later floors ask for. A Hard one would carry
  the party better, but could also climb for somebody who walked away.
