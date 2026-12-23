<!-- Draft. Check every number, count and head against its source before it goes out. -->
Story chapter 2, "Tide's Out" (Keeper: Tidelotl). Refs #320.

Everything stays behind `STORY_MODE_ON` and `STORY_ENABLED`, both still off, and the chapter is not released in the server's list. The Tidelotl raid outside Story mode plays as before.

## What is in it
- Eight stages (six on the trail, two side), their rules, goals, first-clear pay and Encores: `packages/shared/src/story/chapters/c2.ts`.
- The Keeper's lost-and-tried-again phase, "Nobody Leaves": `apps/server/src/story/keepers/`.
- The comic: 70 pages (counted along one path of replies) in six languages, its painted backdrops, residents and recorded sounds.
- Stage 2's gems are drawn as Coral's pearls. The rule, its numbers and every other room's gems are unchanged.

## Is it winnable? (trail, share of wins)
| Stage | Easy bot | Normal | Human-like | Hard |
| --- | ---: | ---: | ---: | ---: |
| T1 | 43% | 90% | 100% | 100% |
| T2 | 47% | 69% | 99% | 89% |
| T3 | 50% | 78% | 100% | 100% |
| T4 | 53% | 79% | 100% | 99% |
| T5 | 86% | 82% | 100% | 100% |
| T8, the Keeper | 97% | 100% | 100% | 100% |
| S1 | 40% | 54% | 92% | 89% |
| S2 | 57% | 79% | 100% | 100% |

Encores, human-like / hard: T1 68/71, T2 61/65, T3 58/58, T4 66/61, T5 61/56, T8 67/65, S1 63/65, S2 62/72.

## Stars (share of 144 runs that win and earn it)
| Star | Easy | Normal | Human-like | Hard |
| --- | ---: | ---: | ---: | ---: |
| T1: win within 70 s | 9% | 38% | 92% | 88% |
| T1: the court hits an enemy | 19% | 38% | 22% | 24% |
| T2: win every round | 17% | 38% | 78% | 78% |
| T2: bank 3 gems yourself in one round | 19% | 32% | 55% | 53% |
| T3: never go down | 47% | 49% | 100% | 100% |
| T3: each wave within 32 s | 5% | 11% | 62% | 58% |
| T4: win every round | 29% | 53% | 92% | 94% |
| T4: win a round from under 20% health | 24% | 24% | 13% | 10% |
| T5: never go down | 15% | 28% | 78% | 74% |
| T5: pop the captain's bubbles 9 times | 28% | 24% | 37% | 34% |
| T8: pillars, 5 | 42% | 34% | 26% | 31% |
| T8: hit by Riptide Wave at most 3 times | 17% | 21% | 28% | 31% |
| T8: all three stars | 3% | 4% | 6% | 8% |
| S1: Mossloth never goes down | 17% | 28% | 71% | 62% |
| S1: the whole team's ultimates in one round | 26% | 40% | 44% | 47% |
| S2: each wave within 40 s | 28% | 34% | 99% | 97% |
| S2: take 7 orbs | 48% | 47% | 1% | 3% |

Bots play to win, not for a star. S2's orbs show it: the strong bots end the waves before seven orbs come, which a player who wants the star need not do.
T5's second star was to be "keep Tidefin above half health", but that goal needs a stage's escort rule, so it is "Never go down" (LEAD, 23 Dec).

## The hardest hits
Share of a fighter's full health in one hit: T1 15%, T2 26%, T3 25%, T4 13%, T5 10%, S1 25%, S2 29%, T8's Encore 76% (on the trail 39%, Riptide Wave). The most lost in one tick is 57% (S2).
- **The tide** hurts as it does in the raid; it keeps its warning.
- **The bubble prison** never knocks out someone who presses to break it (0 cases). Standing still did in 1 of 136 on the trail and 9 of 224 in the Encore. A friend frees you in about 0.9 s.

## Lane: FULL
From `node scripts/merge-lane.mjs`: to paste on the final head.

## Checks
To run again on the final head: unit and integration, typecheck, build, raid hashes, visual specs, page sweep.
On aac2dc922 (22 Dec, PT): every comic page in six languages at 667x375, plus Vietnamese at 852x393 and Spanish at 1440x900, 24 of 24.
Just before the bubbles' merge: build passes; 9,159 unit and integration tests pass, 4 fail, all in `story-trail-paint.test.ts`. They say the trail's painted pictures don't have this chapter's stops yet: account 1 repaints them, and this PR waits for that.

## Design check
- No new button or colour. "Leave" stays red and the main action gold, from the kit.
- Drawn words sit in comic bubbles, captions and briefings; no ink box added.
- Pages looked at one by one at 667x375 in all six languages, at 852x393 with the island in Vietnamese, at 1440x900 in Spanish; the marks check runs on each.

## Left out
Prizes that others make (title, frame, stickers, knockout finish) come once they are on main.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqbqb5ojbHnGxQMMbv
