# Winning with friends

Raids and the Spire reward playing with a friend, and solo players lose
nothing: no solo reward, title or path changed, and no content needs a party.

- **60 coins for the first win each Pacific day with a friend.** A win is a
  raid cleared or a Spire floor cleared.
- **Titles and Looks only a party can earn.** No power, and never sold.

The rules and numbers are in `packages/shared/src/party-wins.ts`
(`PARTY_WIN`, `PARTY_WIN_REWARDS`). The game server works out who took part
(`apps/server/src/party-wins.ts`, `fight-work.ts`); the database decides who
is paid, once, and why (migration `20261223120000_party_wins.sql`). The
client only shows it.

## Who counts

- **A friend:** an account on your friends list, and you on theirs, at the
  moment the win is saved. Guests and suspended accounts neither earn nor
  count. Party invites and join requests already need the friends list; people
  who met in a listed party count from the moment they add each other.
- **Took part:** both of you, still connected at the end, no stand-in bot
  playing for you, and either
  - a fifth of a fair share of the party's damage by your own hand (10% of it
    in a pair, 5% in a party of four), or
  - three helps: revives, lanterns (Inkpurr), braziers (Lumiwick), runes
    (Snoozaku).

  What a stand-in did for you is never yours. The other bosses' chores don't
  count as help, because they come to someone who stands still: a boss
  charging at them into a pillar, a light passing through them, a partner of
  the other sign running up.

Measured with `scripts/balance/raid-work.ts` (human-like bots, 24 raids a
cell, parties of 2 and 4, every boss): raiders who played dealt at least 0.46
of a fair share in the raids they won. A raider who stood still dealt none
and made at most 2 revives, by a friend falling beside them, but collected up
to 20 of the chores that don't count.

## Why 60 coins

- **The same time already pays:** a raid clear pays 60 coins for the first
  five a day, so the day's first raid with a friend pays 120 for a fight of
  about a minute and a half to three. A match against people pays 20 for a win.
- **A day's share:** on a day a player earns coins, the median is 115 (70
  player-days, 22 Nov – 22 Dec 2026): 60 is about half of it.
- **What it buys:** 12% of a Common skin (500), 1.1% of a Legendary (5,500);
  at most about 1,800 a month.
- **Farming:** once a day an account, through the coin ledger's unique key, so
  a reconnect, a retry or a second win pays nothing more. One person with two
  accounts can earn it on both, by really playing both; a raid already pays
  each account more than that. Bots, passengers and guests earn nothing.

## What only friends can earn

| Reward               | Name              | For                                        |
| -------------------- | ----------------- | ------------------------------------------ |
| Title, Rare          | Better Together   | the first win with a friend                |
| Title, Epic          | Squad Goals       | one win with two friends or more           |
| Title, Epic          | Partners in Climb | Spire floor 10 cleared with a friend       |
| Title, Legendary     | Dream Team        | all seven raid bosses beaten with a friend |
| Frame, Epic          | Besties           | wins with a friend on 7 different days     |
| Victory finale, Epic | High Five         | wins with a friend on 15 different days    |
| Title, Legendary     | Inseparable       | wins with a friend on 30 different days    |

Party raids and climbs won before this, between accounts that are friends when
the migration runs, count towards titles and days, with no coins.

## Boss health

No regular raid boss asks more of each raider in a party than of a solo raider
(`tests/unit/raid-party-health.test.ts`). Inkpurr and Snoozaku did, by 13 to
15%, since each added 1000 health per extra raider; on 22 Dec 2026 Inkpurr
went to 730 and Snoozaku to 650. The Ascendants in the Spire have their own
numbers and didn't change.

Win rate and median time of the wins, for 2 / 3 / 4 raiders, 180 raids a cell
(`scripts/balance/raid-sim.ts`, reaction 0.35 s, seed 2; raw runs on the
branch `claude/party-rewards-data`):

| Boss     | Bot        | Solo      | Before                          | After                          |
| -------- | ---------- | --------- | ------------------------------- | ------------------------------ |
| Inkpurr  | Expert     | 74% 131 s | 95% 120 s, 93% 117 s, 97% 107 s | 97% 103 s, 93% 96 s, 97% 90 s  |
| Inkpurr  | Human-like | 74% 131 s | 95% 119 s, 92% 113 s, 97% 106 s | 95% 104 s, 94% 97 s, 98% 89 s  |
| Inkpurr  | Hard       | 72% 145 s | 95% 128 s, 92% 123 s, 97% 114 s | 95% 113 s, 93% 102 s, 96% 94 s |
| Snoozaku | Expert     | 87% 100 s | 65% 115 s, 68% 108 s, 73% 101 s | 63% 96 s, 71% 82 s, 72% 74 s   |
| Snoozaku | Human-like | 87% 100 s | 65% 116 s, 68% 108 s, 67% 100 s | 64% 98 s, 72% 81 s, 75% 73 s   |
| Snoozaku | Hard       | 83% 103 s | 67% 120 s, 65% 115 s, 67% 104 s | 71% 101 s, 68% 86 s, 74% 78 s  |

The fights get shorter; they don't get clearly easier to win. Snoozaku's
parties still win less often than a solo raider, and at 400 per extra raider a
human-like pair still won only 68%, so its health isn't why: this health
change does not fix Snoozaku's pairs. The cause and a proposal are measured
apart from this change.

## Where a player sees it

- **Missions**, under the daily gift: today's 60 coins and the next reward,
  with the whole list a tap away (`apps/client/src/party/`).
- **The results** of a raid or a climb: one line, what the win paid or why it
  didn't ("Add each other as friends to earn 60 coins next time").
- **The reward cards**, for each new title or Look.

The Besties frame is drawn in `scripts/party-frame-art.mjs`.

## Deleting an account

A row says how many friends were there, never who, and belongs to one player:
it goes with the account (`on delete cascade`). Nothing else keeps the names.
