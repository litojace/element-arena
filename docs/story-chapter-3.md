# Chapter 3: Inkwell Gardens, where things are

The script is `docs/story/chapter-3.md` on `claude/story-design`. This page
says what builds it, and which pictures have to be painted again when a
champion's drawing changes.

| Part                       | Where                                                                                        |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| Stages, stars and rewards  | `packages/shared/src/story/chapters/c3.ts`                                                   |
| What T8 says               | `packages/shared/src/story/lines/c3.ts`                                                      |
| T8's fight and "Lights On" | `apps/server/src/story/keepers/inkpurr.ts` and `inkpurr/`                                    |
| T8 on screen               | `apps/client/src/story/keepers/inkpurr*.ts`                                                  |
| Words in six languages     | `apps/client/src/i18n/areas/story/c3-*.ts`                                                   |
| The comic                  | `apps/client/src/story/comic/chapters/chapter-3-*.ts`, a file per stop on the trail          |
| Backdrops                  | `backdrops/gardens.ts`, modeled in `scripts/comic-blender/`                                  |
| Things in the scene        | `scenery/paint/gardens*.ts`, `scenery/paint/snoozaku-shape.ts`                               |
| Who lives there            | `cast/gardens-people.ts` (pets the game has) and `cast/inkpurr*.ts` (the raid's own drawing) |

(`scenery/`, `backdrops/` and `cast/` are in `apps/client/src/story/comic/`.)

## Champions and Keepers: live or painted

Drawn live from the rig, so a new drawing shows by itself: every champion in
every panel, "you", the shadow of you on the Workshop's wall, Bramble the
gardener (the Blueberry Quillpup pet, with leaves in its quills and shears in
its lap), and Inkpurr, its shadow and the sixteen copies in "Lights On".

Painted into a picture by hand, so a new drawing needs the picture painted
again (`scenery/painted/`):

| Picture                                                                 | What of whom                                                                                                     | Panel               |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------- |
| `gardens-eight-arms`                                                    | Shadopus's eight arms, spread, a lantern in each                                                                 | 13                  |
| `gardens-held-lantern`, `gardens-row-lamp-own`, `gardens-yard-hung-own` | Duskveil's lantern, off its hand                                                                                 | 3, 4, 7, 10 to 12   |
| `gardens-copy-1` to `-13`, `gardens-yard-crowd`                         | Inkpurr's copies, from the raid's own pieces (`boss-inkpurr-paint.ts`): run the painter again, nothing to redraw | 1, 2, 8, 9          |
| `gardens-gate-dark`, `gardens-gate-hands`                               | the ink squares and hands of Inkpurr's raid attack (`raid-gloomshade-art.ts`)                                    | the gate, before T7 |
| `gardens-smudge`                                                        | a copy's edge running like wet ink, in its colours                                                               | 5                   |
| `snoozaku-shape`                                                        | Snoozaku's outline, on the card that says what is next                                                           | the last            |

Run it with `npx playwright test --config scripts/story-paint/playwright.config.ts`.

Inkpurr and its copies in the comic move live, on the page its raid loads
(`boss-redesign/painted/`).

## Balance

Bot runs, 72 fights a cell, 22 Dec: how often a bot wins, then the third
star. Raw output: branch `claude/story-chapter-3-balance`. Run one again with
`scripts/balance/story-stages.ts`.

| Stage          | Easy wins | Normal wins | Human-like wins | Third star                    | Normal gets it |
| -------------- | --------- | ----------- | --------------- | ----------------------------- | -------------- |
| T1             | 50%       | 89%         | 100%            | hit by Ghostfire once at most | 24%            |
| T2             | 53%       | 90%         | 100%            | win a round above 80% health  | 18%            |
| T4             | 82%       | 92%         | 100%            | under 35 s                    | 10%            |
| T5             | 69%       | 92%         | 100%            | win a round above 70% health  | 15%            |
| T7             | 40–49%    | 43–64%      | 100%            | under 50 s                    | 10–24%         |
| S1             | 58%       | 69%         | 100%            | unchanged                     | 10%            |
| S2             | 78%       | 86%         | 100%            | unchanged                     | 11%            |
| T8, the Keeper | 94%       | 98%         | 96%             | unchanged                     | 22%            |

T8 is measured without a raid trait, as a first clear plays it (22 Dec).
Its numbers are from 1 Jan, 108 fights a cell, with 2.1 times its raid's
health and hits of 1.6 (`TRAIL` in `keepers/inkpurr.ts`). Before, at 1.7 and
1, all three bots won every fight and the Normal one never fell under 82%
health in a middling game, where the other Keepers bring it to 0 to 9%:

| T8 on the trail          | Normal wins | Lowest health | Win time | Goes down in | Hardest hit |
| ------------------------ | ----------- | ------------- | -------- | ------------ | ----------- |
| health 1.7, hits 1       | 100%        | 82%           | 133 s    | 6%           | 42%         |
| **health 2.1, hits 1.6** | 98%         | 43%           | 169 s    | 25%          | 66%         |
| health 2.4, hits 2       | 90%         | 20%           | 193 s    | 40%          | 83%         |

Bots step out of every warned attack in this raid, which people don't, so it
took the gentler one. Its Encore keeps its numbers. It hits as hard as the
trail now does, so its card says the plain line, not "60% harder".
T7 moves the most from run to run. If real players get stuck, ease it first.

The Encores aim at 55–70% for the human-like bot: T1 66, T2 64, T4 57,
T5 54, T7 69, S1 64, S2 63, T8 66 (142 of 216, 23 Dec, on main's new
raid health). The Hard bot wins 81% of T1's and 56% of T7's (144 fights
each). Nobody at full health falls to one hit in them; the hardest is
T8's lunge, 115 of 132 health.
