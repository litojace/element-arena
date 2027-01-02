# The story's slope: all 61 stages

How hard each stage is for two bots in the player's seat
(`scripts/balance/story-stages.ts`), before the story opens with every
chapter at once (the owner, 1 Jan 2027). The Normal bot stands for somebody
who began not long ago (the story opened at level 7 when this was measured; at
level 2 now). The human-like one stands for a skilled player. The fights were
made easier after this: newer numbers in [story-easier.md](story-easier.md).

**Goal for the main road:** Normal wins about a quarter of its tries or more,
so that no stage is a wall; the human-like bot stays near where it was.

## Three stages were walls

A share of games won, both bots on the same sets of seeds (9000, 21000, 34000
and 47000, 54 games each; `c7-t7` on eight sets for Normal).

| Stage                | What changed                                                  | Normal before | Normal now    | Human-like before | Human-like now |
| -------------------- | ------------------------------------------------------------- | ------------- | ------------- | ----------------- | -------------- |
| `c5-t4` free-for-all | Echo Sunbara plays at Easy; Halcyra and Lumoth stay at Normal | 14% (216)     | **35%** (216) | 77% (216)         | 87% (216)      |
| `c5-t6` duel         | Halcyra, still Hard, has 0.45 of its health in place of 0.65  | 6% (216)      | **35%** (216) | 65% (216)         | 86% (216)      |
| `c7-t7` waves        | every Echo has 0.8 of its health                              | 24% (432)     | **34%** (432) | 89% (216)         | 91% (216)      |

The Encores keep their own levels and health, so nothing changes there.

### What else was tried

| Stage   | Tried                             | Normal    | Human-like |
| ------- | --------------------------------- | --------- | ---------- |
| `c5-t4` | all three at 0.85 of their health | 34% (216) | 90% (216)  |
| `c5-t4` | all three at 0.75                 | 44% (54)  | 98% (54)   |
| `c5-t4` | two at Easy                       | 43% (54)  | 93% (54)   |
| `c5-t6` | Hard at 0.5                       | 24% (216) | 81% (216)  |
| `c5-t6` | Normal at 1.2                     | 29% (162) | 93% (162)  |
| `c5-t6` | Normal at 1.4                     | 12% (162) | 85% (162)  |
| `c7-t7` | 0.92                              | 24% (216) | 89% (216)  |
| `c7-t7` | 0.85                              | 27% (432) | 94% (216)  |

Waves aren't the same twice on one seed (15, 15 and 17 of 54 in three runs),
so a few points there are noise; the duel and the free-for-all repeat.

No easing after losses was added: three rows mended it. A Keeper's own phase
already eases after lost goes (`keepers/phase-goes.ts`).

## Two Keepers after their safe places grew

#2218 counts the feet in chapter 3's lantern light and chapter 6's landing
ring. 216 games a cell, the same four sets of seeds as above, 2.0 just before it
(bde6305db) against just after (bc9ff37b2). Neither stage moved.

| Stage             | Normal before | Normal after | Human-like before | Human-like after |
| ----------------- | ------------- | ------------ | ----------------- | ---------------- |
| `c3-t8`, Inkpurr  | 100%          | 99.5%        | 100%              | 100%             |
| `c6-t8`, Lumiwick | 81%           | 81%          | 87%               | 91%              |

## Every stage

48 games a row on 1 Jan 2027, at `claude/game-2-0` 056192755, **before** the
change above. One row is good to about 14 points either way.

