# The story, easier: how hard its foes hit

The owner, 1 Jan 2027: make every story fight easier, above all the early
ones, since most who play the story are newcomers; foes and bosses deal less
damage and keep their wits; later chapters may be a little harder, but never
as hard as the Spire. The story now opens at level 2.

Foes' damage on the trail is a share of their usual damage, by chapter
(`STORY_FOE_DAMAGE`, `packages/shared/src/story/foe-damage.ts`;
[how it works](../story-server.md#how-hard-a-stages-foes-hit)).

## By chapter

The mean of its stages' wins. "Newcomer" is the balance-only bot that stands
for the weaker half of first-time players; "human-like" stands for a skilled
one.

| Chapter | Foes deal | Newcomer today | Newcomer now | Human-like today | Human-like now |
| ------- | --------- | -------------- | ------------ | ---------------- | -------------- |
| 1       | 50%       | 54%            | **95%**      | 97%              | 100%           |
| 2       | 55%       | 51%            | **93%**      | 99%              | 100%           |
| 3       | 70%       | 61%            | **95%**      | 100%             | 100%           |
| 4       | 70%       | 64%            | **90%**      | 99%              | 100%           |
| 5       | 70%       | 29%            | **80%**      | 92%              | 100%           |
| 6       | 72%       | 28%            | **76%**      | 92%              | 100%           |
| 7       | 78%       | 34%            | **74%**      | 94%              | 100%           |
| Finale  | 85%       | 64%            | **88%**      | 96%              | 99%            |

- **No stage of the main road is under 60%** for the newcomer. The lowest are
  `c7-t2` and `c7-t7` (62%); of the side stages, `c6-s2` (58%).
- **The biggest step down** from one stage to the next, where neither is a
  Keeper's: `c7-t5` to `c7-t6`, 91% to 69%, and the finale's T1 to T2, 96% to
  75%. Going from a Keeper into the next chapter: up to 26 points
  (`c4-t8` to `c5-t1`).
- **A win still costs something:** the newcomer's middle win keeps 56% of its
  health in chapter 1 and 32 to 43% in chapters 5 to 7.

## Against the Spire

The same newcomer bot, alone, 54 climbs a zone from its first floor
(`spire-climb.ts`, cards picked as a person would):

|                        | Zone 1 | 2   | 3   | 4   | 5   | 6   | 7   |
| ---------------------- | ------ | --- | --- | --- | --- | --- | --- |
| Beats the zone's elite | 20%    | 0%  | 4%  | 4%  | 2%  | 13% | 4%  |
| Beats the zone's boss  | 0%     | 0%  | 0%  | 0%  | 0%  | 0%  | 0%  |

The story's hardest stage is won 58% of the time at the first go, and every
Keeper 91% or more. A climb is many floors on end and a stage is one fight, so
the two aren't the same measure; the gap is wide all the same. In the climbs
the bot follows every hint of the raid (0.35 s late), in the story half of them
(below), which flatters the Spire rather than the story.

## After a lost go

Each lost go in a row takes 12% off the stage's number, twice at most. The
newcomer's wins (54 games):

| Stage   | First go | After one | After two |
| ------- | -------- | --------- | --------- |
| `c1-t2` | 88%      | 94%       | 100%      |
| `c5-t1` | 74%      | 79%       | 88%       |
| `c6-s2` | 55%      | 81%       | 90%       |
| `c6-t7` | 75%      | 79%       | 94%       |
| `c7-t2` | 59%      | 79%       | 90%       |
| `c7-t7` | 61%      | 81%       | 90%       |

## What else changed than damage

Less damage alone didn't mend every stage: the newcomer ran out of time in the
waves, or won only after five minutes.

- **Less health on the trail** (the Encores' is a number of its own, and the
  same as before): `c2-t2`, `c2-s2` 0.65, `c2-t3` 0.6; `c3-t1` 0.8, `c3-t2`
  0.85 to 0.7; `c5-t1`, `c5-s2` 0.6, `c5-t2` 0.8, `c5-t4` 0.65; `c6-t1`,
  `c6-s2` 0.6, `c6-t4` 0.75; `c7-t1`, `c7-t2`, `c7-s2` 0.6.
- **Two foes play a level lower on the trail**, the same as before in the
  Encore. `c1-t7`: one of its foes at Easy (at Normal the newcomer stayed
  near 80% however little the foes dealt). `c5-t6`: Halcyra at Normal with 0.6
  of its health, in place of Hard with 0.45 (at Hard the newcomer won 31% at
  0.4 health and half damage).

## Three stars almost by themselves

The share of all goes that earn the three at once.

- For the newcomer, one stage: `c7-t8` (97%, and 93% before this change).
  The next are `c1-t1`, `c1-t4` and `c7-t7` (44%).
- For the human-like bot, 85% or more on eight: `c1-t3`, `c2-t3`, `c5-t3`,
  `c6-t1`, `c6-s2`, `c7-t1`, `c7-t7` and `c7-t8`; four of them (`c1-t3`,
  `c5-t3`, `c7-t7`, `c7-t8`) were there before.

## Where a skilled player may find it empty

The human-like bot wins nearly every fight. More damage doesn't change that:
with chapters 5 to 7 at 75, 80 and 85% it still won 94 to 100% (85% at
`c6-t8`), while the newcomer fell from 85 to 51% at `c6-t7` and from 90 to 61%
at `c7-t4`. The Encores, at full strength, are the skilled player's fight.

80% or more of its health left in a middle win, in 35 seconds or less: `c1-t1`,
`c1-t4`, `c1-s2`, `c3-t7`, `c4-t1`, `c4-t5`, `c5-t1`, `c5-t5`, `c5-t6`,
`c6-t1`, `c6-t7`, `c6-s1`, `c7-t2` and `c7-s2`. If a later chapter feels
empty, try cleverer foes there before harder hits.

For the newcomer, the long ones: `c5-t8` (268 s), `c3-t2` (262 s), `c6-t8`,
`c5-s2` and `c7-t8` (200 to 213 s).

## Every stage

Wins · health left and length of the middle win. Newcomer 108 games a stage,
human-like 54; "today" is the 2.0 branch before this change, on the same seeds.
Stages with their own number in the table: see `STORY_FOE_DAMAGE`.

| Stage       | Kind         | Foes deal | Newcomer today     | Newcomer now       | Human-like today   | Human-like now     | Three stars at once: newcomer / human-like |
| ----------- | ------------ | --------- | ------------------ | ------------------ | ------------------ | ------------------ | ------------------------------------------ |
| `c1-t1`     | duel         | 50%       | 35% · 42% · 84 s   | 94% · 48% · 99 s   | 100% · 76% · 31 s  | 100% · 89% · 32 s  | 44% / 65%                                  |
| `c1-t2`     | ffa          | 45%       | 18% · 37% · 113 s  | 90% · 46% · 114 s  | 100% · 59% · 54 s  | 100% · 85% · 53 s  | 17% / 63%                                  |
| `c1-t3`     | waves        | 50%       | 50% · 34% · 99 s   | 99% · 68% · 89 s   | 100% · 75% · 47 s  | 100% · 84% · 47 s  | 28% / 85%                                  |
| `c1-t4`     | teams        | 50%       | 94% · 13% · 50 s   | 100% · 55% · 45 s  | 100% · 73% · 29 s  | 100% · 83% · 29 s  | 44% / 43%                                  |
| `c1-t5`     | teams        | 50%       | 26% · 0% · 56 s    | 95% · 27% · 45 s   | 83% · 55% · 32 s   | 100% · 66% · 28 s  | 5% / 0%                                    |
| `c1-t7`     | ffa          | 50%       | 61% · 84% · 76 s   | 84% · 94% · 72 s   | 100% · 70% · 57 s  | 100% · 94% · 50 s  | 13% / 17%                                  |
| `c1-t8`     | keeper       | 50%       | 89% · 31% · 140 s  | 100% · 42% · 138 s | 94% · 30% · 118 s  | 100% · 41% · 117 s | 16% / 6%                                   |
| `c1-s2`     | elite        | 50%       | 60% · 24% · 55 s   | 100% · 69% · 50 s  | 100% · 77% · 26 s  | 100% · 83% · 27 s  | 0% / 2%                                    |
| `c2-t1`     | duel         | 55%       | 40% · 28% · 156 s  | 90% · 42% · 184 s  | 100% · 80% · 39 s  | 100% · 87% · 38 s  | 0% / 15%                                   |
| `c2-t2`     | teams        | 55%       | 42% · 22% · 66 s   | 84% · 63% · 64 s   | 96% · 54% · 54 s   | 100% · 82% · 39 s  | 30% / 26%                                  |
| `c2-t3`     | waves        | 55%       | 47% · 39% · 99 s   | 93% · 86% · 90 s   | 100% · 81% · 65 s  | 100% · 84% · 45 s  | 33% / 96%                                  |
| `c2-t4`     | ffa          | 55%       | 35% · 48% · 128 s  | 92% · 46% · 149 s  | 100% · 72% · 50 s  | 100% · 82% · 47 s  | 31% / 0%                                   |
| `c2-t5`     | elite        | 55%       | 75% · 30% · 73 s   | 100% · 55% · 64 s  | 100% · 53% · 40 s  | 100% · 76% · 37 s  | 28% / 26%                                  |
| `c2-t8`     | keeper       | 55%       | 96% · 23% · 197 s  | 100% · 25% · 191 s | 98% · 33% · 154 s  | 100% · 41% · 143 s | 0% / 0%                                    |
| `c2-s1`     | teams        | 55%       | 15% · 0% · 100 s   | 94% · 0% · 76 s    | 96% · 36% · 49 s   | 100% · 68% · 41 s  | 39% / 19%                                  |
| `c2-s2`     | waves        | 55%       | 57% · 62% · 111 s  | 91% · 80% · 90 s   | 100% · 84% · 59 s  | 100% · 82% · 42 s  | 0% / 0%                                    |
| `c3-t1`     | duel         | 70%       | 30% · 29% · 141 s  | 87% · 36% · 139 s  | 100% · 78% · 46 s  | 100% · 85% · 36 s  | 10% / 69%                                  |
| `c3-t2`     | ffa          | 70%       | 38% · 32% · 324 s  | 94% · 43% · 262 s  | 100% · 61% · 87 s  | 100% · 80% · 68 s  | 16% / 56%                                  |
| `c3-t4`     | teams        | 70%       | 83% · 17% · 51 s   | 100% · 35% · 47 s  | 100% · 42% · 37 s  | 100% · 68% · 35 s  | 1% / 54%                                   |
| `c3-t5`     | teams        | 70%       | 78% · 0% · 188 s   | 100% · 0% · 184 s  | 100% · 60% · 52 s  | 100% · 78% · 47 s  | 2% / 83%                                   |
| `c3-t7`     | elite        | 70%       | 44% · 30% · 72 s   | 94% · 41% · 69 s   | 100% · 72% · 28 s  | 100% · 83% · 29 s  | 6% / 37%                                   |
| `c3-t8`     | keeper       | 70%       | 92% · 45% · 173 s  | 96% · 45% · 169 s  | 98% · 45% · 130 s  | 98% · 45% · 129 s  | 1% / 4%                                    |
| `c3-s1`     | waves        | 70%       | 48% · 28% · 116 s  | 89% · 48% · 108 s  | 100% · 67% · 59 s  | 100% · 80% · 58 s  | 10% / 11%                                  |
| `c3-s2`     | teams        | 70%       | 71% · 15% · 55 s   | 97% · 32% · 49 s   | 100% · 45% · 37 s  | 100% · 68% · 37 s  | 3% / 33%                                   |
| `c4-t1`     | duel         | 70%       | 46% · 34% · 76 s   | 92% · 36% · 86 s   | 100% · 79% · 24 s  | 100% · 84% · 24 s  | 4% / 43%                                   |
| `c4-t2`     | teams        | 70%       | 97% · 0% · 73 s    | 100% · 20% · 63 s  | 100% · 61% · 34 s  | 100% · 76% · 31 s  | 4% / 69%                                   |
| `c4-t4`     | ffa          | 70%       | 54% · 48% · 118 s  | 81% · 42% · 124 s  | 100% · 73% · 45 s  | 100% · 84% · 46 s  | 0% / 11%                                   |
| `c4-t5`     | elite        | 70%       | 50% · 29% · 76 s   | 94% · 34% · 77 s   | 100% · 77% · 34 s  | 100% · 85% · 33 s  | 6% / 61%                                   |
| `c4-t6`     | duel         | 70%       | 69% · 30% · 162 s  | 88% · 47% · 184 s  | 100% · 79% · 44 s  | 100% · 85% · 44 s  | 1% / 6%                                    |
| `c4-t7`     | waves        | 60%       | 62% · 63% · 91 s   | 81% · 89% · 102 s  | 100% · 89% · 63 s  | 100% · 91% · 56 s  | 28% / 70%                                  |
| `c4-t8`     | keeper       | 70%       | 87% · 1% · 190 s   | 95% · 8% · 179 s   | 93% · 2% · 148 s   | 96% · 11% · 144 s  | 43% / 48%                                  |
| `c4-s1`     | waves        | 70%       | 45% · 32% · 118 s  | 90% · 47% · 112 s  | 100% · 83% · 54 s  | 100% · 86% · 52 s  | 38% / 39%                                  |
| `c5-t1`     | duel         | 60%       | 1% · 26% · 170 s   | 69% · 40% · 121 s  | 98% · 48% · 51 s   | 100% · 82% · 28 s  | 4% / 74%                                   |
| `c5-t2`     | teams        | 70%       | 9% · 0% · 133 s    | 81% · 0% · 95 s    | 83% · 28% · 53 s   | 100% · 68% · 35 s  | 3% / 70%                                   |
| `c5-t3`     | waves        | 70%       | 24% · 46% · 65 s   | 68% · 48% · 66 s   | 98% · 64% · 34 s   | 100% · 78% · 32 s  | 39% / 100%                                 |
| `c5-t4`     | ffa          | 70%       | 8% · 62% · 309 s   | 69% · 48% · 175 s  | 85% · 47% · 109 s  | 100% · 74% · 58 s  | 22% / 15%                                  |
| `c5-t5`     | elite        | 90%       | 100% · 84% · 67 s  | 100% · 85% · 64 s  | 100% · 84% · 32 s  | 100% · 88% · 31 s  | 12% / 24%                                  |
| `c5-t6`     | duel         | 50%       | 1% · 32% · 46 s    | 81% · 43% · 126 s  | 83% · 48% · 26 s   | 100% · 82% · 26 s  | 4% / 67%                                   |
| `c5-t8`     | keeper       | 70%       | 91% · 41% · 285 s  | 97% · 38% · 268 s  | 96% · 45% · 216 s  | 100% · 55% · 211 s | 38% / 54%                                  |
| `c5-s2`     | ffa          | 60%       | 1% · 23% · 307 s   | 74% · 40% · 206 s  | 91% · 49% · 109 s  | 100% · 73% · 56 s  | 26% / 15%                                  |
| `c6-t1`     | duel         | 50%       | 0%                 | 79% · 34% · 162 s  | 100% · 48% · 57 s  | 100% · 84% · 33 s  | 26% / 98%                                  |
| `c6-t2`     | teams        | 72%       | 35% · 12% · 82 s   | 71% · 16% · 71 s   | 91% · 48% · 54 s   | 100% · 65% · 48 s  | 35% / 69%                                  |
| `c6-t4`     | teams        | 72%       | 26% · 0% · 84 s    | 80% · 25% · 62 s   | 94% · 43% · 51 s   | 98% · 65% · 41 s   | 27% / 26%                                  |
| `c6-t5`     | ffa          | 72%       | 66% · 33% · 20 s   | 87% · 43% · 23 s   | 100% · 39% · 16 s  | 100% · 59% · 17 s  | 25% / 48%                                  |
| `c6-t7`     | elite        | 72%       | 19% · 39% · 77 s   | 71% · 54% · 85 s   | 98% · 80% · 34 s   | 100% · 84% · 34 s  | 6% / 2%                                    |
| `c6-t8`     | keeper       | 72%       | 60% · 20% · 217 s  | 91% · 27% · 213 s  | 83% · 23% · 183 s  | 98% · 19% · 172 s  | 26% / 15%                                  |
| `c6-s1`     | waves        | 65%       | 20% · 33% · 59 s   | 69% · 45% · 59 s   | 93% · 59% · 32 s   | 100% · 80% · 30 s  | 0% / 4%                                    |
| `c6-s2`     | ffa          | 60%       | 0%                 | 58% · 42% · 143 s  | 74% · 55% · 97 s   | 100% · 77% · 53 s  | 20% / 89%                                  |
| `c7-t1`     | duel         | 55%       | 0%                 | 67% · 37% · 114 s  | 94% · 36% · 38 s   | 100% · 78% · 24 s  | 4% / 100%                                  |
| `c7-t2`     | ffa          | 60%       | 5% · 50% · 99 s    | 62% · 42% · 84 s   | 81% · 52% · 55 s   | 100% · 80% · 32 s  | 6% / 59%                                   |
| `c7-t4`     | teams        | 78%       | 31% · 14% · 49 s   | 79% · 11% · 43 s   | 98% · 45% · 29 s   | 100% · 58% · 29 s  | 19% / 19%                                  |
| `c7-t5`     | elite        | 90%       | 89% · 37% · 40 s   | 91% · 43% · 40 s   | 98% · 72% · 25 s   | 100% · 75% · 24 s  | 31% / 0%                                   |
| `c7-t6`     | teams        | 75%       | 25% · 9% · 59 s    | 69% · 9% · 56 s    | 81% · 34% · 37 s   | 96% · 55% · 35 s   | 11% / 39%                                  |
| `c7-t7`     | waves        | 70%       | 25% · 37% · 41 s   | 63% · 38% · 45 s   | 94% · 62% · 27 s   | 100% · 74% · 27 s  | 44% / 85%                                  |
| `c7-t8`     | keeper       | 78%       | 99% · 45% · 204 s  | 99% · 45% · 200 s  | 100% · 45% · 167 s | 100% · 61% · 167 s | 97% / 93%                                  |
| `c7-s2`     | ffa          | 60%       | 2% · 38% · 77 s    | 65% · 30% · 50 s   | 100% · 54% · 34 s  | 100% · 80% · 22 s  | 7% / 46%                                   |
| `finale-t1` | waves        | 85%       | 81% · 22% · 48 s   | 96% · 27% · 46 s   | 100% · 38% · 38 s  | 100% · 47% · 37 s  | 6% / 59%                                   |
| `finale-t2` | teams        | 75%       | 33% · 0% · 47 s    | 75% · 9% · 44 s    | 96% · 45% · 28 s   | 100% · 47% · 27 s  | 8% / 83%                                   |
| `finale-t3` | waves        | 85%       | 77% · 54% · 54 s   | 92% · 63% · 54 s   | 93% · 71% · 48 s   | 98% · 82% · 47 s   | 11% / 0%                                   |
| `finale-t4` | medley       | no foes   | no bot can play it | no bot can play it | no bot can play it | no bot can play it | -                                          |
| `finale-t5` | first-tussle | no foes   | 100%               | 100%               | 100%               | 100%               | not counted                                |

- `finale-t4` (the Octave) has notes to play and nobody who hits; no bot can
  play it. `finale-t5` has no foes either; 6 games of the newcomer's now, the
  rest from [story-slope.md](story-slope.md), where the other bots can't lose it.

## How it was measured, and what it can't say

```bash
STORY_HEEDS=0.5 STORY_SEED=9000 STORY_ROWS=rows.jsonl \
  npx tsx scripts/balance/story-stages.ts newcomer 54 c5-t1
npx tsx scripts/balance/story-table.ts rows.jsonl
```

Seeds 9000 and 21000 (the human-like bot: 9000), 54 games each, every champion
equally often. 108 games are good to about 9 points either way, 54 to about 13.
Waves aren't the same twice on one seed. Every row is in
[story-easier-rows/](story-easier-rows/); `grid-newcomer.jsonl` has the whole
story at five strengths, before the health changes.

- **Keepers read too easy.** A bot knows the answer to a Keeper's riddles
  (dreams, lights, crabs), and a person doesn't at first. `STORY_HEEDS=0.5`
  makes it follow the raid's hints half the time, but not in a Keeper's own
  phase. So a real beginner wins less than the 91 to 100% here. They ease
  twice: the stage's number, and the phase's own after three lost goes.
- **A bot isn't a beginner.** The newcomer bot picks any champion, knows its
  kit's buttons, and doesn't learn from a lost go. Real first evenings decide.
- The Rookie, the weakest bot, isn't used: it won 0 to 2% of chapter 1's
  first fights before, and 81% of `c1-t1` only at 30% damage, in four minutes.
