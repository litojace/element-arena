# Skill light: where it stands (leave out before merging)

Look approved by the coordinator (31 Dec): strength A on all 18, off by default
(`?light=1`). No PR and no bosses until they say so. Every push `[skip ci]`.

Code: `apps/client/src/skill-light/` (`lights/*` data, `lamp.ts` draws a pool,
`flashes.ts`/`steady.ts`/`line.ts` place them). Tools: `scripts/skill-light/`.

The job was the frame cost on High with four heavy kits. Done, waiting for the
coordinator's word.

1. [x] One light budget for the whole screen (`skill-light/floor-budget.ts`): past a
       set area, the farthest and faintest thin first, your own last, ramped.
       One or two casters look exactly as in the clips. Warnings untouched.
2. [x] If not enough: High takes Low's one-layer floor with 3+ kits lit.
       Aim: +10 to 12% at most on High, Low no worse (+8%, +15%).
3. [x] `frame-cost.spec.ts` on both squads, GRAPHICS=high and low:
       SQUAD=astrabun,mossloth,mystowl,lumoth (High was 87 -> 111 ms) and
       pyranda,cindrake,terradon,sunbara (High never measured; over 280 s).
4. [x] Low and Reduce motion sheets of the 16 not yet looked at (all but
       Cindrake, Lumoth): LIGHT=1 GRAPHICS=low / MOTION=reduced.
5. [x] Integration tests; battle-performance and graphics-quality alone on one
       worker.
6. [x] Numbers and a sheet of four kits lit, before and after, to the
       coordinator.

Frame time, four kits casting at once (`scripts/skill-light/frame-cost.spec.ts`,
four rounds, each setting in every place equally often). `Error` is the light-off
fight measured twice: what lies within it means nothing. Every earlier frame
time on this branch, +28% included, came from a method that was off by up to
10 points or more: don't quote them.

| Level, squad                               | With the budget | Without | Error | Area drawn: off, with, without (screens) |
| ------------------------------------------ | --------------- | ------- | ----- | ---------------------------------------- |
| High: Astrabun, Mossloth, Mystowl, Lumoth  | +4.5%           | +20.0%  | ±0.3% | 0.06, 0.29, 0.87                         |
| High: Pyranda, Cindrake, Terradon, Sunbara | -0.5%           | +14.8%  | ±0.2% | 0.27, 0.55, 1.34                         |
| Low: Astrabun, Mossloth, Mystowl, Lumoth   | +5.7%           | +6.4%   | ±1.1% | 0.04, 0.25, 0.29                         |
| Low: Pyranda, Cindrake, Terradon, Sunbara  | +0.6%           | +1.0%   | ±0.8% | 0.17, 0.43, 0.50                         |

Checks at the budget: unit and integration 23,598 passed, 1 skipped;
battle-performance and graphics-quality 7 of 7 (light off, the default);
match-nothing-loads with light on 13 of 13. effect-budget with light on
(`EFFECT_BUDGET_LIGHT=1`, one worker, all 18): 5 of 5. With light off, two
workers: 4 of 5 the first time; "four heavy kits" said a fighter had not cast
every move. It then passed in all 13 repeats of the free-for-all tests, and in
8 on the code before the budget, all with light off. Cause not found; no light
was drawn when it failed. The rest of the visual suite was not run.

Before the PR, once the coordinator writes that #2130 is in 2.0: merge
claude/game-2-0; move this folder's pictures to a side branch and the frame
times (with the line on the older numbers) to `scripts/skill-light/README.md`;
light off by default; name the effect-budget failure in the PR; wait for its 30
shards. Bosses only after the owner has answered on the 18.
