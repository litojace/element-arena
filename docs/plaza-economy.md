# Plaza rewards (21 Nov 2026, the goal raised 25 Dec)

The owner set the Plaza's daily quests to an even **100 shop coins a day**,
with "Catch 10 fish" at 30; since 25 Dec the goal pays 30 too, so a day is
**115** ("The goal quest", below). This note says how the other 70 were split and
how the Plaza compares with the Lobby's daily missions. Migrations
`20261121180000_plaza_quests_hundred.sql` and
`20261225120000_plaza_goal_thirty.sql`; the amounts live in
`PLAZA_QUESTS` (`packages/shared/src/plaza.ts`), checked against the
database by `tests/integration/plaza-rewards.test.ts`.

## Each quest, by the effort it takes

| Quest                       | What it takes                                                                                                                         |  Before |     Now |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------: | ------: |
| Catch 10 fish               | 10 catches, each a bite (2–6 s) and a fight; about 5 min with misses                                                                  |      25 |  **30** |
| Catch 10 falling orbs       | 10 orbs in one Orb Shower (one minute every 15), against everyone else: up to 15 min of waiting                                       |      15 |  **20** |
| Run 3 laps in a row in 30 s | Three laps in a row over three hurdles each, without leaving the lane, in 30 s all told; a few tries (25 Nov: was one lap under 30 s) |      20 |  **20** |
| Score a goal on the pitch   | A goal past the pitch's bots: a minute or two                                                                                         |      20 |  **15** |
| 15 cheers on the runway     | Stand on the runway (a cheer about every 0.6 s): under 10 s                                                                           |      15 |  **10** |
| Use the Photo Spot          | One tap                                                                                                                               |      10 |   **5** |
| **A day**                   |                                                                                                                                       | **105** | **100** |

(In 21 Nov's numbers: the goal is 30 since 25 Dec.)

The time-gated and skill quests (fish, orbs, lap) went up or stayed; the ones
done in seconds (cheers, photo) went down.

**The lap quest, 25 Nov 2026.** One lap under 30 s was done at a walk:
players' best laps of the week run 4.8–7.8 s (median 6.5 s, 9 players,
`arena_plaza_laps`), and 13 of 20 player-days in the last two weeks finished
it. The owner made it 3 laps in a row in 30 s all told (10 s a lap on
average, about 1.5× a median best lap, so a trip or two still fits), for the
same 20 coins (`PLAZA_LAP_RUN`, migration `20261125060000_plaza_lap_run.sql`).
Any 3 laps in a row count, and the lap timer shows which lap of the run you
are on and the run's time while the quest is still to do. The others stay:
cheers and the Photo Spot already pay the least for the least effort (10 and
5), and fishing (4 of 20 player-days done) and the orbs (10 of 20) are the
hardest already.

**The goal quest, 25 Dec 2026: 15 → 30 coins.** Orb Ball has four bots since
that day, two of them keeping goal, and the owner asked for a little more for
a goal. Still once a day, and nothing for each goal: the pitch is for fun, not
for farming.

- **What it takes:** a goal comes every 23 to 45 s for somebody who is at the
  ball, by how well they shoot (docs/orb-ball.md): with the walk there, one or
  two minutes for a first goal. The same time in a match against people pays
  about 7 to 13 coins (a win is 20 for about 3 minutes), so the goal is now
  worth a detour, once.
- **What it buys:** the 15 more a day are 450 a month: a Common skin (500).
  A Legendary (5,500) is 48 full Plaza days away, 55 before.
- **Who gets it:** anybody who goes to the pitch, new players as well: it asks
  for no level, and either goal counts.
- **Farming:** once a Pacific day an account (`arena_plaza_days.paid`), only
  for a goal the server saw that account score. Coins can't be passed on, so a
  second account earns the first nothing.

## Next to the Lobby

The Lobby's six daily missions pay 40 (easy), 70 (medium) and 120 (hard),
two of each, plus 50 for all six: **510 a day** for roughly an hour of
matches and raids (`MISSION_COINS`, `COINS.allMissionsBonus` in
`packages/shared/src/shop.ts`). A PvP win pays 15.

All six Plaza quests take about 15–25 minutes, most of it waiting for an Orb
Shower and fishing: about **5–8 coins a minute** (4–6 before the goal paid 30), against about **7–8** for
the Lobby's missions. The Plaza pays no more per minute on purpose, so
it stays the place to relax between battles rather than the better way to
earn. "Catch 10 fish" (30 for about 5 minutes) is level with an easy Lobby
mission (40 for 2 matches, 6–10 minutes).

Other Plaza coins, outside the 115:

- **First catch of each fish:** 5 / 10 / 25 / 50 by rarity, once per fish
  (22 fish since 22 Nov: 8 common, 7 uncommon, 5 rare, 2 legendary, so
  40 + 70 + 125 + 100 = **335** in all, once ever; before, 11 fish paid
  175, not the 220 this note used to say).

The wishing fountain (15 a fill, at most 2 fills a day) was taken out on
23 Nov 2026, so a Plaza day pays at most 115, and the Fish book 335 once, spread over
weeks: a given rare fish bites about once in 70 casts and each legendary
about once in 370, by day or by night only, and rarer fish are harder to
land (`PLAZA_FIGHT` in `packages/shared/src/plaza-fight.ts`).

## Gift boxes (23 Nov 2026)

The free daily treats became gift boxes (`PLAZA_GIFT`, migration
`20261123120000_plaza_gifts.sql`). They pay **no coins** themselves:

- **Where they come from:** 3 free a Pacific day, 1 more for each Plaza
  quest done that day (up to 6), and 1 for each Rare or Legendary fish
  caught that day (at most 3). So 3–12 a day.
- **What they do:** a tossed box bursts open and spills 4 orbs (8 for a
  golden box, 1 in 10). Anyone **but the thrower** can catch them, and each
  catch counts as an orb toward "Catch 10 falling orbs", under the orb
  caps (10 per shower or box, 50 a day). So boxes let players help each
  other finish the orbs quest between Orb Showers. They add no coins
  beyond the quest's 20 a day.
- **Abuse:** a second account tossing its boxes to a main can at most fill
  the main's orbs quest (20 coins a day), the same as one Orb Shower.

## Still to check

Whether the Shop's prices fit what players earn (an Epic skin was 3,500, 4,000 since 2.0: about
a week of the Lobby's missions) needs the live numbers: the coins paid and
spent per player per day, by source. That measurement is a separate task.
