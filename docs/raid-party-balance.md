# Raid bosses in a party

A party is never the harder deal: no regular raid boss asks more of each
raider in a party than of a solo raider, and a party wins at least about as
often. Two bosses broke that, and changed on 22 Dec 2026:

- **Health.** Inkpurr and Snoozaku each added 1000 health per extra raider,
  13 to 15% more for each raider of a party than for a solo raider. Now 730
  (Inkpurr) and 650 (Snoozaku). `tests/unit/raid-party-health.test.ts` holds
  all seven bosses to the rule.
- **Snoozaku's dream.** A party has 10 seconds to step the runes, up from 9.
  A solo raider keeps 13 seconds and one rune fewer.

Solo raids didn't change. The Ascendants in the Spire keep their own numbers:
floor 40's Snoozaku still gives a party 9 seconds (`ASCENDANT_SNOOZAKU`).

## Measured

Win rate and median time of the wins, for 2, 3 and 4 raiders. 180 raids a
cell, `scripts/balance/raid-sim.ts`, reaction 0.35 s, seed 2. Raw runs: the
branch `claude/party-rewards-data`, `raw/fin-*`. The bot's level is
`RAID_SIM_LEVEL`, an option the party rewards change adds to that script.

| Boss     | Bot        | Solo      | Before                          | After                          |
| -------- | ---------- | --------- | ------------------------------- | ------------------------------ |
| Inkpurr  | Human-like | 74% 132 s | 95% 119 s, 92% 113 s, 97% 106 s | 95% 104 s, 94% 97 s, 98% 89 s  |
| Inkpurr  | Expert     | 74% 132 s | 95% 120 s, 93% 117 s, 97% 107 s | 97% 104 s, 93% 96 s, 97% 90 s  |
| Inkpurr  | Hard       | 72% 146 s | 95% 128 s, 92% 123 s, 97% 114 s | 95% 113 s, 93% 102 s, 96% 94 s |
| Snoozaku | Human-like | 87% 100 s | 65% 116 s, 68% 108 s, 67% 101 s | 90% 98 s, 87% 82 s, 94% 74 s   |
| Snoozaku | Expert     | 87% 100 s | 65% 115 s, 68% 108 s, 73% 101 s | 88% 96 s, 84% 81 s, 93% 75 s   |
| Snoozaku | Hard       | 83% 103 s | 67% 120 s, 65% 115 s, 67% 104 s | 89% 101 s, 86% 86 s, 94% 78 s  |

Floor 40's Ascendant Snoozaku, win rate for 1 / 2 / 3 / 4 climbers (its health
rounds to 1 more, 7,146 against 7,145 for a pair, which tips a run here and
there):

| Bot        | Before                | After                 |
| ---------- | --------------------- | --------------------- |
| Human-like | 27% / 50% / 51% / 56% | 27% / 49% / 51% / 56% |
| Expert     | 27% / 51% / 44% / 59% | 27% / 51% / 44% / 59% |
| Hard       | 28% / 44% / 50% / 53% | 28% / 44% / 49% / 53% |

## Why Snoozaku's parties lost

With the new health alone, a human-like pair won 64% against 87% solo. One
thing changed at a time, for that pair:

| Change                  | A pair wins |
| ----------------------- | ----------- |
| None                    | 64%         |
| No falling stars        | 61%         |
| No tail splash          | 64%         |
| No dream bubbles        | 64%         |
| No whale song           | 66%         |
| Nightmare damage halved | 69%         |
| No lullaby              | 78%         |
| One rune fewer, as solo | 96%         |
| 13 seconds, as solo     | 99%         |

So it was the dream's clock: when it ran out, the nightmare hit everyone. At
10 seconds a party wins about as often as a solo raider or a little more; at
11 seconds it won 94 to 98%, close to a sure thing.

**The limit of these numbers.** The bots send one runner to every pad while
the others stand still. When whoever is nearest takes each pad, a party wins
100% at 9, 10 and 11 seconds alike. That is a best case, since those bots know
each rune at once. So friends who call the runes and share the pads already
did well, and the extra second mostly helps those who don't. Too few real
parties have fought Snoozaku to say where people fall.

Later work: stand-in bots could share the pads out the same way (`botHint` in
`apps/server/src/raid-somnara.ts`).
