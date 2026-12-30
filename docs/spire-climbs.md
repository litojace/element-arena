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

`scripts/balance/spire-climb.ts`, one seed a climb, a champion drawn from all of
them, cards picked as a person would (`SPIRE_CLIMB_PICKS`). The human-like bot
decides; Expert and Hard check it ([balance-overhaul.md](balance-overhaul.md)).
[The content guide](spire-content-guide.md) has the commands.

100 climbs give about ±5 points, 40 about ±8. Don't chase a difference smaller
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

## Open

- **The stand-in for a climber who lost the connection** plays at Normal, which
  is now clearly weaker than the later floors ask for. A Hard one would carry
  the party better, but could also climb for somebody who walked away.
