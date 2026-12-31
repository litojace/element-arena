# The light of skills, side by side

What a move looks like with its light (`apps/client/src/skill-light/`), beside
the same fight without it. The light is off in the game until
the owner has tried it on a phone (`?light=1` in the address); `LIGHT=1` turns
it on for a film.

1. Film the same fight without and with it. `SEED` makes the sparks alike:

   ```bash
   for light in "" 1; do
     LIGHT=$light SEED=7 OUT=/tmp/light/$([ $light ] && echo on || echo off) CHAMPIONS=voltkit \
       SEQUENCE=basic,0,1,2,ult COURT=lantern-yard START=600,450 DUMMY=820,440 \
       npx playwright test --config scripts/ult-video/playwright.config.ts --trace off
   done
   ```

2. Lay them side by side with `compare.py`, as a picture of one frame at a
   phone's own size and enlarged, or as a clip.

`EFFECT_BUDGET_LIGHT=1 EFFECT_BUDGET_MEASURE=1` on
`tests/visual/effect-budget.spec.ts` prints what the light costs, and
`frame-cost.spec.ts` here times the frames.
