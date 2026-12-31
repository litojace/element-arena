# Story chapter 5: balance runs

22 December 2026, on `claude/story-chapter-5-stages`. A bot plays the
player's seat in the server's own story room, its champion turning through
the whole roster (`scripts/balance/story-stages.ts`, 54 games a row).

## The Keeper, Prismell (`c5-t8`)

Goals: the design's fight of three to four minutes; a Normal bot wins at
least 65% and an Easy one 45%; the Encore, 50 to 75% by the human-like bot
(`packages/shared/src/story/allies.ts`).

### First, the allies

At the default health (x1.7), before the allies had rules of their own for
the light: Easy 20%, Normal 22%, human-like 35%, Hard 39%, and the "nobody
goes down" star 0 to 2%. The raid's stand-in rule parked both allies in the
beam, which burns, and they went down about five times a fight. Tried at x1,
Normal bots. Two runs of the same rules, 72 games each, gave 56% and 42%, so
only wide gaps count in the rows of 72:

| Rule                                                                                                        | Games | Wins | You down | Allies down |
| ----------------------------------------------------------------------------------------------------------- | ----- | ---- | -------- | ----------- |
| Both stand in the beam (the raid's)                                                                         | 72    | 56%  | 1.0      | 4.8         |
| One links, the others keep near the middle                                                                  | 72    | 35%  | 2.4      | 3.5         |
| One links, the others keep to the sides                                                                     | 72    | 6%   | 3.8      | 4.3         |
| Both in the beam, unburnt (the raid's Polished)                                                             | 216   | 100% | 0.6      | 0.2         |
| **One carries when you are hurt or away, unburnt; one turns mirrors; none can open the shield without you** | 216   | 94%  | 1.7      | 1.1         |

The last is the rule (`apps/server/src/story/keepers/prismell-relay.ts`).
The row above it wins more because the allies solve the light alone.

### Then its health

216 games a row, four sets of seeds.

| Setting | Health   | Bot        | Wins | Win time |
| ------- | -------- | ---------- | ---- | -------- |
| Trail   | x1.0     | Normal     | 94%  | 3:34     |
| Trail   | **x1.1** | Easy       | 88%  | 4:01     |
| Trail   | **x1.1** | Normal     | 88%  | 3:48     |
| Trail   | **x1.1** | Human-like | 90%  | 3:13     |
| Trail   | **x1.1** | Hard       | 93%  | 3:24     |
| Trail   | x1.2     | Normal     | 87%  | 4:08     |
| Trail   | x1.5     | Normal     | 78%  | 4:49     |
| Encore  | x1.2     | Human-like | 81%  | 5:03     |
| Encore  | **x1.4** | Human-like | 74%  | 5:35     |
| Encore  | **x1.4** | Hard       | 72%  | 5:46     |

"Nobody goes down" at x1.1 (54 games): Normal 22%, human-like 33%, Hard 43%.
The phase, "Gray Is a Color", was not lost by a bot in the runs read one by
one: fights are lost before it.

After the phase's places moved (Prismell clear of its window, a fan 0.52
radians between lanes), 108 games a row: trail Normal 90%, human-like 96%;
Encore human-like 77%. The same within the noise, so the health stays.

### The hardest single hit in the Encore

No single hit may take a full-health fighter down (the lead, 22 December).
Every champion, three games each (54 a row), every hit of Prismell's on the
player and the allies, counted whole even when less health was left:

| Bot        | Hardest hit, share of full health | Full-health fighters down at once |
| ---------- | --------------------------------- | --------------------------------- |
| Easy       | 59% (Voltkit)                     | 0                                 |
| Normal     | 58% (Mystowl)                     | 0                                 |
| Human-like | 56% (Lumoth, Halcyra)             | 0                                 |

It is always the halo (28) at the last step of rage, x2.84: 79.5 health.
Rage stops there, so on the frailest champions (132 health) it is 60%.

## The other stages

Wins (54 games), with chapter 1's beside them.

| Stage                            | Normal     | Human-like |
| -------------------------------- | ---------- | ---------- |
| `c5-t1` duel                     | 72%        | 98%        |
| `c5-t2` teams                    | 35%        | 76%        |
| `c5-t3` waves                    | 43%        | 96%        |
| `c5-t4` free-for-all             | 9%         | 81%        |
| `c5-t5` elite                    | 100%       | 100%       |
| `c5-t6` duel, Halcyra Hard       | 0%         | 26%        |
| **`c5-t6` duel, Halcyra Normal** | 57%        | 100%       |
| `c5-s2` free-for-all             | 31%        | 91%        |
| Chapter 1, `t1` to `t7`, `s2`    | 57 to 100% | 85 to 100% |

`c5-t6` opens the Keeper's stage, so it plays between the two, for 65 to 80%
human-like wins: **Hard with x0.65 of its health** (`StoryFoe.health`). Its
Encore is Hard at full health. On the field itself, two sets of seeds
(9000, 21000):

| `c5-t6`          | Games | Normal | Human-like | Win time (human-like) |
| ---------------- | ----- | ------ | ---------- | --------------------- |
| **Hard, x0.65**  | 216   | **7%** | **68%**    | 35 s                  |
| Encore, Hard, x1 | 108   | -      | 21%        | 53 s                  |

How it was picked, before the field was there (by scaling the damage
Halcyra takes, so a few points off the real ones):

| Halcyra  | Health    | Games | Normal  | Human-like |
| -------- | --------- | ----- | ------- | ---------- |
| Normal   | x1.3      | 108   | -       | 93%        |
| Normal   | x1.5      | 216   | 11%     | 87%        |
| Normal   | x1.6      | 108   | 10%     | 75%        |
| Normal   | x2        | 108   | -       | 57%        |
| **Hard** | **x0.65** | 216   | **12%** | **70%**    |
| Hard     | x0.7      | 108   | 8%      | 60%        |
| Hard     | x0.85     | 108   | -       | 36%        |

Hard with x0.65 was the one to take: the longest reach
and the frailest body, and a duel of half a minute instead of over one.

## 23 December: after "Turn mirror" and the kit's new numbers

Measured again once the kit's rule PRs were merged into the branch (Turn
mirror, the Keepers' own health and Encore damage, `encoreHealth` on a foe).
The tables above are kept for how the numbers were first found. **These are
the ones in the code now**, but for the Keeper's Encore damage (the last section).

### Why the Keeper had to change

At the old health (trail x1.1, Encore x1.4) the fight had become far too
easy: Normal 99% in 2:01, human-like 100% in 1:44, Encore human-like 98%.
The cause is one rule. A mirror now turns only when somebody presses for it,
so a stray hit no longer spoils the light's path, and the shield opens much
sooner. Put back alone, the old mirror rule gave Normal 87% in 4:20 (54
games).

| Setting | Health   | Damage   | Bot        | Games | Wins | Win time |
| ------- | -------- | -------- | ---------- | ----- | ---- | -------- |
| Trail   | x1.7     | x1       | Normal     | 54    | 98%  | 2:55     |
| Trail   | x2.0     | x1       | Normal     | 54    | 96%  | 3:21     |
| Trail   | **x2.3** | **x1**   | Easy       | 108   | 98%  | 3:57     |
| Trail   | **x2.3** | **x1**   | Normal     | 216   | 98%  | 3:48     |
| Trail   | **x2.3** | **x1**   | Human-like | 108   | 100% | 3:09     |
| Trail   | **x2.3** | **x1**   | Hard       | 108   | 96%  | 3:12     |
| Trail   | x2.4     | x1       | Normal     | 54    | 96%  | 3:54     |
| Encore  | x1.8     | x1       | Human-like | 72    | 93%  | -        |
| Encore  | x2.2     | x1       | Human-like | 72    | 93%  | 5:31     |
| Encore  | x1.6     | x1.3     | Human-like | 72    | 82%  | -        |
| Encore  | x1.6     | x1.45    | Human-like | 72    | 74%  | -        |
| Encore  | x1.6     | x1.6     | Human-like | 72    | 69%  | -        |
| Encore  | x1.8     | x1.6     | Human-like | 72    | 63%  | -        |
| Encore  | **x1.8** | **x1.4** | Human-like | 216   | 67%  | 4:43     |
| Encore  | **x1.8** | **x1.4** | Hard       | 72    | 65%  | 4:39     |

Health alone does not make the Encore harder, only longer, so it takes
damage too. The hardest single hit is 45% of full health on the trail and
64% in the Encore: still no full-health fighter down at once.

### The other Encores

Goal: 55 to 70% by the human-like bot. Before, on the plain Encore level (72
games): `t1` 31%, `t2` 0%, `t3` 42%, `t4` 13%, `t5` 88%, `t6` 18%, `s2` 21%.
Each foe now has its own Encore health. On three sets of seeds the numbers
were not picked on (21000, 34000, 47000), 216 games a stage:

| Encore  | Foes              | Wins | Each set of seeds | Win time |
| ------- | ----------------- | ---- | ----------------- | -------- |
| `c5-t1` | Hard, x0.67       | 67%  | 71 / 63 / 67      | 46 s     |
| `c5-t2` | **Normal**, x1.22 | 67%  | 68 / 60 / 72      | 82 s     |
| `c5-t3` | Hard, x0.62       | 62%  | 63 / 61 / 61      | 31 s     |
| `c5-t4` | Hard, x0.6        | 64%  | 67 / 67 / 60      | 70 s     |
| `c5-t5` | Hard, x1.7        | 64%  | 67 / 63 / 64      | 70 s     |
| `c5-t6` | Hard, x0.7        | 58%  | 64 / 54 / 57      | 35 s     |
| `c5-s2` | Hard, x0.75       | 64%  | 72 / 58 / 63      | 95 s     |

`t2` (x1.15) came to 71% and `s2` (x0.8) to 53% on the same seeds first, so
both were moved a step. Two Hard foes at once are too much for a player with
one ally: 0% at full health and still 36% at half, so `t2` keeps Normal ones.

In `s2` the tool can report a hit of over 100%: that is Wraith Hunt, which
knocks out anyone under 20% of their health. It counts the knockout whole; a
full-health fighter never goes down to it.

The trail itself did not move (54 games a stage): Normal `t1` 70%, `t2` 33%,
`t3` 41%, `t4` 13%, `t5` 94%, `t6` 7%, `s2` 33%; human-like 98%, 74%, 96%,
81%, 100%, 74%, 91%.

## 23 December, later: with main's 1.1 and the new "Turn mirror" (#1614)

The branch took in the kit with main's 1.1 and #1614. Bots turn a mirror at
the pace they always did, one step in 0.4 s; people's taps turn it faster.

| Setting | Health   | Damage    | Bot        | Games | Wins    | Each set of seeds | Win time |
| ------- | -------- | --------- | ---------- | ----- | ------- | ----------------- | -------- |
| Trail   | x2.3     | x1        | Normal     | 54    | 96%     | -                 | 3:47     |
| Trail   | x2.3     | x1        | Human-like | 54    | 98%     | -                 | 3:12     |
| Encore  | x1.8     | x1.4      | Human-like | 216   | 75%     | 74 / 74 / 76 / 76 | 4:35     |
| Encore  | x2.0     | x1.5      | Human-like | 108   | 61%     | 63 / 59           | 5:08     |
| Encore  | **x1.8** | **x1.55** | Human-like | 216   | **68%** | 65 / 59 / 72 / 74 | 4:40     |
| Encore  | **x1.8** | **x1.55** | Hard       | 54    | 54%     | -                 | 4:48     |

Seeds 9000, 21000, 33000 and 45000 (the first two for 108 games, the first
for 54). The trail stays. The Encore had come out above its 55 to 70%, so the
Keeper hits a little harder there; more health would only have made it
longer. Its hardest single hit is 70% of full health.

The other Encores, on the same seeds as above (21000, 34000, 47000), 216
games each, stay where they were: `t1` 67%, `t2` 67%, `t3` 62%, `t4` 64%,
`t5` 63%, `t6` 58%, `s2` 64%.

## 27 December: again on main, with #1796, #1801, #1935 and #1950

Main had changed how bots and raid bosses fight since the runs above, so
every stage was measured again at d0cd078a1 (main 2ce0e8293 joined).
**Nothing had to move.** The Encores, wins:

| Encore  | Human-like | Each set of seeds | Hard (72 games) |
| ------- | ---------- | ----------------- | --------------- |
| `c5-t1` | 66%        | 71 / 61 / 67      | 93%             |
| `c5-t2` | 70%        | 68 / 74 / 69      | 79%             |
| `c5-t3` | 59%        | 54 / 64 / 58      | 65%             |
| `c5-t4` | 65%        | 63 / 69 / 64      | 82%             |
| `c5-t5` | 67%        | 60 / 71 / 69      | 78%             |
| `c5-t6` | 59%        | 64 / 56 / 57      | 88%             |
| `c5-s2` | 64%        | 76 / 58 / 57      | 78%             |
| `c5-t8` | 68%        | below             | 69% (54 games)  |

`t1` to `s2`: seeds 21000, 34000 and 47000, 216 human-like games a stage;
Hard on seed 9000. `t8` came to 72% first (216 games: 83 / 63 / 74 / 67 on
seeds 9000, 21000, 33000 and 45000), over its 55 to 70%, so it was played
again on four fresh sets (57000, 69000, 81000, 93000): 64% (56 / 67 / 76 /
59). Over all 432 it is 68%. At x1.62 damage those four gave 63%, no real
difference, so it keeps x1.55. Its hardest single hit is still 70% of full
health.

The trail (54 games a stage, seed 9000): Normal `t1` 72%, `t2` 37%, `t3` 43%,
`t4` 11%, `t5` 100%, `t6` 6%, `s2` 33%, `t8` 98% in 3:45; human-like 98%, 83%,
94%, 80%, 100%, 76%, 91% and 98% in 3:11.
