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
  (52 fish since 26 Dec: 14 common, 18 uncommon, 14 rare, 6 legendary, so
  70 + 180 + 350 + 300 = **900** in all, once ever; the first 22 paid 335
  of it, and the 11 before those 175).
- **A prize with a catch:** at most 60 coins a day, about 20 on a day of 30
  catches ("A prize with a catch" below).

The wishing fountain (15 a fill, at most 2 fills a day) was taken out on
23 Nov 2026, so the Plaza's quests pay at most 115 a day, and the Fish book 900 once, spread over
weeks: a given Rare fish is about one bite in 80 at its hour and a given
Legendary one in 200, some by day or by night only, and rarer fish are harder to
land (`PLAZA_FIGHT` in `packages/shared/src/plaza-fight.ts`).

## Fifty-two fish (26 Dec 2026)

Thirty more fish joined the first 22 (`PLAZA_FISH` in
`packages/shared/src/plaza-fish.ts`; the new ones carry `since: 2`). What
bites is rolled by **rarity first** (`PLAZA_PONDS.full`), then shared equally
by that rarity's fish that bite at that hour, so adding a fish never makes its
rarity bite more:

| Rarity    | Fish | Bites | Each one, by day | Each one, by night |
| --------- | ---: | ----: | ---------------: | -----------------: |
| Common    |   14 |  55 % |           4.58 % |             4.23 % |
| Uncommon  |   18 |  30 % |           2.14 % |             2.00 % |
| Rare      |   14 |  13 % |           1.30 % |             1.08 % |
| Legendary |    6 |   2 % |           0.50 % |             0.50 % |

- **The book stays a goal of the same length.** A simulated middle player
  needs about 1,330 casts for all 52, against about 1,250 for the 22 at the
  first pond's odds; 25 kinds take about 46 casts. It assumes that 97, 90, 75
  and 55 % of the bites are landed, by rarity: a guess, not measured.
- **Nothing can be missed for ever.** Day and night fish come round with the
  Plaza's clock, and no fish belongs to a season or an event.
- **Apps 1.0, 1.1 and 1.2 keep the first pond.** The client says which batch
  it knows (`fish` in `plaza-join`, `PLAZA_FISH_KNOWN`). One that says nothing
  gets the first 22 fish at their own odds (`PLAZA_PONDS.first`), no prize with
  a catch, and the same Master Angler goal (`tests/unit/plaza-fish-batches.test.ts`).
- **A next batch** takes a new `since`, a drawing (`plaza/fish-art/`), names
  in six languages and the database's list of fish.

## A prize with a catch (26 Dec 2026)

Some catches bring XP, coins or a Void Shard (`PLAZA_FISH_PRIZE` in
`packages/shared/src/plaza-fish-prizes.ts`): one at most a catch, and only for
the 30 catches a day that count.

| Rarity    | Void Shard | Coins       | XP          |
| --------- | ---------- | ----------- | ----------- |
| Common    | 4 %        | 10 % for 3  | 24 % for 10 |
| Uncommon  | 5 %        | 14 % for 5  | 26 % for 15 |
| Rare      | 8 %        | 18 % for 10 | 30 % for 25 |
| Legendary | 25 %       | 30 % for 25 | 40 % for 60 |

Caps a Pacific day: 4 shards, 60 coins, 300 XP. On average (the same landing
guesses as above): a shard about 1 catch in 20, coins 1 in 8, XP 1 in 4. The
owner raised the shards the same day, from 2 a day at a fifth of the chance
("tăng lên 3-4 mảnh cho có động lực"); the difference came out of the catches
that bring nothing, not out of coins or XP.

| A day of        | Coins |  XP | Shards |
| --------------- | ----: | --: | -----: |
| 10 catches      |     7 |  36 |   0.50 |
| 30 catches      |    20 | 109 |   1.47 |
| The most it can |    60 | 300 |      4 |

How often a day ends with each number of shards (60,000 simulated days):

| A day of   |    0 |    1 |    2 |    3 |    4 |
| ---------- | ---: | ---: | ---: | ---: | ---: |
| 10 catches | 60 % | 32 % |  7 % |  1 % | 0.1% |
| 30 catches | 22 % | 34 % | 26 % | 13 % |  6 % |

The Fish book says how many came today ("Shards today 1/4").

- **Against the rest:** 110 XP is about two matches against people (50 each,
  75 for a win). A shard is one of the 750 a Mythical takes; a raid clear
  gives 6 to 12. Thirty catches every day are about 44 shards a month, so
  fishing never becomes the way to a Mythical, only a nice surprise on it.
- **Farming:** the 30 a day and the caps hold per account, and nothing here
  can be passed to another one.
- **Who pays:** the server rolls, the database caps and records
  (`arena_plaza_catch`), and a player can't call it. A catch has a receipt:
  the same one sent again pays nothing and answers what was paid.
- **Whose shard:** the champion being played, by `arena_grant_shards`'
  rules. If that one can't take it, the fullest bar that can; if none can,
  20 coins, outside the 60.

## The Fish book's titles (26 Dec 2026)

Twelve titles (`PLAZA_FISH_TITLES` in
`packages/shared/src/plaza-fish-titles.ts`), granted by the database from the
book itself, so catches from before count:

| Title              | Tier      | For                                   |
| ------------------ | --------- | ------------------------------------- |
| First Nibble       | Common    | the first fish                        |
| Pond Pal           | Common    | 10 kinds                              |
| Steady Paws        | Rare      | a landing that never leaves the green |
| Hooked             | Rare      | 100 catches                           |
| Big Fish Energy    | Rare      | a Legendary fish                      |
| Fish Whisperer     | Rare      | 25 kinds                              |
| Night Shift        | Epic      | all 12 night fish                     |
| Rare Breed         | Epic      | all 14 Rare fish                      |
| Gone Fishing       | Epic      | 500 catches                           |
| Master Angler      | Legendary | the first 22 fish, as before          |
| Old Salt           | Legendary | 1,000 catches                         |
| Legend of the Pond | Legendary | all 52                                |

Clean landings were not stored before this, so Steady Paws counts from its
release. The book's Titles tab shows each goal's progress and wears a title.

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
