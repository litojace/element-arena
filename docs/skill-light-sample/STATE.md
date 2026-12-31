# Skill light: where it stands (leave out before merging)

Look approved by the coordinator (31 Dec): strength A on all 18, off by default
(`?light=1`). No PR and no bosses until they say so. Every push `[skip ci]`.

Code: `apps/client/src/skill-light/` (`lights/*` data, `lamp.ts` draws a pool,
`flashes.ts`/`steady.ts`/`line.ts` place them). Tools: `scripts/skill-light/`.

The job now: the frame cost on High (+28% with four heavy kits, CPU renderer).

1. [x] One light budget for the whole screen (`skill-light/budget.ts`): past a
       set area, the farthest and faintest thin first, your own last, ramped.
       One or two casters look exactly as in the clips. Warnings untouched.
2. [x] If not enough: High takes Low's one-layer floor with 3+ kits lit.
       Aim: +10 to 12% at most on High, Low no worse (+8%, +15%).
3. [x] `frame-cost.spec.ts` on both squads, GRAPHICS=high and low:
       SQUAD=astrabun,mossloth,mystowl,lumoth (High was 87 -> 111 ms) and
       pyranda,cindrake,terradon,sunbara (High never measured; over 280 s).
4. [x] Low and Reduce motion sheets of the 16 not yet looked at (all but
       Cindrake, Lumoth): LIGHT=1 GRAPHICS=low / MOTION=reduced.
5. [ ] Integration tests; battle-performance and graphics-quality alone on one
       worker.
6. [ ] Numbers and a sheet of four kits lit, before and after, to the
       coordinator.

Frame time, four kits casting at once (`scripts/skill-light/frame-cost.spec.ts`,
four rounds, each setting in every place equally often). `Error` is the light-off
fight measured twice: what lies within it means nothing. Every earlier frame
time on this branch, +28% included, came from a method that was off by up to
10 points or more: don't quote them.

| Level, squad                               | With the budget | Without | Error | Area drawn: off, with, without (screens) |
| ------------------------------------------ | --------------- | ------- | ----- | ---------------------------------------- |
| High: Astrabun, Mossloth, Mystowl, Lumoth  | +4.5%           | +20.0%  | ±0.3% | 0.06, 0.29, 0.87                         |
| High: Pyranda, Cindrake, Terradon, Sunbara | running         |         |       |                                          |
| Low: Astrabun, Mossloth, Mystowl, Lumoth   | running         |         |       |                                          |
| Low: Pyranda, Cindrake, Terradon, Sunbara  | running         |         |       |                                          |
