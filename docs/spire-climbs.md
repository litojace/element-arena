# How hard a Spire climb is

The Spire's numbers are set from whole climbs, not from single floors: what a
player remembers is whether the climb that started on a zone's first floor got
to the boss, and beat it.

## The goals

| Zone                               | 1   | 2   | 3   | 4   | 5   | 6   | 7   |
| ---------------------------------- | --- | --- | --- | --- | --- | --- | --- |
| Boss beaten in one climb, alone, % | 65  | 60  | 55  | 50  | 40  | 33  | 25  |

- Within 5 points is fine; the order must fall.
- Four climbers do 5 to 15 points better than one, two and three in between, and
  a party never does worse than one alone.
- Floors 1 to 3 are cleared nearly always, by a new account too.
- No champion is under 10%, none but Sunbara over about 75 (see "Open"), and champions who fight close stay within about 20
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
fair fight look unfair. Three times a zone looked like a wall because of it: the
stand-in walked back into a drawn attack, ran to the far side of it, or stepped
into a lane the moment its warning ended, while the boss was still running down
it (`apps/server/src/spire-runners.ts`: it now takes in most runners, as a person
does, and misses some). Read the falls by floor and by champion, not only the average,
and look at what hit them (`scripts/balance/spire-climb-why.ts`).

**Judge a boss by whole climbs.** Fighting the boss alone, over and over, is quick
but flatters: such a test of zone 7 gave everyone the same strong blessings and a
hand with no reaction time, and found half the close fighters' fights won
where their climbs won 18%.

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
   Three can need less than two: from three on, each wave floor has one more wave.
   A lone climber's boss never gets more health to make a zone harder.

**Never turn a zone's first floor or its elite floor** (1, 5, 11, 15 … 61, 65):
the story's stages fight at those numbers (`tests/unit/story-spire-tuning.test.ts`).
Floors 2 to 4 of zone 1 are a new player's first minutes and stay as they are
too.

## Where it stands (30 Dec 2026)

One climb from a zone's first floor to its boss: boss beaten, %. Zone 7 alone is
432 climbs (±2).

| Who climbs                       | 1   | 2   | 3   | 4   | 5   | 6   | 7   |
| -------------------------------- | --- | --- | --- | --- | --- | --- | --- |
| Human-like, alone (108, ±5)      | 69  | 55  | 53  | 50  | 38  | 34  | 33  |
| the same, without Sunbara        | 67  | 52  | 50  | 47  | 34  | 30  | 29  |
| Human-like, two (60 or 120, ±6)  | 68  | 65  | 55  | 59  | 43  | 43  | 44  |
| Human-like, three (60, ±6)       | 78  | 58  | 55  | 52  | 48  | 37  | 40  |
| Human-like, four (60 or 120, ±6) | 73  | 70  | 67  | 77  | 47  | 40  | 42  |
| Hard, alone (54, ±7)             | 65  | 39  | 48  | 56  | 35  | 28  | 26  |
| Expert, alone (54, ±7)           | 81  | 52  | 70  | 50  | 52  | 33  | 28  |

Alone, with the human-like hand:

|                                           | 1       | 2       | 3       | 4       | 5       | 6       | 7       |
| ----------------------------------------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- |
| Gets as far as the boss, %                | 94      | 81      | 87      | 88      | 90      | 97      | 88      |
| Lost to the boss with under 35% left, %   | 63      | 72      | 54      | 51      | 84      | 26      | 23      |
| Boss's health left in the middle loss, %  | 30      | 17      | 30      | 33      | 26      | 51      | 57      |
| Minutes of fighting in a won climb        | 9       | 12      | 9       | 9       | 9       | 9       | 8       |
| Champions who fight close / from range, % | 65 / 72 | 40 / 67 | 48 / 57 | 50 / 50 | 42 / 35 | 35 / 33 | 19 / 38 |

A party's won climb takes 7 to 14 minutes of fighting (four in zone 7: 13 in the
middle, the longest 26), and none of those measured ran out of time. This bot takes a pair's missing half whenever it is offered,
which people won't always do. Raw data: the branch `claude/spire-2-0-rules-data`.

## Open

- **Zone 7, accepted for 2.0.** Some weeks after 2.0, look at real clears
  (aggregates only) and decide then on these four:
  - Alone, the weakest win about one climb in ten (47 to 50 climbs each): Mystowl
    8%, Shadopus 9, Astrabun 12, then Coilemur 14, Auralynx 15.
  - Range does better than close (38 against 19). The boss's beam, chain and clap
    mostly catch those who must stand next to it, so they hit softly alone, and
    the rushes, which run at everyone, carry the difficulty.
  - The middle loss leaves 57% of the boss's health: not a close fight yet.
  - Four climbers take long: 13 minutes of fighting in the middle won climb, 26
    in the longest.
- **Sunbara clears nearly every climb alone, in every zone**: healing outlasts
  what the way up does. Nobody is shut out by it, so it stays for 2.0. Some weeks
  after 2.0, look at real clears by champion (aggregates only) and decide then.
- **Zone 2 favors range** (a gap of 27 points).
- **Four climbers in zone 4** do better than asked (77 here, 66 of 120 with a
  slightly smaller boss: chance is part of it). Look again once real parties have
  played it.
- **Zone 6 is lost with half the boss's health left** in the middle loss: not the
  close fight it should be.
- **The order of the zones holds for the human-like hand only.** Hard finds zone
  4 easier than zones 2 and 3, Expert finds zone 3 easier than zone 2.
- **The stand-in for a climber who lost the connection** plays at Normal, which
  is clearly weaker than the later floors ask for. A Hard one would carry the
  party better, but could also climb for somebody who walked away.