| Stage       | Kind         | Normal             | A win takes | Human-like         | A win takes |
| ----------- | ------------ | ------------------ | ----------- | ------------------ | ----------- |
| `c1-t1`     | duel         | 92%                | 57 s        | 100%               | 30 s        |
| `c1-t2`     | ffa          | 62%                | 79 s        | 100%               | 47 s        |
| `c1-t3`     | waves        | 62%                | 78 s        | 100%               | 46 s        |
| `c1-t4`     | teams        | 100%               | 44 s        | 100%               | 30 s        |
| `c1-t5`     | teams        | 56%                | 46 s        | 88%                | 33 s        |
| `c1-t7`     | ffa          | 77%                | 82 s        | 100%               | 57 s        |
| `c1-t8`     | keeper       | 71%                | 139 s       | 94%                | 124 s       |
| `c1-s2`     | elite        | 81%                | 47 s        | 100%               | 26 s        |
| `c2-t1`     | duel         | 90%                | 101 s       | 100%               | 44 s        |
| `c2-t2`     | teams        | 71%                | 65 s        | 98%                | 58 s        |
| `c2-t3`     | waves        | 56%                | 126 s       | 100%               | 62 s        |
| `c2-t4`     | ffa          | 81%                | 83 s        | 100%               | 46 s        |
| `c2-t5`     | elite        | 88%                | 66 s        | 100%               | 40 s        |
| `c2-t8`     | keeper       | 100%               | 169 s       | 100%               | 136 s       |
| `c2-s1`     | teams        | 58%                | 73 s        | 96%                | 51 s        |
| `c2-s2`     | waves        | 77%                | 121 s       | 100%               | 59 s        |
| `c3-t1`     | duel         | 88%                | 81 s        | 100%               | 44 s        |
| `c3-t2`     | ffa          | 81%                | 175 s       | 100%               | 85 s        |
| `c3-t4`     | teams        | 90%                | 46 s        | 100%               | 38 s        |
| `c3-t5`     | teams        | 94%                | 128 s       | 100%               | 54 s        |
| `c3-t7`     | elite        | 56%                | 55 s        | 100%               | 29 s        |
| `c3-t8`     | keeper       | 100%               | 131 s       | 100%               | 112 s       |
| `c3-s1`     | waves        | 60%                | 103 s       | 100%               | 57 s        |
| `c3-s2`     | teams        | 88%                | 48 s        | 100%               | 36 s        |
| `c4-t1`     | duel         | 96%                | 44 s        | 100%               | 24 s        |
| `c4-t2`     | teams        | 100%               | 62 s        | 100%               | 34 s        |
| `c4-t4`     | ffa          | 94%                | 74 s        | 100%               | 43 s        |
| `c4-t5`     | elite        | 52%                | 64 s        | 100%               | 32 s        |
| `c4-t6`     | duel         | 100%               | 82 s        | 100%               | 42 s        |
| `c4-t7`     | waves        | 77%                | 100 s       | 100%               | 61 s        |
| `c4-t8`     | keeper       | 100%               | 158 s       | 98%                | 139 s       |
| `c4-s1`     | waves        | 62%                | 97 s        | 100%               | 55 s        |
| `c5-t1`     | duel         | 69%                | 86 s        | 98%                | 51 s        |
| `c5-t2`     | teams        | 42%                | 98 s        | 85%                | 64 s        |
| `c5-t3`     | waves        | 48%                | 59 s        | 92%                | 35 s        |
| `c5-t4`     | ffa          | 8%                 | 378 s       | 79%                | 129 s       |
| `c5-t5`     | elite        | 98%                | 58 s        | 100%               | 34 s        |
| `c5-t6`     | duel         | 6%                 | 33 s        | 77%                | 36 s        |
| `c5-t8`     | keeper       | 98%                | 224 s       | 98%                | 193 s       |
| `c5-s2`     | ffa          | 29%                | 204 s       | 90%                | 127 s       |
| `c6-t1`     | duel         | 60%                | 109 s       | 100%               | 55 s        |
| `c6-t2`     | teams        | 67%                | 65 s        | 90%                | 53 s        |
| `c6-t4`     | teams        | 71%                | 68 s        | 94%                | 53 s        |
| `c6-t5`     | ffa          | 75%                | 23 s        | 100%               | 18 s        |
| `c6-t7`     | elite        | 42%                | 67 s        | 96%                | 34 s        |
| `c6-t8`     | keeper       | 81%                | 198 s       | 94%                | 172 s       |
| `c6-s1`     | waves        | 33%                | 49 s        | 98%                | 30 s        |
| `c6-s2`     | ffa          | 27%                | 194 s       | 71%                | 106 s       |
| `c7-t1`     | duel         | 46%                | 97 s        | 96%                | 41 s        |
| `c7-t2`     | ffa          | 44%                | 91 s        | 79%                | 61 s        |
| `c7-t4`     | teams        | 79%                | 40 s        | 98%                | 29 s        |
| `c7-t5`     | elite        | 90%                | 39 s        | 100%               | 25 s        |
| `c7-t6`     | teams        | 44%                | 55 s        | 85%                | 37 s        |
| `c7-t7`     | waves        | 23%                | 41 s        | 90%                | 29 s        |
| `c7-t8`     | keeper       | 98%                | 195 s       | 98%                | 175 s       |
| `c7-s2`     | ffa          | 40%                | 57 s        | 100%               | 35 s        |
| `finale-t1` | waves        | 98%                | 46 s        | 100%               | 38 s        |
| `finale-t2` | teams        | 60%                | 41 s        | 98%                | 29 s        |
| `finale-t3` | waves        | 90%                | 46 s        | 98%                | 40 s        |
| `finale-t4` | medley       | no bot can play it | -           | no bot can play it | -           |
| `finale-t5` | first-tussle | 100%               | 21 s        | 100%               | 333 s       |

- **The Octave (`finale-t4`) has no number.** Neither bot can play its
  riddles. People have to try it: [story-opening.md](../story-opening.md), C12.
- First Tussle (`finale-t5`) can't be lost by the Normal bot; its time there
  says nothing about a person's.
- The Keepers are easier for these bots than the road before them (Normal 71
  to 100%), since the allies know every rule of the fight. A newcomer who
  reads none of them will find them harder than the bots do.
