# Chapter 6's Encores, measured

`scripts/balance/story-stages.ts human <games> <stage> encore`, the human-like
bot in both seats, 22 Dec. Target: 55 to 70% wins. `runs.txt` holds every
run's line (24 games each): the round, the stage, what was changed, the seed.
Round `fin` ran with the values written in `c6.ts`; t1 and s1 were moved once
more after it (rounds `tune4` to `tune6`).

| Stage | Value                                | Wins at that value |
| ----- | ------------------------------------ | ------------------ |
| c6-t1 | health 0.92                          | 50/72 (69%)        |
| c6-t2 | health 0.68                          | 139/216 (64%)      |
| c6-t4 | health 0.82                          | 84/144 (58%)       |
| c6-t5 | health 1.3                           | 86/144 (60%)       |
| c6-t7 | escort `encore: "normal"`            | 45/72 (62%)        |
| c6-t8 | the Keeper, no raid trait in story   | 82/144 (57%)       |
| c6-s1 | health 1.25                          | 85/144 (59%)       |
| c6-s2 | health 0.7                           | 140/216 (65%)      |
